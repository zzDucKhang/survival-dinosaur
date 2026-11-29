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

struct FootprintSample {
    h_center: f64,
    h_min: f64,
    h_max: f64,
    h_avg: f64,
    slope_x: f32,
    slope_z: f32,
}

fn sample_footprint(x: f64, z: f64, r: f64, cfg: &WorldConfig) -> FootprintSample {
    let rad = r.max(0.6);
    let hc = get_mesh_terrain_height(x, z, cfg);
    let hl = get_mesh_terrain_height(x - rad, z, cfg);
    let hr = get_mesh_terrain_height(x + rad, z, cfg);
    let hd = get_mesh_terrain_height(x, z - rad, cfg);
    let hu = get_mesh_terrain_height(x, z + rad, cfg);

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
    pub fn build(cfg: &WorldConfig) -> Self {
        let mut rocks = Vec::with_capacity(cfg.rock_count.max(1) * 2);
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

            let fp = sample_footprint(x, z, radius * 0.55, cfg);
            // Bỏ qua đá trên vách dựng đứng để không bị treo lơ lửng
            if fp.h_max - fp.h_min > sy * 0.9 + 2.4 {
                continue;
            }

            let rock_idx = rocks.len();
            rocks.push(RockObstacle { x, z, radius });

            // Gốc đáy đá đã đưa về y=0 ở PropInstancer: chôn nhẹ dưới h_min 20% để không bao giờ hở chân trên dốc
            let base_y = (fp.h_min as f32) - (sy as f32) * 0.14;
            let layer_idx = if rock_idx % 3 == 0 { 1 } else { 0 };
            let mat = compose_slope_aligned_mat4(
                x as f32,
                base_y,
                z as f32,
                (i as f32) * 0.9,
                (fp.slope_x * 0.45).clamp(-0.28, 0.28),
                (fp.slope_z * 0.45).clamp(-0.28, 0.28),
                (sx as f32) * 0.72,
                (sy as f32) * 0.62,
                (sz as f32) * 0.72,
            );
            layers[layer_idx].push(PropInstance {
                x: x as f32,
                y: base_y + (sy as f32) * 0.45,
                z: z as f32,
                cull_radius: (radius as f32) * 1.55,
                tier: CullTier::Rock,
                extra_radius: (radius as f32) + 2.0,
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
                sink_y_mult: 0.16,
                center_y_mult: 4.5,
                cull_r_mult: 12.0,
                footprint_mult: 0.6,
                max_relief_base: 2.8,
                max_relief_scale: 0.15,
                align_to_slope: false,
                solid_threshold: 2.0,
                trunk_radius_mult: 0.52,
                tier: CullTier::Tree,
            },
            // Cây thông non -> cây bé (~3.7m) đến cây thông cao lớn (~15m)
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
                trunk_radius_mult: 0.14,
                tier: CullTier::Tree,
            },
            // Dương xỉ tiền sử: bám nghiêng theo sườn đồi để không hở rìa lá hay chìm đất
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
            // Bụi cỏ dại tiền sử: bám nghiêng theo địa hình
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
                let fp = sample_footprint(x, z, (s as f64) * sp.footprint_mult, cfg);
                if fp.h_center < sp.min_y || fp.h_center > sp.max_y {
                    continue;
                }
                if fp.h_max - fp.h_min > sp.max_relief_base + (s as f64) * sp.max_relief_scale {
                    continue;
                }

                if s >= sp.solid_threshold && sp.trunk_radius_mult > 0.0 {
                    rocks.push(RockObstacle {
                        x,
                        z,
                        radius: (s as f64) * sp.trunk_radius_mult,
                    });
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
                    // Cây đứng thẳng: cắm xuống h_min của gốc thân để không bao giờ hở gốc trên sườn dốc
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
        let s = 1.45 + (i % 3) as f32 * 0.45;
        let fp = sample_footprint(x, z, (s as f64) * 0.75, cfg);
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

/// Dựng ma trận bám sát độ dốc mặt đất quanh trục Y bất kỳ (tránh bay/lún ở một đầu bụi cây hoặc tảng đá).
#[allow(clippy::too_many_arguments)]
fn compose_slope_aligned_mat4(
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
