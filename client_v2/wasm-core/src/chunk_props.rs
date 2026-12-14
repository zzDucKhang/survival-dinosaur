use crate::biome::{
    get_terrain_height, is_near_water, is_under_water, sample_biome, BiomeId,
};
use crate::foliage::{compose_mat4, compose_slope_aligned_mat4};
use crate::noise::{hash2d, hash_to_float01, splitmix64};
use crate::terrain::WorldConfig;

pub const INFINITE_LAYER_COUNT: usize = 7;
const CHUNK_SUB_GRID: usize = 8;
const SPRUCE_SCALES: [f64; 5] = [0.95, 1.45, 2.25, 3.20, 4.25];
const PINE_SCALES: [f64; 4] = [3.2, 5.8, 9.4, 13.0];
const BROADLEAF_SCALES: [f64; 4] = [3.2, 4.6, 6.2, 8.2];

fn biome_broadleaf_prob(id: BiomeId) -> f64 {
    match id {
        BiomeId::PineForest => 0.05,
        BiomeId::Swamp => 0.035,
        BiomeId::Desert => 0.0,
        BiomeId::Highlands => 0.025,
        BiomeId::Plains => 0.06,
    }
}

// Tọa độ thân cây cục bộ (lx, lz, local_radius) khớp 100% với model GLB sau prepareLayerSubMeshes
const SPRUCE_TRUNKS: [(f64, f64, f64); 3] = [
    (0.0, 0.0, 0.38),
    (-0.48, 3.145, 0.30),
    (0.0, 5.07, 0.17),
];
const PINE_TRUNKS: [(f64, f64, f64); 3] = [
    (-0.956, -0.014, 0.08),
    (0.044, -0.024, 0.08),
    (1.039, -0.024, 0.08),
];

fn sample_terrain_mesh_4m(
    x: f64,
    z: f64,
    seed: u64,
    water_level: f64,
    chunk_size: f64,
) -> f64 {
    let cs = if chunk_size > 0.0 { chunk_size } else { 64.0 };
    let cell = cs / 16.0;
    let gx = (x / cell).floor();
    let gz = (z / cell).floor();
    let u = x / cell - gx;
    let v = z / cell - gz;
    let x0 = gx * cell;
    let x1 = x0 + cell;
    let z0 = gz * cell;
    let z1 = z0 + cell;
    let h_d = get_terrain_height(x1, z0, seed, water_level);
    let h_b = get_terrain_height(x0, z1, seed, water_level);
    if u + v <= 1.0 {
        let h_a = get_terrain_height(x0, z0, seed, water_level);
        h_a + u * (h_d - h_a) + v * (h_b - h_a)
    } else {
        let h_c = get_terrain_height(x1, z1, seed, water_level);
        h_c + (1.0 - u) * (h_b - h_c) + (1.0 - v) * (h_d - h_c)
    }
}

