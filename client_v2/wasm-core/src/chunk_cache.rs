use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;

#[cfg(target_arch = "wasm32")]
use core::arch::wasm32::*;

use crate::biome::get_terrain_height;
use crate::chunk_props::{generate_chunk_props, RockObstacle};
use crate::terrain::WorldConfig;

const DEFAULT_RUST_CHUNK_CACHE_CAP: usize = 512;
const INFINITE_WORLD_CLAMP: f64 = 1_000_000.0;

/// Cấu trúc SoA (Structure of Arrays) xếp dữ liệu vật cản liền kề trên L1 Cache & tối ưu WASM SIMD128 (`f32x4`).
pub struct ObstacleSoA {
    pub x: Vec<f32>,
    pub z: Vec<f32>,
    pub radius: Vec<f32>,
    pub base_y: Vec<f32>,
    pub top_y: Vec<f32>,
    pub ground_y: Vec<f32>,
    pub is_tree: Vec<u8>,
}

impl ObstacleSoA {
    pub fn from_obstacles(obs: &[RockObstacle]) -> Self {
        let cap = obs.len();
        let mut x = Vec::with_capacity(cap);
        let mut z = Vec::with_capacity(cap);
        let mut radius = Vec::with_capacity(cap);
        let mut base_y = Vec::with_capacity(cap);
        let mut top_y = Vec::with_capacity(cap);
        let mut ground_y = Vec::with_capacity(cap);
        let mut is_tree = Vec::with_capacity(cap);
        for o in obs {
            x.push(o.x as f32);
            z.push(o.z as f32);
            radius.push(o.radius as f32);
            base_y.push(o.base_y as f32);
            top_y.push(o.top_y as f32);
            ground_y.push(o.ground_y as f32);
            is_tree.push(if o.is_tree { 1 } else { 0 });
        }
        Self {
            x,
            z,
            radius,
            base_y,
            top_y,
            ground_y,
            is_tree,
        }
    }

    #[inline]
    pub fn len(&self) -> usize {
        self.x.len()
    }
}

struct ClockSlot {
    key: (i32, i32),
    referenced: bool,
    obstacles: Rc<ObstacleSoA>,
}

struct ChunkCacheInner {
    cap: usize,
    hand: usize,
    index: HashMap<(i32, i32), usize>,
    slots: Vec<ClockSlot>,
}

pub struct ChunkCache {
    inner: RefCell<ChunkCacheInner>,
}

impl ChunkCache {
    pub fn new(capacity: usize) -> Self {
        let cap = capacity.max(1);
        Self {
            inner: RefCell::new(ChunkCacheInner {
                cap,
                hand: 0,
                index: HashMap::with_capacity(cap),
                slots: Vec::with_capacity(cap),
            }),
        }
    }

    pub fn default_lru() -> Self {
        Self::new(DEFAULT_RUST_CHUNK_CACHE_CAP)
    }

    pub fn clear(&self) {
        let mut inner = self.inner.borrow_mut();
        inner.index.clear();
        inner.slots.clear();
        inner.hand = 0;
    }

    pub fn get_or_build(&self, cx: i32, cz: i32, cfg: &WorldConfig) -> Rc<ObstacleSoA> {
        {
            let mut inner = self.inner.borrow_mut();
            if let Some(&idx) = inner.index.get(&(cx, cz)) {
                inner.slots[idx].referenced = true;
                return Rc::clone(&inner.slots[idx].obstacles);
            }
        }

        let built = Rc::new(ObstacleSoA::from_obstacles(
            &generate_chunk_props(cx, cz, cfg, false).obstacles,
        ));
        let mut inner = self.inner.borrow_mut();

        if let Some(&idx) = inner.index.get(&(cx, cz)) {
            inner.slots[idx].referenced = true;
            return Rc::clone(&inner.slots[idx].obstacles);
        }

        if inner.slots.len() < inner.cap {
            let idx = inner.slots.len();
            inner.slots.push(ClockSlot {
                key: (cx, cz),
                referenced: true,
                obstacles: Rc::clone(&built),
            });
            inner.index.insert((cx, cz), idx);
            return built;
        }

        let cap = inner.cap;
        loop {
            let hand = inner.hand;
            inner.hand = (hand + 1) % cap;
            if inner.slots[hand].referenced {
                inner.slots[hand].referenced = false;
                continue;
            }
            let old_key = inner.slots[hand].key;
            inner.index.remove(&old_key);
            inner.slots[hand] = ClockSlot {
                key: (cx, cz),
                referenced: true,
                obstacles: Rc::clone(&built),
            };
            inner.index.insert((cx, cz), hand);
            break;
        }
        built
    }

