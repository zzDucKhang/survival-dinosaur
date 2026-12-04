use crate::terrain::{is_near_water, TerrainHeightfield, WorldConfig};

pub const LAYER_COUNT: usize = 6;
pub const COLLISION_GRID_DIM: usize = 30;
pub const PROP_CHUNK_GRID: usize = 10;

#[derive(Clone, Copy)]
pub enum CullTier {
    Rock,
    Tree,
    Detail,
}

/// Cấu trúc SoA (Structure of Arrays) xếp dữ liệu liền kề trong RAM để tối ưu CPU Cache L1 & WASM SIMD128.
#[derive(Default)]
pub struct ObstacleStore {
    pub x: Vec<f32>,
    pub z: Vec<f32>,
    pub radius: Vec<f32>,
    pub base_y: Vec<f32>,
    pub top_y: Vec<f32>,
    pub is_tree: Vec<u8>,
}

impl ObstacleStore {
    pub fn with_capacity(cap: usize) -> Self {
        Self {
            x: Vec::with_capacity(cap),
            z: Vec::with_capacity(cap),
            radius: Vec::with_capacity(cap),
            base_y: Vec::with_capacity(cap),
            top_y: Vec::with_capacity(cap),
            is_tree: Vec::with_capacity(cap),
        }
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.x.len()
    }

    #[inline]
    pub fn push(&mut self, x: f64, z: f64, radius: f64, base_y: f64, top_y: f64, is_tree: bool) {
        self.x.push(x as f32);
        self.z.push(z as f32);
        self.radius.push(radius as f32);
        self.base_y.push(base_y as f32);
        self.top_y.push(top_y as f32);
        self.is_tree.push(if is_tree { 1 } else { 0 });
    }
}

#[derive(Clone)]
pub struct PropInstance {
    pub x: f32,
    pub y: f32,
    pub z: f32,
    pub cull_radius: f32,
    pub tier: CullTier,
    pub extra_radius: f32,
    pub density_rank: f32,
    pub matrix: [f32; 16],
}

pub struct WorldProps {
    pub obs: ObstacleStore,
    pub layers: [Vec<PropInstance>; LAYER_COUNT],
    grid_cells: Vec<Vec<u16>>,
    grid_limit: f32,
    grid_inv_cell: f32,
    max_rock_radius: f32,
    chunk_matrices: Vec<[Vec<f32>; LAYER_COUNT]>,
    chunk_bounds: Vec<[[f32; 6]; LAYER_COUNT]>,
}

struct FootprintSample {
    h_center: f64,
    h_min: f64,
    h_max: f64,
    h_avg: f64,
    slope_x: f32,
    slope_z: f32,
}

fn sample_footprint(x: f64, z: f64, r: f64, hf: &TerrainHeightfield) -> FootprintSample {
    let rad = r.max(0.6);
    let hc = hf.sample_mesh_height(x, z);
    let hl = hf.sample_mesh_height(x - rad, z);
    let hr = hf.sample_mesh_height(x + rad, z);
    let hd = hf.sample_mesh_height(x, z - rad);
    let hu = hf.sample_mesh_height(x, z + rad);
    let h_min = hc.min(hl).min(hr).min(hd).min(hu);
    let h_max = hc.max(hl).max(hr).max(hd).max(hu);
    let h_avg = (hc + hl + hr + hd + hu) * 0.2;
    let inv_span = 1.0 / (2.0 * rad);
    FootprintSample {
        h_center: hc,
        h_min,
        h_max,
        h_avg,
        slope_x: ((hr - hl) * inv_span) as f32,
        slope_z: ((hu - hd) * inv_span) as f32,
    }
}