#[allow(clippy::too_many_arguments)]
fn validate_and_push_tree_trunks(
    obstacles: &mut Vec<RockObstacle>,
    x: f64,
    z: f64,
    scale: f64,
    max_y: f64,
    max_spread: f64,
    is_swamp: bool,
    cfg: &WorldConfig,
    mat: &[f32; 16],
    trunks: &[(f64, f64, f64); 3],
) -> Option<f64> {
    let m0 = mat[0] as f64;
    let m2 = mat[2] as f64;
    let m8 = mat[8] as f64;
    let m10 = mat[10] as f64;
    let water_clearance = cfg.water_level + if is_swamp { 0.05 } else { 0.22 };

    let mut min_all = f64::INFINITY;
    let mut max_eff = f64::NEG_INFINITY;
    let mut trunk_coords = [(0.0f64, 0.0f64, 0.0f64); 3];

    for (idx, &(lx, lz, lr)) in trunks.iter().enumerate() {
        let tx = x + lx * m0 + lz * m8;
        let tz = z + lx * m2 + lz * m10;
        let h_raw = get_terrain_height(tx, tz, cfg.world_seed, cfg.water_level);
        let h_mesh = sample_terrain_mesh_4m(
            tx,
            tz,
            cfg.world_seed,
            cfg.water_level,
            cfg.chunk_size,
        );
        let h_eff = h_raw.min(h_mesh);

        let h1 = sample_terrain_mesh_4m(tx - 1.2, tz, cfg.world_seed, cfg.water_level, cfg.chunk_size);
        let h2 = sample_terrain_mesh_4m(tx + 1.2, tz, cfg.world_seed, cfg.water_level, cfg.chunk_size);
        let h3 = sample_terrain_mesh_4m(tx, tz - 1.2, cfg.world_seed, cfg.water_level, cfg.chunk_size);
        let h4 = sample_terrain_mesh_4m(tx, tz + 1.2, cfg.world_seed, cfg.water_level, cfg.chunk_size);
        let trunk_min_h = h_eff.min(h1.min(h2).min(h3.min(h4)));

        if trunk_min_h < water_clearance || h_eff > max_y {
            return None;
        }
        if !is_swamp
            && (is_under_water(tx - 2.5, tz, cfg.world_seed, cfg.water_level)
                || is_under_water(tx + 2.5, tz, cfg.world_seed, cfg.water_level)
                || is_under_water(tx, tz - 2.5, cfg.world_seed, cfg.water_level)
                || is_under_water(tx, tz + 2.5, cfg.world_seed, cfg.water_level))
        {
            return None;
        }

        min_all = min_all.min(trunk_min_h);
        max_eff = max_eff.max(h_eff);
        trunk_coords[idx] = (tx, tz, (lr * scale).max(0.22));
    }

    if max_eff - min_all > max_spread {
        return None;
    }

    for (tx, tz, radius) in trunk_coords {
        obstacles.push(RockObstacle {
            x: tx,
            z: tz,
            radius,
            base_y: min_all,
            top_y: min_all + 25.0,
            ground_y: min_all,
            is_tree: true,
        });
    }
    Some(min_all)
}
const FERN_SCALES: [f32; 4] = [1.6, 2.5, 3.6, 5.0];
const WEED_SCALES: [f32; 4] = [1.4, 2.2, 3.2, 4.4];

#[derive(Clone, Copy, Debug)]
pub struct RockObstacle {
    pub x: f64,
    pub z: f64,
    pub radius: f64,
    pub base_y: f64,
    pub top_y: f64,
    pub ground_y: f64,
    pub is_tree: bool,
}

pub struct ChunkPropsOutput {
    pub obstacles: Vec<RockObstacle>,
    pub layer_matrices: [Vec<f32>; INFINITE_LAYER_COUNT],
}

struct ChunkFootprint {
    h_center: f64,
    h_min: f64,
    h_max: f64,
    h_avg: f64,
    slope_x: f32,
    slope_z: f32,
}

fn sample_chunk_footprint(
    x: f64,
    z: f64,
    r: f64,
    seed: u64,
    water_level: f64,
) -> ChunkFootprint {
    let rad = r.max(0.6);
    let hc = get_terrain_height(x, z, seed, water_level);
    let hl = get_terrain_height(x - rad, z, seed, water_level);
    let hr = get_terrain_height(x + rad, z, seed, water_level);
    let hd = get_terrain_height(x, z - rad, seed, water_level);
    let hu = get_terrain_height(x, z + rad, seed, water_level);

    let h_min = hc.min(hl).min(hr).min(hd).min(hu);
    let h_max = hc.max(hl).max(hr).max(hd).max(hu);
    let h_avg = (hc + hl + hr + hd + hu) * 0.2;
    let inv_span = 1.0 / (2.0 * rad);
    ChunkFootprint {
        h_center: hc,
        h_min,
        h_max,
        h_avg,
        slope_x: ((hr - hl) * inv_span) as f32,
        slope_z: ((hu - hd) * inv_span) as f32,
    }
}

