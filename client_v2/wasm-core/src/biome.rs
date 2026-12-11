use crate::noise::{clamp01, clamp_f64, fbm2d, noise2d, ridged2d, smoothstep};

#[repr(u8)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum BiomeId {
    Plains = 0,
    PineForest = 1,
    Swamp = 2,
    Desert = 3,
    Highlands = 4,
}

#[derive(Clone, Copy, Debug)]
pub struct BiomeSample {
    pub id: BiomeId,
    /// Trọng số pha trộn 4 kênh cho Terrain Splatting: [Grass/Plains, Forest/Mud, Sand/Desert, Rock/Highlands]
    pub weights: [f32; 4],
    pub color: [f32; 3],
}

struct BiomeEval {
    sample: BiomeSample,
    continentalness: f64,
    raw_weights: [f64; 5],
}

const BIOME_PALETTE: [[f32; 3]; 5] = [
    [0.48, 0.67, 0.38], // Plains
    [0.32, 0.52, 0.33], // PineForest
    [0.33, 0.43, 0.27], // Swamp
    [0.82, 0.71, 0.46], // Desert
    [0.52, 0.55, 0.58], // Highlands
];

fn evaluate_biome(x: f64, z: f64, seed: u64) -> BiomeEval {
    let dist_origin = (x * x + z * z).sqrt();
    let raw_c = fbm2d(x * 0.0012, z * 0.0012, seed ^ 0x243f6a8885a308d3, 3, 2.0, 0.5);
    let t = fbm2d(
        x * 0.00095 + 19.7,
        z * 0.00095 - 13.3,
        seed ^ 0x13198a2e03707344,
        3,
        2.0,
        0.5,
    );
    let m = fbm2d(
        x * 0.00105 - 29.1,
        z * 0.00105 + 23.9,
        seed ^ 0xa4093822299f31d0,
        3,
        2.0,
        0.5,
    );

    let mut c = raw_c;
    if dist_origin < 200.0 {
        let origin_blend = 1.0 - smoothstep(45.0, 200.0, dist_origin);
        let safe_c = clamp_f64(raw_c, -0.06, 0.14);
        c = raw_c * (1.0 - origin_blend) + safe_c * origin_blend;
    }

    let s_high = smoothstep(0.12, 0.32, c) * 1.85;
    let lowland = 1.0 - smoothstep(0.14, 0.34, c);
    let s_swamp =
        (1.0 - smoothstep(-0.02, 0.16, c)) * smoothstep(-0.04, 0.16, m) * lowland * 1.35;
    let s_desert =
        smoothstep(-0.02, 0.18, t) * (1.0 - smoothstep(-0.14, 0.08, m)) * lowland * 1.35;
    let s_forest =
        (1.0 - smoothstep(0.02, 0.24, t)) * smoothstep(-0.12, 0.12, m) * lowland * 1.25;

    let t_abs = if t < 0.0 { -t } else { t };
    let m_abs = if m < 0.0 { -m } else { m };
    let s_plains =
        (0.32 + 0.36 * (1.0 - clamp01(t_abs * 1.5)) * (1.0 - clamp01(m_abs * 1.5))) * lowland;

    let raw = [
        s_plains * s_plains,
        s_forest * s_forest,
        s_swamp * s_swamp,
        s_desert * s_desert,
        s_high * s_high,
    ];
    let sum = raw[0] + raw[1] + raw[2] + raw[3] + raw[4];
    let mut bw = [0.0f64; 5];
    if sum <= 1e-12 {
        bw[0] = 1.0;
    } else {
        let inv = 1.0 / sum;
        for i in 0..5 {
            bw[i] = raw[i] * inv;
        }
    }

    let mut best_idx = 0usize;
    let mut best_w = bw[0];
    for i in 1..5 {
        if bw[i] > best_w {
            best_w = bw[i];
            best_idx = i;
        }
    }
    let id = match best_idx {
        1 => BiomeId::PineForest,
        2 => BiomeId::Swamp,
        3 => BiomeId::Desert,
        4 => BiomeId::Highlands,
        _ => BiomeId::Plains,
    };

    let mut w0 = (bw[0] + 0.30 * bw[1]) as f32;
    let mut w1 = (0.70 * bw[1] + bw[2]) as f32;
    let mut w2 = bw[3] as f32;
    let mut w3 = bw[4] as f32;
    let w_sum = w0 + w1 + w2 + w3;
    if w_sum > 0.0 {
        let inv_w = 1.0 / w_sum;
        w0 *= inv_w;
        w1 *= inv_w;
        w2 *= inv_w;
        w3 *= inv_w;
    } else {
        w0 = 1.0;
    }

    let mut col = [0.0f32; 3];
    for i in 0..5 {
        let wi = bw[i] as f32;
        col[0] += BIOME_PALETTE[i][0] * wi;
        col[1] += BIOME_PALETTE[i][1] * wi;
        col[2] += BIOME_PALETTE[i][2] * wi;
    }

    BiomeEval {
        sample: BiomeSample {
            id,
            weights: [w0, w1, w2, w3],
            color: col,
        },
        continentalness: c,
        raw_weights: bw,
    }
}