impl WorldProps {
    pub fn build(cfg: &WorldConfig, hf: &TerrainHeightfield) -> Self {
        let count = cfg.rock_count.max(1);
        let mut obs = ObstacleStore::with_capacity(count * 2);
        let mut layers: [Vec<PropInstance>; LAYER_COUNT] = Default::default();

        // 1. Sinh 140 tảng đá chuẩn hóa 1:1 (bán kính XZ = 1.0, chiều cao Y = 1.0, đáy Y = 0)
        for i in 0..count {
            let fi = i as f64;
            let angle = fi * 2.3999632 + (i % 5) as f64 * 0.11;
            let dist = 30.0 + (fi * 19.37) % 360.0;
            let x = angle.cos() * dist;
            let z = angle.sin() * dist;
            if (x - cfg.oasis_x).hypot(z - cfg.oasis_z) < cfg.oasis_radius + 10.0 {
                continue;
            }
            if (x - cfg.highland_lake_x).hypot(z - cfg.highland_lake_z)
                < cfg.highland_lake_radius + 10.0
            {
                continue;
            }
            if hf.sample_mesh_height(x, z) > 24.0 {
                continue;
            }

            let rx = 1.15 + (i % 4) as f64 * 0.72;
            let ry = 0.75 + (i % 5) as f64 * 0.58;
            let rz = 1.15 + (i % 3) as f64 * 0.78;
            let max_xz = rx.max(rz);

            let fp = sample_footprint(x, z, max_xz * 0.65, hf);
            if fp.h_max - fp.h_min > ry * 0.55 + 0.25 {
                continue;
            }

            let base_y = fp.h_min.max(fp.h_center - ry * 0.32) - ry * 0.12;
            let top_y = base_y + ry;
            if top_y - fp.h_center < 0.35 {
                continue;
            }

            let radius = max_xz * 0.86;
            let rock_idx = obs.len();
            obs.push(x, z, radius, base_y, top_y, false);

            let layer_idx = if rock_idx % 3 == 0 { 1 } else { 0 };
            let mat = compose_slope_aligned_mat4(
                x as f32,
                base_y as f32,
                z as f32,
                (i as f32) * 0.9,
                (fp.slope_x * 0.45).clamp(-0.25, 0.25),
                (fp.slope_z * 0.45).clamp(-0.25, 0.25),
                rx as f32,
                ry as f32,
                rz as f32,
            );
            layers[layer_idx].push(PropInstance {
                x: x as f32,
                y: (base_y + ry * 0.5) as f32,
                z: z as f32,
                cull_radius: (max_xz.max(ry) * 1.45) as f32,
                tier: CullTier::Rock,
                extra_radius: (max_xz as f32) + 2.0,
                density_rank: 0.0,
                matrix: mat,
            });
        }

        struct LayerSpec {
            layer_idx: usize,
            count: usize,
            min_dist: f64,
            dist_span: f64,
            dist_step: f64,
            phase: f64,
            min_y: f64,
            max_y: f64,
            scales: &'static [f32],
            sink_y_mult: f32,
            center_y_mult: f32,
            cull_r_mult: f32,
            footprint_mult: f64,
            max_relief_base: f64,
            max_relief_scale: f64,
            align_to_slope: bool,
            solid_threshold: f32,
            trunk_radius_mult: f64,
            tier: CullTier,
        }

        let specs = [
            LayerSpec {
                layer_idx: 2,
                count: 135,
                min_dist: 34.0,
                dist_span: 355.0,
                dist_step: 27.3,
                phase: 0.0,
                min_y: -14.0,
                max_y: 23.0,
                scales: &[0.95, 1.45, 2.25, 3.20, 4.25],
                sink_y_mult: 0.16,
                center_y_mult: 4.5,
                cull_r_mult: 12.0,
                footprint_mult: 0.6,
                max_relief_base: 2.8,
                max_relief_scale: 0.15,
                align_to_slope: false,
                solid_threshold: 2.0,
                trunk_radius_mult: 0.34,
                tier: CullTier::Tree,
            },
            LayerSpec {
                layer_idx: 3,
                count: 95,
                min_dist: 28.0,
                dist_span: 345.0,
                dist_step: 23.7,
                phase: 0.85,
                min_y: -14.0,
                max_y: 22.0,
                scales: &[3.2, 5.8, 9.4, 13.0],
                sink_y_mult: 0.04,
                center_y_mult: 0.65,
                cull_r_mult: 2.2,
                footprint_mult: 0.18,
                max_relief_base: 2.6,
                max_relief_scale: 0.05,
                align_to_slope: false,
                solid_threshold: 8.0,
                trunk_radius_mult: 0.12,
                tier: CullTier::Tree,
            },
            LayerSpec {
                layer_idx: 4,
                count: 180,
                min_dist: 16.0,
                dist_span: 335.0,
                dist_step: 17.9,
                phase: 0.55,
                min_y: -14.0,
                max_y: 18.0,
                scales: &[1.6, 2.5, 3.6, 5.0],
                sink_y_mult: 0.06,
                center_y_mult: 0.4,
                cull_r_mult: 3.0,
                footprint_mult: 0.85,
                max_relief_base: 1.5,
                max_relief_scale: 0.35,
                align_to_slope: true,
                solid_threshold: f32::MAX,
                trunk_radius_mult: 0.0,
                tier: CullTier::Detail,
            },
            LayerSpec {
                layer_idx: 5,
                count: 190,
                min_dist: 10.0,
                dist_span: 330.0,
                dist_step: 13.4,
                phase: 2.1,
                min_y: -14.0,
                max_y: 16.0,
                scales: &[1.4, 2.2, 3.2, 4.4],
                sink_y_mult: 0.05,
                center_y_mult: 0.4,
                cull_r_mult: 3.0,
                footprint_mult: 0.85,
                max_relief_base: 1.4,
                max_relief_scale: 0.35,
                align_to_slope: true,
                solid_threshold: f32::MAX,
                trunk_radius_mult: 0.0,
                tier: CullTier::Detail,
            },
        ];

        for sp in specs {
            for i in 0..sp.count {
                let fi = i as f64;
                let angle = fi * 2.3999632 + sp.phase + (i % 7) as f64 * 0.13;
                let dist = sp.min_dist + (fi * sp.dist_step) % sp.dist_span;
                let x = angle.cos() * dist;
                let z = angle.sin() * dist;
                if is_near_water(x, z, cfg) {
                    continue;
                }
                let s = sp.scales[i % sp.scales.len()];
                let fp = sample_footprint(x, z, (s as f64) * sp.footprint_mult, hf);
                if fp.h_center < sp.min_y || fp.h_center > sp.max_y {
                    continue;
                }
                if fp.h_max - fp.h_min > sp.max_relief_base + (s as f64) * sp.max_relief_scale {
                    continue;
                }
                if s >= sp.solid_threshold && sp.trunk_radius_mult > 0.0 {
                    obs.push(x, z, (s as f64) * sp.trunk_radius_mult, fp.h_min, fp.h_min + 25.0, true);
                }
                let yaw = (i as f32) * 1.43;
                let (base_y, mat) = if sp.align_to_slope {
                    let by = (fp.h_center.min(fp.h_avg) as f32) - sp.sink_y_mult * s;
                    let m = compose_slope_aligned_mat4(
                        x as f32,
                        by,
                        z as f32,
                        yaw,
                        fp.slope_x.clamp(-0.42, 0.42),
                        fp.slope_z.clamp(-0.42, 0.42),
                        s,
                        s,
                        s,
                    );
                    (by, m)
                } else {
                    let by = (fp.h_min as f32) - sp.sink_y_mult * s;
                    let tilt_x = ((i % 5) as f32 - 2.0) * 0.01;
                    let tilt_z = ((i % 3) as f32 - 1.0) * 0.01;
                    let m = compose_mat4(x as f32, by, z as f32, yaw, tilt_x, tilt_z, s, s, s);
                    (by, m)
                };
                layers[sp.layer_idx].push(PropInstance {
                    x: x as f32,
                    y: base_y + sp.center_y_mult * s,
                    z: z as f32,
                    cull_radius: sp.cull_r_mult * s,
                    tier: sp.tier,
                    extra_radius: if matches!(sp.tier, CullTier::Tree) {
                        26.0
                    } else {
                        14.0
                    },
                    density_rank: ((i * 37) % 100) as f32 / 100.0,
                    matrix: mat,
                });
            }
        }

        push_shore_ring(&mut layers[5], cfg, hf, cfg.oasis_x, cfg.oasis_z, cfg.oasis_radius, 28);
        push_shore_ring(
            &mut layers[5],
            cfg,
            hf,
            cfg.highland_lake_x,
            cfg.highland_lake_z,
            cfg.highland_lake_radius,
            32,
        );

        // 2. Uniform Spatial Hash Grid 30x30 trên dữ liệu SoA
        let grid_limit = cfg.island_limit.max(1.0) as f32;
        let grid_inv_cell = (COLLISION_GRID_DIM as f32) / (2.0 * grid_limit);
        let max_g = (COLLISION_GRID_DIM - 1) as isize;
        let mut grid_cells = vec![Vec::new(); COLLISION_GRID_DIM * COLLISION_GRID_DIM];
        let mut max_rock_radius = 0.0f32;

        for idx in 0..obs.len() {
            let ox = obs.x[idx];
            let oz = obs.z[idx];
            let orad = obs.radius[idx];
            if orad > max_rock_radius {
                max_rock_radius = orad;
            }
            let gx0 = (((ox - orad + grid_limit) * grid_inv_cell).floor() as isize)
                .clamp(0, max_g) as usize;
            let gx1 = (((ox + orad + grid_limit) * grid_inv_cell).floor() as isize)
                .clamp(0, max_g) as usize;
            let gz0 = (((oz - orad + grid_limit) * grid_inv_cell).floor() as isize)
                .clamp(0, max_g) as usize;
            let gz1 = (((oz + orad + grid_limit) * grid_inv_cell).floor() as isize)
                .clamp(0, max_g) as usize;
            let rock_u16 = idx as u16;
            for gz in gz0..=gz1 {
                let row_off = gz * COLLISION_GRID_DIM;
                for gx in gx0..=gx1 {
                    grid_cells[row_off + gx].push(rock_u16);
                }
            }
        }

        // 3. Chia toàn bộ 6 lớp vật thể vào lưới Static Prop Chunks 10x10 (mỗi ô 90m x 90m)
        let chunk_count = PROP_CHUNK_GRID * PROP_CHUNK_GRID;
        let mut chunk_matrices: Vec<[Vec<f32>; LAYER_COUNT]> =
            (0..chunk_count).map(|_| Default::default()).collect();
        let mut chunk_bounds = vec![
            [[f32::MAX, f32::MAX, f32::MAX, f32::MIN, f32::MIN, f32::MIN]; LAYER_COUNT];
            chunk_count
        ];
        let inv_chunk_span = (PROP_CHUNK_GRID as f64) / (2.0 * cfg.island_limit.max(1.0));
        let limit_f64 = cfg.island_limit.max(1.0);
        let max_c = (PROP_CHUNK_GRID - 1) as isize;

        for (layer_idx, items) in layers.iter().enumerate() {
            for item in items {
                let cx = (((item.x as f64 + limit_f64) * inv_chunk_span).floor() as isize)
                    .clamp(0, max_c) as usize;
                let cz = (((item.z as f64 + limit_f64) * inv_chunk_span).floor() as isize)
                    .clamp(0, max_c) as usize;
                let chunk_idx = cz * PROP_CHUNK_GRID + cx;
                chunk_matrices[chunk_idx][layer_idx].extend_from_slice(&item.matrix);
                let r = item.cull_radius.max(1.0);
                let b = &mut chunk_bounds[chunk_idx][layer_idx];
                b[0] = b[0].min(item.x - r);
                b[1] = b[1].min(item.y - r);
                b[2] = b[2].min(item.z - r);
                b[3] = b[3].max(item.x + r);
                b[4] = b[4].max(item.y + r);
                b[5] = b[5].max(item.z + r);
            }
        }

        Self {
            obs,
            layers,
            grid_cells,
            grid_limit,
            grid_inv_cell,
            max_rock_radius,
            chunk_matrices,
            chunk_bounds,
        }
    }

