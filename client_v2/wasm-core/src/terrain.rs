use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
#[allow(dead_code)]
pub struct WorldConfig {
    pub oasis_x: f64,
    pub oasis_z: f64,
    pub oasis_radius: f64,
    pub highland_lake_x: f64,
    pub highland_lake_z: f64,
    pub highland_lake_radius: f64,
    pub island_limit: f64,
    pub water_level: f64,
    pub terrain_size: f64,
    pub terrain_segments: usize,
    pub rock_count: usize,
    pub initial_plant_count: usize,
}

pub struct TerrainMeshBuffers {
    pub positions: Vec<f32>,
    pub normals: Vec<f32>,
    pub uvs: Vec<f32>,
    pub colors: Vec<f32>,
    pub indices: Vec<u32>,
}

/// Bộ đệm độ cao địa hình trong RAM (129×129 ≈ 66 KB), tra cứu O(1) không lặp lại sin/cos/hypot.
pub struct TerrainHeightfield {
    pub segs: usize,
    pub size: f64,
    pub half: f64,
    pub cell: f64,
    pub inv_cell: f64,
    pub heights: Vec<f32>,
}

impl TerrainHeightfield {
    pub fn build(cfg: &WorldConfig) -> Self {
        let segs = cfg.terrain_segments.max(1);
        let size = cfg.terrain_size;
        let half = size * 0.5;
        let cell = size / (segs as f64);
        let inv_cell = 1.0 / cell;
        let verts = segs + 1;
        let mut heights = Vec::with_capacity(verts * verts);

        for iz in 0..=segs {
            let z = (iz as f64) * cell - half;
            for ix in 0..=segs {
                let x = (ix as f64) * cell - half;
                heights.push(get_terrain_height(x, z, cfg) as f32);
            }
        }

        Self {
            segs,
            size,
            half,
            cell,
            inv_cell,
            heights,
        }
    }

    #[inline]
    pub fn vertex_height(&self, ix: usize, iz: usize) -> f64 {
        let row = self.segs + 1;
        let cx = ix.min(self.segs);
        let cz = iz.min(self.segs);
        self.heights[cz * row + cx] as f64
    }

    /// Nội suy tam giác khớp 100% đường chéo `u + v <= 1.0` của lưới địa hình ở độ phức tạp O(1).
    pub fn sample_mesh_height(&self, x: f64, z: f64) -> f64 {
        let max_g = (self.segs as f64) - 0.0001;
        let gx = ((x + self.half) * self.inv_cell).clamp(0.0, max_g);
        let gz = ((z + self.half) * self.inv_cell).clamp(0.0, max_g);
        let ix = gx.floor() as usize;
        let iz = gz.floor() as usize;
        let ix1 = (ix + 1).min(self.segs);
        let iz1 = (iz + 1).min(self.segs);
        let u = gx - (ix as f64);
        let v = gz - (iz as f64);
        let row = self.segs + 1;

        let h_d = self.heights[iz * row + ix1] as f64;
        let h_b = self.heights[iz1 * row + ix] as f64;
        if u + v <= 1.0 {
            let h_a = self.heights[iz * row + ix] as f64;
            h_a + u * (h_d - h_a) + v * (h_b - h_a)
        } else {
            let h_c = self.heights[iz1 * row + ix1] as f64;
            h_c + (1.0 - u) * (h_b - h_c) + (1.0 - v) * (h_d - h_c)
        }
    }

    #[inline]
    pub fn sample_entity_ground(&self, x: f64, z: f64, cfg: &WorldConfig) -> f64 {
        let ground_y = self.sample_mesh_height(x, z);
        if is_inside_lake(x, z, cfg) {
            ground_y.max(cfg.water_level - 0.85)
        } else {
            ground_y
        }
    }
}