    #[inline]
    pub fn sample_entity_ground(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
        let h = get_terrain_height(x, z, cfg.world_seed, cfg.water_level);
        if h < cfg.water_level {
            h.max(cfg.water_level - 0.85)
        } else {
            h
        }
    }

    /// Giải va chạm 3D vô hạn qua LRU Chunk Cache (duyệt 3x3 chunk lân cận).
    pub fn resolve_collision_3d(
        &self,
        x_in: f64,
        z_in: f64,
        entity_radius: f64,
        step_height: f64,
        cfg: &WorldConfig,
    ) -> (f64, f64, f64) {
        let cs = if cfg.chunk_size > 0.0 { cfg.chunk_size } else { 64.0 };
        let cx = (x_in / cs).floor() as i32;
        let cz = (z_in / cs).floor() as i32;

        let mut x = x_in;
        let mut z = z_in;
        let base_ground = Self::sample_entity_ground(x, z, cfg);
        let mut support_y = f64::NEG_INFINITY;

        let grid: [Rc<ObstacleSoA>; 9] = [
            self.get_or_build(cx - 1, cz - 1, cfg),
            self.get_or_build(cx, cz - 1, cfg),
            self.get_or_build(cx + 1, cz - 1, cfg),
            self.get_or_build(cx - 1, cz, cfg),
            self.get_or_build(cx, cz, cfg),
            self.get_or_build(cx + 1, cz, cfg),
            self.get_or_build(cx - 1, cz + 1, cfg),
            self.get_or_build(cx, cz + 1, cfg),
            self.get_or_build(cx + 1, cz + 1, cfg),
        ];

        for pass in 0..3 {
            for obstacles in &grid {
                Self::resolve_soa_pass(
                    obstacles,
                    pass,
                    &mut x,
                    &mut z,
                    entity_radius,
                    step_height,
                    base_ground,
                    &mut support_y,
                );
            }
        }

        let limit = if cfg.infinite_world {
            INFINITE_WORLD_CLAMP
        } else if cfg.island_limit > 0.0 {
            cfg.island_limit
        } else {
            450.0
        };
        let rx = x.clamp(-limit, limit);
        let rz = z.clamp(-limit, limit);
        let ground_y = if (rx - x_in).abs() < 1e-9 && (rz - z_in).abs() < 1e-9 {
            base_ground
        } else {
            Self::sample_entity_ground(rx, rz, cfg)
        };
        let final_y = ground_y.max(support_y);
        (rx, rz, final_y)
    }

    pub fn sample_support_height(
        &self,
        x: f64,
        z: f64,
        step_height: f64,
        cfg: &WorldConfig,
    ) -> f64 {
        let base_ground = Self::sample_entity_ground(x, z, cfg);
        if step_height <= 0.0 {
            return base_ground;
        }
        let cs = if cfg.chunk_size > 0.0 { cfg.chunk_size } else { 64.0 };
        let cx = (x / cs).floor() as i32;
        let cz = (z / cs).floor() as i32;
        let mut best_y = base_ground;

        for dz in -1..=1 {
            for dx in -1..=1 {
                let obstacles = self.get_or_build(cx + dx, cz + dz, cfg);
                Self::sample_support_soa(&obstacles, x, z, base_ground, step_height, &mut best_y);
            }
        }
        best_y
    }