    pub fn chunk_layer_slice(&self, cx: usize, cz: usize, layer_id: usize) -> Option<&[f32]> {
        if cx >= PROP_CHUNK_GRID || cz >= PROP_CHUNK_GRID || layer_id >= LAYER_COUNT {
            return None;
        }
        let chunk_idx = cz * PROP_CHUNK_GRID + cx;
        Some(self.chunk_matrices[chunk_idx][layer_id].as_slice())
    }

    pub fn chunk_layer_bounds(&self, cx: usize, cz: usize, layer_id: usize) -> Option<[f32; 6]> {
        if cx >= PROP_CHUNK_GRID || cz >= PROP_CHUNK_GRID || layer_id >= LAYER_COUNT {
            return None;
        }
        let chunk_idx = cz * PROP_CHUNK_GRID + cx;
        if self.chunk_matrices[chunk_idx][layer_id].is_empty() {
            return None;
        }
        Some(self.chunk_bounds[chunk_idx][layer_id])
    }

    /// Giải va chạm 3D O(1) trên cấu trúc SoA: nếu độ nhô của đá <= `step_height`, cho bước lên đỉnh vòm đá.
    pub fn resolve_collision_3d(
        &self,
        x_in: f64,
        z_in: f64,
        entity_radius: f64,
        step_height: f64,
        ground_y: f64,
        island_limit: f64,
    ) -> (f64, f64, f64) {
        let mut x = x_in as f32;
        let mut z = z_in as f32;
        let e_rad = entity_radius as f32;
        let step_h = step_height as f32;
        let g_y = ground_y as f32;
        let search_r = e_rad + self.max_rock_radius;
        let max_g = (COLLISION_GRID_DIM - 1) as isize;

        let gx0 = (((x - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gx1 = (((x + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gz0 = (((z - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gz1 = (((z + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;

        let obs_x = &self.obs.x;
        let obs_z = &self.obs.z;
        let obs_r = &self.obs.radius;
        let obs_base = &self.obs.base_y;
        let obs_top = &self.obs.top_y;
        let obs_tree = &self.obs.is_tree;

        let mut visited_bits = [0u64; 16];
        let mut support_y = f32::NEG_INFINITY;

        for gz in gz0..=gz1 {
            let row_off = gz * COLLISION_GRID_DIM;
            for gx in gx0..=gx1 {
                for &idx_u16 in &self.grid_cells[row_off + gx] {
                    let idx = idx_u16 as usize;
                    if idx < 1024 {
                        let word = idx >> 6;
                        let mask = 1u64 << (idx & 63);
                        if (visited_bits[word] & mask) != 0 {
                            continue;
                        }
                        visited_bits[word] |= mask;
                    }

                    let dx = x - obs_x[idx];
                    let dz = z - obs_z[idx];
                    let dist_sq = dx * dx + dz * dz;
                    let r = obs_r[idx];
                    let top = obs_top[idx];
                    let protrusion = (top - g_y).max(0.0);

                    if obs_tree[idx] == 0 && step_h > 0.0 && protrusion <= step_h {
                        let walk_r = r + e_rad * 0.35;
                        let walk_r_sq = walk_r * walk_r;
                        if dist_sq < walk_r_sq {
                            let t = (1.0 - dist_sq / walk_r_sq).clamp(0.0, 1.0);
                            let base = obs_base[idx];
                            let rock_h = (top - base).max(0.0);
                            let surface_y = base + rock_h * t.sqrt();
                            if surface_y > support_y {
                                support_y = surface_y;
                            }
                        }
                        continue;
                    }

                    let min_dist = r + e_rad;
                    if dist_sq < min_dist * min_dist {
                        if dist_sq < 1e-6 {
                            x += min_dist;
                        } else {
                            let dist = dist_sq.sqrt();
                            let push = min_dist - dist;
                            x += (dx / dist) * push;
                            z += (dz / dist) * push;
                        }
                    }
                }
            }
        }

        let lim = island_limit as f32;
        x = x.clamp(-lim, lim);
        z = z.clamp(-lim, lim);
        let sup_out = if support_y.is_finite() {
            support_y as f64
        } else {
            f64::NEG_INFINITY
        };
        (x as f64, z as f64, sup_out)
    }

    /// Lấy độ cao bề mặt hỗ trợ (mặt đất hoặc đỉnh vòm đá bước qua được) tại 1 điểm chân bất kỳ.
    pub fn sample_support_height(
        &self,
        x_in: f64,
        z_in: f64,
        step_height: f64,
        hf: &TerrainHeightfield,
        cfg: &WorldConfig,
    ) -> f64 {
        let base_ground = hf.sample_entity_ground(x_in, z_in, cfg);
        if step_height <= 0.0 {
            return base_ground;
        }

        let x = x_in as f32;
        let z = z_in as f32;
        let step_h = step_height as f32;
        let g_y = base_ground as f32;
        let search_r = self.max_rock_radius + 0.5;
        let max_g = (COLLISION_GRID_DIM - 1) as isize;

        let gx0 = (((x - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gx1 = (((x + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gz0 = (((z - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gz1 = (((z + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;

        let mut best_y = g_y;
        for gz in gz0..=gz1 {
            let row_off = gz * COLLISION_GRID_DIM;
            for gx in gx0..=gx1 {
                for &idx_u16 in &self.grid_cells[row_off + gx] {
                    let idx = idx_u16 as usize;
                    if self.obs.is_tree[idx] != 0 {
                        continue;
                    }
                    let top = self.obs.top_y[idx];
                    if (top - g_y).max(0.0) > step_h {
                        continue;
                    }
                    let dx = x - self.obs.x[idx];
                    let dz = z - self.obs.z[idx];
                    let r = self.obs.radius[idx];
                    let r_sq = r * r;
                    let d_sq = dx * dx + dz * dz;
                    if d_sq < r_sq {
                        let t = (1.0 - d_sq / r_sq).clamp(0.0, 1.0);
                        let base = self.obs.base_y[idx];
                        let sy = base + (top - base).max(0.0) * t.sqrt();
                        if sy > best_y {
                            best_y = sy;
                        }
                    }
                }
            }
        }
        best_y as f64
    }

    /// Tính góc nghiêng bám địa hình/đá (pitch, roll) từ 4 điểm chân quanh thân khủng long (O(1)).
    #[allow(clippy::too_many_arguments)]
    pub fn compute_surface_tilt(
        &self,
        x: f64,
        z: f64,
        rot: f64,
        half_len: f64,
        half_width: f64,
        step_height: f64,
        hf: &TerrainHeightfield,
        cfg: &WorldConfig,
    ) -> (f32, f32) {
        let len = half_len.max(0.5);
        let wid = half_width.max(0.35);
        let (sin_r, cos_r) = rot.sin_cos();

        // Forward = (sin_r, cos_r), Left (+X cục bộ) = (cos_r, -sin_r)
        let h_front = self.sample_support_height(x + sin_r * len, z + cos_r * len, step_height, hf, cfg);
        let h_back = self.sample_support_height(x - sin_r * len, z - cos_r * len, step_height, hf, cfg);
        let h_left = self.sample_support_height(x + cos_r * wid, z - sin_r * wid, step_height, hf, cfg);
        let h_right = self.sample_support_height(x - cos_r * wid, z + sin_r * wid, step_height, hf, cfg);

        // Trong Three.js: rotation.x âm ngẩng đầu lên dốc; rotation.z dương nâng bên trái (+X)
        let pitch = (-(h_front - h_back).atan2(2.0 * len) as f32).clamp(-0.42, 0.42);
        let roll = ((h_left - h_right).atan2(2.0 * wid) as f32).clamp(-0.28, 0.28);
        (pitch, roll)
    }
}

fn push_shore_ring(
    out: &mut Vec<PropInstance>,
    cfg: &WorldConfig,
    hf: &TerrainHeightfield,
    lx: f64,
    lz: f64,
    radius: f64,
    count: usize,
) {
    for i in 0..count {
        let a = (i as f64 / count as f64) * std::f64::consts::TAU + (i % 3) as f64 * 0.05;
        let r = radius + 2.8 + (i % 4) as f64 * 1.3;
        let x = lx + a.cos() * r;
        let z = lz + a.sin() * r;
        let s = 1.45 + (i % 3) as f32 * 0.45;
        let fp = sample_footprint(x, z, (s as f64) * 0.75, hf);
        if fp.h_center > -0.7 && fp.h_center < 2.6 {
            let base_y = (fp.h_center.min(fp.h_avg) as f32) - 0.04 * s;
            let mat = compose_slope_aligned_mat4(
                x as f32,
                base_y,
                z as f32,
                a as f32,
                fp.slope_x.clamp(-0.35, 0.35),
                fp.slope_z.clamp(-0.35, 0.35),
                s,
                s,
                s,
            );
            out.push(PropInstance {
                x: x as f32,
                y: base_y + 0.5 * s,
                z: z as f32,
                cull_radius: 3.0 * s,
                tier: CullTier::Detail,
                extra_radius: 8.0,
                density_rank: ((i * 37) % 100) as f32 / 100.0,
                matrix: mat,
            });
        }
    }
}

#[allow(clippy::too_many_arguments)]
pub(crate) fn compose_slope_aligned_mat4(
    tx: f32,
    ty: f32,
    tz: f32,
    yaw: f32,
    slope_x: f32,
    slope_z: f32,
    sx: f32,
    sy: f32,
    sz: f32,
) -> [f32; 16] {
    let mut ux = -slope_x;
    let mut uy = 1.0f32;
    let mut uz = -slope_z;
    let u_len = (ux * ux + uy * uy + uz * uz).sqrt().max(1e-5);
    ux /= u_len;
    uy /= u_len;
    uz /= u_len;
    let (fx_h, fz_h) = yaw.sin_cos();
    let mut rx = uy * fz_h;
    let mut ry = uz * fx_h - ux * fz_h;
    let mut rz = -uy * fx_h;
    let r_len = (rx * rx + ry * ry + rz * rz).sqrt().max(1e-5);
    rx /= r_len;
    ry /= r_len;
    rz /= r_len;
    let fx = ry * uz - rz * uy;
    let fy = rz * ux - rx * uz;
    let fz = rx * uy - ry * ux;
    [
        rx * sx, ry * sx, rz * sx, 0.0,
        ux * sy, uy * sy, uz * sy, 0.0,
        fx * sz, fy * sz, fz * sz, 0.0,
        tx,      ty,      tz,      1.0,
    ]
}

#[allow(clippy::too_many_arguments)]
pub(crate) fn compose_mat4(
    tx: f32,
    ty: f32,
    tz: f32,
    yaw: f32,
    pitch: f32,
    roll: f32,
    sx: f32,
    sy: f32,
    sz: f32,
) -> [f32; 16] {
    let (s_y, c_y) = yaw.sin_cos();
    let (s_x, c_x) = pitch.sin_cos();
    let (s_z, c_z) = roll.sin_cos();
    let r00 = c_y * c_z + s_y * s_x * s_z;
    let r01 = -c_y * s_z + s_y * s_x * c_z;
    let r02 = s_y * c_x;
    let r10 = c_x * s_z;
    let r11 = c_x * c_z;
    let r12 = -s_x;
    let r20 = -s_y * c_z + c_y * s_x * s_z;
    let r21 = s_y * s_z + c_y * s_x * c_z;
    let r22 = c_y * c_x;
    [
        r00 * sx, r10 * sx, r20 * sx, 0.0,
        r01 * sy, r11 * sy, r21 * sy, 0.0,
        r02 * sz, r12 * sz, r22 * sz, 0.0,
        tx,       ty,       tz,       1.0,
    ]
}