pub fn sample_biome(x: f64, z: f64, seed: u64) -> BiomeSample {
    evaluate_biome(x, z, seed).sample
}

/// Sinh độ cao địa hình vô hạn + BiomeSample trong 1 lần đánh giá duy nhất, đồng bộ tuyệt đối Rust <-> Go Server.
pub fn get_terrain_height_and_biome(
    x: f64,
    z: f64,
    seed: u64,
    water_level: f64,
) -> (f64, BiomeSample) {
    let ev = evaluate_biome(x, z, seed);
    let c = ev.continentalness;
    let bw = ev.raw_weights;
    let dist_origin = (x * x + z * z).sqrt();

    let sea_blend = 1.0 - smoothstep(-0.42, -0.10, c);
    let land_rise = smoothstep(-0.14, 0.25, c) * 7.5;
    let high_rise = smoothstep(0.18, 0.55, c) * 20.0;
    let mut cont_h = 0.9 - sea_blend * 16.5 + land_rise + high_rise;

    let mut r_noise = fbm2d(
        x * 0.0016 + 7.1,
        z * 0.0016 - 4.9,
        seed ^ 0x517cc1b727220a95,
        2,
        2.0,
        0.5,
    );
    if r_noise < 0.0 {
        r_noise = -r_noise;
    }
    let river_fade_origin = smoothstep(45.0, 90.0, dist_origin);
    let river_factor = (1.0 - smoothstep(0.018, 0.082, r_noise))
        * (1.0 - smoothstep(0.14, 0.28, c))
        * river_fade_origin;
    if river_factor > 0.0 {
        let river_bed = water_level - 4.5;
        if cont_h > river_bed {
            cont_h = cont_h * (1.0 - river_factor) + river_bed * river_factor;
        }
    }

    let detail = fbm2d(x * 0.014, z * 0.014, seed ^ 0x9b05688c2b3e6c1f, 3, 2.0, 0.5);
    let micro = noise2d(x * 0.045, z * 0.045, seed ^ 0x1f83d9abfb41bd6b);
    let ridge = ridged2d(x * 0.0085, z * 0.0085, seed ^ 0x5be0cd19137e2179, 3, 2.0, 0.5);

    let relief = bw[0] * (detail * 1.6 + micro * 0.25)
        + bw[1] * (detail * 4.8 + ridge * 3.2 + micro * 0.45)
        + bw[2] * (detail * 1.35 + micro * 0.35)
        + bw[3] * (detail * 3.8 + ridge * 4.5 + micro * 0.30)
        + bw[4] * (detail * 6.0 + ridge * 24.0 + micro * 0.80);

    let swamp_weight = bw[2];
    let base_h = cont_h * (1.0 - swamp_weight * 0.60) + (water_level + 0.15) * swamp_weight * 0.60;
    let dampen = 0.50 + 0.50 * smoothstep(-2.0, 0.5, base_h);
    let mut h = base_h + relief * dampen * (1.0 - river_factor * 0.75);

    if dist_origin < 45.0 {
        let t_spawn = clamp01(dist_origin / 45.0);
        let s_spawn = t_spawn * t_spawn * (3.0 - 2.0 * t_spawn);
        h = 0.8 * (1.0 - s_spawn) + h * s_spawn;
    }

    (h, ev.sample)
}

/// Sinh độ cao địa hình vô hạn đồng bộ tuyệt đối Rust <-> Go Server.
pub fn get_terrain_height(x: f64, z: f64, seed: u64, water_level: f64) -> f64 {
    get_terrain_height_and_biome(x, z, seed, water_level).0
}

pub fn is_under_water(x: f64, z: f64, seed: u64, water_level: f64) -> bool {
    get_terrain_height(x, z, seed, water_level) < water_level - 0.05
}

pub fn is_near_water(x: f64, z: f64, seed: u64, water_level: f64) -> bool {
    get_terrain_height(x, z, seed, water_level) < water_level
        || get_terrain_height(x + 5.0, z, seed, water_level) < water_level
        || get_terrain_height(x - 5.0, z, seed, water_level) < water_level
        || get_terrain_height(x, z + 5.0, seed, water_level) < water_level
        || get_terrain_height(x, z - 5.0, seed, water_level) < water_level
}