#[inline]
fn biome_prop_probs(b: BiomeId) -> (f64, f64, f64) {
    match b {
        BiomeId::PineForest => (0.07, 0.16, 0.12),
        BiomeId::Swamp => (0.03, 0.04, 0.06),
        BiomeId::Desert => (0.17, 0.00, 0.008),
        BiomeId::Highlands => (0.21, 0.05, 0.03),
        BiomeId::Plains => (0.05, 0.03, 0.02),
    }
}

#[inline]
fn biome_detail_probs(b: BiomeId) -> (f64, f64) {
    match b {
        BiomeId::Plains => (0.10, 0.42),
        BiomeId::PineForest => (0.26, 0.18),
        BiomeId::Swamp => (0.48, 0.18),
        BiomeId::Desert => (0.00, 0.06),
        BiomeId::Highlands => (0.06, 0.08),
    }
}

/// Sinh vật cản & ma trận 6 layer xác định 100% cho chunk `(cx, cz)`, đồng bộ tuyệt đối với Go Server.
pub fn generate_chunk_props(
    cx: i32,
    cz: i32,
    cfg: &WorldConfig,
    build_matrices: bool,
) -> ChunkPropsOutput {
    let chunk_size = if cfg.chunk_size > 0.0 { cfg.chunk_size } else { 64.0 };
    let cell_size = chunk_size / (CHUNK_SUB_GRID as f64);
    let origin_x = (cx as f64) * chunk_size;
    let origin_z = (cz as f64) * chunk_size;
    let chunk_seed = hash2d(cx as i64, cz as i64, cfg.world_seed);

    let mut obstacles = Vec::with_capacity(16);
    let mut layer_matrices: [Vec<f32>; INFINITE_LAYER_COUNT] = Default::default();

    for gz in 0..CHUNK_SUB_GRID {
        for gx in 0..CHUNK_SUB_GRID {
            let cell_seed = hash2d(gx as i64, gz as i64, chunk_seed);
            let jx = hash_to_float01(splitmix64(cell_seed ^ 0x1111111111111111));
            let jz = hash_to_float01(splitmix64(cell_seed ^ 0x2222222222222222));
            let x = origin_x + ((gx as f64) + 0.12 + jx * 0.76) * cell_size;
            let z = origin_z + ((gz as f64) + 0.12 + jz * 0.76) * cell_size;

            if x * x + z * z >= 16.0 * 16.0 {
                let biome = sample_biome(x, z, cfg.world_seed);
                let (rock_prob, spruce_prob, pine_prob) = biome_prop_probs(biome.id);
                let role_roll = hash_to_float01(splitmix64(cell_seed ^ 0x3333333333333333));
                let r1 = splitmix64(cell_seed ^ 0x4444444444444444);
                let r2 = splitmix64(cell_seed ^ 0x5555555555555555);
                let r3 = splitmix64(cell_seed ^ 0x6666666666666666);
                let r4 = splitmix64(cell_seed ^ 0x7777777777777777);

                if role_roll < rock_prob {
                    let (max_y, size_boost) = match biome.id {
                        BiomeId::Desert => (24.0, 1.25),
                        BiomeId::Highlands => (36.0, 1.18),
                        _ => (24.0, 1.0),
                    };
                    let h_center = get_terrain_height(x, z, cfg.world_seed, cfg.water_level);
                    if h_center >= cfg.water_level - 0.10 && h_center <= max_y {
                        let rx = (1.15 + hash_to_float01(r1) * 2.15) * size_boost;
                        let ry = (0.75 + hash_to_float01(r2) * 2.25) * size_boost;
                        let rz = (1.15 + hash_to_float01(r3) * 2.20) * size_boost;
                        let max_xz = rx.max(rz);
                        let fp = sample_chunk_footprint(
                            x,
                            z,
                            max_xz * 0.65,
                            cfg.world_seed,
                            cfg.water_level,
                        );
                        if fp.h_max - fp.h_min <= ry * 0.55 + 0.25 {
                            let mut base_y = fp.h_min.max(fp.h_center - ry * 0.32);
                            base_y -= ry * 0.12;
                            let top_y = base_y + ry;
                            if top_y - fp.h_center >= 0.35 {
                                obstacles.push(RockObstacle {
                                    x,
                                    z,
                                    radius: max_xz * 0.86,
                                    base_y,
                                    top_y,
                                    ground_y: fp.h_center,
                                    is_tree: false,
                                });
                                if build_matrices {
                                    let layer_idx = if (r4 % 3) == 0 { 1 } else { 0 };
                                    let yaw = (hash_to_float01(r4) * std::f64::consts::TAU) as f32;
                                    let mat = compose_slope_aligned_mat4(
                                        (x - origin_x) as f32,
                                        base_y as f32,
                                        (z - origin_z) as f32,
                                        yaw,
                                        (fp.slope_x * 0.45).clamp(-0.25, 0.25),
                                        (fp.slope_z * 0.45).clamp(-0.25, 0.25),
                                        rx as f32,
                                        ry as f32,
                                        rz as f32,
                                    );
                                    layer_matrices[layer_idx].extend_from_slice(&mat);
                                }
                            }
                        }
                    }
                } else if role_roll < rock_prob + spruce_prob {
                    let blocked = if biome.id == BiomeId::Swamp {
                        is_under_water(x, z, cfg.world_seed, cfg.water_level)
                    } else {
                        is_near_water(x, z, cfg.world_seed, cfg.water_level)
                    };
                    if !blocked {
                        let s = SPRUCE_SCALES[(r1 % 5) as usize];
                        let fp = sample_chunk_footprint(
                            x,
                            z,
                            s * 0.6,
                            cfg.world_seed,
                            cfg.water_level,
                        );
                        let max_y = if biome.id == BiomeId::Highlands { 18.0 } else { 23.0 };
                        if fp.h_center >= cfg.water_level + 0.15
                            && fp.h_center <= max_y
                            && fp.h_max - fp.h_min <= 2.8 + s * 0.15
                        {
                            let sf = s as f32;
                            let yaw = (hash_to_float01(r2) * std::f64::consts::TAU) as f32;
                            let tilt_x = (((r3 % 5) as f32) - 2.0) * 0.01;
                            let tilt_z = (((r4 % 3) as f32) - 1.0) * 0.01;
                            let mat_rot = compose_mat4(
                                (x - origin_x) as f32, 0.0, (z - origin_z) as f32, yaw, tilt_x, tilt_z, sf, sf, sf,
                            );
                            if let Some(min_all) = validate_and_push_tree_trunks(
                                &mut obstacles,
                                x,
                                z,
                                s,
                                max_y,
                                0.85,
                                biome.id == BiomeId::Swamp,
                                cfg,
                                &mat_rot,
                                &SPRUCE_TRUNKS,
                            ) {
                                if build_matrices {
                                    let by = (min_all as f32) - (0.24f32).max(0.16 * sf);
                                    let mut mat = mat_rot;
                                    mat[13] = by;
                                    layer_matrices[2].extend_from_slice(&mat);
                                }
                            }
                        }
                    }
                } else if role_roll < rock_prob + spruce_prob + pine_prob {
                    let blocked = if biome.id == BiomeId::Swamp {
                        is_under_water(x, z, cfg.world_seed, cfg.water_level)
                    } else {
                        is_near_water(x, z, cfg.world_seed, cfg.water_level)
                    };
                    if !blocked {
                        let s = PINE_SCALES[(r1 % 4) as usize];
                        let fp = sample_chunk_footprint(
                            x,
                            z,
                            s * 0.18,
                            cfg.world_seed,
                            cfg.water_level,
                        );
                        let max_y = if biome.id == BiomeId::Highlands { 17.5 } else { 22.0 };
                        if fp.h_center >= cfg.water_level + 0.15
                            && fp.h_center <= max_y
                            && fp.h_max - fp.h_min <= 2.6 + s * 0.05
                        {
                            let sf = s as f32;
                            let yaw = (hash_to_float01(r2) * std::f64::consts::TAU) as f32;
                            let tilt_x = (((r3 % 5) as f32) - 2.0) * 0.01;
                            let tilt_z = (((r4 % 3) as f32) - 1.0) * 0.01;
                            let mat_rot = compose_mat4(
                                (x - origin_x) as f32, 0.0, (z - origin_z) as f32, yaw, tilt_x, tilt_z, sf, sf, sf,
                            );
                            if let Some(min_all) = validate_and_push_tree_trunks(
                                &mut obstacles,
                                x,
                                z,
                                s,
                                max_y,
                                0.65,
                                biome.id == BiomeId::Swamp,
                                cfg,
                                &mat_rot,
                                &PINE_TRUNKS,
                            ) {
                                if build_matrices {
                                    let by = (min_all as f32) - (0.22f32).max(0.05 * sf);
                                    let mut mat = mat_rot;
                                    mat[13] = by;
                                    layer_matrices[3].extend_from_slice(&mat);
                                }
                            }
                        }
                    }
                } else {
                    let broadleaf_prob = biome_broadleaf_prob(biome.id);
                    let used_prob = rock_prob + spruce_prob + pine_prob;
                    if broadleaf_prob > 0.0
                        && role_roll >= used_prob
                        && role_roll < used_prob + broadleaf_prob
                    {
                        let scale = BROADLEAF_SCALES[(r1 % 4) as usize];
                        let is_swamp = biome.id == BiomeId::Swamp;
                        let min_clearance = if is_swamp {
                            cfg.water_level + 0.1
                        } else {
                            cfg.water_level + 0.28
                        };
                        let max_y = if biome.id == BiomeId::Highlands {
                            17.5
                        } else {
                            22.0
                        };
                        let h0 = get_terrain_height(x, z, cfg.world_seed, cfg.water_level);
                        let h1 = get_terrain_height(x - 1.2, z, cfg.world_seed, cfg.water_level);
                        let h2 = get_terrain_height(x + 1.2, z, cfg.world_seed, cfg.water_level);
                        let h3 = get_terrain_height(x, z - 1.2, cfg.world_seed, cfg.water_level);
                        let h4 = get_terrain_height(x, z + 1.2, cfg.world_seed, cfg.water_level);
                        let h_min = h0.min(h1).min(h2).min(h3).min(h4);
                        let h_max = h0.max(h1).max(h2).max(h3).max(h4);
                        if h_min >= min_clearance && h0 <= max_y && h_max - h_min <= 1.45 {
                            if build_matrices {
                                let yaw = (hash_to_float01(r2) * std::f64::consts::TAU) as f32;
                                let pitch = (((r3 % 5) as i64 - 2) as f32) * 0.01;
                                let roll = (((r4 % 3) as i64 - 1) as f32) * 0.01;
                                let mat = compose_mat4(
                                    (x - origin_x) as f32,
                                    (h_min as f32) - 0.08,
                                    (z - origin_z) as f32,
                                    yaw,
                                    pitch,
                                    roll,
                                    scale as f32,
                                    scale as f32,
                                    scale as f32,
                                );
                                layer_matrices[6].extend_from_slice(&mat);
                            }
                            obstacles.push(RockObstacle {
                                x,
                                z,
                                radius: (0.095 * scale).max(0.28),
                                base_y: h_min - 0.5,
                                top_y: h_min + scale * 1.5,
                                ground_y: h_min,
                                is_tree: true,
                            });
                        }
                    }
                }
            }

            if build_matrices {
                let d_seed = splitmix64(cell_seed ^ 0x8888888888888888);
                let djx = hash_to_float01(splitmix64(d_seed ^ 0x123456789abcdef0));
                let djz = hash_to_float01(splitmix64(d_seed ^ 0x0fedcba987654321));
                let dx = origin_x + ((gx as f64) + 0.10 + djx * 0.80) * cell_size;
                let dz = origin_z + ((gz as f64) + 0.10 + djz * 0.80) * cell_size;
                if dx * dx + dz * dz < 8.0 * 8.0 {
                    continue;
                }
                let d_biome = sample_biome(dx, dz, cfg.world_seed);
                let (fern_prob, weed_prob) = biome_detail_probs(d_biome.id);
                let d_roll = hash_to_float01(splitmix64(d_seed ^ 0x9999999999999999));
                let d1 = splitmix64(d_seed ^ 0xaaaaaaaaaaaaaaaa);
                let d2 = splitmix64(d_seed ^ 0xbbbbbbbbbbbbbbbb);
                let yaw = (hash_to_float01(d2) * std::f64::consts::TAU) as f32;

                if d_roll < fern_prob {
                    let s = FERN_SCALES[(d1 % 4) as usize];
                    let fp = sample_chunk_footprint(
                        dx,
                        dz,
                        (s as f64) * 0.85,
                        cfg.world_seed,
                        cfg.water_level,
                    );
                    let min_y = if d_biome.id == BiomeId::Swamp {
                        cfg.water_level - 0.10
                    } else {
                        cfg.water_level + 0.12
                    };
                    let h_mesh = sample_terrain_mesh_4m(
                        dx,
                        dz,
                        cfg.world_seed,
                        cfg.water_level,
                        chunk_size,
                    );
                    if fp.h_center >= min_y
                        && fp.h_min >= cfg.water_level + 0.05
                        && fp.h_center <= 18.0
                        && fp.h_max - fp.h_min <= 0.95 + (s as f64) * 0.18
                    {
                        let by = (fp.h_min.min(h_mesh) as f32) - 0.08 * s;
                        let mat = compose_slope_aligned_mat4(
                            (dx - origin_x) as f32,
                            by,
                            (dz - origin_z) as f32,
                            yaw,
                            fp.slope_x.clamp(-0.42, 0.42),
                            fp.slope_z.clamp(-0.42, 0.42),
                            s,
                            s,
                            s,
                        );
                        layer_matrices[4].extend_from_slice(&mat);
                    }
                } else if d_roll < fern_prob + weed_prob {
                    let s = WEED_SCALES[(d1 % 4) as usize];
                    let fp = sample_chunk_footprint(
                        dx,
                        dz,
                        (s as f64) * 0.85,
                        cfg.world_seed,
                        cfg.water_level,
                    );
                    let h_mesh = sample_terrain_mesh_4m(
                        dx,
                        dz,
                        cfg.world_seed,
                        cfg.water_level,
                        chunk_size,
                    );
                    if fp.h_center >= cfg.water_level + 0.10
                        && fp.h_min >= cfg.water_level + 0.05
                        && fp.h_center <= 16.0
                        && fp.h_max - fp.h_min <= 0.95 + (s as f64) * 0.18
                    {
                        let by = (fp.h_min.min(h_mesh) as f32) - 0.08 * s;
                        let mat = compose_slope_aligned_mat4(
                            (dx - origin_x) as f32,
                            by,
                            (dz - origin_z) as f32,
                            yaw,
                            fp.slope_x.clamp(-0.42, 0.42),
                            fp.slope_z.clamp(-0.42, 0.42),
                            s,
                            s,
                            s,
                        );
                        layer_matrices[5].extend_from_slice(&mat);
                    }
                }
            }
        }
    }

    ChunkPropsOutput {
        obstacles,
        layer_matrices,
    }
}