    #[inline]
    #[allow(clippy::too_many_arguments)]
    fn resolve_single_obstacle(
        obs: &ObstacleSoA,
        idx: usize,
        pass: usize,
        x: &mut f64,
        z: &mut f64,
        entity_radius: f64,
        step_height: f64,
        base_ground: f64,
        support_y: &mut f64,
    ) {
        let is_tree = obs.is_tree[idx] != 0;
        let r = obs.radius[idx] as f64;
        if is_tree && r <= 0.55 && r < entity_radius * 0.55 {
            return;
        }
        let rx = obs.x[idx] as f64;
        let rz = obs.z[idx] as f64;
        let odx = *x - rx;
        let odz = *z - rz;
        let dist_sq = odx * odx + odz * odz;

        if !is_tree && step_height > 0.0 {
            let top_y = obs.top_y[idx] as f64;
            let ground_y = obs.ground_y[idx] as f64;
            let protrusion = (top_y - base_ground.max(ground_y)).max(0.0);
            if protrusion <= step_height {
                if pass == 0 {
                    let walk_r = r + entity_radius * 0.35;
                    let walk_r_sq = walk_r * walk_r;
                    if dist_sq < walk_r_sq {
                        let t = (1.0 - dist_sq / walk_r_sq).clamp(0.0, 1.0);
                        let base_y = obs.base_y[idx] as f64;
                        let rock_h = (top_y - base_y).max(0.0);
                        let surface_y = base_y + rock_h * t.sqrt();
                        if surface_y > *support_y {
                            *support_y = surface_y;
                        }
                    }
                }
                return;
            }
        }

        let min_dist = r + entity_radius;
        if dist_sq < min_dist * min_dist {
            if dist_sq < 0.000001 {
                *x += min_dist;
            } else {
                let dist = dist_sq.sqrt();
                let push = min_dist - dist;
                *x += (odx / dist) * push;
                *z += (odz / dist) * push;
            }
        }
    }

    #[allow(clippy::too_many_arguments)]
    fn resolve_soa_pass(
        obs: &ObstacleSoA,
        pass: usize,
        x: &mut f64,
        z: &mut f64,
        entity_radius: f64,
        step_height: f64,
        base_ground: f64,
        support_y: &mut f64,
    ) {
        let n = obs.len();
        let mut i = 0;

        #[cfg(target_arch = "wasm32")]
        {
            let er_vec = f32x4_splat(entity_radius as f32 + 0.02);
            while i + 4 <= n {
                unsafe {
                    let px_vec = f32x4_splat(*x as f32);
                    let pz_vec = f32x4_splat(*z as f32);
                    let ox_vec = v128_load(obs.x.as_ptr().add(i) as *const v128);
                    let oz_vec = v128_load(obs.z.as_ptr().add(i) as *const v128);
                    let r_vec = v128_load(obs.radius.as_ptr().add(i) as *const v128);
                    let dx = f32x4_sub(px_vec, ox_vec);
                    let dz = f32x4_sub(pz_vec, oz_vec);
                    let dist_sq = f32x4_add(f32x4_mul(dx, dx), f32x4_mul(dz, dz));
                    let max_r = f32x4_add(r_vec, er_vec);
                    let max_r_sq = f32x4_mul(max_r, max_r);
                    let mask = i32x4_bitmask(f32x4_lt(dist_sq, max_r_sq));
                    if mask != 0 {
                        for lane in 0..4 {
                            if (mask & (1 << lane)) != 0 {
                                Self::resolve_single_obstacle(
                                    obs,
                                    i + lane,
                                    pass,
                                    x,
                                    z,
                                    entity_radius,
                                    step_height,
                                    base_ground,
                                    support_y,
                                );
                            }
                        }
                    }
                }
                i += 4;
            }
        }

        while i < n {
            Self::resolve_single_obstacle(
                obs,
                i,
                pass,
                x,
                z,
                entity_radius,
                step_height,
                base_ground,
                support_y,
            );
            i += 1;
        }
    }

