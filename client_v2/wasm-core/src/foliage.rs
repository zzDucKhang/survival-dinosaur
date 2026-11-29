use crate::terrain::{get_mesh_terrain_height, get_terrain_height, is_near_water, WorldConfig};

pub const LAYER_COUNT: usize = 6;

#[derive(Clone, Copy)]
pub enum CullTier {
    Rock,
    Tree,
    Detail,
}

#[derive(Clone)]
pub struct RockObstacle {
    pub x: f64,
    pub z: f64,
    pub radius: f64,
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
    pub rocks: Vec<RockObstacle>,
    pub layers: [Vec<PropInstance>; LAYER_COUNT],
}

impl WorldProps {
    pub fn build(cfg: &WorldConfig) -> Self {
        let mut rocks = Vec::with_capacity(cfg.rock_count.max(1));
        let mut layers: [Vec<PropInstance>; LAYER_COUNT] = Default::default();

        let count = cfg.rock_count.max(1);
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
            if get_terrain_height(x, z, cfg) > 24.0 {
                continue;
            }

            let sx = 1.6 + (i % 4) as f64 * 1.35;
            let sy = 1.6 + (i % 5) as f64 * 1.15;
            let sz = 1.6 + (i % 3) as f64 * 1.45;
            let radius = sx.max(sz) * 1.15;

            let rock_idx = rocks.len();
            rocks.push(RockObstacle { x, z, radius });

            let gy = get_mesh_terrain_height(x, z, cfg) as f32;
            let layer_idx = if rock_idx % 3 == 0 { 1 } else { 0 };
            let mat = compose_mat4(
                x as f32,
                gy - 0.35,
                z as f32,
                (i as f32) * 0.9,
                0.0,
                0.0,
                (sx as f32) * 0.72,
                (sy as f32) * 0.62,
                (sz as f32) * 0.72,
            );
            layers[layer_idx].push(PropInstance {
                x: x as f32,
                y: gy + (sy as f32) * 0.35,
                z: z as f32,
                cull_radius: (radius as f32) * 1.45,
                tier: CullTier::Rock,
                extra_radius: radius as f32,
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
            solid_threshold: f32,
            trunk_radius_mult: f64,
            tier: CullTier,
        }

        let specs = [
            // Cây lớn spruce_tree: có cây bé (~8m) lẫn cây cổ thụ to (~36m), cây to chặn va chạm thân cây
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
                sink_y_mult: 0.22,
                center_y_mult: 4.5,
                cull_r_mult: 12.0,
                solid_threshold: 2.0,
                trunk_radius_mult: 0.52,
                tier: CullTier::Tree,
            },
            // Cây thông non -> phóng to x3..x10 thành cây bé (~3.7m) đến cây thông cao lớn (~15m)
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
                sink_y_mult: 0.08,
                center_y_mult: 0.65,
                cull_r_mult: 2.2,
                solid_threshold: 8.0,
                trunk_radius_mult: 0.14,
                tier: CullTier::Tree,
            },
            // Dương xỉ tiền sử: kích thước đa dạng từ bụi nhỏ đến khổng lồ
            LayerSpec {
                layer_idx: 4,
                count: 180,
                min_dist: 16.0,
                dist_span: 335.0,
                dist_step: 17.9,
                phase: 0.55,
                min_y: -14.0,
                max_y: 18.0,
                scales: &[2.2, 3.6, 5.4, 7.5],
                sink_y_mult: 0.05,
                center_y_mult: 0.4,
                cull_r_mult: 3.0,
                solid_threshold: f32::MAX,
                trunk_radius_mult: 0.0,
                tier: CullTier::Detail,
            },
            // Bụi cỏ dại cao lớn
            LayerSpec {
                layer_idx: 5,
                count: 190,
                min_dist: 10.0,
                dist_span: 330.0,
                dist_step: 13.4,
                phase: 2.1,
                min_y: -14.0,
                max_y: 16.0,
                scales: &[1.8, 2.8, 3.8, 5.0],
                sink_y_mult: 0.04,
                center_y_mult: 0.4,
                cull_r_mult: 3.0,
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
                let y = get_mesh_terrain_height(x, z, cfg);
                if y < sp.min_y || y > sp.max_y {
                    continue;
                }
                let s = sp.scales[i % sp.scales.len()];
                if s >= sp.solid_threshold && sp.trunk_radius_mult > 0.0 {
                    rocks.push(RockObstacle {
                        x,
                        z,
                        radius: (s as f64) * sp.trunk_radius_mult,
                    });
                }
                let tilt_x = ((i % 5) as f32 - 2.0) * 0.012;
                let tilt_z = ((i % 3) as f32 - 1.0) * 0.012;
                let yaw = (i as f32) * 1.43;
                let mat = compose_mat4(
                    x as f32,
                    (y as f32) - sp.sink_y_mult * s,
                    z as f32,
                    yaw,
                    tilt_x,
                    tilt_z,
                    s,
                    s,
                    s,
                );
                layers[sp.layer_idx].push(PropInstance {
                    x: x as f32,
                    y: (y as f32) + sp.center_y_mult * s,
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

        push_shore_ring(&mut layers[5], cfg, cfg.oasis_x, cfg.oasis_z, cfg.oasis_radius, 28);
        push_shore_ring(
            &mut layers[5],
            cfg,
            cfg.highland_lake_x,
            cfg.highland_lake_z,
            cfg.highland_lake_radius,
            32,
        );

        Self { rocks, layers }
    }

    pub fn resolve_collision(
        &self,
        mut x: f64,
        mut z: f64,
        entity_radius: f64,
        island_limit: f64,
    ) -> (f64, f64) {
        for rock in &self.rocks {
            let dx = x - rock.x;
            let dz = z - rock.z;
            let min_dist = rock.radius + entity_radius;
            let dist_sq = dx * dx + dz * dz;
            if dist_sq < min_dist * min_dist {
                if dist_sq < 0.000001 {
                    x += min_dist;
                } else {
                    let dist = dist_sq.sqrt();
                    let push = min_dist - dist;
                    x += (dx / dist) * push;
                    z += (dz / dist) * push;
                }
            }
        }
        x = x.clamp(-island_limit, island_limit);
        z = z.clamp(-island_limit, island_limit);
        (x, z)
    }
}

fn push_shore_ring(
    out: &mut Vec<PropInstance>,
    cfg: &WorldConfig,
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
        let y = get_mesh_terrain_height(x, z, cfg);
        if y > -0.7 && y < 2.6 {
            let s = 1.25 + (i % 3) as f32 * 0.3;
            let mat =
                compose_mat4(x as f32, (y as f32) - 0.04, z as f32, a as f32, 0.0, 0.0, s, s, s);
            out.push(PropInstance {
                x: x as f32,
                y: (y as f32) + 0.6 * s,
                z: z as f32,
                cull_radius: 2.2 * s,
                tier: CullTier::Detail,
                extra_radius: 2.0,
                density_rank: ((i * 37) % 100) as f32 / 100.0,
                matrix: mat,
            });
        }
    }
}

#[allow(clippy::too_many_arguments)]
fn compose_mat4(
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