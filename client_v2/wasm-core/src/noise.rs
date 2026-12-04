const INV_TWO_POW_53: f64 = 1.0 / 9007199254740992.0;
const SQRT2: f64 = 1.4142135623730951;

// Bảng 16 vector gradient đơn vị cố định (f64) khớp 100% với Go Server.
const GRAD2_TABLE: [[f64; 2]; 16] = [
    [1.0, 0.0],
    [0.9238795325112867, 0.3826834323650898],
    [0.7071067811865476, 0.7071067811865476],
    [0.3826834323650898, 0.9238795325112867],
    [0.0, 1.0],
    [-0.3826834323650898, 0.9238795325112867],
    [-0.7071067811865476, 0.7071067811865476],
    [-0.9238795325112867, 0.3826834323650898],
    [-1.0, 0.0],
    [-0.9238795325112867, -0.3826834323650898],
    [-0.7071067811865476, -0.7071067811865476],
    [-0.3826834323650898, -0.9238795325112867],
    [0.0, -1.0],
    [0.3826834323650898, -0.9238795325112867],
    [0.7071067811865476, -0.7071067811865476],
    [0.9238795325112867, -0.3826834323650898],
];

#[inline]
pub fn clamp_f64(v: f64, min_v: f64, max_v: f64) -> f64 {
    if v < min_v {
        min_v
    } else if v > max_v {
        max_v
    } else {
        v
    }
}

#[inline]
pub fn clamp01(v: f64) -> f64 {
    clamp_f64(v, 0.0, 1.0)
}

#[inline]
pub fn smoothstep(edge0: f64, edge1: f64, x: f64) -> f64 {
    if edge1 <= edge0 {
        return if x < edge0 { 0.0 } else { 1.0 };
    }
    let t = clamp01((x - edge0) / (edge1 - edge0));
    t * t * (3.0 - 2.0 * t)
}

/// SplitMix64 trộn bit xác định chuẩn 64-bit giống hệt Go.
#[inline]
pub fn splitmix64(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(0xbf58476d1ce4e5b9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94d049bb133111eb);
    z ^ (z >> 31)
}

/// Hash 2D xác định cho tọa độ nguyên (cả âm và dương lớn) + seed.
#[inline]
pub fn hash2d(ix: i64, iz: i64, seed: u64) -> u64 {
    let mut h = seed ^ 0x9e3779b97f4a7c15;
    h = splitmix64(h ^ (ix as u64).wrapping_mul(0x9e3779b97f4a7c15));
    h = splitmix64(h ^ (iz as u64).wrapping_mul(0xc2b2ae3d27d4eb4f));
    splitmix64(h)
}

#[inline]
pub fn hash_to_float01(h: u64) -> f64 {
    ((h >> 11) as f64) * INV_TWO_POW_53
}

#[inline]
pub fn hash2d_float01(ix: i64, iz: i64, seed: u64) -> f64 {
    hash_to_float01(hash2d(ix, iz, seed))
}

#[inline]
fn grad_dot(ix: i64, iz: i64, dx: f64, dz: f64, seed: u64) -> f64 {
    let g = GRAD2_TABLE[(hash2d(ix, iz, seed) & 15) as usize];
    g[0] * dx + g[1] * dz
}

/// Gradient Noise 2D nội suy Quintic chuẩn IEEE-754.
pub fn noise2d(x: f64, z: f64, seed: u64) -> f64 {
    let fx = x.floor();
    let fz = z.floor();
    let ix = fx as i64;
    let iz = fz as i64;
    let tx = x - fx;
    let tz = z - fz;

    let u = tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0);
    let v = tz * tz * tz * (tz * (tz * 6.0 - 15.0) + 10.0);

    let n00 = grad_dot(ix, iz, tx, tz, seed);
    let n10 = grad_dot(ix + 1, iz, tx - 1.0, tz, seed);
    let n01 = grad_dot(ix, iz + 1, tx, tz - 1.0, seed);
    let n11 = grad_dot(ix + 1, iz + 1, tx - 1.0, tz - 1.0, seed);

    let nx0 = n00 + u * (n10 - n00);
    let nx1 = n01 + u * (n11 - n01);
    (nx0 + v * (nx1 - nx0)) * SQRT2
}

/// Fractal Brownian Motion chuẩn hóa trong [-1, 1].
pub fn fbm2d(x: f64, z: f64, seed: u64, octaves: usize, lacunarity: f64, gain: f64) -> f64 {
    let mut sum = 0.0;
    let mut amp = 1.0;
    let mut freq = 1.0;
    let mut norm = 0.0;
    for i in 0..octaves {
        let oct_seed = seed.wrapping_add((i as u64).wrapping_mul(0x9e3779b97f4a7c15));
        sum += noise2d(x * freq, z * freq, oct_seed) * amp;
        norm += amp;
        amp *= gain;
        freq *= lacunarity;
    }
    if norm <= 0.0 {
        return 0.0;
    }
    sum / norm
}

/// Ridged Multifractal Noise tạo sống núi sắc nét trong [0, 1].
pub fn ridged2d(x: f64, z: f64, seed: u64, octaves: usize, lacunarity: f64, gain: f64) -> f64 {
    let mut sum = 0.0;
    let mut amp = 0.5;
    let mut freq = 1.0;
    let mut weight = 1.0;
    let mut norm = 0.0;
    for i in 0..octaves {
        let oct_seed = seed.wrapping_add((i as u64).wrapping_mul(0xbf58476d1ce4e5b9));
        let mut n = noise2d(x * freq, z * freq, oct_seed);
        if n < 0.0 {
            n = -n;
        }
        let mut signal = 1.0 - n;
        if signal < 0.0 {
            signal = 0.0;
        }
        signal = signal * signal * weight;
        weight = clamp01(signal * 1.8);
        sum += signal * amp;
        norm += amp;
        amp *= gain;
        freq *= lacunarity;
    }
    if norm <= 0.0 {
        return 0.0;
    }
    clamp01(sum / norm)
}