    fn sample_support_soa(
        obs: &ObstacleSoA,
        x: f64,
        z: f64,
        base_ground: f64,
        step_height: f64,
        best_y: &mut f64,
    ) {
        let n = obs.len();
        let mut i = 0;

        #[cfg(target_arch = "wasm32")]
        {
            let px_vec = f32x4_splat(x as f32);
            let pz_vec = f32x4_splat(z as f32);
            while i + 4 <= n {
                unsafe {
                    let ox_vec = v128_load(obs.x.as_ptr().add(i) as *const v128);
                    let oz_vec = v128_load(obs.z.as_ptr().add(i) as *const v128);
                    let r_vec = v128_load(obs.radius.as_ptr().add(i) as *const v128);
                    let dx = f32x4_sub(px_vec, ox_vec);
                    let dz = f32x4_sub(pz_vec, oz_vec);
                    let dist_sq = f32x4_add(f32x4_mul(dx, dx), f32x4_mul(dz, dz));
                    let r_sq = f32x4_mul(r_vec, r_vec);
                    let mask = i32x4_bitmask(f32x4_lt(dist_sq, r_sq));
                    if mask != 0 {
                        for lane in 0..4 {
                            if (mask & (1 << lane)) != 0 {
                                Self::sample_single_support(
                                    obs,
                                    i + lane,
                                    x,
                                    z,
                                    base_ground,
                                    step_height,
                                    best_y,
                                );
                            }
                        }
                    }
                }
                i += 4;
            }
        }

        while i < n {
            Self::sample_single_support(obs, i, x, z, base_ground, step_height, best_y);
            i += 1;
        }
    }

    #[inline]
    fn sample_single_support(
        obs: &ObstacleSoA,
        idx: usize,
        x: f64,
        z: f64,
        base_ground: f64,
        step_height: f64,
        best_y: &mut f64,
    ) {
        if obs.is_tree[idx] != 0 {
            return;
        }
        let top_y = obs.top_y[idx] as f64;
        if (top_y - base_ground).max(0.0) > step_height {
            return;
        }
        let odx = x - (obs.x[idx] as f64);
        let odz = z - (obs.z[idx] as f64);
        let r = obs.radius[idx] as f64;
        let r_sq = r * r;
        let d_sq = odx * odx + odz * odz;
        if d_sq < r_sq {
            let t = (1.0 - d_sq / r_sq).clamp(0.0, 1.0);
            let base_y = obs.base_y[idx] as f64;
            let sy = base_y + (top_y - base_y).max(0.0) * t.sqrt();
            if sy > *best_y {
                *best_y = sy;
            }
        }
    }

    #[allow(clippy::too_many_arguments)]
    pub fn compute_surface_tilt(
        &self,
        x: f64,
        z: f64,
        rot: f64,
        half_len: f64,
        half_width: f64,
        step_height: f64,
        cfg: &WorldConfig,
    ) -> (f32, f32) {
        let len = half_len.max(0.5);
        let wid = half_width.max(0.35);
        let (sin_r, cos_r) = rot.sin_cos();

        let h_front = self.sample_support_height(x + sin_r * len, z + cos_r * len, step_height, cfg);
        let h_back = self.sample_support_height(x - sin_r * len, z - cos_r * len, step_height, cfg);
        let h_left = self.sample_support_height(x + cos_r * wid, z - sin_r * wid, step_height, cfg);
        let h_right = self.sample_support_height(x - cos_r * wid, z + sin_r * wid, step_height, cfg);

        let pitch = (-(h_front - h_back).atan2(2.0 * len) as f32).clamp(-0.42, 0.42);
        let roll = ((h_left - h_right).atan2(2.0 * wid) as f32).clamp(-0.28, 0.28);
        (pitch, roll)
    }
}
