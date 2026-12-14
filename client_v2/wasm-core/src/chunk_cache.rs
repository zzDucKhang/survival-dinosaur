use std::cell::RefCell;
use std::collections::HashMap;
use std::rc::Rc;

use crate::biome::get_terrain_height;
use crate::chunk_props::{generate_chunk_props, RockObstacle};
use crate::terrain::WorldConfig;

const DEFAULT_RUST_CHUNK_CACHE_CAP: usize = 512;
const INFINITE_WORLD_CLAMP: f64 = 1_000_000.0;

struct ClockSlot {
    key: (i32, i32),
    referenced: bool,
    obstacles: Rc<Vec<RockObstacle>>,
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

    pub fn get_or_build(&self, cx: i32, cz: i32, cfg: &WorldConfig) -> Rc<Vec<RockObstacle>> {
        {
            let mut inner = self.inner.borrow_mut();
            if let Some(&idx) = inner.index.get(&(cx, cz)) {
                inner.slots[idx].referenced = true;
                return Rc::clone(&inner.slots[idx].obstacles);
            }
        }

        let built = Rc::new(generate_chunk_props(cx, cz, cfg, false).obstacles);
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

        let grid: [Rc<Vec<RockObstacle>>; 9] = [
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

        for _pass in 0..3 {
            for obstacles in &grid {
                for rock in obstacles.iter() {
                    if rock.is_tree && rock.radius <= 0.55 && rock.radius < entity_radius * 0.55 {
                        continue;
                    }
                    let odx = x - rock.x;
                    let odz = z - rock.z;
                    let dist_sq = odx * odx + odz * odz;

                    if !rock.is_tree && step_height > 0.0 {
                        let protrusion = (rock.top_y - base_ground.max(rock.ground_y)).max(0.0);
                        if protrusion <= step_height {
                            if _pass == 0 {
                                let walk_r = rock.radius + entity_radius * 0.35;
                                let walk_r_sq = walk_r * walk_r;
                                if dist_sq < walk_r_sq {
                                    let t = (1.0 - dist_sq / walk_r_sq).clamp(0.0, 1.0);
                                    let rock_h = (rock.top_y - rock.base_y).max(0.0);
                                    let surface_y = rock.base_y + rock_h * t.sqrt();
                                    if surface_y > support_y {
                                        support_y = surface_y;
                                    }
                                }
                            }
                            continue;
                        }
                    }

                    let min_dist = rock.radius + entity_radius;
                    if dist_sq < min_dist * min_dist {
                        if dist_sq < 0.000001 {
                            x += min_dist;
                        } else {
                            let dist = dist_sq.sqrt();
                            let push = min_dist - dist;
                            x += (odx / dist) * push;
                            z += (odz / dist) * push;
                        }
                    }
                }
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
                for rock in obstacles.iter() {
                    if rock.is_tree {
                        continue;
                    }
                    if (rock.top_y - base_ground).max(0.0) > step_height {
                        continue;
                    }
                    let odx = x - rock.x;
                    let odz = z - rock.z;
                    let r_sq = rock.radius * rock.radius;
                    let d_sq = odx * odx + odz * odz;
                    if d_sq < r_sq {
                        let t = (1.0 - d_sq / r_sq).clamp(0.0, 1.0);
                        let sy = rock.base_y + (rock.top_y - rock.base_y).max(0.0) * t.sqrt();
                        if sy > best_y {
                            best_y = sy;
                        }
                    }
                }
            }
        }
        best_y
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
