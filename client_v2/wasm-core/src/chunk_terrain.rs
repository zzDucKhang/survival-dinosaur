use crate::biome::{get_terrain_height, get_terrain_height_and_biome, BiomeSample};
use crate::terrain::{lerp_rgb, TerrainMeshBuffers, WorldConfig};

struct SkirtBuffers<'a> {
    positions: &'a mut Vec<f32>,
    normals: &'a mut Vec<f32>,
    uvs: &'a mut Vec<f32>,
    colors: &'a mut Vec<f32>,
    biome_weights: &'a mut Vec<f32>,
    indices: &'a mut Vec<u32>,
}

fn push_skirt_strip(
    buf: &mut SkirtBuffers<'_>,
    src_indices: impl Iterator<Item = usize>,
    skirt_depth: f32,
    flip_winding: bool,
) {
    let start = (buf.positions.len() / 3) as u32;
    let mut base_verts: Vec<u32> = Vec::new();

    for src_idx in src_indices {
        base_verts.push(src_idx as u32);
        let p = src_idx * 3;
        let u = src_idx * 2;
        let w = src_idx * 4;
        let pos = [buf.positions[p], buf.positions[p + 1] - skirt_depth, buf.positions[p + 2]];
        let nrm = [buf.normals[p], buf.normals[p + 1], buf.normals[p + 2]];
        let uv = [buf.uvs[u], buf.uvs[u + 1]];
        let col = [buf.colors[p], buf.colors[p + 1], buf.colors[p + 2]];
        let bw = [
            buf.biome_weights[w],
            buf.biome_weights[w + 1],
            buf.biome_weights[w + 2],
            buf.biome_weights[w + 3],
        ];
        buf.positions.extend_from_slice(&pos);
        buf.normals.extend_from_slice(&nrm);
        buf.uvs.extend_from_slice(&uv);
        buf.colors.extend_from_slice(&col);
        buf.biome_weights.extend_from_slice(&bw);
    }

    for i in 0..base_verts.len().saturating_sub(1) {
        let v0 = base_verts[i];
        let v1 = base_verts[i + 1];
        let s0 = start + (i as u32);
        let s1 = start + (i as u32) + 1;
        if flip_winding {
            buf.indices.extend_from_slice(&[v0, s0, v1, v1, s0, s1]);
        } else {
            buf.indices.extend_from_slice(&[v0, v1, s0, v1, s1, s0]);
        }
    }
}

#[derive(Default)]
pub struct TerrainScratchBuffers {
    pub heights: Vec<f64>,
    pub biomes: Vec<BiomeSample>,
}