pub fn get_terrain_height(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
    let dist_origin = x.hypot(z);
    let mut hills = (x * 0.011).sin() * (z * 0.011).cos() * 11.0
        + (x * 0.024 + z * 0.017).sin() * 4.5
        + (x * 0.0055 - z * 0.0065).cos() * 9.0;

    let d_peak1 = (x - 210.0).hypot(z - 170.0);
    if d_peak1 < 120.0 {
        let t = 1.0 - d_peak1 / 120.0;
        hills += t * t * 34.0;
    }

    let d_peak2 = (x + 220.0).hypot(z + 160.0);
    if d_peak2 < 130.0 {
        let t = 1.0 - d_peak2 / 130.0;
        hills += t * t * 38.0;
    }

    let d_valley = (x + 140.0).hypot(z - 20.0);
    if d_valley < 110.0 {
        let t = 1.0 - d_valley / 110.0;
        hills -= t * t * 8.0;
    }

    let spawn_weight = ((dist_origin - 32.0) / 55.0).clamp(0.0, 1.0);
    let mut h = 0.8 + hills * spawn_weight;

    let d_oasis = (x - cfg.oasis_x).hypot(z - cfg.oasis_z);
    if d_oasis < cfg.oasis_radius + 18.0 {
        let mut t = ((d_oasis - cfg.oasis_radius) / 18.0).clamp(0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        h = -2.2 * (1.0 - t) + h * t;
    }

    let d_lake2 = (x - cfg.highland_lake_x).hypot(z - cfg.highland_lake_z);
    if d_lake2 < cfg.highland_lake_radius + 22.0 {
        let mut t = ((d_lake2 - cfg.highland_lake_radius) / 22.0).clamp(0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        h = -2.2 * (1.0 - t) + h * t;
    }

    if dist_origin > 370.0 {
        let angle = z.atan2(x);
        let edge_t = (dist_origin - 370.0) / 140.0;
        let ridge = 0.72 + 0.28 * (angle * 7.0).sin() + 0.14 * (angle * 13.0).cos();
        h += edge_t * edge_t * 62.0 * ridge;
    }

    h
}

#[allow(dead_code)]
pub fn get_mesh_terrain_height(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
    let segs = cfg.terrain_segments.max(1) as f64;
    let half = cfg.terrain_size * 0.5;
    let cell = cfg.terrain_size / segs;
    let gx = ((x + half) / cell).clamp(0.0, segs - 0.0001);
    let gz = ((z + half) / cell).clamp(0.0, segs - 0.0001);
    let ix = gx.floor();
    let iz = gz.floor();
    let u = gx - ix;
    let v = gz - iz;
    let x0 = ix * cell - half;
    let x1 = x0 + cell;
    let z0 = iz * cell - half;
    let z1 = z0 + cell;

    let h_d = get_terrain_height(x1, z0, cfg);
    let h_b = get_terrain_height(x0, z1, cfg);
    if u + v <= 1.0 {
        let h_a = get_terrain_height(x0, z0, cfg);
        h_a + u * (h_d - h_a) + v * (h_b - h_a)
    } else {
        let h_c = get_terrain_height(x1, z1, cfg);
        h_c + (1.0 - u) * (h_b - h_c) + (1.0 - v) * (h_d - h_c)
    }
}

pub fn is_inside_lake(x: f64, z: f64, cfg: &WorldConfig) -> bool {
    let r1 = cfg.oasis_radius + 4.0;
    if (x - cfg.oasis_x).powi(2) + (z - cfg.oasis_z).powi(2) <= r1 * r1 {
        return true;
    }
    let r2 = cfg.highland_lake_radius + 5.0;
    (x - cfg.highland_lake_x).powi(2) + (z - cfg.highland_lake_z).powi(2) <= r2 * r2
}

pub fn is_near_water(x: f64, z: f64, cfg: &WorldConfig) -> bool {
    let r1 = cfg.oasis_radius + 6.0;
    if (x - cfg.oasis_x).powi(2) + (z - cfg.oasis_z).powi(2) <= r1 * r1 {
        return true;
    }
    let r2 = cfg.highland_lake_radius + 6.0;
    (x - cfg.highland_lake_x).powi(2) + (z - cfg.highland_lake_z).powi(2) <= r2 * r2
}

#[allow(dead_code)]
pub fn get_entity_ground_height(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
    let ground_y = get_mesh_terrain_height(x, z, cfg);
    if is_inside_lake(x, z, cfg) {
        ground_y.max(cfg.water_level - 0.85)
    } else {
        ground_y
    }
}

pub fn build_terrain_mesh(wcfg: &WorldConfig, hf: &TerrainHeightfield) -> TerrainMeshBuffers {
    build_terrain_chunk(wcfg, hf, 0, 0, 1)
}

/// Dựng 1 mảnh địa hình trong lưới `grid_size x grid_size` bằng dữ liệu Heightfield Cache trong RAM.
pub fn build_terrain_chunk(
    wcfg: &WorldConfig,
    hf: &TerrainHeightfield,
    cx: usize,
    cz: usize,
    grid_size: usize,
) -> TerrainMeshBuffers {
    let grid = grid_size.max(1);
    let total_segs = hf.segs.max(grid);
    let ix_start = (cx.min(grid - 1) * total_segs) / grid;
    let ix_end = ((cx.min(grid - 1) + 1) * total_segs) / grid;
    let iz_start = (cz.min(grid - 1) * total_segs) / grid;
    let iz_end = ((cz.min(grid - 1) + 1) * total_segs) / grid;

    let segs_x = ix_end.saturating_sub(ix_start).max(1);
    let segs_z = iz_end.saturating_sub(iz_start).max(1);
    let verts_x = segs_x + 1;
    let verts_z = segs_z + 1;
    let total_verts = verts_x * verts_z;

    let size = hf.size;
    let half = hf.half;
    let step = size / (total_segs as f64);
    let eps = step * 0.5;

    let mut positions = Vec::with_capacity(total_verts * 3);
    let mut normals = Vec::with_capacity(total_verts * 3);
    let mut uvs = Vec::with_capacity(total_verts * 2);
    let mut colors = Vec::with_capacity(total_verts * 3);

    for iz in iz_start..=iz_end {
        let z = (iz as f64) * step - half;
        let v = (iz as f32) / (total_segs as f32);
        for ix in ix_start..=ix_end {
            let x = (ix as f64) * step - half;
            let u = (ix as f32) / (total_segs as f32);
            let y = hf.vertex_height(ix, iz);

            positions.push(x as f32);
            positions.push(y as f32);
            positions.push(z as f32);

            uvs.push(u);
            uvs.push(v);

            let h_l = hf.sample_mesh_height(x - eps, z);
            let h_r = hf.sample_mesh_height(x + eps, z);
            let h_d = hf.sample_mesh_height(x, z - eps);
            let h_u = hf.sample_mesh_height(x, z + eps);
            let nx = (h_l - h_r) as f32;
            let ny = (2.0 * eps) as f32;
            let nz = (h_d - h_u) as f32;
            let inv_len = 1.0 / (nx * nx + ny * ny + nz * nz).sqrt().max(1e-6);
            let nnx = nx * inv_len;
            let nny = ny * inv_len;
            let nnz = nz * inv_len;

            normals.push(nnx);
            normals.push(nny);
            normals.push(nnz);

            let rgb = sample_biome_vertex_color(x, y, z, nny, wcfg);
            colors.push(rgb[0]);
            colors.push(rgb[1]);
            colors.push(rgb[2]);
        }
    }

    let mut indices = Vec::with_capacity(segs_x * segs_z * 6);
    for lz in 0..segs_z {
        for lx in 0..segs_x {
            let a = (lz * verts_x + lx) as u32;
            let b = ((lz + 1) * verts_x + lx) as u32;
            let c = ((lz + 1) * verts_x + lx + 1) as u32;
            let d = (lz * verts_x + lx + 1) as u32;
            indices.extend_from_slice(&[a, b, d, b, c, d]);
        }
    }

    TerrainMeshBuffers {
        positions,
        normals,
        uvs,
        colors,
        indices,
    }
}

fn sample_biome_vertex_color(
    x: f64,
    y: f64,
    z: f64,
    normal_y: f32,
    wcfg: &WorldConfig,
) -> [f32; 3] {
    let variation = (((x * 0.045).sin() * (z * 0.045).cos()
        + (x * 0.019 + z * 0.023).cos() * 0.5)
        * 0.045) as f32;
    let y32 = y as f32;

    let mut base = if y32 < -0.55 {
        [0.36, 0.44, 0.34]
    } else if y32 < 0.65 {
        let t = ((y32 + 0.55) / 1.2).clamp(0.0, 1.0);
        lerp_rgb([0.76, 0.68, 0.49], [0.54, 0.69, 0.44], t)
    } else if y32 < 9.0 {
        let t = ((y32 - 0.65) / 8.35).clamp(0.0, 1.0);
        lerp_rgb([0.52, 0.68, 0.43], [0.39, 0.57, 0.38], t)
    } else if y32 < 18.0 {
        let t = ((y32 - 9.0) / 9.0).clamp(0.0, 1.0);
        lerp_rgb([0.39, 0.57, 0.38], [0.50, 0.53, 0.55], t)
    } else if y32 < 29.0 {
        let t = ((y32 - 18.0) / 11.0).clamp(0.0, 1.0);
        lerp_rgb([0.50, 0.53, 0.55], [0.70, 0.74, 0.78], t)
    } else {
        [0.80, 0.84, 0.88]
    };

    let d1 = (x - wcfg.oasis_x).hypot(z - wcfg.oasis_z) - wcfg.oasis_radius;
    let d2 = (x - wcfg.highland_lake_x).hypot(z - wcfg.highland_lake_z) - wcfg.highland_lake_radius;
    let shore_dist = d1.min(d2);
    if shore_dist > -4.0 && shore_dist < 10.0 {
        let sand_w = (1.0 - ((shore_dist - 1.5).abs() / 8.5)).clamp(0.0, 1.0) as f32;
        base = lerp_rgb(base, [0.80, 0.72, 0.52], sand_w * 0.72);
    }

    let cliff_factor = ((0.92 - normal_y) / 0.24).clamp(0.0, 1.0);
    if cliff_factor > 0.01 {
        base = lerp_rgb(base, [0.46, 0.48, 0.51], cliff_factor * 0.85);
    }

    [
        (base[0] + variation).clamp(0.06, 1.0),
        (base[1] + variation).clamp(0.06, 1.0),
        (base[2] + variation).clamp(0.06, 1.0),
    ]
}

fn lerp_rgb(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ]
}

/// Dựng ảnh RGBA độ phân giải đầy đủ cho Bản đồ toàn đảo trong Rust WASM (thay thế vòng lặp TS 90,000 bước).
pub fn build_minimap_rgba(wcfg: &WorldConfig, px_size: usize) -> Vec<u8> {
    let size = px_size.clamp(64, 1024);
    let mut out = vec![255u8; size * size * 4];
    let half = (size as f64) * 0.5;
    let limit = wcfg.island_limit;
    let inv_scale = limit / half;

    for py in 0..size {
        let wz = (((py as f64) + 0.5 - half) * inv_scale).clamp(-limit, limit);
        for px in 0..size {
            let wx = (((px as f64) + 0.5 - half) * inv_scale).clamp(-limit, limit);
            let h = get_terrain_height(wx, wz, wcfg);

            let (mut r, mut g, mut b): (i16, i16, i16) = if is_inside_lake(wx, wz, wcfg) && h < -0.25 {
                (14, 140, 215)
            } else if h < -0.5 {
                (58, 76, 46)
            } else if h < 0.4 {
                (128, 114, 82)
            } else if h < 7.5 {
                (56, 100, 58)
            } else if h < 16.5 {
                (44, 82, 50)
            } else if h < 28.0 {
                (88, 96, 108)
            } else {
                (142, 152, 166)
            };

            let contour = h.rem_euclid(8.0);
            if contour < 0.30 {
                r = (r - 18).max(0);
                g = (g - 18).max(0);
                b = (b - 18).max(0);
            }

            let idx = (py * size + px) * 4;
            out[idx] = r as u8;
            out[idx + 1] = g as u8;
            out[idx + 2] = b as u8;
            out[idx + 3] = 255;
        }
    }

    out
}