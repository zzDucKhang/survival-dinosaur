use serde::Deserialize;

use crate::biome::{
    get_terrain_height as biome_get_terrain_height,
    is_near_water as biome_is_near_water,
    is_under_water as biome_is_under_water,
    sample_biome as biome_sample,
};

fn default_world_seed() -> u64 {
    20261130
}

fn default_chunk_size() -> f64 {
    64.0
}

fn default_infinite_world() -> bool {
    true
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
#[allow(dead_code)]
pub struct WorldConfig {
    #[serde(default = "default_world_seed")]
    pub world_seed: u64,
    #[serde(default = "default_chunk_size")]
    pub chunk_size: f64,
    #[serde(default = "default_infinite_world")]
    pub infinite_world: bool,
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
    pub biome_weights: Vec<f32>,
    pub indices: Vec<u32>,
    pub water_depths: Vec<f32>,
    pub min_height: f32,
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
        let ground_y = if cfg.infinite_world {
            get_terrain_height(x, z, cfg)
        } else {
            self.sample_mesh_height(x, z)
        };
        if ground_y < cfg.water_level {
            ground_y.max(cfg.water_level - 0.85)
        } else {
            ground_y
        }
    }
}

pub fn get_terrain_height(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
    biome_get_terrain_height(x, z, cfg.world_seed, cfg.water_level)
}

#[allow(dead_code)]
pub fn get_mesh_terrain_height(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
    if cfg.infinite_world {
        return get_terrain_height(x, z, cfg);
    }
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
    biome_is_under_water(x, z, cfg.world_seed, cfg.water_level)
}

pub fn is_near_water(x: f64, z: f64, cfg: &WorldConfig) -> bool {
    biome_is_near_water(x, z, cfg.world_seed, cfg.water_level)
}

#[allow(dead_code)]
pub fn get_entity_ground_height(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
    let ground_y = get_mesh_terrain_height(x, z, cfg);
    if ground_y < cfg.water_level {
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
        biome_weights: Vec::new(),
        indices,
        water_depths: Vec::new(),
        min_height: 0.0,
    }
}

fn sample_biome_vertex_color(
    x: f64,
    y: f64,
    z: f64,
    normal_y: f32,
    wcfg: &WorldConfig,
) -> [f32; 3] {
    let y32 = y as f32;
    let mut base = biome_sample(x, z, wcfg.world_seed).color;

    let shore_dist = y32 - (wcfg.water_level as f32);
    if shore_dist < -0.20 {
        base = lerp_rgb(base, [0.30, 0.37, 0.28], 0.65);
    } else if shore_dist < 0.75 {
        let sand_w = (1.0 - ((shore_dist - 0.10).abs() / 0.75)).clamp(0.0, 1.0);
        base = lerp_rgb(base, [0.80, 0.72, 0.52], sand_w * 0.65);
    }
    if y32 > 22.0 {
        let snow_t = ((y32 - 22.0) / 8.0).clamp(0.0, 1.0);
        base = lerp_rgb(base, [0.82, 0.86, 0.90], snow_t);
    }

    let cliff_factor = ((0.92 - normal_y) / 0.24).clamp(0.0, 1.0);
    if cliff_factor > 0.01 {
        base = lerp_rgb(base, [0.46, 0.48, 0.51], cliff_factor * 0.85);
    }

    [
        base[0].clamp(0.06, 1.0),
        base[1].clamp(0.06, 1.0),
        base[2].clamp(0.06, 1.0),
    ]
}

pub(crate) fn lerp_rgb(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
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

/// Dựng ảnh RGBA bản đồ vùng vô hạn `span × span` quanh `(center_x, center_z)` theo 5 Biome, mực nước & đường đồng mức.
pub fn build_minimap_region_rgba(
    wcfg: &WorldConfig,
    center_x: f64,
    center_z: f64,
    span: f64,
    px_size: usize,
) -> Vec<u8> {
    let size = px_size.clamp(64, 1024);
    let safe_span = if span.is_finite() && span > 1.0 { span } else { 1024.0 };
    let mut out = vec![255u8; size * size * 4];
    let half = (size as f64) * 0.5;
    let inv_scale = safe_span / (size as f64);

    for py in 0..size {
        let wz = center_z + ((py as f64) + 0.5 - half) * inv_scale;
        for px in 0..size {
            let wx = center_x + ((px as f64) + 0.5 - half) * inv_scale;
            let h = get_terrain_height(wx, wz, wcfg);

            let (mut r, mut g, mut b): (i16, i16, i16) = if h < wcfg.water_level - 0.05 {
                let depth_t = ((wcfg.water_level - h) / 4.0).clamp(0.0, 1.0);
                let rr = (16.0 - depth_t * 6.0) as i16;
                let gg = (146.0 - depth_t * 48.0) as i16;
                let bb = (218.0 - depth_t * 42.0) as i16;
                (rr, gg, bb)
            } else {
                let mut col = biome_sample(wx, wz, wcfg.world_seed).color;
                let shore_dist = (h - wcfg.water_level) as f32;
                if shore_dist < 0.65 {
                    let sand_t = (1.0 - (shore_dist / 0.65)).clamp(0.0, 1.0);
                    col = lerp_rgb(col, [0.78, 0.70, 0.50], sand_t * 0.65);
                }
                if h > 22.0 {
                    let snow_t = (((h - 22.0) / 8.0) as f32).clamp(0.0, 1.0);
                    col = lerp_rgb(col, [0.84, 0.88, 0.92], snow_t);
                }
                (
                    (col[0] * 215.0).clamp(16.0, 245.0) as i16,
                    (col[1] * 215.0).clamp(16.0, 245.0) as i16,
                    (col[2] * 215.0).clamp(16.0, 245.0) as i16,
                )
            };

            let contour = h.rem_euclid(8.0);
            if contour < 0.35 && h >= wcfg.water_level - 0.05 {
                r = (r - 20).max(0);
                g = (g - 20).max(0);
                b = (b - 20).max(0);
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