/// Dựng 1 chunk địa hình vô hạn `(cx, cz)` kích thước `chunk_size × chunk_size` kèm `biome_weights` & `skirt_depth`.
pub fn build_infinite_terrain_chunk(
    wcfg: &WorldConfig,
    cx: i32,
    cz: i32,
    segs_in: usize,
    skirt_depth: f32,
    scratch: &mut TerrainScratchBuffers,
) -> TerrainMeshBuffers {
    let segs = segs_in.max(1);
    let chunk_size = if wcfg.chunk_size > 0.0 { wcfg.chunk_size } else { 64.0 };
    let origin_x = (cx as f64) * chunk_size;
    let origin_z = (cz as f64) * chunk_size;
    let step = chunk_size / (segs as f64);
    let verts_row = segs + 1;
    let grid_w = segs + 3;
    let main_verts = verts_row * verts_row;
    let has_skirt = skirt_depth > 0.0;
    let skirt_verts = if has_skirt { verts_row * 4 } else { 0 };
    let total_verts = main_verts + skirt_verts;

    scratch.heights.clear();
    scratch.heights.resize(grid_w * grid_w, 0.0f64);
    scratch.biomes.clear();
    let missing_cap = main_verts.saturating_sub(scratch.biomes.capacity());
    if missing_cap > 0 {
        scratch.biomes.reserve(missing_cap);
    }
    let heights = &mut scratch.heights;
    let biomes = &mut scratch.biomes;
    for gz in 0..grid_w {
        let iz = (gz as isize) - 1;
        let z = origin_z + (iz as f64) * step;
        let is_core_z = iz >= 0 && iz <= (segs as isize);
        for gx in 0..grid_w {
            let ix = (gx as isize) - 1;
            let x = origin_x + (ix as f64) * step;
            if is_core_z && ix >= 0 && ix <= (segs as isize) {
                let (h, b) = get_terrain_height_and_biome(x, z, wcfg.world_seed, wcfg.water_level);
                heights[gz * grid_w + gx] = h;
                biomes.push(b);
            } else {
                heights[gz * grid_w + gx] =
                    get_terrain_height(x, z, wcfg.world_seed, wcfg.water_level);
            }
        }
    }

    let mut positions = Vec::with_capacity(total_verts * 3);
    let mut normals = Vec::with_capacity(total_verts * 3);
    let mut uvs = Vec::with_capacity(total_verts * 2);
    let mut colors = Vec::with_capacity(total_verts * 3);
    let mut biome_weights = Vec::with_capacity(total_verts * 4);
    let mut min_height = f32::INFINITY;
    let ny = (2.0 * step) as f32;

    for iz in 0..=segs {
        let z = origin_z + (iz as f64) * step;
        let v = (iz as f32) / (segs as f32);
        let gz = iz + 1;
        for ix in 0..=segs {
            let x = origin_x + (ix as f64) * step;
            let u = (ix as f32) / (segs as f32);
            let gx = ix + 1;
            let core_idx = iz * verts_row + ix;
            let y = heights[gz * grid_w + gx];
            let y32 = y as f32;
            if y32 < min_height {
                min_height = y32;
            }

            positions.extend_from_slice(&[(x - origin_x) as f32, y32, (z - origin_z) as f32]);
            uvs.extend_from_slice(&[u, v]);

            let hl = heights[gz * grid_w + gx - 1];
            let hr = heights[gz * grid_w + gx + 1];
            let hd = heights[(gz - 1) * grid_w + gx];
            let hu = heights[(gz + 1) * grid_w + gx];
            let nx = (hl - hr) as f32;
            let nz = (hd - hu) as f32;
            let inv = 1.0 / (nx * nx + ny * ny + nz * nz).sqrt().max(1e-6);
            let nnx = nx * inv;
            let nny = ny * inv;
            let nnz = nz * inv;
            normals.extend_from_slice(&[nnx, nny, nnz]);

            let b = biomes[core_idx];
            biome_weights.extend_from_slice(&b.weights);

            let mut col = b.color;
            let shore_dist = y32 - (wcfg.water_level as f32);
            if shore_dist < -0.20 {
                col = lerp_rgb(col, [0.30, 0.37, 0.28], 0.65);
            } else if shore_dist < 0.75 {
                let sand_t = (1.0 - ((shore_dist - 0.10).abs() / 0.75)).clamp(0.0, 1.0);
                col = lerp_rgb(col, [0.78, 0.70, 0.50], sand_t * 0.65);
            }
            if y32 > 22.0 {
                let snow_t = ((y32 - 22.0) / 8.0).clamp(0.0, 1.0);
                col = lerp_rgb(col, [0.82, 0.86, 0.90], snow_t);
            }
            let cliff_t = ((0.90 - nny) / 0.24).clamp(0.0, 1.0);
            if cliff_t > 0.01 {
                col = lerp_rgb(col, [0.46, 0.48, 0.51], cliff_t * 0.82);
            }
            colors.extend_from_slice(&[
                col[0].clamp(0.06, 1.0),
                col[1].clamp(0.06, 1.0),
                col[2].clamp(0.06, 1.0),
            ]);
        }
    }

    let skirt_tris = if has_skirt { segs * 4 * 2 } else { 0 };
    let mut indices = Vec::with_capacity((segs * segs * 2 + skirt_tris) * 3);
    for lz in 0..segs {
        for lx in 0..segs {
            let a = (lz * verts_row + lx) as u32;
            let b = ((lz + 1) * verts_row + lx) as u32;
            let c = ((lz + 1) * verts_row + lx + 1) as u32;
            let d = (lz * verts_row + lx + 1) as u32;
            indices.extend_from_slice(&[a, b, d, b, c, d]);
        }
    }

    if has_skirt {
        let mut skirt = SkirtBuffers {
            positions: &mut positions,
            normals: &mut normals,
            uvs: &mut uvs,
            colors: &mut colors,
            biome_weights: &mut biome_weights,
            indices: &mut indices,
        };
        push_skirt_strip(&mut skirt, 0..=segs, skirt_depth, false);
        push_skirt_strip(&mut skirt, (0..=segs).map(|ix| segs * verts_row + ix), skirt_depth, true);
        push_skirt_strip(&mut skirt, (0..=segs).map(|iz| iz * verts_row), skirt_depth, true);
        push_skirt_strip(&mut skirt, (0..=segs).map(|iz| iz * verts_row + segs), skirt_depth, false);
    }

    if !min_height.is_finite() {
        min_height = 0.0;
    }

    let water_depths = if min_height < (wcfg.water_level as f32) + 0.15 {
        const WATER_SEGS: usize = 16;
        const WATER_ROW: usize = WATER_SEGS + 1;
        let mut depths = Vec::with_capacity(WATER_ROW * WATER_ROW);
        let wl = wcfg.water_level;
        if segs % WATER_SEGS == 0 {
            let stride = segs / WATER_SEGS;
            for iz in 0..=WATER_SEGS {
                let gz = iz * stride + 1;
                for ix in 0..=WATER_SEGS {
                    let gx = ix * stride + 1;
                    depths.push((wl - heights[gz * grid_w + gx]) as f32);
                }
            }
        } else {
            let wstep = chunk_size / (WATER_SEGS as f64);
            for iz in 0..=WATER_SEGS {
                let wz = origin_z + (iz as f64) * wstep;
                for ix in 0..=WATER_SEGS {
                    let wx = origin_x + (ix as f64) * wstep;
                    let h = get_terrain_height(wx, wz, wcfg.world_seed, wl);
                    depths.push((wl - h) as f32);
                }
            }
        }
        depths
    } else {
        Vec::new()
    };

    TerrainMeshBuffers {
        positions,
        normals,
        uvs,
        colors,
        biome_weights,
        indices,
        water_depths,
        min_height,
    }
}
