# Project Dump

**Root:** `C:\Programing\Game\KhungLong\client_v2`

**Generated:** 2026-11-30 23:10:03.098068

**Files:** 88 | **Total size:** 702,198 bytes

---

### File: `shared\env_manifest.json` | Size: 447 bytes | Ext: `.json` | Mod: 2026-11-26 23:30:27
```json
{
  "spruceTree": "models/env/spruce_tree.glb",
  "pineSapling": "models/env/pine_sapling_small_1k.glb",
  "fern": "models/env/fern_02_1k.glb",
  "weed": "models/env/weed_plant_02_1k.glb",
  "rockMossSet": "models/env/rock_moss_set_01_1k.glb",
  "rockPittedMossy": "models/env/rock_pitted_mossy_1k.glb",
  "groundDiffuse": "textures/ground/forrest_ground_01_diff_1k.jpg",
  "rockDiffuse": "textures/rock/rock_pitted_mossy_diff_1k.jpg"
}
```

### File: `shared\species.json` | Size: 8346 bytes | Ext: `.json` | Mod: 2026-11-26 23:06:29
```json
[
  {
    "id": "trex",
    "name": "T-Rex Apex",
    "species": "Tyrannosaurus Rex (Adult)",
    "diet": "carnivore",
    "fileName": "trex.glb",
    "badge": "ĂN THỊT",
    "icon": "🦖",
    "description": "Bạo chúa đỉnh chuỗi thức ăn (150 HP), cú cắn gây chảy máu nặng.",
    "baseMaxHp": 150,
    "biteDamage": 26,
    "bleedSec": 4.0,
    "tailMult": 0.85,
    "special": {
      "name": "Ngoạm Nghiền Xương",
      "desc": "Gây sát thương lớn + Gãy xương 6s (giảm tốc & khóa chạy nhanh)",
      "cooldown": 12.0,
      "damage": 38.0,
      "rangeBonus": 0.0,
      "is360": false,
      "bleedSec": 5.0,
      "boneBreakSec": 6.0,
      "knockback": 0.0,
      "dashDist": 0.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.0,
      "sprintSpeed": 9.2,
      "aggroRange": 32.0,
      "baseDamage": 21.0
    },
    "client": {
      "targetSize": 4.4,
      "rotationOffset": 0.0,
      "nametagHeight": 3.4,
      "camDistance": 10.5,
      "camHeight": 3.8,
      "lookAtY": 1.5,
      "turnSpeed": 3.2,
      "walkSpeed": 7.5,
      "sprintSpeed": 14.5,
      "backSpeed": 5.5
    }
  },
  {
    "id": "t-rex",
    "name": "T-Rex Alpha",
    "species": "Tyrannosaurus Rex (Alpha)",
    "diet": "carnivore",
    "fileName": "t-rex.glb",
    "badge": "ĂN THỊT",
    "icon": "🦖",
    "description": "Săn mồi cân bằng giữa tốc độ và sức cắn (135 HP).",
    "baseMaxHp": 135,
    "biteDamage": 24,
    "bleedSec": 4.0,
    "tailMult": 0.85,
    "special": {
      "name": "Ngoạm Nghiền Xương",
      "desc": "Cắn xuyên giáp gây Gãy xương 6s & Chảy máu",
      "cooldown": 12.0,
      "damage": 38.0,
      "rangeBonus": 0.0,
      "is360": false,
      "bleedSec": 5.0,
      "boneBreakSec": 6.0,
      "knockback": 0.0,
      "dashDist": 0.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.2,
      "sprintSpeed": 9.6,
      "aggroRange": 28.0,
      "baseDamage": 18.0
    },
    "client": {
      "targetSize": 4.0,
      "rotationOffset": 0.0,
      "nametagHeight": 3.1,
      "camDistance": 9.5,
      "camHeight": 3.5,
      "lookAtY": 1.4,
      "turnSpeed": 3.5,
      "walkSpeed": 8.0,
      "sprintSpeed": 15.0,
      "backSpeed": 6.0
    }
  },
  {
    "id": "tyranno",
    "name": "Tyranno Juvie",
    "species": "Tyrannosaurus (Juvenile)",
    "diet": "carnivore",
    "fileName": "tyranno.glb",
    "badge": "TỐC ĐỘ CAO",
    "icon": "🦎",
    "description": "Sát thủ tốc độ cao (110 HP), rẽ ngoặt nhanh, săn mồi cực nhạy.",
    "baseMaxHp": 110,
    "biteDamage": 17,
    "bleedSec": 5.0,
    "tailMult": 0.85,
    "special": {
      "name": "Vồ Săn Mồi",
      "desc": "Lướt tiến 10m chớp nhoáng + cào gây chảy máu 7.5s",
      "cooldown": 8.0,
      "damage": 29.0,
      "rangeBonus": 0.0,
      "is360": false,
      "bleedSec": 7.5,
      "boneBreakSec": 0.0,
      "knockback": 0.0,
      "dashDist": 10.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 6.2,
      "sprintSpeed": 10.8,
      "aggroRange": 26.0,
      "baseDamage": 14.0
    },
    "client": {
      "targetSize": 3.1,
      "rotationOffset": -1.5707963,
      "nametagHeight": 2.6,
      "camDistance": 8.2,
      "camHeight": 3.0,
      "lookAtY": 1.1,
      "turnSpeed": 4.0,
      "walkSpeed": 9.0,
      "sprintSpeed": 17.0,
      "backSpeed": 6.8
    }
  },
  {
    "id": "dino_hunter_deadly_shores_vicious",
    "name": "Vicious Predator",
    "species": "Deadly Shores Hunter",
    "diet": "carnivore",
    "fileName": "dino_hunter_deadly_shores_vicious.glb",
    "badge": "ĂN THỊT",
    "icon": "🦖",
    "description": "Dã thú săn mồi hung tợn (130 HP), tốc độ vồ mồi chớp nhoáng.",
    "baseMaxHp": 130,
    "biteDamage": 21,
    "bleedSec": 6.5,
    "tailMult": 0.85,
    "special": {
      "name": "Vồ Săn Mồi",
      "desc": "Lao tiến 10m vồ mồi + gây chảy máu nặng 7.5s",
      "cooldown": 8.0,
      "damage": 29.0,
      "rangeBonus": 0.0,
      "is360": false,
      "bleedSec": 7.5,
      "boneBreakSec": 0.0,
      "knockback": 0.0,
      "dashDist": 10.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.6,
      "sprintSpeed": 10.0,
      "aggroRange": 26.0,
      "baseDamage": 16.0
    },
    "client": {
      "targetSize": 3.9,
      "rotationOffset": 0.0,
      "nametagHeight": 3.0,
      "camDistance": 9.5,
      "camHeight": 3.5,
      "lookAtY": 1.4,
      "turnSpeed": 3.6,
      "walkSpeed": 8.2,
      "sprintSpeed": 15.8,
      "backSpeed": 6.0
    }
  },
  {
    "id": "tricera",
    "name": "Triceratops",
    "species": "Triceratops Horridus",
    "diet": "herbivore",
    "fileName": "tricera.glb",
    "badge": "ĂN CỎ • TANK",
    "icon": "🦕",
    "description": "Khủng long 3 sừng giáp dày (175 HP), húc văng kẻ săn mồi.",
    "baseMaxHp": 175,
    "biteDamage": 25,
    "bleedSec": 0.0,
    "tailMult": 0.85,
    "special": {
      "name": "Húc Tam Sừng",
      "desc": "Húc văng kẻ địch ra xa + Gãy xương 4.5s",
      "cooldown": 10.0,
      "damage": 36.0,
      "rangeBonus": 1.5,
      "is360": false,
      "bleedSec": 0.0,
      "boneBreakSec": 4.5,
      "knockback": 7.5,
      "dashDist": 0.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.0,
      "sprintSpeed": 8.0,
      "aggroRange": 26.0,
      "baseDamage": 17.0
    },
    "client": {
      "targetSize": 4.2,
      "rotationOffset": 0.0,
      "nametagHeight": 3.0,
      "camDistance": 10.2,
      "camHeight": 3.6,
      "lookAtY": 1.4,
      "turnSpeed": 2.9,
      "walkSpeed": 6.8,
      "sprintSpeed": 13.0,
      "backSpeed": 4.8
    }
  },
  {
    "id": "stego",
    "name": "Stegosaurus",
    "species": "Stegosaurus Stenops",
    "diet": "herbivore",
    "fileName": "stego.glb",
    "badge": "ĂN CỎ • GAI ĐUÔI",
    "icon": "🦕",
    "description": "Giáp lưng gai sắc bén (165 HP), quất đuôi (E) sát thương diện rộng.",
    "baseMaxHp": 165,
    "biteDamage": 23,
    "bleedSec": 0.0,
    "tailMult": 1.25,
    "special": {
      "name": "Quất Gai 360°",
      "desc": "Quét gai đuôi xung quanh gây siêu chảy máu 10s",
      "cooldown": 9.0,
      "damage": 34.0,
      "rangeBonus": 2.6,
      "is360": true,
      "bleedSec": 10.0,
      "boneBreakSec": 0.0,
      "knockback": 0.0,
      "dashDist": 0.0,
      "anim": "tail"
    },
    "bot": {
      "walkSpeed": 5.0,
      "sprintSpeed": 8.0,
      "aggroRange": 26.0,
      "baseDamage": 17.0
    },
    "client": {
      "targetSize": 4.3,
      "rotationOffset": 0.0,
      "nametagHeight": 3.1,
      "camDistance": 10.2,
      "camHeight": 3.6,
      "lookAtY": 1.4,
      "turnSpeed": 2.8,
      "walkSpeed": 6.5,
      "sprintSpeed": 12.2,
      "backSpeed": 4.5
    }
  },
  {
    "id": "mammoth",
    "name": "Woolly Mammoth",
    "species": "Mammuthus Primigenius",
    "diet": "herbivore",
    "fileName": "mammoth.glb",
    "badge": "ĂN CỎ • KHỔNG LỒ",
    "icon": "🦣",
    "description": "Voi ma mút tiền sử siêu trâu (210 HP), đầm chắc và mạnh mẽ.",
    "baseMaxHp": 210,
    "biteDamage": 28,
    "bleedSec": 0.0,
    "tailMult": 0.85,
    "special": {
      "name": "Giẫm Chấn Động",
      "desc": "Chấn động 360° hất văng mọi kẻ thù + Gãy xương 4.5s",
      "cooldown": 10.0,
      "damage": 36.0,
      "rangeBonus": 1.5,
      "is360": true,
      "bleedSec": 0.0,
      "boneBreakSec": 4.5,
      "knockback": 7.5,
      "dashDist": 0.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.0,
      "sprintSpeed": 8.0,
      "aggroRange": 26.0,
      "baseDamage": 21.0
    },
    "client": {
      "targetSize": 4.8,
      "rotationOffset": 0.0,
      "nametagHeight": 3.6,
      "camDistance": 11.5,
      "camHeight": 4.2,
      "lookAtY": 1.7,
      "turnSpeed": 2.5,
      "walkSpeed": 6.4,
      "sprintSpeed": 12.0,
      "backSpeed": 4.4
    }
  }
]
```

### File: `shared\world_config.json` | Size: 305 bytes | Ext: `.json` | Mod: 2026-11-26 23:06:22
```json
{
  "oasisX": 60.0,
  "oasisZ": -60.0,
  "oasisRadius": 26.0,
  "highlandLakeX": -160.0,
  "highlandLakeZ": 140.0,
  "highlandLakeRadius": 32.0,
  "islandLimit": 450.0,
  "waterLevel": -0.35,
  "terrainSize": 1200.0,
  "terrainSegments": 128,
  "rockCount": 140,
  "initialPlantCount": 24
}
```

### File: `wasm-core\Cargo.toml` | Size: 391 bytes | Ext: `.toml` | Mod: 2026-11-29 23:02:33
```toml
[package]
name = "dino-wasm-core"
version = "0.1.0"
edition = "2021"
[lib]
crate-type = ["cdylib", "rlib"]
[dependencies]
wasm-bindgen = "0.2"
js-sys = "0.3"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
[profile.release]
opt-level = 3
lto = true
codegen-units = 1
strip = "debuginfo"
[package.metadata.wasm-pack.profile.release]
wasm-opt = false
```

### File: `wasm-core\src\foliage.rs` | Size: 26471 bytes | Ext: `.rs` | Mod: 2026-11-30 16:55:49
```rust
use crate::terrain::{is_near_water, TerrainHeightfield, WorldConfig};
pub const LAYER_COUNT: usize = 6;
pub const COLLISION_GRID_DIM: usize = 30;
pub const PROP_CHUNK_GRID: usize = 10;
#[derive(Clone, Copy)]
pub enum CullTier {
    Rock,
    Tree,
    Detail,
}
/// Cấu trúc SoA (Structure of Arrays) xếp dữ liệu liền kề trong RAM để tối ưu CPU Cache L1 & WASM SIMD128.
#[derive(Default)]
pub struct ObstacleStore {
    pub x: Vec<f32>,
    pub z: Vec<f32>,
    pub radius: Vec<f32>,
    pub base_y: Vec<f32>,
    pub top_y: Vec<f32>,
    pub is_tree: Vec<u8>,
}
impl ObstacleStore {
    pub fn with_capacity(cap: usize) -> Self {
        Self {
            x: Vec::with_capacity(cap),
            z: Vec::with_capacity(cap),
            radius: Vec::with_capacity(cap),
            base_y: Vec::with_capacity(cap),
            top_y: Vec::with_capacity(cap),
            is_tree: Vec::with_capacity(cap),
        }
    }
    #[inline]
    pub fn len(&self) -> usize {
        self.x.len()
    }
    #[inline]
    pub fn push(&mut self, x: f64, z: f64, radius: f64, base_y: f64, top_y: f64, is_tree: bool) {
        self.x.push(x as f32);
        self.z.push(z as f32);
        self.radius.push(radius as f32);
        self.base_y.push(base_y as f32);
        self.top_y.push(top_y as f32);
        self.is_tree.push(if is_tree { 1 } else { 0 });
    }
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
    pub obs: ObstacleStore,
    pub layers: [Vec<PropInstance>; LAYER_COUNT],
    grid_cells: Vec<Vec<u16>>,
    grid_limit: f32,
    grid_inv_cell: f32,
    max_rock_radius: f32,
    chunk_matrices: Vec<[Vec<f32>; LAYER_COUNT]>,
    chunk_bounds: Vec<[[f32; 6]; LAYER_COUNT]>,
}
struct FootprintSample {
    h_center: f64,
    h_min: f64,
    h_max: f64,
    h_avg: f64,
    slope_x: f32,
    slope_z: f32,
}
fn sample_footprint(x: f64, z: f64, r: f64, hf: &TerrainHeightfield) -> FootprintSample {
    let rad = r.max(0.6);
    let hc = hf.sample_mesh_height(x, z);
    let hl = hf.sample_mesh_height(x - rad, z);
    let hr = hf.sample_mesh_height(x + rad, z);
    let hd = hf.sample_mesh_height(x, z - rad);
    let hu = hf.sample_mesh_height(x, z + rad);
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
    pub fn build(cfg: &WorldConfig, hf: &TerrainHeightfield) -> Self {
        let count = cfg.rock_count.max(1);
        let mut obs = ObstacleStore::with_capacity(count * 2);
        let mut layers: [Vec<PropInstance>; LAYER_COUNT] = Default::default();
        // 1. Sinh 140 tảng đá chuẩn hóa 1:1 (bán kính XZ = 1.0, chiều cao Y = 1.0, đáy Y = 0)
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
            if hf.sample_mesh_height(x, z) > 24.0 {
                continue;
            }
            let rx = 1.15 + (i % 4) as f64 * 0.72;
            let ry = 0.75 + (i % 5) as f64 * 0.58;
            let rz = 1.15 + (i % 3) as f64 * 0.78;
            let max_xz = rx.max(rz);
            let fp = sample_footprint(x, z, max_xz * 0.65, hf);
            if fp.h_max - fp.h_min > ry * 0.55 + 0.25 {
                continue;
            }
            let base_y = fp.h_min.max(fp.h_center - ry * 0.32) - ry * 0.12;
            let top_y = base_y + ry;
            if top_y - fp.h_center < 0.35 {
                continue;
            }
            let radius = max_xz * 0.86;
            let rock_idx = obs.len();
            obs.push(x, z, radius, base_y, top_y, false);
            let layer_idx = if rock_idx % 3 == 0 { 1 } else { 0 };
            let mat = compose_slope_aligned_mat4(
                x as f32,
                base_y as f32,
                z as f32,
                (i as f32) * 0.9,
                (fp.slope_x * 0.45).clamp(-0.25, 0.25),
                (fp.slope_z * 0.45).clamp(-0.25, 0.25),
                rx as f32,
                ry as f32,
                rz as f32,
            );
            layers[layer_idx].push(PropInstance {
                x: x as f32,
                y: (base_y + ry * 0.5) as f32,
                z: z as f32,
                cull_radius: (max_xz.max(ry) * 1.45) as f32,
                tier: CullTier::Rock,
                extra_radius: (max_xz as f32) + 2.0,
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
                trunk_radius_mult: 0.34,
                tier: CullTier::Tree,
            },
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
                trunk_radius_mult: 0.12,
                tier: CullTier::Tree,
            },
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
                let fp = sample_footprint(x, z, (s as f64) * sp.footprint_mult, hf);
                if fp.h_center < sp.min_y || fp.h_center > sp.max_y {
                    continue;
                }
                if fp.h_max - fp.h_min > sp.max_relief_base + (s as f64) * sp.max_relief_scale {
                    continue;
                }
                if s >= sp.solid_threshold && sp.trunk_radius_mult > 0.0 {
                    obs.push(x, z, (s as f64) * sp.trunk_radius_mult, fp.h_min, fp.h_min + 25.0, true);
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
        push_shore_ring(&mut layers[5], cfg, hf, cfg.oasis_x, cfg.oasis_z, cfg.oasis_radius, 28);
        push_shore_ring(
            &mut layers[5],
            cfg,
            hf,
            cfg.highland_lake_x,
            cfg.highland_lake_z,
            cfg.highland_lake_radius,
            32,
        );
        // 2. Uniform Spatial Hash Grid 30x30 trên dữ liệu SoA
        let grid_limit = cfg.island_limit.max(1.0) as f32;
        let grid_inv_cell = (COLLISION_GRID_DIM as f32) / (2.0 * grid_limit);
        let max_g = (COLLISION_GRID_DIM - 1) as isize;
        let mut grid_cells = vec![Vec::new(); COLLISION_GRID_DIM * COLLISION_GRID_DIM];
        let mut max_rock_radius = 0.0f32;
        for idx in 0..obs.len() {
            let ox = obs.x[idx];
            let oz = obs.z[idx];
            let orad = obs.radius[idx];
            if orad > max_rock_radius {
                max_rock_radius = orad;
            }
            let gx0 = (((ox - orad + grid_limit) * grid_inv_cell).floor() as isize)
                .clamp(0, max_g) as usize;
            let gx1 = (((ox + orad + grid_limit) * grid_inv_cell).floor() as isize)
                .clamp(0, max_g) as usize;
            let gz0 = (((oz - orad + grid_limit) * grid_inv_cell).floor() as isize)
                .clamp(0, max_g) as usize;
            let gz1 = (((oz + orad + grid_limit) * grid_inv_cell).floor() as isize)
                .clamp(0, max_g) as usize;
            let rock_u16 = idx as u16;
            for gz in gz0..=gz1 {
                let row_off = gz * COLLISION_GRID_DIM;
                for gx in gx0..=gx1 {
                    grid_cells[row_off + gx].push(rock_u16);
                }
            }
        }
        // 3. Chia toàn bộ 6 lớp vật thể vào lưới Static Prop Chunks 10x10 (mỗi ô 90m x 90m)
        let chunk_count = PROP_CHUNK_GRID * PROP_CHUNK_GRID;
        let mut chunk_matrices: Vec<[Vec<f32>; LAYER_COUNT]> =
            (0..chunk_count).map(|_| Default::default()).collect();
        let mut chunk_bounds = vec![
            [[f32::MAX, f32::MAX, f32::MAX, f32::MIN, f32::MIN, f32::MIN]; LAYER_COUNT];
            chunk_count
        ];
        let inv_chunk_span = (PROP_CHUNK_GRID as f64) / (2.0 * cfg.island_limit.max(1.0));
        let limit_f64 = cfg.island_limit.max(1.0);
        let max_c = (PROP_CHUNK_GRID - 1) as isize;
        for (layer_idx, items) in layers.iter().enumerate() {
            for item in items {
                let cx = (((item.x as f64 + limit_f64) * inv_chunk_span).floor() as isize)
                    .clamp(0, max_c) as usize;
                let cz = (((item.z as f64 + limit_f64) * inv_chunk_span).floor() as isize)
                    .clamp(0, max_c) as usize;
                let chunk_idx = cz * PROP_CHUNK_GRID + cx;
                chunk_matrices[chunk_idx][layer_idx].extend_from_slice(&item.matrix);
                let r = item.cull_radius.max(1.0);
                let b = &mut chunk_bounds[chunk_idx][layer_idx];
                b[0] = b[0].min(item.x - r);
                b[1] = b[1].min(item.y - r);
                b[2] = b[2].min(item.z - r);
                b[3] = b[3].max(item.x + r);
                b[4] = b[4].max(item.y + r);
                b[5] = b[5].max(item.z + r);
            }
        }
        Self {
            obs,
            layers,
            grid_cells,
            grid_limit,
            grid_inv_cell,
            max_rock_radius,
            chunk_matrices,
            chunk_bounds,
        }
    }
    pub fn chunk_layer_slice(&self, cx: usize, cz: usize, layer_id: usize) -> Option<&[f32]> {
        if cx >= PROP_CHUNK_GRID || cz >= PROP_CHUNK_GRID || layer_id >= LAYER_COUNT {
            return None;
        }
        let chunk_idx = cz * PROP_CHUNK_GRID + cx;
        Some(self.chunk_matrices[chunk_idx][layer_id].as_slice())
    }
    pub fn chunk_layer_bounds(&self, cx: usize, cz: usize, layer_id: usize) -> Option<[f32; 6]> {
        if cx >= PROP_CHUNK_GRID || cz >= PROP_CHUNK_GRID || layer_id >= LAYER_COUNT {
            return None;
        }
        let chunk_idx = cz * PROP_CHUNK_GRID + cx;
        if self.chunk_matrices[chunk_idx][layer_id].is_empty() {
            return None;
        }
        Some(self.chunk_bounds[chunk_idx][layer_id])
    }
    /// Giải va chạm 3D O(1) trên cấu trúc SoA: nếu độ nhô của đá <= `step_height`, cho bước lên đỉnh vòm đá.
    pub fn resolve_collision_3d(
        &self,
        x_in: f64,
        z_in: f64,
        entity_radius: f64,
        step_height: f64,
        ground_y: f64,
        island_limit: f64,
    ) -> (f64, f64, f64) {
        let mut x = x_in as f32;
        let mut z = z_in as f32;
        let e_rad = entity_radius as f32;
        let step_h = step_height as f32;
        let g_y = ground_y as f32;
        let search_r = e_rad + self.max_rock_radius;
        let max_g = (COLLISION_GRID_DIM - 1) as isize;
        let gx0 = (((x - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gx1 = (((x + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gz0 = (((z - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gz1 = (((z + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let obs_x = &self.obs.x;
        let obs_z = &self.obs.z;
        let obs_r = &self.obs.radius;
        let obs_base = &self.obs.base_y;
        let obs_top = &self.obs.top_y;
        let obs_tree = &self.obs.is_tree;
        let mut visited_bits = [0u64; 16];
        let mut support_y = f32::NEG_INFINITY;
        for gz in gz0..=gz1 {
            let row_off = gz * COLLISION_GRID_DIM;
            for gx in gx0..=gx1 {
                for &idx_u16 in &self.grid_cells[row_off + gx] {
                    let idx = idx_u16 as usize;
                    if idx < 1024 {
                        let word = idx >> 6;
                        let mask = 1u64 << (idx & 63);
                        if (visited_bits[word] & mask) != 0 {
                            continue;
                        }
                        visited_bits[word] |= mask;
                    }
                    let dx = x - obs_x[idx];
                    let dz = z - obs_z[idx];
                    let dist_sq = dx * dx + dz * dz;
                    let r = obs_r[idx];
                    let top = obs_top[idx];
                    let protrusion = (top - g_y).max(0.0);
                    if obs_tree[idx] == 0 && step_h > 0.0 && protrusion <= step_h {
                        let walk_r = r + e_rad * 0.35;
                        let walk_r_sq = walk_r * walk_r;
                        if dist_sq < walk_r_sq {
                            let t = (1.0 - dist_sq / walk_r_sq).clamp(0.0, 1.0);
                            let base = obs_base[idx];
                            let rock_h = (top - base).max(0.0);
                            let surface_y = base + rock_h * t.sqrt();
                            if surface_y > support_y {
                                support_y = surface_y;
                            }
                        }
                        continue;
                    }
                    let min_dist = r + e_rad;
                    if dist_sq < min_dist * min_dist {
                        if dist_sq < 1e-6 {
                            x += min_dist;
                        } else {
                            let dist = dist_sq.sqrt();
                            let push = min_dist - dist;
                            x += (dx / dist) * push;
                            z += (dz / dist) * push;
                        }
                    }
                }
            }
        }
        let lim = island_limit as f32;
        x = x.clamp(-lim, lim);
        z = z.clamp(-lim, lim);
        let sup_out = if support_y.is_finite() {
            support_y as f64
        } else {
            f64::NEG_INFINITY
        };
        (x as f64, z as f64, sup_out)
    }
    /// Lấy độ cao bề mặt hỗ trợ (mặt đất hoặc đỉnh vòm đá bước qua được) tại 1 điểm chân bất kỳ.
    pub fn sample_support_height(
        &self,
        x_in: f64,
        z_in: f64,
        step_height: f64,
        hf: &TerrainHeightfield,
        cfg: &WorldConfig,
    ) -> f64 {
        let base_ground = hf.sample_entity_ground(x_in, z_in, cfg);
        if step_height <= 0.0 {
            return base_ground;
        }
        let x = x_in as f32;
        let z = z_in as f32;
        let step_h = step_height as f32;
        let g_y = base_ground as f32;
        let search_r = self.max_rock_radius + 0.5;
        let max_g = (COLLISION_GRID_DIM - 1) as isize;
        let gx0 = (((x - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gx1 = (((x + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gz0 = (((z - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let gz1 = (((z + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize)
            .clamp(0, max_g) as usize;
        let mut best_y = g_y;
        for gz in gz0..=gz1 {
            let row_off = gz * COLLISION_GRID_DIM;
            for gx in gx0..=gx1 {
                for &idx_u16 in &self.grid_cells[row_off + gx] {
                    let idx = idx_u16 as usize;
                    if self.obs.is_tree[idx] != 0 {
                        continue;
                    }
                    let top = self.obs.top_y[idx];
                    if (top - g_y).max(0.0) > step_h {
                        continue;
                    }
                    let dx = x - self.obs.x[idx];
                    let dz = z - self.obs.z[idx];
                    let r = self.obs.radius[idx];
                    let r_sq = r * r;
                    let d_sq = dx * dx + dz * dz;
                    if d_sq < r_sq {
                        let t = (1.0 - d_sq / r_sq).clamp(0.0, 1.0);
                        let base = self.obs.base_y[idx];
                        let sy = base + (top - base).max(0.0) * t.sqrt();
                        if sy > best_y {
                            best_y = sy;
                        }
                    }
                }
            }
        }
        best_y as f64
    }
    /// Tính góc nghiêng bám địa hình/đá (pitch, roll) từ 4 điểm chân quanh thân khủng long (O(1)).
    #[allow(clippy::too_many_arguments)]
    pub fn compute_surface_tilt(
        &self,
        x: f64,
        z: f64,
        rot: f64,
        half_len: f64,
        half_width: f64,
        step_height: f64,
        hf: &TerrainHeightfield,
        cfg: &WorldConfig,
    ) -> (f32, f32) {
        let len = half_len.max(0.5);
        let wid = half_width.max(0.35);
        let (sin_r, cos_r) = rot.sin_cos();
        // Forward = (sin_r, cos_r), Left (+X cục bộ) = (cos_r, -sin_r)
        let h_front = self.sample_support_height(x + sin_r * len, z + cos_r * len, step_height, hf, cfg);
        let h_back = self.sample_support_height(x - sin_r * len, z - cos_r * len, step_height, hf, cfg);
        let h_left = self.sample_support_height(x + cos_r * wid, z - sin_r * wid, step_height, hf, cfg);
        let h_right = self.sample_support_height(x - cos_r * wid, z + sin_r * wid, step_height, hf, cfg);
        // Trong Three.js: rotation.x âm ngẩng đầu lên dốc; rotation.z dương nâng bên trái (+X)
        let pitch = (-(h_front - h_back).atan2(2.0 * len) as f32).clamp(-0.42, 0.42);
        let roll = ((h_left - h_right).atan2(2.0 * wid) as f32).clamp(-0.28, 0.28);
        (pitch, roll)
    }
}
fn push_shore_ring(
    out: &mut Vec<PropInstance>,
    cfg: &WorldConfig,
    hf: &TerrainHeightfield,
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
        let fp = sample_footprint(x, z, (s as f64) * 0.75, hf);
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
```

### File: `wasm-core\src\lib.rs` | Size: 14459 bytes | Ext: `.rs` | Mod: 2026-11-30 16:56:08
```rust
mod foliage;
mod mesh_opt;
mod terrain;
use foliage::{CullTier, WorldProps, LAYER_COUNT, PROP_CHUNK_GRID};
use js_sys::Float32Array;
use mesh_opt::{simplify_mesh_buffers, SimplifiedMeshBuffers};
use terrain::{
    build_minimap_rgba, build_terrain_chunk, build_terrain_mesh, get_terrain_height,
    is_inside_lake, is_near_water, TerrainHeightfield, TerrainMeshBuffers, WorldConfig,
};
use wasm_bindgen::prelude::*;
const EMBED_WORLD: &str = include_str!("../../shared/world_config.json");
#[wasm_bindgen]
pub struct WorldEngine {
    cfg: WorldConfig,
    heightfield: TerrainHeightfield,
    props: WorldProps,
    terrain_mesh: Option<TerrainMeshBuffers>,
    opt_mesh: Option<SimplifiedMeshBuffers>,
    near_matrices: [Vec<f32>; LAYER_COUNT],
    far_matrices: [Vec<f32>; LAYER_COUNT],
}
#[wasm_bindgen]
impl WorldEngine {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Result<WorldEngine, JsValue> {
        let cfg: WorldConfig = serde_json::from_str(EMBED_WORLD)
            .map_err(|e| JsValue::from_str(&format!("Invalid world_config.json: {e}")))?;
        let heightfield = TerrainHeightfield::build(&cfg);
        let props = WorldProps::build(&cfg, &heightfield);
        let near_matrices =
            std::array::from_fn(|i| Vec::with_capacity(props.layers[i].len() * 16));
        let far_matrices =
            std::array::from_fn(|i| Vec::with_capacity(props.layers[i].len() * 16));
        Ok(Self {
            cfg,
            heightfield,
            props,
            terrain_mesh: None,
            opt_mesh: None,
            near_matrices,
            far_matrices,
        })
    }
    pub fn build_terrain(&mut self) {
        self.terrain_mesh = Some(build_terrain_mesh(&self.cfg, &self.heightfield));
    }
    pub fn build_terrain_chunk(&mut self, cx: usize, cz: usize, grid_size: usize) {
        self.terrain_mesh =
            Some(build_terrain_chunk(&self.cfg, &self.heightfield, cx, cz, grid_size));
    }
    pub fn take_terrain_positions(&mut self) -> Vec<f32> {
        self.terrain_mesh
            .as_mut()
            .map(|m| std::mem::take(&mut m.positions))
            .unwrap_or_default()
    }
    pub fn take_terrain_normals(&mut self) -> Vec<f32> {
        self.terrain_mesh
            .as_mut()
            .map(|m| std::mem::take(&mut m.normals))
            .unwrap_or_default()
    }
    pub fn take_terrain_uvs(&mut self) -> Vec<f32> {
        self.terrain_mesh
            .as_mut()
            .map(|m| std::mem::take(&mut m.uvs))
            .unwrap_or_default()
    }
    pub fn take_terrain_colors(&mut self) -> Vec<f32> {
        self.terrain_mesh
            .as_mut()
            .map(|m| std::mem::take(&mut m.colors))
            .unwrap_or_default()
    }
    pub fn take_terrain_indices(&mut self) -> Vec<u32> {
        let out = self
            .terrain_mesh
            .as_mut()
            .map(|m| std::mem::take(&mut m.indices))
            .unwrap_or_default();
        self.terrain_mesh = None;
        out
    }
    pub fn get_terrain_height(&self, x: f64, z: f64) -> f64 {
        get_terrain_height(x, z, &self.cfg)
    }
    pub fn get_mesh_terrain_height(&self, x: f64, z: f64) -> f64 {
        self.heightfield.sample_mesh_height(x, z)
    }
    pub fn get_entity_ground_height(&self, x: f64, z: f64) -> f64 {
        self.heightfield.sample_entity_ground(x, z, &self.cfg)
    }
    pub fn is_inside_lake(&self, x: f64, z: f64) -> bool {
        is_inside_lake(x, z, &self.cfg)
    }
    pub fn is_near_water(&self, x: f64, z: f64) -> bool {
        is_near_water(x, z, &self.cfg)
    }
    pub fn resolve_player_pos(&self, x: f64, z: f64, radius: f64, out_xyz: &mut [f64]) {
        self.resolve_entity_pos_3d(x, z, radius, 0.0, out_xyz);
    }
    pub fn resolve_entity_pos_3d(
        &self,
        x: f64,
        z: f64,
        radius: f64,
        step_height: f64,
        out_xyz: &mut [f64],
    ) {
        let base_ground = self.heightfield.sample_entity_ground(x, z, &self.cfg);
        let (rx, rz, rock_y) = self.props.resolve_collision_3d(
            x,
            z,
            radius,
            step_height,
            base_ground,
            self.cfg.island_limit,
        );
        let final_ground = self.heightfield.sample_entity_ground(rx, rz, &self.cfg);
        let ry = final_ground.max(rock_y);
        if out_xyz.len() >= 3 {
            out_xyz[0] = rx;
            out_xyz[1] = ry;
            out_xyz[2] = rz;
        }
    }
    /// Giải va chạm 3D + tính luôn góc nghiêng bám địa hình & đá (pitch, roll) trong 1 lần gọi WASM.
    /// `out_pose`: `[rx, ry, rz, pitch, roll]` (độ dài >= 5).
    #[allow(clippy::too_many_arguments)]
    pub fn resolve_entity_pose_3d(
        &self,
        x: f64,
        z: f64,
        rot: f64,
        radius: f64,
        step_height: f64,
        half_len: f64,
        half_width: f64,
        out_pose: &mut [f64],
    ) {
        let base_ground = self.heightfield.sample_entity_ground(x, z, &self.cfg);
        let (rx, rz, rock_y) = self.props.resolve_collision_3d(
            x,
            z,
            radius,
            step_height,
            base_ground,
            self.cfg.island_limit,
        );
        let final_ground = self.heightfield.sample_entity_ground(rx, rz, &self.cfg);
        let ry = final_ground.max(rock_y);
        let (pitch, roll) = self.props.compute_surface_tilt(
            rx,
            rz,
            rot,
            half_len,
            half_width,
            step_height,
            &self.heightfield,
            &self.cfg,
        );
        if out_pose.len() >= 5 {
            out_pose[0] = rx;
            out_pose[1] = ry;
            out_pose[2] = rz;
            out_pose[3] = pitch as f64;
            out_pose[4] = roll as f64;
        }
    }
    /// Tính góc nghiêng bám địa hình & đá cho Bot AI / Remote Player (`out_tilt`: `[pitch, roll]`).
    #[allow(clippy::too_many_arguments)]
    pub fn sample_surface_tilt(
        &self,
        x: f64,
        z: f64,
        rot: f64,
        half_len: f64,
        half_width: f64,
        step_height: f64,
        out_tilt: &mut [f32],
    ) {
        let (pitch, roll) = self.props.compute_surface_tilt(
            x,
            z,
            rot,
            half_len,
            half_width,
            step_height,
            &self.heightfield,
            &self.cfg,
        );
        if out_tilt.len() >= 2 {
            out_tilt[0] = pitch;
            out_tilt[1] = roll;
        }
    }
    pub fn calc_growth_visual_scale(&self, growth: f32) -> f32 {
        let g = growth.clamp(0.3, 1.35);
        0.17 + 1.15 * g
    }
    pub fn layer_capacity(&self, layer_id: usize) -> u32 {
        self.props
            .layers
            .get(layer_id)
            .map_or(0, |v| v.len() as u32)
    }
    pub fn cull_props(
        &mut self,
        player_x: f32,
        player_z: f32,
        tree_max: f32,
        rock_max: f32,
        detail_max: f32,
        density_limit: f32,
    ) {
        self.cull_props_frustum(
            player_x,
            player_z,
            &[],
            tree_max,
            tree_max,
            rock_max,
            rock_max,
            detail_max,
            density_limit,
        );
    }
    #[allow(clippy::too_many_arguments)]
    pub fn cull_props_frustum(
        &mut self,
        cam_x: f32,
        cam_z: f32,
        frustum_planes: &[f32],
        tree_near: f32,
        tree_far: f32,
        rock_near: f32,
        rock_far: f32,
        detail_max: f32,
        density_limit: f32,
    ) {
        let has_frustum = frustum_planes.len() >= 24;
        let tree_near_sq = tree_near * tree_near;
        let rock_near_sq = rock_near * rock_near;
        for layer_idx in 0..LAYER_COUNT {
            let near_out = &mut self.near_matrices[layer_idx];
            let far_out = &mut self.far_matrices[layer_idx];
            near_out.clear();
            far_out.clear();
            for item in &self.props.layers[layer_idx] {
                let within_density = match item.tier {
                    CullTier::Tree | CullTier::Detail => item.density_rank <= density_limit,
                    CullTier::Rock => true,
                };
                if !within_density {
                    continue;
                }
                let max_d = match item.tier {
                    CullTier::Tree => tree_far,
                    CullTier::Rock => rock_far,
                    CullTier::Detail => detail_max,
                };
                if max_d <= 0.0 {
                    continue;
                }
                let dx = item.x - cam_x;
                let dz = item.z - cam_z;
                let dist_sq = dx * dx + dz * dz;
                let limit = max_d + item.extra_radius;
                if dist_sq > limit * limit {
                    continue;
                }
                if has_frustum {
                    let neg_r = -item.cull_radius;
                    let mut inside = true;
                    for p in 0..6 {
                        let b = p * 4;
                        let d = frustum_planes[b] * item.x
                            + frustum_planes[b + 1] * item.y
                            + frustum_planes[b + 2] * item.z
                            + frustum_planes[b + 3];
                        if d < neg_r {
                            inside = false;
                            break;
                        }
                    }
                    if !inside {
                        continue;
                    }
                }
                match item.tier {
                    CullTier::Tree => {
                        if dist_sq <= tree_near_sq {
                            near_out.extend_from_slice(&item.matrix);
                        } else {
                            far_out.extend_from_slice(&item.matrix);
                        }
                    }
                    CullTier::Rock => {
                        if dist_sq <= rock_near_sq {
                            near_out.extend_from_slice(&item.matrix);
                        } else {
                            far_out.extend_from_slice(&item.matrix);
                        }
                    }
                    CullTier::Detail => {
                        near_out.extend_from_slice(&item.matrix);
                    }
                }
            }
        }
    }
    pub fn write_layer_matrices(&self, layer_id: usize, dst: &Float32Array) -> u32 {
        self.write_layer_near_matrices(layer_id, dst)
    }
    pub fn write_layer_near_matrices(&self, layer_id: usize, dst: &Float32Array) -> u32 {
        let Some(buf) = self.near_matrices.get(layer_id) else {
            return 0;
        };
        let count = buf.len() / 16;
        if count > 0 {
            unsafe {
                let view = Float32Array::view(buf);
                dst.set(&view, 0);
            }
        }
        count as u32
    }
    pub fn write_layer_far_matrices(&self, layer_id: usize, dst: &Float32Array) -> u32 {
        let Some(buf) = self.far_matrices.get(layer_id) else {
            return 0;
        };
        let count = buf.len() / 16;
        if count > 0 {
            unsafe {
                let view = Float32Array::view(buf);
                dst.set(&view, 0);
            }
        }
        count as u32
    }
    pub fn build_minimap_rgba(&self, px_size: usize) -> Vec<u8> {
        build_minimap_rgba(&self.cfg, px_size)
    }
    pub fn simplify_env_mesh(
        &mut self,
        positions: &[f32],
        normals: &[f32],
        uvs: &[f32],
        indices: &[u32],
        target_tris: u32,
        alpha_mask: bool,
    ) -> u32 {
        let out = simplify_mesh_buffers(positions, normals, uvs, indices, target_tris, alpha_mask);
        let tris = (out.indices.len() / 3) as u32;
        self.opt_mesh = Some(out);
        tris
    }
    pub fn take_opt_positions(&mut self) -> Vec<f32> {
        self.opt_mesh
            .as_mut()
            .map(|m| std::mem::take(&mut m.positions))
            .unwrap_or_default()
    }
    pub fn take_opt_normals(&mut self) -> Vec<f32> {
        self.opt_mesh
            .as_mut()
            .map(|m| std::mem::take(&mut m.normals))
            .unwrap_or_default()
    }
    pub fn take_opt_uvs(&mut self) -> Vec<f32> {
        self.opt_mesh
            .as_mut()
            .map(|m| std::mem::take(&mut m.uvs))
            .unwrap_or_default()
    }
    pub fn take_opt_indices(&mut self) -> Vec<u32> {
        let out = self
            .opt_mesh
            .as_mut()
            .map(|m| std::mem::take(&mut m.indices))
            .unwrap_or_default();
        self.opt_mesh = None;
        out
    }
    pub fn prop_chunk_grid(&self) -> u32 {
        PROP_CHUNK_GRID as u32
    }
    pub fn chunk_layer_count(&self, cx: usize, cz: usize, layer_id: usize) -> u32 {
        self.props
            .chunk_layer_slice(cx, cz, layer_id)
            .map_or(0, |s| (s.len() / 16) as u32)
    }
    pub fn write_chunk_layer_matrices(
        &self,
        cx: usize,
        cz: usize,
        layer_id: usize,
        dst: &Float32Array,
    ) -> u32 {
        let Some(buf) = self.props.chunk_layer_slice(cx, cz, layer_id) else {
            return 0;
        };
        let count = buf.len() / 16;
        if count > 0 {
            unsafe {
                let view = Float32Array::view(buf);
                dst.set(&view, 0);
            }
        }
        count as u32
    }
    pub fn get_chunk_layer_bounds(
        &self,
        cx: usize,
        cz: usize,
        layer_id: usize,
        out_bounds: &mut [f32],
    ) -> bool {
        if out_bounds.len() < 6 {
            return false;
        }
        let Some(bounds) = self.props.chunk_layer_bounds(cx, cz, layer_id) else {
            return false;
        };
        out_bounds[..6].copy_from_slice(&bounds);
        true
    }
}
```

### File: `wasm-core\src\mesh_opt.rs` | Size: 16060 bytes | Ext: `.rs` | Mod: 2026-11-29 23:56:36
```rust
use std::collections::{HashMap, HashSet};
#[derive(Default)]
pub struct SimplifiedMeshBuffers {
    pub positions: Vec<f32>,
    pub normals: Vec<f32>,
    pub uvs: Vec<f32>,
    pub indices: Vec<u32>,
}
/// Rút gọn lưới .glb môi trường (đá/thân cây/cành lá) ngay trong Rust WASM để giữ nguyên dáng model thật mà giảm mạnh tam giác cho iGPU.
pub fn simplify_mesh_buffers(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    target_tris: u32,
    alpha_mask: bool,
) -> SimplifiedMeshBuffers {
    let vert_count = positions.len() / 3;
    let tri_count = indices.len() / 3;
    if vert_count == 0 || tri_count == 0 {
        return SimplifiedMeshBuffers::default();
    }
    let has_normals = normals.len() >= vert_count * 3;
    let has_uvs = uvs.len() >= vert_count * 2;
    if target_tris == 0 || (tri_count as u32) <= target_tris {
        return copy_raw_buffers(positions, normals, uvs, indices, vert_count, has_normals, has_uvs);
    }
    if alpha_mask {
        if let Some(thinned) =
            try_thin_foliage_components(positions, normals, uvs, indices, target_tris, has_normals, has_uvs)
        {
            return thinned;
        }
    }
    simplify_surface_clustering(
        positions,
        normals,
        uvs,
        indices,
        target_tris,
        has_normals,
        has_uvs,
    )
}
fn copy_raw_buffers(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    vert_count: usize,
    has_normals: bool,
    has_uvs: bool,
) -> SimplifiedMeshBuffers {
    let norm_vec = if has_normals {
        normals[..vert_count * 3].to_vec()
    } else {
        let mut n = Vec::with_capacity(vert_count * 3);
        for _ in 0..vert_count {
            n.extend_from_slice(&[0.0, 1.0, 0.0]);
        }
        n
    };
    let uv_vec = if has_uvs {
        uvs[..vert_count * 2].to_vec()
    } else {
        vec![0.0; vert_count * 2]
    };
    SimplifiedMeshBuffers {
        positions: positions[..vert_count * 3].to_vec(),
        normals: norm_vec,
        uvs: uv_vec,
        indices: indices[..(indices.len() / 3) * 3].to_vec(),
    }
}
fn find_root(parent: &mut [i32], mut x: usize) -> usize {
    while parent[x] >= 0 {
        let p = parent[x] as usize;
        if parent[p] >= 0 {
            parent[x] = parent[p];
        }
        x = p;
    }
    x
}
fn union_roots(parent: &mut [i32], a: usize, b: usize) {
    let mut ra = find_root(parent, a);
    let mut rb = find_root(parent, b);
    if ra == rb {
        return;
    }
    if parent[ra] > parent[rb] {
        std::mem::swap(&mut ra, &mut rb);
    }
    parent[ra] += parent[rb];
    parent[rb] = ra as i32;
}
fn expand_morton_10(v: u32) -> u32 {
    let mut x = v & 0x3ff;
    x = (x | (x << 16)) & 0x0300_00ff;
    x = (x | (x << 8)) & 0x0300_f00f;
    x = (x | (x << 4)) & 0x030c_30c3;
    x = (x | (x << 2)) & 0x0924_9249;
    x
}
/// Dành cho tán lá / kim thông rời (như pine_sapling 25,452 cụm kim): lọc thưa đều theo không gian Morton 3D và phồng nhẹ mỗi cụm giữ lại để giữ nguyên tán rậm mà giữ 100% UV chuẩn.
fn try_thin_foliage_components(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    target_tris: u32,
    has_normals: bool,
    has_uvs: bool,
) -> Option<SimplifiedMeshBuffers> {
    let vert_count = positions.len() / 3;
    let tri_count = indices.len() / 3;
    let mut parent = vec![-1i32; vert_count];
    for t in 0..tri_count {
        let a = indices[t * 3] as usize;
        let b = indices[t * 3 + 1] as usize;
        let c = indices[t * 3 + 2] as usize;
        if a < vert_count && b < vert_count && c < vert_count {
            union_roots(&mut parent, a, b);
            union_roots(&mut parent, b, c);
        }
    }
    let mut root_to_comp = vec![u32::MAX; vert_count];
    let mut tri_comp = vec![0u32; tri_count];
    let mut comp_count = 0usize;
    for t in 0..tri_count {
        let a = indices[t * 3] as usize;
        if a >= vert_count {
            continue;
        }
        let ra = find_root(&mut parent, a);
        let mut cid = root_to_comp[ra];
        if cid == u32::MAX {
            cid = comp_count as u32;
            root_to_comp[ra] = cid;
            comp_count += 1;
        }
        tri_comp[t] = cid;
    }
    // Chỉ dùng lọc cụm lá khi mô hình có nhiều mảnh lá/kim rời nhau (vd: pine_sapling 25k, spruce 622, fern 53)
    if comp_count < 24 {
        return None;
    }
    let mut comp_sum_x = vec![0.0f64; comp_count];
    let mut comp_sum_y = vec![0.0f64; comp_count];
    let mut comp_sum_z = vec![0.0f64; comp_count];
    let mut comp_vcnt = vec![0u32; comp_count];
    let mut min_p = [f32::MAX; 3];
    let mut max_p = [f32::MIN; 3];
    for v in 0..vert_count {
        let px = positions[v * 3];
        let py = positions[v * 3 + 1];
        let pz = positions[v * 3 + 2];
        min_p[0] = min_p[0].min(px);
        min_p[1] = min_p[1].min(py);
        min_p[2] = min_p[2].min(pz);
        max_p[0] = max_p[0].max(px);
        max_p[1] = max_p[1].max(py);
        max_p[2] = max_p[2].max(pz);
        let rv = find_root(&mut parent, v);
        let cid = root_to_comp[rv];
        if cid != u32::MAX {
            let ci = cid as usize;
            comp_sum_x[ci] += px as f64;
            comp_sum_y[ci] += py as f64;
            comp_sum_z[ci] += pz as f64;
            comp_vcnt[ci] += 1;
        }
    }
    let span_x = (max_p[0] - min_p[0]).max(1e-4);
    let span_y = (max_p[1] - min_p[1]).max(1e-4);
    let span_z = (max_p[2] - min_p[2]).max(1e-4);
    let mut comp_centroids = vec![[0.0f32; 3]; comp_count];
    let mut morton_list: Vec<(u32, usize)> = Vec::with_capacity(comp_count);
    for ci in 0..comp_count {
        let n = comp_vcnt[ci].max(1) as f64;
        let cx = (comp_sum_x[ci] / n) as f32;
        let cy = (comp_sum_y[ci] / n) as f32;
        let cz = (comp_sum_z[ci] / n) as f32;
        comp_centroids[ci] = [cx, cy, cz];
        let qx = (((cx - min_p[0]) / span_x).clamp(0.0, 1.0) * 1023.0) as u32;
        let qy = (((cy - min_p[1]) / span_y).clamp(0.0, 1.0) * 1023.0) as u32;
        let qz = (((cz - min_p[2]) / span_z).clamp(0.0, 1.0) * 1023.0) as u32;
        let code = expand_morton_10(qx) | (expand_morton_10(qy) << 1) | (expand_morton_10(qz) << 2);
        morton_list.push((code, ci));
    }
    morton_list.sort_unstable_by_key(|item| item.0);
    let avg_tris = (tri_count as f32 / comp_count as f32).max(1.0);
    let desired_comps = ((target_tris as f32 / avg_tris).round() as usize).clamp(12, comp_count);
    let keep_ratio = desired_comps as f32 / comp_count as f32;
    let puff = (1.0 / keep_ratio.powf(0.24)).clamp(1.0, 1.78);
    let mut keep_comp = vec![false; comp_count];
    for (sorted_idx, &(_, ci)) in morton_list.iter().enumerate() {
        let b0 = (sorted_idx * desired_comps) / comp_count;
        let b1 = ((sorted_idx + 1) * desired_comps) / comp_count;
        if b1 > b0 {
            keep_comp[ci] = true;
        }
    }
    let est_tris = (target_tris as usize).min(tri_count);
    let mut old_to_new = vec![u32::MAX; vert_count];
    let mut out_pos = Vec::with_capacity(est_tris * 4);
    let mut out_norm = Vec::with_capacity(est_tris * 4);
    let mut out_uv = Vec::with_capacity(est_tris * 3);
    let mut out_idx = Vec::with_capacity(est_tris * 3);
    for t in 0..tri_count {
        let ci = tri_comp[t] as usize;
        if !keep_comp[ci] {
            continue;
        }
        let centroid = comp_centroids[ci];
        let a = indices[t * 3] as usize;
        let b = indices[t * 3 + 1] as usize;
        let c = indices[t * 3 + 2] as usize;
        if a >= vert_count || b >= vert_count || c >= vert_count {
            continue;
        }
        for orig in [a, b, c] {
            let mut mapped = old_to_new[orig];
            if mapped == u32::MAX {
                mapped = (out_pos.len() / 3) as u32;
                old_to_new[orig] = mapped;
                let px = centroid[0] + (positions[orig * 3] - centroid[0]) * puff;
                let py = centroid[1] + (positions[orig * 3 + 1] - centroid[1]) * puff;
                let pz = centroid[2] + (positions[orig * 3 + 2] - centroid[2]) * puff;
                out_pos.extend_from_slice(&[px, py, pz]);
                if has_normals {
                    out_norm.extend_from_slice(&[
                        normals[orig * 3],
                        normals[orig * 3 + 1],
                        normals[orig * 3 + 2],
                    ]);
                } else {
                    out_norm.extend_from_slice(&[0.0, 1.0, 0.0]);
                }
                if has_uvs {
                    out_uv.extend_from_slice(&[uvs[orig * 2], uvs[orig * 2 + 1]]);
                } else {
                    out_uv.extend_from_slice(&[0.0, 0.0]);
                }
            }
            out_idx.push(mapped);
        }
    }
    if out_idx.is_empty() {
        return None;
    }
    Some(SimplifiedMeshBuffers {
        positions: out_pos,
        normals: out_norm,
        uvs: out_uv,
        indices: out_idx,
    })
}
fn simplify_surface_clustering(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    target_tris: u32,
    has_normals: bool,
    has_uvs: bool,
) -> SimplifiedMeshBuffers {
    let vert_count = positions.len() / 3;
    let mut min_p = [f32::MAX; 3];
    let mut max_p = [f32::MIN; 3];
    for v in 0..vert_count {
        let px = positions[v * 3];
        let py = positions[v * 3 + 1];
        let pz = positions[v * 3 + 2];
        min_p[0] = min_p[0].min(px);
        min_p[1] = min_p[1].min(py);
        min_p[2] = min_p[2].min(pz);
        max_p[0] = max_p[0].max(px);
        max_p[1] = max_p[1].max(py);
        max_p[2] = max_p[2].max(pz);
    }
    let mut grid = ((target_tris as f32 / 3.5).sqrt().round() as u32).clamp(10, 48);
    let mut res = run_clustering_pass(
        positions,
        normals,
        uvs,
        indices,
        min_p,
        max_p,
        grid,
        has_normals,
        has_uvs,
    );
    let out_tris = (res.indices.len() / 3) as u32;
    if out_tris > target_tris.saturating_mul(135) / 100 && grid > 6 {
        let scale = (target_tris as f32 / out_tris.max(1) as f32).sqrt();
        let next_grid = ((grid as f32 * scale).round() as u32).clamp(5, grid - 1);
        if next_grid < grid {
            grid = next_grid;
            let retry = run_clustering_pass(
                positions,
                normals,
                uvs,
                indices,
                min_p,
                max_p,
                grid,
                has_normals,
                has_uvs,
            );
            if !retry.indices.is_empty() {
                res = retry;
            }
        }
    }
    if res.indices.is_empty() {
        return copy_raw_buffers(positions, normals, uvs, indices, vert_count, has_normals, has_uvs);
    }
    res
}
#[allow(clippy::too_many_arguments)]
fn run_clustering_pass(
    positions: &[f32],
    normals: &[f32],
    uvs: &[f32],
    indices: &[u32],
    min_p: [f32; 3],
    max_p: [f32; 3],
    grid: u32,
    has_normals: bool,
    has_uvs: bool,
) -> SimplifiedMeshBuffers {
    let vert_count = positions.len() / 3;
    let tri_count = indices.len() / 3;
    let sx = (grid as f32) / (max_p[0] - min_p[0]).max(1e-5);
    let sy = (grid as f32) / (max_p[1] - min_p[1]).max(1e-5);
    let sz = (grid as f32) / (max_p[2] - min_p[2]).max(1e-5);
    let max_g = (grid - 1) as i32;
    let mut cluster_map: HashMap<u64, u32> = HashMap::with_capacity(vert_count / 4 + 16);
    let mut vmap = vec![0u32; vert_count];
    let mut sum_pos: Vec<[f64; 3]> = Vec::new();
    let mut sum_norm: Vec<[f32; 3]> = Vec::new();
    let mut anchor_uv: Vec<[f32; 2]> = Vec::new();
    let mut sum_uv: Vec<[f64; 2]> = Vec::new();
    let mut uv_counts: Vec<u32> = Vec::new();
    let mut counts: Vec<u32> = Vec::new();
    for i in 0..vert_count {
        let px = positions[i * 3];
        let py = positions[i * 3 + 1];
        let pz = positions[i * 3 + 2];
        let gx = (((px - min_p[0]) * sx) as i32).clamp(0, max_g) as u64;
        let gy = (((py - min_p[1]) * sy) as i32).clamp(0, max_g) as u64;
        let gz = (((pz - min_p[2]) * sz) as i32).clamp(0, max_g) as u64;
        // Gom đỉnh thuần theo ô không gian 3D để bề mặt đá kín tuyệt đối, không bị xé lỗ tại đường cắt UV
        let key = (gx << 32) | (gy << 16) | gz;
        let cid = match cluster_map.get(&key) {
            Some(&id) => id,
            None => {
                let id = counts.len() as u32;
                cluster_map.insert(key, id);
                sum_pos.push([0.0; 3]);
                sum_norm.push([0.0; 3]);
                let au = if has_uvs { uvs[i * 2] } else { 0.0 };
                let av = if has_uvs { uvs[i * 2 + 1] } else { 0.0 };
                anchor_uv.push([au, av]);
                sum_uv.push([0.0; 2]);
                uv_counts.push(0);
                counts.push(0);
                id
            }
        };
        let idx = cid as usize;
        vmap[i] = cid;
        counts[idx] += 1;
        sum_pos[idx][0] += px as f64;
        sum_pos[idx][1] += py as f64;
        sum_pos[idx][2] += pz as f64;
        if has_normals {
            sum_norm[idx][0] += normals[i * 3];
            sum_norm[idx][1] += normals[i * 3 + 1];
            sum_norm[idx][2] += normals[i * 3 + 2];
        } else {
            sum_norm[idx][1] += 1.0;
        }
        if has_uvs {
            let u = uvs[i * 2];
            let v = uvs[i * 2 + 1];
            if (u - anchor_uv[idx][0]).abs() < 0.35 && (v - anchor_uv[idx][1]).abs() < 0.35 {
                sum_uv[idx][0] += u as f64;
                sum_uv[idx][1] += v as f64;
                uv_counts[idx] += 1;
            }
        }
    }
    let c_len = counts.len();
    let mut out_pos = Vec::with_capacity(c_len * 3);
    let mut out_norm = Vec::with_capacity(c_len * 3);
    let mut out_uv = Vec::with_capacity(c_len * 2);
    for i in 0..c_len {
        let inv = 1.0 / counts[i].max(1) as f64;
        out_pos.push((sum_pos[i][0] * inv) as f32);
        out_pos.push((sum_pos[i][1] * inv) as f32);
        out_pos.push((sum_pos[i][2] * inv) as f32);
        let nx = sum_norm[i][0];
        let ny = sum_norm[i][1];
        let nz = sum_norm[i][2];
        let n_len = (nx * nx + ny * ny + nz * nz).sqrt();
        if n_len > 1e-6 {
            out_norm.push(nx / n_len);
            out_norm.push(ny / n_len);
            out_norm.push(nz / n_len);
        } else {
            out_norm.extend_from_slice(&[0.0, 1.0, 0.0]);
        }
        if uv_counts[i] > 0 {
            let u_inv = 1.0 / uv_counts[i] as f64;
            out_uv.push((sum_uv[i][0] * u_inv) as f32);
            out_uv.push((sum_uv[i][1] * u_inv) as f32);
        } else {
            out_uv.push(anchor_uv[i][0]);
            out_uv.push(anchor_uv[i][1]);
        }
    }
    let mut seen_tris: HashSet<u128> = HashSet::with_capacity(tri_count / 8 + 32);
    let mut out_idx = Vec::with_capacity((tri_count / 4 + 32) * 3);
    for t in 0..tri_count {
        let ia = indices[t * 3] as usize;
        let ib = indices[t * 3 + 1] as usize;
        let ic = indices[t * 3 + 2] as usize;
        if ia >= vert_count || ib >= vert_count || ic >= vert_count {
            continue;
        }
        let a = vmap[ia];
        let b = vmap[ib];
        let c = vmap[ic];
        if a == b || b == c || c == a {
            continue;
        }
        let mut sorted = [a, b, c];
        sorted.sort_unstable();
        let tri_key = ((sorted[0] as u128) << 64) | ((sorted[1] as u128) << 32) | (sorted[2] as u128);
        if seen_tris.insert(tri_key) {
            out_idx.extend_from_slice(&[a, b, c]);
        }
    }
    SimplifiedMeshBuffers {
        positions: out_pos,
        normals: out_norm,
        uvs: out_uv,
        indices: out_idx,
    }
}
```

### File: `wasm-core\src\terrain.rs` | Size: 13793 bytes | Ext: `.rs` | Mod: 2026-11-30 00:21:08
```rust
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
```

### File: `web\index.html` | Size: 327 bytes | Ext: `.html` | Mod: 2026-11-29 21:21:04
```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dino Isle 3D (Web + Rust WASM)</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### File: `web\package.json` | Size: 601 bytes | Ext: `.json` | Mod: 2026-11-30 18:44:36
```json
{
  "name": "dino-isle-web",
  "private": true,
  "version": "0.3.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.187.0",
    "zustand": "^5.0.1"
  },
  "devDependencies": {
    "@types/node": "^22.10.0",
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@types/three": "^0.187.0",
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "~5.6.2",
    "vite": "^6.0.1"
  }
}
```

### File: `web\scripts\optimize-assets.mjs` | Size: 2712 bytes | Ext: `.mjs` | Mod: 2026-11-30 17:10:11
```mjs
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const ROOT = path.resolve(import.meta.dirname, "../../..");
const PUBLIC_DIR = fs.existsSync(path.join(ROOT, "public"))
  ? path.join(ROOT, "public")
  : path.join(ROOT, "client", "public");
const MODELS_DIR = path.join(PUBLIC_DIR, "models");
const BACKUP_DIR = path.join(PUBLIC_DIR, "models_backup");
const USE_KTX2 = process.argv.includes("--ktx2");
const NPX_BIN = process.platform === "win32" ? "npx.cmd" : "npx";
function collectGlbFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectGlbFiles(full, out);
    else if (entry.name.toLowerCase().endsWith(".glb")) out.push(full);
  }
  return out;
}
function runTransform(args) {
  execFileSync(NPX_BIN, ["-y", "@gltf-transform/cli", ...args], {
    stdio: "inherit",
  });
}
function optimizeFile(filePath) {
  const rel = path.relative(MODELS_DIR, filePath);
  const backupPath = path.join(BACKUP_DIR, rel);
  if (!fs.existsSync(backupPath)) {
    fs.mkdirSync(path.dirname(backupPath), { recursive: true });
    fs.copyFileSync(filePath, backupPath);
  }
  const tmpPath = `${filePath}.opt.glb`;
  const origKb = (fs.statSync(backupPath).size / 1024).toFixed(0);
  console.log(`\n[Optimize] ${rel} (gốc: ${origKb} KB)`);
  // Bước 1: Gộp dữ liệu trùng, giới hạn texture 1024px và nén hình học bằng Meshopt
  runTransform([
    "optimize",
    backupPath,
    tmpPath,
    "--compress",
    "meshopt",
    "--texture-size",
    "1024",
    "--simplify",
    "false",
  ]);
  // Bước 2 (tùy chọn --ktx2 nếu máy đã cài KTX-Software `toktx`): nén texture sang KTX2 ETC1S
  if (USE_KTX2) {
    const ktxPath = `${filePath}.ktx2.glb`;
    runTransform(["etc1s", tmpPath, ktxPath, "--quality", "180"]);
    fs.rmSync(tmpPath, { force: true });
    fs.renameSync(ktxPath, filePath);
  } else {
    fs.renameSync(tmpPath, filePath);
  }
  const nextKb = (fs.statSync(filePath).size / 1024).toFixed(0);
  console.log(`[Done] ${rel}: ${origKb} KB -> ${nextKb} KB`);
}
const files = collectGlbFiles(MODELS_DIR);
if (files.length === 0) {
  console.log("Không tìm thấy file .glb nào trong:", MODELS_DIR);
  process.exit(0);
}
console.log(`Tìm thấy ${files.length} file .glb. Chế độ KTX2: ${USE_KTX2 ? "BẬT" : "TẮT (Meshopt)"}`);
for (const f of files) {
  optimizeFile(f);
}
console.log("\nHoàn tất! Bản gốc được giữ nguyên tại:", BACKUP_DIR);
```

### File: `web\src\App.tsx` | Size: 3774 bytes | Ext: `.tsx` | Mod: 2026-11-29 21:20:29
```tsx
import React, { useEffect } from "react";
import { GameCanvas3D } from "./engine/GameCanvas3D";
import { ChatBox } from "./features/chat/ChatBox";
import { LeaderboardModal } from "./features/leaderboard/LeaderboardModal";
import { LoginScreen } from "./features/login/LoginScreen";
import { WorldMapModal } from "./features/map/WorldMapModal";
import { CombatFeed } from "./features/overlays/CombatFeed";
import { ControlsHelp } from "./features/overlays/ControlsHelp";
import { DamageOverlay } from "./features/overlays/DamageOverlay";
import { DeathOverlay } from "./features/overlays/DeathOverlay";
import { NightVisionOverlay } from "./features/overlays/NightVisionOverlay";
import { SettingsModal } from "./features/settings/SettingsModal";
import { TopStatusBar } from "./features/topbar/TopStatusBar";
import { VitalsPanel } from "./features/vitals/VitalsPanel";
import { RadarMinimap } from "./features/radar/RadarMinimap";
import { ipcSocket } from "./services/ipcSocket";
import { useGameStore } from "./store/useGameStore";
export const App: React.FC = () => {
  const isJoined = useGameStore((s) => s.isJoined);
  useEffect(() => {
    ipcSocket.connect();
    return () => ipcSocket.disconnect();
  }, []);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const st = useGameStore.getState();
      if (
        !st.isJoined ||
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        st.isChatOpen
      )
        return;
      if (e.code === "Escape") {
        if (st.isMapOpen) st.setMapOpen(false);
        else if (st.isSettingsOpen) st.setSettingsOpen(false);
        else if (st.deathInfo) st.dismissDeathOverlay();
        return;
      }
      if (e.code === "KeyM" && !e.repeat && !st.isSettingsOpen) {
        e.preventDefault();
        st.toggleMapOpen();
        return;
      }
      if (e.code === "Tab") {
        e.preventDefault();
        st.setShowLeaderboard(true);
        return;
      }
      if (
        e.code === "Enter" &&
        !e.repeat &&
        !st.isMapOpen &&
        !st.isSettingsOpen
      ) {
        e.preventDefault();
        st.setChatOpen(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Tab") {
        useGameStore.getState().setShowLeaderboard(false);
      }
    };
    const onBlur = () => {
      useGameStore.getState().setShowLeaderboard(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        position: "relative",
        overflow: "hidden",
        background: "#040912",
      }}
    >
      <GameCanvas3D />
      {!isJoined ? (
        <LoginScreen />
      ) : (
        <div
          style={{
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            color: "#fff",
            zIndex: 10,
          }}
        >
          <NightVisionOverlay />
          <DamageOverlay />
          <TopStatusBar />
          <ChatBox />
          <CombatFeed />
          <ControlsHelp />
          <VitalsPanel />
          <RadarMinimap />
          <WorldMapModal />
          <LeaderboardModal />
          <DeathOverlay />
          <SettingsModal />
        </div>
      )}
    </div>
  );
};
export default App;
```

### File: `web\src\config\species.ts` | Size: 548 bytes | Ext: `.ts` | Mod: 2026-11-27 00:13:04
```typescript
import rawSpecies from "../../../shared/species.json";
import type { DinoSpec } from "../types";
const speciesList = rawSpecies as DinoSpec[];
export const DINOSAURS: Record<string, DinoSpec> = Object.fromEntries(
  speciesList.map((s) => [s.id.toLowerCase(), s]),
);
export const DINO_LIST: DinoSpec[] = speciesList;
export function getDinoSpec(modelId?: string): DinoSpec {
  if (modelId) {
    const found = DINOSAURS[modelId.toLowerCase()];
    if (found) return found;
  }
  return DINOSAURS["trex"] || speciesList[0];
}
```

### File: `web\src\config\world.ts` | Size: 2145 bytes | Ext: `.ts` | Mod: 2026-11-27 00:13:13
```typescript
import rawWorld from "../../../shared/world_config.json";
import type { WorldConfig } from "../types";
export const WORLD_CONFIG: WorldConfig = rawWorld as WorldConfig;
function clamp(v: number, minV: number, maxV: number): number {
  return v < minV ? minV : v > maxV ? maxV : v;
}
export function getTerrainHeight(x: number, z: number): number {
  const cfg = WORLD_CONFIG;
  const distOrigin = Math.hypot(x, z);
  let hills =
    Math.sin(x * 0.011) * Math.cos(z * 0.011) * 11.0 +
    Math.sin(x * 0.024 + z * 0.017) * 4.5 +
    Math.cos(x * 0.0055 - z * 0.0065) * 9.0;
  const dPeak1 = Math.hypot(x - 210, z - 170);
  if (dPeak1 < 120) {
    const t = 1 - dPeak1 / 120;
    hills += t * t * 34;
  }
  const dPeak2 = Math.hypot(x + 220, z + 160);
  if (dPeak2 < 130) {
    const t = 1 - dPeak2 / 130;
    hills += t * t * 38;
  }
  const dValley = Math.hypot(x + 140, z - 20);
  if (dValley < 110) {
    const t = 1 - dValley / 110;
    hills -= t * t * 8;
  }
  const spawnWeight = clamp((distOrigin - 32) / 55, 0, 1);
  let h = 0.8 + hills * spawnWeight;
  const dOasis = Math.hypot(x - cfg.oasisX, z - cfg.oasisZ);
  if (dOasis < cfg.oasisRadius + 18) {
    let t = clamp((dOasis - cfg.oasisRadius) / 18, 0, 1);
    t = t * t * (3 - 2 * t);
    h = -2.2 * (1 - t) + h * t;
  }
  const dLake2 = Math.hypot(x - cfg.highlandLakeX, z - cfg.highlandLakeZ);
  if (dLake2 < cfg.highlandLakeRadius + 22) {
    let t = clamp((dLake2 - cfg.highlandLakeRadius) / 22, 0, 1);
    t = t * t * (3 - 2 * t);
    h = -2.2 * (1 - t) + h * t;
  }
  if (distOrigin > 370) {
    const angle = Math.atan2(z, x);
    const edgeT = (distOrigin - 370) / 140;
    const ridge =
      0.72 + 0.28 * Math.sin(angle * 7) + 0.14 * Math.cos(angle * 13);
    h += edgeT * edgeT * 62 * ridge;
  }
  return h;
}
export function isInsideLake(x: number, z: number): boolean {
  const cfg = WORLD_CONFIG;
  return (
    Math.hypot(x - cfg.oasisX, z - cfg.oasisZ) <= cfg.oasisRadius + 4 ||
    Math.hypot(x - cfg.highlandLakeX, z - cfg.highlandLakeZ) <=
      cfg.highlandLakeRadius + 5
  );
}
```

### File: `web\src\engine\assetLoader.ts` | Size: 1192 bytes | Ext: `.ts` | Mod: 2026-11-30 18:44:56
```typescript
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import type { GameRenderer } from "./rendererFactory";
export interface AssetLoaderBundle {
  readonly gltfLoader: GLTFLoader;
  readonly ktx2Loader: KTX2Loader;
  dispose(): void;
}
/**
 * Bộ nạp tài nguyên 3D tương thích WebGPURenderer (cả backend WebGPU lẫn WebGL2 fallback):
 * - Giải nén hình học Meshopt (EXT_meshopt_compression).
 * - Giải nén texture KTX2 (Basis Universal) thẳng vào VRAM phần cứng.
 */
export function createAssetLoaders(renderer: GameRenderer): AssetLoaderBundle {
  const ktx2Loader = new KTX2Loader();
  ktx2Loader.setTranscoderPath("/basis/");
  ktx2Loader.detectSupport(renderer as unknown as Parameters<KTX2Loader["detectSupport"]>[0]);
  const gltfLoader = new GLTFLoader();
  gltfLoader.setKTX2Loader(ktx2Loader);
  gltfLoader.setMeshoptDecoder(MeshoptDecoder);
  return {
    gltfLoader,
    ktx2Loader,
    dispose: () => {
      ktx2Loader.dispose();
    },
  };
}
```

### File: `web\src\engine\controller\interactionHints.ts` | Size: 1160 bytes | Ext: `.ts` | Mod: 2026-11-30 17:51:04
```typescript
import { foodsMutable } from "../../store/mutableCache";
import type { DietType } from "../../types";
export function computeActionHint(
  rx: number,
  rz: number,
  diet: DietType,
  nearWater: boolean,
  thirst: number,
  isResting: boolean,
  restUnlockLeft: number,
): string | null {
  if (isResting) {
    return restUnlockLeft > 0
      ? `💤 Đang nghỉ ngơi (+20 HP/s) — Mở khóa đứng dậy sau ${restUnlockLeft.toFixed(1)}s`
      : "💤 Đang nghỉ ngơi (+20 HP/s) — Bấm [H] để đứng dậy";
  }
  if (nearWater && thirst < 99) {
    return "💧 Bấm [G] để Uống nước (+Khát & Cầm máu)";
  }
  const desiredFood = diet === "carnivore" ? "meat" : "plant";
  for (const id in foodsMutable) {
    const f = foodsMutable[id];
    if (
      f &&
      f.type === desiredFood &&
      f.amount > 0 &&
      (f.x - rx) ** 2 + (f.z - rz) ** 2 < 64
    ) {
      return desiredFood === "meat"
        ? "🥩 Bấm [G] để Ăn thịt (+Máu & +11% Trưởng thành)"
        : "🌿 Bấm [G] để Ăn bụi quả (+Máu & +11% Trưởng thành)";
    }
  }
  return null;
}
```

### File: `web\src\engine\controller\orbitCamera.ts` | Size: 4051 bytes | Ext: `.ts` | Mod: 2026-11-29 23:42:10
```typescript
import * as THREE from "three";
import { getDinoSpec } from "../../config/species";
import type { AnimState } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
import type { PlayerInputController } from "./playerInput";
export class OrbitCameraController {
  private readonly math: IWorldMathEngine;
  private readonly targetPos = new THREE.Vector3();
  private yaw = 0;
  private pitch = 0.28;
  private zoomDist = 10.5;
  private lobbyAngle = 0;
  private smoothPivotY = 0;
  private currentFov = 45;
  constructor(math: IWorldMathEngine) {
    this.math = math;
  }
  public resetForSpecies(modelId: string): void {
    const spec = getDinoSpec(modelId);
    this.zoomDist = spec.client.camDistance;
  }
  public updateLobby(
    dt: number,
    camera: THREE.PerspectiveCamera,
    input: PlayerInputController,
  ): void {
    input.consumeCameraDeltas();
    this.lobbyAngle += dt * 0.08;
    const r = 68;
    const cx = Math.cos(this.lobbyAngle) * r;
    const cz = Math.sin(this.lobbyAngle) * r;
    const cy = this.math.get_mesh_terrain_height(cx, cz) + 24;
    camera.position.set(cx, cy, cz);
    camera.lookAt(15, 2, -15);
    if (Math.abs(camera.fov - 45) > 0.1) {
      camera.fov = 45;
      camera.updateProjectionMatrix();
    }
  }
  public updateInGame(
    dt: number,
    camera: THREE.PerspectiveCamera,
    input: PlayerInputController,
    playerPos: THREE.Vector3,
    playerRot: number,
    modelId: string,
    growth: number,
    restBlend: number,
    anim: AnimState,
    dinoScaleMultiplier: number,
  ): void {
    const deltas = input.consumeCameraDeltas();
    if (input.rightMouseHeld) {
      const sens = 0.0055;
      this.yaw -= deltas.dx * sens;
      this.pitch = Math.max(
        -1.35,
        Math.min(1.32, this.pitch + deltas.dy * sens),
      );
    }
    if (deltas.wheel !== 0) {
      this.zoomDist = Math.max(
        4,
        Math.min(34, this.zoomDist + deltas.wheel * 1.1),
      );
    }
    // Tự căn camera về sau lưng nhanh hơn khi chạy thẳng hoặc rẽ A/D (nếu không giữ chuột phải)
    const movingFwd = input.forward && !input.backward;
    const isTurning = input.left !== input.right;
    if ((movingFwd || isTurning) && !input.rightMouseHeld) {
      let diff = (playerRot - this.yaw) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      const followRate = movingFwd ? 4.2 : 2.6;
      this.yaw += diff * Math.min(1, dt * followRate);
    }
    // FOV mở rộng nhẹ khi chạy nhanh
    const targetFov = anim === "run" ? 50.85 : 45;
    this.currentFov += (targetFov - this.currentFov) * Math.min(1, dt * 6);
    if (Math.abs(camera.fov - this.currentFov) > 0.05) {
      camera.fov = this.currentFov;
      camera.updateProjectionMatrix();
    }
    const spec = getDinoSpec(modelId);
    const totalMult =
      this.math.calc_growth_visual_scale(growth) * dinoScaleMultiplier;
    const rawPivotY =
      playerPos.y + spec.client.lookAtY * totalMult * (1 - restBlend * 0.3) + 0.6;
    if (Math.abs(rawPivotY - this.smoothPivotY) > 8) {
      this.smoothPivotY = rawPivotY;
    } else {
      this.smoothPivotY +=
        (rawPivotY - this.smoothPivotY) * Math.min(1, dt * 14);
    }
    const dist = this.zoomDist * (0.7 + 0.35 * totalMult);
    const horiz = Math.cos(this.pitch) * dist;
    const camX = playerPos.x - Math.sin(this.yaw) * horiz;
    const camZ = playerPos.z - Math.cos(this.yaw) * horiz;
    const desiredY = this.smoothPivotY + Math.sin(this.pitch) * dist;
    const minY = this.math.get_mesh_terrain_height(camX, camZ) + 0.9;
    const actualY = Math.max(desiredY, minY);
    const skyTilt = Math.max(0, actualY - desiredY);
    this.targetPos.set(camX, actualY, camZ);
    camera.position.lerp(this.targetPos, Math.min(1, dt * 12));
    camera.lookAt(playerPos.x, this.smoothPivotY + skyTilt, playerPos.z);
  }
}
```

### File: `web\src\engine\controller\playerInput.ts` | Size: 8390 bytes | Ext: `.ts` | Mod: 2026-11-29 23:42:11
```typescript
import { ipcSocket } from "../../services/ipcSocket";
import { soundEngine } from "../../services/soundEngine";
import { localEngineMutable, playersMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { AnimState } from "../../types";
export class PlayerInputController {
  public forward = false;
  public backward = false;
  public left = false;
  public right = false;
  public sprint = false;
  public rightMouseHeld = false;
  public mouseDeltaX = 0;
  public mouseDeltaY = 0;
  public wheelDelta = 0;
  public pendingOneShot: { anim: AnimState; duration: number } | null = null;
  private readonly canvas: HTMLCanvasElement;
  private lastMouseX = 0;
  private lastMouseY = 0;
  private localSpecialLockUntil = 0;
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("mouseup", this.onMouseUp);
    window.addEventListener("blur", this.onBlur);
    this.canvas.addEventListener("mousedown", this.onMouseDown);
    this.canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.canvas.addEventListener("contextmenu", this.onContextMenu);
  }
  public clearMovement(): void {
    this.forward = false;
    this.backward = false;
    this.left = false;
    this.right = false;
    this.sprint = false;
  }
  public consumeCameraDeltas(): { dx: number; dy: number; wheel: number } {
    const out = {
      dx: this.mouseDeltaX,
      dy: this.mouseDeltaY,
      wheel: this.wheelDelta,
    };
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;
    this.wheelDelta = 0;
    return out;
  }
  private getLocalPlayer() {
    const st = useGameStore.getState();
    return st.myId ? playersMutable[st.myId] : undefined;
  }
  private isInputBlocked(target: EventTarget | null): boolean {
    const tag = (target as HTMLElement | null)?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return true;
    const st = useGameStore.getState();
    const me = st.myId ? playersMutable[st.myId] : undefined;
    return !st.isJoined || localEngineMutable.inputBlockedByUi || Boolean(me?.isDead);
  }
  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (this.isInputBlocked(e.target)) return;
    const st = useGameStore.getState();
    const me = this.getLocalPlayer();
    const isResting = Boolean(me?.isResting);
    const restUnlockLeft = me?.restUnlockLeft ?? 0;
    const isCrouching = Boolean(me?.isCrouching);
    const specialCd = me?.specialCd ?? 0;
    if (!e.repeat) {
      if (e.code === "KeyH") {
        if (!isResting) {
          this.clearMovement();
          ipcSocket.sendToggleRest();
          soundEngine.playRest(true);
        } else if (restUnlockLeft <= 0) {
          ipcSocket.sendToggleRest();
          soundEngine.playRest(false);
        }
        return;
      }
      if (e.code === "KeyN") {
        st.toggleNightVision();
        return;
      }
      if (e.code === "KeyT") {
        ipcSocket.rotateModel90();
        return;
      }
      if (e.code === "BracketLeft") {
        st.setDinoScaleMultiplier(st.dinoScaleMultiplier - 0.1);
        return;
      }
      if (e.code === "BracketRight") {
        st.setDinoScaleMultiplier(st.dinoScaleMultiplier + 0.1);
        return;
      }
    }
    if (isResting) {
      this.clearMovement();
      return;
    }
    // Di chuyển WASD / Mũi tên + Shift chạy nhanh (tránh xung đột phím Alt+D mở thanh URL trình duyệt)
    switch (e.code) {
      case "KeyW":
      case "ArrowUp":
        this.forward = true;
        break;
      case "KeyS":
      case "ArrowDown":
        this.backward = true;
        break;
      case "KeyA":
      case "ArrowLeft":
        this.left = true;
        break;
      case "KeyD":
      case "ArrowRight":
        this.right = true;
        break;
      case "ShiftLeft":
      case "ShiftRight":
        this.sprint = true;
        break;
      case "AltLeft":
      case "AltRight":
        e.preventDefault();
        break;
    }
    if (e.repeat) return;
    // Chiến đấu, tương tác, đánh hơi, gầm
    if (e.code === "Space" || e.code === "KeyF") {
      e.preventDefault();
      this.pendingOneShot = { anim: "bite", duration: 0.55 };
      ipcSocket.sendAttack("bite");
    } else if (e.code === "KeyE") {
      this.pendingOneShot = { anim: "tail", duration: 0.7 };
      ipcSocket.sendAttack("tail");
    } else if (
      e.code === "KeyV" &&
      specialCd <= 0 &&
      performance.now() >= this.localSpecialLockUntil
    ) {
      this.localSpecialLockUntil = performance.now() + 450;
      ipcSocket.markLocalSpecialAudio();
      localEngineMutable.pendingSpecialFromHud = true;
      soundEngine.playSpecial();
    } else if (e.code === "KeyG") {
      this.pendingOneShot = { anim: "bite", duration: 0.5 };
      ipcSocket.sendInteract();
    } else if (e.code === "KeyC") {
      ipcSocket.sendCrouch(!isCrouching);
    } else if (e.code === "KeyQ") {
      ipcSocket.triggerScent();
    } else if (e.code === "KeyR" || e.code === "Digit1") {
      this.pendingOneShot = { anim: "roar", duration: 0.9 };
      ipcSocket.sendRoar(1);
    } else if (e.code === "Digit2") {
      this.pendingOneShot = { anim: "roar", duration: 0.8 };
      ipcSocket.sendRoar(2);
    } else if (e.code === "Digit3") {
      this.pendingOneShot = { anim: "roar", duration: 0.9 };
      ipcSocket.sendRoar(3);
    } else if (e.code === "Digit4") {
      this.pendingOneShot = { anim: "roar", duration: 0.8 };
      ipcSocket.sendRoar(4);
    }
  };
  private readonly onKeyUp = (e: KeyboardEvent): void => {
    switch (e.code) {
      case "KeyW":
      case "ArrowUp":
        this.forward = false;
        break;
      case "KeyS":
      case "ArrowDown":
        this.backward = false;
        break;
      case "KeyA":
      case "ArrowLeft":
        this.left = false;
        break;
      case "KeyD":
      case "ArrowRight":
        this.right = false;
        break;
      case "ShiftLeft":
      case "ShiftRight":
        this.sprint = false;
        break;
      case "AltLeft":
      case "AltRight":
        e.preventDefault();
        break;
    }
  };
  private readonly onMouseDown = (e: MouseEvent): void => {
    if (this.isInputBlocked(null)) return;
    if (e.button === 2) {
      this.rightMouseHeld = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    } else if (e.button === 0 && !this.rightMouseHeld) {
      const me = this.getLocalPlayer();
      if (!me?.isResting) {
        this.pendingOneShot = { anim: "bite", duration: 0.55 };
        ipcSocket.sendAttack("bite");
      }
    }
  };
  private readonly onMouseMove = (e: MouseEvent): void => {
    if (!this.rightMouseHeld) return;
    this.mouseDeltaX += e.clientX - this.lastMouseX;
    this.mouseDeltaY += e.clientY - this.lastMouseY;
    this.lastMouseX = e.clientX;
    this.lastMouseY = e.clientY;
  };
  private readonly onMouseUp = (e: MouseEvent): void => {
    if (e.button === 2) {
      this.rightMouseHeld = false;
    }
  };
  private readonly onWheel = (e: WheelEvent): void => {
    if (this.isInputBlocked(null)) return;
    e.preventDefault();
    this.wheelDelta += Math.sign(e.deltaY);
  };
  private readonly onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };
  private readonly onBlur = (): void => {
    this.clearMovement();
    this.rightMouseHeld = false;
  };
  public detach(): void {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("blur", this.onBlur);
    this.canvas.removeEventListener("mousedown", this.onMouseDown);
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.canvas.removeEventListener("contextmenu", this.onContextMenu);
  }
}
```

### File: `web\src\engine\controller\playerMovement.ts` | Size: 11623 bytes | Ext: `.ts` | Mod: 2026-11-30 17:51:16
```typescript
import * as THREE from "three";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import {
  localEngineMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { AnimState } from "../../types";
import { calcDinoBodyMetrics } from "../entities/dinoMaterials";
import type { DinoRig } from "../entities/dinoRig";
import type { IWorldMathEngine } from "../wasmBridge";
import { computeActionHint } from "./interactionHints";
import type { PlayerInputController } from "./playerInput";
function parseAnim(name: string): AnimState {
  switch (name.toLowerCase()) {
    case "walk":
      return "walk";
    case "run":
      return "run";
    case "bite":
      return "bite";
    case "roar":
      return "roar";
    case "tail":
      return "tail";
    case "rest":
      return "rest";
    default:
      return "idle";
  }
}
export class PlayerMovementController {
  private readonly math: IWorldMathEngine;
  private readonly poseBuffer = new Float64Array(5); // [rx, ry, rz, pitch, roll]
  public readonly pos = new THREE.Vector3();
  public rot = 0;
  public stamina = 100;
  public growth = 0.45;
  public restBlend = 0;
  public crouchBlend = 0;
  public desiredAnim: AnimState = "idle";
  private oneShotLeft = 0;
  private animSpeed = 1;
  private lastRespawnSeq = 0;
  private moveSyncAccum = 0;
  private idleHeartbeatAccum = 0;
  private hintCheckAccum = 0;
  private scentUiAccum = 0;
  private lastSentX = 0;
  private lastSentZ = 0;
  private lastSentRot = 0;
  private lastSentAnim: AnimState = "idle";
  constructor(math: IWorldMathEngine) {
    this.math = math;
    this.resetSpawn();
  }
  public resetSpawn(): void {
    const y = this.math.get_entity_ground_height(0, 0);
    this.pos.set(0, y, 0);
    this.rot = 0;
    this.stamina = 100;
    this.growth = 0.45;
    this.restBlend = 0;
    this.crouchBlend = 0;
    this.desiredAnim = "idle";
    this.oneShotLeft = 0;
    this.lastRespawnSeq = 0;
    localTransformMutable.x = 0;
    localTransformMutable.y = y;
    localTransformMutable.z = 0;
    localTransformMutable.rot = 0;
  }
  public update(
    dt: number,
    nowMs: number,
    rig: DinoRig,
    input: PlayerInputController,
  ): void {
    const st = useGameStore.getState();
    // 1. Giảm thời gian đánh hơi [Q]
    if (localEngineMutable.scentRemaining > 0) {
      localEngineMutable.scentRemaining = Math.max(
        0,
        localEngineMutable.scentRemaining - dt,
      );
      this.scentUiAccum += dt;
      if (this.scentUiAccum >= 0.1 || localEngineMutable.scentRemaining === 0) {
        this.scentUiAccum = 0;
        const rounded = Math.round(localEngineMutable.scentRemaining * 10) / 10;
        if (st.scentRemaining !== rounded) {
          useGameStore.setState({ scentRemaining: rounded });
        }
      }
    }
    const spec = getDinoSpec(st.selectedModel);
    const me = st.myId ? playersMutable[st.myId] : undefined;
    if (me?.isDead) {
      input.clearMovement();
      rig.root.visible = false;
      return;
    }
    rig.root.visible = true;
    const isResting = Boolean(me?.isResting);
    const restUnlockLeft = me?.restUnlockLeft ?? 0;
    const isCrouching = Boolean(me?.isCrouching);
    const hasBoneBreak = (me?.boneBreak ?? 0) > 0;
    const specialCd = me?.specialCd ?? 0;
    this.growth = Math.max(0.3, me?.growth ?? 0.45);
    const body = calcDinoBodyMetrics(spec.client.targetSize, this.growth);
    const totalMult = body.visualScale * st.dinoScaleMultiplier;
    // 2. Xử lý kỹ năng đặc trưng [V]
    if (localEngineMutable.pendingSpecialFromHud) {
      localEngineMutable.pendingSpecialFromHud = false;
      if (!isResting && specialCd <= 0) {
        input.pendingOneShot = {
          anim: parseAnim(spec.special.anim),
          duration: 0.65,
        };
        ipcSocket.sendSpecial(true);
        if (spec.special.dashDist > 0) {
          const nx = this.pos.x + Math.sin(this.rot) * spec.special.dashDist;
          const nz = this.pos.z + Math.cos(this.rot) * spec.special.dashDist;
          this.math.resolve_entity_pos_3d(
            nx,
            nz,
            body.radius,
            body.stepHeight,
            this.poseBuffer,
          );
          this.pos.set(this.poseBuffer[0], this.poseBuffer[1], this.poseBuffer[2]);
        }
      }
    }
    // 3. Đồng bộ hồi sinh & húc văng từ Server Go
    if (me) {
      const dist = Math.hypot(me.x - this.pos.x, me.z - this.pos.z);
      const recentlyHit = nowMs - localEngineMutable.lastDamagedAtMs < 500;
      const srvRespawn = me.respawnSeq ?? 0;
      if (srvRespawn > this.lastRespawnSeq || dist > 26) {
        this.lastRespawnSeq = srvRespawn;
        const gy =
          typeof me.y === "number" && Number.isFinite(me.y)
            ? me.y
            : this.math.get_entity_ground_height(me.x, me.z);
        this.pos.set(me.x, gy, me.z);
      } else if (recentlyHit && dist > 4.2) {
        const t = Math.min(1, dt * 14);
        this.pos.x += (me.x - this.pos.x) * t;
        this.pos.z += (me.z - this.pos.z) * t;
      }
    }
    // 4. Stamina & Di chuyển
    const blocked = localEngineMutable.inputBlockedByUi;
    const movingFwd = !blocked && !isResting && input.forward && !input.backward;
    const movingBack = !blocked && !isResting && input.backward && !input.forward;
    const turnLeft = !blocked && !isResting && input.left && !input.right;
    const turnRight = !blocked && !isResting && input.right && !input.left;
    const isTurning = turnLeft || turnRight;
    const isMoving = movingFwd || movingBack;
    const isSprinting =
      !blocked &&
      !isResting &&
      !isCrouching &&
      !hasBoneBreak &&
      input.sprint &&
      (movingFwd || isTurning) &&
      this.stamina > 5;
    const nearWater = this.math.is_near_water(this.pos.x, this.pos.z);
    const regenRate = isResting ? 40 : nearWater ? 28 : 16;
    this.stamina = isSprinting
      ? Math.max(0, this.stamina - dt * 8.0)
      : Math.min(100, this.stamina + dt * regenRate);
    const roundedStamina = Math.round(this.stamina);
    if (st.stamina !== roundedStamina) {
      useGameStore.setState({ stamina: roundedStamina });
    }
    if (!isResting && !blocked) {
      const boneMult = hasBoneBreak ? 0.45 : 1.0;
      const turnSpd = spec.client.turnSpeed * 1.25 * (hasBoneBreak ? 0.7 : 1.0);
      const turnDir = movingBack ? -1 : 1;
      if (turnLeft) this.rot += turnSpd * dt * turnDir;
      if (turnRight) this.rot -= turnSpd * dt * turnDir;
      const fx = Math.sin(this.rot);
      const fz = Math.cos(this.rot);
      const agility = 1.15 - 0.14 * Math.min(1.25, this.growth);
      const crouchMult = isCrouching ? 0.55 : 1.0;
      if (movingFwd) {
        const spd =
          (isSprinting ? spec.client.sprintSpeed : spec.client.walkSpeed) *
          agility *
          crouchMult *
          boneMult;
        this.pos.x += fx * spd * dt;
        this.pos.z += fz * spd * dt;
      } else if (movingBack) {
        const spd = spec.client.backSpeed * crouchMult * boneMult;
        this.pos.x -= fx * spd * dt;
        this.pos.z -= fz * spd * dt;
      } else if (isTurning) {
        const spd =
          (isSprinting ? spec.client.sprintSpeed : spec.client.walkSpeed) *
          0.65 *
          crouchMult *
          boneMult;
        this.pos.x += fx * spd * dt;
        this.pos.z += fz * spd * dt;
      }
    }
    // 5. Giải va chạm 3D + lấy góc nghiêng bám dốc 4 điểm chân trong 1 lần gọi Rust WASM
    this.math.resolve_entity_pose_3d(
      this.pos.x,
      this.pos.z,
      this.rot,
      body.radius,
      body.stepHeight,
      body.halfLen,
      body.halfWidth,
      this.poseBuffer,
    );
    const rx = this.poseBuffer[0];
    const targetY = this.poseBuffer[1];
    const rz = this.poseBuffer[2];
    const targetPitch = this.poseBuffer[3];
    const targetRoll = this.poseBuffer[4];
    const ry =
      Math.abs(targetY - this.pos.y) > 4.0
        ? targetY
        : this.pos.y + (targetY - this.pos.y) * Math.min(1, dt * 16);
    this.pos.set(rx, ry, rz);
    localTransformMutable.x = rx;
    localTransformMutable.y = ry;
    localTransformMutable.z = rz;
    localTransformMutable.rot = this.rot;
    // 6. Tư thế nghỉ/rón rén & Animation
    this.restBlend += ((isResting ? 1 : 0) - this.restBlend) * Math.min(1, dt * 7);
    this.crouchBlend +=
      ((!isResting && isCrouching ? 1 : 0) - this.crouchBlend) * Math.min(1, dt * 9);
    if (input.pendingOneShot) {
      const shot = input.pendingOneShot;
      input.pendingOneShot = null;
      if (!isResting) {
        this.desiredAnim = shot.anim;
        this.oneShotLeft = shot.duration;
        this.animSpeed = 1;
      }
    }
    if (isResting) {
      this.oneShotLeft = 0;
      this.desiredAnim = "rest";
      this.animSpeed = 0.4;
    } else if (this.oneShotLeft > 0) {
      this.oneShotLeft = Math.max(0, this.oneShotLeft - dt);
    } else {
      this.desiredAnim =
        isMoving || isTurning ? (isSprinting ? "run" : "walk") : "idle";
      this.animSpeed =
        this.desiredAnim === "walk" || this.desiredAnim === "run"
          ? hasBoneBreak
            ? 0.52
            : isCrouching
              ? 0.65
              : movingBack
                ? 0.8
                : isSprinting
                  ? 1.25
                  : 1.0
          : 1.0;
    }
    rig.root.position.set(rx, ry, rz);
    rig.root.rotation.y = this.rot;
    const extraYaw = localEngineMutable.modelYawOffsets[spec.id.toLowerCase()] || 0;
    rig.setAnimation(this.desiredAnim, this.animSpeed);
    rig.updateVisual(
      dt,
      totalMult,
      this.restBlend,
      this.crouchBlend,
      extraYaw,
      targetPitch,
      targetRoll,
    );
    // 7. Gợi ý hành động (4Hz) + tự xóa Waypoint
    this.hintCheckAccum += dt;
    if (this.hintCheckAccum >= 0.25) {
      this.hintCheckAccum = 0;
      const nextHint = computeActionHint(
        rx,
        rz,
        spec.diet,
        nearWater,
        me?.thirst ?? 90,
        isResting,
        restUnlockLeft,
      );
      if (st.actionHint !== nextHint) {
        useGameStore.setState({ actionHint: nextHint });
      }
    }
    if (st.mapWaypoint) {
      const dx = rx - st.mapWaypoint.x;
      const dz = rz - st.mapWaypoint.z;
      if (dx * dx + dz * dz < 36) st.setMapWaypoint(null);
    }
    // 8. Đồng bộ Go Server ở 20Hz / heartbeat 4Hz
    this.moveSyncAccum += dt;
    this.idleHeartbeatAccum += dt;
    if (!isResting && this.moveSyncAccum >= 0.05) {
      const changed =
        Math.abs(rx - this.lastSentX) > 0.015 ||
        Math.abs(rz - this.lastSentZ) > 0.015 ||
        Math.abs(this.rot - this.lastSentRot) > 0.005 ||
        this.desiredAnim !== this.lastSentAnim;
      if (changed || this.idleHeartbeatAccum >= 0.25) {
        this.moveSyncAccum = 0;
        this.idleHeartbeatAccum = 0;
        this.lastSentX = rx;
        this.lastSentZ = rz;
        this.lastSentRot = this.rot;
        this.lastSentAnim = this.desiredAnim;
        ipcSocket.sendMove(rx, ry, rz, this.rot, this.desiredAnim);
      }
    }
  }
}
```

### File: `web\src\engine\entities\dinoAnimMatcher.ts` | Size: 3933 bytes | Ext: `.ts` | Mod: 2026-11-30 17:50:29
```typescript
import * as THREE from "three";
import type { AnimState } from "../../types";
export interface MatchedClip {
  clip: THREE.AnimationClip;
  speedMult: number;
}
export const ALL_DINO_STATES: AnimState[] = [
  "idle",
  "walk",
  "run",
  "bite",
  "roar",
  "tail",
  "rest",
];
const EXCLUDED_ANIM_KEYWORDS = [
  "human",
  "death",
  "die",
  "dead",
  "fall",
  "wounded",
  "hit",
  "stun",
  "shake",
  "sneeze",
  "climb",
];
const COMBAT_OR_ROAR_KEYWORDS = [
  "bite",
  "chomp",
  "attack",
  "roar",
  "bellow",
  "scream",
  "screech",
  "alert",
  "tail",
  "whip",
  "swipe",
  "horn",
  "headbutt",
  "butt",
  "strike",
  "stomp",
  "ultimatum",
];
const EXACT_CLIPS: Record<AnimState, string[]> = {
  idle: ["idle", "idle investigate", "idle2", "look forward"],
  walk: ["walk", "walk loop", "slowwalk", "walk slow loop"],
  run: ["run", "sprint loop", "run head loop"],
  bite: ["bite", "attack", "chase bite", "sideswipe"],
  roar: ["roar", "bellow", "alert_start", "attack2"],
  tail: ["attack_tail", "tailwhip", "bite 90 left", "sideswipe", "attack2"],
  rest: ["sleep", "rest", "idle", "idle investigate", "idle2"],
};
const KEYWORD_CLIPS: Record<AnimState, string[]> = {
  idle: ["idle", "stand", "wait", "breathe", "look forward", "rest"],
  walk: ["walk", "trot", "step", "move", "locomotion", "run", "sprint"],
  run: ["sprint", "run", "gallop", "chase", "walk"],
  bite: ["bite", "chomp", "horn", "headbutt", "strike", "attack", "eat"],
  roar: ["roar", "bellow", "screech", "call", "scream", "alert", "nosedirt"],
  tail: ["tail", "whip", "swipe", "stomp", "attack2", "attack"],
  rest: ["sleep", "rest", "sit", "lie", "crouch", "idle", "stand"],
};
export function isOneShotAnim(state: AnimState): boolean {
  return state === "bite" || state === "roar" || state === "tail";
}
function isExcludedName(name: string): boolean {
  return EXCLUDED_ANIM_KEYWORDS.some((bad) => name.includes(bad));
}
function isTailClip(name: string): boolean {
  return name.includes("tail") || name.includes("whip");
}
function isCombatOrRoarClip(name: string): boolean {
  return COMBAT_OR_ROAR_KEYWORDS.some((kw) => name.includes(kw));
}
function isTransitionClip(name: string): boolean {
  return (
    name.includes("stop") ||
    name.includes("start") ||
    name.includes(" out") ||
    name.includes("to ") ||
    name.includes("back")
  );
}
export function matchDinoClip(
  state: AnimState,
  clips: THREE.AnimationClip[],
): MatchedClip | null {
  if (clips.length === 0) return null;
  const named = clips
    .map((clip) => ({ name: clip.name.toLowerCase(), clip }))
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const exact of EXACT_CLIPS[state]) {
    const found = named.find((c) => c.name === exact);
    if (found) return { clip: found.clip, speedMult: 1.0 };
  }
  for (const kw of KEYWORD_CLIPS[state]) {
    const found = named.find((c) => {
      if (!c.name.includes(kw) || isExcludedName(c.name)) return false;
      if (state !== "tail" && isTailClip(c.name)) return false;
      if (
        (state === "walk" || state === "run" || state === "idle" || state === "rest") &&
        (isCombatOrRoarClip(c.name) || isTransitionClip(c.name))
      ) {
        return false;
      }
      return true;
    });
    if (found) {
      const speedMult =
        state === "walk" && (found.name.includes("run") || found.name.includes("sprint"))
          ? 0.62
          : 1.0;
      return { clip: found.clip, speedMult };
    }
  }
  const safe = named.find((c) => {
    if (isExcludedName(c.name)) return false;
    if (state !== "tail" && isTailClip(c.name)) return false;
    if (!isOneShotAnim(state) && isCombatOrRoarClip(c.name)) return false;
    return true;
  });
  return { clip: safe ? safe.clip : clips[0], speedMult: 1.0 };
}
```

### File: `web\src\engine\entities\dinoEntities.ts` | Size: 9320 bytes | Ext: `.ts` | Mod: 2026-11-30 17:51:31
```typescript
import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getDinoSpec } from "../../config/species";
import { localEngineMutable, playersMutable } from "../../store/mutableCache";
import type { AnimState, GraphicsQuality } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
import { calcDinoBodyMetrics, DinoAssetCache } from "./dinoMaterials";
import { DinoRig } from "./dinoRig";
interface RemoteEntry {
  rig: DinoRig;
  speciesId: string;
  wasCulled: boolean;
  x: number;
  y: number;
  z: number;
  rot: number;
  restBlend: number;
  crouchBlend: number;
  animAccum: number;
  lastHp: number;
  combatShowUntil: number;
}
function parseAnimState(raw?: string): AnimState {
  switch ((raw || "").toLowerCase()) {
    case "walk":
      return "walk";
    case "run":
      return "run";
    case "bite":
      return "bite";
    case "roar":
      return "roar";
    case "tail":
      return "tail";
    case "rest":
      return "rest";
    default:
      return "idle";
  }
}
function lerpAngle(a: number, b: number, t: number): number {
  let diff = (b - a) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}
export class DinoEntityManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly cache: DinoAssetCache;
  private localRig: DinoRig | null = null;
  private localSpecies = "";
  private readonly remotes = new Map<string, RemoteEntry>();
  private readonly frustum = new THREE.Frustum();
  private readonly projScreenMat = new THREE.Matrix4();
  private readonly testSphere = new THREE.Sphere(new THREE.Vector3(), 6);
  private readonly tiltBuffer = new Float32Array(2);
  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
  ) {
    this.scene = scene;
    this.math = math;
    this.cache = new DinoAssetCache(loader);
  }
  public ensureLocalRig(
    isJoined: boolean,
    modelId: string,
    quality: GraphicsQuality,
  ): DinoRig | null {
    if (!isJoined) {
      if (this.localRig) {
        this.localRig.dispose(this.scene);
        this.localRig = null;
        this.localSpecies = "";
      }
      return null;
    }
    const clean = modelId.toLowerCase();
    if (!this.localRig || this.localSpecies !== clean) {
      this.localRig?.dispose(this.scene);
      this.localRig = new DinoRig(clean, this.cache, quality);
      this.localSpecies = clean;
      this.scene.add(this.localRig.root);
    } else {
      this.localRig.setQuality(quality);
    }
    this.localRig.setDistanceLod(false);
    return this.localRig;
  }
  public syncRemotes(
    dt: number,
    myId: string | null,
    myPackId: string,
    playerPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    dinoScaleMultiplier: number,
  ): void {
    const now = performance.now();
    for (const [id, entry] of this.remotes) {
      const p = playersMutable[id];
      const nextSpecies = (p?.model || "trex").toLowerCase();
      if (!p || id === myId || entry.speciesId !== nextSpecies) {
        entry.rig.dispose(this.scene);
        this.remotes.delete(id);
      }
    }
    const baseCull = quality === "low" ? 95 : quality === "medium" ? 125 : 155;
    const spawnDistSq = (baseCull + 25) * (baseCull + 25);
    for (const id in playersMutable) {
      if (id === myId || this.remotes.has(id)) continue;
      const p = playersMutable[id];
      if (!p) continue;
      const dx = p.x - playerPos.x;
      const dz = p.z - playerPos.z;
      const isPackmate = Boolean(!p.isAi && myPackId && p.packId === myPackId);
      if (!isPackmate && dx * dx + dz * dz > spawnDistSq) continue;
      const speciesId = (p.model || "trex").toLowerCase();
      const rig = new DinoRig(speciesId, this.cache, quality);
      const groundY = this.math.get_entity_ground_height(p.x, p.z);
      const startY =
        typeof p.y === "number" && Number.isFinite(p.y)
          ? Math.max(groundY, p.y)
          : groundY;
      rig.root.position.set(p.x, startY, p.z);
      rig.root.rotation.y = p.rot;
      this.scene.add(rig.root);
      this.remotes.set(id, {
        rig,
        speciesId,
        wasCulled: false,
        x: p.x,
        y: startY,
        z: p.z,
        rot: p.rot,
        restBlend: 0,
        crouchBlend: 0,
        animAccum: 0,
        lastHp: p.hp ?? p.maxHp ?? 100,
        combatShowUntil: 0,
      });
    }
    camera.updateMatrixWorld();
    this.projScreenMat.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    this.frustum.setFromProjectionMatrix(this.projScreenMat);
    const posLerp = Math.min(1, dt * 12);
    const yLerp = Math.min(1, dt * 14);
    const rotLerp = Math.min(1, dt * 10);
    for (const [id, entry] of this.remotes) {
      const p = playersMutable[id];
      if (!p) continue;
      const curHp = p.hp ?? entry.lastHp;
      const maxHp = Math.max(1, p.maxHp ?? 100);
      if (curHp < entry.lastHp) entry.combatShowUntil = now + 6000;
      entry.lastHp = curHp;
      if (p.aiState === "ATTACK" || p.anim === "bite" || p.anim === "tail") {
        entry.combatShowUntil = Math.max(entry.combatShowUntil, now + 6000);
      }
      const dx = p.x - playerPos.x;
      const dz = p.z - playerPos.z;
      const distSq = dx * dx + dz * dz;
      const isPackmate = Boolean(!p.isAi && myPackId && p.packId === myPackId);
      const cullDist = isPackmate ? 220 : baseCull;
      if (distSq > cullDist * cullDist || p.isDead) {
        entry.rig.root.visible = false;
        entry.wasCulled = true;
        continue;
      }
      if (entry.wasCulled) {
        entry.wasCulled = false;
        entry.x = p.x;
        entry.z = p.z;
        entry.rot = p.rot;
        const gy = this.math.get_entity_ground_height(entry.x, entry.z);
        entry.y =
          typeof p.y === "number" && Number.isFinite(p.y)
            ? Math.max(gy, p.y)
            : gy;
      } else {
        entry.x += (p.x - entry.x) * posLerp;
        entry.z += (p.z - entry.z) * posLerp;
        entry.rot = lerpAngle(entry.rot, p.rot, rotLerp);
        const gy = this.math.get_entity_ground_height(entry.x, entry.z);
        const targetY =
          typeof p.y === "number" && Number.isFinite(p.y)
            ? Math.max(gy, p.y)
            : gy;
        entry.y =
          Math.abs(targetY - entry.y) > 5.0
            ? targetY
            : entry.y + (targetY - entry.y) * yLerp;
      }
      entry.rig.root.position.set(entry.x, entry.y, entry.z);
      entry.rig.root.rotation.y = entry.rot;
      this.testSphere.center.set(entry.x, entry.y + 2.5, entry.z);
      this.testSphere.radius = 7.5;
      if (!this.frustum.intersectsSphere(this.testSphere)) {
        entry.rig.root.visible = false;
        continue;
      }
      entry.rig.root.visible = true;
      entry.rig.setQuality(quality);
      entry.rig.setDistanceLod(distSq > 45 * 45);
      const growth = p.growth && p.growth > 0 ? p.growth : 0.9;
      const spec = getDinoSpec(entry.speciesId);
      const body = calcDinoBodyMetrics(spec.client.targetSize, growth);
      const visualMult = body.visualScale * dinoScaleMultiplier;
      entry.restBlend += ((p.isResting ? 1 : 0) - entry.restBlend) * Math.min(1, dt * 7);
      entry.crouchBlend +=
        ((!p.isResting && p.isCrouching ? 1 : 0) - entry.crouchBlend) * Math.min(1, dt * 9);
      let pitch = 0;
      let roll = 0;
      if (distSq <= 55 * 55) {
        this.math.sample_surface_tilt(
          entry.x,
          entry.z,
          entry.rot,
          body.halfLen,
          body.halfWidth,
          body.stepHeight,
          this.tiltBuffer,
        );
        pitch = this.tiltBuffer[0];
        roll = this.tiltBuffer[1];
      }
      const extraYaw = localEngineMutable.modelYawOffsets[entry.speciesId] || 0;
      const anim: AnimState = p.isResting ? "rest" : parseAnimState(p.anim);
      entry.rig.setAnimation(anim, p.isResting ? 0.4 : 1.0);
      let animDt = dt;
      if (distSq > 45 * 45) {
        const stepInterval = distSq > 95 * 95 ? 0.1 : 0.066;
        entry.animAccum += dt;
        if (entry.animAccum < stepInterval) {
          animDt = 0;
        } else {
          animDt = entry.animAccum;
          entry.animAccum = 0;
        }
      } else {
        entry.animAccum = 0;
      }
      entry.rig.updateVisual(
        animDt,
        visualMult,
        entry.restBlend,
        entry.crouchBlend,
        extraYaw,
        pitch,
        roll,
      );
      const showHp = now < entry.combatShowUntil && curHp > 0;
      entry.rig.updateHealthBar(showHp, curHp / maxHp, visualMult, camera);
    }
  }
  public dispose(): void {
    this.localRig?.dispose(this.scene);
    this.localRig = null;
    for (const entry of this.remotes.values()) {
      entry.rig.dispose(this.scene);
    }
    this.remotes.clear();
    this.cache.dispose();
  }
}
```

### File: `web\src\engine\entities\dinoMaterials.ts` | Size: 3664 bytes | Ext: `.ts` | Mod: 2026-11-30 18:38:46
```typescript
import * as THREE from "three";
import type { GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getDinoSpec } from "../../config/species";
import { bindShadowMaterial } from "../world/shadowCascades";
export interface DinoBodyMetrics {
  visualScale: number;
  radius: number;
  stepHeight: number;
  halfLen: number;
  halfWidth: number;
}
/** Tính kích thước cơ thể & độ cao bước lên đá khớp 100% với Go Server (domain.CalcEntityBody). */
export function calcDinoBodyMetrics(
  targetSize: number,
  growth: number,
): DinoBodyMetrics {
  const g = Math.max(0.3, Math.min(1.35, growth));
  const visualScale = 0.17 + 1.15 * g;
  const sizeFactor = Math.max(
    0.72,
    Math.min(1.25, (targetSize > 0 ? targetSize : 4.2) / 4.2),
  );
  return {
    visualScale,
    radius: 0.85 * visualScale * sizeFactor,
    stepHeight: 1.15 * visualScale * sizeFactor,
    halfLen: 1.35 * visualScale * sizeFactor,
    halfWidth: 0.65 * visualScale * sizeFactor,
  };
}
function toFarLambert(mat: THREE.Material): THREE.Material {
  if (!(mat instanceof THREE.MeshStandardMaterial)) return mat;
  const lambert = new THREE.MeshLambertMaterial({
    color: mat.color.clone(),
    map: mat.map,
    alphaTest: mat.alphaTest,
    transparent: mat.transparent,
    opacity: mat.opacity,
    side: mat.side,
    vertexColors: mat.vertexColors,
  });
  bindShadowMaterial(lambert);
  return lambert;
}
export function buildFarMaterial(
  origMat: THREE.Material | THREE.Material[],
): THREE.Material | THREE.Material[] {
  return Array.isArray(origMat)
    ? origMat.map(toFarLambert)
    : toFarLambert(origMat);
}
export function disposeFarMaterial(
  farMat: THREE.Material | THREE.Material[] | null,
  origMat: THREE.Material | THREE.Material[],
): void {
  if (!farMat) return;
  const farList = Array.isArray(farMat) ? farMat : [farMat];
  const origList = Array.isArray(origMat) ? origMat : [origMat];
  for (let i = 0; i < farList.length; i++) {
    if (farList[i] !== origList[i]) {
      farList[i].dispose();
    }
  }
}
export class DinoAssetCache {
  private readonly loader: GLTFLoader;
  private readonly cache = new Map<string, Promise<GLTF>>();
  public readonly shadowGeom: THREE.CircleGeometry;
  public readonly shadowMat: THREE.MeshBasicMaterial;
  public readonly hpBgGeom: THREE.PlaneGeometry;
  public readonly hpBgMat: THREE.MeshBasicMaterial;
  public readonly hpFillGeom: THREE.PlaneGeometry;
  constructor(loader: GLTFLoader) {
    this.loader = loader;
    this.shadowGeom = new THREE.CircleGeometry(1.35, 20);
    this.shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    this.hpBgGeom = new THREE.PlaneGeometry(2.6, 0.28);
    this.hpBgMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.hpFillGeom = new THREE.PlaneGeometry(2.48, 0.18);
  }
  public loadSpecies(speciesId: string): Promise<GLTF> {
    const key = speciesId.toLowerCase();
    let promise = this.cache.get(key);
    if (!promise) {
      const spec = getDinoSpec(key);
      promise = this.loader.loadAsync(`/models/dino/${spec.fileName}`);
      this.cache.set(key, promise);
    }
    return promise;
  }
  public dispose(): void {
    this.shadowGeom.dispose();
    this.shadowMat.dispose();
    this.hpBgGeom.dispose();
    this.hpBgMat.dispose();
    this.hpFillGeom.dispose();
  }
}
```

### File: `web\src\engine\entities\dinoRig.ts` | Size: 8777 bytes | Ext: `.ts` | Mod: 2026-11-30 18:38:56
```typescript
import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { getDinoSpec } from "../../config/species";
import type { AnimState, GraphicsQuality } from "../../types";
import { bindShadowMaterial } from "../world/shadowCascades";
import {
  ALL_DINO_STATES,
  isOneShotAnim,
  matchDinoClip,
} from "./dinoAnimMatcher";
import {
  buildFarMaterial,
  DinoAssetCache,
  disposeFarMaterial,
} from "./dinoMaterials";
export { DinoAssetCache } from "./dinoMaterials";
export class DinoRig {
  public readonly speciesId: string;
  public readonly root = new THREE.Group();
  private readonly slopePivot = new THREE.Group();
  private readonly holder = new THREE.Group();
  private readonly shadow: THREE.Mesh;
  private readonly hpGroup = new THREE.Group();
  private readonly hpFillMesh: THREE.Mesh;
  private readonly hpFillMat: THREE.MeshBasicMaterial;
  private readonly nametagHeight: number;
  private readonly targetSize: number;
  private readonly explicitYaw: number;
  private baseScale = 1;
  private baseOffsetY = 0;
  private smoothPitch = 0;
  private smoothRoll = 0;
  private disposed = false;
  private quality: GraphicsQuality;
  private isFarLod = false;
  private readonly boundMeshes: Array<{
    mesh: THREE.Mesh;
    origMat: THREE.Material | THREE.Material[];
    farMat: THREE.Material | THREE.Material[] | null;
  }> = [];
  private mixer: THREE.AnimationMixer | null = null;
  private actions = new Map<
    AnimState,
    { action: THREE.AnimationAction; speedMult: number }
  >();
  private activeAnim: AnimState | null = null;
  private desiredAnim: AnimState = "idle";
  private desiredSpeed = 1;
  constructor(
    speciesId: string,
    cache: DinoAssetCache,
    initialQuality: GraphicsQuality = "low",
  ) {
    this.quality = initialQuality;
    const spec = getDinoSpec(speciesId);
    this.speciesId = spec.id.toLowerCase();
    this.targetSize = spec.client.targetSize;
    this.explicitYaw = spec.client.rotationOffset;
    this.nametagHeight = spec.client.nametagHeight || 3.2;
    this.shadow = new THREE.Mesh(cache.shadowGeom, cache.shadowMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.06;
    const hpBg = new THREE.Mesh(cache.hpBgGeom, cache.hpBgMat);
    hpBg.renderOrder = 20;
    this.hpFillMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.hpFillMesh = new THREE.Mesh(cache.hpFillGeom, this.hpFillMat);
    this.hpFillMesh.position.z = 0.01;
    this.hpFillMesh.renderOrder = 21;
    this.hpGroup.add(hpBg, this.hpFillMesh);
    this.hpGroup.visible = false;
    this.holder.visible = false;
    this.slopePivot.add(this.holder, this.shadow);
    this.root.add(this.slopePivot, this.hpGroup);
    void cache
      .loadSpecies(this.speciesId)
      .then((gltf) => {
        if (!this.disposed) this.attachModel(gltf);
      })
      .catch((err) => {
        console.warn(`[DinoRig] Lỗi tải model ${this.speciesId}:`, err);
      });
  }
  private attachModel(gltf: GLTF): void {
    const cloned = cloneSkinned(gltf.scene);
    this.boundMeshes.length = 0;
    cloned.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        bindShadowMaterial(obj.material);
        obj.frustumCulled = false;
        this.boundMeshes.push({ mesh: obj, origMat: obj.material, farMat: null });
      }
    });
    this.applyMeshAppearance();
    cloned.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    if (Number.isFinite(maxDim) && maxDim > 0.05) {
      this.baseScale = Math.max(0.005, Math.min(50, this.targetSize / maxDim));
      this.baseOffsetY = Number.isFinite(box.min.y)
        ? -box.min.y * this.baseScale
        : 0;
    }
    this.holder.add(cloned);
    this.holder.visible = true;
    if (gltf.animations.length > 0) {
      this.mixer = new THREE.AnimationMixer(cloned);
      for (const st of ALL_DINO_STATES) {
        const matched = matchDinoClip(st, gltf.animations);
        if (!matched) continue;
        const action = this.mixer.clipAction(matched.clip);
        this.actions.set(st, { action, speedMult: matched.speedMult });
      }
      this.applyAnimation(this.desiredAnim, this.desiredSpeed, true);
    }
  }
  public setQuality(quality: GraphicsQuality): void {
    if (this.quality === quality) return;
    this.quality = quality;
    this.applyMeshAppearance();
  }
  public setDistanceLod(isFar: boolean): void {
    if (this.isFarLod === isFar) return;
    this.isFarLod = isFar;
    this.applyMeshAppearance();
  }
  private applyMeshAppearance(): void {
    const castShadows = !this.isFarLod;
    const receiveShadows = !this.isFarLod && this.quality !== "low";
    for (const entry of this.boundMeshes) {
      entry.mesh.castShadow = castShadows;
      entry.mesh.receiveShadow = receiveShadows;
      if (this.isFarLod) {
        if (!entry.farMat) entry.farMat = buildFarMaterial(entry.origMat);
        entry.mesh.material = entry.farMat;
      } else {
        entry.mesh.material = entry.origMat;
      }
    }
  }
  public setAnimation(state: AnimState, speed = 1): void {
    this.desiredAnim = state;
    this.desiredSpeed = speed;
    this.applyAnimation(state, speed, false);
  }
  private applyAnimation(state: AnimState, speed: number, force: boolean): void {
    if (!this.mixer) return;
    const entry = this.actions.get(state);
    if (!entry) return;
    const nextAction = entry.action;
    const finalSpeed = speed * entry.speedMult;
    if (force || this.activeAnim !== state) {
      const prev = this.activeAnim ? this.actions.get(this.activeAnim)?.action ?? null : null;
      this.activeAnim = state;
      if (isOneShotAnim(state)) {
        nextAction.setLoop(THREE.LoopOnce, 1);
        nextAction.clampWhenFinished = true;
      } else {
        nextAction.setLoop(THREE.LoopRepeat, Infinity);
        nextAction.clampWhenFinished = false;
      }
      if (prev === nextAction && !isOneShotAnim(state) && !force) {
        nextAction.timeScale = finalSpeed;
        if (!nextAction.isRunning()) nextAction.play();
        return;
      }
      nextAction.reset();
      nextAction.timeScale = finalSpeed;
      nextAction.play();
      if (prev && prev !== nextAction) {
        prev.crossFadeTo(nextAction, 0.14, false);
      }
    } else if (Math.abs(nextAction.timeScale - finalSpeed) > 0.01) {
      nextAction.timeScale = finalSpeed;
    }
  }
  public updateHealthBar(
    visible: boolean,
    hpRatio: number,
    visualMult: number,
    camera: THREE.Camera,
  ): void {
    this.hpGroup.visible = visible;
    if (!visible) return;
    const r = Math.max(0, Math.min(1, hpRatio));
    this.hpGroup.position.set(0, this.nametagHeight * visualMult + 0.85, 0);
    this.hpGroup.quaternion.copy(camera.quaternion);
    this.hpGroup.rotateY(-this.root.rotation.y);
    this.hpFillMesh.scale.x = Math.max(0.001, r);
    this.hpFillMesh.position.x = -(1 - r) * 1.24;
    this.hpFillMat.color.setHex(r > 0.5 ? 0x22c55e : r > 0.25 ? 0xfacc15 : 0xef4444);
  }
  public updateVisual(
    dt: number,
    visualMult: number,
    restBlend: number,
    crouchBlend: number,
    userExtraYaw: number,
    targetPitch = 0,
    targetRoll = 0,
  ): void {
    const tiltLerp = dt > 0 ? Math.min(1, dt * 10) : 0.25;
    this.smoothPitch += (targetPitch - this.smoothPitch) * tiltLerp;
    this.smoothRoll += (targetRoll - this.smoothRoll) * tiltLerp;
    this.slopePivot.rotation.x =
      this.smoothPitch + crouchBlend * 0.09 + restBlend * 0.05;
    this.slopePivot.rotation.z = this.smoothRoll;
    const scaleYMult = 1 - restBlend * 0.24 - crouchBlend * 0.12;
    const dropY = (restBlend * 0.36 + crouchBlend * 0.16) * visualMult;
    const s = this.baseScale * visualMult;
    this.holder.scale.set(s, s * scaleYMult, s);
    this.holder.position.y = this.baseOffsetY * visualMult * scaleYMult - dropY;
    this.holder.rotation.y = this.explicitYaw + userExtraYaw;
    const sh = visualMult * (1 + restBlend * 0.18);
    this.shadow.scale.set(sh, sh, 1);
    if (dt > 0 && this.mixer && this.root.visible) {
      this.mixer.update(dt);
    }
  }
  public dispose(parent: THREE.Object3D): void {
    this.disposed = true;
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.actions.clear();
    for (const entry of this.boundMeshes) {
      disposeFarMaterial(entry.farMat, entry.origMat);
      entry.farMat = null;
    }
    this.boundMeshes.length = 0;
    this.hpFillMat.dispose();
    parent.remove(this.root);
  }
}
```

### File: `web\src\engine\entities\worldItems.ts` | Size: 13870 bytes | Ext: `.ts` | Mod: 2026-11-30 18:39:07
```typescript
import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import envManifest from "../../../../shared/env_manifest.json";
import {
  bloodTrailsMutable,
  foodsMutable,
  localEngineMutable,
} from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  disposeUnusedStandardMaps,
  simplifyGeometryCached,
} from "../world/meshSimplify";
import { bindShadowMaterial } from "../world/shadowCascades";
const MAX_BUSHES = 64;
const MAX_MEATS = 64;
const MAX_BLOOD = 64;
const BERRY_OFFSETS = [
  new THREE.Vector3(0.32, 0.72, 0.18),
  new THREE.Vector3(-0.28, 0.68, 0.25),
  new THREE.Vector3(0.08, 0.85, -0.24),
  new THREE.Vector3(-0.18, 0.62, -0.32),
];
function commitInstancedMatrices(inst: THREE.InstancedMesh, count: number): void {
  inst.count = count;
  if (count > 0) {
    inst.instanceMatrix.clearUpdateRanges();
    inst.instanceMatrix.addUpdateRange(0, count * 16);
    inst.instanceMatrix.needsUpdate = true;
  }
}
export class WorldItemsManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly bushInsts: THREE.InstancedMesh[] = [];
  private readonly bushFallbackInst: THREE.InstancedMesh;
  private readonly berryInst: THREE.InstancedMesh;
  private readonly meatInst: THREE.InstancedMesh;
  private readonly boneInst: THREE.InstancedMesh;
  private readonly bloodInst: THREE.InstancedMesh;
  private readonly foodGroundY = new Map<string, number>();
  private readonly bloodGroundY = new Map<string, number>();
  private readonly dummy = new THREE.Object3D();
  private wpLastX = Number.NaN;
  private wpLastZ = Number.NaN;
  private wpGroundY = 0;
  private readonly wpRoot = new THREE.Group();
  private readonly wpRing: THREE.Mesh;
  private readonly wpPillarGeom = new THREE.CylinderGeometry(0.65, 0.65, 84, 12);
  private readonly wpPillarMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  private readonly wpRingGeom = new THREE.RingGeometry(2.1, 2.9, 28);
  private readonly wpRingMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  private disposed = false;
  private lastFoodsVer = -1;
  private lastBloodVer = -1;
  private lastCullX = 99999;
  private lastCullZ = 99999;
  private lastHasFern = false;
  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
  ) {
    this.scene = scene;
    this.math = math;
    const bushFallbackGeom = new THREE.DodecahedronGeometry(0.95, 0);
    bushFallbackGeom.translate(0, 0.45, 0);
    const bushFallbackMat = new THREE.MeshLambertMaterial({ color: 0x2f6b36 });
    this.bushFallbackInst = new THREE.InstancedMesh(
      bushFallbackGeom,
      bushFallbackMat,
      MAX_BUSHES,
    );
    this.bushFallbackInst.count = 0;
    this.bushFallbackInst.frustumCulled = false;
    this.bushFallbackInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const berryGeom = new THREE.SphereGeometry(0.18, 7, 6);
    const berryMat = new THREE.MeshLambertMaterial({
      color: 0xeb3847,
      emissive: 0x470a0d,
    });
    this.berryInst = new THREE.InstancedMesh(
      berryGeom,
      berryMat,
      MAX_BUSHES * BERRY_OFFSETS.length,
    );
    this.berryInst.count = 0;
    this.berryInst.frustumCulled = false;
    this.berryInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const meatGeom = new THREE.SphereGeometry(0.78, 10, 8);
    const meatMat = new THREE.MeshLambertMaterial({ color: 0xad1a1c });
    this.meatInst = new THREE.InstancedMesh(meatGeom, meatMat, MAX_MEATS * 2);
    this.meatInst.count = 0;
    this.meatInst.frustumCulled = false;
    this.meatInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const boneGeom = new THREE.CylinderGeometry(0.14, 0.14, 1.85, 8);
    const boneMat = new THREE.MeshLambertMaterial({ color: 0xebe3cf });
    this.boneInst = new THREE.InstancedMesh(boneGeom, boneMat, MAX_MEATS);
    this.boneInst.count = 0;
    this.boneInst.frustumCulled = false;
    this.boneInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    bindShadowMaterial([bushFallbackMat, berryMat, meatMat, boneMat]);
    const bloodGeom = new THREE.CircleGeometry(0.72, 12);
    bloodGeom.rotateX(-Math.PI / 2);
    const bloodMat = new THREE.MeshBasicMaterial({
      color: 0x991414,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    this.bloodInst = new THREE.InstancedMesh(bloodGeom, bloodMat, MAX_BLOOD);
    this.bloodInst.count = 0;
    this.bloodInst.frustumCulled = false;
    this.bloodInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(
      this.bushFallbackInst,
      this.berryInst,
      this.meatInst,
      this.boneInst,
      this.bloodInst,
    );
    const pillar = new THREE.Mesh(this.wpPillarGeom, this.wpPillarMat);
    pillar.position.y = 42;
    this.wpRing = new THREE.Mesh(this.wpRingGeom, this.wpRingMat);
    this.wpRing.rotation.x = -Math.PI / 2;
    this.wpRing.position.y = 0.45;
    this.wpRoot.add(pillar, this.wpRing);
    this.wpRoot.visible = false;
    this.scene.add(this.wpRoot);
    void this.loadFernModel(loader);
  }
  private async loadFernModel(loader: GLTFLoader): Promise<void> {
    try {
      const gltf = await loader.loadAsync(`/${envManifest.fern}`);
      if (this.disposed) return;
      gltf.scene.updateMatrixWorld(true);
      const meshes: THREE.Mesh[] = [];
      gltf.scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.geometry) {
          meshes.push(obj);
        }
      });
      for (let i = 0; i < meshes.length; i++) {
        const obj = meshes[i];
        const srcMat = Array.isArray(obj.material)
          ? obj.material[0]
          : obj.material;
        const std = srcMat as THREE.MeshStandardMaterial;
        const baseGeom = obj.geometry.clone();
        baseGeom.applyMatrix4(obj.matrixWorld);
        baseGeom.computeBoundingBox();
        if (baseGeom.boundingBox) {
          const b = baseGeom.boundingBox;
          baseGeom.translate(
            -(b.min.x + b.max.x) * 0.5,
            -b.min.y,
            -(b.min.z + b.max.z) * 0.5,
          );
        }
        baseGeom.deleteAttribute("tangent");
        baseGeom.scale(2.1, 2.1, 2.1);
        baseGeom.translate(0, -0.08, 0);
        const optGeom = await simplifyGeometryCached(
          this.math,
          baseGeom,
          `${envManifest.fern}:food:${i}:1500:v3`,
          1500,
          true,
        );
        if (optGeom !== baseGeom) baseGeom.dispose();
        if (this.disposed) {
          optGeom.dispose();
          disposeUnusedStandardMaps(obj.material);
          obj.geometry.dispose();
          return;
        }
        const map = std.map ?? null;
        if (map) map.anisotropy = 1;
        const mat = new THREE.MeshLambertMaterial({
          color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
          map,
          side: THREE.DoubleSide,
        });
        if (map) {
          mat.alphaTest = 0.42;
          mat.transparent = false;
        }
        bindShadowMaterial(mat);
        const inst = new THREE.InstancedMesh(optGeom, mat, MAX_BUSHES);
        inst.count = 0;
        inst.frustumCulled = false;
        inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.scene.add(inst);
        this.bushInsts.push(inst);
        disposeUnusedStandardMaps(obj.material);
        obj.geometry.dispose();
      }
      if (this.bushInsts.length > 0) {
        this.bushFallbackInst.visible = false;
      }
    } catch {
      // Dùng khối bụi cây fallback nếu thiếu model fern
    }
  }
  public update(
    dt: number,
    playerPos: THREE.Vector3,
    effectiveFogEnd: number,
    waypoint: MapWaypoint | null,
  ): void {
    const cullSq = Math.pow(Math.min(190, effectiveFogEnd + 18), 2);
    const hasFern = this.bushInsts.length > 0;
    const dummy = this.dummy;
    const dxCull = playerPos.x - this.lastCullX;
    const dzCull = playerPos.z - this.lastCullZ;
    const movedFar = dxCull * dxCull + dzCull * dzCull > 144;
    const foodsDirty =
      localEngineMutable.foodsVersion !== this.lastFoodsVer ||
      movedFar ||
      hasFern !== this.lastHasFern;
    const bloodDirty =
      localEngineMutable.bloodVersion !== this.lastBloodVer || movedFar;
    if (foodsDirty) {
      this.lastFoodsVer = localEngineMutable.foodsVersion;
      this.lastHasFern = hasFern;
      for (const id of this.foodGroundY.keys()) {
        const f = foodsMutable[id];
        if (!f || f.amount <= 0) {
          this.foodGroundY.delete(id);
        }
      }
      let bushCount = 0;
      let berryCount = 0;
      let meatCount = 0;
      let boneCount = 0;
      for (const id in foodsMutable) {
        const f = foodsMutable[id];
        if (!f || f.amount <= 0) continue;
        const dx = f.x - playerPos.x;
        const dz = f.z - playerPos.z;
        if (dx * dx + dz * dz > cullSq) continue;
        let y = this.foodGroundY.get(id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(f.x, f.z);
          this.foodGroundY.set(id, y);
        }
        const ratio = Math.max(0.25, f.amount / Math.max(1, f.maxAmount));
        if (f.type === "plant") {
          if (bushCount >= MAX_BUSHES) continue;
          dummy.position.set(f.x, y, f.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(ratio);
          dummy.updateMatrix();
          if (hasFern) {
            for (const inst of this.bushInsts) {
              inst.setMatrixAt(bushCount, dummy.matrix);
            }
          } else {
            this.bushFallbackInst.setMatrixAt(bushCount, dummy.matrix);
          }
          bushCount++;
          for (let b = 0; b < BERRY_OFFSETS.length; b++) {
            const off = BERRY_OFFSETS[b];
            dummy.position.set(
              f.x + off.x * ratio,
              y + off.y * ratio,
              f.z + off.z * ratio,
            );
            dummy.rotation.set(0, 0, 0);
            dummy.scale.setScalar(ratio);
            dummy.updateMatrix();
            this.berryInst.setMatrixAt(berryCount++, dummy.matrix);
          }
        } else {
          if (boneCount >= MAX_MEATS) continue;
          dummy.position.set(f.x, y + 0.35 * ratio, f.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1.25 * ratio, 0.65 * ratio, 0.95 * ratio);
          dummy.updateMatrix();
          this.meatInst.setMatrixAt(meatCount++, dummy.matrix);
          dummy.position.set(
            f.x + 0.55 * ratio,
            y + 0.24 * ratio,
            f.z + 0.28 * ratio,
          );
          dummy.scale.set(0.75 * ratio, 0.5 * ratio, 0.65 * ratio);
          dummy.updateMatrix();
          this.meatInst.setMatrixAt(meatCount++, dummy.matrix);
          dummy.position.set(f.x - 0.15 * ratio, y + 0.42 * ratio, f.z);
          dummy.rotation.set(0.3, 0.4, Math.PI / 2);
          dummy.scale.setScalar(ratio);
          dummy.updateMatrix();
          this.boneInst.setMatrixAt(boneCount++, dummy.matrix);
        }
      }
      if (hasFern) {
        for (const inst of this.bushInsts) {
          commitInstancedMatrices(inst, bushCount);
        }
        this.bushFallbackInst.count = 0;
      } else {
        commitInstancedMatrices(this.bushFallbackInst, bushCount);
      }
      commitInstancedMatrices(this.berryInst, berryCount);
      commitInstancedMatrices(this.meatInst, meatCount);
      commitInstancedMatrices(this.boneInst, boneCount);
    }
    if (bloodDirty) {
      this.lastBloodVer = localEngineMutable.bloodVersion;
      let bloodCount = 0;
      if (this.bloodGroundY.size > MAX_BLOOD * 2) {
        this.bloodGroundY.clear();
      }
      for (
        let i = 0;
        i < bloodTrailsMutable.length && bloodCount < MAX_BLOOD;
        i++
      ) {
        const bt = bloodTrailsMutable[i];
        const dx = bt.x - playerPos.x;
        const dz = bt.z - playerPos.z;
        if (dx * dx + dz * dz > cullSq) continue;
        let y = this.bloodGroundY.get(bt.id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(bt.x, bt.z) + 0.08;
          this.bloodGroundY.set(bt.id, y);
        }
        dummy.position.set(bt.x, y, bt.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        this.bloodInst.setMatrixAt(bloodCount++, dummy.matrix);
      }
      commitInstancedMatrices(this.bloodInst, bloodCount);
    }
    if (movedFar) {
      this.lastCullX = playerPos.x;
      this.lastCullZ = playerPos.z;
    }
    if (waypoint) {
      if (waypoint.x !== this.wpLastX || waypoint.z !== this.wpLastZ) {
        this.wpLastX = waypoint.x;
        this.wpLastZ = waypoint.z;
        this.wpGroundY = this.math.get_mesh_terrain_height(
          waypoint.x,
          waypoint.z,
        );
        this.wpRoot.position.set(waypoint.x, this.wpGroundY, waypoint.z);
      }
      this.wpRoot.visible = true;
      this.wpRing.rotation.z += dt * 1.8;
    } else {
      this.wpRoot.visible = false;
    }
  }
  public dispose(): void {
    this.disposed = true;
    const allInst: THREE.InstancedMesh[] = [
      this.bushFallbackInst,
      this.berryInst,
      this.meatInst,
      this.boneInst,
      this.bloodInst,
      ...this.bushInsts,
    ];
    for (const m of allInst) {
      this.scene.remove(m);
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.bushInsts.length = 0;
    this.scene.remove(this.wpRoot);
    this.wpPillarGeom.dispose();
    this.wpPillarMat.dispose();
    this.wpRingGeom.dispose();
    this.wpRingMat.dispose();
  }
}
```

### File: `web\src\engine\GameCanvas3D.tsx` | Size: 9198 bytes | Ext: `.tsx` | Mod: 2026-11-30 18:54:39
```tsx
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { localEngineMutable, worldTimeMutable } from "../store/mutableCache";
import { useGameStore } from "../store/useGameStore";
import { createAssetLoaders } from "./assetLoader";
import { OrbitCameraController } from "./controller/orbitCamera";
import { PlayerInputController } from "./controller/playerInput";
import { PlayerMovementController } from "./controller/playerMovement";
import { DinoEntityManager } from "./entities/dinoEntities";
import { WorldItemsManager } from "./entities/worldItems";
import {
  createGameRenderer,
  shadowTypeForQuality,
  targetPixelRatio,
} from "./rendererFactory";
import { CombatFxManager } from "./vfx/combatFx";
import { ScentFxManager } from "./vfx/scentFx";
import { WeatherFxManager } from "./vfx/weatherFx";
import { loadWorldMathEngine } from "./wasmBridge";
import { WorldManager } from "./world/worldManager";
export const GameCanvas3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const perfRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;
    const boot = async () => {
      let appliedQuality = useGameStore.getState().graphicsQuality;
      const [math, created] = await Promise.all([
        loadWorldMathEngine(),
        createGameRenderer(appliedQuality),
      ]);
      if (disposed) {
        created.renderer.dispose();
        return;
      }
      const { renderer, backendLabel, gpuName } = created;
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);
      const wasmLabel = math.isWasm ? "WASM" : "TS";
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.35,
        640,
      );
      const assets = createAssetLoaders(renderer);
      const loader = assets.gltfLoader;
      const world = new WorldManager(
        scene,
        math,
        loader,
        camera,
        renderer,
        appliedQuality,
      );
      const dinoEntities = new DinoEntityManager(scene, math, loader);
      const worldItems = new WorldItemsManager(scene, math, loader);
      const weatherFx = new WeatherFxManager(scene);
      const scentFx = new ScentFxManager(scene, math);
      const combatFx = new CombatFxManager(scene);
      const input = new PlayerInputController(renderer.domElement);
      const movement = new PlayerMovementController(math);
      const orbitCam = new OrbitCameraController(math);
      const onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        world.onCameraProjectionChanged();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", onResize);
      let prevTime = performance.now();
      let elapsed = 0;
      let dprScale = 1.0;
      let lowFpsStreak = 0;
      let highFpsStreak = 0;
      let prevJoined = false;
      let prevModel = "";
      let frameCount = 0;
      let fpsWindowStart = prevTime;
      const loop = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(loop);
        if (document.hidden) {
          prevTime = now;
          frameCount = 0;
          fpsWindowStart = now;
          return;
        }
        const dt = Math.min(0.1, Math.max(0.001, (now - prevTime) / 1000));
        prevTime = now;
        elapsed += dt;
        const st = useGameStore.getState();
        if (st.graphicsQuality !== appliedQuality) {
          appliedQuality = st.graphicsQuality;
          dprScale = 1.0;
          lowFpsStreak = 0;
          highFpsStreak = 0;
          renderer.shadowMap.type = shadowTypeForQuality(appliedQuality);
          renderer.setPixelRatio(targetPixelRatio(appliedQuality));
        }
        if (st.isJoined && !prevJoined) {
          movement.resetSpawn();
          orbitCam.resetForSpecies(st.selectedModel);
        } else if (st.isJoined && st.selectedModel !== prevModel) {
          orbitCam.resetForSpecies(st.selectedModel);
        }
        prevJoined = st.isJoined;
        prevModel = st.selectedModel;
        const localRig = dinoEntities.ensureLocalRig(
          st.isJoined,
          st.selectedModel,
          st.graphicsQuality,
        );
        if (st.isJoined && localRig) {
          movement.update(dt, now, localRig, input);
          orbitCam.updateInGame(
            dt,
            camera,
            input,
            movement.pos,
            movement.rot,
            st.selectedModel,
            movement.growth,
            movement.restBlend,
            movement.desiredAnim,
            st.dinoScaleMultiplier,
          );
        } else {
          orbitCam.updateLobby(dt, camera, input);
        }
        const focusPos = st.isJoined ? movement.pos : camera.position;
        world.update(
          dt,
          elapsed,
          focusPos,
          camera,
          worldTimeMutable.value,
          st.weather,
          st.graphicsQuality,
          st.brightness,
          st.nightVision,
          st.selectedModel,
          renderer,
        );
        dinoEntities.syncRemotes(
          dt,
          st.myId,
          st.packId,
          focusPos,
          camera,
          st.graphicsQuality,
          st.dinoScaleMultiplier,
        );
        worldItems.update(dt, focusPos, world.effectiveFogEnd, st.mapWaypoint);
        weatherFx.update(dt, elapsed, focusPos, st.weather, st.graphicsQuality);
        scentFx.update(dt, focusPos, localEngineMutable.scentRemaining);
        combatFx.update(dt);
        renderer.render(scene, camera);
        frameCount++;
        const fpsElapsed = now - fpsWindowStart;
        if (fpsElapsed >= 500) {
          const nextFps = Math.round((frameCount * 1000) / fpsElapsed);
          frameCount = 0;
          fpsWindowStart = now;
          if (nextFps < 45) {
            lowFpsStreak++;
            highFpsStreak = 0;
            if (lowFpsStreak >= 3 && dprScale > 0.85) {
              dprScale = Math.max(0.85, Math.round((dprScale - 0.05) * 100) / 100);
              renderer.setPixelRatio(targetPixelRatio(appliedQuality) * dprScale);
              lowFpsStreak = 0;
            }
          } else if (nextFps >= 56) {
            highFpsStreak++;
            lowFpsStreak = 0;
            if (highFpsStreak >= 4 && dprScale < 1.0) {
              dprScale = Math.min(1.0, Math.round((dprScale + 0.05) * 100) / 100);
              renderer.setPixelRatio(targetPixelRatio(appliedQuality) * dprScale);
              highFpsStreak = 0;
            }
          } else {
            lowFpsStreak = 0;
            highFpsStreak = 0;
          }
          if (st.fps !== nextFps) {
            useGameStore.setState({ fps: nextFps });
          }
          if (perfRef.current) {
            const info = renderer.info.render;
            const kTris = (info.triangles / 1000).toFixed(1);
            const effDpr = (targetPixelRatio(appliedQuality) * dprScale).toFixed(2);
            perfRef.current.textContent = `${backendLabel}+${wasmLabel} | ${nextFps} FPS | Calls: ${info.calls} | Tris: ${kTris}k | ${appliedQuality.toUpperCase()} (${effDpr}x) | ${gpuName}`;
          }
        }
      };
      rafId = requestAnimationFrame(loop);
      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        input.detach();
        world.dispose();
        dinoEntities.dispose();
        worldItems.dispose();
        weatherFx.dispose();
        scentFx.dispose();
        combatFx.dispose();
        assets.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    };
    void boot();
    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, []);
  return (
    <>
      <div
        ref={containerRef}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "auto",
        }}
      />
      <div
        ref={perfRef}
        style={{
          position: "fixed",
          left: "12px",
          bottom: "4px",
          zIndex: 25,
          pointerEvents: "none",
          fontSize: "10.5px",
          fontFamily: "ui-monospace, Consolas, monospace",
          color: "#a7f3d0",
          background: "rgba(2, 6, 23, 0.72)",
          padding: "2px 8px",
          borderRadius: "6px",
        }}
      />
    </>
  );
};
```

### File: `web\src\engine\rendererFactory.ts` | Size: 3311 bytes | Ext: `.ts` | Mod: 2026-11-30 18:44:44
```typescript
import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import type { GraphicsQuality } from "../types";
export type GameRenderer = WebGPURenderer;
export interface CreatedRenderer {
  readonly renderer: GameRenderer;
  readonly isWebGpu: boolean;
  readonly backendLabel: "WebGPU" | "WebGL2";
  readonly gpuName: string;
}
interface InternalBackend {
  isWebGPUBackend?: boolean;
  adapter?: {
    info?: { description?: string; device?: string; vendor?: string };
  };
  gl?: WebGL2RenderingContext;
}
export function targetPixelRatio(quality: GraphicsQuality): number {
  const dpr = window.devicePixelRatio || 1;
  if (quality === "low") return Math.min(dpr, 1.25);
  if (quality === "medium") return Math.min(dpr, 1.5);
  return Math.min(dpr, 2.0);
}
export function shadowTypeForQuality(quality: GraphicsQuality): THREE.ShadowMapType {
  // Từ Three.js r186+, WebGPURenderer dùng PCFShadowMap (đã hỗ trợ bóng mềm) thay cho PCFSoftShadowMap
  return quality === "low" ? THREE.BasicShadowMap : THREE.PCFShadowMap;
}
function detectGpuLabel(renderer: GameRenderer): {
  isWebGpu: boolean;
  gpuName: string;
} {
  const backend = (renderer as unknown as { backend?: InternalBackend }).backend;
  const isWebGpu = backend?.isWebGPUBackend === true;
  if (isWebGpu) {
    const info = backend?.adapter?.info;
    const raw = info?.description || info?.device || info?.vendor || "WebGPU Hardware";
    return {
      isWebGpu: true,
      gpuName: raw.length > 44 ? `${raw.slice(0, 44)}...` : raw,
    };
  }
  const gl = backend?.gl;
  if (gl) {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      const raw = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "WebGL2 GPU");
      return {
        isWebGpu: false,
        gpuName: raw.length > 44 ? `${raw.slice(0, 44)}...` : raw,
      };
    }
  }
  return { isWebGpu: false, gpuName: "WebGL2 GPU" };
}
/**
 * Khởi tạo WebGPURenderer (tự động dùng WebGPU nếu trình duyệt hỗ trợ, tự fallback sang WebGL2 nếu máy cũ).
 * Có thể ép chế độ WebGL2 bằng query `?webgl=1` để so sánh hiệu năng trực tiếp.
 */
export async function createGameRenderer(
  initialQuality: GraphicsQuality,
): Promise<CreatedRenderer> {
  const params =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const forceWebGL = params?.get("webgl") === "1";
  const renderer = new WebGPURenderer({
    antialias: false,
    powerPreference: "high-performance",
    forceWebGL,
  });
  await renderer.init();
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = shadowTypeForQuality(initialQuality);
  renderer.setPixelRatio(targetPixelRatio(initialQuality));
  renderer.setSize(window.innerWidth, window.innerHeight);
  const { isWebGpu, gpuName } = detectGpuLabel(renderer);
  const backendLabel = isWebGpu ? "WebGPU" : "WebGL2";
  console.log(`[Renderer] Đang chạy backend ${backendLabel} (${gpuName})`);
  return { renderer, isWebGpu, backendLabel, gpuName };
}
```

### File: `web\src\engine\vfx\combatFx.ts` | Size: 7863 bytes | Ext: `.ts` | Mod: 2026-11-30 01:21:33
```typescript
import * as THREE from "three";
import { localEngineMutable } from "../../store/mutableCache";
import type { CombatEvent } from "../../types";
interface FxParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  life: number;
  maxLife: number;
  baseScale: number;
  color: THREE.Color;
}
interface FxRing {
  x: number;
  y: number;
  z: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
  color: THREE.Color;
}
const MAX_SPARKS = 64;
const MAX_RINGS = 16;
const COLOR_BLOOD = new THREE.Color(0xe01f24);
const COLOR_HEAL = new THREE.Color(0x3deb85);
const COLOR_ROAR = new THREE.Color(0xfac73d);
const COLOR_SPECIAL = new THREE.Color(0xfa612e);
export class CombatFxManager {
  private readonly scene: THREE.Scene;
  private readonly sparkGeom = new THREE.SphereGeometry(0.22, 8, 6);
  private readonly sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  private readonly ringGeom = new THREE.RingGeometry(0.78, 1.0, 28);
  private readonly ringMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  private readonly sparkInst: THREE.InstancedMesh;
  private readonly ringInst: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  private readonly particles: FxParticle[] = [];
  private readonly rings: FxRing[] = [];
  constructor(scene: THREE.Scene) {
    this.scene = scene;
    // Xoay sẵn vòng nằm trên mặt phẳng XZ để mỗi frame chỉ cần scale (s, 1, s)
    this.ringGeom.rotateX(-Math.PI / 2);
    this.sparkInst = new THREE.InstancedMesh(
      this.sparkGeom,
      this.sparkMat,
      MAX_SPARKS,
    );
    this.sparkInst.count = 0;
    this.sparkInst.visible = false;
    this.sparkInst.frustumCulled = false;
    this.sparkInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Cấp phát sẵn buffer instanceColor tránh biên dịch lại shader ở cú cắn đầu tiên
    this.sparkInst.setColorAt(0, COLOR_BLOOD);
    this.ringInst = new THREE.InstancedMesh(
      this.ringGeom,
      this.ringMat,
      MAX_RINGS,
    );
    this.ringInst.count = 0;
    this.ringInst.visible = false;
    this.ringInst.frustumCulled = false;
    this.ringInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.ringInst.setColorAt(0, COLOR_ROAR);
    this.scene.add(this.sparkInst, this.ringInst);
  }
  private spawnEvent(ev: CombatEvent): void {
    const ox = ev.x;
    const oy = ev.y;
    const oz = ev.z;
    if (ev.attackType === "roar") {
      this.spawnRing(
        ox,
        Math.max(0.2, oy - 2.0),
        oz,
        1.8,
        18.0,
        0.75,
        COLOR_ROAR,
      );
      return;
    }
    if (ev.attackType === "heal") {
      for (let i = 0; i < 3; i++) {
        const ang = i * 2.1;
        this.spawnParticle(
          ox,
          oy,
          oz,
          Math.cos(ang) * 0.8,
          3.2 + i * 0.4,
          Math.sin(ang) * 0.8,
          -1.5,
          0.55,
          0.75,
          COLOR_HEAL,
        );
      }
      return;
    }
    const isSpecial =
      ev.attackType === "special" || ev.attackType === "bonebreak";
    const count = isSpecial ? 7 : 4;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + ox * 0.37;
      const spd = isSpecial ? 5.4 : 3.6;
      this.spawnParticle(
        ox,
        oy,
        oz,
        Math.cos(ang) * spd,
        3.6 + (i % 3) * 1.1,
        Math.sin(ang) * spd,
        14.0,
        0.45,
        isSpecial ? 1.1 : 0.85,
        COLOR_BLOOD,
      );
    }
    if (isSpecial) {
      this.spawnRing(
        ox,
        Math.max(0.2, oy - 2.4),
        oz,
        1.5,
        10.5,
        0.45,
        COLOR_SPECIAL,
      );
    }
  }
  private spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    gravity: number,
    life: number,
    baseScale: number,
    color: THREE.Color,
  ): void {
    if (this.particles.length >= MAX_SPARKS) return;
    this.particles.push({
      x,
      y,
      z,
      vx,
      vy,
      vz,
      gravity,
      life,
      maxLife: life,
      baseScale,
      color,
    });
  }
  private spawnRing(
    x: number,
    y: number,
    z: number,
    startScale: number,
    endScale: number,
    life: number,
    color: THREE.Color,
  ): void {
    if (this.rings.length >= MAX_RINGS) return;
    this.rings.push({
      x,
      y,
      z,
      life,
      maxLife: life,
      startScale,
      endScale,
      color,
    });
  }
  public update(dt: number): void {
    const queue = localEngineMutable.pendingVfxEvents;
    if (queue.length > 0) {
      for (let i = 0; i < queue.length; i++) {
        this.spawnEvent(queue[i]);
      }
      queue.length = 0;
    }
    const dummy = this.dummy;
    // 1. Cập nhật InstancedMesh hạt máu / hồi máu
    let sparkCount = 0;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }
    sparkCount = this.particles.length;
    if (sparkCount > 0) {
      for (let i = 0; i < sparkCount; i++) {
        const p = this.particles[i];
        const t = Math.max(0, Math.min(1, p.life / p.maxLife));
        const s = p.baseScale * (0.35 + 0.65 * t);
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        this.sparkInst.setMatrixAt(i, dummy.matrix);
        this.sparkInst.setColorAt(i, p.color);
      }
      this.sparkInst.count = sparkCount;
      this.sparkInst.visible = true;
      this.sparkInst.instanceMatrix.clearUpdateRanges();
      this.sparkInst.instanceMatrix.addUpdateRange(0, sparkCount * 16);
      this.sparkInst.instanceMatrix.needsUpdate = true;
      if (this.sparkInst.instanceColor) {
        this.sparkInst.instanceColor.needsUpdate = true;
      }
    } else if (this.sparkInst.visible) {
      this.sparkInst.count = 0;
      this.sparkInst.visible = false;
    }
    // 2. Cập nhật InstancedMesh vòng sóng gầm / chiêu đặc biệt
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
      }
    }
    const ringCount = this.rings.length;
    if (ringCount > 0) {
      for (let i = 0; i < ringCount; i++) {
        const r = this.rings[i];
        const progress = 1 - Math.max(0, Math.min(1, r.life / r.maxLife));
        const s = r.startScale + (r.endScale - r.startScale) * progress;
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(s, 1, s);
        dummy.updateMatrix();
        this.ringInst.setMatrixAt(i, dummy.matrix);
        this.ringInst.setColorAt(i, r.color);
      }
      this.ringInst.count = ringCount;
      this.ringInst.visible = true;
      this.ringInst.instanceMatrix.clearUpdateRanges();
      this.ringInst.instanceMatrix.addUpdateRange(0, ringCount * 16);
      this.ringInst.instanceMatrix.needsUpdate = true;
      if (this.ringInst.instanceColor) {
        this.ringInst.instanceColor.needsUpdate = true;
      }
    } else if (this.ringInst.visible) {
      this.ringInst.count = 0;
      this.ringInst.visible = false;
    }
  }
  public dispose(): void {
    this.scene.remove(this.sparkInst, this.ringInst);
    this.particles.length = 0;
    this.rings.length = 0;
    this.sparkGeom.dispose();
    this.sparkMat.dispose();
    this.ringGeom.dispose();
    this.ringMat.dispose();
  }
}
```

### File: `web\src\engine\vfx\scentFx.ts` | Size: 6943 bytes | Ext: `.ts` | Mod: 2026-11-30 00:32:46
```typescript
import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import {
  bloodTrailsMutable,
  foodsMutable,
  localEngineMutable,
} from "../../store/mutableCache";
import type { IWorldMathEngine } from "../wasmBridge";
const SCENT_DURATION = 6.5;
const MAX_BEACONS = 64;
function createBeaconInstanced(
  geom: THREE.BufferGeometry,
  mat: THREE.Material,
): THREE.InstancedMesh {
  const inst = new THREE.InstancedMesh(geom, mat, MAX_BEACONS);
  inst.count = 0;
  inst.frustumCulled = false;
  inst.visible = false;
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return inst;
}
function commitRange(inst: THREE.InstancedMesh, count: number): void {
  inst.count = count;
  inst.visible = count > 0;
  if (count > 0) {
    inst.instanceMatrix.clearUpdateRanges();
    inst.instanceMatrix.addUpdateRange(0, count * 16);
    inst.instanceMatrix.needsUpdate = true;
  }
}
export class ScentFxManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly pulseRing: THREE.Mesh;
  private readonly waterGroup = new THREE.Group();
  private readonly ringGeom = new THREE.RingGeometry(0.92, 1.0, 48);
  private readonly ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  private readonly waterGeom = new THREE.CylinderGeometry(1.2, 1.2, 48, 12);
  private readonly waterMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  private readonly foodGeom = new THREE.CylinderGeometry(0.55, 0.55, 32, 10);
  private readonly meatMat = new THREE.MeshBasicMaterial({
    color: 0xf04545,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  private readonly plantMat = new THREE.MeshBasicMaterial({
    color: 0x4ade80,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  private readonly bloodGeom = new THREE.CylinderGeometry(0.25, 0.25, 6.8, 8);
  private readonly bloodMat = new THREE.MeshBasicMaterial({
    color: 0xf02e2e,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  private readonly meatInst: THREE.InstancedMesh;
  private readonly plantInst: THREE.InstancedMesh;
  private readonly bloodInst: THREE.InstancedMesh;
  private readonly foodGroundY = new Map<string, number>();
  private readonly bloodGroundY = new Map<string, number>();
  private readonly mat4 = new THREE.Matrix4();
  private wasActive = false;
  private lastFoodsVer = -1;
  private lastBloodVer = -1;
  constructor(scene: THREE.Scene, math: IWorldMathEngine) {
    this.scene = scene;
    this.math = math;
    this.pulseRing = new THREE.Mesh(this.ringGeom, this.ringMat);
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.pulseRing.visible = false;
    this.scene.add(this.pulseRing);
    const oasis = new THREE.Mesh(this.waterGeom, this.waterMat);
    oasis.position.set(WORLD_CONFIG.oasisX, 24, WORLD_CONFIG.oasisZ);
    const highland = new THREE.Mesh(this.waterGeom, this.waterMat);
    highland.position.set(
      WORLD_CONFIG.highlandLakeX,
      24,
      WORLD_CONFIG.highlandLakeZ,
    );
    this.waterGroup.add(oasis, highland);
    this.waterGroup.visible = false;
    this.scene.add(this.waterGroup);
    this.meatInst = createBeaconInstanced(this.foodGeom, this.meatMat);
    this.plantInst = createBeaconInstanced(this.foodGeom, this.plantMat);
    this.bloodInst = createBeaconInstanced(this.bloodGeom, this.bloodMat);
    this.scene.add(this.meatInst, this.plantInst, this.bloodInst);
  }
  public update(
    _dt: number,
    playerPos: THREE.Vector3,
    scentRemaining: number,
  ): void {
    const active = scentRemaining > 0;
    this.pulseRing.visible = active;
    this.waterGroup.visible = active;
    if (!active) {
      if (this.wasActive) {
        this.meatInst.visible = false;
        this.plantInst.visible = false;
        this.bloodInst.visible = false;
        this.wasActive = false;
      }
      return;
    }
    const progress = Math.max(
      0,
      Math.min(1, 1 - scentRemaining / SCENT_DURATION),
    );
    const radius = 3 + ((progress * 2.5) % 1) * 75;
    this.pulseRing.position.set(playerPos.x, playerPos.y + 0.35, playerPos.z);
    this.pulseRing.scale.set(radius, radius, 1);
    const justActivated = !this.wasActive;
    this.wasActive = true;
    if (localEngineMutable.foodsVersion !== this.lastFoodsVer) {
      this.lastFoodsVer = localEngineMutable.foodsVersion;
      for (const id of this.foodGroundY.keys()) {
        const f = foodsMutable[id];
        if (!f || f.amount <= 0) this.foodGroundY.delete(id);
      }
      let meatCount = 0;
      let plantCount = 0;
      for (const id in foodsMutable) {
        const f = foodsMutable[id];
        if (!f || f.amount <= 0) continue;
        let y = this.foodGroundY.get(id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(f.x, f.z);
          this.foodGroundY.set(id, y);
        }
        this.mat4.makeTranslation(f.x, y + 16, f.z);
        if (f.type === "meat") {
          if (meatCount < MAX_BEACONS) {
            this.meatInst.setMatrixAt(meatCount++, this.mat4);
          }
        } else if (plantCount < MAX_BEACONS) {
          this.plantInst.setMatrixAt(plantCount++, this.mat4);
        }
      }
      commitRange(this.meatInst, meatCount);
      commitRange(this.plantInst, plantCount);
    } else if (justActivated) {
      this.meatInst.visible = this.meatInst.count > 0;
      this.plantInst.visible = this.plantInst.count > 0;
    }
    if (localEngineMutable.bloodVersion !== this.lastBloodVer) {
      this.lastBloodVer = localEngineMutable.bloodVersion;
      if (this.bloodGroundY.size > MAX_BEACONS * 2) {
        this.bloodGroundY.clear();
      }
      let bloodCount = 0;
      for (
        let i = 0;
        i < bloodTrailsMutable.length && bloodCount < MAX_BEACONS;
        i++
      ) {
        const bt = bloodTrailsMutable[i];
        let y = this.bloodGroundY.get(bt.id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(bt.x, bt.z);
          this.bloodGroundY.set(bt.id, y);
        }
        this.mat4.makeTranslation(bt.x, y + 3.4, bt.z);
        this.bloodInst.setMatrixAt(bloodCount++, this.mat4);
      }
      commitRange(this.bloodInst, bloodCount);
    } else if (justActivated) {
      this.bloodInst.visible = this.bloodInst.count > 0;
    }
  }
  public dispose(): void {
    this.scene.remove(
      this.pulseRing,
      this.waterGroup,
      this.meatInst,
      this.plantInst,
      this.bloodInst,
    );
    this.ringGeom.dispose();
    this.ringMat.dispose();
    this.waterGeom.dispose();
    this.waterMat.dispose();
    this.foodGeom.dispose();
    this.meatMat.dispose();
    this.plantMat.dispose();
    this.bloodGeom.dispose();
    this.bloodMat.dispose();
  }
}
```

### File: `web\src\engine\vfx\weatherFx.ts` | Size: 4193 bytes | Ext: `.ts` | Mod: 2026-11-30 18:56:06
```typescript
import * as THREE from "three";
import { attribute, float, mod, positionLocal, select, uniform, vec3 } from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import type { GraphicsQuality, WeatherType } from "../../types";
const MAX_RAIN_DROPS = 840;
const RAIN_AREA = 64;
const RAIN_HEIGHT = 30;
const HALF_W = 0.035;
function hash01(v: number): number {
  return Math.abs((Math.sin(v) * 43758.545) % 1);
}
export class WeatherFxManager {
  private readonly scene: THREE.Scene;
  private readonly mesh: THREE.Mesh;
  private readonly geom: THREE.BufferGeometry;
  private readonly mat: MeshBasicNodeMaterial;
  private readonly uTime = uniform(0);
  private readonly uPlayerPos = uniform(new THREE.Vector3());
  private readonly uWindX = uniform(1.6);
  private readonly uFallMult = uniform(1.0);
  private readonly uStreakLen = uniform(1.0);
  private readonly uOpacity = uniform(0.3);
  constructor(scene: THREE.Scene) {
    this.scene = scene;
    const positions = new Float32Array(MAX_RAIN_DROPS * 9);
    const seeds = new Float32Array(MAX_RAIN_DROPS * 12);
    for (let i = 0; i < MAX_RAIN_DROPS; i++) {
      const pi = i * 9;
      positions[pi] = 0;
      positions[pi + 1] = 0;
      positions[pi + 2] = 0;
      positions[pi + 3] = -HALF_W;
      positions[pi + 4] = 1;
      positions[pi + 5] = 0;
      positions[pi + 6] = HALF_W;
      positions[pi + 7] = 1;
      positions[pi + 8] = HALF_W;
      const bx = (hash01(i * 12.9898 + 1) - 0.5) * RAIN_AREA;
      const by = hash01(i * 78.233 + 2) * RAIN_HEIGHT;
      const bz = (hash01(i * 37.719 + 3) - 0.5) * RAIN_AREA;
      const spd = 26 + hash01(i * 93.989 + 4) * 14;
      const si = i * 12;
      for (let v = 0; v < 3; v++) {
        const vo = si + v * 4;
        seeds[vo] = bx;
        seeds[vo + 1] = by;
        seeds[vo + 2] = bz;
        seeds[vo + 3] = spd;
      }
    }
    this.geom = new THREE.BufferGeometry();
    this.geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.geom.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    this.geom.setDrawRange(0, 0);
    const aSeed = attribute("aSeed", "vec4");
    const y = mod(
      aSeed.y.sub(this.uTime.mul(aSeed.w).mul(this.uFallMult)),
      float(RAIN_HEIGHT),
    ).sub(2.0);
    const x = mod(
      aSeed.x.add(this.uTime.mul(this.uWindX)).add(RAIN_AREA * 0.5),
      float(RAIN_AREA),
    ).sub(RAIN_AREA * 0.5);
    const isTop = positionLocal.y.greaterThan(0.5);
    const tipOffset = select(
      isTop,
      vec3(positionLocal.x.sub(this.uWindX.mul(0.05)), this.uStreakLen, positionLocal.z),
      vec3(0.0, 0.0, 0.0),
    );
    this.mat = new MeshBasicNodeMaterial({
      color: 0xccdbf0,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
      toneMapped: true,
    });
    this.mat.positionNode = this.uPlayerPos.add(vec3(x, y, aSeed.z)).add(tipOffset);
    this.mat.opacityNode = this.uOpacity;
    this.mesh = new THREE.Mesh(this.geom, this.mat);
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.updateMatrix();
    this.scene.add(this.mesh);
  }
  public update(
    _dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    weather: WeatherType,
    quality: GraphicsQuality,
  ): void {
    const isStorm = weather === "storm";
    if (!isStorm && weather !== "rain") {
      this.mesh.visible = false;
      return;
    }
    this.mesh.visible = true;
    const activeDrops =
      quality === "low"
        ? isStorm
          ? 420
          : 290
        : quality === "medium"
          ? isStorm
            ? 600
            : 420
          : isStorm
            ? 840
            : 580;
    this.uTime.value = elapsed;
    this.uPlayerPos.value.copy(playerPos);
    this.uWindX.value = isStorm ? 5.2 : 1.6;
    this.uFallMult.value = isStorm ? 1.35 : 1.0;
    this.uStreakLen.value = isStorm ? 1.45 : 1.0;
    this.uOpacity.value = isStorm ? 0.44 : 0.3;
    this.geom.setDrawRange(0, activeDrops * 3);
  }
  public dispose(): void {
    this.scene.remove(this.mesh);
    this.geom.dispose();
    this.mat.dispose();
  }
}
```

### File: `web\src\engine\wasmBridge.ts` | Size: 5990 bytes | Ext: `.ts` | Mod: 2026-11-30 17:09:30
```typescript
import { FallbackTsWorldEngine } from "./wasmFallback";
import type { IWorldMathEngine, RawRustEngine } from "./wasmTypes";
export type { IWorldMathEngine } from "./wasmTypes";
interface WasmModuleShape {
  default: () => Promise<unknown>;
  WorldEngine: new () => RawRustEngine;
}
const wasmLoaders = import.meta.glob("../wasm-pkg/dino_wasm_core.js");
let cachedPromise: Promise<IWorldMathEngine> | null = null;
let loadedEngine: IWorldMathEngine | null = null;
export function getLoadedWorldMathEngine(): IWorldMathEngine | null {
  return loadedEngine;
}
export function loadWorldMathEngine(): Promise<IWorldMathEngine> {
  if (!cachedPromise) {
    cachedPromise = initEngine().then((eng) => {
      loadedEngine = eng;
      return eng;
    });
  }
  return cachedPromise;
}
async function initEngine(): Promise<IWorldMathEngine> {
  const loader = wasmLoaders["../wasm-pkg/dino_wasm_core.js"];
  if (loader) {
    try {
      const mod = (await loader()) as WasmModuleShape;
      await mod.default();
      const rust = new mod.WorldEngine();
      console.log("[Engine] Đã nạp lõi tính toán Rust WASM (SIMD128) thành công.");
      return wrapRustEngine(rust);
    } catch (err) {
      console.warn("[Engine] Lỗi nạp Rust WASM, chuyển sang fallback TS:", err);
    }
  }
  return new FallbackTsWorldEngine();
}
function wrapRustEngine(inner: RawRustEngine): IWorldMathEngine {
  const hasFrustum = typeof inner.cull_props_frustum === "function";
  const hasChunks = typeof inner.build_terrain_chunk === "function";
  const hasMinimap = typeof inner.build_minimap_rgba === "function";
  const hasMeshOpt = typeof inner.simplify_env_mesh === "function";
  const hasStaticChunks = typeof inner.prop_chunk_grid === "function";
  const hasResolve3d = typeof inner.resolve_entity_pos_3d === "function";
  const hasPoseTilt = typeof inner.resolve_entity_pose_3d === "function";
  return {
    isWasm: true,
    hasMeshOpt,
    hasMinimap,
    hasStaticChunks,
    hasPoseTilt,
    build_terrain: () => inner.build_terrain(),
    build_terrain_chunk: (cx, cz, grid) =>
      hasChunks && inner.build_terrain_chunk
        ? inner.build_terrain_chunk(cx, cz, grid)
        : inner.build_terrain(),
    take_terrain_positions: () => inner.take_terrain_positions(),
    take_terrain_normals: () => inner.take_terrain_normals(),
    take_terrain_uvs: () => inner.take_terrain_uvs(),
    take_terrain_colors: () => inner.take_terrain_colors(),
    take_terrain_indices: () => inner.take_terrain_indices(),
    get_terrain_height: (x, z) => inner.get_terrain_height(x, z),
    get_mesh_terrain_height: (x, z) => inner.get_mesh_terrain_height(x, z),
    get_entity_ground_height: (x, z) => inner.get_entity_ground_height(x, z),
    is_inside_lake: (x, z) => inner.is_inside_lake(x, z),
    is_near_water: (x, z) => inner.is_near_water(x, z),
    resolve_player_pos: (x, z, r, out) => inner.resolve_player_pos(x, z, r, out),
    resolve_entity_pos_3d: (x, z, r, stepH, out) => {
      if (hasResolve3d && inner.resolve_entity_pos_3d) {
        inner.resolve_entity_pos_3d(x, z, r, stepH, out);
      } else {
        inner.resolve_player_pos(x, z, r, out);
      }
    },
    resolve_entity_pose_3d: (x, z, rot, r, stepH, halfL, halfW, out) => {
      if (hasPoseTilt && inner.resolve_entity_pose_3d) {
        inner.resolve_entity_pose_3d(x, z, rot, r, stepH, halfL, halfW, out);
      } else {
        if (hasResolve3d && inner.resolve_entity_pos_3d) {
          inner.resolve_entity_pos_3d(x, z, r, stepH, out);
        } else {
          inner.resolve_player_pos(x, z, r, out);
        }
        out[3] = 0;
        out[4] = 0;
      }
    },
    sample_surface_tilt: (x, z, rot, halfL, halfW, stepH, out) => {
      if (hasPoseTilt && inner.sample_surface_tilt) {
        inner.sample_surface_tilt(x, z, rot, halfL, halfW, stepH, out);
      } else {
        out[0] = 0;
        out[1] = 0;
      }
    },
    calc_growth_visual_scale: (g) => inner.calc_growth_visual_scale(g),
    layer_capacity: (id) => inner.layer_capacity(id),
    cull_props_frustum: (cx, cz, planes, tn, tf, rn, rf, dm, dl) => {
      if (hasFrustum && inner.cull_props_frustum) {
        inner.cull_props_frustum(cx, cz, planes, tn, tf, rn, rf, dm, dl);
      } else {
        inner.cull_props?.(cx, cz, tf, rf, dm, dl);
      }
    },
    write_layer_near_matrices: (id, dst) =>
      hasFrustum && inner.write_layer_near_matrices
        ? inner.write_layer_near_matrices(id, dst)
        : (inner.write_layer_matrices?.(id, dst) ?? 0),
    write_layer_far_matrices: (id, dst) =>
      hasFrustum && inner.write_layer_far_matrices
        ? inner.write_layer_far_matrices(id, dst)
        : 0,
    build_minimap_rgba: (pxSize) =>
      hasMinimap && inner.build_minimap_rgba ? inner.build_minimap_rgba(pxSize) : null,
    simplify_env_mesh: (pos, norm, uv, idx, targetTris, alphaMask) =>
      hasMeshOpt && inner.simplify_env_mesh
        ? inner.simplify_env_mesh(pos, norm, uv, idx, targetTris, alphaMask)
        : 0,
    take_opt_positions: () => inner.take_opt_positions?.() ?? new Float32Array(0),
    take_opt_normals: () => inner.take_opt_normals?.() ?? new Float32Array(0),
    take_opt_uvs: () => inner.take_opt_uvs?.() ?? new Float32Array(0),
    take_opt_indices: () => inner.take_opt_indices?.() ?? new Uint32Array(0),
    prop_chunk_grid: () =>
      hasStaticChunks && inner.prop_chunk_grid ? inner.prop_chunk_grid() : 0,
    chunk_layer_count: (cx, cz, layerId) =>
      hasStaticChunks && inner.chunk_layer_count
        ? inner.chunk_layer_count(cx, cz, layerId)
        : 0,
    write_chunk_layer_matrices: (cx, cz, layerId, dst) =>
      hasStaticChunks && inner.write_chunk_layer_matrices
        ? inner.write_chunk_layer_matrices(cx, cz, layerId, dst)
        : 0,
    get_chunk_layer_bounds: (cx, cz, layerId, outBounds) =>
      hasStaticChunks && inner.get_chunk_layer_bounds
        ? inner.get_chunk_layer_bounds(cx, cz, layerId, outBounds)
        : false,
  };
}
```

### File: `web\src\engine\wasmFallback.ts` | Size: 8018 bytes | Ext: `.ts` | Mod: 2026-11-30 17:09:41
```typescript
import {
  getTerrainHeight as getTerrainHeightTs,
  isInsideLake as isInsideLakeTs,
  WORLD_CONFIG,
} from "../config/world";
import type { IWorldMathEngine } from "./wasmTypes";
export class FallbackTsWorldEngine implements IWorldMathEngine {
  public readonly isWasm = false;
  public readonly hasMeshOpt = false;
  public readonly hasMinimap = false;
  public readonly hasStaticChunks = false;
  public readonly hasPoseTilt = false;
  private positions = new Float32Array(0);
  private normals = new Float32Array(0);
  private uvs = new Float32Array(0);
  private colors = new Float32Array(0);
  private indices = new Uint32Array(0);
  public get_terrain_height(x: number, z: number): number {
    return getTerrainHeightTs(x, z);
  }
  public get_mesh_terrain_height(x: number, z: number): number {
    const cfg = WORLD_CONFIG;
    const segs = Math.max(1, cfg.terrainSegments);
    const half = cfg.terrainSize * 0.5;
    const cell = cfg.terrainSize / segs;
    const gx = Math.max(0, Math.min(segs - 0.0001, (x + half) / cell));
    const gz = Math.max(0, Math.min(segs - 0.0001, (z + half) / cell));
    const ix = Math.floor(gx);
    const iz = Math.floor(gz);
    const u = gx - ix;
    const v = gz - iz;
    const x0 = ix * cell - half;
    const x1 = x0 + cell;
    const z0 = iz * cell - half;
    const z1 = z0 + cell;
    const hd = getTerrainHeightTs(x1, z0);
    const hb = getTerrainHeightTs(x0, z1);
    if (u + v <= 1) {
      const ha = getTerrainHeightTs(x0, z0);
      return ha + u * (hd - ha) + v * (hb - ha);
    }
    const hc = getTerrainHeightTs(x1, z1);
    return hc + (1 - u) * (hb - hc) + (1 - v) * (hd - hc);
  }
  public is_inside_lake(x: number, z: number): boolean {
    return isInsideLakeTs(x, z);
  }
  public is_near_water(x: number, z: number): boolean {
    const cfg = WORLD_CONFIG;
    const r1 = cfg.oasisRadius + 6;
    if ((x - cfg.oasisX) ** 2 + (z - cfg.oasisZ) ** 2 <= r1 * r1) return true;
    const r2 = cfg.highlandLakeRadius + 6;
    return (x - cfg.highlandLakeX) ** 2 + (z - cfg.highlandLakeZ) ** 2 <= r2 * r2;
  }
  public get_entity_ground_height(x: number, z: number): number {
    const gy = this.get_mesh_terrain_height(x, z);
    return this.is_inside_lake(x, z) ? Math.max(WORLD_CONFIG.waterLevel - 0.85, gy) : gy;
  }
  public resolve_player_pos(x: number, z: number, _r: number, outXyz: Float64Array): void {
    const lim = WORLD_CONFIG.islandLimit;
    const rx = Math.max(-lim, Math.min(lim, x));
    const rz = Math.max(-lim, Math.min(lim, z));
    outXyz[0] = rx;
    outXyz[1] = this.get_entity_ground_height(rx, rz);
    outXyz[2] = rz;
  }
  public resolve_entity_pos_3d(
    x: number,
    z: number,
    radius: number,
    _stepHeight: number,
    outXyz: Float64Array,
  ): void {
    this.resolve_player_pos(x, z, radius, outXyz);
  }
  public resolve_entity_pose_3d(
    x: number,
    z: number,
    rot: number,
    radius: number,
    stepHeight: number,
    halfLen: number,
    halfWidth: number,
    outPose: Float64Array,
  ): void {
    this.resolve_player_pos(x, z, radius, outPose);
    const tilt = new Float32Array(2);
    this.sample_surface_tilt(outPose[0], outPose[2], rot, halfLen, halfWidth, stepHeight, tilt);
    outPose[3] = tilt[0];
    outPose[4] = tilt[1];
  }
  public sample_surface_tilt(
    x: number,
    z: number,
    rot: number,
    halfLen: number,
    halfWidth: number,
    _stepHeight: number,
    outTilt: Float32Array,
  ): void {
    const len = Math.max(0.5, halfLen);
    const wid = Math.max(0.35, halfWidth);
    const s = Math.sin(rot);
    const c = Math.cos(rot);
    const hf = this.get_entity_ground_height(x + s * len, z + c * len);
    const hb = this.get_entity_ground_height(x - s * len, z - c * len);
    const hl = this.get_entity_ground_height(x + c * wid, z - s * wid);
    const hr = this.get_entity_ground_height(x - c * wid, z + s * wid);
    outTilt[0] = Math.max(-0.42, Math.min(0.42, -Math.atan2(hf - hb, 2 * len)));
    outTilt[1] = Math.max(-0.28, Math.min(0.28, Math.atan2(hl - hr, 2 * wid)));
  }
  public calc_growth_visual_scale(growth: number): number {
    return 0.17 + 1.15 * Math.max(0.3, Math.min(1.35, growth));
  }
  public build_terrain(): void {
    this.build_terrain_chunk(0, 0, 1);
  }
  public build_terrain_chunk(cx: number, cz: number, gridSize: number): void {
    const cfg = WORLD_CONFIG;
    const grid = Math.max(1, gridSize);
    const totalSegs = Math.max(grid, cfg.terrainSegments);
    const ixStart = Math.floor((cx * totalSegs) / grid);
    const ixEnd = Math.floor(((cx + 1) * totalSegs) / grid);
    const izStart = Math.floor((cz * totalSegs) / grid);
    const izEnd = Math.floor(((cz + 1) * totalSegs) / grid);
    const sx = Math.max(1, ixEnd - ixStart);
    const sz = Math.max(1, izEnd - izStart);
    const vx = sx + 1;
    const total = vx * (sz + 1);
    const half = cfg.terrainSize * 0.5;
    const step = cfg.terrainSize / totalSegs;
    const eps = step * 0.5;
    this.positions = new Float32Array(total * 3);
    this.normals = new Float32Array(total * 3);
    this.uvs = new Float32Array(total * 2);
    this.colors = new Float32Array(total * 3);
    this.indices = new Uint32Array(sx * sz * 6);
    let p = 0;
    let uIdx = 0;
    for (let iz = izStart; iz <= izEnd; iz++) {
      const z = iz * step - half;
      const v = iz / totalSegs;
      for (let ix = ixStart; ix <= ixEnd; ix++) {
        const x = ix * step - half;
        const u = ix / totalSegs;
        this.positions[p] = x;
        this.positions[p + 1] = getTerrainHeightTs(x, z);
        this.positions[p + 2] = z;
        const nx = getTerrainHeightTs(x - eps, z) - getTerrainHeightTs(x + eps, z);
        const ny = 2 * eps;
        const nz = getTerrainHeightTs(x, z - eps) - getTerrainHeightTs(x, z + eps);
        const inv = 1 / Math.max(1e-6, Math.hypot(nx, ny, nz));
        this.normals[p] = nx * inv;
        this.normals[p + 1] = ny * inv;
        this.normals[p + 2] = nz * inv;
        this.colors[p] = 0.48;
        this.colors[p + 1] = 0.62;
        this.colors[p + 2] = 0.42;
        this.uvs[uIdx++] = u;
        this.uvs[uIdx++] = v;
        p += 3;
      }
    }
    let idx = 0;
    for (let lz = 0; lz < sz; lz++) {
      for (let lx = 0; lx < sx; lx++) {
        const a = lz * vx + lx;
        const b = (lz + 1) * vx + lx;
        const c = (lz + 1) * vx + lx + 1;
        const d = lz * vx + lx + 1;
        this.indices[idx++] = a;
        this.indices[idx++] = b;
        this.indices[idx++] = d;
        this.indices[idx++] = b;
        this.indices[idx++] = c;
        this.indices[idx++] = d;
      }
    }
  }
  public take_terrain_positions(): Float32Array { return this.positions; }
  public take_terrain_normals(): Float32Array { return this.normals; }
  public take_terrain_uvs(): Float32Array { return this.uvs; }
  public take_terrain_colors(): Float32Array { return this.colors; }
  public take_terrain_indices(): Uint32Array { return this.indices; }
  public layer_capacity(): number { return 0; }
  public cull_props_frustum(): void {}
  public write_layer_near_matrices(): number { return 0; }
  public write_layer_far_matrices(): number { return 0; }
  public build_minimap_rgba(): Uint8Array | null { return null; }
  public simplify_env_mesh(): number { return 0; }
  public take_opt_positions(): Float32Array { return new Float32Array(0); }
  public take_opt_normals(): Float32Array { return new Float32Array(0); }
  public take_opt_uvs(): Float32Array { return new Float32Array(0); }
  public take_opt_indices(): Uint32Array { return new Uint32Array(0); }
  public prop_chunk_grid(): number { return 0; }
  public chunk_layer_count(): number { return 0; }
  public write_chunk_layer_matrices(): number { return 0; }
  public get_chunk_layer_bounds(): boolean { return false; }
}
```

### File: `web\src\engine\wasmTypes.ts` | Size: 3548 bytes | Ext: `.ts` | Mod: 2026-11-30 17:09:14
```typescript
export interface IWorldMathEngine {
  readonly isWasm: boolean;
  readonly hasMeshOpt: boolean;
  readonly hasMinimap: boolean;
  readonly hasStaticChunks: boolean;
  readonly hasPoseTilt: boolean;
  build_terrain(): void;
  build_terrain_chunk(cx: number, cz: number, gridSize: number): void;
  take_terrain_positions(): Float32Array;
  take_terrain_normals(): Float32Array;
  take_terrain_uvs(): Float32Array;
  take_terrain_colors(): Float32Array;
  take_terrain_indices(): Uint32Array;
  get_terrain_height(x: number, z: number): number;
  get_mesh_terrain_height(x: number, z: number): number;
  get_entity_ground_height(x: number, z: number): number;
  is_inside_lake(x: number, z: number): boolean;
  is_near_water(x: number, z: number): boolean;
  resolve_player_pos(x: number, z: number, radius: number, outXyz: Float64Array): void;
  resolve_entity_pos_3d(
    x: number,
    z: number,
    radius: number,
    stepHeight: number,
    outXyz: Float64Array,
  ): void;
  resolve_entity_pose_3d(
    x: number,
    z: number,
    rot: number,
    radius: number,
    stepHeight: number,
    halfLen: number,
    halfWidth: number,
    outPose: Float64Array,
  ): void;
  sample_surface_tilt(
    x: number,
    z: number,
    rot: number,
    halfLen: number,
    halfWidth: number,
    stepHeight: number,
    outTilt: Float32Array,
  ): void;
  calc_growth_visual_scale(growth: number): number;
  layer_capacity(layerId: number): number;
  cull_props_frustum(
    camX: number,
    camZ: number,
    frustumPlanes: Float32Array,
    treeNear: number,
    treeFar: number,
    rockNear: number,
    rockFar: number,
    detailMax: number,
    densityLimit: number,
  ): void;
  write_layer_near_matrices(layerId: number, dst: Float32Array): number;
  write_layer_far_matrices(layerId: number, dst: Float32Array): number;
  build_minimap_rgba(pxSize: number): Uint8Array | null;
  simplify_env_mesh(
    positions: Float32Array,
    normals: Float32Array,
    uvs: Float32Array,
    indices: Uint32Array,
    targetTris: number,
    alphaMask: boolean,
  ): number;
  take_opt_positions(): Float32Array;
  take_opt_normals(): Float32Array;
  take_opt_uvs(): Float32Array;
  take_opt_indices(): Uint32Array;
  prop_chunk_grid(): number;
  chunk_layer_count(cx: number, cz: number, layerId: number): number;
  write_chunk_layer_matrices(cx: number, cz: number, layerId: number, dst: Float32Array): number;
  get_chunk_layer_bounds(cx: number, cz: number, layerId: number, outBounds: Float32Array): boolean;
}
export type RawRustEngine = Partial<IWorldMathEngine> & {
  build_terrain: () => void;
  take_terrain_positions: () => Float32Array;
  take_terrain_normals: () => Float32Array;
  take_terrain_uvs: () => Float32Array;
  take_terrain_colors: () => Float32Array;
  take_terrain_indices: () => Uint32Array;
  get_terrain_height: (x: number, z: number) => number;
  get_mesh_terrain_height: (x: number, z: number) => number;
  get_entity_ground_height: (x: number, z: number) => number;
  is_inside_lake: (x: number, z: number) => boolean;
  is_near_water: (x: number, z: number) => boolean;
  resolve_player_pos: (x: number, z: number, r: number, out: Float64Array) => void;
  calc_growth_visual_scale: (g: number) => number;
  layer_capacity: (id: number) => number;
  cull_props?: (px: number, pz: number, tm: number, rm: number, dm: number, dl: number) => void;
  write_layer_matrices?: (layerId: number, dst: Float32Array) => number;
};
```

### File: `web\src\engine\world\atmosphereSystem.ts` | Size: 11819 bytes | Ext: `.ts` | Mod: 2026-11-30 19:14:08
```typescript
import * as THREE from "three";
import { clamp, float, max, mix, positionLocal, pow, uniform } from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import { getDinoSpec } from "../../config/species";
import type { GraphicsQuality, WeatherType } from "../../types";
import type { GameRenderer } from "../rendererFactory";
import type { ShadowCascadeSystem } from "./shadowCascades";
function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}
export class AtmosphereSystem {
  private readonly scene: THREE.Scene;
  private readonly fog: THREE.Fog;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly nvLight: THREE.PointLight;
  private readonly skyDome: THREE.Mesh;
  private readonly skyMat: MeshBasicNodeMaterial;
  private readonly uSkyHorizon = uniform(new THREE.Color(0.45, 0.61, 0.7));
  private readonly uSkyZenith = uniform(new THREE.Color(0.18, 0.42, 0.72));
  private readonly sunOrb: THREE.Group;
  private readonly moonOrb: THREE.Mesh;
  private readonly starField: THREE.Points;
  private readonly starMat: THREE.PointsMaterial;
  private readonly lightDirVec = new THREE.Vector3();
  private fogBlend = 0;
  private lightningFlash = 0;
  private nextLightningSec = 8;
  public effectiveFogEnd = 340;
  public dayFactor = 1;
  public stormBlend = 0;
  public nvStrength = 0;
  public readonly impostorLightTint = new THREE.Color(1, 1, 1);
  public readonly skyHorizonColor = new THREE.Color(0x739cb3);
  public readonly sunLightColor = new THREE.Color(0xfff0db);
  public readonly sunDirection = new THREE.Vector3(0.4, 0.85, 0.3);
  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.fog = new THREE.Fog(0x739cb3, 75, 220);
    scene.fog = this.fog;
    scene.background = new THREE.Color(0x739cb3);
    this.hemiLight = new THREE.HemisphereLight(0xdceeff, 0x3b4d38, 0.95);
    scene.add(this.hemiLight);
    this.nvLight = new THREE.PointLight(0xa6f5d1, 0, 55, 1.4);
    this.nvLight.visible = false;
    scene.add(this.nvLight);
    const { mesh: skyMesh, mat: skyMat } = this.createSkyDome();
    this.skyDome = skyMesh;
    this.skyMat = skyMat;
    scene.add(this.skyDome);
    this.sunOrb = new THREE.Group();
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(15, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff5d1, fog: false }),
    );
    const sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(27, 12, 10),
      new THREE.MeshBasicMaterial({
        color: 0xffdb8f,
        transparent: true,
        opacity: 0.24,
        fog: false,
        depthWrite: false,
      }),
    );
    this.sunOrb.add(sunCore, sunHalo);
    scene.add(this.sunOrb);
    this.moonOrb = new THREE.Mesh(
      new THREE.SphereGeometry(14, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xf2faff, fog: false }),
    );
    this.moonOrb.visible = false;
    scene.add(this.moonOrb);
    const { points, mat } = this.createStarfield();
    this.starField = points;
    this.starMat = mat;
    scene.add(this.starField);
  }
  private createSkyDome(): { mesh: THREE.Mesh; mat: MeshBasicNodeMaterial } {
    const geom = new THREE.SphereGeometry(580, 20, 12);
    const h = clamp(positionLocal.y.div(490.0), 0.0, 1.0);
    const g = pow(max(h, float(0.0001)), float(0.65));
    const mat = new MeshBasicNodeMaterial({
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      toneMapped: true,
    });
    mat.colorNode = mix(this.uSkyHorizon, this.uSkyZenith, g);
    const mesh = new THREE.Mesh(geom, mat);
    mesh.renderOrder = -10;
    return { mesh, mat };
  }
  private createStarfield(): {
    points: THREE.Points;
    mat: THREE.PointsMaterial;
  } {
    const count = 72;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const h1 = Math.abs(Math.sin(i * 12.9898 + 1.7) * 43758.545) % 1;
      const h2 = Math.abs(Math.sin(i * 78.233 + 3.1) * 29731.123) % 1;
      const theta = h1 * Math.PI * 2;
      const phi = 0.16 + h2 * 1.25;
      positions[i * 3] = Math.cos(phi) * Math.cos(theta) * 550;
      positions[i * 3 + 1] = Math.sin(phi) * 550;
      positions[i * 3 + 2] = Math.cos(phi) * Math.sin(theta) * 550;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xeef6ff,
      size: 2.5,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    const points = new THREE.Points(geom, mat);
    points.visible = false;
    return { points, mat };
  }
  public update(
    dt: number,
    elapsed: number,
    focusPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    shadows: ShadowCascadeSystem,
    worldTime: number,
    weather: WeatherType,
    quality: GraphicsQuality,
    brightness: number,
    nightVision: boolean,
    myModel: string,
    renderer: GameRenderer,
  ): void {
    const targetFog =
      weather === "fog" ? 1 : weather === "storm" ? 0.85 : weather === "rain" ? 0.55 : 0;
    const targetStorm =
      weather === "storm" ? 1 : weather === "rain" ? 0.55 : weather === "fog" ? 0.15 : 0;
    const blend = Math.min(1, dt * 0.7);
    this.fogBlend += (targetFog - this.fogBlend) * blend;
    this.stormBlend += (targetStorm - this.stormBlend) * blend;
    if (weather === "storm") {
      this.nextLightningSec -= dt;
      if (this.nextLightningSec <= 0) {
        this.lightningFlash = 1.0;
        this.nextLightningSec = 8 + Math.abs(Math.sin(elapsed * 17.31)) * 11;
      }
    }
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.8);
    }
    const sunAngle = (worldTime - 0.25) * Math.PI * 2;
    const sunH = Math.sin(sunAngle);
    const sunDirX = Math.cos(sunAngle) * 140;
    const sunDirY = sunH * 140;
    const day = Math.max(0, Math.min(1, (sunH + 0.1) / 0.48));
    const night = 1 - day;
    const twilight = 1 - Math.min(1, Math.abs(sunH) / 0.28);
    const nv = nightVision ? Math.max(0, Math.min(1, (night - 0.12) / 0.45)) : 0;
    this.dayFactor = day;
    this.nvStrength = nv;
    const nvRadius = getDinoSpec(myModel).diet === "carnivore" ? 55 : 42;
    const flash = this.lightningFlash;
    const storm = this.stormBlend;
    let horizon = lerp3([0.045, 0.09, 0.18], [0.56, 0.72, 0.8], day);
    let zenith = lerp3([0.015, 0.035, 0.09], [0.18, 0.42, 0.72], day);
    if (twilight > 0.08) {
      horizon = lerp3(horizon, [0.85, 0.46, 0.29], twilight * 0.56);
      zenith = lerp3(zenith, [0.24, 0.22, 0.44], twilight * 0.4);
    }
    if (storm > 0.01) {
      horizon = lerp3(horizon, [0.34, 0.4, 0.47], storm * (0.45 + day * 0.35));
      zenith = lerp3(zenith, [0.2, 0.26, 0.34], storm * (0.45 + day * 0.35));
    }
    if (nv > 0.01) {
      horizon = lerp3(horizon, [0.02, 0.08, 0.05], nv * 0.85);
      zenith = lerp3(zenith, [0.01, 0.04, 0.03], nv * 0.85);
    }
    if (flash > 0.01) {
      horizon = lerp3(horizon, [0.88, 0.94, 1.0], flash * 0.55);
      zenith = lerp3(zenith, [0.75, 0.86, 1.0], flash * 0.45);
    }
    this.fog.color.setRGB(horizon[0], horizon[1], horizon[2]);
    this.skyHorizonColor.setRGB(horizon[0], horizon[1], horizon[2]);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.setRGB(horizon[0], horizon[1], horizon[2]);
    }
    const fogCap = quality === "low" ? 340 : quality === "medium" ? 410 : 490;
    const normalStart = (45 + 65 * day) * (1 - this.fogBlend * 0.55);
    const normalEnd = Math.min(fogCap, (195 + 225 * day) * (1 - this.fogBlend * 0.5));
    this.fog.near = Math.max(12, normalStart + (nvRadius * 0.45 - normalStart) * nv);
    this.fog.far = Math.max(55, normalEnd + (nvRadius * 1.15 - normalEnd) * nv);
    this.effectiveFogEnd = this.fog.far;
    renderer.toneMappingExposure = Math.max(
      0.65,
      Math.min(2.4, brightness * (1 + nv * 0.25 + flash * 0.55)),
    );
    let sunCol: [number, number, number];
    let sunInt: number;
    if (day >= 0.22) {
      this.lightDirVec.set(-sunDirX * 0.5, -Math.max(36, sunDirY), -30).normalize();
      sunInt = (1.0 + day * 1.6) * (1 - storm * 0.55) + flash * 2.4;
      sunCol =
        flash > 0.2
          ? [0.88, 0.95, 1.0]
          : twilight > 0.18
            ? lerp3([1.0, 0.94, 0.85], [1.0, 0.72, 0.48], twilight * 0.7)
            : [1.0, 0.94, 0.85];
    } else {
      this.lightDirVec.set(sunDirX * 0.5, -Math.max(42, Math.abs(sunDirY)), 27.5).normalize();
      sunInt =
        0.5 * (0.75 + night * 0.25) * (1 - nv * 0.35) * (1 - storm * 0.4) + flash * 2.5;
      sunCol = [0.72, 0.83, 1.0];
    }
    this.sunLightColor.setRGB(sunCol[0], sunCol[1], sunCol[2]);
    this.sunDirection.copy(this.lightDirVec).negate();
    shadows.update(
      dt,
      camera,
      quality,
      this.lightDirVec,
      sunCol[0],
      sunCol[1],
      sunCol[2],
      sunInt,
    );
    const hemiInt = (0.4 + 0.65 * day) * (1 - storm * 0.28) + nv * 0.35 + flash * 0.7;
    this.hemiLight.intensity = hemiInt;
    const hc: [number, number, number] =
      nv > 0.25
        ? [0.65, 0.95, 0.82]
        : lerp3([0.32, 0.45, 0.68], [0.88, 0.93, 0.98], day);
    this.hemiLight.color.setRGB(hc[0], hc[1], hc[2]);
    const sunW = sunInt * 0.36;
    const hemiW = hemiInt * 0.58;
    this.impostorLightTint.setRGB(
      Math.min(1.5, sunCol[0] * sunW + hc[0] * hemiW),
      Math.min(1.5, sunCol[1] * sunW + hc[1] * hemiW),
      Math.min(1.5, sunCol[2] * sunW + hc[2] * hemiW),
    );
    this.nvLight.visible = nv > 0.02;
    if (this.nvLight.visible) {
      this.nvLight.position.set(focusPos.x, focusPos.y + 8.5, focusPos.z);
      this.nvLight.distance = nvRadius;
      this.nvLight.intensity = 65 * nv;
    }
    this.skyDome.position.set(focusPos.x, 0, focusPos.z);
    this.uSkyHorizon.value.setRGB(horizon[0], horizon[1], horizon[2]);
    this.uSkyZenith.value.setRGB(zenith[0], zenith[1], zenith[2]);
    this.sunOrb.visible = sunDirY > -20 && storm < 0.7;
    if (this.sunOrb.visible) {
      this.sunOrb.position.set(
        focusPos.x + sunDirX * 2.5,
        Math.max(12, sunDirY * 2.5),
        focusPos.z + 150,
      );
    }
    this.moonOrb.visible = -sunDirY > -18 && storm < 0.65;
    if (this.moonOrb.visible) {
      this.moonOrb.position.set(
        focusPos.x - sunDirX * 2.5,
        Math.max(36, -sunDirY * 2.5),
        focusPos.z - 137.5,
      );
    }
    const starAlpha = Math.max(0, Math.min(0.85, night * 0.85 * (1 - storm * 0.9)));
    this.starField.visible = starAlpha > 0.05;
    if (this.starField.visible) {
      this.starField.position.set(focusPos.x, 0, focusPos.z);
      this.starMat.opacity = starAlpha;
    }
  }
  public dispose(): void {
    this.scene.remove(
      this.hemiLight,
      this.nvLight,
      this.skyDome,
      this.sunOrb,
      this.moonOrb,
      this.starField,
    );
    this.skyDome.geometry.dispose();
    this.skyMat.dispose();
    for (const child of this.sunOrb.children) {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
      }
    }
    this.moonOrb.geometry.dispose();
    (this.moonOrb.material as THREE.Material).dispose();
    this.starField.geometry.dispose();
    this.starMat.dispose();
  }
}
```

### File: `web\src\engine\world\grassMaterial.ts` | Size: 5918 bytes | Ext: `.ts` | Mod: 2026-11-30 19:15:40
```typescript
import * as THREE from "three";
import {
  attribute,
  clamp,
  cos,
  float,
  length,
  max,
  mix,
  positionLocal,
  sin,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial, type Node } from "three/webgpu";
export const MAX_GRASS_TRAMPLERS = 5;
export interface GrassMaterialBundle {
  readonly material: MeshBasicNodeMaterial;
  readonly uTime: { value: number };
  readonly uWindStrength: { value: number };
  readonly uWindSpeed: { value: number };
  readonly uFocusPos: { value: THREE.Vector3 };
  readonly uLightTint: { value: THREE.Color };
  readonly uTramplers: ReadonlyArray<{ value: THREE.Vector4 }>;
}
/** Tạo cụm cỏ 2 lá bắt chéo (6 tam giác/cụm, không cần alphaTest -> 0% alpha overdraw). */
export function createGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const blades = [
    { angle: 0, height: 1.0, lean: 0.14, width: 0.16 },
    { angle: 1.08, height: 0.86, lean: -0.12, width: 0.14 },
  ];
  let baseVert = 0;
  for (const b of blades) {
    const c = Math.cos(b.angle);
    const s = Math.sin(b.angle);
    const hw = b.width * 0.5;
    const mw = hw * 0.62;
    const midY = b.height * 0.54;
    const midZ = b.lean * 0.42;
    const pts: Array<[number, number, number, number]> = [
      [-hw, 0, 0, 0],
      [hw, 0, 0, 0],
      [-mw, midY, midZ, 0.55],
      [mw, midY, midZ, 0.55],
      [0, b.height, b.lean, 1.0],
    ];
    for (const [lx, ly, lz, v] of pts) {
      positions.push(lx * c - lz * s, ly, lx * s + lz * c);
      uvs.push(0.5, v);
    }
    indices.push(
      baseVert,
      baseVert + 1,
      baseVert + 2,
      baseVert + 1,
      baseVert + 3,
      baseVert + 2,
      baseVert + 2,
      baseVert + 3,
      baseVert + 4,
    );
    baseVert += 5;
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}
/** Tạo NodeMaterial TSL cho cỏ: tự uốn theo gió/bão và rẽ lối khi khủng long đi qua (WebGPU & WebGL2). */
export function createInteractiveGrassMaterial(): GrassMaterialBundle {
  const uTime = uniform(0);
  const uWindStrength = uniform(0.24);
  const uWindSpeed = uniform(2.1);
  const uFocusPos = uniform(new THREE.Vector3());
  const uLightTint = uniform(new THREE.Color(1, 1, 1));
  const uTramplers = Array.from({ length: MAX_GRASS_TRAMPLERS }, () =>
    uniform(new THREE.Vector4(0, -999, 0, 0.001)),
  );
  // aGrassPos = (worldX, worldY, worldZ, scale), aGrassMeta = (yaw, tint01, visible01)
  const aPos = attribute("aGrassPos", "vec4");
  const aMeta = attribute("aGrassMeta", "vec3");
  const instPos = aPos.xyz;
  const h = uv().y;
  const bend = h.mul(h);
  // Làm mượt rìa 25m -> 31.5m để cỏ mọc lên êm ái, không bị bật đột ngột
  const distToFocus = length(
    vec2(instPos.x.sub(uFocusPos.x), instPos.z.sub(uFocusPos.z)),
  );
  const edgeT = clamp(distToFocus.sub(25.0).div(6.5), 0.0, 1.0);
  const edgeFade = float(1.0).sub(
    edgeT.mul(edgeT).mul(float(3.0).sub(edgeT.mul(2.0))),
  );
  const finalScale = aPos.w.mul(aMeta.z).mul(edgeFade);
  // Xoay cụm cỏ quanh trục Y theo góc ngẫu nhiên cố định
  const cosY = cos(aMeta.x);
  const sinY = sin(aMeta.x);
  const rotX = positionLocal.x.mul(cosY).sub(positionLocal.z.mul(sinY));
  const rotZ = positionLocal.x.mul(sinY).add(positionLocal.z.mul(cosY));
  // Tính lực rẽ cỏ & đè rạp từ 5 khủng long gần nhất
  let pushX: Node<"float"> = float(0.0);
  let pushZ: Node<"float"> = float(0.0);
  let flatten: Node<"float"> = float(0.0);
  for (const uDino of uTramplers) {
    const dx = instPos.x.sub(uDino.x);
    const dz = instPos.z.sub(uDino.z);
    const d = length(vec2(dx, dz));
    const rad = max(uDino.w, float(0.001));
    const t = clamp(d.sub(0.15).div(rad), 0.0, 1.0);
    const weight = float(1.0).sub(t.mul(t).mul(float(3.0).sub(t.mul(2.0))));
    const invD = float(1.0).div(max(d, float(0.08)));
    pushX = pushX.add(dx.mul(invD).mul(weight));
    pushZ = pushZ.add(dz.mul(invD).mul(weight));
    flatten = max(flatten, weight);
  }
  // Sóng gió hai tầng (mềm lúc trời quang, quật mạnh khi mưa bão)
  const windPhase = uTime
    .mul(uWindSpeed)
    .add(instPos.x.mul(0.22))
    .add(instPos.z.mul(0.18))
    .add(aMeta.y.mul(6.283));
  const windWave = sin(windPhase)
    .mul(0.65)
    .add(sin(windPhase.mul(2.3)).mul(0.35));
  const windCalm = float(1.0).sub(flatten.mul(0.75));
  const windX = windWave.mul(uWindStrength).mul(bend).mul(windCalm);
  const windZ = windWave.mul(uWindStrength.mul(0.45)).mul(bend).mul(windCalm);
  const tramplePush = finalScale.mul(0.95).mul(h);
  const squashY = float(1.0).sub(flatten.mul(0.72));
  const worldPos = instPos.add(
    vec3(
      rotX.mul(finalScale).add(windX).add(pushX.mul(tramplePush)),
      positionLocal.y.mul(finalScale).mul(squashY),
      rotZ.mul(finalScale).add(windZ).add(pushZ.mul(tramplePush)),
    ),
  );
  // Gradient AO tự nhiên: chân cỏ tối hòa mặt đất, ngọn cỏ sáng ánh nắng
  const rootColor = vec3(0.11, 0.21, 0.09);
  const tipColor = mix(vec3(0.31, 0.49, 0.19), vec3(0.45, 0.55, 0.22), aMeta.y);
  const material = new MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    fog: true,
    toneMapped: true,
  });
  material.positionNode = worldPos;
  material.colorNode = mix(rootColor, tipColor, h).mul(uLightTint);
  return {
    material,
    uTime,
    uWindStrength,
    uWindSpeed,
    uFocusPos,
    uLightTint,
    uTramplers,
  };
}
```

### File: `web\src\engine\world\grassSystem.ts` | Size: 7788 bytes | Ext: `.ts` | Mod: 2026-11-30 19:05:31
```typescript
import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import { playersMutable } from "../../store/mutableCache";
import type { GraphicsQuality, WeatherType } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  createGrassTuftGeometry,
  createInteractiveGrassMaterial,
  type GrassMaterialBundle,
  MAX_GRASS_TRAMPLERS,
} from "./grassMaterial";
const FIELD_SPAN = 64;
const HALF_SPAN = FIELD_SPAN * 0.5;
const MAX_TUFTS = 4800;
const QUALITY_COUNTS: Record<GraphicsQuality, number> = {
  low: 1600,
  medium: 3000,
  high: MAX_TUFTS,
};
// Dãy R2 chuẩn blue-noise: mọi tiền tố 0..N đều rải đều mặt đất, không vón cục hay kẻ ô
const R2_A1 = 0.7548776662466927;
const R2_A2 = 0.5698402909980532;
export class InteractiveGrassSystem {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly bundle: GrassMaterialBundle;
  private readonly geom: THREE.InstancedBufferGeometry;
  private readonly mesh: THREE.Mesh;
  private readonly baseX = new Float32Array(MAX_TUFTS);
  private readonly baseZ = new Float32Array(MAX_TUFTS);
  private readonly posScale = new Float32Array(MAX_TUFTS * 4);
  private readonly meta = new Float32Array(MAX_TUFTS * 3);
  private readonly posAttr: THREE.InstancedBufferAttribute;
  private readonly metaAttr: THREE.InstancedBufferAttribute;
  private lastWrapX = 99999;
  private lastWrapZ = 99999;
  private lastQuality: GraphicsQuality | null = null;
  private readonly nearestPool: Array<{
    x: number;
    y: number;
    z: number;
    r: number;
    distSq: number;
  }> = [];
  constructor(scene: THREE.Scene, math: IWorldMathEngine) {
    this.scene = scene;
    this.math = math;
    this.bundle = createInteractiveGrassMaterial();
    const baseTuft = createGrassTuftGeometry();
    this.geom = new THREE.InstancedBufferGeometry();
    this.geom.index = baseTuft.index;
    this.geom.setAttribute("position", baseTuft.getAttribute("position"));
    this.geom.setAttribute("uv", baseTuft.getAttribute("uv"));
    this.geom.instanceCount = QUALITY_COUNTS.low;
    for (let i = 0; i < MAX_TUFTS; i++) {
      const u = (0.5 + i * R2_A1) % 1;
      const v = (0.5 + i * R2_A2) % 1;
      this.baseX[i] = (u - 0.5) * FIELD_SPAN;
      this.baseZ[i] = (v - 0.5) * FIELD_SPAN;
      this.posScale[i * 4] = Number.NaN;
      this.posScale[i * 4 + 1] = 0;
      this.posScale[i * 4 + 2] = Number.NaN;
      this.posScale[i * 4 + 3] = 0.58 + ((i * 37) % 100) * 0.0052; // cao 0.58m .. 1.10m
      this.meta[i * 3] = ((i * 2.3999632) % (Math.PI * 2));
      this.meta[i * 3 + 1] = ((i * 73) % 100) / 100;
      this.meta[i * 3 + 2] = 0;
    }
    this.posAttr = new THREE.InstancedBufferAttribute(this.posScale, 4);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.metaAttr = new THREE.InstancedBufferAttribute(this.meta, 3);
    this.metaAttr.setUsage(THREE.DynamicDrawUsage);
    this.geom.setAttribute("aGrassPos", this.posAttr);
    this.geom.setAttribute("aGrassMeta", this.metaAttr);
    this.mesh = new THREE.Mesh(this.geom, this.bundle.material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.updateMatrix();
    this.scene.add(this.mesh);
  }
  private wrapFieldAround(
    cx: number,
    cz: number,
    activeCount: number,
    forceAll: boolean,
  ): void {
    const waterCut = WORLD_CONFIG.waterLevel + 0.18;
    const islandLim = WORLD_CONFIG.islandLimit - 6;
    let changed = false;
    for (let i = 0; i < activeCount; i++) {
      const bx = this.baseX[i];
      const bz = this.baseZ[i];
      const wx = bx + Math.round((cx - bx) / FIELD_SPAN) * FIELD_SPAN;
      const wz = bz + Math.round((cz - bz) / FIELD_SPAN) * FIELD_SPAN;
      const po = i * 4;
      if (!forceAll && this.posScale[po] === wx && this.posScale[po + 2] === wz) {
        continue;
      }
      changed = true;
      this.posScale[po] = wx;
      this.posScale[po + 2] = wz;
      const outOfBounds = Math.abs(wx) > islandLim || Math.abs(wz) > islandLim;
      if (outOfBounds || this.math.is_inside_lake(wx, wz)) {
        this.posScale[po + 1] = -20;
        this.meta[i * 3 + 2] = 0;
        continue;
      }
      const wy = this.math.get_mesh_terrain_height(wx, wz);
      const validTerrain = wy >= waterCut && wy <= 16.5;
      this.posScale[po + 1] = wy - 0.04;
      this.meta[i * 3 + 2] = validTerrain ? 1 : 0;
    }
    if (changed) {
      this.posAttr.clearUpdateRanges();
      this.posAttr.addUpdateRange(0, activeCount * 4);
      this.posAttr.needsUpdate = true;
      this.metaAttr.clearUpdateRanges();
      this.metaAttr.addUpdateRange(0, activeCount * 3);
      this.metaAttr.needsUpdate = true;
    }
  }
  private syncTramplers(focusPos: THREE.Vector3): void {
    const slots = this.bundle.uTramplers;
    const focusGround = this.math.get_mesh_terrain_height(focusPos.x, focusPos.z);
    const focusOnGround = Math.abs(focusPos.y - focusGround) < 4.5;
    let slotIdx = 0;
    if (focusOnGround) {
      slots[0].value.set(focusPos.x, focusPos.y, focusPos.z, 1.85);
      slotIdx = 1;
    }
    const pool = this.nearestPool;
    pool.length = 0;
    const maxDistSq = (HALF_SPAN + 4) * (HALF_SPAN + 4);
    for (const id in playersMutable) {
      const p = playersMutable[id];
      if (!p || p.isDead) continue;
      const dx = p.x - focusPos.x;
      const dz = p.z - focusPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq > maxDistSq) continue;
      if (focusOnGround && dSq < 0.85) {
        // Cập nhật bán kính rẽ cỏ chuẩn theo giai đoạn trưởng thành của người chơi
        slots[0].value.w = 1.05 + (p.growth ?? 0.6) * 1.15;
        continue;
      }
      pool.push({
        x: p.x,
        y: p.y ?? focusPos.y,
        z: p.z,
        r: 1.0 + (p.growth ?? 0.85) * 1.15,
        distSq: dSq,
      });
    }
    if (pool.length > 1) {
      pool.sort((a, b) => a.distSq - b.distSq);
    }
    for (let i = 0; i < pool.length && slotIdx < MAX_GRASS_TRAMPLERS; i++) {
      const d = pool[i];
      slots[slotIdx++].value.set(d.x, d.y, d.z, d.r);
    }
    while (slotIdx < MAX_GRASS_TRAMPLERS) {
      slots[slotIdx++].value.set(0, -999, 0, 0.001);
    }
  }
  public update(
    elapsed: number,
    focusPos: THREE.Vector3,
    weather: WeatherType,
    quality: GraphicsQuality,
    lightTint: THREE.Color,
  ): void {
    const activeCount = QUALITY_COUNTS[quality];
    const qualityChanged = quality !== this.lastQuality;
    if (qualityChanged) {
      this.lastQuality = quality;
      this.geom.instanceCount = activeCount;
    }
    const dx = focusPos.x - this.lastWrapX;
    const dz = focusPos.z - this.lastWrapZ;
    if (qualityChanged || dx * dx + dz * dz > 2.25) {
      this.lastWrapX = focusPos.x;
      this.lastWrapZ = focusPos.z;
      this.wrapFieldAround(focusPos.x, focusPos.z, activeCount, qualityChanged);
    }
    const isStorm = weather === "storm";
    const isRain = weather === "rain";
    this.bundle.uTime.value = elapsed;
    this.bundle.uWindStrength.value = isStorm ? 0.56 : isRain ? 0.36 : 0.22;
    this.bundle.uWindSpeed.value = isStorm ? 4.4 : isRain ? 3.0 : 2.0;
    this.bundle.uFocusPos.value.copy(focusPos);
    this.bundle.uLightTint.value.copy(lightTint);
    this.syncTramplers(focusPos);
  }
  public dispose(): void {
    this.scene.remove(this.mesh);
    this.geom.dispose();
    this.bundle.material.dispose();
  }
}
```

### File: `web\src\engine\world\meshCacheDb.ts` | Size: 4034 bytes | Ext: `.ts` | Mod: 2026-11-30 00:25:52
```typescript
import * as THREE from "three";
const DB_NAME = "dino-isle-mesh-cache-v1";
const DB_VERSION = 1;
const STORE_NAME = "geometries";
interface CachedGeometryRecord {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
}
let dbPromise: Promise<IDBDatabase | null> | null = null;
function openMeshDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") { resolve(null); return; }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE_NAME)) {
          req.result.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { db.close(); dbPromise = null; };
        resolve(db);
      };
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
  return dbPromise;
}
function toFloat32(
  attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined,
  itemSize: number,
): Float32Array {
  if (!attr || attr.count === 0) return new Float32Array(0);
  if (attr instanceof THREE.BufferAttribute && attr.array instanceof Float32Array) {
    return attr.array;
  }
  const out = new Float32Array(attr.count * itemSize);
  for (let i = 0; i < attr.count; i++) {
    const o = i * itemSize;
    out[o] = attr.getX(i);
    if (itemSize >= 2) out[o + 1] = attr.getY(i);
    if (itemSize >= 3) out[o + 2] = attr.getZ(i);
  }
  return out;
}
export async function getCachedSimplifiedGeometry(
  cacheKey: string,
): Promise<THREE.BufferGeometry | null> {
  try {
    const db = await openMeshDb();
    if (!db) return null;
    const rec = await new Promise<CachedGeometryRecord | null>((resolve) => {
      try {
        const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(cacheKey);
        req.onsuccess = () => resolve((req.result as CachedGeometryRecord | undefined) ?? null);
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
    if (
      !rec || !(rec.positions instanceof Float32Array) || !(rec.indices instanceof Uint32Array) ||
      rec.positions.length === 0 || rec.indices.length === 0
    ) return null;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(rec.positions, 3));
    if (rec.normals instanceof Float32Array && rec.normals.length > 0) {
      geom.setAttribute("normal", new THREE.BufferAttribute(rec.normals, 3));
    }
    if (rec.uvs instanceof Float32Array && rec.uvs.length > 0) {
      geom.setAttribute("uv", new THREE.BufferAttribute(rec.uvs, 2));
    }
    geom.setIndex(new THREE.BufferAttribute(rec.indices, 1));
    geom.computeBoundingSphere();
    geom.computeBoundingBox();
    return geom;
  } catch { return null; }
}
export async function saveCachedSimplifiedGeometry(
  cacheKey: string,
  geom: THREE.BufferGeometry,
): Promise<void> {
  try {
    const db = await openMeshDb();
    if (!db) return;
    const positions = toFloat32(geom.getAttribute("position"), 3);
    const idxAttr = geom.getIndex();
    if (positions.length === 0 || !idxAttr || idxAttr.count === 0) return;
    const rawIdx = idxAttr.array;
    const record: CachedGeometryRecord = {
      positions,
      normals: toFloat32(geom.getAttribute("normal"), 3),
      uvs: toFloat32(geom.getAttribute("uv"), 2),
      indices: rawIdx instanceof Uint32Array ? rawIdx : new Uint32Array(rawIdx),
    };
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(record, cacheKey);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      } catch { resolve(); }
    });
  } catch { /* Bỏ qua nếu trình duyệt chặn IndexedDB */ }
}
```

### File: `web\src\engine\world\meshSimplify.ts` | Size: 4420 bytes | Ext: `.ts` | Mod: 2026-11-30 00:23:54
```typescript
import * as THREE from "three";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  getCachedSimplifiedGeometry,
  saveCachedSimplifiedGeometry,
} from "./meshCacheDb";
/** Giải phóng các texture PBR (normal/roughness/ao) không dùng sau khi chuyển sang MeshLambertMaterial. */
export function disposeUnusedStandardMaps(
  mat: THREE.Material | THREE.Material[],
): void {
  const list = Array.isArray(mat) ? mat : [mat];
  for (const m of list) {
    if (!(m instanceof THREE.MeshStandardMaterial)) continue;
    const baseMap = m.map;
    if (m.normalMap && m.normalMap !== baseMap) m.normalMap.dispose();
    if (m.roughnessMap && m.roughnessMap !== baseMap) m.roughnessMap.dispose();
    if (m.metalnessMap && m.metalnessMap !== baseMap) m.metalnessMap.dispose();
    if (m.aoMap && m.aoMap !== baseMap) m.aoMap.dispose();
    if (m.bumpMap && m.bumpMap !== baseMap) m.bumpMap.dispose();
    m.dispose();
  }
}
export function getGeometryTriangleCount(geom: THREE.BufferGeometry): number {
  const pos = geom.getAttribute("position");
  if (!pos) return 0;
  return geom.index ? Math.floor(geom.index.count / 3) : Math.floor(pos.count / 3);
}
/** Rút gọn BufferGeometry (hỗ trợ cả InterleavedBufferAttribute của GLB) bằng lõi Rust WASM. */
export function simplifyGeometryWithWasm(
  math: IWorldMathEngine,
  srcGeom: THREE.BufferGeometry,
  targetTris: number,
  alphaMask: boolean,
): THREE.BufferGeometry {
  const origTris = getGeometryTriangleCount(srcGeom);
  if (!math.hasMeshOpt || origTris <= targetTris || targetTris <= 0) {
    return srcGeom;
  }
  const posAttr = srcGeom.getAttribute("position");
  const normAttr = srcGeom.getAttribute("normal");
  const uvAttr = srcGeom.getAttribute("uv");
  if (!posAttr || posAttr.count === 0) return srcGeom;
  const vertCount = posAttr.count;
  const positions = new Float32Array(vertCount * 3);
  const normals = normAttr ? new Float32Array(vertCount * 3) : new Float32Array(0);
  const uvs = uvAttr ? new Float32Array(vertCount * 2) : new Float32Array(0);
  for (let i = 0; i < vertCount; i++) {
    const o3 = i * 3;
    positions[o3] = posAttr.getX(i);
    positions[o3 + 1] = posAttr.getY(i);
    positions[o3 + 2] = posAttr.getZ(i);
    if (normAttr) {
      normals[o3] = normAttr.getX(i);
      normals[o3 + 1] = normAttr.getY(i);
      normals[o3 + 2] = normAttr.getZ(i);
    }
    if (uvAttr) {
      const o2 = i * 2;
      uvs[o2] = uvAttr.getX(i);
      uvs[o2 + 1] = uvAttr.getY(i);
    }
  }
  let indices: Uint32Array;
  if (srcGeom.index) {
    const raw = srcGeom.index.array;
    indices = new Uint32Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      indices[i] = raw[i];
    }
  } else {
    indices = new Uint32Array(vertCount);
    for (let i = 0; i < vertCount; i++) indices[i] = i;
  }
  const outTris = math.simplify_env_mesh(
    positions,
    normals,
    uvs,
    indices,
    targetTris,
    alphaMask,
  );
  if (outTris <= 0) return srcGeom;
  const outPos = math.take_opt_positions();
  const outNorm = math.take_opt_normals();
  const outUv = math.take_opt_uvs();
  const outIdx = math.take_opt_indices();
  if (outPos.length === 0 || outIdx.length === 0) return srcGeom;
  const outGeom = new THREE.BufferGeometry();
  outGeom.setAttribute("position", new THREE.BufferAttribute(outPos, 3));
  outGeom.setAttribute("normal", new THREE.BufferAttribute(outNorm, 3));
  outGeom.setAttribute("uv", new THREE.BufferAttribute(outUv, 2));
  outGeom.setIndex(new THREE.BufferAttribute(outIdx, 1));
  outGeom.computeBoundingSphere();
  outGeom.computeBoundingBox();
  return outGeom;
}
/** Rút gọn hình học qua Rust WASM kèm bộ nhớ đệm IndexedDB (tránh rút gọn lại từ lần tải sau). */
export async function simplifyGeometryCached(
  math: IWorldMathEngine,
  srcGeom: THREE.BufferGeometry,
  cacheKey: string,
  targetTris: number,
  alphaMask: boolean,
): Promise<THREE.BufferGeometry> {
  const origTris = getGeometryTriangleCount(srcGeom);
  if (origTris <= targetTris || targetTris <= 0) {
    return srcGeom;
  }
  const cached = await getCachedSimplifiedGeometry(cacheKey);
  if (cached) {
    return cached;
  }
  const simplified = simplifyGeometryWithWasm(
    math,
    srcGeom,
    targetTris,
    alphaMask,
  );
  if (simplified !== srcGeom) {
    void saveCachedSimplifiedGeometry(cacheKey, simplified);
  }
  return simplified;
}
```

### File: `web\src\engine\world\nightFireflies.ts` | Size: 7149 bytes | Ext: `.ts` | Mod: 2026-11-30 19:13:39
```typescript
import * as THREE from "three";
import {
  attribute,
  clamp,
  cos,
  float,
  length,
  mix,
  positionLocal,
  pow,
  sin,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import { WORLD_CONFIG } from "../../config/world";
import type { GraphicsQuality } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
const FIELD_SPAN = 56;
const MAX_FIREFLIES = 150;
const QUALITY_COUNTS: Record<GraphicsQuality, number> = {
  low: 55,
  medium: 95,
  high: MAX_FIREFLIES,
};
const R2_A1 = 0.7548776662466927;
const R2_A2 = 0.5698402909980532;
/**
 * Hệ thống đom đóm & bào tử phát sáng sinh học ban đêm (1 Draw Call, 0% CPU ban ngày).
 * Chạy 100% trên GPU bằng NodeMaterial TSL + AdditiveBlending.
 */
export class NightFirefliesSystem {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly geom: THREE.InstancedBufferGeometry;
  private readonly mat: MeshBasicNodeMaterial;
  private readonly mesh: THREE.Mesh;
  private readonly uTime = uniform(0);
  private readonly uNightAlpha = uniform(0);
  private readonly uCamRight = uniform(new THREE.Vector3(1, 0, 0));
  private readonly uCamUp = uniform(new THREE.Vector3(0, 1, 0));
  private readonly baseX = new Float32Array(MAX_FIREFLIES);
  private readonly baseZ = new Float32Array(MAX_FIREFLIES);
  private readonly posSize = new Float32Array(MAX_FIREFLIES * 4);
  private readonly posAttr: THREE.InstancedBufferAttribute;
  private lastWrapX = 99999;
  private lastWrapZ = 99999;
  private lastQuality: GraphicsQuality | null = null;
  constructor(scene: THREE.Scene, math: IWorldMathEngine) {
    this.scene = scene;
    this.math = math;
    const quad = new THREE.PlaneGeometry(1, 1);
    this.geom = new THREE.InstancedBufferGeometry();
    this.geom.index = quad.index;
    this.geom.setAttribute("position", quad.getAttribute("position"));
    this.geom.setAttribute("uv", quad.getAttribute("uv"));
    this.geom.instanceCount = QUALITY_COUNTS.low;
    const meta = new Float32Array(MAX_FIREFLIES * 3);
    for (let i = 0; i < MAX_FIREFLIES; i++) {
      const u = (0.5 + i * R2_A1) % 1;
      const v = (0.5 + i * R2_A2) % 1;
      this.baseX[i] = (u - 0.5) * FIELD_SPAN;
      this.baseZ[i] = (v - 0.5) * FIELD_SPAN;
      this.posSize[i * 4] = Number.NaN;
      this.posSize[i * 4 + 1] = 0;
      this.posSize[i * 4 + 2] = Number.NaN;
      this.posSize[i * 4 + 3] = 0.24 + ((i * 29) % 100) * 0.0026; // kích thước 0.24m..0.50m
      meta[i * 3] = ((i * 3.17) % (Math.PI * 2));       // phase
      meta[i * 3 + 1] = 0.9 + ((i * 53) % 100) * 0.014; // tốc độ bay/chớp
      meta[i * 3 + 2] = ((i * 71) % 100) / 100;         // pha màu vàng-lục / ngọc
    }
    this.posAttr = new THREE.InstancedBufferAttribute(this.posSize, 4);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    const metaAttr = new THREE.InstancedBufferAttribute(meta, 3);
    metaAttr.setUsage(THREE.StaticDrawUsage);
    this.geom.setAttribute("aFlyPosSize", this.posAttr);
    this.geom.setAttribute("aFlyMeta", metaAttr);
    const aPos = attribute("aFlyPosSize", "vec4");
    const aMeta = attribute("aFlyMeta", "vec3");
    const t = this.uTime.mul(aMeta.y).add(aMeta.x);
    const drift = vec3(
      sin(t.mul(0.85)).mul(1.15),
      sin(t.mul(1.35)).mul(0.55),
      cos(t.mul(0.78)).mul(1.15),
    );
    const pulse = sin(t.mul(2.4)).mul(0.4).add(0.6);
    const size = aPos.w.mul(float(0.75).add(pulse.mul(0.35)));
    const center = aPos.xyz.add(drift);
    const worldPos = center
      .add(this.uCamRight.mul(positionLocal.x.mul(size)))
      .add(this.uCamUp.mul(positionLocal.y.mul(size)));
    const distCenter = length(uv().sub(vec2(0.5, 0.5))).mul(2.0);
    const softGlow = pow(clamp(float(1.0).sub(distCenter), 0.0, 1.0), float(2.4));
    const glowColor = mix(vec3(0.65, 0.96, 0.35), vec3(1.0, 0.88, 0.38), aMeta.z);
    this.mat = new MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: true,
      toneMapped: false,
    });
    this.mat.positionNode = worldPos;
    this.mat.colorNode = glowColor.mul(1.35);
    this.mat.opacityNode = softGlow.mul(pulse).mul(this.uNightAlpha);
    this.mesh = new THREE.Mesh(this.geom, this.mat);
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.updateMatrix();
    this.mesh.renderOrder = 6;
    this.scene.add(this.mesh);
  }
  private wrapFieldAround(cx: number, cz: number, count: number, forceAll: boolean): void {
    const islandLim = WORLD_CONFIG.islandLimit - 8;
    let changed = false;
    for (let i = 0; i < count; i++) {
      const bx = this.baseX[i];
      const bz = this.baseZ[i];
      const wx = bx + Math.round((cx - bx) / FIELD_SPAN) * FIELD_SPAN;
      const wz = bz + Math.round((cz - bz) / FIELD_SPAN) * FIELD_SPAN;
      const po = i * 4;
      if (!forceAll && this.posSize[po] === wx && this.posSize[po + 2] === wz) {
        continue;
      }
      changed = true;
      this.posSize[po] = wx;
      this.posSize[po + 2] = wz;
      if (Math.abs(wx) > islandLim || Math.abs(wz) > islandLim) {
        this.posSize[po + 1] = -30;
        continue;
      }
      const gy = this.math.get_entity_ground_height(wx, wz);
      const floatH = 0.75 + ((i * 43) % 100) * 0.028; // lơ lửng cao 0.75m .. 3.55m
      this.posSize[po + 1] = gy + floatH;
    }
    if (changed) {
      this.posAttr.clearUpdateRanges();
      this.posAttr.addUpdateRange(0, count * 4);
      this.posAttr.needsUpdate = true;
    }
  }
  public update(
    elapsed: number,
    focusPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    dayFactor: number,
    stormBlend: number,
    quality: GraphicsQuality,
  ): void {
    const nightAlpha = Math.max(
      0,
      Math.min(0.95, (1 - dayFactor * 2.0) * (1 - stormBlend * 0.85)),
    );
    if (nightAlpha <= 0.02) {
      this.mesh.visible = false;
      return;
    }
    this.mesh.visible = true;
    const activeCount = QUALITY_COUNTS[quality];
    const qualityChanged = quality !== this.lastQuality;
    if (qualityChanged) {
      this.lastQuality = quality;
      this.geom.instanceCount = activeCount;
    }
    const dx = focusPos.x - this.lastWrapX;
    const dz = focusPos.z - this.lastWrapZ;
    if (qualityChanged || dx * dx + dz * dz > 16) {
      this.lastWrapX = focusPos.x;
      this.lastWrapZ = focusPos.z;
      this.wrapFieldAround(focusPos.x, focusPos.z, activeCount, qualityChanged);
    }
    const e = camera.matrixWorld.elements;
    this.uCamRight.value.set(e[0], e[1], e[2]);
    this.uCamUp.value.set(e[4], e[5], e[6]);
    this.uTime.value = elapsed;
    this.uNightAlpha.value = nightAlpha;
  }
  public dispose(): void {
    this.scene.remove(this.mesh);
    this.geom.dispose();
    this.mat.dispose();
  }
}
```

### File: `web\src\engine\world\propInstancer.ts` | Size: 10309 bytes | Ext: `.ts` | Mod: 2026-11-30 18:56:57
```typescript
import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { WORLD_CONFIG } from "../../config/world";
import type { GraphicsQuality } from "../../types";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  createStaticChunkMesh,
  disposePreparedLayerAssets,
  type PreparedLayerAssets,
  prepareLayerSubMeshes,
} from "./propLayerBuilder";
import {
  type LayerConfig,
  PROP_LAYER_CONFIGS,
  QUALITY_LOD_SETTINGS,
} from "./propLayerConfig";
import {
  type BakedTreeImpostor,
  createImpostorChunkMesh,
} from "./treeImpostorBaker";
interface ChunkLayerEntry {
  layerId: number;
  near: THREE.InstancedMesh[];
  far: THREE.Mesh[];
}
interface StaticChunkCell {
  cx: number;
  cz: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  layers: ChunkLayerEntry[];
}
const BOUNDS_PADDING_M = 8;
function setVisibility(list: THREE.Mesh[], visible: boolean): void {
  for (const m of list) {
    if (m.visible !== visible) m.visible = visible;
  }
}
export class PropInstancer {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly loader: GLTFLoader;
  private readonly renderer: GameRenderer;
  private readonly chunkCells: StaticChunkCell[] = [];
  private readonly impostors: BakedTreeImpostor[] = [];
  private readonly gridSize: number;
  private readonly timers: number[] = [];
  private readonly boundsBuf = new Float32Array(6);
  private disposed = false;
  private dirty = true;
  private lastQuality: GraphicsQuality;
  private lastFogEnd = -9999;
  private readonly lastCamPos = new THREE.Vector3(99999, 0, 99999);
  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
    renderer: GameRenderer,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.math = math;
    this.loader = loader;
    this.renderer = renderer;
    this.lastQuality = initialQuality;
    this.gridSize = Math.max(0, math.prop_chunk_grid());
    if (this.gridSize > 0) {
      const limit = Math.max(1, WORLD_CONFIG.islandLimit);
      const span = (limit * 2) / this.gridSize;
      for (let cz = 0; cz < this.gridSize; cz++) {
        const minZ = cz * span - limit;
        for (let cx = 0; cx < this.gridSize; cx++) {
          const minX = cx * span - limit;
          this.chunkCells.push({
            cx,
            cz,
            minX,
            maxX: minX + span,
            minZ,
            maxZ: minZ + span,
            layers: [],
          });
        }
      }
      this.scheduleLayers();
    }
  }
  private scheduleLayers(): void {
    for (const cfg of PROP_LAYER_CONFIGS) {
      const id = window.setTimeout(() => {
        if (!this.disposed) void this.loadLayer(cfg);
      }, cfg.stageDelayMs);
      this.timers.push(id);
    }
  }
  private async loadLayer(cfg: LayerConfig): Promise<void> {
    if (this.math.layer_capacity(cfg.layerId) <= 0) return;
    let assets: PreparedLayerAssets = { subMeshes: [], impostor: null };
    try {
      const gltf = await this.loader.loadAsync(cfg.url);
      if (this.disposed) return;
      assets = await prepareLayerSubMeshes(
        gltf.scene,
        cfg,
        this.math,
        this.renderer,
        () => this.disposed,
      );
      if (this.disposed || assets.subMeshes.length === 0) {
        disposePreparedLayerAssets(assets);
        return;
      }
      const allowShadow = this.lastQuality !== "low";
      const isRock = cfg.layerId === 0 || cfg.layerId === 1;
      const isDetail = cfg.layerId >= 4;
      const castShadow = allowShadow && !isDetail;
      const receiveShadow = allowShadow && isRock;
      let mountedChunks = 0;
      for (const cell of this.chunkCells) {
        const count = this.math.chunk_layer_count(cell.cx, cell.cz, cfg.layerId);
        if (count <= 0) continue;
        const matrixBuf = new Float32Array(count * 16);
        const written = this.math.write_chunk_layer_matrices(
          cell.cx,
          cell.cz,
          cfg.layerId,
          matrixBuf,
        );
        if (written <= 0) continue;
        const chunkBox = new THREE.Box3();
        if (this.math.get_chunk_layer_bounds(cell.cx, cell.cz, cfg.layerId, this.boundsBuf)) {
          chunkBox.min.set(this.boundsBuf[0], this.boundsBuf[1], this.boundsBuf[2]);
          chunkBox.max.set(this.boundsBuf[3], this.boundsBuf[4], this.boundsBuf[5]);
        } else {
          chunkBox.min.set(cell.minX, -30, cell.minZ);
          chunkBox.max.set(cell.maxX, 60, cell.maxZ);
        }
        const chunkSphere = new THREE.Sphere();
        chunkBox.getBoundingSphere(chunkSphere);
        chunkSphere.radius += BOUNDS_PADDING_M;
        chunkBox.expandByScalar(BOUNDS_PADDING_M);
        const nears: THREE.InstancedMesh[] = [];
        const fars: THREE.Mesh[] = [];
        for (const sub of assets.subMeshes) {
          const nearInst = createStaticChunkMesh(
            sub.nearGeom,
            sub.material,
            written,
            matrixBuf,
            chunkBox,
            chunkSphere,
            castShadow,
            receiveShadow,
          );
          this.scene.add(nearInst);
          nears.push(nearInst);
          if (!assets.impostor && sub.farGeom) {
            const farInst = createStaticChunkMesh(
              sub.farGeom,
              sub.material,
              written,
              matrixBuf,
              chunkBox,
              chunkSphere,
              false,
              false,
            );
            this.scene.add(farInst);
            fars.push(farInst);
          }
        }
        if (assets.impostor) {
          const impMesh = createImpostorChunkMesh(
            assets.impostor,
            written,
            matrixBuf,
            chunkBox,
            chunkSphere,
          );
          this.scene.add(impMesh);
          fars.push(impMesh);
        }
        cell.layers.push({ layerId: cfg.layerId, near: nears, far: fars });
        mountedChunks++;
      }
      if (mountedChunks === 0) {
        disposePreparedLayerAssets(assets);
      } else {
        if (assets.impostor) this.impostors.push(assets.impostor);
        this.dirty = true;
      }
    } catch (err) {
      disposePreparedLayerAssets(assets);
      console.warn(`[PropInstancer] Không tải được ${cfg.url}:`, err);
    }
  }
  public syncImpostorLighting(lightTint: THREE.Color): void {
    for (const imp of this.impostors) {
      imp.lightTintUniform.value.copy(lightTint);
    }
  }
  public update(
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    effectiveFogEnd: number,
  ): void {
    if (this.chunkCells.length === 0) return;
    const qualityChanged = quality !== this.lastQuality;
    const fogChanged = Math.abs(effectiveFogEnd - this.lastFogEnd) > 10;
    const movedSq = camera.position.distanceToSquared(this.lastCamPos);
    if (!this.dirty && !qualityChanged && !fogChanged && movedSq <= 16) return;
    this.dirty = false;
    this.lastQuality = quality;
    this.lastFogEnd = effectiveFogEnd;
    this.lastCamPos.copy(camera.position);
    if (qualityChanged) {
      const allowShadow = quality !== "low";
      for (const cell of this.chunkCells) {
        for (const entry of cell.layers) {
          const isRock = entry.layerId === 0 || entry.layerId === 1;
          const isDetail = entry.layerId >= 4;
          for (const inst of entry.near) {
            inst.castShadow = allowShadow && !isDetail;
            inst.receiveShadow = allowShadow && isRock;
          }
        }
      }
    }
    const qs = QUALITY_LOD_SETTINGS[quality];
    const fogCap = Math.max(70, effectiveFogEnd + 22);
    const treeFar = Math.min(qs.treeFar, fogCap);
    const rockFar = Math.min(qs.rockFar, fogCap);
    const treeNear = Math.min(qs.treeNear, treeFar);
    const rockNear = Math.min(qs.rockNear, rockFar);
    const detailDist = qs.detailDist > 0 ? Math.min(qs.detailDist, fogCap * 0.8) : 0;
    const camX = camera.position.x;
    const camZ = camera.position.z;
    for (const cell of this.chunkCells) {
      const dx = camX < cell.minX ? cell.minX - camX : camX > cell.maxX ? camX - cell.maxX : 0;
      const dz = camZ < cell.minZ ? cell.minZ - camZ : camZ > cell.maxZ ? camZ - cell.maxZ : 0;
      const distToChunkEdge = Math.hypot(dx, dz);
      for (const entry of cell.layers) {
        const isRock = entry.layerId === 0 || entry.layerId === 1;
        const isDetail = entry.layerId >= 4;
        const nearDist = isDetail ? detailDist : isRock ? rockNear : treeNear;
        const farDist = isDetail ? detailDist : isRock ? rockFar : treeFar;
        if (distToChunkEdge > farDist) {
          setVisibility(entry.near, false);
          setVisibility(entry.far, false);
        } else if (distToChunkEdge <= nearDist || entry.far.length === 0) {
          setVisibility(entry.near, true);
          setVisibility(entry.far, false);
        } else {
          setVisibility(entry.near, false);
          setVisibility(entry.far, true);
        }
      }
    }
  }
  public dispose(): void {
    this.disposed = true;
    for (const id of this.timers) window.clearTimeout(id);
    this.timers.length = 0;
    const disposedGeoms = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedMaps = new Set<THREE.Texture>();
    for (const cell of this.chunkCells) {
      for (const entry of cell.layers) {
        for (const m of [...entry.near, ...entry.far]) {
          this.scene.remove(m);
          if (!disposedGeoms.has(m.geometry)) {
            disposedGeoms.add(m.geometry);
            m.geometry.dispose();
          }
          const mat = m.material as THREE.Material;
          if (!disposedMats.has(mat)) {
            disposedMats.add(mat);
            if (mat instanceof THREE.MeshLambertMaterial && mat.map && !disposedMaps.has(mat.map)) {
              disposedMaps.add(mat.map);
              mat.map.dispose();
            }
            mat.dispose();
          }
        }
      }
      cell.layers.length = 0;
    }
    for (const imp of this.impostors) {
      imp.renderTarget.dispose();
    }
    this.impostors.length = 0;
    this.chunkCells.length = 0;
  }
}
```

### File: `web\src\engine\world\propLayerBuilder.ts` | Size: 6824 bytes | Ext: `.ts` | Mod: 2026-11-30 18:56:46
```typescript
import * as THREE from "three";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  disposeUnusedStandardMaps,
  getGeometryTriangleCount,
  simplifyGeometryCached,
} from "./meshSimplify";
import type { LayerConfig } from "./propLayerConfig";
import { bindShadowMaterial } from "./shadowCascades";
import { type BakedTreeImpostor, bakeTreeImpostor } from "./treeImpostorBaker";
export interface PreparedSubMesh {
  nearGeom: THREE.BufferGeometry;
  farGeom: THREE.BufferGeometry | null;
  material: THREE.MeshLambertMaterial;
}
export interface PreparedLayerAssets {
  subMeshes: PreparedSubMesh[];
  impostor: BakedTreeImpostor | null;
}
const EXCLUDED_KEYWORDS = [
  "human", "man", "person", "character", "figure", "scale", "ref", "dummy", "mannequin",
];
function isExcludedMesh(name: string): boolean {
  const low = name.toLowerCase();
  return EXCLUDED_KEYWORDS.some((k) => low.includes(k));
}
export function disposePreparedLayerAssets(assets: PreparedLayerAssets): void {
  const mats = new Set<THREE.Material>();
  for (const item of assets.subMeshes) {
    item.nearGeom.dispose();
    item.farGeom?.dispose();
    if (!mats.has(item.material)) {
      mats.add(item.material);
      item.material.map?.dispose();
      item.material.dispose();
    }
  }
  if (assets.impostor) {
    assets.impostor.material.dispose();
    assets.impostor.renderTarget.dispose();
  }
}
export function createStaticChunkMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  count: number,
  matrices: Float32Array,
  box: THREE.Box3,
  sphere: THREE.Sphere,
  castShadow: boolean,
  receiveShadow: boolean,
): THREE.InstancedMesh {
  const inst = new THREE.InstancedMesh(geometry, material, count);
  (inst.instanceMatrix.array as Float32Array).set(matrices.subarray(0, count * 16));
  inst.count = count;
  inst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  inst.instanceMatrix.needsUpdate = true;
  inst.matrixAutoUpdate = false;
  inst.updateMatrix();
  inst.boundingBox = box.clone();
  inst.boundingSphere = sphere.clone();
  inst.frustumCulled = true;
  inst.castShadow = castShadow;
  inst.receiveShadow = receiveShadow;
  inst.visible = false;
  return inst;
}
export async function prepareLayerSubMeshes(
  gltfScene: THREE.Group,
  cfg: LayerConfig,
  math: IWorldMathEngine,
  renderer: GameRenderer,
  isDisposed: () => boolean,
): Promise<PreparedLayerAssets> {
  gltfScene.updateMatrixWorld(true);
  const keptMeshes: THREE.Mesh[] = [];
  gltfScene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
    if (isExcludedMesh(obj.name) || isExcludedMesh(obj.parent?.name || "")) return;
    const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (
      (srcMat instanceof THREE.MeshStandardMaterial && !srcMat.map) ||
      (cfg.maxSubMeshes && keptMeshes.length >= cfg.maxSubMeshes)
    ) {
      disposeUnusedStandardMaps(obj.material);
      obj.geometry.dispose();
      return;
    }
    keptMeshes.push(obj);
  });
  const anchorBox = new THREE.Box3();
  const trunkBox = new THREE.Box3();
  let hasTrunkBox = false;
  for (const obj of keptMeshes) {
    const box = new THREE.Box3().setFromObject(obj);
    anchorBox.union(box);
    if (cfg.layerId === 2 && obj.name.toLowerCase().includes("tree")) {
      trunkBox.union(box);
      hasTrunkBox = true;
    }
  }
  let offsetX = 0;
  let offsetY = 0;
  let offsetZ = 0;
  if (!anchorBox.isEmpty()) {
    const refBox = hasTrunkBox ? trunkBox : anchorBox;
    offsetX = -(refBox.min.x + refBox.max.x) * 0.5;
    offsetZ = -(refBox.min.z + refBox.max.z) * 0.5;
    offsetY = -refBox.min.y;
  }
  const isRockLayer = cfg.layerId === 0 || cfg.layerId === 1;
  const isTreeLayer = cfg.layerId === 2 || cfg.layerId === 3;
  const subMeshes: PreparedSubMesh[] = [];
  for (let meshIdx = 0; meshIdx < keptMeshes.length; meshIdx++) {
    const obj = keptMeshes[meshIdx];
    const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    const std = srcMat as THREE.MeshStandardMaterial;
    const baseGeom = obj.geometry.clone();
    baseGeom.applyMatrix4(obj.matrixWorld);
    if (offsetX !== 0 || offsetY !== 0 || offsetZ !== 0) {
      baseGeom.translate(offsetX, offsetY, offsetZ);
    }
    baseGeom.deleteAttribute("tangent");
    baseGeom.computeBoundingBox();
    if (isRockLayer && baseGeom.boundingBox) {
      const b = baseGeom.boundingBox;
      const halfX = Math.max(0.01, (b.max.x - b.min.x) * 0.5);
      const halfZ = Math.max(0.01, (b.max.z - b.min.z) * 0.5);
      const heightY = Math.max(0.01, b.max.y - b.min.y);
      baseGeom.scale(1 / halfX, 1 / heightY, 1 / halfZ);
      baseGeom.computeBoundingBox();
    }
    const map = std.map ?? null;
    if (map) map.anisotropy = 1;
    const useLeafMask = cfg.alphaMask && (std.alphaTest > 0 || std.transparent);
    const material = new THREE.MeshLambertMaterial({
      color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
      map,
      side: useLeafMask || isRockLayer ? THREE.DoubleSide : THREE.FrontSide,
    });
    if (useLeafMask && map) {
      material.alphaTest = cfg.alphaCutoff;
      material.transparent = false;
    }
    bindShadowMaterial(material);
    const nearGeom = await simplifyGeometryCached(
      math,
      baseGeom,
      `${cfg.url}:${meshIdx}:${cfg.nearTargetTris}:v3`,
      cfg.nearTargetTris,
      useLeafMask,
    );
    let farGeom: THREE.BufferGeometry | null = null;
    if (!isDisposed() && !isTreeLayer && cfg.farTargetTris > 0) {
      const candidate = await simplifyGeometryCached(
        math,
        baseGeom,
        `${cfg.url}:${meshIdx}:${cfg.farTargetTris}:v3`,
        cfg.farTargetTris,
        useLeafMask,
      );
      if (
        candidate !== nearGeom &&
        getGeometryTriangleCount(candidate) < getGeometryTriangleCount(nearGeom)
      ) {
        farGeom = candidate;
      } else if (candidate !== nearGeom && candidate !== baseGeom) {
        candidate.dispose();
      }
    }
    if (nearGeom !== baseGeom && farGeom !== baseGeom) baseGeom.dispose();
    disposeUnusedStandardMaps(obj.material);
    obj.geometry.dispose();
    if (isDisposed()) {
      nearGeom.dispose();
      farGeom?.dispose();
      material.map?.dispose();
      material.dispose();
      disposePreparedLayerAssets({ subMeshes, impostor: null });
      return { subMeshes: [], impostor: null };
    }
    subMeshes.push({ nearGeom, farGeom, material });
  }
  let impostor: BakedTreeImpostor | null = null;
  if (isTreeLayer && subMeshes.length > 0 && !isDisposed()) {
    impostor = bakeTreeImpostor(
      renderer,
      subMeshes.map((s) => ({ geometry: s.nearGeom, material: s.material })),
    );
  }
  return { subMeshes, impostor };
}
```

### File: `web\src\engine\world\propLayerConfig.ts` | Size: 2050 bytes | Ext: `.ts` | Mod: 2026-11-30 01:16:03
```typescript
import envManifest from "../../../../shared/env_manifest.json";
import type { GraphicsQuality } from "../../types";
export interface LayerConfig {
  layerId: number;
  url: string;
  alphaMask: boolean;
  alphaCutoff: number;
  stageDelayMs: number;
  nearTargetTris: number;
  farTargetTris: number;
  maxSubMeshes?: number;
}
export interface QualityLodConfig {
  treeNear: number;
  treeFar: number;
  rockNear: number;
  rockFar: number;
  detailDist: number;
}
export const PROP_LAYER_CONFIGS: LayerConfig[] = [
  {
    layerId: 0,
    url: `/${envManifest.rockMossSet}`,
    alphaMask: false,
    alphaCutoff: 0,
    stageDelayMs: 30,
    nearTargetTris: 1600,
    farTargetTris: 500,
    maxSubMeshes: 1,
  },
  {
    layerId: 1,
    url: `/${envManifest.rockPittedMossy}`,
    alphaMask: false,
    alphaCutoff: 0,
    stageDelayMs: 90,
    nearTargetTris: 1600,
    farTargetTris: 500,
    maxSubMeshes: 1,
  },
  {
    layerId: 2,
    url: `/${envManifest.spruceTree}`,
    alphaMask: true,
    alphaCutoff: 0.42,
    stageDelayMs: 180,
    nearTargetTris: 4600,
    farTargetTris: 1600,
  },
  {
    layerId: 3,
    url: `/${envManifest.pineSapling}`,
    alphaMask: true,
    alphaCutoff: 0.42,
    stageDelayMs: 300,
    nearTargetTris: 5200,
    farTargetTris: 1800,
  },
  {
    layerId: 4,
    url: `/${envManifest.fern}`,
    alphaMask: true,
    alphaCutoff: 0.42,
    stageDelayMs: 450,
    nearTargetTris: 1500,
    farTargetTris: 0,
  },
  {
    layerId: 5,
    url: `/${envManifest.weed}`,
    alphaMask: true,
    alphaCutoff: 0.42,
    stageDelayMs: 600,
    nearTargetTris: 1600,
    farTargetTris: 0,
  },
];
export const QUALITY_LOD_SETTINGS: Record<GraphicsQuality, QualityLodConfig> = {
  low: {
    treeNear: 85,
    treeFar: 230,
    rockNear: 75,
    rockFar: 210,
    detailDist: 75,
  },
  medium: {
    treeNear: 135,
    treeFar: 310,
    rockNear: 110,
    rockFar: 270,
    detailDist: 120,
  },
  high: {
    treeNear: 195,
    treeFar: 400,
    rockNear: 160,
    rockFar: 350,
    detailDist: 175,
  },
};
```

### File: `web\src\engine\world\shadowCascades.ts` | Size: 4839 bytes | Ext: `.ts` | Mod: 2026-11-30 18:59:24
```typescript
import * as THREE from "three";
import { CSMShadowNode } from "three/examples/jsm/csm/CSMShadowNode.js";
import type { GraphicsQuality } from "../../types";
/**
 * Giữ lại để tương thích ngược với các module cũ:
 * Với WebGPURenderer + CSMShadowNode, mọi vật liệu nhận sáng tự động ăn bóng đa tầng không cần vá GLSL.
 */
export function bindShadowMaterial(
  _mat: THREE.Material | THREE.Material[] | null | undefined,
): void {
  // No-op trên kiến trúc NodeMaterial / CSMShadowNode
}
export function bindShadowObject(_root: THREE.Object3D): void {
  // No-op trên kiến trúc NodeMaterial / CSMShadowNode
}
function shadowConfigFor(quality: GraphicsQuality): {
  mapSize: number;
  maxFar: number;
} {
  if (quality === "high") return { mapSize: 1536, maxFar: 195 };
  if (quality === "medium") return { mapSize: 1024, maxFar: 150 };
  return { mapSize: 512, maxFar: 115 };
}
export class ShadowCascadeSystem {
  private readonly scene: THREE.Scene;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly csm: CSMShadowNode;
  private appliedQuality: GraphicsQuality;
  private lastFov = 0;
  private lastAspect = 0;
  private shadowAccum = 0;
  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.appliedQuality = initialQuality;
    const cfg = shadowConfigFor(initialQuality);
    this.sunLight = new THREE.DirectionalLight(0xfff0db, 2.0);
    this.sunLight.position.set(50, 100, 35);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(cfg.mapSize, cfg.mapSize);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 260;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.04;
    this.sunLight.shadow.autoUpdate = false;
    this.sunLight.shadow.needsUpdate = true;
    this.csm = new CSMShadowNode(this.sunLight, {
      cascades: 2,
      maxFar: cfg.maxFar,
      mode: "practical",
      lightMargin: 45,
    });
    this.csm.fade = true;
    (this.sunLight.shadow as unknown as { shadowNode?: CSMShadowNode }).shadowNode =
      this.csm;
    this.scene.add(this.sunLight, this.sunLight.target);
    this.lastFov = camera.fov;
    this.lastAspect = camera.aspect;
  }
  public onCameraProjectionChanged(): void {
    if (this.csm.camera) {
      this.csm.updateFrustums();
    }
    this.markDirty();
  }
  public markDirty(): void {
    this.sunLight.shadow.needsUpdate = true;
    for (const light of this.csm.lights) {
      const sh = light.shadow;
      if (!sh) continue;
      sh.autoUpdate = false;
      sh.needsUpdate = true;
    }
  }
  public update(
    dt: number,
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    lightDir: THREE.Vector3,
    colorR: number,
    colorG: number,
    colorB: number,
    intensity: number,
  ): void {
    let frustumDirty = false;
    if (quality !== this.appliedQuality) {
      this.appliedQuality = quality;
      const cfg = shadowConfigFor(quality);
      this.csm.maxFar = cfg.maxFar;
      this.sunLight.shadow.mapSize.set(cfg.mapSize, cfg.mapSize);
      for (const light of this.csm.lights) {
        const sh = light.shadow;
        if (!sh) continue;
        sh.mapSize.set(cfg.mapSize, cfg.mapSize);
        if (sh.map) {
          sh.map.dispose();
          sh.map = null;
        }
      }
      frustumDirty = true;
    }
    if (
      Math.abs(camera.fov - this.lastFov) > 0.3 ||
      Math.abs(camera.aspect - this.lastAspect) > 0.005
    ) {
      this.lastFov = camera.fov;
      this.lastAspect = camera.aspect;
      frustumDirty = true;
    }
    if (frustumDirty && this.csm.camera) {
      this.csm.updateFrustums();
      this.markDirty();
    }
    // Đặt nguồn sáng ngược hướng chiếu lightDir (lightDir đi từ mặt trời xuống mặt đất)
    this.sunLight.position.set(
      -lightDir.x * 100,
      -lightDir.y * 100,
      -lightDir.z * 100,
    );
    this.sunLight.target.position.set(0, 0, 0);
    this.sunLight.target.updateMatrixWorld();
    this.sunLight.intensity = intensity;
    this.sunLight.color.setRGB(colorR, colorG, colorB);
    // Shadow Amortization: cập nhật bóng 15Hz (Low) / 20Hz (Medium) / 30Hz (High)
    const interval = quality === "low" ? 0.066 : quality === "medium" ? 0.05 : 0.033;
    this.shadowAccum += dt;
    if (this.shadowAccum >= interval) {
      this.shadowAccum = 0;
      this.markDirty();
    }
  }
  public dispose(): void {
    this.csm.dispose();
    this.scene.remove(this.sunLight, this.sunLight.target);
    this.sunLight.dispose();
  }
}
```

### File: `web\src\engine\world\terrainChunks.ts` | Size: 2671 bytes | Ext: `.ts` | Mod: 2026-11-30 18:05:02
```typescript
import * as THREE from "three";
import envManifest from "../../../../shared/env_manifest.json";
import type { IWorldMathEngine } from "../wasmBridge";
import { bindShadowMaterial } from "./shadowCascades";
const CHUNK_GRID = 4; // 4×4 = 16 mảnh địa hình độc lập
export class TerrainChunkSystem {
  private readonly group = new THREE.Group();
  private readonly material: THREE.MeshLambertMaterial;
  private readonly texture: THREE.Texture;
  private readonly geometries: THREE.BufferGeometry[] = [];
  constructor(scene: THREE.Scene, math: IWorldMathEngine) {
    const texLoader = new THREE.TextureLoader();
    this.texture = texLoader.load(`/${envManifest.groundDiffuse}`);
    this.texture.wrapS = THREE.RepeatWrapping;
    this.texture.wrapT = THREE.RepeatWrapping;
    this.texture.repeat.set(88, 88);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.material = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: this.texture,
      vertexColors: true,
    });
    bindShadowMaterial(this.material);
    for (let cz = 0; cz < CHUNK_GRID; cz++) {
      for (let cx = 0; cx < CHUNK_GRID; cx++) {
        math.build_terrain_chunk(cx, cz, CHUNK_GRID);
        const positions = math.take_terrain_positions();
        const normals = math.take_terrain_normals();
        const uvs = math.take_terrain_uvs();
        const colors = math.take_terrain_colors();
        const indices = math.take_terrain_indices();
        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geom.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
        geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
        geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        geom.setIndex(new THREE.BufferAttribute(indices, 1));
        geom.computeBoundingSphere();
        geom.computeBoundingBox();
        const mesh = new THREE.Mesh(geom, this.material);
        mesh.receiveShadow = true;
        mesh.castShadow = false;
        mesh.frustumCulled = true; // Chỉ vẽ những mảnh đất nằm trong tầm nhìn camera
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        this.group.add(mesh);
        this.geometries.push(geom);
      }
    }
    scene.add(this.group);
  }
  public dispose(scene: THREE.Scene): void {
    scene.remove(this.group);
    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;
    this.material.dispose();
    this.texture.dispose();
  }
}
```

### File: `web\src\engine\world\treeImpostorBaker.ts` | Size: 8950 bytes | Ext: `.ts` | Mod: 2026-11-30 22:22:00
```typescript
import * as THREE from "three";
import {
  atan,
  attribute,
  cameraPosition,
  clamp,
  dot,
  float,
  floor,
  fract,
  length,
  max,
  mix,
  mod,
  normalWorld,
  positionLocal,
  select,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import type { GameRenderer } from "../rendererFactory";
export interface ImpostorSourcePart {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshLambertMaterial;
}
export interface BakedTreeImpostor {
  readonly width: number;
  readonly height: number;
  readonly centerY: number;
  readonly material: MeshBasicNodeMaterial;
  readonly lightTintUniform: { value: THREE.Color };
  readonly renderTarget: THREE.RenderTarget;
}
const ATLAS_COLS = 4;
const ATLAS_ROWS = 2;
const SLICE_COUNT = ATLAS_COLS * ATLAS_ROWS;
const CELL_SIZE = 256;
/** Tạo Mesh Impostor tĩnh cho 1 chunk rừng (7 float/cây, 2 tam giác/cây). */
export function createImpostorChunkMesh(
  impostor: BakedTreeImpostor,
  count: number,
  matrices: Float32Array,
  box: THREE.Box3,
  sphere: THREE.Sphere,
): THREE.Mesh {
  const baseQuad = new THREE.PlaneGeometry(impostor.width, impostor.height);
  baseQuad.translate(0, impostor.centerY, 0);
  const geom = new THREE.InstancedBufferGeometry();
  geom.index = baseQuad.index;
  geom.setAttribute("position", baseQuad.getAttribute("position"));
  geom.setAttribute("uv", baseQuad.getAttribute("uv"));
  geom.instanceCount = count;
  const posScale = new Float32Array(count * 4);
  const fwdScaleY = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const o = i * 16;
    const sx = Math.hypot(matrices[o], matrices[o + 1], matrices[o + 2]) || 1;
    const sy = Math.hypot(matrices[o + 4], matrices[o + 5], matrices[o + 6]) || 1;
    const fx = matrices[o + 8];
    const fz = matrices[o + 10];
    const fLen = Math.hypot(fx, fz) || 1;
    posScale[i * 4] = matrices[o + 12];
    posScale[i * 4 + 1] = matrices[o + 13];
    posScale[i * 4 + 2] = matrices[o + 14];
    posScale[i * 4 + 3] = sx;
    fwdScaleY[i * 3] = fx / fLen;
    fwdScaleY[i * 3 + 1] = fz / fLen;
    fwdScaleY[i * 3 + 2] = sy;
  }
  const posAttr = new THREE.InstancedBufferAttribute(posScale, 4);
  posAttr.setUsage(THREE.StaticDrawUsage);
  const fwdAttr = new THREE.InstancedBufferAttribute(fwdScaleY, 3);
  fwdAttr.setUsage(THREE.StaticDrawUsage);
  geom.setAttribute("aInstPosScale", posAttr);
  geom.setAttribute("aInstFwdScaleY", fwdAttr);
  geom.boundingBox = box.clone();
  geom.boundingSphere = sphere.clone();
  const mesh = new THREE.Mesh(geom, impostor.material);
  mesh.frustumCulled = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  mesh.visible = false;
  return mesh;
}
/** Tạo vật liệu TSL trung tính cho bước nướng Atlas (kẹp RGB >= 0.03 để tách tuyệt đối khỏi nền đen). */
function createBakePartMaterial(
  srcMat: THREE.MeshLambertMaterial,
): MeshBasicNodeMaterial {
  const mat = new MeshBasicNodeMaterial({
    side: srcMat.side,
    fog: false,
    toneMapped: false,
  });
  const hemi = normalWorld.y.mul(0.5).add(0.5);
  const shade = mix(float(0.62), float(1.12), hemi);
  const uTint = uniform(srcMat.color.clone());
  if (srcMat.map) {
    const tex = texture(srcMat.map);
    mat.colorNode = max(tex.rgb.mul(uTint).mul(shade), vec3(0.03, 0.03, 0.03));
    if (srcMat.alphaTest > 0) {
      mat.alphaTest = srcMat.alphaTest;
      mat.opacityNode = tex.a;
    }
  } else {
    mat.colorNode = max(uTint.mul(shade), vec3(0.03, 0.03, 0.03));
  }
  return mat;
}
/**
 * Nướng 8 góc nhìn 360° của cây trong 1 lượt render duy nhất (lưới 4x2),
 * tránh hoàn toàn lỗi setViewport/setScissor và clearAlpha trên WebGPURenderer.
 */
export function bakeTreeImpostor(
  renderer: GameRenderer,
  parts: ImpostorSourcePart[],
): BakedTreeImpostor | null {
  if (parts.length === 0) return null;
  const bounds = new THREE.Box3();
  for (const p of parts) {
    if (!p.geometry.boundingBox) p.geometry.computeBoundingBox();
    if (p.geometry.boundingBox) bounds.union(p.geometry.boundingBox);
  }
  if (bounds.isEmpty()) return null;
  const radiusXZ =
    Math.max(
      0.25,
      Math.abs(bounds.min.x),
      Math.abs(bounds.max.x),
      Math.abs(bounds.min.z),
      Math.abs(bounds.max.z),
    ) * 1.06;
  const minY = Math.min(0, bounds.min.y);
  const maxY = Math.max(minY + 0.5, bounds.max.y);
  const treeH = maxY - minY;
  const cellW = radiusXZ * 2.12;
  const cellH = treeH * 1.06;
  const padY = (cellH - treeH) * 0.5;
  const centerY = (minY + maxY) * 0.5;
  const bakeScene = new THREE.Scene();
  const bakeMats = parts.map((p) => createBakePartMaterial(p.material));
  for (let i = 0; i < SLICE_COUNT; i++) {
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    const cellGroup = new THREE.Group();
    cellGroup.position.set(
      (col - 1.5) * cellW,
      (row - 1) * cellH + padY - minY,
      0,
    );
    cellGroup.rotation.y = -(i / SLICE_COUNT) * Math.PI * 2;
    for (let pIdx = 0; pIdx < parts.length; pIdx++) {
      cellGroup.add(new THREE.Mesh(parts[pIdx].geometry, bakeMats[pIdx]));
    }
    bakeScene.add(cellGroup);
  }
  const atlasW = ATLAS_COLS * CELL_SIZE;
  const atlasH = ATLAS_ROWS * CELL_SIZE;
  const rt = new THREE.RenderTarget(atlasW, atlasH, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    generateMipmaps: false,
    depthBuffer: true,
  });
  rt.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const halfW = (ATLAS_COLS * cellW) * 0.5;
  const halfH = (ATLAS_ROWS * cellH) * 0.5;
  const cam = new THREE.OrthographicCamera(
    -halfW,
    halfW,
    halfH,
    -halfH,
    0.1,
    radiusXZ * 10 + 10,
  );
  cam.position.set(0, 0, radiusXZ * 4 + 2);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  const prevTarget = renderer.getRenderTarget();
  const prevClearColor = new THREE.Color();
  renderer.getClearColor(prevClearColor);
  const prevClearAlpha = renderer.getClearAlpha();
  const prevShadow = renderer.shadowMap.enabled;
  const prevTone = renderer.toneMapping;
  const prevAutoClear = renderer.autoClear;
  renderer.shadowMap.enabled = false;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = true;
  renderer.setRenderTarget(rt);
  renderer.setClearColor(0x000000, 0);
  renderer.render(bakeScene, cam);
  renderer.setRenderTarget(prevTarget);
  renderer.setClearColor(prevClearColor, prevClearAlpha);
  renderer.shadowMap.enabled = prevShadow;
  renderer.toneMapping = prevTone;
  renderer.autoClear = prevAutoClear;
  for (const m of bakeMats) m.dispose();
  // Dựng vật liệu Billboard 8 góc nhìn bằng TSL (cắt sạch nền bằng cả alpha lẫn color-key)
  const uLightTint = uniform(new THREE.Color(1, 1, 1));
  const aPosScale = attribute("aInstPosScale", "vec4");
  const aFwdScaleY = attribute("aInstFwdScaleY", "vec3");
  const instPos = aPosScale.xyz;
  const scaleX = aPosScale.w;
  const instFwd = aFwdScaleY.xy;
  const scaleY = aFwdScaleY.z;
  const toCamRaw = vec2(
    cameraPosition.x.sub(instPos.x),
    cameraPosition.z.sub(instPos.z),
  );
  const toCam = toCamRaw.div(max(length(toCamRaw), float(0.001)));
  const billRight = vec3(toCam.y, float(0.0), toCam.x.negate());
  const instRight = vec2(instFwd.y, instFwd.x.negate());
  const angle = atan(dot(toCam, instRight), dot(toCam, instFwd));
  const normA = fract(angle.div(6.2831853).add(1.0625));
  const slice = floor(normA.mul(8.0));
  const col = mod(slice, 4.0);
  const row = floor(slice.mul(0.25));
  const baseUv = uv();
  const safeU = clamp(baseUv.x, 0.004, 0.996);
  const safeV = clamp(baseUv.y, 0.004, 0.996);
  const atlasV = float(1.0).sub(row.add(safeV).mul(0.5));
  const atlasUv = vec2(col.add(safeU).mul(0.25), atlasV);
  const texSample = texture(rt.texture, atlasUv);
  const maxRgb = max(texSample.r, max(texSample.g, texSample.b));
  const hasTree = maxRgb.greaterThan(0.015);
  const maskAlpha = select(hasTree, texSample.a, float(0.0));
  const material = new MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    alphaTest: 0.42,
    fog: true,
    toneMapped: true,
  });
  material.positionNode = instPos
    .add(billRight.mul(positionLocal.x.mul(scaleX)))
    .add(vec3(float(0.0), positionLocal.y.mul(scaleY), float(0.0)));
  material.colorNode = texSample.rgb.mul(uLightTint);
  material.opacityNode = maskAlpha;
  return {
    width: cellW,
    height: cellH,
    centerY,
    material,
    lightTintUniform: uLightTint,
    renderTarget: rt,
  };
}
```

### File: `web\src\engine\world\waterMaterial.ts` | Size: 5793 bytes | Ext: `.ts` | Mod: 2026-11-30 19:07:27
```typescript
import * as THREE from "three";
import {
  cameraPosition,
  clamp,
  cos,
  dot,
  float,
  length,
  max,
  mix,
  positionLocal,
  positionWorld,
  pow,
  sin,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
export interface WaterMaterialBundle {
  readonly material: MeshBasicNodeMaterial;
  readonly uTime: { value: number };
  readonly uStorm: { value: number };
  readonly uDayFactor: { value: number };
  readonly uDeepColor: { value: THREE.Color };
  readonly uShallowColor: { value: THREE.Color };
  readonly uSkyColor: { value: THREE.Color };
  readonly uSunColor: { value: THREE.Color };
  readonly uSunDir: { value: THREE.Vector3 };
}
/** Tạo đĩa mặt nước chia vòng đồng tâm nằm sẵn trên mặt phẳng XZ (hỗ trợ sóng đỉnh mượt). */
export function createWaterDiscGeometry(
  radius: number,
  radialSegs = 40,
  rings = 8,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const rad = t * radius;
    for (let s = 0; s <= radialSegs; s++) {
      const a = (s / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      positions.push(ca * rad, 0, sa * rad);
      uvs.push(0.5 + ca * t * 0.5, 0.5 + sa * t * 0.5);
    }
  }
  const stride = radialSegs + 1;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * stride + s;
      const b = (r + 1) * stride + s;
      const c = (r + 1) * stride + s + 1;
      const d = r * stride + s + 1;
      indices.push(a, d, b, b, d, c);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeBoundingSphere();
  geom.computeBoundingBox();
  return geom;
}
/** Tạo NodeMaterial TSL cho mặt nước: sóng 2 tầng, phản chiếu Fresnel, ánh nắng & bọt ven bờ động. */
export function createTslWaterMaterial(): WaterMaterialBundle {
  const uTime = uniform(0);
  const uStorm = uniform(0);
  const uDayFactor = uniform(1);
  const uDeepColor = uniform(new THREE.Color(0.03, 0.25, 0.38));
  const uShallowColor = uniform(new THREE.Color(0.08, 0.5, 0.6));
  const uSkyColor = uniform(new THREE.Color(0.56, 0.72, 0.8));
  const uSunColor = uniform(new THREE.Color(1.0, 0.94, 0.85));
  const uSunDir = uniform(new THREE.Vector3(0.4, 0.85, 0.3));
  const rNorm = clamp(length(uv().sub(vec2(0.5, 0.5))).mul(2.0), 0.0, 1.0);
  // 1. Sóng mặt nước 2 chiều (giảm biên độ sát mép bờ để không hở đất)
  const w1 = sin(positionWorld.x.mul(0.28).add(uTime.mul(1.8)));
  const w2 = cos(positionWorld.z.mul(0.32).sub(uTime.mul(1.45)));
  const shoreDamp = float(1.0).sub(clamp(rNorm.sub(0.82).div(0.18), 0.0, 1.0));
  const waveAmp = float(0.045).add(uStorm.mul(0.07));
  const dy = w1.add(w2).mul(waveAmp).mul(shoreDamp);
  // 2. Pháp tuyến gợn sóng thủ tục + Phản chiếu bầu trời Fresnel
  const ripScale = float(1.0).add(uStorm.mul(0.9));
  const nx = cos(positionWorld.x.mul(0.75).add(uTime.mul(2.2)))
    .mul(0.075)
    .add(sin(positionWorld.z.mul(1.15).sub(uTime.mul(1.7))).mul(0.045))
    .mul(ripScale);
  const nz = sin(positionWorld.z.mul(0.82).add(uTime.mul(1.9)))
    .mul(0.075)
    .add(cos(positionWorld.x.mul(1.05).add(uTime.mul(2.4))).mul(0.045))
    .mul(ripScale);
  const nRaw = vec3(nx, float(1.0), nz);
  const N = nRaw.div(max(length(nRaw), float(0.001)));
  const vRaw = cameraPosition.sub(positionWorld);
  const V = vRaw.div(max(length(vRaw), float(0.001)));
  const ndv = clamp(dot(N, V), 0.0, 1.0);
  const fresnel = float(0.06).add(
    float(0.72).mul(pow(float(1.0).sub(ndv), float(3.2))),
  );
  // 3. Ánh lấp lánh mặt trời / mặt trăng trên mặt hồ
  const hRaw = uSunDir.add(V);
  const H = hRaw.div(max(length(hRaw), float(0.001)));
  const specPower = pow(max(dot(N, H), float(0.0)), float(64.0));
  const spec = specPower
    .mul(uDayFactor.mul(0.85).add(0.22))
    .mul(float(1.0).sub(uStorm.mul(0.75)));
  // 4. Sắc nước sâu -> nông & vòng bọt sóng đánh ven bờ
  const waterBase = mix(uDeepColor, uShallowColor, pow(rNorm, float(1.6)));
  const foamWave = sin(
    rNorm.mul(26.0).sub(uTime.mul(2.6)).add(positionWorld.x.mul(0.35)),
  )
    .mul(0.5)
    .add(0.5);
  const shoreBand = clamp(rNorm.sub(0.83).div(0.14), 0.0, 1.0);
  const outerFade = float(1.0).sub(clamp(rNorm.sub(0.95).div(0.05), 0.0, 1.0));
  const foamMask = shoreBand
    .mul(outerFade)
    .mul(float(0.35).add(foamWave.mul(0.65)));
  const litWater = mix(waterBase, uSkyColor, fresnel).add(uSunColor.mul(spec));
  const foamColor = mix(vec3(0.65, 0.8, 0.88), vec3(0.95, 0.99, 1.0), uDayFactor);
  const edgeAlpha = float(1.0).sub(clamp(rNorm.sub(0.92).div(0.08), 0.0, 1.0));
  const baseAlpha = mix(float(0.82), float(0.94), fresnel);
  const material = new MeshBasicNodeMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: true,
    toneMapped: true,
  });
  material.positionNode = positionLocal.add(vec3(float(0.0), dy, float(0.0)));
  material.colorNode = mix(litWater, foamColor, clamp(foamMask, 0.0, 0.82));
  material.opacityNode = max(baseAlpha.mul(edgeAlpha), foamMask.mul(0.68));
  return {
    material,
    uTime,
    uStorm,
    uDayFactor,
    uDeepColor,
    uShallowColor,
    uSkyColor,
    uSunColor,
    uSunDir,
  };
}
```

### File: `web\src\engine\world\waterSystem.ts` | Size: 2493 bytes | Ext: `.ts` | Mod: 2026-11-30 19:07:58
```typescript
import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import {
  createTslWaterMaterial,
  createWaterDiscGeometry,
  type WaterMaterialBundle,
} from "./waterMaterial";
export class WaterSystem {
  private readonly group = new THREE.Group();
  private readonly bundle: WaterMaterialBundle;
  private readonly geometries: THREE.BufferGeometry[] = [];
  constructor(scene: THREE.Scene) {
    this.bundle = createTslWaterMaterial();
    const w = WORLD_CONFIG;
    const specs = [
      { x: w.oasisX, z: w.oasisZ, r: w.oasisRadius + 6.2 },
      { x: w.highlandLakeX, z: w.highlandLakeZ, r: w.highlandLakeRadius + 7.2 },
    ];
    for (const sp of specs) {
      const geom = createWaterDiscGeometry(sp.r, 40, 8);
      this.geometries.push(geom);
      const mesh = new THREE.Mesh(geom, this.bundle.material);
      mesh.position.set(sp.x, w.waterLevel, sp.z);
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
      mesh.renderOrder = 2;
      this.group.add(mesh);
    }
    scene.add(this.group);
  }
  public update(
    elapsed: number,
    day: number,
    storm: number,
    nvStrength: number,
    skyColor: THREE.Color,
    sunColor: THREE.Color,
    sunDir: THREE.Vector3,
  ): void {
    const b = this.bundle;
    b.uTime.value = elapsed;
    b.uStorm.value = storm;
    b.uDayFactor.value = day;
    b.uSkyColor.value.copy(skyColor);
    b.uSunColor.value.copy(sunColor);
    b.uSunDir.value.copy(sunDir);
    const stormDim = 1 - storm * 0.42;
    let dR = 0.015 + (0.03 * stormDim - 0.015) * day;
    let dG = 0.06 + (0.26 * stormDim - 0.06) * day;
    let dB = 0.13 + (0.4 * stormDim - 0.13) * day;
    let sR = 0.03 + (0.08 * stormDim - 0.03) * day;
    let sG = 0.12 + (0.5 * stormDim - 0.12) * day;
    let sB = 0.2 + (0.6 * stormDim - 0.2) * day;
    if (nvStrength > 0.01) {
      const nv = nvStrength * 0.55;
      dR = dR * (1 - nv) + 0.04 * nv;
      dG = dG * (1 - nv) + 0.34 * nv;
      dB = dB * (1 - nv) + 0.24 * nv;
      sR = sR * (1 - nv) + 0.1 * nv;
      sG = sG * (1 - nv) + 0.58 * nv;
      sB = sB * (1 - nv) + 0.42 * nv;
    }
    b.uDeepColor.value.setRGB(dR, dG, dB);
    b.uShallowColor.value.setRGB(sR, sG, sB);
  }
  public dispose(scene: THREE.Scene): void {
    scene.remove(this.group);
    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;
    this.bundle.material.dispose();
  }
}
```

### File: `web\src\engine\world\worldManager.ts` | Size: 3487 bytes | Ext: `.ts` | Mod: 2026-11-30 19:14:21
```typescript
import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { GraphicsQuality, WeatherType } from "../../types";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import { AtmosphereSystem } from "./atmosphereSystem";
import { InteractiveGrassSystem } from "./grassSystem";
import { NightFirefliesSystem } from "./nightFireflies";
import { PropInstancer } from "./propInstancer";
import { ShadowCascadeSystem } from "./shadowCascades";
import { TerrainChunkSystem } from "./terrainChunks";
import { WaterSystem } from "./waterSystem";
export class WorldManager {
  private readonly scene: THREE.Scene;
  private readonly shadows: ShadowCascadeSystem;
  private readonly terrain: TerrainChunkSystem;
  private readonly water: WaterSystem;
  private readonly atmosphere: AtmosphereSystem;
  private readonly props: PropInstancer;
  private readonly grass: InteractiveGrassSystem;
  private readonly fireflies: NightFirefliesSystem;
  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
    camera: THREE.PerspectiveCamera,
    renderer: GameRenderer,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.shadows = new ShadowCascadeSystem(scene, camera, initialQuality);
    this.terrain = new TerrainChunkSystem(scene, math);
    this.water = new WaterSystem(scene);
    this.atmosphere = new AtmosphereSystem(scene);
    this.props = new PropInstancer(scene, math, loader, renderer, initialQuality);
    this.grass = new InteractiveGrassSystem(scene, math);
    this.fireflies = new NightFirefliesSystem(scene, math);
  }
  public get effectiveFogEnd(): number {
    return this.atmosphere.effectiveFogEnd;
  }
  public onCameraProjectionChanged(): void {
    this.shadows.onCameraProjectionChanged();
  }
  public update(
    dt: number,
    elapsed: number,
    focusPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    worldTime: number,
    weather: WeatherType,
    quality: GraphicsQuality,
    brightness: number,
    nightVision: boolean,
    myModel: string,
    renderer: GameRenderer,
  ): void {
    this.atmosphere.update(
      dt,
      elapsed,
      focusPos,
      camera,
      this.shadows,
      worldTime,
      weather,
      quality,
      brightness,
      nightVision,
      myModel,
      renderer,
    );
    this.water.update(
      elapsed,
      this.atmosphere.dayFactor,
      this.atmosphere.stormBlend,
      this.atmosphere.nvStrength,
      this.atmosphere.skyHorizonColor,
      this.atmosphere.sunLightColor,
      this.atmosphere.sunDirection,
    );
    this.props.syncImpostorLighting(this.atmosphere.impostorLightTint);
    this.props.update(camera, quality, this.atmosphere.effectiveFogEnd);
    this.grass.update(
      elapsed,
      focusPos,
      weather,
      quality,
      this.atmosphere.impostorLightTint,
    );
    this.fireflies.update(
      elapsed,
      focusPos,
      camera,
      this.atmosphere.dayFactor,
      this.atmosphere.stormBlend,
      quality,
    );
  }
  public dispose(): void {
    this.terrain.dispose(this.scene);
    this.water.dispose(this.scene);
    this.atmosphere.dispose();
    this.props.dispose();
    this.grass.dispose();
    this.fireflies.dispose();
    this.shadows.dispose();
  }
}
```

### File: `web\src\features\chat\ChatBox.tsx` | Size: 4450 bytes | Ext: `.tsx` | Mod: 2026-11-29 23:00:24
```tsx
import React, { useEffect, useRef, useState } from "react";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
export const ChatBox: React.FC = () => {
  const chatMessages = useGameStore((s) => s.chatMessages);
  const isChatVisible = useGameStore((s) => s.isChatVisible);
  const isChatOpen = useGameStore((s) => s.isChatOpen);
  const setChatOpen = useGameStore((s) => s.setChatOpen);
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isChatOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isChatOpen]);
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [chatMessages]);
  if (!isChatVisible) return null;
  const closeChat = () => {
    inputRef.current?.blur();
    setChatOpen(false);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed) {
      ipcSocket.sendChat(trimmed);
      setText("");
    }
    closeChat();
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      closeChat();
    }
  };
  return (
    <div
      style={{
        position: "absolute",
        top: "64px",
        right: "16px",
        width: "min(300px, calc(100vw - 32px))",
        pointerEvents: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
      }}
    >
      <div
        ref={listRef}
        style={{
          maxHeight: "155px",
          overflowY: "auto",
          background: isChatOpen
            ? "rgba(15, 23, 42, 0.90)"
            : "rgba(15, 23, 42, 0.58)",
          borderRadius: "10px",
          padding: "8px 12px",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
          fontSize: "11.5px",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.35)",
        }}
      >
        {chatMessages.length === 0 ? (
          <div style={{ color: "#cbd5e1", fontSize: "11px" }}>
            💬 Nhấn <b>[Enter]</b> để chat cùng phòng LAN / Online.
          </div>
        ) : (
          chatMessages.map((m) => (
            <div
              key={m.id}
              style={{ lineHeight: 1.35, wordBreak: "break-word" }}
            >
              {m.isSystem ? (
                <span style={{ color: "#fde047", fontWeight: 600 }}>
                  {m.text}
                </span>
              ) : (
                <>
                  <span style={{ color: "#34d399", fontWeight: 700 }}>
                    {m.sender}:{" "}
                  </span>
                  <span style={{ color: "#f8fafc" }}>{m.text}</span>
                </>
              )}
            </div>
          ))
        )}
      </div>
      {isChatOpen ? (
        <form onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={closeChat}
            placeholder="Nhập tin nhắn (Enter gửi, Esc thoát)..."
            maxLength={140}
            style={{
              width: "100%",
              padding: "8px 10px",
              background: "rgba(15, 23, 42, 0.96)",
              border: "1px solid #10b981",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "12px",
              outline: "none",
            }}
          />
        </form>
      ) : (
        <button
          onClick={(e) => {
            e.currentTarget.blur();
            setChatOpen(true);
          }}
          style={{
            alignSelf: "flex-end",
            background: "rgba(15, 23, 42, 0.78)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "7px",
            padding: "4px 10px",
            color: "#cbd5e1",
            fontSize: "10.5px",
            cursor: "pointer",
          }}
        >
          💬 Nhấn [Enter] để Chat
        </button>
      )}
    </div>
  );
};
```

### File: `web\src\features\leaderboard\LeaderboardModal.tsx` | Size: 8636 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:20:00
```tsx
import React from "react";
import { createPortal } from "react-dom";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { playersMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
export const LeaderboardModal: React.FC = () => {
  const showLeaderboard = useGameStore((s) => s.showLeaderboard);
  const setShowLeaderboard = useGameStore((s) => s.setShowLeaderboard);
  const myId = useGameStore((s) => s.myId);
  const myPackId = useGameStore((s) => s.packId);
  const selectedModel = useGameStore((s) => s.selectedModel);
  const playerIds = useGameStore((s) => s.playerIds);
  if (!showLeaderboard || typeof document === "undefined") return null;
  const myDiet = getDinoSpec(selectedModel).diet;
  const list = playerIds
    .map((id) => playersMutable[id])
    .filter(Boolean)
    .sort((a, b) => {
      if (Boolean(a.isAi) !== Boolean(b.isAi)) return a.isAi ? 1 : -1;
      const killDiff = (b.kills || 0) - (a.kills || 0);
      if (killDiff !== 0) return killDiff;
      return (b.growth || 0) - (a.growth || 0);
    });
  return createPortal(
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => setShowLeaderboard(false)}
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(2, 6, 23, 0.58)",
        pointerEvents: "auto",
        zIndex: 900,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(650px, 94vw)",
          maxHeight: "76vh",
          overflowY: "auto",
          background: "var(--bg-panel-solid)",
          border: "1px solid var(--border-emerald)",
          borderRadius: "14px",
          padding: "16px 20px",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "12px",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: "15px", fontWeight: 800, color: "#4ade80" }}>
            🏆 BẢNG SINH TỒN &amp; BẦY ĐÀN ({list.length})
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {myPackId && (
              <button
                onClick={() => ipcSocket.sendPackLeave()}
                style={{
                  background: "rgba(239, 68, 68, 0.22)",
                  border: "1px solid rgba(239, 68, 68, 0.55)",
                  color: "#fca5a5",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                🚪 Rời Bầy Đàn
              </button>
            )}
            <button
              onClick={() => setShowLeaderboard(false)}
              style={{
                background: "#1e293b",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "#cbd5e1",
                padding: "4px 10px",
                borderRadius: "6px",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Đóng [Tab]
            </button>
          </div>
        </div>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "12px",
          }}
        >
          <thead>
            <tr
              style={{
                color: "#94a3b8",
                borderBottom: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <th style={{ textAlign: "left", padding: "6px 4px" }}>Tên</th>
              <th style={{ textAlign: "left", padding: "6px 4px" }}>Loài</th>
              <th style={{ textAlign: "right", padding: "6px 4px" }}>Lớn</th>
              <th style={{ textAlign: "right", padding: "6px 4px" }}>HP</th>
              <th style={{ textAlign: "right", padding: "6px 4px" }}>Hạ gục</th>
              <th style={{ textAlign: "right", padding: "6px 4px" }}>
                Bầy đàn
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const isMe = p.id === myId;
              const spec = getDinoSpec(p.model);
              const isSamePack = Boolean(
                !p.isAi && myPackId && p.packId === myPackId,
              );
              const canInvite =
                !isMe &&
                !p.isAi &&
                !isSamePack &&
                (p.diet || spec.diet) === myDiet;
              return (
                <tr
                  key={p.id}
                  style={{
                    background: isMe
                      ? "rgba(16, 185, 129, 0.16)"
                      : isSamePack
                        ? "rgba(56, 189, 248, 0.14)"
                        : "transparent",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <td
                    style={{
                      padding: "7px 4px",
                      fontWeight: isMe || isSamePack ? 800 : 600,
                      color: isMe
                        ? "#4ade80"
                        : isSamePack
                          ? "#7dd3fc"
                          : "#f8fafc",
                    }}
                  >
                    {p.isAi ? "🤖 " : isSamePack ? "🐾 " : "🦖 "}
                    {p.name}
                    {p.isResting ? " 💤" : ""}
                  </td>
                  <td style={{ padding: "7px 4px", color: "#cbd5e1" }}>
                    {spec.icon} {spec.name}
                  </td>
                  <td
                    style={{
                      padding: "7px 4px",
                      textAlign: "right",
                      color: "#fde047",
                      fontWeight: 700,
                    }}
                  >
                    {Math.round((p.growth || 0.45) * 100)}%
                  </td>
                  <td
                    style={{
                      padding: "7px 4px",
                      textAlign: "right",
                      color: "#fca5a5",
                    }}
                  >
                    {Math.round(p.hp || 0)}/{p.maxHp || 100}
                  </td>
                  <td
                    style={{
                      padding: "7px 4px",
                      textAlign: "right",
                      color: "#f87171",
                      fontWeight: 800,
                    }}
                  >
                    {p.kills || 0}
                  </td>
                  <td style={{ padding: "7px 4px", textAlign: "right" }}>
                    {isSamePack ? (
                      <span
                        style={{
                          color: "#38bdf8",
                          fontSize: "11px",
                          fontWeight: 800,
                        }}
                      >
                        Đồng đội
                      </span>
                    ) : canInvite ? (
                      <button
                        onClick={() => ipcSocket.sendPackInvite(p.id)}
                        style={{
                          background: "rgba(14, 165, 233, 0.25)",
                          border: "1px solid #38bdf8",
                          color: "#7dd3fc",
                          padding: "3px 8px",
                          borderRadius: "5px",
                          fontSize: "10.5px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        + Mời
                      </button>
                    ) : (
                      <span style={{ color: "#475569", fontSize: "11px" }}>
                        —
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>,
    document.body,
  );
};
```

### File: `web\src\features\login\LoginScreen.tsx` | Size: 11472 bytes | Ext: `.tsx` | Mod: 2026-11-29 21:20:40
```tsx
import React, { useState } from "react";
import { DINO_LIST } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
import type { DinoModelType } from "../../types";
export const LoginScreen: React.FC = () => {
  const serverConnected = useGameStore((s) => s.serverConnected);
  const myName = useGameStore((s) => s.myName);
  const selectedModel = useGameStore((s) => s.selectedModel);
  const setMyName = useGameStore((s) => s.setMyName);
  const setSelectedModel = useGameStore((s) => s.setSelectedModel);
  const [nameInput, setNameInput] = useState(myName || "Apex Predator");
  const [submitting, setSubmitting] = useState(false);
  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverConnected || submitting) return;
    const trimmed = nameInput.trim() || "Wild Raptor";
    setMyName(trimmed);
    setSubmitting(true);
    ipcSocket.join(trimmed, selectedModel);
    window.setTimeout(() => setSubmitting(false), 1500);
  };
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(circle at center, rgba(17,24,39,0.58) 0%, rgba(3,7,18,0.82) 100%)",
        backdropFilter: "blur(2px)",
        color: "#f3f4f6",
        zIndex: 100,
        padding: "16px",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "740px",
          maxHeight: "94vh",
          display: "flex",
          flexDirection: "column",
          padding: "24px 26px",
          background: "var(--bg-panel-solid)",
          border: "1px solid var(--border-emerald)",
          borderRadius: "16px",
          boxShadow: "var(--shadow-modal)",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "36px", lineHeight: 1, marginBottom: "6px" }}>
          🦖
        </div>
        <h1
          style={{
            fontSize: "24px",
            fontWeight: 900,
            letterSpacing: "2px",
            textTransform: "uppercase",
            margin: "0 0 4px 0",
            background:
              "linear-gradient(135deg, #4ade80 0%, #10b981 50%, #059669 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Dino Isle 3D Web
        </h1>
        <p
          style={{
            fontSize: "11px",
            color: "#9ca3af",
            margin: "0 0 12px 0",
            letterSpacing: "0.6px",
          }}
        >
          RUST WASM CORE + THREE.JS INSTANCED 3D ({DINO_LIST.length} LOÀI SẴN
          SÀNG)
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "16px",
          }}
        >
          <StatusPill
            ok={serverConnected}
            okText={`Server Go (${ipcSocket.getUrl()}): Đã kết nối`}
            waitText={`Đang chờ Server Go (${ipcSocket.getUrl()})...`}
          />
          {!serverConnected && (
            <button
              type="button"
              onClick={() => ipcSocket.reconnectNow()}
              style={{
                padding: "4px 10px",
                borderRadius: "9999px",
                border: "1px solid rgba(56, 189, 248, 0.5)",
                background: "rgba(14, 165, 233, 0.16)",
                color: "#7dd3fc",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              🔄 Kết nối lại
            </button>
          )}
        </div>
        <form
          onSubmit={handleStartGame}
          style={{ display: "flex", flexDirection: "column", minHeight: 0 }}
        >
          <div style={{ textAlign: "left", marginBottom: "14px" }}>
            <label
              style={{
                display: "block",
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                color: "#34d399",
                marginBottom: "8px",
                letterSpacing: "1px",
              }}
            >
              CHỌN LOÀI KHỦNG LONG
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(195px, 1fr))",
                gap: "10px",
                maxHeight: "260px",
                overflowY: "auto",
                paddingRight: "4px",
              }}
            >
              {DINO_LIST.map((dino) => {
                const isSelected =
                  selectedModel.toLowerCase() === dino.id.toLowerCase();
                const isHerb = dino.diet === "herbivore";
                return (
                  <div
                    key={dino.id}
                    onClick={() => setSelectedModel(dino.id as DinoModelType)}
                    style={{
                      background: isSelected
                        ? "rgba(16, 185, 129, 0.16)"
                        : "rgba(0, 0, 0, 0.42)",
                      border: isSelected
                        ? "2px solid #10b981"
                        : "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: "10px",
                      padding: "10px 12px",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "5px",
                      }}
                    >
                      <span style={{ fontSize: "20px" }}>{dino.icon}</span>
                      <span
                        style={{
                          fontSize: "9px",
                          fontWeight: 800,
                          padding: "2px 5px",
                          borderRadius: "4px",
                          background: isHerb
                            ? "rgba(34, 197, 94, 0.25)"
                            : "rgba(249, 115, 22, 0.25)",
                          color: isHerb ? "#86efac" : "#fdba74",
                        }}
                      >
                        {dino.badge}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: 700,
                        color: isSelected ? "#4ade80" : "#f3f4f6",
                        marginBottom: "3px",
                      }}
                    >
                      {dino.name}
                    </div>
                    <div
                      style={{
                        fontSize: "10px",
                        color: "#9ca3af",
                        lineHeight: 1.35,
                        marginBottom: "6px",
                      }}
                    >
                      {dino.description}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "9.5px",
                        fontWeight: 700,
                        color: "#cbd5e1",
                        borderTop: "1px solid rgba(255,255,255,0.08)",
                        paddingTop: "5px",
                      }}
                    >
                      <span style={{ color: "#fca5a5" }}>❤️ {dino.baseMaxHp}</span>
                      <span style={{ color: "#fdba74" }}>
                        ⚔️ {dino.biteDamage}
                      </span>
                      <span style={{ color: "#7dd3fc" }}>
                        ⚡ {dino.special.name}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ textAlign: "left", marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                fontSize: "11px",
                fontWeight: 600,
                textTransform: "uppercase",
                color: "#9ca3af",
                marginBottom: "6px",
                letterSpacing: "1px",
              }}
            >
              Tên Khủng Long (Player Name)
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Nhập tên khủng long..."
              maxLength={20}
              required
              style={{
                width: "100%",
                padding: "11px 14px",
                background: "rgba(0, 0, 0, 0.5)",
                border: "1px solid rgba(34, 197, 94, 0.4)",
                borderRadius: "8px",
                color: "#fff",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </div>
          <button
            type="submit"
            disabled={!serverConnected || submitting}
            style={{
              width: "100%",
              padding: "13px 20px",
              background: serverConnected
                ? "linear-gradient(135deg, #16a34a 0%, #15803d 100%)"
                : "rgba(51, 65, 85, 0.85)",
              border: "none",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
              cursor: serverConnected ? "pointer" : "not-allowed",
              boxShadow: serverConnected
                ? "0 4px 20px rgba(22, 163, 74, 0.4)"
                : "none",
            }}
          >
            {submitting
              ? "ĐANG VÀO ĐẢO..."
              : serverConnected
                ? "VÀO SINH TỒN (ENTER THE ISLE)"
                : "HÃY BẬT SERVER GO (:8080) TRƯỚC"}
          </button>
        </form>
      </div>
    </div>
  );
};
const StatusPill: React.FC<{
  ok: boolean;
  okText: string;
  waitText: string;
}> = ({ ok, okText, waitText }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "7px",
      padding: "4px 12px",
      background: "rgba(0, 0, 0, 0.42)",
      border: "1px solid rgba(255, 255, 255, 0.08)",
      borderRadius: "9999px",
      fontSize: "11.5px",
    }}
  >
    <span
      style={{
        width: "8px",
        height: "8px",
        borderRadius: "50%",
        background: ok ? "#22c55e" : "#eab308",
      }}
    />
    <span style={{ color: ok ? "#86efac" : "#fde047" }}>
      {ok ? okText : waitText}
    </span>
  </div>
);
```

### File: `web\src\features\map\mapRenderer.ts` | Size: 12041 bytes | Ext: `.ts` | Mod: 2026-11-29 23:00:24
```typescript
import {
  getTerrainHeight,
  isInsideLake,
  WORLD_CONFIG,
} from "../../config/world";
import { getLoadedWorldMathEngine } from "../../engine/wasmBridge";
import {
  bloodTrailsMutable,
  foodsMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";
interface LabelRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}
const LANDMARK_BOXES: LabelRect[] = [];
function drawLabelPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  baselineY: number,
  color: string,
  font = "600 11px Inter, system-ui, sans-serif",
): LabelRect {
  ctx.font = font;
  ctx.textAlign = "center";
  const w = ctx.measureText(text).width + 10;
  const h = 16;
  const rx = Math.max(4, Math.min(MAP_PX - w - 4, cx - w / 2));
  const ry = Math.max(4, Math.min(MAP_PX - h - 4, baselineY - 12));
  ctx.fillStyle = "rgba(2, 6, 23, 0.74)";
  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, 4);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, rx + w / 2, ry + 12);
  return { x1: rx - 2, y1: ry - 2, x2: rx + w + 2, y2: ry + h + 2 };
}
function rectsOverlap(a: LabelRect, b: LabelRect): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}
export const MAP_PX = 600;
let cachedTerrainCanvas: HTMLCanvasElement | null = null;
let prewarmScheduled = false;
export function scheduleTerrainPrewarm(): void {
  if (cachedTerrainCanvas || prewarmScheduled || typeof window === "undefined") {
    return;
  }
  prewarmScheduled = true;
  const run = () => {
    getOrBuildTerrainCanvas();
  };
  const win = window as unknown as {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
  };
  if (typeof win.requestIdleCallback === "function") {
    win.requestIdleCallback(run, { timeout: 1500 });
  } else {
    window.setTimeout(run, 350);
  }
}
export function worldToMap(wx: number, wz: number): [number, number] {
  const half = MAP_PX / 2;
  const scale = half / WORLD_CONFIG.islandLimit;
  return [half + wx * scale, half + wz * scale];
}
export function mapToWorld(mx: number, my: number): [number, number] {
  const half = MAP_PX / 2;
  const limit = WORLD_CONFIG.islandLimit;
  const scale = limit / half;
  const wx = Math.max(-limit, Math.min(limit, (mx - half) * scale));
  const wz = Math.max(-limit, Math.min(limit, (my - half) * scale));
  return [Math.round(wx), Math.round(wz)];
}
export function getOrBuildTerrainCanvas(): HTMLCanvasElement {
  if (cachedTerrainCanvas) return cachedTerrainCanvas;
  const offscreen = document.createElement("canvas");
  offscreen.width = MAP_PX;
  offscreen.height = MAP_PX;
  const ctx = offscreen.getContext("2d");
  if (!ctx) return offscreen;
  const img = ctx.createImageData(MAP_PX, MAP_PX);
  const wasmMath = getLoadedWorldMathEngine();
  const wasmRgba = wasmMath?.build_minimap_rgba(MAP_PX) ?? null;
  if (wasmRgba && wasmRgba.length === img.data.length) {
    img.data.set(wasmRgba);
  } else {
    const step = 2;
    const half = MAP_PX / 2;
    const limit = WORLD_CONFIG.islandLimit;
    const invScale = limit / half;
    const data = img.data;
    for (let py = 0; py < MAP_PX; py += step) {
      const wz = Math.round(
        Math.max(-limit, Math.min(limit, (py + 1 - half) * invScale)),
      );
      for (let px = 0; px < MAP_PX; px += step) {
        const wx = Math.round(
          Math.max(-limit, Math.min(limit, (px + 1 - half) * invScale)),
        );
        const h = getTerrainHeight(wx, wz);
        let r = 61;
        let g = 107;
        let b = 60;
        if (isInsideLake(wx, wz) && h < -0.25) {
          r = 14;
          g = 140;
          b = 215;
        } else if (h < -0.5) {
          r = 58;
          g = 76;
          b = 46;
        } else if (h < 0.4) {
          r = 128;
          g = 114;
          b = 82;
        } else if (h < 7.5) {
          r = 56;
          g = 100;
          b = 58;
        } else if (h < 16.5) {
          r = 44;
          g = 82;
          b = 50;
        } else if (h < 28.0) {
          r = 88;
          g = 96;
          b = 108;
        } else {
          r = 142;
          g = 152;
          b = 166;
        }
        const mod = ((h % 8) + 8) % 8;
        if (mod < 0.32) {
          r = Math.max(0, r - 18);
          g = Math.max(0, g - 18);
          b = Math.max(0, b - 18);
        }
        for (let dy = 0; dy < step && py + dy < MAP_PX; dy++) {
          for (let dx = 0; dx < step && px + dx < MAP_PX; dx++) {
            const idx = ((py + dy) * MAP_PX + (px + dx)) * 4;
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = 255;
          }
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  // Lưới tọa độ 6x6
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1;
  const gridStep = MAP_PX / 6;
  for (let i = 1; i < 6; i++) {
    const pos = i * gridStep;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, MAP_PX);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(MAP_PX, pos);
    ctx.stroke();
  }
  const drawLakeOutline = (lx: number, lz: number, radius: number) => {
    const [sx, sy] = worldToMap(lx, lz);
    const rPx = (radius / WORLD_CONFIG.islandLimit) * (MAP_PX / 2);
    ctx.fillStyle = "rgba(14, 165, 233, 0.58)";
    ctx.strokeStyle = "rgba(125, 211, 252, 0.92)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  drawLakeOutline(
    WORLD_CONFIG.oasisX,
    WORLD_CONFIG.oasisZ,
    WORLD_CONFIG.oasisRadius,
  );
  drawLakeOutline(
    WORLD_CONFIG.highlandLakeX,
    WORLD_CONFIG.highlandLakeZ,
    WORLD_CONFIG.highlandLakeRadius,
  );
  const landmarks = [
    {
      label: "💧 Hồ Oasis",
      x: WORLD_CONFIG.oasisX,
      z: WORLD_CONFIG.oasisZ - 42,
      color: "#7dd3fc",
    },
    {
      label: "💧 Hồ Cao Nguyên",
      x: WORLD_CONFIG.highlandLakeX,
      z: WORLD_CONFIG.highlandLakeZ - 48,
      color: "#7dd3fc",
    },
    { label: "🏔️ Núi Đá Đông Nam", x: 215, z: 175, color: "#e2e8f0" },
    { label: "🏔️ Đỉnh Tây Bắc", x: -220, z: -165, color: "#e2e8f0" },
    { label: "🌿 Thung Lũng", x: -165, z: -28, color: "#bbf7d0" },
    { label: "⭐ Trung Tâm", x: 0, z: 36, color: "#fef08a" },
  ];
  LANDMARK_BOXES.length = 0;
  for (const lm of landmarks) {
    const [lx, ly] = worldToMap(lm.x, lm.z);
    LANDMARK_BOXES.push(drawLabelPill(ctx, lm.label, lx, ly, lm.color));
  }
  // Kim chỉ hướng la bàn góc viền bản đồ
  ctx.font = "700 10px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
  ctx.textAlign = "center";
  ctx.fillText("BẮC (N)", MAP_PX / 2, 14);
  ctx.fillText("NAM (S)", MAP_PX / 2, MAP_PX - 6);
  cachedTerrainCanvas = offscreen;
  return offscreen;
}
export function renderWorldMapFrame(
  ctx: CanvasRenderingContext2D,
  bgCanvas: HTMLCanvasElement,
  now: number,
  myId: string | null,
  myPackId: string,
  waypoint: MapWaypoint | null,
): void {
  ctx.clearRect(0, 0, MAP_PX, MAP_PX);
  ctx.drawImage(bgCanvas, 0, 0);
  // 1. Vệt máu truy dấu
  for (let i = 0; i < bloodTrailsMutable.length; i++) {
    const bt = bloodTrailsMutable[i];
    const [bx, by] = worldToMap(bt.x, bt.z);
    ctx.fillStyle = "rgba(220, 38, 38, 0.72)";
    ctx.beginPath();
    ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // 2. Nguồn thức ăn
  for (const id in foodsMutable) {
    const f = foodsMutable[id];
    if (!f || f.amount <= 0) continue;
    const [fx, fy] = worldToMap(f.x, f.z);
    ctx.fillStyle = f.type === "meat" ? "#f43f5e" : "#86efac";
    if (f.type === "meat") {
      ctx.beginPath();
      ctx.moveTo(fx, fy - 5);
      ctx.lineTo(fx + 5, fy);
      ctx.lineTo(fx, fy + 5);
      ctx.lineTo(fx - 5, fy);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(fx - 3, fy - 3, 6, 6);
    }
  }
  // 3. Các sinh vật khác (ưu tiên đồng đội bầy đàn màu xanh dương, chống đè chữ)
  const labelCandidates: Array<{
    name: string;
    px: number;
    py: number;
    color: string;
    priority: number;
  }> = [];
  for (const id in playersMutable) {
    if (id === myId) continue;
    const p = playersMutable[id];
    if (!p) continue;
    const [px, py] = worldToMap(p.x, p.z);
    const isPackmate = Boolean(!p.isAi && myPackId && p.packId === myPackId);
    const isHunting = p.aiState === "CHASE" || p.aiState === "ATTACK";
    ctx.fillStyle = isPackmate
      ? "#38bdf8"
      : isHunting
        ? "#f97316"
        : p.diet === "herbivore"
          ? "#34d399"
          : p.isAi
            ? "#a78bfa"
            : "#ef4444";
    const radius = isPackmate
      ? 6.2
      : !p.isAi
        ? 6
        : p.growth && p.growth > 1.1
          ? 5.5
          : 4.2;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
    if (isPackmate) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    if (isPackmate || !p.isAi || (p.growth && p.growth >= 1.28)) {
      labelCandidates.push({
        name: p.name,
        px,
        py: py - 9,
        color: isPackmate ? "#7dd3fc" : !p.isAi ? "#fca5a5" : "#e9d5ff",
        priority: isPackmate ? 3 : !p.isAi ? 2 : 1,
      });
    }
  }
  labelCandidates.sort((a, b) => b.priority - a.priority);
  const drawnBoxes: LabelRect[] = [...LANDMARK_BOXES];
  ctx.font = "600 10.5px Inter, system-ui, sans-serif";
  for (const item of labelCandidates) {
    const w = ctx.measureText(item.name).width + 10;
    const box: LabelRect = {
      x1: item.px - w / 2 - 2,
      y1: item.py - 14,
      x2: item.px + w / 2 + 2,
      y2: item.py + 4,
    };
    if (drawnBoxes.some((b) => rectsOverlap(b, box))) continue;
    drawnBoxes.push(
      drawLabelPill(
        ctx,
        item.name,
        item.px,
        item.py,
        item.color,
        "600 10.5px Inter, system-ui, sans-serif",
      ),
    );
  }
  const [meX, meY] = worldToMap(
    localTransformMutable.x,
    localTransformMutable.z,
  );
  // 4. Đường dẫn & điểm ghim Waypoint
  if (waypoint) {
    const [wx, wy] = worldToMap(waypoint.x, waypoint.z);
    const distM = Math.round(
      Math.hypot(
        waypoint.x - localTransformMutable.x,
        waypoint.z - localTransformMutable.z,
      ),
    );
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = "rgba(250, 204, 21, 0.9)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(meX, meY);
    ctx.lineTo(wx, wy);
    ctx.stroke();
    ctx.restore();
    const pulse = 9 + Math.sin(now * 0.008) * 3.5;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(wx, wy, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(wx, wy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "bold 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef08a";
    ctx.fillText(`📍 ${distM}m`, wx, wy - 14);
  }
  // 5. Người chơi hiện tại
  const rot = localTransformMutable.rot;
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(meX, meY);
  ctx.lineTo(meX + Math.sin(rot) * 20, meY + Math.cos(rot) * 20);
  ctx.stroke();
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(meX, meY, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}
```

### File: `web\src\features\map\WorldMapModal.tsx` | Size: 8069 bytes | Ext: `.tsx` | Mod: 2026-11-29 23:00:24
```tsx
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getTerrainHeight } from "../../config/world";
import { getLoadedWorldMathEngine } from "../../engine/wasmBridge";
import { localTransformMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import {
  getOrBuildTerrainCanvas,
  MAP_PX,
  mapToWorld,
  renderWorldMapFrame,
} from "./mapRenderer";
export const WorldMapModal: React.FC = () => {
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const setMapOpen = useGameStore((s) => s.setMapOpen);
  const mapWaypoint = useGameStore((s) => s.mapWaypoint);
  const setMapWaypoint = useGameStore((s) => s.setMapWaypoint);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coordLabelRef = useRef<HTMLDivElement>(null);
  const [isRound, setIsRound] = useState(false);
  useEffect(() => {
    if (!isMapOpen) return;
    const bgCanvas = getOrBuildTerrainCanvas();
    const ctx = canvasRef.current?.getContext("2d") ?? null;
    if (!ctx) return;
    let animId = 0;
    let lastDraw = 0;
    const draw = (now: number) => {
      const st = useGameStore.getState();
      renderWorldMapFrame(
        ctx,
        bgCanvas,
        now,
        st.myId,
        st.packId,
        st.mapWaypoint,
      );
    };
    draw(performance.now());
    const loop = (now: number) => {
      if (now - lastDraw >= 50) {
        lastDraw = now;
        draw(now);
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isMapOpen]);
  if (!isMapOpen || typeof document === "undefined") return null;
  const getCoordsFromMouse = (
    e: React.MouseEvent<HTMLCanvasElement>,
  ): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = MAP_PX / Math.max(1, rect.width);
    const scaleY = MAP_PX / Math.max(1, rect.height);
    return mapToWorld(
      (e.clientX - rect.left) * scaleX,
      (e.clientY - rect.top) * scaleY,
    );
  };
  const handleMapClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const [wx, wz] = getCoordsFromMouse(e);
    setMapWaypoint({ x: wx, z: wz });
  };
  const handleMapContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setMapWaypoint(null);
  };
  const handleMapMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!coordLabelRef.current) return;
    const [wx, wz] = getCoordsFromMouse(e);
    const h =
      getLoadedWorldMathEngine()?.get_terrain_height(wx, wz) ??
      getTerrainHeight(wx, wz);
    const wy = Math.round(h * 10) / 10;
    coordLabelRef.current.textContent = `Con trỏ: X ${wx} | Z ${wz} | Cao ${wy}m`;
  };
  const handleMapMouseLeave = () => {
    if (!coordLabelRef.current) return;
    coordLabelRef.current.textContent = `Vị trí bạn: X ${Math.round(localTransformMutable.x)} | Z ${Math.round(localTransformMutable.z)}`;
  };
  return createPortal(
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => setMapOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2, 6, 23, 0.76)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        zIndex: 950,
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--bg-panel-solid)",
          border: "1px solid rgba(52, 211, 153, 0.5)",
          borderRadius: "18px",
          padding: "16px 20px",
          boxShadow: "var(--shadow-modal)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
          maxWidth: "94vw",
          maxHeight: "95vh",
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "15px",
                fontWeight: 900,
                color: "#4ade80",
                letterSpacing: "1px",
              }}
            >
              🗺️ BẢN ĐỒ TOÀN ĐẢO KHỦNG LONG (900m × 900m)
            </div>
            <div style={{ fontSize: "11px", color: "#94a3b8" }}>
              Click trái để <b>đặt ghim dẫn đường 📍</b> (hiện cột sáng 3D
              trên đảo) • Click phải xóa ghim
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={() => setIsRound((v) => !v)}
              style={{
                background: "#1e293b",
                border: "1px solid rgba(56, 189, 248, 0.45)",
                color: "#7dd3fc",
                padding: "5px 10px",
                borderRadius: "7px",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {isRound ? "⬜ Dạng Vuông" : "⭕ Dạng Tròn"}
            </button>
            {mapWaypoint && (
              <button
                onClick={() => setMapWaypoint(null)}
                style={{
                  background: "rgba(239, 68, 68, 0.2)",
                  border: "1px solid rgba(239, 68, 68, 0.5)",
                  color: "#fca5a5",
                  padding: "5px 10px",
                  borderRadius: "7px",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ✕ Xóa ghim
              </button>
            )}
            <button
              onClick={() => setMapOpen(false)}
              style={{
                background: "#dc2626",
                border: "none",
                color: "#fff",
                padding: "5px 12px",
                borderRadius: "7px",
                fontSize: "12px",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Đóng [M / Esc]
            </button>
          </div>
        </div>
        <div
          style={{
            width: "min(600px, 74vmin)",
            height: "min(600px, 74vmin)",
            position: "relative",
            borderRadius: isRound ? "50%" : "12px",
            overflow: "hidden",
            border: "2px solid rgba(52, 211, 153, 0.55)",
            boxShadow: "0 0 30px rgba(16, 185, 129, 0.25)",
            flexShrink: 0,
          }}
        >
          <canvas
            ref={canvasRef}
            width={MAP_PX}
            height={MAP_PX}
            onClick={handleMapClick}
            onContextMenu={handleMapContextMenu}
            onMouseMove={handleMapMouseMove}
            onMouseLeave={handleMapMouseLeave}
            style={{
              width: "100%",
              height: "100%",
              cursor: "crosshair",
              display: "block",
            }}
          />
        </div>
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "11px",
            color: "#cbd5e1",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <div>
            🟡 Bạn • 🩵 Bầy đàn • 🔴 Người chơi • 🟢 Ăn cỏ • 🟣 Ăn thịt AI • 🩸
            Vệt máu • ♦️ Thịt
          </div>
          <div ref={coordLabelRef} style={{ color: "#fde047", fontWeight: 700 }}>
            {`Vị trí bạn: X ${Math.round(localTransformMutable.x)} | Z ${Math.round(localTransformMutable.z)}`}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
```

### File: `web\src\features\overlays\CombatFeed.tsx` | Size: 3920 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:26:57
```tsx
import React, { useEffect, useState } from "react";
import { combatEventsQueue, playersMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
interface FeedItem {
  id: string;
  text: string;
  color: string;
  bg: string;
  border: string;
}
export const CombatFeed: React.FC = () => {
  const myId = useGameStore((s) => s.myId);
  const [items, setItems] = useState<FeedItem[]>([]);
  useEffect(() => {
    const refresh = () => {
      const now = performance.now();
      const next: FeedItem[] = [];
      for (let i = combatEventsQueue.length - 1; i >= 0 && next.length < 4; i--) {
        const ev = combatEventsQueue[i];
        if (now - ev.createdAt > 4200) continue;
        if (ev.attackType === "roar") continue;
        const isMeAtk = Boolean(myId && ev.attackerId === myId);
        const isMeTarget = Boolean(myId && ev.targetId === myId);
        if (!isMeAtk && !isMeTarget && !ev.isKill) continue;
        const atkName = playersMutable[ev.attackerId]?.name || "Khủng long";
        const tgtName = playersMutable[ev.targetId]?.name || "Mục tiêu";
        if (ev.attackType === "heal" && isMeTarget) {
          next.push({
            id: ev.id,
            text: `💚 +${ev.damage} HP`,
            color: "#86efac",
            bg: "rgba(6, 78, 59, 0.78)",
            border: "rgba(52, 211, 153, 0.45)",
          });
        } else if (ev.attackType === "bleed" && isMeTarget) {
          next.push({
            id: ev.id,
            text: `🩸 Chảy máu -${ev.damage} HP`,
            color: "#fca5a5",
            bg: "rgba(127, 29, 29, 0.78)",
            border: "rgba(248, 113, 113, 0.45)",
          });
        } else if (ev.isKill) {
          next.push({
            id: ev.id,
            text: `💀 ${atkName} đã hạ gục ${tgtName}!`,
            color: "#fde047",
            bg: "rgba(120, 53, 15, 0.85)",
            border: "rgba(250, 204, 21, 0.55)",
          });
        } else if (isMeAtk) {
          const icon =
            ev.attackType === "bonebreak"
              ? "🦴"
              : ev.attackType === "special"
                ? "⚡"
                : "⚔️";
          next.push({
            id: ev.id,
            text: `${icon} Gây ${ev.damage} ST lên ${tgtName}`,
            color: "#fed7aa",
            bg: "rgba(124, 45, 18, 0.82)",
            border: "rgba(251, 146, 60, 0.5)",
          });
        } else if (isMeTarget) {
          next.push({
            id: ev.id,
            text: `💥 ${atkName} cắn -${ev.damage} HP`,
            color: "#fecaca",
            bg: "rgba(127, 29, 29, 0.84)",
            border: "rgba(239, 68, 68, 0.55)",
          });
        }
      }
      setItems((prev) => {
        if (
          prev.length === next.length &&
          prev.every((p, idx) => p.id === next[idx].id)
        ) {
          return prev;
        }
        return next;
      });
    };
    refresh();
    const timer = window.setInterval(refresh, 220);
    return () => window.clearInterval(timer);
  }, [myId]);
  if (items.length === 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        bottom: "22px",
        left: "16px",
        display: "flex",
        flexDirection: "column-reverse",
        gap: "6px",
        pointerEvents: "none",
        maxWidth: "clamp(170px, calc(50vw - 255px), 270px)",
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="hud-glass"
          style={{
            background: item.bg,
            border: `1px solid ${item.border}`,
            color: item.color,
            padding: "5px 11px",
            borderRadius: "8px",
            fontSize: "11.5px",
            fontWeight: 700,
            boxShadow: "0 6px 18px rgba(0, 0, 0, 0.45)",
          }}
        >
          {item.text}
        </div>
      ))}
    </div>
  );
};
```

### File: `web\src\features\overlays\ControlsHelp.tsx` | Size: 3101 bytes | Ext: `.tsx` | Mod: 2026-11-29 23:15:01
```tsx
import React from "react";
import { useGameStore } from "../../store/useGameStore";
export const ControlsHelp: React.FC = () => {
  const showHelp = useGameStore((s) => s.showHelp);
  const toggleHelp = useGameStore((s) => s.toggleHelp);
  if (!showHelp) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: "60px",
        left: "16px",
        pointerEvents: "auto",
      }}
    >
      <div
        style={{
          background: "var(--bg-panel-solid)",
          border: "1px solid rgba(56, 189, 248, 0.35)",
          borderRadius: "12px",
          padding: "12px 16px",
          fontSize: "11.5px",
          color: "#cbd5e1",
          display: "flex",
          flexDirection: "column",
          gap: "5px",
          width: "355px",
          boxShadow: "var(--shadow-panel)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 700,
            color: "#38bdf8",
            marginBottom: "2px",
          }}
        >
          <span>🎮 PHÍM ĐIỀU KHIỂN (3D WEB + RUST WASM)</span>
          <span
            onClick={toggleHelp}
            style={{ cursor: "pointer", color: "#94a3b8" }}
          >
            ✕
          </span>
        </div>
        <div>
          • <b>W / A / S / D (↑ ← ↓ →):</b> Di chuyển &amp; Rẽ
        </div>
        <div>
          • <b>Giữ Shift / Phím C:</b> Chạy nhanh / Rón rén ẩn nấp
        </div>
        <div>
          • <b>Chuột Phải + Kéo / Lăn:</b> Xoay 360° ngắm trời &amp; Zoom
        </div>
        <div>
          • <b>Chuột Trái / Space / F / E:</b> Cắn / Quất đuôi (E)
        </div>
        <div>
          • <b>Phím V:</b> Kỹ năng đặc trưng loài (Nghiền xương / Húc văng /
          Quất gai / Vồ mồi)
        </div>
        <div>
          • <b>Phím 1 / 2 / 3 / 4 / R:</b> 4 kiểu gọi (Lãnh thổ / Thân thiện /
          Đe dọa / Kêu cứu)
        </div>
        <div>
          • <b>Phím G:</b> Uống nước tại hồ / Ăn thịt &amp; quả (+Lớn)
        </div>
        <div>
          • <b>Phím H / Nút HUD:</b> Nghỉ ngơi (+20 HP/s, khóa hành động, mở sau
          3s)
        </div>
        <div>
          • <b>Phím M / Bấm Radar:</b> Mở Bản đồ toàn đảo &amp; ghim dẫn đường
          📍
        </div>
        <div>
          • <b>Phím N / Q:</b> Tầm nhìn đêm / Đánh hơi thức ăn &amp; vệt máu
        </div>
        <div>
          • <b>Phím Tab / Nút 🏆:</b> Bảng sinh tồn &amp; Mời vào Bầy đàn
        </div>
        <div>
          • <b>Phím T / Phím [ ]:</b> Xoay hướng đầu thú 90° / Chỉnh cỡ thú
        </div>
        <div>
          • <b>Ngoài giao chiến 30s:</b> Tự động hồi +5 HP/giây
        </div>
      </div>
    </div>
  );
};
```

### File: `web\src\features\overlays\DamageOverlay.tsx` | Size: 874 bytes | Ext: `.tsx` | Mod: 2026-11-30 01:22:02
```tsx
import React, { useEffect, useState } from "react";
import { useGameStore } from "../../store/useGameStore";
export const DamageOverlay: React.FC = () => {
  const lastDamagedAt = useGameStore((s) => s.lastDamagedAt);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!lastDamagedAt) return;
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 380);
    return () => window.clearTimeout(timer);
  }, [lastDamagedAt]);
  if (!visible) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        background:
          "radial-gradient(circle, transparent 52%, rgba(220, 38, 38, 0.48) 100%)",
        willChange: "opacity",
        transition: "opacity 0.25s ease-out",
        zIndex: 60,
      }}
    />
  );
};
```

### File: `web\src\features\overlays\DeathOverlay.tsx` | Size: 2361 bytes | Ext: `.tsx` | Mod: 2026-11-29 23:42:15
```tsx
import React from "react";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
export const DeathOverlay: React.FC = () => {
  const deathInfo = useGameStore((s) => s.deathInfo);
  const dismissDeathOverlay = useGameStore((s) => s.dismissDeathOverlay);
  if (!deathInfo) return null;
  const handleContinue = () => {
    ipcSocket.sendRespawn();
    dismissDeathOverlay();
  };
  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        inset: 0,
        background:
          "radial-gradient(circle, rgba(127,29,29,0.45) 0%, rgba(2,6,23,0.84) 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        zIndex: 850,
      }}
    >
      <div
        style={{
          background: "var(--bg-panel-solid)",
          border: "1px solid rgba(239, 68, 68, 0.55)",
          borderRadius: "16px",
          padding: "28px 36px",
          textAlign: "center",
          maxWidth: "400px",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div style={{ fontSize: "42px", marginBottom: "8px" }}>💀</div>
        <h2
          style={{
            margin: "0 0 8px 0",
            color: "#f87171",
            fontSize: "22px",
            fontWeight: 900,
            letterSpacing: "1.5px",
          }}
        >
          BẠN ĐÃ BỊ HẠ GỤC!
        </h2>
        <p
          style={{ margin: "0 0 6px 0", color: "#e2e8f0", fontSize: "13.5px" }}
        >
          Nguyên nhân: <b style={{ color: "#fde047" }}>{deathInfo.killedBy}</b>
        </p>
        <p style={{ margin: "0 0 18px 0", color: "#94a3b8", fontSize: "12px" }}>
          Bấm nút bên dưới để hồi sinh ở vị trí mới dưới dạng con non (45% trưởng
          thành).
        </p>
        <button
          onClick={handleContinue}
          style={{
            padding: "10px 24px",
            borderRadius: "8px",
            border: "none",
            background: "linear-gradient(135deg, #16a34a, #15803d)",
            color: "#fff",
            fontWeight: 800,
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          Tiếp tục sinh tồn
        </button>
      </div>
    </div>
  );
};
```

### File: `web\src\features\overlays\NightVisionOverlay.tsx` | Size: 2044 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:26:57
```tsx
import React, { useEffect, useState } from "react";
import { getDinoSpec } from "../../config/species";
import { worldTimeMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
export const NightVisionOverlay: React.FC = () => {
  const nightVision = useGameStore((s) => s.nightVision);
  const selectedModel = useGameStore((s) => s.selectedModel);
  const [isDaytime, setIsDaytime] = useState(false);
  useEffect(() => {
    if (!nightVision) return;
    const check = () => {
      const sunAngle = (worldTimeMutable.value - 0.25) * Math.PI * 2;
      setIsDaytime(Math.sin(sunAngle) > 0.15);
    };
    check();
    const timer = window.setInterval(check, 500);
    return () => window.clearInterval(timer);
  }, [nightVision]);
  if (!nightVision) return null;
  const dino = getDinoSpec(selectedModel);
  const nvRadius = dino.diet === "carnivore" ? 55 : 42;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        background: isDaytime
          ? "radial-gradient(circle, transparent 58%, rgba(6, 78, 59, 0.22) 100%)"
          : "radial-gradient(circle, rgba(16, 185, 129, 0.03) 36%, rgba(2, 18, 14, 0.52) 82%, rgba(0, 6, 5, 0.80) 100%)",
        boxShadow: "inset 0 0 90px rgba(6, 78, 59, 0.35)",
        zIndex: 45,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "64px",
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(4, 38, 29, 0.86)",
          border: "1px solid #34d399",
          color: "#6ee7b7",
          padding: "5px 14px",
          borderRadius: "999px",
          fontSize: "11px",
          fontWeight: 800,
          letterSpacing: "0.8px",
          whiteSpace: "nowrap",
        }}
      >
        👁️ TẦM NHÌN BAN ĐÊM • RÕ TRONG BÁN KÍNH {nvRadius}m [N]
        {isDaytime ? " • (Đang ban ngày)" : ""}
      </div>
    </div>
  );
};
```

### File: `web\src\features\radar\RadarMinimap.tsx` | Size: 7066 bytes | Ext: `.tsx` | Mod: 2026-11-27 22:20:06
```tsx
import React, { useEffect, useRef } from "react";
import { WORLD_CONFIG } from "../../config/world";
import {
  foodsMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
const RADAR_WORLD_RANGE = 240;
const RADAR_MAX_DIST_SQ = (RADAR_WORLD_RANGE + 18) * (RADAR_WORLD_RANGE + 18);
export const RadarMinimap: React.FC = () => {
  const setMapOpen = useGameStore((s) => s.setMapOpen);
  const mapWaypoint = useGameStore((s) => s.mapWaypoint);
  const radarCanvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = radarCanvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    if (!canvas || !ctx) return;
    let animId = 0;
    let lastDraw = 0;
    const renderRadar = (now: number) => {
      if (now - lastDraw >= 50) {
        lastDraw = now;
        const w = canvas.width;
        const h = canvas.height;
        const cx = w * 0.5;
        const cy = h * 0.5;
        const radarRadius = w * 0.48;
        const mapScale = radarRadius / RADAR_WORLD_RANGE;
        const meX = localTransformMutable.x;
        const meZ = localTransformMutable.z;
        const st = useGameStore.getState();
        const myId = st.myId;
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radarRadius, 0, Math.PI * 2);
        ctx.clip();
        ctx.strokeStyle = "rgba(52, 211, 153, 0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, w * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        const drawLake = (lx: number, lz: number, r: number) => {
          const sx = cx + (lx - meX) * mapScale;
          const sz = cy + (lz - meZ) * mapScale;
          ctx.fillStyle = "rgba(14, 165, 233, 0.55)";
          ctx.beginPath();
          ctx.arc(sx, sz, Math.max(4, r * mapScale), 0, Math.PI * 2);
          ctx.fill();
        };
        drawLake(
          WORLD_CONFIG.oasisX,
          WORLD_CONFIG.oasisZ,
          WORLD_CONFIG.oasisRadius,
        );
        drawLake(
          WORLD_CONFIG.highlandLakeX,
          WORLD_CONFIG.highlandLakeZ,
          WORLD_CONFIG.highlandLakeRadius,
        );
        for (const id in foodsMutable) {
          const f = foodsMutable[id];
          if (!f || f.amount <= 0) continue;
          const dx = f.x - meX;
          const dz = f.z - meZ;
          if (dx * dx + dz * dz > RADAR_MAX_DIST_SQ) continue;
          ctx.fillStyle = f.type === "meat" ? "#f43f5e" : "#86efac";
          ctx.fillRect(cx + dx * mapScale - 2, cy + dz * mapScale - 2, 4, 4);
        }
        for (const id in playersMutable) {
          if (id === myId) continue;
          const p = playersMutable[id];
          if (!p) continue;
          const dx = p.x - meX;
          const dz = p.z - meZ;
          if (dx * dx + dz * dz > RADAR_MAX_DIST_SQ) continue;
          const px = cx + dx * mapScale;
          const pz = cy + dz * mapScale;
          const isPackmate = Boolean(
            !p.isAi && st.packId && p.packId === st.packId,
          );
          const isHunting = p.aiState === "CHASE" || p.aiState === "ATTACK";
          ctx.fillStyle = isPackmate
            ? "#38bdf8"
            : isHunting
              ? "#f97316"
              : p.diet === "herbivore"
                ? "#34d399"
                : p.isAi
                  ? "#818cf8"
                  : "#ef4444";
          const dotSize = isPackmate
            ? 4.6
            : p.growth && p.growth > 1.1
              ? 4.8
              : p.growth && p.growth < 0.55
                ? 2.6
                : 3.6;
          ctx.beginPath();
          ctx.arc(px, pz, dotSize, 0, Math.PI * 2);
          ctx.fill();
          if (isPackmate) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
        const wp = st.mapWaypoint;
        if (wp) {
          let dx = (wp.x - meX) * mapScale;
          let dz = (wp.z - meZ) * mapScale;
          const d = Math.hypot(dx, dz);
          if (d > radarRadius - 6) {
            dx = (dx / d) * (radarRadius - 6);
            dz = (dz / d) * (radarRadius - 6);
          }
          const wx = cx + dx;
          const wz = cy + dz;
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(wx, wz - 5);
          ctx.lineTo(wx + 5, wz);
          ctx.lineTo(wx, wz + 5);
          ctx.lineTo(wx - 5, wz);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(
          cx + Math.sin(localTransformMutable.rot) * 12,
          cy + Math.cos(localTransformMutable.rot) * 12,
        );
        ctx.stroke();
        ctx.font = "bold 9px Inter, system-ui, sans-serif";
        ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
        ctx.textAlign = "center";
        ctx.fillText("N", cx, 11);
        ctx.restore();
      }
      animId = requestAnimationFrame(renderRadar);
    };
    animId = requestAnimationFrame(renderRadar);
    return () => cancelAnimationFrame(animId);
  }, []);
  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        setMapOpen(true);
      }}
      title="Bấm để mở Bản Đồ Toàn Đảo (Phím M)"
      style={{
        position: "absolute",
        bottom: "22px",
        right: "20px",
        background: "var(--bg-panel)",
        border: mapWaypoint
          ? "1px solid rgba(250, 204, 21, 0.55)"
          : "1px solid rgba(52, 211, 153, 0.35)",
        borderRadius: "12px",
        padding: "10px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "4px",
        pointerEvents: "auto",
        cursor: "pointer",
        boxShadow: "var(--shadow-panel)",
      }}
    >
      <div
        style={{
          fontSize: "10px",
          fontWeight: 800,
          color: "#34d399",
          letterSpacing: "0.8px",
        }}
      >
        🗺️ BẤM MỞ BẢN ĐỒ [M]
      </div>
      <div style={{ width: "136px", height: "136px", flexShrink: 0 }}>
        <canvas
          ref={radarCanvasRef}
          width={136}
          height={136}
          style={{
            width: "136px",
            height: "136px",
            borderRadius: "50%",
            background: "#090d16",
          }}
        />
      </div>
      <div
        style={{ fontSize: "9px", color: mapWaypoint ? "#fde047" : "#94a3b8" }}
      >
        {mapWaypoint
          ? `📍 Đang ghim (${Math.round(mapWaypoint.x)}, ${Math.round(mapWaypoint.z)})`
          : "🟡 Bạn • 🩵 Bầy • 🟢 Cỏ • 🟣 Thịt"}
      </div>
    </div>
  );
};
```

### File: `web\src\features\settings\SettingsModal.tsx` | Size: 8506 bytes | Ext: `.tsx` | Mod: 2026-11-29 21:20:52
```tsx
import React from "react";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
import type { GraphicsQuality } from "../../types";
const QUALITIES: Array<{ id: GraphicsQuality; label: string }> = [
  { id: "low", label: "Thấp (Max FPS)" },
  { id: "medium", label: "Trung bình" },
  { id: "high", label: "Cao" },
];
export const SettingsModal: React.FC = () => {
  const isSettingsOpen = useGameStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const brightness = useGameStore((s) => s.brightness);
  const setBrightness = useGameStore((s) => s.setBrightness);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const setSoundEnabled = useGameStore((s) => s.setSoundEnabled);
  const dinoScaleMultiplier = useGameStore((s) => s.dinoScaleMultiplier);
  const setDinoScaleMultiplier = useGameStore((s) => s.setDinoScaleMultiplier);
  const rotateModel90 = useGameStore((s) => s.rotateModel90);
  const setJoined = useGameStore((s) => s.setJoined);
  if (!isSettingsOpen) return null;
  const handleLeave = () => {
    setSettingsOpen(false);
    ipcSocket.leave();
    setJoined(false);
  };
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2, 6, 23, 0.58)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        zIndex: 800,
      }}
      onClick={() => setSettingsOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "385px",
          background: "var(--bg-panel-solid)",
          border: "1px solid var(--border-emerald)",
          borderRadius: "14px",
          padding: "20px 22px",
          boxShadow: "var(--shadow-modal)",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "16px", fontWeight: 800, color: "#4ade80" }}>
            ⚙️ CÀI ĐẶT GAME (3D WEB + WASM)
          </span>
          <button
            onClick={() => setSettingsOpen(false)}
            style={{
              background: "transparent",
              border: "none",
              color: "#94a3b8",
              fontSize: "18px",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
              marginBottom: "6px",
            }}
          >
            <span style={{ color: "#cbd5e1", fontWeight: 600 }}>
              ☀️ Độ sáng màn hình
            </span>
            <span style={{ color: "#fde047", fontWeight: 700 }}>
              {Math.round(brightness * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.8}
            max={2.1}
            step={0.05}
            value={brightness}
            onChange={(e) => setBrightness(parseFloat(e.target.value))}
            style={{ width: "100%", accentColor: "#10b981", cursor: "pointer" }}
          />
        </div>
        <div>
          <div
            style={{
              fontSize: "12px",
              color: "#cbd5e1",
              fontWeight: 600,
              marginBottom: "6px",
            }}
          >
            🖥️ Chất lượng Đồ họa 3D (Tối ưu FPS)
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "6px",
            }}
          >
            {QUALITIES.map((q) => {
              const active = graphicsQuality === q.id;
              return (
                <button
                  key={q.id}
                  onClick={() => setGraphicsQuality(q.id)}
                  style={{
                    padding: "7px 6px",
                    borderRadius: "7px",
                    fontSize: "11px",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: active
                      ? "1px solid #10b981"
                      : "1px solid rgba(255,255,255,0.12)",
                    background: active ? "rgba(16, 185, 129, 0.25)" : "#1e293b",
                    color: active ? "#4ade80" : "#cbd5e1",
                  }}
                >
                  {q.label}
                </button>
              );
            })}
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "8px",
          }}
        >
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            style={{
              padding: "9px 10px",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.14)",
              background: soundEnabled ? "rgba(16, 185, 129, 0.2)" : "#1e293b",
              color: soundEnabled ? "#4ade80" : "#94a3b8",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {soundEnabled ? "🔊 Âm thanh: BẬT" : "🔇 Âm thanh: TẮT"}
          </button>
          <button
            onClick={rotateModel90}
            style={{
              padding: "9px 10px",
              borderRadius: "8px",
              border: "1px solid #38bdf8",
              background: "rgba(56, 189, 248, 0.14)",
              color: "#38bdf8",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ↻ Xoay đầu 90° (T)
          </button>
        </div>
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
              marginBottom: "6px",
            }}
          >
            <span style={{ color: "#cbd5e1", fontWeight: 600 }}>
              📏 Hệ số Kích thước Thú ([ / ])
            </span>
            <span style={{ color: "#34d399", fontWeight: 700 }}>
              {dinoScaleMultiplier.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min={0.4}
            max={2.2}
            step={0.1}
            value={dinoScaleMultiplier}
            onChange={(e) => setDinoScaleMultiplier(parseFloat(e.target.value))}
            style={{ width: "100%", accentColor: "#10b981", cursor: "pointer" }}
          />
        </div>
        <hr
          style={{
            border: "none",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            margin: "2px 0",
          }}
        />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "8px",
          }}
        >
          <button
            onClick={() => setSettingsOpen(false)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "none",
              background: "#16a34a",
              color: "#fff",
              fontWeight: 700,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            Tiếp tục chơi
          </button>
          <button
            onClick={handleLeave}
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid rgba(239, 68, 68, 0.5)",
              background: "rgba(239, 68, 68, 0.2)",
              color: "#fca5a5",
              fontWeight: 700,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            🚪 Đổi Loài / Rời
          </button>
        </div>
      </div>
    </div>
  );
};
```

### File: `web\src\features\topbar\TopStatusBar.tsx` | Size: 7871 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:26:57
```tsx
import React, { useEffect, useState } from "react";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { worldTimeMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { WeatherType } from "../../types";
const WEATHER_BADGE: Record<WeatherType, { label: string; color: string }> = {
  clear: { label: "🌤️ Quang", color: "#fde68a" },
  fog: { label: "🌫️ Sương mù", color: "#cbd5e1" },
  rain: { label: "🌧️ Mưa rào", color: "#7dd3fc" },
  storm: { label: "⛈️ Bão giông", color: "#c084fc" },
};
export const TopStatusBar: React.FC = () => {
  const selectedModel = useGameStore((s) => s.selectedModel);
  const playerCount = useGameStore((s) => s.playerIds.length);
  const kills = useGameStore((s) => s.kills);
  const weather = useGameStore((s) => s.weather);
  const fps = useGameStore((s) => s.fps);
  const ipcConnected = useGameStore((s) => s.ipcConnected);
  const serverConnected = useGameStore((s) => s.serverConnected);
  const isSettingsOpen = useGameStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const isChatVisible = useGameStore((s) => s.isChatVisible);
  const toggleChatVisible = useGameStore((s) => s.toggleChatVisible);
  const showHelp = useGameStore((s) => s.showHelp);
  const toggleHelp = useGameStore((s) => s.toggleHelp);
  const rotateModel90 = useGameStore((s) => s.rotateModel90);
  const nightVision = useGameStore((s) => s.nightVision);
  const toggleNightVision = useGameStore((s) => s.toggleNightVision);
  const scentRemaining = useGameStore((s) => s.scentRemaining);
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const toggleMapOpen = useGameStore((s) => s.toggleMapOpen);
  const showLeaderboard = useGameStore((s) => s.showLeaderboard);
  const setShowLeaderboard = useGameStore((s) => s.setShowLeaderboard);
  const [clockLabel, setClockLabel] = useState("☀️ 08:30");
  useEffect(() => {
    const syncClock = () => {
      const totalMins = Math.floor(worldTimeMutable.value * 24 * 60);
      const hh = Math.floor(totalMins / 60) % 24;
      const mm = totalMins % 60;
      const icon = hh >= 6 && hh < 18 ? "☀️" : "🌙";
      setClockLabel(
        `${icon} ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
      );
    };
    syncClock();
    const timer = window.setInterval(syncClock, 500);
    return () => window.clearInterval(timer);
  }, []);
  const dino = getDinoSpec(selectedModel);
  const weatherMeta = WEATHER_BADGE[weather] || WEATHER_BADGE.clear;
  const fpsColor = fps >= 55 ? "#4ade80" : fps >= 30 ? "#facc15" : "#f87171";
  const online = ipcConnected && serverConnected;
  const iconBtnStyle = (active: boolean): React.CSSProperties => ({
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    border: active ? "1px solid #34d399" : "1px solid rgba(255,255,255,0.16)",
    background: active
      ? "rgba(16, 185, 129, 0.30)"
      : "rgba(11, 18, 32, 0.80)",
    color: "#f8fafc",
    fontSize: "17px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: active
      ? "0 4px 16px rgba(16, 185, 129, 0.35)"
      : "0 4px 12px rgba(0,0,0,0.4)",
  });
  const handleBtn =
    (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.currentTarget.blur();
      fn();
    };
  return (
    <div
      style={{
        position: "absolute",
        top: "14px",
        left: "16px",
        maxWidth: "calc(100vw - 32px)",
        display: "flex",
        alignItems: "center",
        flexWrap: "nowrap",
        overflowX: "auto",
        gap: "8px",
        pointerEvents: "auto",
      }}
    >
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(() => setSettingsOpen(!isSettingsOpen))}
        title="Cài đặt & Đồ họa"
        style={iconBtnStyle(isSettingsOpen)}
      >
        ⚙️
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(toggleChatVisible)}
        title="Ẩn / Hiện khung Chat"
        style={iconBtnStyle(isChatVisible)}
      >
        💬
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(toggleHelp)}
        title="Bảng phím điều khiển"
        style={iconBtnStyle(showHelp)}
      >
        🎮
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(rotateModel90)}
        title="Xoay hướng đầu thú 90° (Phím T)"
        style={iconBtnStyle(false)}
      >
        ↻
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(toggleNightVision)}
        title="Tầm nhìn Ban Đêm (Phím N)"
        style={iconBtnStyle(nightVision)}
      >
        👁️
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(() => ipcSocket.triggerScent())}
        title="Đánh hơi thức ăn, nước & vệt máu (Phím Q)"
        style={iconBtnStyle(scentRemaining > 0)}
      >
        👃
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(toggleMapOpen)}
        title="Mở Bản Đồ Toàn Đảo (Phím M)"
        style={iconBtnStyle(isMapOpen)}
      >
        🗺️
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(() => setShowLeaderboard(!showLeaderboard))}
        title="Bảng Sinh Tồn & Bầy Đàn (Tab)"
        style={iconBtnStyle(showLeaderboard)}
      >
        🏆
      </button>
      <div
        className="hud-glass"
        style={{
          height: "38px",
          background: "rgba(11, 18, 32, 0.88)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "10px",
          padding: "0 14px",
          display: "flex",
          alignItems: "center",
          gap: "11px",
          fontSize: "12px",
          fontWeight: 700,
          whiteSpace: "nowrap",
          flexShrink: 0,
          boxShadow: "0 6px 16px rgba(0,0,0,0.4)",
        }}
      >
        <span style={{ color: "#4ade80" }}>
          {dino.icon} {dino.species}
        </span>
        <span style={{ color: "#475569" }}>|</span>
        <span style={{ color: "#fde047" }}>{clockLabel}</span>
        <span style={{ color: weatherMeta.color }}>{weatherMeta.label}</span>
        {scentRemaining > 0 && (
          <span style={{ color: "#38bdf8" }}>
            👃 {scentRemaining.toFixed(1)}s
          </span>
        )}
        <span style={{ color: "#f87171" }}>💀 {kills}</span>
        <span
          style={{
            color: "#38bdf8",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          <span
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              background: online ? "#22c55e" : "#ef4444",
            }}
          />
          {playerCount}
        </span>
        <span
          style={{
            color: fpsColor,
            display: "inline-block",
            minWidth: "64px",
            textAlign: "right",
            fontFamily:
              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {fps} FPS
        </span>
      </div>
    </div>
  );
};
```

### File: `web\src\features\vitals\ActionBar.tsx` | Size: 5619 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:05:14
```tsx
import React from "react";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { soundEngine } from "../../services/soundEngine";
import { useGameStore } from "../../store/useGameStore";
export const ActionBar: React.FC = () => {
  const selectedModel = useGameStore((s) => s.selectedModel);
  const specialCd = useGameStore((s) => s.specialCd);
  const isResting = useGameStore((s) => s.isResting);
  const restUnlockLeft = useGameStore((s) => s.restUnlockLeft);
  const combatTimerLeft = useGameStore((s) => s.combatTimerLeft);
  const regenRate = useGameStore((s) => s.regenRate);
  const dino = getDinoSpec(selectedModel);
  const canExitRest = isResting && restUnlockLeft <= 0;
  const canUseSpecial = !isResting && specialCd <= 0;
  const maxCd = Math.max(1, dino.special.cooldown);
  const cdProgressPct =
    specialCd > 0 ? Math.min(100, (specialCd / maxCd) * 100) : 0;
  const handleRestClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    if (!isResting) {
      ipcSocket.sendToggleRest();
      soundEngine.playRest(true);
    } else if (canExitRest) {
      ipcSocket.sendToggleRest();
      soundEngine.playRest(false);
    }
  };
  const handleSpecialClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    if (!canUseSpecial) return;
    ipcSocket.markLocalSpecialAudio();
    ipcSocket.sendSpecial();
    soundEngine.playSpecial();
  };
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "8px",
        pointerEvents: "auto",
      }}
    >
      <button
        onClick={handleSpecialClick}
        disabled={!canUseSpecial}
        title={dino.special.desc}
        className="hud-icon-btn"
        style={{
          position: "relative",
          overflow: "hidden",
          background: canUseSpecial
            ? "linear-gradient(135deg, #d97706, #b45309)"
            : "rgba(15, 23, 42, 0.88)",
          border: canUseSpecial
            ? "1px solid #fbbf24"
            : "1px solid rgba(148, 163, 184, 0.3)",
          color: canUseSpecial ? "#fffbeb" : "#cbd5e1",
          padding: "6px 14px",
          borderRadius: "999px",
          fontSize: "12px",
          fontWeight: 800,
          cursor: canUseSpecial ? "pointer" : "not-allowed",
          boxShadow: canUseSpecial
            ? "0 4px 16px rgba(245, 158, 11, 0.45)"
            : "none",
        }}
      >
        {cdProgressPct > 0 && (
          <span
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: `${100 - cdProgressPct}%`,
              background: "rgba(245, 158, 11, 0.25)",
              transition: "width 0.15s linear",
            }}
          />
        )}
        <span style={{ position: "relative" }}>
          {specialCd > 0
            ? `⏳ ${dino.special.name} (${specialCd.toFixed(1)}s)`
            : `⚡ ${dino.special.name} [V]`}
        </span>
      </button>
      {!isResting ? (
        <button
          onClick={handleRestClick}
          className="hud-icon-btn"
          style={{
            background: "rgba(15, 23, 42, 0.88)",
            border: "1px solid #38bdf8",
            color: "#7dd3fc",
            padding: "6px 14px",
            borderRadius: "999px",
            fontSize: "12px",
            fontWeight: 800,
            cursor: "pointer",
            boxShadow: "0 4px 14px rgba(0,0,0,0.45)",
          }}
        >
          💤 Nghỉ ngơi (+20 HP/s) [H]
        </button>
      ) : (
        <button
          onClick={handleRestClick}
          disabled={!canExitRest}
          className="hud-icon-btn"
          style={{
            background: canExitRest
              ? "linear-gradient(135deg, #0284c7, #0369a1)"
              : "rgba(30, 41, 59, 0.92)",
            border: canExitRest
              ? "1px solid #38bdf8"
              : "1px solid rgba(148, 163, 184, 0.35)",
            color: canExitRest ? "#ffffff" : "#94a3b8",
            padding: "7px 18px",
            borderRadius: "999px",
            fontSize: "12.5px",
            fontWeight: 800,
            cursor: canExitRest ? "pointer" : "not-allowed",
            boxShadow: canExitRest
              ? "0 0 18px rgba(56, 189, 248, 0.55)"
              : "none",
          }}
        >
          {canExitRest
            ? "✅ HẾT NGHỈ NGƠI [H]"
            : `🔒 Hết nghỉ ngơi (mở sau ${restUnlockLeft.toFixed(1)}s)`}
        </button>
      )}
      {combatTimerLeft > 0 && !isResting && (
        <div
          style={{
            background: "rgba(127, 29, 29, 0.9)",
            border: "1px solid #f87171",
            color: "#fecaca",
            padding: "6px 12px",
            borderRadius: "999px",
            fontSize: "11.5px",
            fontWeight: 800,
          }}
        >
          ⚔️ Giao chiến ({combatTimerLeft}s nữa hồi +5 HP/s)
        </div>
      )}
      {regenRate > 0 && (
        <div
          style={{
            background:
              regenRate >= 20
                ? "rgba(2, 132, 199, 0.92)"
                : "rgba(22, 163, 74, 0.92)",
            color: "#ffffff",
            padding: "6px 12px",
            borderRadius: "999px",
            fontSize: "11.5px",
            fontWeight: 800,
            boxShadow: "0 4px 14px rgba(16, 185, 129, 0.35)",
          }}
        >
          💚 Hồi +{regenRate} HP/s
        </div>
      )}
    </div>
  );
};
```

### File: `web\src\features\vitals\PackInviteToast.tsx` | Size: 1835 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:19:15
```tsx
import React from "react";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
export const PackInviteToast: React.FC = () => {
  const packInviteFrom = useGameStore((s) => s.packInviteFrom);
  const packInviteName = useGameStore((s) => s.packInviteName);
  if (!packInviteFrom) return null;
  return (
    <div
      style={{
        pointerEvents: "auto",
        background: "var(--bg-panel-solid)",
        border: "1px solid var(--accent-sky)",
        borderRadius: "10px",
        padding: "8px 14px",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "12px",
        boxShadow: "0 8px 24px rgba(56, 189, 248, 0.35)",
      }}
    >
      <span>
        🐾 <b style={{ color: "#7dd3fc" }}>{packInviteName || "Người chơi"}</b>{" "}
        mời bạn vào Bầy Đàn!
      </span>
      <button
        onClick={(e) => {
          e.currentTarget.blur();
          ipcSocket.sendPackAccept();
        }}
        style={{
          background: "#16a34a",
          border: "none",
          color: "#fff",
          padding: "4px 10px",
          borderRadius: "6px",
          fontSize: "11px",
          fontWeight: 800,
          cursor: "pointer",
        }}
      >
        ✅ Đồng ý
      </button>
      <button
        onClick={(e) => {
          e.currentTarget.blur();
          ipcSocket.sendPackLeave();
        }}
        style={{
          background: "#334155",
          border: "none",
          color: "#cbd5e1",
          padding: "4px 9px",
          borderRadius: "6px",
          fontSize: "11px",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        ✕
      </button>
    </div>
  );
};
```

### File: `web\src\features\vitals\VitalsPanel.tsx` | Size: 7528 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:05:14
```tsx
import React from "react";
import { useGameStore } from "../../store/useGameStore";
import { ActionBar } from "./ActionBar";
import { PackInviteToast } from "./PackInviteToast";
export const VitalsPanel: React.FC = () => {
  const myName = useGameStore((s) => s.myName);
  const stamina = useGameStore((s) => s.stamina);
  const health = useGameStore((s) => s.health);
  const maxHealth = useGameStore((s) => s.maxHealth);
  const hunger = useGameStore((s) => s.hunger);
  const thirst = useGameStore((s) => s.thirst);
  const growth = useGameStore((s) => s.growth);
  const bleed = useGameStore((s) => s.bleed);
  const boneBreak = useGameStore((s) => s.boneBreak);
  const isResting = useGameStore((s) => s.isResting);
  const regenRate = useGameStore((s) => s.regenRate);
  const isCrouching = useGameStore((s) => s.isCrouching);
  const packId = useGameStore((s) => s.packId);
  const actionHint = useGameStore((s) => s.actionHint);
  const hpPercent = Math.max(
    0,
    Math.min(100, (health / Math.max(1, maxHealth)) * 100),
  );
  const isCritical = hpPercent < 25 || bleed > 0 || hunger < 18 || thirst < 18;
  const growthPct = Math.round(growth * 100);
  const stageLabel =
    growthPct >= 115
      ? "APEX TITAN"
      : growthPct >= 95
        ? "ADULT"
        : growthPct >= 65
          ? "SUB-ADULT"
          : "JUVENILE";
  return (
    <div
      style={{
        position: "absolute",
        bottom: "22px",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
        pointerEvents: "none",
      }}
    >
      <PackInviteToast />
      <ActionBar />
      {actionHint && (
        <div
          style={{
            background: isResting
              ? "rgba(2, 132, 199, 0.92)"
              : "rgba(16, 185, 129, 0.92)",
            color: isResting ? "#f8fafc" : "#030712",
            padding: "5px 14px",
            borderRadius: "999px",
            fontSize: "11.5px",
            fontWeight: 800,
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.45)",
          }}
        >
          {actionHint}
        </div>
      )}
      <div
        className={`hud-glass${isCritical ? " hud-critical-pulse" : ""}`}
        style={{
          width: "min(460px, 92vw)",
          background: "var(--bg-panel)",
          border:
            bleed > 0
              ? "1px solid #ef4444"
              : boneBreak > 0
                ? "1px solid #fb923c"
                : isResting
                  ? "1px solid #38bdf8"
                  : isCrouching
                    ? "1px solid #facc15"
                    : "1px solid rgba(255, 255, 255, 0.14)",
          borderRadius: "14px",
          padding: "13px 18px",
          boxShadow: "var(--shadow-panel)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px",
            gap: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{ fontWeight: 700, fontSize: "14px", color: "#f8fafc" }}
            >
              {myName}
            </span>
            {packId && (
              <StatusTag bg="#0369a1" color="#e0f2fe" text="🐾 BẦY ĐÀN" />
            )}
            {isResting && (
              <StatusTag bg="#0284c7" color="#fff" text="💤 KHÓA HÀNH ĐỘNG" />
            )}
            {isCrouching && !isResting && (
              <StatusTag bg="#ca8a04" color="#fff" text="🐾 ẨN NẤP [C]" />
            )}
            {boneBreak > 0 && (
              <StatusTag
                bg="#ea580c"
                color="#fff"
                text={`🦴 GÃY XƯƠNG ${boneBreak}s`}
              />
            )}
            {bleed > 0 && (
              <StatusTag
                bg="#dc2626"
                color="#fff"
                text={`🩸 CHẢY MÁU ${bleed}s`}
              />
            )}
          </div>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              color: "#fde047",
              whiteSpace: "nowrap",
            }}
          >
            🧬 {stageLabel} ({growthPct}%)
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
            marginBottom: "8px",
          }}
        >
          <VitalBar
            label={`❤️ MÁU${regenRate > 0 ? ` (+${regenRate}/s)` : ""}`}
            valueText={`${Math.round(health)}/${maxHealth}`}
            percent={hpPercent}
            color="#f87171"
            gradient={
              regenRate > 0
                ? "linear-gradient(90deg, #ef4444, #22c55e)"
                : "linear-gradient(90deg, #ef4444, #dc2626)"
            }
            height={7}
          />
          <VitalBar
            label="⚡ THỂ LỰC"
            valueText={`${Math.round(stamina)}%`}
            percent={stamina}
            color="#34d399"
            gradient="linear-gradient(90deg, #10b981, #059669)"
            height={7}
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
          }}
        >
          <VitalBar
            label="🍖 ĐÓI"
            valueText={`${hunger}%`}
            percent={hunger}
            color="#fb923c"
            gradient="linear-gradient(90deg, #f97316, #ea580c)"
            height={6}
          />
          <VitalBar
            label="💧 KHÁT"
            valueText={`${thirst}%`}
            percent={thirst}
            color="#38bdf8"
            gradient="linear-gradient(90deg, #0ea5e9, #0284c7)"
            height={6}
          />
        </div>
      </div>
    </div>
  );
};
const StatusTag: React.FC<{ bg: string; color: string; text: string }> = ({
  bg,
  color,
  text,
}) => (
  <span
    style={{
      background: bg,
      color,
      fontSize: "10px",
      fontWeight: 800,
      padding: "2px 6px",
      borderRadius: "4px",
    }}
  >
    {text}
  </span>
);
const VitalBar: React.FC<{
  label: string;
  valueText: string;
  percent: number;
  color: string;
  gradient: string;
  height: number;
}> = ({ label, valueText, percent, color, gradient, height }) => (
  <div>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        fontSize: "10px",
        fontWeight: 700,
        color,
        marginBottom: "3px",
      }}
    >
      <span>{label}</span>
      <span>{valueText}</span>
    </div>
    <div
      style={{
        height: `${height}px`,
        background: "rgba(0,0,0,0.5)",
        borderRadius: "4px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${Math.max(0, Math.min(100, percent))}%`,
          height: "100%",
          background: gradient,
          transition: "width 0.14s ease-out",
        }}
      />
    </div>
  </div>
);
```

### File: `web\src\main.tsx` | Size: 249 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:24:43
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/global.css";
import App from "./App";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

### File: `web\src\services\ipcSocket.ts` | Size: 9465 bytes | Ext: `.ts` | Mod: 2026-11-29 23:37:03
```typescript
import { scheduleTerrainPrewarm } from "../features/map/mapRenderer";
import type { GraphicsQuality, ServerInboundMsg } from "../types";
import { localEngineMutable, localTransformMutable } from "../store/mutableCache";
import { useGameStore } from "../store/useGameStore";
import { soundEngine } from "./soundEngine";
class DirectGameSocket {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectTimer: number | null = null;
  private reconnectAttempt = 0;
  private intentionalClose = false;
  private lastLocalSpecialAt = 0;
  constructor() {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const custom = params.get("server") || params.get("ws");
      if (custom) {
        this.url = custom;
      } else {
        const proto = window.location.protocol === "https:" ? "wss" : "ws";
        const host = window.location.hostname || "127.0.0.1";
        this.url = `${proto}://${host}:8080/ws`;
      }
    } else {
      this.url = "ws://127.0.0.1:8080/ws";
    }
  }
  public getUrl(): string {
    return this.url;
  }
  public markLocalSpecialAudio(): void {
    this.lastLocalSpecialAt = performance.now();
  }
  public reconnectNow(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.reconnectAttempt = 0;
    this.connect();
  }
  public connect(): void {
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }
    this.intentionalClose = false;
    let ws: WebSocket;
    try {
      ws = new WebSocket(this.url);
    } catch (err) {
      console.error("[WS] Cannot create WebSocket:", err);
      this.scheduleReconnect();
      return;
    }
    this.ws = ws;
    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.reconnectAttempt = 0;
      console.log("[WS] Connected directly to Go server:", this.url);
      const st = useGameStore.getState();
      st.setIpcConnected(true);
      this.setUiFocus(false);
      // Tự động rejoin nếu bị rớt mạng trong lúc đang chơi
      if (st.isJoined) {
        this.join(st.myName, st.selectedModel);
      }
    };
    ws.onmessage = (event) => {
      if (this.ws !== ws) return;
      const raw = typeof event.data === "string" ? event.data : "";
      if (!raw) return;
      try {
        const msg = JSON.parse(raw) as ServerInboundMsg;
        this.handleMessage(msg);
      } catch {
        // Bỏ qua gói tin hỏng
      }
    };
    ws.onerror = (err) => {
      if (this.ws !== ws) return;
      console.warn("[WS] WebSocket error:", err);
    };
    ws.onclose = (ev) => {
      if (this.ws !== ws) return;
      console.warn("[WS] Disconnected:", ev.code, ev.reason);
      useGameStore.getState().setIpcConnected(false);
      this.ws = null;
      if (!this.intentionalClose) {
        this.scheduleReconnect();
      }
    };
  }
  private handleMessage(msg: ServerInboundMsg): void {
    const store = useGameStore.getState();
    if (msg.type === "INIT") {
      if (msg.id) {
        store.setMyId(msg.id);
      }
      store.setJoined(true);
      scheduleTerrainPrewarm();
      store.syncFromServer({
        players: msg.players,
        foods: msg.foods,
        bloodTrails: msg.bloodTrails,
        worldTime: msg.worldTime,
        weather: msg.weather,
      });
      return;
    }
    if (msg.type === "SYNC") {
      if (msg.events && msg.events.length > 0) {
        let playedBite = false;
        let playedSpecial = false;
        const now = performance.now();
        for (const ev of msg.events) {
          localEngineMutable.pendingVfxEvents.push(ev);
          if (
            store.myId &&
            ev.targetId === store.myId &&
            ev.attackType !== "heal" &&
            ev.attackType !== "roar"
          ) {
            localEngineMutable.lastDamagedAtMs = now;
          }
          if (ev.attackType === "roar") {
            const dist = Math.hypot(
              ev.x - localTransformMutable.x,
              ev.z - localTransformMutable.z,
            );
            if (dist <= 220) {
              const vol =
                dist <= 25 ? 1.0 : Math.max(0.12, 1.0 - (dist - 25) / 195);
              soundEngine.playRoar(ev.damage, store.growth, vol);
            }
          } else if (ev.attackerId === store.myId) {
            if (
              !playedSpecial &&
              (ev.attackType === "special" || ev.attackType === "bonebreak")
            ) {
              playedSpecial = true;
              if (now - this.lastLocalSpecialAt > 250) {
                soundEngine.playSpecial();
              }
            } else if (
              !playedBite &&
              (ev.attackType === "bite" || ev.attackType === "tail")
            ) {
              playedBite = true;
              soundEngine.playBite();
            }
          }
        }
        if (localEngineMutable.pendingVfxEvents.length > 60) {
          localEngineMutable.pendingVfxEvents.splice(
            0,
            localEngineMutable.pendingVfxEvents.length - 60,
          );
        }
      }
      store.syncFromServer({
        players: msg.players,
        foods: msg.foods,
        bloodTrails: msg.bloodTrails,
        events: msg.events,
        chats: msg.chats,
        worldTime: msg.worldTime,
        weather: msg.weather,
      });
    }
  }
  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null) return;
    const delays = [500, 1000, 1500, 2000];
    const delay = delays[Math.min(this.reconnectAttempt, delays.length - 1)];
    this.reconnectAttempt++;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }
  private sendGo(type: string, payload: Record<string, unknown> = {}): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    }
  }
  // --- Các lệnh gửi trực tiếp lên Go Server (:8080) ---
  public join(name: string, model: string): void {
    this.sendGo("JOIN", { name, model });
  }
  public leave(): void {
    this.sendGo("LEAVE", {});
  }
  public sendRespawn(): void {
    this.sendGo("RESPAWN", {});
  }
  public sendMove(
    x: number,
    y: number,
    z: number,
    rotation: number,
    animState: string,
  ): void {
    this.sendGo("MOVE", {
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
      z: Math.round(z * 100) / 100,
      rotation: Math.round(rotation * 1000) / 1000,
      animState,
    });
  }
  public sendAttack(attackType: "bite" | "tail"): void {
    this.sendGo("ATTACK", { attackType });
  }
  public sendSpecial(from3DController = false): void {
    if (!from3DController) {
      localEngineMutable.pendingSpecialFromHud = true;
      return;
    }
    this.sendGo("SPECIAL", {});
  }
  public sendInteract(): void {
    this.sendGo("INTERACT", {});
  }
  public sendChat(text: string): void {
    this.sendGo("CHAT", { text });
  }
  public sendToggleRest(): void {
    this.sendGo("REST", {});
  }
  public sendCrouch(crouching: boolean): void {
    this.sendGo("CROUCH", { crouching });
  }
  public sendRoar(callType: number): void {
    this.sendGo("ROAR", { callType });
  }
  public sendPackInvite(targetId: string): void {
    this.sendGo("PACK_INVITE", { targetId });
  }
  public sendPackAccept(): void {
    this.sendGo("PACK_ACCEPT", {});
  }
  public sendPackLeave(): void {
    this.sendGo("PACK_LEAVE", {});
  }
  // --- Các lệnh cài đặt cục bộ cho bộ 3D trên trình duyệt (0ms, không cần IPC) ---
  public setQuality(_quality: GraphicsQuality): void {
    // Zustand store đã cập nhật trực tiếp
  }
  public setBrightness(_value: number): void {
    // Zustand store đã cập nhật trực tiếp
  }
  public setDinoScale(_value: number): void {
    // Zustand store đã cập nhật trực tiếp
  }
  public rotateModel90(): void {
    const model = useGameStore.getState().selectedModel.toLowerCase();
    const cur = localEngineMutable.modelYawOffsets[model] || 0;
    localEngineMutable.modelYawOffsets[model] =
      (cur + Math.PI / 2) % (Math.PI * 2);
  }
  public toggleNightVision(): void {
    // Zustand store đã cập nhật trực tiếp
  }
  public triggerScent(): void {
    localEngineMutable.scentRemaining = 6.5;
    useGameStore.setState({ scentRemaining: 6.5 });
    soundEngine.playScent();
  }
  public setWaypoint(_x: number, _z: number): void {
    // Zustand store đã cập nhật trực tiếp
  }
  public clearWaypoint(): void {
    // Zustand store đã cập nhật trực tiếp
  }
  public setUiFocus(blocked: boolean): void {
    localEngineMutable.inputBlockedByUi = blocked;
  }
  public disconnect(): void {
    this.intentionalClose = true;
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      const old = this.ws;
      this.ws = null;
      old.onopen = null;
      old.onmessage = null;
      old.onerror = null;
      old.onclose = null;
      if (
        old.readyState === WebSocket.OPEN ||
        old.readyState === WebSocket.CONNECTING
      ) {
        old.close();
      }
    }
  }
}
export const ipcSocket = new DirectGameSocket();
```

### File: `web\src\services\soundEngine.ts` | Size: 4564 bytes | Ext: `.ts` | Mod: 2026-11-27 22:20:07
```typescript
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }
  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }
  public playRoar(callType = 1, growth = 0.8, volume = 1.0): void {
    const ctx = this.getContext();
    if (!ctx || volume <= 0.02) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const sizePitch = Math.max(0.65, 1.45 - growth * 0.55);
    const peakGain = Math.max(0.01, Math.min(0.2, 0.18 * volume));
    if (callType === 2) {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(320 * sizePitch, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(190 * sizePitch, now + 0.55);
    } else if (callType === 3) {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(115 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(48 * sizePitch, now + 0.75);
    } else if (callType === 4) {
      osc.type = "sine";
      osc.frequency.setValueAtTime(420 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(260 * sizePitch, now + 0.45);
    } else {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(155 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(62 * sizePitch, now + 0.9);
    }
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.05);
  }
  public playBite(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.14);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }
  public playSpecial(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.34);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }
  public playScent(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.35);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }
  public playRest(entering: boolean): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(entering ? 240 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(
      entering ? 120 : 300,
      now + 0.25,
    );
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}
export const soundEngine = new SoundEngine();
```

### File: `web\src\store\mutableCache.ts` | Size: 934 bytes | Ext: `.ts` | Mod: 2026-11-30 00:29:32
```typescript
import type { BloodTrail, CombatEvent, FoodItem, PlayerData } from "../types";
export const playersMutable: Record<string, PlayerData> = {};
export const foodsMutable: Record<string, FoodItem> = {};
export const bloodTrailsMutable: BloodTrail[] = [];
export const localTransformMutable = { x: 0, y: 0, z: 0, rot: 0 };
export const worldTimeMutable = { value: 0.36 };
export const combatEventsQueue: Array<CombatEvent & { createdAt: number }> = [];
export const syncGuardsMutable = {
  leaveIgnoreUntil: 0,
  settingsIgnoreUntil: 0,
  waypointIgnoreUntil: 0,
};
/** Trạng thái nội bộ 60 FPS dùng chung giữa React HUD và bộ dựng hình 3D Three.js */
export const localEngineMutable = {
  inputBlockedByUi: false,
  scentRemaining: 0,
  foodsVersion: 0,
  bloodVersion: 0,
  modelYawOffsets: {} as Record<string, number>,
  pendingSpecialFromHud: false,
  lastDamagedAtMs: 0,
  pendingVfxEvents: [] as CombatEvent[],
};
```

### File: `web\src\store\slices\connectionSlice.ts` | Size: 2712 bytes | Ext: `.ts` | Mod: 2026-11-30 00:29:36
```typescript
import type { StateCreator } from "zustand";
import type { DinoModelType } from "../../types";
import {
  bloodTrailsMutable,
  combatEventsQueue,
  foodsMutable,
  localEngineMutable,
  playersMutable,
  syncGuardsMutable,
} from "../mutableCache";
import type { GameStore } from "../useGameStore";
export interface ConnectionSlice {
  ipcConnected: boolean;
  serverConnected: boolean;
  isJoined: boolean;
  myId: string | null;
  myName: string;
  selectedModel: DinoModelType;
  fps: number;
  setIpcConnected: (connected: boolean) => void;
  setMyId: (id: string) => void;
  setMyName: (name: string) => void;
  setSelectedModel: (model: DinoModelType) => void;
  setJoined: (joined: boolean) => void;
}
export const createConnectionSlice: StateCreator<
  GameStore,
  [],
  [],
  ConnectionSlice
> = (set) => ({
  ipcConnected: false,
  serverConnected: false,
  isJoined: false,
  myId: null,
  myName: "Apex Predator",
  selectedModel: "trex",
  fps: 60,
  setIpcConnected: (connected) =>
    set({ ipcConnected: connected, serverConnected: connected }),
  setMyId: (id) => set({ myId: id }),
  setMyName: (name) => set({ myName: name }),
  setSelectedModel: (model) => set({ selectedModel: model }),
  setJoined: (joined) => {
    if (joined) {
      syncGuardsMutable.leaveIgnoreUntil = 0;
      localEngineMutable.inputBlockedByUi = false;
      set({ isJoined: true, deathInfo: null });
      return;
    }
    syncGuardsMutable.leaveIgnoreUntil = performance.now() + 450;
    localEngineMutable.inputBlockedByUi = false;
    localEngineMutable.scentRemaining = 0;
    localEngineMutable.pendingVfxEvents.length = 0;
    for (const k in playersMutable) delete playersMutable[k];
    for (const k in foodsMutable) delete foodsMutable[k];
    bloodTrailsMutable.length = 0;
    combatEventsQueue.length = 0;
    localEngineMutable.foodsVersion++;
    localEngineMutable.bloodVersion++;
    set({
      isJoined: false,
      myId: null,
      respawnSeq: 0,
      stamina: 100,
      health: 100,
      maxHealth: 100,
      hunger: 90,
      thirst: 90,
      growth: 0.45,
      kills: 0,
      bleed: 0,
      playerIds: [],
      foodIds: [],
      bloodTrailsVersion: 0,
      actionHint: null,
      isResting: false,
      restUnlockLeft: 0,
      combatTimerLeft: 0,
      regenRate: 0,
      isCrouching: false,
      boneBreak: 0,
      specialCd: 0,
      packId: "",
      packInviteFrom: "",
      packInviteName: "",
      deathInfo: null,
      showLeaderboard: false,
      isMapOpen: false,
      isSettingsOpen: false,
      mapWaypoint: null,
      scentRemaining: 0,
    });
  },
});
```

### File: `web\src\store\slices\settingsSlice.ts` | Size: 2074 bytes | Ext: `.ts` | Mod: 2026-11-29 21:40:21
```typescript
import type { StateCreator } from "zustand";
import type { GraphicsQuality } from "../../types";
import { ipcSocket } from "../../services/ipcSocket";
import { soundEngine } from "../../services/soundEngine";
import { syncGuardsMutable } from "../mutableCache";
import type { GameStore } from "../useGameStore";
export interface SettingsSlice {
  nightVision: boolean;
  brightness: number;
  graphicsQuality: GraphicsQuality;
  dinoScaleMultiplier: number;
  soundEnabled: boolean;
  toggleNightVision: () => void;
  setBrightness: (val: number) => void;
  setGraphicsQuality: (q: GraphicsQuality) => void;
  setDinoScaleMultiplier: (val: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
  rotateModel90: () => void;
}
export const createSettingsSlice: StateCreator<
  GameStore,
  [],
  [],
  SettingsSlice
> = (set, get) => ({
  nightVision: false,
  brightness: 1.25,
  graphicsQuality: "low",
  dinoScaleMultiplier: 1.0,
  soundEnabled: true,
  toggleNightVision: () => {
    syncGuardsMutable.settingsIgnoreUntil = performance.now() + 400;
    set({ nightVision: !get().nightVision });
    ipcSocket.toggleNightVision();
  },
  setBrightness: (val) => {
    syncGuardsMutable.settingsIgnoreUntil = performance.now() + 400;
    const clamped = Math.round(Math.max(0.8, Math.min(2.2, val)) * 100) / 100;
    set({ brightness: clamped });
    ipcSocket.setBrightness(clamped);
  },
  setGraphicsQuality: (q) => {
    syncGuardsMutable.settingsIgnoreUntil = performance.now() + 400;
    set({ graphicsQuality: q });
    ipcSocket.setQuality(q);
  },
  setDinoScaleMultiplier: (val) => {
    syncGuardsMutable.settingsIgnoreUntil = performance.now() + 400;
    const clamped = Math.round(Math.max(0.3, Math.min(2.5, val)) * 10) / 10;
    set({ dinoScaleMultiplier: clamped });
    ipcSocket.setDinoScale(clamped);
  },
  setSoundEnabled: (enabled) => {
    soundEngine.setEnabled(enabled);
    set({ soundEnabled: enabled });
  },
  rotateModel90: () => {
    ipcSocket.rotateModel90();
  },
});
```

### File: `web\src\store\slices\uiSlice.ts` | Size: 2737 bytes | Ext: `.ts` | Mod: 2026-11-27 00:17:05
```typescript
import type { StateCreator } from "zustand";
import { ipcSocket } from "../../services/ipcSocket";
import type { GameStore } from "../useGameStore";
export interface UiSlice {
  isSettingsOpen: boolean;
  isMapOpen: boolean;
  isChatVisible: boolean;
  isChatOpen: boolean;
  showHelp: boolean;
  showLeaderboard: boolean;
  setSettingsOpen: (open: boolean) => void;
  setMapOpen: (open: boolean) => void;
  toggleMapOpen: () => void;
  toggleChatVisible: () => void;
  setChatOpen: (open: boolean) => void;
  toggleHelp: () => void;
  setShowLeaderboard: (open: boolean) => void;
}
function syncFocus(next: {
  isSettingsOpen: boolean;
  isMapOpen: boolean;
  isChatOpen: boolean;
}): void {
  ipcSocket.setUiFocus(
    next.isSettingsOpen || next.isMapOpen || next.isChatOpen,
  );
}
export const createUiSlice: StateCreator<GameStore, [], [], UiSlice> = (
  set,
  get,
) => ({
  isSettingsOpen: false,
  isMapOpen: false,
  isChatVisible: true,
  isChatOpen: false,
  showHelp: false,
  showLeaderboard: false,
  setSettingsOpen: (open) => {
    const nextMap = open ? false : get().isMapOpen;
    set({ isSettingsOpen: open, isMapOpen: nextMap });
    syncFocus({
      isSettingsOpen: open,
      isMapOpen: nextMap,
      isChatOpen: get().isChatOpen,
    });
  },
  setMapOpen: (open) => {
    const nextSettings = open ? false : get().isSettingsOpen;
    set({ isMapOpen: open, isSettingsOpen: nextSettings });
    syncFocus({
      isSettingsOpen: nextSettings,
      isMapOpen: open,
      isChatOpen: get().isChatOpen,
    });
  },
  toggleMapOpen: () => {
    const nextMap = !get().isMapOpen;
    const nextSettings = nextMap ? false : get().isSettingsOpen;
    set({ isMapOpen: nextMap, isSettingsOpen: nextSettings });
    syncFocus({
      isSettingsOpen: nextSettings,
      isMapOpen: nextMap,
      isChatOpen: get().isChatOpen,
    });
  },
  toggleChatVisible: () => {
    const nextVisible = !get().isChatVisible;
    const nextOpen = nextVisible ? get().isChatOpen : false;
    set({ isChatVisible: nextVisible, isChatOpen: nextOpen });
    syncFocus({
      isSettingsOpen: get().isSettingsOpen,
      isMapOpen: get().isMapOpen,
      isChatOpen: nextOpen,
    });
  },
  setChatOpen: (open) => {
    set({ isChatOpen: open, isChatVisible: open ? true : get().isChatVisible });
    syncFocus({
      isSettingsOpen: get().isSettingsOpen,
      isMapOpen: get().isMapOpen,
      isChatOpen: open,
    });
  },
  toggleHelp: () => set((s) => ({ showHelp: !s.showHelp })),
  setShowLeaderboard: (open) => {
    if (get().showLeaderboard !== open) {
      set({ showLeaderboard: open });
    }
  },
});
```

### File: `web\src\store\slices\vitalsSlice.ts` | Size: 1296 bytes | Ext: `.ts` | Mod: 2026-11-27 00:17:30
```typescript
import type { StateCreator } from "zustand";
import type { DeathInfo } from "../../types";
import type { GameStore } from "../useGameStore";
export interface VitalsSlice {
  stamina: number;
  health: number;
  maxHealth: number;
  hunger: number;
  thirst: number;
  growth: number;
  bleed: number;
  boneBreak: number;
  specialCd: number;
  kills: number;
  isResting: boolean;
  restUnlockLeft: number;
  combatTimerLeft: number;
  regenRate: number;
  isCrouching: boolean;
  packId: string;
  packInviteFrom: string;
  packInviteName: string;
  respawnSeq: number;
  deathInfo: DeathInfo | null;
  lastDamagedAt: number;
  actionHint: string | null;
  dismissDeathOverlay: () => void;
}
export const createVitalsSlice: StateCreator<GameStore, [], [], VitalsSlice> = (
  set,
) => ({
  stamina: 100,
  health: 100,
  maxHealth: 100,
  hunger: 90,
  thirst: 90,
  growth: 0.45,
  bleed: 0,
  boneBreak: 0,
  specialCd: 0,
  kills: 0,
  isResting: false,
  restUnlockLeft: 0,
  combatTimerLeft: 0,
  regenRate: 0,
  isCrouching: false,
  packId: "",
  packInviteFrom: "",
  packInviteName: "",
  respawnSeq: 0,
  deathInfo: null,
  lastDamagedAt: 0,
  actionHint: null,
  dismissDeathOverlay: () => set({ deathInfo: null }),
});
```

### File: `web\src\store\slices\worldSlice.ts` | Size: 1069 bytes | Ext: `.ts` | Mod: 2026-11-27 22:14:54
```typescript
import type { StateCreator } from "zustand";
import type { ChatMessage, MapWaypoint, WeatherType } from "../../types";
import { ipcSocket } from "../../services/ipcSocket";
import { syncGuardsMutable } from "../mutableCache";
import type { GameStore } from "../useGameStore";
export interface WorldSlice {
  playerIds: string[];
  foodIds: string[];
  bloodTrailsVersion: number;
  weather: WeatherType;
  scentRemaining: number;
  mapWaypoint: MapWaypoint | null;
  chatMessages: ChatMessage[];
  setMapWaypoint: (wp: MapWaypoint | null) => void;
}
export const createWorldSlice: StateCreator<GameStore, [], [], WorldSlice> = (
  set,
) => ({
  playerIds: [],
  foodIds: [],
  bloodTrailsVersion: 0,
  weather: "clear",
  scentRemaining: 0,
  mapWaypoint: null,
  chatMessages: [],
  setMapWaypoint: (wp) => {
    syncGuardsMutable.waypointIgnoreUntil = performance.now() + 400;
    set({ mapWaypoint: wp });
    if (wp) {
      ipcSocket.setWaypoint(wp.x, wp.z);
    } else {
      ipcSocket.clearWaypoint();
    }
  },
});
```

### File: `web\src\store\useGameStore.ts` | Size: 10429 bytes | Ext: `.ts` | Mod: 2026-11-30 00:29:35
```typescript
import { create } from "zustand";
import { scheduleTerrainPrewarm } from "../features/map/mapRenderer";
import type {
  BloodTrail,
  ChatMessage,
  CombatEvent,
  FoodItem,
  LocalTelemetryMsg,
  PlayerData,
  WeatherType,
} from "../types";
import {
  bloodTrailsMutable,
  combatEventsQueue,
  foodsMutable,
  localEngineMutable,
  localTransformMutable,
  playersMutable,
  syncGuardsMutable,
  worldTimeMutable,
} from "./mutableCache";
import {
  createConnectionSlice,
  type ConnectionSlice,
} from "./slices/connectionSlice";
import { createVitalsSlice, type VitalsSlice } from "./slices/vitalsSlice";
import { createWorldSlice, type WorldSlice } from "./slices/worldSlice";
import { createUiSlice, type UiSlice } from "./slices/uiSlice";
import {
  createSettingsSlice,
  type SettingsSlice,
} from "./slices/settingsSlice";
interface SyncActions {
  applyLocalTelemetry: (msg: LocalTelemetryMsg) => void;
  syncFromServer: (payload: {
    players?: Record<string, PlayerData>;
    foods?: Record<string, FoodItem>;
    bloodTrails?: BloodTrail[];
    events?: CombatEvent[];
    chats?: ChatMessage[];
    worldTime?: number;
    weather?: WeatherType;
  }) => void;
}
export type GameStore = ConnectionSlice &
  VitalsSlice &
  WorldSlice &
  UiSlice &
  SettingsSlice &
  SyncActions;
function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}
export const useGameStore = create<GameStore>()((...a) => {
  const [set, get] = a;
  return {
    ...createConnectionSlice(...a),
    ...createVitalsSlice(...a),
    ...createWorldSlice(...a),
    ...createUiSlice(...a),
    ...createSettingsSlice(...a),
    applyLocalTelemetry: (msg) => {
      localTransformMutable.x = msg.x;
      localTransformMutable.y = msg.y;
      localTransformMutable.z = msg.z;
      localTransformMutable.rot = msg.rot;
      const now = performance.now();
      const s = get();
      const patch: Partial<GameStore> = {};
      if (msg.serverConnected !== s.serverConnected)
        patch.serverConnected = msg.serverConnected;
      if (now >= syncGuardsMutable.leaveIgnoreUntil) {
        if (msg.isJoined !== s.isJoined) {
          patch.isJoined = msg.isJoined;
          if (msg.isJoined) {
            scheduleTerrainPrewarm();
          }
        }
        if (msg.myId && msg.myId !== s.myId) {
          patch.myId = msg.myId;
        } else if (!msg.isJoined && msg.myId === null && s.myId !== null) {
          patch.myId = null;
        }
      }
      if (msg.myName && msg.myName !== s.myName) patch.myName = msg.myName;
      if (msg.myModel && msg.myModel !== s.selectedModel)
        patch.selectedModel = msg.myModel;
      if (Math.round(msg.stamina) !== s.stamina)
        patch.stamina = Math.round(msg.stamina);
      if (msg.fps !== s.fps) patch.fps = msg.fps;
      if (msg.actionHint !== s.actionHint) patch.actionHint = msg.actionHint;
      if (now >= syncGuardsMutable.settingsIgnoreUntil) {
        if (msg.nightVision !== s.nightVision)
          patch.nightVision = msg.nightVision;
        if (msg.quality !== s.graphicsQuality)
          patch.graphicsQuality = msg.quality;
        if (Math.abs(msg.brightness - s.brightness) > 0.01)
          patch.brightness = msg.brightness;
        if (Math.abs(msg.dinoScale - s.dinoScaleMultiplier) > 0.01) {
          patch.dinoScaleMultiplier = msg.dinoScale;
        }
      }
      if (msg.scentRemaining !== s.scentRemaining)
        patch.scentRemaining = msg.scentRemaining;
      if (now >= syncGuardsMutable.waypointIgnoreUntil) {
        const wp = msg.waypoint
          ? { x: msg.waypoint[0], z: msg.waypoint[1] }
          : null;
        if (
          (wp === null && s.mapWaypoint !== null) ||
          (wp !== null &&
            (s.mapWaypoint?.x !== wp.x || s.mapWaypoint?.z !== wp.z))
        ) {
          patch.mapWaypoint = wp;
        }
      }
      if (Object.keys(patch).length > 0) {
        set(patch);
      }
    },
    syncFromServer: ({
      players,
      foods,
      bloodTrails,
      events,
      chats,
      worldTime,
      weather,
    }) => {
      if (typeof worldTime === "number") {
        worldTimeMutable.value = worldTime;
      }
      const state = get();
      const patch: Partial<GameStore> = {};
      if (weather && weather !== state.weather) {
        patch.weather = weather;
      }
      if (players) {
        for (const key in playersMutable) {
          if (!(key in players)) delete playersMutable[key];
        }
        const incomingIds: string[] = [];
        for (const id in players) {
          playersMutable[id] = players[id];
          incomingIds.push(id);
        }
        const myId = state.myId;
        if (myId && players[myId]) {
          const me = players[myId];
          const nextHp = typeof me.hp === "number" ? me.hp : state.health;
          const nextMaxHp =
            typeof me.maxHp === "number" ? me.maxHp : state.maxHealth;
          const nextHunger =
            typeof me.hunger === "number"
              ? Math.round(me.hunger)
              : state.hunger;
          const nextThirst =
            typeof me.thirst === "number"
              ? Math.round(me.thirst)
              : state.thirst;
          const nextGrowth =
            typeof me.growth === "number"
              ? Math.round(me.growth * 100) / 100
              : state.growth;
          const nextBleed =
            typeof me.bleed === "number" ? Math.ceil(me.bleed) : state.bleed;
          const nextBoneBreak =
            typeof me.boneBreak === "number"
              ? Math.ceil(me.boneBreak)
              : state.boneBreak;
          const nextSpecialCd =
            typeof me.specialCd === "number"
              ? Math.max(0, Math.round(me.specialCd * 10) / 10)
              : 0;
          const nextKills =
            typeof me.kills === "number" ? me.kills : state.kills;
          const nextResting = Boolean(me.isResting);
          const nextRestUnlock =
            typeof me.restUnlockLeft === "number"
              ? Math.max(0, Math.round(me.restUnlockLeft * 10) / 10)
              : 0;
          const nextCombatTimer =
            typeof me.combatTimerLeft === "number"
              ? Math.max(0, Math.ceil(me.combatTimerLeft))
              : 0;
          const nextRegenRate =
            typeof me.regenRate === "number" ? me.regenRate : 0;
          const nextCrouching = Boolean(me.isCrouching);
          const nextPackId = me.packId || "";
          const nextInviteFrom = me.packInviteFrom || "";
          const nextInviteName = me.packInviteName || "";
          const nextRespawnSeq =
            typeof me.respawnSeq === "number"
              ? me.respawnSeq
              : state.respawnSeq;
          if (nextHp !== state.health) patch.health = nextHp;
          if (nextMaxHp !== state.maxHealth) patch.maxHealth = nextMaxHp;
          if (nextHunger !== state.hunger) patch.hunger = nextHunger;
          if (nextThirst !== state.thirst) patch.thirst = nextThirst;
          if (nextGrowth !== state.growth) patch.growth = nextGrowth;
          if (nextBleed !== state.bleed) patch.bleed = nextBleed;
          if (nextBoneBreak !== state.boneBreak)
            patch.boneBreak = nextBoneBreak;
          if (nextSpecialCd !== state.specialCd)
            patch.specialCd = nextSpecialCd;
          if (nextKills !== state.kills) patch.kills = nextKills;
          if (nextResting !== state.isResting) patch.isResting = nextResting;
          if (nextRestUnlock !== state.restUnlockLeft)
            patch.restUnlockLeft = nextRestUnlock;
          if (nextCombatTimer !== state.combatTimerLeft)
            patch.combatTimerLeft = nextCombatTimer;
          if (nextRegenRate !== state.regenRate)
            patch.regenRate = nextRegenRate;
          if (nextCrouching !== state.isCrouching)
            patch.isCrouching = nextCrouching;
          if (nextPackId !== state.packId) patch.packId = nextPackId;
          if (nextInviteFrom !== state.packInviteFrom)
            patch.packInviteFrom = nextInviteFrom;
          if (nextInviteName !== state.packInviteName)
            patch.packInviteName = nextInviteName;
          if (nextRespawnSeq > state.respawnSeq) {
            patch.respawnSeq = nextRespawnSeq;
            if (me.isDead) {
              patch.deathInfo = {
                killedBy: me.lastKilledBy || "Thiên nhiên khắc nghiệt",
                diedAt: performance.now(),
              };
            } else if (state.deathInfo !== null) {
              patch.deathInfo = null;
            }
          } else if (!me.isDead && state.deathInfo !== null) {
            patch.deathInfo = null;
          }
        }
        if (!arraysEqual(state.playerIds, incomingIds)) {
          patch.playerIds = incomingIds;
        }
      }
      if (foods) {
        for (const key in foodsMutable) {
          if (!(key in foods)) delete foodsMutable[key];
        }
        const incomingFoodIds: string[] = [];
        for (const id in foods) {
          foodsMutable[id] = foods[id];
          incomingFoodIds.push(id);
        }
        localEngineMutable.foodsVersion++;
        if (!arraysEqual(state.foodIds, incomingFoodIds)) {
          patch.foodIds = incomingFoodIds;
        }
      }
      if (bloodTrails) {
        bloodTrailsMutable.length = 0;
        for (let i = 0; i < bloodTrails.length; i++) {
          bloodTrailsMutable.push(bloodTrails[i]);
        }
        localEngineMutable.bloodVersion++;
        patch.bloodTrailsVersion = state.bloodTrailsVersion + 1;
      }
      if (events && events.length > 0) {
        const now = performance.now();
        for (const evt of events) {
          combatEventsQueue.push({ ...evt, createdAt: now });
          if (
            state.myId &&
            evt.targetId === state.myId &&
            evt.attackType !== "heal" &&
            evt.attackType !== "roar"
          ) {
            patch.lastDamagedAt = now;
          }
        }
        if (combatEventsQueue.length > 45) {
          combatEventsQueue.splice(0, combatEventsQueue.length - 45);
        }
      }
      if (chats && chats.length > 0) {
        patch.chatMessages = [...state.chatMessages, ...chats].slice(-30);
      }
      if (Object.keys(patch).length > 0) {
        set(patch);
      }
    },
  };
});
```

### File: `web\src\styles\global.css` | Size: 1285 bytes | Ext: `.css` | Mod: 2026-11-30 01:22:15
```css
@import "./theme.css";
* {
  box-sizing: border-box;
}
html,
body,
#root {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: transparent;
  color: var(--text-primary);
  user-select: none;
  -webkit-user-select: none;
  font-family:
    Inter,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    Roboto,
    sans-serif;
}
button,
input {
  font-family: inherit;
}
.hud-glass {
  background-image: linear-gradient(180deg,
      rgba(255, 255, 255, 0.05) 0%,
      rgba(255, 255, 255, 0) 48%);
}
.hud-icon-btn {
  transition:
    transform 0.12s ease,
    border-color 0.15s ease,
    background 0.15s ease;
}
.hud-icon-btn:hover {
  transform: translateY(-1px);
  border-color: rgba(52, 211, 153, 0.7) !important;
}
.hud-icon-btn:active {
  transform: scale(0.95);
}
@keyframes pulseCritical {
  0%,
  100% {
    border-color: rgba(239, 68, 68, 0.45);
  }
  50% {
    border-color: rgba(248, 113, 113, 1);
  }
}
.hud-critical-pulse {
  animation: pulseCritical 1.2s ease-in-out infinite;
}
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.4);
}
::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 999px;
}
```

### File: `web\src\styles\theme.css` | Size: 799 bytes | Ext: `.css` | Mod: 2026-11-27 23:05:14
```css
:root {
  --bg-panel: rgba(11, 18, 32, 0.78);
  --bg-panel-solid: rgba(11, 18, 32, 0.94);
  --bg-glass: rgba(15, 23, 42, 0.68);
  --bg-dark: rgba(2, 6, 23, 0.74);
  --border-subtle: rgba(255, 255, 255, 0.14);
  --border-emerald: rgba(52, 211, 153, 0.45);
  --border-sky: rgba(56, 189, 248, 0.48);
  --accent-emerald: #10b981;
  --accent-emerald-bright: #4ade80;
  --accent-sky: #38bdf8;
  --accent-amber: #facc15;
  --accent-red: #ef4444;
  --accent-orange: #fb923c;
  --text-primary: #f8fafc;
  --text-secondary: #cbd5e1;
  --text-muted: #94a3b8;
  --shadow-panel: 0 10px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  --shadow-modal: 0 28px 72px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
}
```

### File: `web\src\types\entity.ts` | Size: 1736 bytes | Ext: `.ts` | Mod: 2026-11-29 23:37:01
```typescript
export type DinoModelType = string;
export type DietType = "carnivore" | "herbivore";
export type AnimState =
  | "idle"
  | "walk"
  | "run"
  | "bite"
  | "roar"
  | "tail"
  | "rest";
export interface SpecialSkillSpec {
  name: string;
  desc: string;
  cooldown: number;
  damage: number;
  rangeBonus: number;
  is360: boolean;
  bleedSec: number;
  boneBreakSec: number;
  knockback: number;
  dashDist: number;
  anim: string;
}
export interface ClientDinoParams {
  targetSize: number;
  rotationOffset: number;
  nametagHeight: number;
  camDistance: number;
  camHeight: number;
  lookAtY: number;
  turnSpeed: number;
  walkSpeed: number;
  sprintSpeed: number;
  backSpeed: number;
}
export interface DinoSpec {
  id: DinoModelType;
  name: string;
  species: string;
  diet: DietType;
  fileName: string;
  badge: string;
  icon: string;
  description: string;
  baseMaxHp: number;
  biteDamage: number;
  bleedSec: number;
  special: SpecialSkillSpec;
  client: ClientDinoParams;
}
export interface PlayerData {
  id: string;
  name: string;
  model?: DinoModelType;
  diet?: DietType;
  x: number;
  y?: number;
  z: number;
  rot: number;
  anim: string;
  hp?: number;
  maxHp?: number;
  hunger?: number;
  thirst?: number;
  growth?: number;
  bleed?: number;
  boneBreak?: number;
  specialCd?: number;
  kills?: number;
  isResting?: boolean;
  restUnlockLeft?: number;
  combatTimerLeft?: number;
  regenRate?: number;
  isCrouching?: boolean;
  packId?: string;
  packInviteFrom?: string;
  packInviteName?: string;
  respawnSeq?: number;
  lastKilledBy?: string;
  isDead?: boolean;
  isAi?: boolean;
  aiState?: string;
}
```

### File: `web\src\types\index.ts` | Size: 82 bytes | Ext: `.ts` | Mod: 2026-11-27 00:12:55
```typescript
export * from "./entity";
export * from "./world";
export * from "./protocol";
```

### File: `web\src\types\protocol.ts` | Size: 1016 bytes | Ext: `.ts` | Mod: 2026-11-27 00:12:46
```typescript
import type { PlayerData } from "./entity";
import type {
  BloodTrail,
  ChatMessage,
  CombatEvent,
  FoodItem,
  GraphicsQuality,
  WeatherType,
} from "./world";
export interface ServerInboundMsg {
  type: "INIT" | "SYNC";
  id?: string;
  players?: Record<string, PlayerData>;
  foods?: Record<string, FoodItem>;
  bloodTrails?: BloodTrail[];
  events?: CombatEvent[];
  chats?: ChatMessage[];
  worldTime?: number;
  weather?: WeatherType;
}
export interface LocalTelemetryMsg {
  type: "LOCAL_TELEMETRY";
  serverConnected: boolean;
  isJoined: boolean;
  myId: string | null;
  myName: string;
  myModel: string;
  x: number;
  y: number;
  z: number;
  rot: number;
  stamina: number;
  fps: number;
  nightVision: boolean;
  scentRemaining: number;
  quality: GraphicsQuality;
  brightness: number;
  dinoScale: number;
  actionHint: string | null;
  waypoint: [number, number] | null;
}
export type IpcInboundMessage = ServerInboundMsg | LocalTelemetryMsg;
```

### File: `web\src\types\world.ts` | Size: 1165 bytes | Ext: `.ts` | Mod: 2026-11-27 00:12:36
```typescript
export type GraphicsQuality = "low" | "medium" | "high";
export type WeatherType = "clear" | "fog" | "rain" | "storm";
export interface WorldConfig {
  oasisX: number;
  oasisZ: number;
  oasisRadius: number;
  highlandLakeX: number;
  highlandLakeZ: number;
  highlandLakeRadius: number;
  islandLimit: number;
  waterLevel: number;
  terrainSize: number;
  terrainSegments: number;
  rockCount: number;
  initialPlantCount: number;
}
export interface FoodItem {
  id: string;
  type: "meat" | "plant";
  x: number;
  z: number;
  amount: number;
  maxAmount: number;
}
export interface BloodTrail {
  id: string;
  x: number;
  z: number;
}
export interface CombatEvent {
  id: string;
  attackerId: string;
  targetId: string;
  damage: number;
  targetHp: number;
  isKill: boolean;
  attackType: string;
  x: number;
  y: number;
  z: number;
}
export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  ts: number;
  isSystem?: boolean;
}
export interface MapWaypoint {
  x: number;
  z: number;
}
export interface DeathInfo {
  killedBy: string;
  diedAt: number;
}
```

### File: `web\src\vite-env.d.ts` | Size: 39 bytes | Ext: `.ts` | Mod: 2026-11-27 00:26:57
```typescript
/// <reference types="vite/client" />
```

### File: `web\src\wasm-pkg\dino_wasm_core.d.ts` | Size: 7880 bytes | Ext: `.ts` | Mod: 2026-11-30 19:18:48
```typescript
/* tslint:disable */
/* eslint-disable */
export class WorldEngine {
    free(): void;
    [Symbol.dispose](): void;
    build_minimap_rgba(px_size: number): Uint8Array;
    build_terrain_chunk(cx: number, cz: number, grid_size: number): void;
    build_terrain(): void;
    calc_growth_visual_scale(growth: number): number;
    chunk_layer_count(cx: number, cz: number, layer_id: number): number;
    cull_props(player_x: number, player_z: number, tree_max: number, rock_max: number, detail_max: number, density_limit: number): void;
    cull_props_frustum(cam_x: number, cam_z: number, frustum_planes: Float32Array | number[], tree_near: number, tree_far: number, rock_near: number, rock_far: number, detail_max: number, density_limit: number): void;
    get_chunk_layer_bounds(cx: number, cz: number, layer_id: number, out_bounds: Float32Array): boolean;
    get_entity_ground_height(x: number, z: number): number;
    get_mesh_terrain_height(x: number, z: number): number;
    get_terrain_height(x: number, z: number): number;
    is_inside_lake(x: number, z: number): boolean;
    is_near_water(x: number, z: number): boolean;
    layer_capacity(layer_id: number): number;
    constructor();
    prop_chunk_grid(): number;
    resolve_entity_pos_3d(x: number, z: number, radius: number, step_height: number, out_xyz: Float64Array): void;
    /**
     * Giải va chạm 3D + tính luôn góc nghiêng bám địa hình & đá (pitch, roll) trong 1 lần gọi WASM.
     * `out_pose`: `[rx, ry, rz, pitch, roll]` (độ dài >= 5).
     */
    resolve_entity_pose_3d(x: number, z: number, rot: number, radius: number, step_height: number, half_len: number, half_width: number, out_pose: Float64Array): void;
    resolve_player_pos(x: number, z: number, radius: number, out_xyz: Float64Array): void;
    /**
     * Tính góc nghiêng bám địa hình & đá cho Bot AI / Remote Player (`out_tilt`: `[pitch, roll]`).
     */
    sample_surface_tilt(x: number, z: number, rot: number, half_len: number, half_width: number, step_height: number, out_tilt: Float32Array): void;
    simplify_env_mesh(positions: Float32Array | number[], normals: Float32Array | number[], uvs: Float32Array | number[], indices: Uint32Array | number[], target_tris: number, alpha_mask: boolean): number;
    take_opt_indices(): Uint32Array;
    take_opt_normals(): Float32Array;
    take_opt_positions(): Float32Array;
    take_opt_uvs(): Float32Array;
    take_terrain_colors(): Float32Array;
    take_terrain_indices(): Uint32Array;
    take_terrain_normals(): Float32Array;
    take_terrain_positions(): Float32Array;
    take_terrain_uvs(): Float32Array;
    write_chunk_layer_matrices(cx: number, cz: number, layer_id: number, dst: Float32Array): number;
    write_layer_far_matrices(layer_id: number, dst: Float32Array): number;
    write_layer_matrices(layer_id: number, dst: Float32Array): number;
    write_layer_near_matrices(layer_id: number, dst: Float32Array): number;
}
export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;
export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_worldengine_free: (a: number, b: number) => void;
    readonly worldengine_build_minimap_rgba: (a: number, b: number) => [number, number];
    readonly worldengine_build_terrain: (a: number) => void;
    readonly worldengine_build_terrain_chunk: (a: number, b: number, c: number, d: number) => void;
    readonly worldengine_calc_growth_visual_scale: (a: number, b: number) => number;
    readonly worldengine_chunk_layer_count: (a: number, b: number, c: number, d: number) => number;
    readonly worldengine_cull_props: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly worldengine_cull_props_frustum: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number) => void;
    readonly worldengine_get_chunk_layer_bounds: (a: number, b: number, c: number, d: number, e: number, f: number, g: any) => number;
    readonly worldengine_get_entity_ground_height: (a: number, b: number, c: number) => number;
    readonly worldengine_get_mesh_terrain_height: (a: number, b: number, c: number) => number;
    readonly worldengine_get_terrain_height: (a: number, b: number, c: number) => number;
    readonly worldengine_is_inside_lake: (a: number, b: number, c: number) => number;
    readonly worldengine_is_near_water: (a: number, b: number, c: number) => number;
    readonly worldengine_layer_capacity: (a: number, b: number) => number;
    readonly worldengine_new: () => [number, number, number];
    readonly worldengine_prop_chunk_grid: (a: number) => number;
    readonly worldengine_resolve_entity_pos_3d: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: any) => void;
    readonly worldengine_resolve_entity_pose_3d: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: any) => void;
    readonly worldengine_resolve_player_pos: (a: number, b: number, c: number, d: number, e: number, f: number, g: any) => void;
    readonly worldengine_sample_surface_tilt: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: any) => void;
    readonly worldengine_simplify_env_mesh: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number) => number;
    readonly worldengine_take_opt_indices: (a: number) => [number, number];
    readonly worldengine_take_opt_normals: (a: number) => [number, number];
    readonly worldengine_take_opt_positions: (a: number) => [number, number];
    readonly worldengine_take_opt_uvs: (a: number) => [number, number];
    readonly worldengine_take_terrain_colors: (a: number) => [number, number];
    readonly worldengine_take_terrain_indices: (a: number) => [number, number];
    readonly worldengine_take_terrain_normals: (a: number) => [number, number];
    readonly worldengine_take_terrain_positions: (a: number) => [number, number];
    readonly worldengine_take_terrain_uvs: (a: number) => [number, number];
    readonly worldengine_write_chunk_layer_matrices: (a: number, b: number, c: number, d: number, e: any) => number;
    readonly worldengine_write_layer_far_matrices: (a: number, b: number, c: any) => number;
    readonly worldengine_write_layer_matrices: (a: number, b: number, c: any) => number;
    readonly worldengine_write_layer_near_matrices: (a: number, b: number, c: any) => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}
export type SyncInitInput = BufferSource | WebAssembly.Module;
/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;
/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
```

### File: `web\src\wasm-pkg\dino_wasm_core.js` | Size: 22362 bytes | Ext: `.js` | Mod: 2026-11-30 19:18:48
```javascript
/* @ts-self-types="./dino_wasm_core.d.ts" */
export class WorldEngine {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        WorldEngineFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_worldengine_free(ptr, 0);
    }
    /**
     * @param {number} px_size
     * @returns {Uint8Array}
     */
    build_minimap_rgba(px_size) {
        const ret = wasm.worldengine_build_minimap_rgba(this.__wbg_ptr, px_size);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * @param {number} cx
     * @param {number} cz
     * @param {number} grid_size
     */
    build_terrain_chunk(cx, cz, grid_size) {
        wasm.worldengine_build_terrain_chunk(this.__wbg_ptr, cx, cz, grid_size);
    }
    build_terrain() {
        wasm.worldengine_build_terrain(this.__wbg_ptr);
    }
    /**
     * @param {number} growth
     * @returns {number}
     */
    calc_growth_visual_scale(growth) {
        const ret = wasm.worldengine_calc_growth_visual_scale(this.__wbg_ptr, growth);
        return ret;
    }
    /**
     * @param {number} cx
     * @param {number} cz
     * @param {number} layer_id
     * @returns {number}
     */
    chunk_layer_count(cx, cz, layer_id) {
        const ret = wasm.worldengine_chunk_layer_count(this.__wbg_ptr, cx, cz, layer_id);
        return ret >>> 0;
    }
    /**
     * @param {number} player_x
     * @param {number} player_z
     * @param {number} tree_max
     * @param {number} rock_max
     * @param {number} detail_max
     * @param {number} density_limit
     */
    cull_props(player_x, player_z, tree_max, rock_max, detail_max, density_limit) {
        wasm.worldengine_cull_props(this.__wbg_ptr, player_x, player_z, tree_max, rock_max, detail_max, density_limit);
    }
    /**
     * @param {number} cam_x
     * @param {number} cam_z
     * @param {Float32Array | number[]} frustum_planes
     * @param {number} tree_near
     * @param {number} tree_far
     * @param {number} rock_near
     * @param {number} rock_far
     * @param {number} detail_max
     * @param {number} density_limit
     */
    cull_props_frustum(cam_x, cam_z, frustum_planes, tree_near, tree_far, rock_near, rock_far, detail_max, density_limit) {
        const val2 = +cam_x;
        const val3 = +cam_z;
        const val4 = +tree_near;
        const val5 = +tree_far;
        const val6 = +rock_near;
        const val7 = +rock_far;
        const val8 = +detail_max;
        const val9 = +density_limit;
        const ptr0 = passArrayF32ToWasm0(frustum_planes, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.worldengine_cull_props_frustum(this.__wbg_ptr, val2, val3, ptr0, len0, val4, val5, val6, val7, val8, val9);
    }
    /**
     * @param {number} cx
     * @param {number} cz
     * @param {number} layer_id
     * @param {Float32Array} out_bounds
     * @returns {boolean}
     */
    get_chunk_layer_bounds(cx, cz, layer_id, out_bounds) {
        const val2 = +cx;
        const val3 = +cz;
        const val4 = +layer_id;
        var ptr0 = passArrayF32ToWasm0(out_bounds, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        const ret = wasm.worldengine_get_chunk_layer_bounds(this.__wbg_ptr, val2, val3, val4, ptr0, len0, out_bounds);
        return ret !== 0;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {number}
     */
    get_entity_ground_height(x, z) {
        const ret = wasm.worldengine_get_entity_ground_height(this.__wbg_ptr, x, z);
        return ret;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {number}
     */
    get_mesh_terrain_height(x, z) {
        const ret = wasm.worldengine_get_mesh_terrain_height(this.__wbg_ptr, x, z);
        return ret;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {number}
     */
    get_terrain_height(x, z) {
        const ret = wasm.worldengine_get_terrain_height(this.__wbg_ptr, x, z);
        return ret;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {boolean}
     */
    is_inside_lake(x, z) {
        const ret = wasm.worldengine_is_inside_lake(this.__wbg_ptr, x, z);
        return ret !== 0;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @returns {boolean}
     */
    is_near_water(x, z) {
        const ret = wasm.worldengine_is_near_water(this.__wbg_ptr, x, z);
        return ret !== 0;
    }
    /**
     * @param {number} layer_id
     * @returns {number}
     */
    layer_capacity(layer_id) {
        const ret = wasm.worldengine_layer_capacity(this.__wbg_ptr, layer_id);
        return ret >>> 0;
    }
    constructor() {
        const ret = wasm.worldengine_new();
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        WorldEngineFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * @returns {number}
     */
    prop_chunk_grid() {
        const ret = wasm.worldengine_prop_chunk_grid(this.__wbg_ptr);
        return ret >>> 0;
    }
    /**
     * @param {number} x
     * @param {number} z
     * @param {number} radius
     * @param {number} step_height
     * @param {Float64Array} out_xyz
     */
    resolve_entity_pos_3d(x, z, radius, step_height, out_xyz) {
        const val2 = +x;
        const val3 = +z;
        const val4 = +radius;
        const val5 = +step_height;
        var ptr0 = passArrayF64ToWasm0(out_xyz, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.worldengine_resolve_entity_pos_3d(this.__wbg_ptr, val2, val3, val4, val5, ptr0, len0, out_xyz);
    }
    /**
     * Giải va chạm 3D + tính luôn góc nghiêng bám địa hình & đá (pitch, roll) trong 1 lần gọi WASM.
     * `out_pose`: `[rx, ry, rz, pitch, roll]` (độ dài >= 5).
     * @param {number} x
     * @param {number} z
     * @param {number} rot
     * @param {number} radius
     * @param {number} step_height
     * @param {number} half_len
     * @param {number} half_width
     * @param {Float64Array} out_pose
     */
    resolve_entity_pose_3d(x, z, rot, radius, step_height, half_len, half_width, out_pose) {
        const val2 = +x;
        const val3 = +z;
        const val4 = +rot;
        const val5 = +radius;
        const val6 = +step_height;
        const val7 = +half_len;
        const val8 = +half_width;
        var ptr0 = passArrayF64ToWasm0(out_pose, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.worldengine_resolve_entity_pose_3d(this.__wbg_ptr, val2, val3, val4, val5, val6, val7, val8, ptr0, len0, out_pose);
    }
    /**
     * @param {number} x
     * @param {number} z
     * @param {number} radius
     * @param {Float64Array} out_xyz
     */
    resolve_player_pos(x, z, radius, out_xyz) {
        const val2 = +x;
        const val3 = +z;
        const val4 = +radius;
        var ptr0 = passArrayF64ToWasm0(out_xyz, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.worldengine_resolve_player_pos(this.__wbg_ptr, val2, val3, val4, ptr0, len0, out_xyz);
    }
    /**
     * Tính góc nghiêng bám địa hình & đá cho Bot AI / Remote Player (`out_tilt`: `[pitch, roll]`).
     * @param {number} x
     * @param {number} z
     * @param {number} rot
     * @param {number} half_len
     * @param {number} half_width
     * @param {number} step_height
     * @param {Float32Array} out_tilt
     */
    sample_surface_tilt(x, z, rot, half_len, half_width, step_height, out_tilt) {
        const val2 = +x;
        const val3 = +z;
        const val4 = +rot;
        const val5 = +half_len;
        const val6 = +half_width;
        const val7 = +step_height;
        var ptr0 = passArrayF32ToWasm0(out_tilt, wasm.__wbindgen_malloc);
        var len0 = WASM_VECTOR_LEN;
        wasm.worldengine_sample_surface_tilt(this.__wbg_ptr, val2, val3, val4, val5, val6, val7, ptr0, len0, out_tilt);
    }
    /**
     * @param {Float32Array | number[]} positions
     * @param {Float32Array | number[]} normals
     * @param {Float32Array | number[]} uvs
     * @param {Uint32Array | number[]} indices
     * @param {number} target_tris
     * @param {boolean} alpha_mask
     * @returns {number}
     */
    simplify_env_mesh(positions, normals, uvs, indices, target_tris, alpha_mask) {
        const val5 = +target_tris;
        const val6 = +alpha_mask;
        let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3;
        try {
            ptr0 = passArrayF32ToWasm0(positions, wasm.__wbindgen_malloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArrayF32ToWasm0(normals, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = passArrayF32ToWasm0(uvs, wasm.__wbindgen_malloc);
            len2 = WASM_VECTOR_LEN;
            ptr3 = passArray32ToWasm0(indices, wasm.__wbindgen_malloc);
            len3 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 4, 4); }
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 4, 4); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 4, 4); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 4, 4); }
            throw e;
        }
        const ret = wasm.worldengine_simplify_env_mesh(this.__wbg_ptr, ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, val5, val6);
        return ret >>> 0;
    }
    /**
     * @returns {Uint32Array}
     */
    take_opt_indices() {
        const ret = wasm.worldengine_take_opt_indices(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_opt_normals() {
        const ret = wasm.worldengine_take_opt_normals(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_opt_positions() {
        const ret = wasm.worldengine_take_opt_positions(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_opt_uvs() {
        const ret = wasm.worldengine_take_opt_uvs(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_terrain_colors() {
        const ret = wasm.worldengine_take_terrain_colors(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Uint32Array}
     */
    take_terrain_indices() {
        const ret = wasm.worldengine_take_terrain_indices(this.__wbg_ptr);
        var v1 = getArrayU32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_terrain_normals() {
        const ret = wasm.worldengine_take_terrain_normals(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_terrain_positions() {
        const ret = wasm.worldengine_take_terrain_positions(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @returns {Float32Array}
     */
    take_terrain_uvs() {
        const ret = wasm.worldengine_take_terrain_uvs(this.__wbg_ptr);
        var v1 = getArrayF32FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 4, 4);
        return v1;
    }
    /**
     * @param {number} cx
     * @param {number} cz
     * @param {number} layer_id
     * @param {Float32Array} dst
     * @returns {number}
     */
    write_chunk_layer_matrices(cx, cz, layer_id, dst) {
        const ret = wasm.worldengine_write_chunk_layer_matrices(this.__wbg_ptr, cx, cz, layer_id, dst);
        return ret >>> 0;
    }
    /**
     * @param {number} layer_id
     * @param {Float32Array} dst
     * @returns {number}
     */
    write_layer_far_matrices(layer_id, dst) {
        const ret = wasm.worldengine_write_layer_far_matrices(this.__wbg_ptr, layer_id, dst);
        return ret >>> 0;
    }
    /**
     * @param {number} layer_id
     * @param {Float32Array} dst
     * @returns {number}
     */
    write_layer_matrices(layer_id, dst) {
        const ret = wasm.worldengine_write_layer_matrices(this.__wbg_ptr, layer_id, dst);
        return ret >>> 0;
    }
    /**
     * @param {number} layer_id
     * @param {Float32Array} dst
     * @returns {number}
     */
    write_layer_near_matrices(layer_id, dst) {
        const ret = wasm.worldengine_write_layer_near_matrices(this.__wbg_ptr, layer_id, dst);
        return ret >>> 0;
    }
}
if (Symbol.dispose) WorldEngine.prototype[Symbol.dispose] = WorldEngine.prototype.free;
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg___wbindgen_copy_to_typed_array_680b191e71920dc1: function(arg0, arg1, arg2) {
            new Uint8Array(arg2.buffer, arg2.byteOffset, arg2.byteLength).set(getArrayU8FromWasm0(arg0, arg1));
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg_set_06b83ca632e9a5b3: function(arg0, arg1, arg2) {
            arg0.set(arg1, arg2 >>> 0);
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Ref(Slice(F32)) -> NamedExternref("Float32Array")`.
            const ret = getArrayF32FromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./dino_wasm_core_bg.js": import0,
    };
}
const WorldEngineFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_worldengine_free(ptr, 1));
function getArrayF32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getFloat32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}
function getArrayU32FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint32ArrayMemory0().subarray(ptr / 4, ptr / 4 + len);
}
function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}
let cachedFloat32ArrayMemory0 = null;
function getFloat32ArrayMemory0() {
    if (cachedFloat32ArrayMemory0 === null || cachedFloat32ArrayMemory0.byteLength === 0) {
        cachedFloat32ArrayMemory0 = new Float32Array(wasm.memory.buffer);
    }
    return cachedFloat32ArrayMemory0;
}
let cachedFloat64ArrayMemory0 = null;
function getFloat64ArrayMemory0() {
    if (cachedFloat64ArrayMemory0 === null || cachedFloat64ArrayMemory0.byteLength === 0) {
        cachedFloat64ArrayMemory0 = new Float64Array(wasm.memory.buffer);
    }
    return cachedFloat64ArrayMemory0;
}
function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}
let cachedUint32ArrayMemory0 = null;
function getUint32ArrayMemory0() {
    if (cachedUint32ArrayMemory0 === null || cachedUint32ArrayMemory0.byteLength === 0) {
        cachedUint32ArrayMemory0 = new Uint32Array(wasm.memory.buffer);
    }
    return cachedUint32ArrayMemory0;
}
let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}
function passArray32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getUint32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}
function passArrayF32ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 4, 4) >>> 0;
    getFloat32ArrayMemory0().set(arg, ptr / 4);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}
function passArrayF64ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 8, 8) >>> 0;
    getFloat64ArrayMemory0().set(arg, ptr / 8);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}
function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}
let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}
let WASM_VECTOR_LEN = 0;
let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedFloat32ArrayMemory0 = null;
    cachedFloat64ArrayMemory0 = null;
    cachedUint32ArrayMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}
async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }
        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);
                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);
                } else { throw e; }
            }
        }
        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);
        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }
    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}
function initSync(module) {
    if (wasm !== undefined) return wasm;
    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }
    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}
let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}
async function __wbg_init_once(module_or_path) {
    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }
    if (module_or_path === undefined) {
        module_or_path = new URL('dino_wasm_core_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();
    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }
    const { instance, module } = await __wbg_load(await module_or_path, imports);
    return __wbg_finalize_init(instance, module);
}
export { initSync, __wbg_init as default };
```

### File: `web\src\wasm-pkg\dino_wasm_core_bg.wasm` | Size: 232760 bytes | Ext: `.wasm` | Mod: 2026-11-30 19:18:48
```wasm
 asm   �Q`  ` ` ` ``` ```o` ``~` `` `` `` `` `
`
 ` `	~~~ `o`o`~ `~ `~ `} `| `~ `~`} `}`| `|`||| `|||||| `o `o`~ `~`~~`~~ `~~~~ `}}`} `}`
}}}}}}}} `}}}}}} `| `| `|`||`|||`||||`||| `|||o `|||| `|||| `||||o `	|||||| `
|||||| `
||||||o `
||||||| `
||||||| `
|||||||o `~~~`~~~`}}`}}`}}}`||`|`|||`|||`||||`oo �./dino_wasm_core_bg.js__wbg_set_06b83ca632e9a5b3 P./dino_wasm_core_bg.js'__wbg___wbindgen_throw_4c88d8bf264fd984 ./dino_wasm_core_bg.js5__wbg___wbindgen_copy_to_typed_array_680b191e71920dc1 )./dino_wasm_core_bg.js__wbindgen_init_externref_table  ./dino_wasm_core_bg.js#__wbindgen_generic_0000000000000001 	./dino_wasm_core_bg.js#__wbindgen_generic_0000000000000002 	��
L

J5
MO(
/3HH:
7'2
72
C72F
KKNM

9-

GG=
K


9M
@DA>;

3

49988
I

/

 



0
..



H
//
***&%#$"!

EB
?<





 
 
 
OMJMMHKKH   	pmmo � A��� 
 A��� 
 A��� 
A�
�
+memory __wbg_worldengine_free �
worldengine_build_minimap_rgba �worldengine_build_terrain �worldengine_build_terrain_chunk �$worldengine_calc_growth_visual_scale �
worldengine_chunk_layer_count �worldengine_cull_props �
worldengine_cull_props_frustum �"worldengine_get_chunk_layer_bounds �$worldengine_get_entity_ground_height f#worldengine_get_mesh_terrain_height �
worldengine_get_terrain_height �worldengine_is_inside_lake �worldengine_is_near_water �worldengine_layer_capacity �worldengine_new �worldengine_prop_chunk_grid �!worldengine_resolve_entity_pos_3d �"worldengine_resolve_entity_pose_3d �
worldengine_resolve_player_pos �worldengine_sample_surface_tilt �
worldengine_simplify_env_mesh _
worldengine_take_opt_indices �
worldengine_take_opt_normals �
worldengine_take_opt_positions �worldengine_take_opt_uvs �worldengine_take_terrain_colors � worldengine_take_terrain_indices � worldengine_take_terrain_normals �"worldengine_take_terrain_positions �
worldengine_take_terrain_uvs �&worldengine_write_chunk_layer_matrices �$worldengine_write_layer_far_matrices � worldengine_write_layer_matrices �%worldengine_write_layer_near_matrices �__abort_handler__instance_terminated__wbindgen_externrefs__wbindgen_free �__wbindgen_malloc �__externref_table_dealloc �__wbindgen_start 	� A
l�����������wk��������������������������������������������������sl�������������������������������M���m�����
��	��v(	~}"|{# A�k"$  A��� 6� A� : � A 6� B����7� B����7� A�j!B !)A�!A!A !B !*A !B !+B !,A !B !-B !.B !/B !0B !1A!@@@@@@@@@@ (�!	@@ 	 j-  "
Awj"
AK
A
tA���qE
  Aj"G
 
  6�

@@@@@@@@@@@@@@
A� G
   6�A! )�AqE
A! *�AqE
A! +�AqE
A! ,�AqE
A! -�AqE
A! .�AqE
A! 0�AqE
A! 1�AqE
A! /�AqE
	A! AqE
A! AqE
A! AqE
A !

  6�@@ Aq
 
A,G
  Aj"6�@  O
 @ 	 j-  "
Awj"
AK
@A
tA���q
 
AG


  Aj"G
 
  6�
 A6� A�j � A�j (� (��!
A!

A"F
 A6� A�j � A�j (� (��!
A!

 A6� A�j � A�j (� (��!

AɁ� A�!

Aρ� A�!

AՁ� A
�!

A��� A
�!

A�� A
�!

A��� A�!

A��� A
�!

A��� A
�!
A��� A
�!
A��� A�!
A��� A	�!
AĂ� A�!
 A 6�  Aj6� A�j  A�jI (�!
 (�AF
@@@@@@@@@@@@@@@@@@@@@@@@@@@ (�Azj
 
(  A����s
Aj"/  A�srE

(  A����s /  A�sr
 *BQ
 A�j�"
 A�j A�j^ (�E
 (�!
A!
"
)  B�ҝ�ƭ��� �
Aj")  B�ܑ��ڲ� ��P

)  B�ҝ�ƭ��� � )  B�ܑ��ڲ� ��PE
 -BQ
 A�j�"
 A�j A�j^ (�E
 (�!
A!
!
)  B���˶�԰� �
Aj")  B��ɊƬں� ��P

)  B�汋捙�� � )  B�ܑ㔭۴� ��P
)  B��ɓ����� � )  B�¥󶪚�� ��PE
 /BQ
 A�j�"
 A�j A�j^ (�E
	 (�!
A!
)  B��ѫ��Ӳ� �
Aj3  B����PE
 1BQ
 A�j�"
 A�j A�j^ (�E
 (�!
A!
)  B��ɓ����� �
Aj)  B�ʝ��̛�� ��PE
 AG
A!A��� A�!
)  B�ލ۶�ۺ� �
Aj1  B� ��PE
 AG
A!A��� A	�!
)  B�ܥ������ �
Aj1  B� ��
) B�¹���ۺ� ��PE
 AG
A!AĂ� A�!
)  B�ҝ�ƭ��� �
Aj3  B����
) B�­������ ��P
 A�j�"
 A 6� (�" (�"	O
A !
 (�!
@@@@@@@@@@@@@@@
 j"-  "
Awj% 
A�j!
 	 Aj"G
  	6�
"
  Aj"
6�
 	O
  Aj"
6�@ Aj-  A� G
 
 	K"
F
  Aj"	6� Aj-  A� G
 
F
  Aj6� Aj-  A� F
 A	6� A� j � A�j (x (|�!
A!
'
  Aj"
6�
 	O
  Aj"
6�@ Aj-  A� G
 
 	K"
F
  Aj"	6� Aj-  A� G
 
F
  Aj6� Aj-  A� F
 A	6� A�j � A�j (� (��!
A!
&
  Aj"
6�
 	O
  Aj"
6�@ Aj-  A� G
 
 	K"
F
  Aj"	6� Aj-  A� G
 
F
  Aj"	6� Aj-  A� G
 
F
  Aj6� Aj-  A� F

 A	6� A�j � A�j (� (��!
A!
%
A!  Aj6� �"
E

$
  6�@ (� (�"k
Aq"
O
  A�j 
AA� (�!
@
E
  (� j :   Aj!
  6�  (�Aj6�A !

A!  Aj6� A�jN"
"

  6�@
APjA�qA
I
  A
6� A� j � A�j (h (l�!
A!
"
 A�jN"

 A6� A� j � A�j (p (t�!
A!
 A6� A�j � A�j (� (��!
A!
 A6� A�j � A�j (� (��!
A!
A!
@
AqE
  !

 (�"E
  Aj"6� (� j-  !
@ (�" (�"	I
 
!

 (�!
 (�!
 (�!
!@@@@@@@@@@
 j-  "
Awj$ 
A� F

A� F

  6�

 	 Aj"G
  	6�
  6�
AqE
  Aj"6�

  6� A�qA� F


  6� A�qA� G

  Aj"6� E
  Aj"6�
 j-  !A!
  	I
 

Aq

@ A�qA� G
 @  	O
 @@@
 j-  Awj"
AK
 A
tA���q

AG
 A!  Aj6� �"
 @@@ (�" (�"	O
  (�!
@@
 j-  Awj2    
 	 Aj"G
 
  	6�
 A6� A� j � A�j (H (L�!
"
  6� A6� A� j � A�j (@ (D�!
!
  Aj"6�

  6� A6� A0j � A�j (0 (4�!
A!
 	 Aj"G
 
  	6�
 A6� A8j � A�j (8 (<�!
A!
A!
  	I
 

@@ A�j�"E
 A!

 A�j A�jA (�! (�!
A!@ AqE
  !

A!

@@ A�j�"E
 A!

 A�j A�jA (�! (�!
A!@ AqE
  !

A!

@@ A�j�"E
 A!

 A�j A�jA (�! (�!
A!@ AqE
  !

A!
 +�!FB!/
A!A��� A
�!

 +�!GB!1
A!A��� A
�!

@ 0BQ
  A�j�"
 A�j A�j^@ (�E
  (�!
A!

 +�!HB!0
A!A��� A
�!

@ .BQ
  A�j�"
 A�j A�j^@ (�E
  (�!
A!

 +�!IB!.

A!A��� A�!

 +�!JB!-

A!A�� A
�!

@ ,BQ
  A�j�"
 A�j A�j^@ (�E
  (�!
A!

 +�!KB!,

A!A��� A
�!

@ +BQ
  A�j�"
 A�j A�j^@ (�E
  (�!
A!

 +�!LB!+

A!AՁ� A
�!
 +�!MB!*

A!Aρ� A�!
 )BQ
 A�j�"
 A�j A�j^@ (�E
  (�!
A!
 +�!NB!)
A ! (�" (�"I


A!AɁ� A�!

A!@ A�q"
A� F
 @
A� F
 A��� A(A�� � 
A!
  6� A(j � A�j (( (,�!
A!

A!@@ A�q"
A� F
 
A� G
A!
  6� A� j � A�j (X (\�!
A!

A��� A(A��� � 
 A6� A� j � A�j (P (T�!
A!

A!

A!

@
A� F
   6� A6� A�j � A�j (� (��!
A!

  6� A6� A�j � A�j (� (��!
A!

 A6� A� j � A�j (` (d�!
A!
  - �Aj: �@@@@@@@@@ (�" (�"	O
  (�!
@@
 j-  "
Awj$    
 	 Aj"G
 
  	6�
 A6� Aj � A�j ( (�!
 


A� F

  6� A6� Aj � A�j ( (
�!
 


  6� A6� A j � A�j (  ($�!
 E

@@@
(  
("E

( A�

- AG
 
Aj�
AA�
!

  Aj"6�
!
 
 @@@@  	O
 @
 j-  Awj"
AK
A
tA���qE
 	 Aj"G
 
  	6�
@ (�"E
  (� A�
  6�  6�  G9�  H9�  I9�  J9�  K9�  L9�  M9�  N9�  F9�  6� A AK"
Aj"
l"	At!A !
 	A����K
 A����K
A !
A !
A!@ E
 �A!
 A�"E
 	!
 FD      �?�!O F
��!P A 6�  6� 
6�D        !QA !

  6� A6� Aj � A�j ( (
�!

 � 
@
! At!
 P Q� O�!R (�!
!	D        !S@ P S� O� R A�j>�!2@ 
G
  A�j� (�! (�!
 SD      �?�!S 
j 28   Aj"6�
Aj!
 	Aj"
 
 Aj!
 QD      �?�!Q 
G
 
  O9�  F9� 
6�  )�7�  (�6�  P9� D      �? P�9� A AK"
At!	A !
@
At"A����K
  	A����K
 A!A!
A!A!A!
A!
A!@@@@@@ 	E
 �A!
 	A�"E
� 	A�"
E
� 	A�"E
� 	A�"
E
� 	A�"
E
@ 
 A!

� A�"E

 A 6�  6�  6� A 6� 
6�  6� A 6� 
6�  6� A 6�  6�  6� A 6� 
6�  6� A 6�  6�  6� B7� B 7� B����� 7� B7� B 7� B����� 7� B7� B 7� B����� 7� ID      $@�!T LD      $@�!U A�jA<j! A�jA<j!D        !S A�jA
j! A�j!
 A�j!
 A�j!A !@ SD��Q�^3@�D     �v@�!P SD����3@�  AnA{lj�"VD)\���(�?��"O�!R An!	@ PD      >@�"Q O��"P N� Q R�"O M�� Uc
  P K� O J�� Tc
  A�j P OJD      8@d
  A�j P OJ!W A�j P  	A}lj�D�(\����?�Dffffff�?�"X Aq�D
ףp=
�?�Dffffff�?�"Y Y Yb"R R X X Xb"Q R Qd"ZD�������?�D333333�?�"[� OJ!\ A�j P [� OJ!R A�j P O [�J!Q A�j P O [�J"] Q R \ W W Wb"^ ^ \ \ \b"_ ^ _d"` ` `b"` ` R R Rb"	"a ` ad"` ` `b"` ` Q Q Qb"
"a ` ad"` ` `b"` ` ] ] ]b""a ` ad ] Q R ^ _ ^ _c"^ ^ ^b"^ ^ R 	"_ ^ _c"^ ^ ^b"^ ^ Q
"_ ^ _c"^ ^ ^b"^ ^ ] "_ ^ _c"^� VD���(\��?�D      �?�"VD�������?�D      �?�d
  V W VD{�G�zԿ��"_ ^ ^ ^b"^ ^ _ _ _b"_ ^ _d VD�
��Q�����"^�"_ W�Dffffff�?c
  ] Q�� R \��"!hD      �? [ [���!i P�!3@ (�"	 (�G
  A�j�
 i h��!h ZD��Q�
��?�!P (� 	Atj 38   	Aj6� O�!4@ (�"
 (�G
  �
 h�! !O (�
Atj 48  
Aj6� P�!2@ (�"
 (�G
 
�
 h�!!P O�!5 (�
Atj 28  
Aj6� ^�!6@ (�"
 (�G
 
�
 P�!2 5�!h (�
Atj 68  
Aj6� _�!5@ (�"
 (�G
  �
 h 2� !h (�
Atj 58  
Aj6�@ (�"
 (�G
  �
 (�
jA :   
Aj6� �Cfff?�"7�!5 h�
ff�>ff�>ff�>ff�>���
  ��  ��  ��  �����
  �>  �>  �>  �>��"h��C��'7 h h��"h�C  �?� h� ��"2 2 2\"2C��'7 2C��'7^"2���"hC    �  h 7�"8 h� "9� 5 h�"7��":C��'7 8C  �? 2�"2��"8 8� 5 2�"5 5� : :����": : :\":C��'7 :C��'7^":�";� 8 :�"8� �� 2 8�� 9 5 :�"5�� ���
 �
      �?         V�":�   X�"9�  h�
 

��!h 2 5� 7 ;�� 9�!< 8 Y�"9�!8 ; 9�!; 5 9�!5 2 :�!2 7 :�!7 Z�C   @�!: Z V�D333333�?��!9 VD      �?� ^��!=@ A�jAA 	Ap"	j"( "
 A�jA A
 	j"( G
  � (�!
 (�  	
A� lj"	A : X 	A����6T 	 48P 	 68L 	 38H 	A 6D 	 <8@ 	 h�
0 	 28, 	 78( 	A 6$ 	 88  	 ;8
 	 58 	A 6 	 :8 	 98
 	 48 	 =8 	 38  
Aj6 
 SD      �?�!S
 Aj"G
 
 �
333333�?ffffff�?�
� �
      ,�      0@�
� �
������*@������ @�
� �
      $@     �t@�
� �
333333�?      �?�
� �
      ,�      2@�
� �
fffff�1@�������?�
� �
      0@     �t@�
� �
ףp=
�?������@�
� �
      ,�      6@�
� �
33333�7@333333�?�
� �
      <@     �u@�
� �
333333�?ffffff@�
� �
      ,�      7@�
� �
�����L;@        �
� �
      A@     0v@�
� A�;� �
��L=���>  @@���
� A�6� B����� 7� AĜ� 6� B 7� B�̙��̙�?7� A�;� �
��u=���>  @@���
� A�6� B����� 7� A��� 6� B 7� B�̙��̙�?7� A;� �
�#=ff&?��
@   A�
� A� 6� B����07� A��� 6� B���ܞ���?7� B���̙���?7� A;� �
�#>  �@  @A   @�
� A�6� B���� 7� A��� 6� B�������?7� B��̙����?7� B����� 7� ID      @�"S S�!_ LD      @�"S S�![ A�j! A�j! A�j! A�j!A !@@  "Aj"6�  A� lj"- q"AF
@ (\"
E
  *l!> *h!? *d!@ *`!A (T!
 (P! +H!b +@!c +8!d +0!Z +(!e + !f +!] +!\ +!W + !^C  �AC  `A - p"A�qAF!B A�j (X"A
lj!A !
A!
A~!A !	A !@@ \ �"S� W�!P ] SD����3@��  AnAylj�D�p=
ף�?��"S�!O
A� p! An! An!@ ^ P�"P S��"S N�"R R� P O�"P M�"O O�� [e
  S K�"O O� P J�"O O�� _e
 @@
E
   	Atj* !2 A�j S PJ!O A�j SD333333�? Z 2�"`�"R R Rb"RD333333�? RD333333�?d"U� PJ!T A�j S U� PJ!R A�j S P U�J!Q A�j S P U�J!V O fc
 O ed
 V Q R T O O Ob""X X T T Tb"Y X Yd"a a ab"a a R R Rb"
"g a gd"a a ab"a a Q Q Qb"
"g a gd"a a ab"a a V V Vb"
"g a gd V Q R X Y X Yc"X X Xb"X X R
"Y X Yc"X X Xb"X X Q
"Y X Yc"X X Xb"X X V
"Y X Yc"X� d c `��d
 bD        dE
 2 >`E
 S�!3@ (�"
 (�G
  A�j�
 b `�!Y (�
Atj 38  
Aj6� P�!3@ (�"
 (�G
  A�jA
j�
 (�
Atj 38  
Aj6� Y�!3@ (�"
 (�G
  �
 XD      9@�!Y (�
Atj 38  
Aj6� X�!3@ (�"
 (�G
  �
 (�
Atj 38  
Aj6� Y�!3@ (�"
 (�G
  �
 (�
Atj 38  
Aj6�@ (�"
 (�G
  �
 (�
jA:   
Aj6�

A��� � 
 �C=
�?�!3@@ Aq
   Alk�C
�#<�"4�";
 Alk�C
�#<�"5�"6�!: ; 5�"5� 2�!= 4�!9 3�!7 6 3�"<� 5 7 9�"4��!3 6 4� < 5��!8 5 < 9�"C� 7 6��!4 7 5� 6 C��!5 X� A 2��!6 7 ;� 2�!7 < ;� 2�!; 9�!9

 3�!5C=
�>C=
׾ R T�D      �? U U��"U��"4 4C=
׾]"4 4C=
�>^"4�C��'7 4 4�C  �?�C=
�>C=
׾ U V Q���"4 4C=
׾]"4 4C=
�>^"7 7���"4 4 4\"4C��'7 4C��'7^":�"4 3�"8C  �? :�"6��"3C��'7 3 3� 5 6�"; ;� 8 7� :�"3� 5 4��"7 7����"5 5 5\"5C��'7 5C��'7^":�"8� 3 ; :�"5��!9 2 6 5� 4 7 :�":���!7 2 3 :� 6 8���!; 2 6�!= O T� R� Q� V�D�������?�"R O "O O R R Rb"R O Rc� A 2��!6
 AK
 2 5�!5 2 :�!: 2 8�!8 2 4�!< 2 3�!C 2 9�!9 S�!3 P�!4 ? 2�!D �C  �B�!E @ 2� 6�!2@ (" ( G
  �
 ( A� lj" : X A����6T  48P  68L  38H A 6D  78@  98<  ;88 A 64  C80  =8,  <8( A 6$  88   :8
  58  E8  B8  D8
  48  28  38   Aj6
A  	Aj"
F!	 Aj!
Aj!
A%j!
 Aj"F

 
 AA��� � 
 AG
 
  A�j N M LA
(  A�j K J IA (�@A�� A�"E
 C  �AD      �? H H Hb"SD      �? SD      �?d"S�": :��!8A��!
@@ 
j"A�� jA 6  A�� jB���� 7  A�� jB7  A�� jB 7  A�� jB���� 7 
E
 A�� jA 6  A�� jB7 
A0j!
 
 A�� jA 6  A�� jB���� 7 @@ (�"
 C    !;

C    !;A !@@@@@@  (�"O
   (�"O
  (�"O
 (� At"
j* "2 ;^! 8 (�
j* "3 2� :���� "A  A J"	 8 3 2� :���� "A  A J"A
 A
H"I
 8 (�
j* "3 2� :���� "
A 
A J"
 8 3 2� :���� "
A 
A J"
A
A
H"
I
  	A
 	A
I"	  	K!
  A�l
A
ljj!A 
A
A
I"
k"
KAj!

  AԜ� � 
  A�� � 
  A��� � 
@ !
 ! !	@@ Aj"
( "
 ( G
  �
 Aj( 
Atj ; 
Aj6  A
j! 	Aj"
 
 A�j!
Aj!
G
 
 2 ; !; Aj" G
 
�@A�8A�"E
 A�G!
@ 
j"A�8jB7  A�8jB 7  A�8jB����� 7  A�8jB7  A�8jB 7  A�8jB����� 7  A�8jB7  A�8jB 7  A�8jB����� 7 
A� j"
 
�@A�� A�"E
 A !
@ 
j"�
���������"h�
  A�j�
�����������"i�
  A� j�
����������"j�
  A� j h�
  A� j i�
  A� j j�
  A0j h�
  A j i�
  Aj j�
 
A�j"
A�� G
 
 
j" h�
  A�j i�
  A� j j�
  A� j h�
  A� j i�
  A� j j�
  A0j h�
  A j i�
  Aj j�
 D      $@ S S��!PA !
A !@@ A�j j"("	E
  
Alj! 
A
lj! ("
 	A� lj!
@@  P S
Aj* "4�����"A  A J"A	 A	HA
l P S
* "6�����"A  A J"A	 A	Hj"
A� lj"(  ("	kAK
   	AAA� (!
  	Aj6 ( 	Atj"
A� j�  �
0 
A8j�  �
  
A(j�  �
 
Aj�  �
  
A�lj" 6C  �?
A
j* "2 2 2\"2C  �? 2C  �?^"2�"3 * "5 5 5\"5 5 3 3 3\"3 5 3]8 
Aj* !5  4 2�"3 *"7 7 7\"7 7 3 3 3\"3 7 3]8  5 2�"3 *"7 7 7\"7 7 3 3 3\"3 7 3]8  6 2�"3 *
"6 6 6\"6 6 3 3 3\"3 6 3^8
  2 5�"3 *"6 6 6\"6 6 3 3 3\"3 6 3^8  4 2�"2 *"3 3 3\"3 3 2 2 2\"2 3 2^8
A� j"
G
 
Aj!
 A
j"A� G
 
 A�j A�jA� �
  A! (�"At! (�! )�!) (�!
 )�!+ (�!	 )�!, (�!
 )�!. (�! )�!1 )�!*A !
A !
A!
@@@ E
 � At"
A�"
E
 !
 At! @ E
 � At"
A�"E
  !
A!
At!!A !A !A!
@
E
 �
At"
A�"
E
 !!
 	At!"@ 	E
 � 	At"
A�"E
 "!
A!
At!#A !A !A!@
E
 �
At"
A�"E
 #!
 At!$@ E
 � At"
A�"E
 $!
A!A !A !A!@ E
 � At"
A�"E
 !
@ E
 � At"
A�"E
  !
A! A !%A !&A!@
E
 �
At"
A�"E
 !!&
@ 	E
 � 	At"
A�" E
 "!%
A!"A !'A !(A!!@
E
 �
At"
A�"!E
 #!(
@ E
 � At"
A�""E
 $!'
   � ��
�   � ��
�   � ��
�   A�jA� �
    A6�   6�   6�   6�   F9�   G9�   H9�   I9�   J9�   K9�   L9�   M9�   N9�  A6�  A 6�   "6�   '6�  A 6�   !6�   (6�  A 6�    6�   %6�  A 6�   6�   &6�  A 6�   6�   6�  A 6�   6�   6�  A 6�   6�   6�  A 6�   6�   6�  A 6�   6�   6�  A 6�  
6�   6�  A 6�   6�  
6�  A 6�  
6�  
6�   ;8�   88�   :8�  A� 6�   6�  B䀀��
7�   6�  B�����
7�   6�  A�6�   6�   )7�  
6�   +7x   	6t   ,7l  
6h   .7`   6\   17T   6P   *7H
A
� 
A
� 
AA�� � 
AA�8� 
AA�� � 
A � 
A 	� 
A 	� 
A 	� 
A 	� 
 	� 
 A�j�!
@ (�"
E
  (�
A�
  6� A�B � A�j��7� A�jA��  A�j\ (�! (�"	 (��!
@ E
  	 A�
@@@ (�"(  
 ("	E
 ( 	A�

 - AG
  Aj�
 AA�  A6   
6
 A�j$ 
�. ~# A�
k"$ @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ ) "$B Q
  )"%B Q
 )"&B Q
 & $|"' &T
 $ %T
 AM
 , ! .!  $7 AA $B����T6� AjAjA A��
   %7� AA %B����T6� A�jAjA A��
   &7� AA &B����T6� A�jAjA A��
  A�jA A��
  A6� A6� � 'B|y}B��~B��͠�|B ��"�!@@ A H
  Aj B A�j B A�j B

 A�jA  k�B
@@ AJ
  AjA  kA��q" A�j  A�j 

 A�j A��q
 A�	j AjA��
   (�
" (�"  K"	A(K
@@
 A !

A !
A !
@@ 	AF
  	Aq!
 	A>q!
A !
 A�	j! A�j!A !
@  ( " ( j"
Aqj"6  Aj"
 Aj( "
( j"
  I  Irj"6 
 I 
Ir!
 Aj! Aj!
Aj"
G
 
E

 A�	j
At"j" A�j j( " ( j"
j"6   I  Ir!
E
  	A(F
 A�	j 	AtjA6  	Aj!
  	6�
 (�" 	  	K"A)O
A !@ E
  At! A�	jA|j!
 A�jA|j!
@@
 j( "
 j( "G
 A|j"E

 
  K  Ik!
@@  H
 @@@@@ (�"
A(K
 @
 A !

At"A|j"AvAj"Aq!
 A
O
B !$ Aj!

A 
A(A��� n 
 A����q!B !$ Aj!@  5 B
~ $|"$>  Aj" 5 B
~ $B �|"$>  Aj" 5 B
~ $B �|"$>  A
j" 5 B
~ $B �|"$>  $B �!$ Aj! A|j"
 
E

At!@  5 B
~ $|"$>  Aj! $B �!$ A|j"
 
 $P
 
A(F
 Aj j $�6 
Aj!
 
6�@@@@@ (�"
A(K
 A !A !
E

At"A|j"AvAj"Aq! A
O
B !$ A�j!

A 
A(A��� n 
 A����q!B !$ A�j!@  5 B
~ $|"$>  Aj" 5 B
~ $B �|"$>  Aj" 5 B
~ $B �|"$>  A
j" 5 B
~ $B �|"$>  $B �!$ Aj! A|j"
 
 E

 At!@  5 B
~ $|"$>  Aj! $B �!$ A|j"
 
@ $PE
 
!

A(F
 A�j j $�6 
Aj!
  6�@ E
  At"A|j"AvAj"Aq!
@@@ A
O
 B !$ A�j!

 A����q!B !$ A�j!@  5 B
~ $|"$>  Aj" 5 B
~ $B �|"$>  Aj" 5 B
~ $B �|"$>  A
j" 5 B
~ $B �|"$>  $B �!$ Aj! A|j"
 
E

At!@  5 B
~ $|"$>  Aj! $B �!$ A|j"
 
@ $PE
   "6�

 A(F
 A�j j $�6  Aj!
  6�

 Aj! (�!
 !
 A�j A�jA��
   A�jAB! A�j A�jA��
   A�jAB! A�j A�jA��
  @@@@
 A�jAB"(�"
 K"A(K
  A�	jA|j! A�jA|j! A�jA|j! A�jA|j! A�jA|j!
 A�jA|j!
 AjA|j! (�!
 (�!
A !@ !@@ E
  At!@@  j( "
 j( "
G
 A|j"E

 
A !  
I

@ E
 A!
A !@@ AF
  Aq!! A>q!A !A!
 Aj! A�j!@  ( " ( Asj"
Aqj"
6  Aj"
( "	 Aj( Asj"
 I
Irj"
6 
 	I
Ir!
 Aj! Aj!  Aj"G
 
 !E

 Aj At"j" ( "  j( Asj"
j"
6   I
 Ir!
E

  6�A!  !
K"A)O
@@ E
  At!@@  j( "
 j( "
G
 A|j"E

 
 
O
 
!

@ E
 A!
A !@@ AF
  Aq!! A>q!A !A!
 Aj! A�j!@  ( " ( Asj"
Aqj"
6  Aj"
( "	 Aj( Asj"
 I
Irj"
6 
 	I
Ir!
 Aj! Aj!  Aj"G
 
 !E

 Aj At"j" ( "  j( Asj"
j"
6   I
 Ir!
E

  6�  Ar!
 
 
K"!A)O
@@ !E
  !At!@@  j( "  j( "
G
 A|j"E

 
 
O
  !!

@ !E
 A!
A !@@ !AF
  !Aq! !A>q!A !A!
 Aj! A�j!@  ( " ( Asj"
Aqj"
6  Aj"
( "	 Aj( Asj"
 I
Irj"
6 
 	I
Ir!
 Aj! Aj!  Aj"G
 
 E

 Aj At"j" ( "  j( Asj"
j"
6   I
 Ir!
E

  !6�  Aj!
 !  ! K"A)O
@@ E
  At!@@  j( "  j( "
G
 A|j"E

 
 
O
  !!

@ E
 A!
A !@@ AF
  Aq!! A>q!A !A!
 Aj! A�j!@  ( " ( Asj"
Aqj"
6  Aj"
( "	 Aj( Asj"
 I
Irj"
6 
 	I
Ir!
 Aj! Aj!  Aj"G
 
 !E

 Aj At"j" ( " A�j j( Asj"
j"
6   I
 Ir!
E

  6�  Aj!
  F
  j  A0j:    (�"    K"A)O
A !"@ E
  At!@@  j( "  j( "
G
 A|j"E

 
 
K 
Ik!"
 A�	j AjA��
   (�
"   K"!A(K
@@ !
 A !!

A !
A !@@ !AF
  !Aq!# !A>q!A ! A�	j! A�j!A !
@  ( " ( j"
Aqj"
6  Aj"
 Aj( "
( j"
 I
Irj"
6 
 	I
Ir!
 Aj! Aj!  Aj"G
 
 #E

 A�	j At"j" A�j j( "
 ( j"
j"6  
I  Ir!
E
  !A(F
 A�	j !AtjA6  !Aj!!
  !6�
  !  !K"A)O
A !
@ E
  At!@@  j( "  j( "
G
 A|j"E

 
 
K 
Ik!
 Aj! " H

 H
A !A !
@ E
  At"
A|j"AvAj"Aq!
@@@ A
O
 B !$ Aj!

 A����q!B !$ Aj!@  5 B
~ $|"$>  Aj"
5 B
~ $B �|"$>  Aj"
5 B
~ $B �|"$>  A
j"
5 B
~ $B �|"$>  $B �!$ Aj! A|j"
 
E

At!@  5 B
~ $|"$>  Aj! $B �!$ A|j"
 
@ $PE
  !

 A(F
 Aj
j $�6  Aj!
 
6�@  E
   At"
A|j"AvAj"Aq!@@@ A
O
 B !$ A�j!

 A����q!B !$ A�j!@  5 B
~ $|"$>  Aj"
5 B
~ $B �|"$>  Aj"
5 B
~ $B �|"$>  A
j"
5 B
~ $B �|"$>  $B �!$ Aj! A|j"
 
 E

 At!@  5 B
~ $|"$>  Aj! $B �!$ A|j"
 
@ $PE
   !

  A(F
 A�j
j $�6   Aj!
  6�@@ 
 A !

 At"
A|j"AvAj"Aq!@@@ A
O
 B !$ A�j!

 A����q!B !$ A�j!@  5 B
~ $|"$>  Aj"
5 B
~ $B �|"$>  Aj"
5 B
~ $B �|"$>  A
j"
5 B
~ $B �|"$>  $B �!$ Aj! A|j"
 
 E

 At!@  5 B
~ $|"$>  Aj! $B �!$ A|j"
 
 $P
  A(F
  A�j
j $�6  Aj!
  6�
 
 K"A)I
 
A  A(A��� n 
 N
 AjAB (�"   K"A)O
 E
  At! A�jA|j! AjA|j!@@  j( "
  j( "
G
 A|j"E

 
I

  j!
A ! !@@@  j"-  A9G
 Aj! Aj"AF

 
  -  Aj:   E
 AjA0 �
 

 A1:  @ E
  AjA0 �
 
  O
A0:   Aj! Aj!
  M
A   A��� n 
A��� A
AԌ� � 
AȈ� A
A�� � 
A��� A
A�� � 
A�� A6Aԍ� � 
A��� A7Ač� � 
A��� A-A��� � 
A  	A(A��� n 
A(A(A��� � 
A  A(A��� n 
A(A(A��� � 
A(A(A��� � 
A(A(A��� � 
A��� AA��� � 
A  A(A��� n 
A��� AA��� � 
A  !A(A��� n 
A��� AA��� � 
A  A(A��� n 
A��� AA��� � 
A  A(A��� n 
A  !A(A��� n 
A(A(A��� � 
A  A(A��� n 
  A��� � 
A(A(A��� � 
A(A(A��� � 
A(A(A��� � 
A  A(A��� n 
  A��� � 
   ;   6   6  A�
j$ 
�-~# A�k"$ @@@@ A!I
 @ E
 @   Av"A8lj!   Atj!@@ A� I
      �!

      ( " ( "	I"
 	 ( "
Is
 
Is!
 Aj!   k!@@ E
  (    j"( I
   ) !    ) 7    7   Aj!	  ( !
  )! A !@@  Aj"   Atj"
Axj"
I
  	!

A !@ Axj 	 Atj") 7  ( !
  ) 7   	 
Oj"Atj") 7  Aj"
( ! 
) 7  
 Oj! Aj"
I
 
 Axj!
  �!@ 
F
 @  	 Atj"
) 7  "( !
 ) 7  
 Oj! Aj"
G
 
 Axj!
  	 Atj") 7    7  
 Oj" O
  ) !      Atj") 7    7   Aj"k!   Atj! A !

  ) !      j") 7    7   Aj!	  ( !
  )! A !@@  Aj"   Atj"
Axj"
I
  	!

A !@ Axj 	 Atj") 7  ( !
  ) 7   	 
Ij"Atj") 7  Aj"
( ! 
) 7   
Ij! Aj"
I
 
 Axj!
  �!@ 
F
 @  	 Atj"
) 7  "( !
 ) 7   
Ij! Aj"
G
 
 Axj!
  	 Atj") 7    7  
 Kj" O
  ) !      Atj") 7    7         Asj! Aj!  !
 A!I
 
 
    }

 AI
   Av" AI"!  k!   Atj!
  !@@@ A
K
 A! AM
 Aj"	  (" ( "
I"
) !!  
(6
  
 
K"6  !7  Aj"
 A8j" (8" ("
I"
(!  A8A
j) ""7  6<  
 
K"68 A(A ((" ("I"j) !   Aj"
 A(j"
 (6,     K"6(   7 A j" A� j" (@" ( "I"(!  A� A  j) "#7   6D     K"6@    !�"I") !!    (6<     K"68  !7  
  #�"  �"I"(6$     K"6   #   "$7 A� A  I"j) !   	  (6D     K"6@   7 A0A( (0" I"j) !# 
 A0j" (64     K"60  #7(  
 $�" !�"I"(6     K"6  $ ! "$7  
 	  �" "�"I"(6
     K"6    " "!7  
  #�"K"(6,     K"6(  # )  "#7  A� A8  I"j) !     (6D     K"6@   78 
  #�" !�"I"(6$     K"6   # ! "#7 A0A  I"j) !!  	  (64     K"60  !7 
    �"K"(6<     K"68    )( ""7(  
 #�" $�"I"(6
     K"6  # $ 7  
  I") !  
  (6$     K"6    7 
 "�" !�"I"(6,     K"6(  " ! "#7 A� A0  I"j) !!    (6D     K6@  !70 
 	 #�"  �"I"(6
     K"6  #   "#7
   I") !   
 (6,     K"6(   7  )8!"     !�"I"(6<     K68  " ! "!70 
  #�"K"(6     K6  # ) 7  	    �"
K"(6$ 
 
 K6     ) 7 
   !�"K"	(64     K60  ! )( 	7(A	!

 A� j"  (`" ( "	I"
) !    
(6d   	  	K"6`   7  A� A (P" ("	I"
j) !   Aj" A� j"
(6T   	  	K"6P   7 A� A (H" ("	I"
j) !!  Aj" A� j"
(6L   	  	K"6H  !7 A8A (8" ("
I"
j) !#  Aj"	 A8j"
(6<  
 
K"68  #7 A� A( (X" (("
I"
j) !"  A(j" A� j"
(6\  
 
K"6X  "7( A� A0 (@"
 (0"I"j) !"  A0j" A� j"
 (6D 
 
 K"6@  "70    "�"
  �"I"
(64 
 
 K"60  "
""7   	 #�"
 !�"
I"
(6
 
K"
6  # !
"#7 A j"
   ( "
I"
(!  A� A
j) "$7   6\  
 
K"6X A� A8  I"
j) !    
(6L     K"6H   78 A� A�   I"j) !! 
 (6T     K"6P  !7@  
 ( " $�"K"
(6$     K"6   $ ) 
7     #�" "�"
I"
(6  
 
K"6  # "
7  	 
I"
) !#  	 
(64  
 
K"60  #7  
 !�"
  �"
I"
(6D 
K"
6@  !
"$78 A� A�   I"
j) !   
(6T     K"6P   7H A� A�   I"j) !!    (6d     K"6`  !7X 
  I") !" 
  (64     K"60  "7     (("  �"K"(6L     K"6H    )( "%7( 
 
 !�"K"(6\  
 
K"6X  ! )@ "!7@ A� A�   I"j) !  
  (6d     K6`   7P    ( " %�"K"(6,     K"6(  % )  "%7  
 !�" #�"I"(6D     K"6@  ! # "&7 
  $�" "�"I"
(6<     K"68  $ "
""7     I") !!    (6\     K"6X  !70  
   �"K"(6T     K"6P    )H "#7H )!     (" %�"I"
(6
     K"6    %
7     I") !     (6,     K"6(   7    #�" !�"I"
(6L     K"6H  # !
"$70
   I") !!  
 (6D     K"6@  !78 
  I") !# 
  (6\     K6X  #7P   	  &�"K"(6
     K"6  & ) "%7  
 "�"  �"I"(6$     K"6   "   " 7     $�"K"(64     K"60  $ )( ""7(  
  #�"K"(6T     K6P  # )H "#7H     �"
 %�"I"(6 
 
 K"
6    % 7
 	  I") !  
 (6$     K"6    7    !�" "�"I"(6<     K"68  ! " ""7(
   I") !!  
 (6D     K"6@  !70  
  �"K"(6
  
 
K"
6    ) 7 
   "�"K"(6,     K"6(  " )  " 7  )8!"     !�"I"(6<     K68  " ! "!70
   #�"K"(!
     K6H 
6L  # )@ 7@ 
  �"
K"(6$ 
K6     ) 7     !�"	K"
(64  	  	 K60  ! )(
7(A
!
  K
@  F
   Atj!
  At"j!
@@
( "
Axj"	( O
 
5!
 	) 7  ! !@ 	 F
 @  j"	Axj!
 	Apj"	( O
  	) 7  Axj"AG
 
 !
   B �
��7 
 Aj!
Aj"
G
 
 
   F! !
! 
 
Axj!   AtAxj"j!  j!
 !	  !@
 
( "
 ( "I"
) 7 
   ( " ( "I") 7 
Axj!
 	Aj!	 AxA  j! AxA   Oj! 
 OAtj!
Atj!
 Aj"
 
 Aj!@ AqE
  	 
  I"
) 7 
  OAtj!
 
Atj!
  G

 AjG
 At"E
     �
  
 A�j$ 
 
� 
�,!~
}|{# A�k"
$  An!
@@@ AI
  AK

B7(
B 7
B����� 7
B7
B 7
B����� 7 

At!
Al! An!@@ 	E
   	K

        
  O 
O6

@
E
 �@@
At"A�"E
  !
@ AI
 @ A|j"
E
  A�
�
 
 j!
A6  Al!A !
 !@@@@@@
 O
 
Aj O
 
F
 ( "
O
 Aj( "
O
 Aj( "
I


 A��� � 
Aj AĦ� � 
Aj AԦ� � 
 
  [ 
  [
 A
j! 
Aj"
G
 
�@@@@ A�"E
  !
@ AI
 @ A|j"
E
  A�
�
 
 
j!
A6 � At"A�"E
A ! AI
 !A !A !@ Al!
  A
lj!  Atj!@@@
 O
 ( "
I
 A
j!
Aj!
 Aj!  Aj"G
 
 A��� � 
@  Atj"( "
A H
 @
"
O
  Atj"
( "AL
  6 
!
( "
AJ
 
 
O
@  Atj"( "
AG
   6  !
 Aj!
 
6  Aj"   K!  I
 

A � 
A � 
 
A��� � 
 
A��� � 
A � 
@@ AI
  At!A !
@@ A����K
  A����K
 �A!
 A�"
E
 �@ A�"
E
 �@ A�"
E
 �@ At"A�" E
 C��!-C���!.C���!/C��!0A !C��!1C���!2@@@@@@@@@ Al"
 O
 
Aj" O

Aj! 
F
 
Atj* !3  Atj* !4  Atj* !5 !@  Atj"( "
A H
 @
"
O
  Atj"
( "AL
  6 
!
( "
AJ
 
 
O
  Atj( "
AG


 Aĥ� � 
  Aԥ� � 
 O

At"j" +  3��9 
 j" +  4��9 
 j" +  5��9 
Atj"
( Aj6 

 
A��� � 
  A�� � 
 
A��� � 
 A��� � 
 5 . . .\". . 5 5 5\"
"6 . 6^!. 5 - - -\"- - 5
"5 - 5]!- 4 / / /\"5 5 4 4 4\"
"/ 5 /^!/ 3 2 2 2\"5 5 3 3 3\""2 5 2^!2 4 0 0 0\"5 5 4
"4 5 4]!0 3 1 1 1\"4 4 3 "3 4 3]!1 Aj"
G
 
 A
l!
A !@ A�ժ� K
 @@
 A !!A!"

�A!
A�""E
 !!
�@ A�"#E
 C��8 . -�"3 3 3\"3C��8 3C��8^!.C��8 / 0�"3 3 3\"3C��8 3C��8^!/C��8 2 1�"3 3 3\"3C��8 3C��8^!2A !
A 6�
 #6�
 6�  ! "!A !
 !$@ Aj
j+  ( "A AK�"7��"38  Aj
j+  7��"48  
j+  7��"58 C  �?C     4 0� /�"4 4C    ]"4 4C  �?^C �D��"At AtA��qr AqrA���qAlA��qA
lA�ɤ�qC  �?C     5 1� 2�"4 4C    ]"4 4C  �?^C �D��"At AtA��qr AqrA���qAlA��qAlAɤ�� qrC  �?C     3 -� .�"3 3C    ]"3 3C  �?^C �D��"At AtA��qr AqrA���qAlA��qAlA��ɤqr!@  $G
 
A�j�
(�!#
(�!$
 #
j" 6  Aj 6  Aj! A
j!
Aj!
 Aj"6� !  G
 
(�" 
A�jXA
 	�C  �? � �"4�"3 3 3\"3C  �? 3C  �?^���"
 
 I
A
I"� 4�C��u>�!3�@ A�"%E
 C
��?C  �?C  �? 3�"3 3C  �?]"3 3C
��?^!5 Aj!A !
 !@
 n!@ 
j"
 n M
 @ ( " O
  % jA:  

  AԤ� � 
 Aj! Axj"
 
�@ A�"&E
  &!
@ AI
 @ A|j"
E
  &A�
�
 
 &
j!
A6 @ 	A���?M
 A !
A!� 	At"
A�"'E
A 6�
 '6�
 	At"6��@
A�"(E
 
A 6�
 (6�
 6��@ 	A
l"
A�")E
 
A 6�
 )6�
 	Al"6��@
A�"E
 
A 6h
 6d
 6` 5�!8
A�j!$A !
A !A !A !*@@@@  *Atj( " O
@@ % j-  E
  *Al" O
 Aj"# O
 Aj"+ O
  Atj( "
O
   #Atj( "#
O
   +Atj( "+
O
  " A
lj"�]!9 * !3 $ 6 
 +6�
 #6�
B����07�A !@@@@@ $ j( "
O
  & Atj"#( "AG
 # An"6  Al"
Aj"# O
 3 5 
At")j"
*  3���!4 9 8
�] 9������!:@
(� kAK
 
A�j AAA�
(�!'
(�!
 ' Atj"
 :�[ 
 48 
 Aj"6�@  O
 @
(� kAK
 
A�j AAA�
(�!(
(�!
 ( Atj"
A (Р@6
A )Ƞ@7 

  #Atj* !4  )j�] !:@
(� kAO
 
A�j AAA�
(�!
(�"( Atj"
 48
 :�[  

 
A��� � 
 # A��� � 
 Aj"6�@@ 
O
 @
(�
(�"
kAK
 
A�j
AAA�
(�!
(�")
AtjB 7 

  Atj"
*!4
* !-@
(�
(�"
kAK
 
A�j
AAA�
(�!
(�")
Atj" 48  -8 
Aj6�
(h!
@
(`G
 
A� j�
(d"
Atj 6 
Aj"
6h Aj"A
G
 
 *Aj"* F


 + A��� � 
 # A��� � 
  A��� � 
  A�� � 
A
� 
A
� 
A
� 
A � 
A � 
A � 
 
� 
A � 
A � 
A � 
 � 
@
E
 
)�7P
(�6X
)�7@
(�6H
)`70
(h68
)�!,
(�!
 & A� % A�@
(�"E
 
(� AtA�
@ !E
  " !A
lA�
   A�
 A�
 A�
 A�  A�  A�  A�
AF

 ,7
6 
)P7
(X6
)@7
(H6
)07$
(86,

@
(`"
E
  
AtA�
@
(�"
E
  )
AtA�
@
(�"
E
 
(�
AtA�
@
(�"
E
 
(�
AtA�
 & A� % A�@
(�"
E
 
(�
AtA�
@ !E
  " !A
lA�
   A�
 A�
 A�
 A�
  A�  A�  A�

 
� 
Al!C��!5C���!-A !
 !C���!0C��!1C��!.C���!/@@@@@
 O

Aj O
 
F
 Aj* "3 - - -\"4 4 3 3 3\""- 4 -^!- Aj* "4 0 0 0\"0 0 4 4 4\""2 0 2^!0 3 5 5 5\"5 5 3 "3 5 3]!5 4 1 1 1\"3 3 4 "4 3 4]!1 * "3 / / /\"4 4 3 3 3\""/ 4 /^!/ 3 . . .\"4 4 3 "3 4 3]!. A
j! 
Aj"
G
 
 58�
 18�
 -8�
 08�
 .8�
 /8�
A� j        
A�j
A�j 	�"3C  `@����"
A
A
K"
A0
A0I"
  O" 
O"
(�"An!@@ 	�B�~",B ��
  ,�!

A!
  A� nM
A 3 ���
����"
Aj"  I AI"
O

A�j        
A�j
A�j   
@
(�E
 @
(`"
E
 
(d
AtA�
@
(l"
E
 
(p
AtA�
@
(x"
E
 
(|
AtA�
@
(�"
E
 
(�
AtA�
� ��
�
� ��
p
� ��
`
(�!

@
(�"
E
 
(�
AtA�
@
(�"
E
 
(�
AtA�
@
(�"
E
 
(�
AtA�
(�"
E

(�
AtA�

 A��� � 
Aj A��� � 
Aj AĤ� � 
@ E
 
� ��

� p�

� `�
 

        
  6@
(`"
E
 
(d
AtA�
@
(l"
E
 
(p
AtA�
@
(x"
E
 
(|
AtA�
(�"
E
 
(�
AtA�
(,!
  A�j�  
�  �
�  
� �
�  
�  �
�
A�j$ 
An
�)~	}|{# A�k"$  	*!+
*!, 	*!-
*!. 	* !/
* !0 A
n!	 An! An!@A - ȚBAF
 A �
A A )��B"%B|7��BA )��B!&�@@AA  	AtA�jAnAjgk"	t"
Aj"A 	t"	j"A�"
  AjAA �A !	 (! (!

  	j!	@ E
  	A� �
 
Aj!
AvAl!
  &70  %7(A ! A 6$ 
6   6
  	6A!A !A!@@@@@@@@@@@@@@@@ AI"
 � At"
A�"E
 !
 A 6D B�����7< A 6P B����� 7H A 6\ B����� 7T A 6h B�����7` A 6t B����� 7l A 6� B����� 7xA!A !A!A !@
 
Aj"
A H

�"1C��'7 , +�", , ,\",C��'7 ,C��'7^�!2 1C��'7 . -�", , ,\",C��'7 ,C��'7^�!3 1C��'7 0 /�", , ,\",C��'7 ,C��'7^�!1 A(j!A!A !A!A !A!A !A !@@@@@@@@ Al"
 O
 
Aj" O

Aj!
  F
 A  3  At"
j* ", -��� "
I 	A H�B�A  1 
At"
j* ". /��� "
I 	A H�B ��A  2 
At"j* "0 +��� "
I 	A H��"%7� )0!& )(!'@ ($E
  ' & A�jT!( (
"  (�q!	 (B�B� �B��������~!)A !! (!"@@ " 	j)  "* )�"(B� (B�����߿�~|�B����������"(P
 @ % " (z�Av 	j  qAtk"#Apj) Q
	 (B| (�"(B R
 
 * *B��B����������B R
 	 !Aj"!j  q!
 
  %7� ' & A�jT!&@ (
  Aj AjA A'
 (
"  &�q! &B�")B� �B��������~!'A !# (!	A !$@@@@@ 	 j)  "( '�"&B� &B�����߿�~|�B����������"&P
 @@ % 	 &z�Av j  q"!AtkApj) R
 A  !k!

 &B| &�"&B R
 
 (B����������!&@ #AF
  &P
 &z�Av j  q!"
@ & (B��PE
 A!#

@ 	 "j,  "A H
  	 	) B����������z�Av""j-  !
 	 "j )�A� q"#:   	 "Axj  qjAj #:   	 "AtkApj %7   ($Aj6$  (  Aqk6 A  "k!
 	 AtjAxj 6 @  (<G
  A<j� (@!
  Alj"	�
                "5�
  	B 7  Aj6D@  (HG
  A� j� (L!
  A
lj"	A 6 	B 7   Aj6P@@
 �
                !6

 At"	 O
 	Ar" O
  	Atj�] !6
@ (\"	 (TG
  A� j�
 (X 	Atj 6�[    	Aj6\@ (h"	 (`G
  A� j�
 (d 	Atj 5�
   	Aj6h@ (t"	 (lG
  A� j�
 (p 	AtjA 6   	Aj6t@  (xG
  A� j�
 (|" AtjA 6   Atj 6   Aj"6� !	 !
A !#
 $Aj"$ j  q!
 
 A��� � 
  A��� � 
 A��� � 
 	 AĢ� � 
  AԢ� � 
  Atj #Axj( "	6  	 O

  	At""j" ( Aj6  	 (D"O
 (@" 	Alj" �   .�� ,��"���
   + 0��9@@
  	 (P"O
 (L" 	A
lj"
*C  �?�8

 O
 	 (P"O
 (L" 	A
lj"
 
j* 
* �8   O
 
j* 
*�8
 O
  j* 
*�8
@
E
  At"
 O

Ar" O
 	 (\"
O
 
Atj* ", (X 	Atj"
* ��C33�>]E
   Atj* ".
*��C33�>]E
  	 (h"
O
 (d 	Atj"
�   ,�� .��"���
  	 (t"
O
 (p "j"	 	( Aj6 
 Aj" G
 
 A
l!	A !
@@@@ AժժK
  	A����K
  	E
�A!
 	A�"

 	� 
 A 6�  6�  Al"
6�� 	A�"
A 	� 
A !
 A 6� B����� 7�A!
A !	 A 6�  6� 
6�@ A���� K
 @ 
  A 6� B����� 7�

�A!	 At"
A�"E
  A 6�  6�  At6� (X! (\! (d! (h!
 (p! (t!A !A !	A !
@@@@@  	F
 D      �? ( "
A
AK��"4 + ��!,@ (�"
 (�"G
  A�j� (�!
 (�"
Atj ,8  
Aj""6� 4 Aj+ ��!,@ " G
  A�j� (�! (�!
 "Atj ,8  
Aj""6� 4 Aj+ ��!,@ " G
  A�j� (�!
 "Atj ,8  
Aj6�  	F
@ * ", ,� Aj* ". .�� Aj* "0 0���"+C�7�5^
 @ (� (�"
kAK
  A�j
AAA� (�!
 (�
Atj"A )Ƞ@7  A (Р@6

 , +�!,@ (�"
 (�"G
  A�j� (�!
 (�"
Atj ,8  
Aj""6� . +�!,@ " G
  A�j� (�! (�!
 "Atj ,8  
Aj""6� 0 +�!,@ " G
  A�j� (�!
 "Atj ,8 

  A��� � 
  Aġ� � 
 
Aj6�@@@@  	F
  ( "
 	 O
  j"
* !,@
 (�"
G
  A�j� (�!
 (�" j ,8  
Aj""6�
Aj* !,@ "
G
  A�j� (�!
  jAj ,8 

  Aԡ� � 
O
D      �?
��"4 + ��!,@
 (�"
G
  A�j� (�!
 (�" j ,8  
Aj"
6� 4 Aj+ ��!,@
G
  A�j� (�!
  jAj ,8 
 
Aj"
6� Aj! Aj! A
j! Aj! Aj! Aj!  	Aj"	F


 	 A�� � 
A��� � 
� 
A
� 
A��� � 
A��� � 
A��� � 
  A�� � 
 Aԣ� � 
 Aģ� � 
  A��� � 
 	 A��� � 
 A��� � 
 	 A��� � 
 	 A��� � 
 	 A�� � 
 A 6� 
6� A�B �"% A�j��7�  % A�j��7�A���  A�jA��� � 
 An!	@A - ȚBAF
 A �
A A )��B"%B|7��BA )��B!&�@@AA  	AtA�jAnAjgk"	t"
Aj"A 	t"	j"
A�"
  AA
�A !	 ( ! (!

  	j!	@ E
  	A� �
 
Aj!
AvAl!
  &7�  %7� A 6� 
6�  6�  	6��@@ A
nAlA� j"	At"A�"
E
  A 6� 
6�  	6� AI
 Al!
A !	@@@@@ 	 O
  	Aj O

 	F
 ( " O
 Aj( "
 O
 Aj( " O
  Atj( "  Atj( "F
  
Atj( "
F

 F
  6� 
6� !
!@
 O
  
6�  6�
! !
@@  I
  ! !

 A�j!@  O
   6� A�j!
  6  (�! (�!
 A�j � �B �� �O
  6� 
6�  6� A�j A�jA�

 	 A��� � 
 	Aj A��� � 
 	Aj A��� � 
 A
j!
 	Aj"	G
 

A � 
   (�6   )�7    )�7
   (�6   )�7   (�6    )�7$   (�6,@ (�"	E
  	At"
 	jAj"	E
  (�
kApj 	A�
@ (x"	E
  (| 	AtA�
@ (l"	E
  (p 	AtA�
@ (`"	E
  (d 	AtA�
@ (T"	E
  (X 	AtA�
@ (H"	E
  (L 	A
lA�
@ (<"	E
  (@ 	AlA�
@ E
   AtA�
@ (
"	E
  	At"
 	jAj"	E
  (
kApj 	A�
 A�j$ 
�&
~# A�k"$ @@@@@@@@@@@@@@@@@@@@@@@ ) ""B Q
  )"#B Q
 )"$B Q
 $ "B�V
 " #T
 .!  "7 AA "B����T6� AjA A��
  A�jA A��
  A6� A6� � "B|y}B��~B��͠�|B ��"�!@@ A H
  Aj B

 A�jA  k�B
@@ AJ
  AjA  kA��q

 A�j A��q
 A�j A�jA��
   !@ A
I
  A�jAxj!	 !@@@@@ (�"A(K
  E
 At"A|j"
 A�j j!B !"

A  A(A��� n 
 	 j!
AvAjA����q!B !"@ Aj"
 "B �
5 �""B�����"#>   " #B����~}B � 5 �""B�����"#>  " #B����~}!" Axj! A~j"
 
Aq
 Aj!
 A|j" "B � 5 �B�����> 
 Awj"A	K
 
 At(�BAt"E
@@@@@ (�"A(K
 @ 
 A !

 �!" At"A|j"
 A�j j!B !#

A  A(A��� n 
 AvAjA����q!  A�jjAxj!B !#@ Aj"
 #B �
5 �"# "�"$>   # $ "~}B � 5 �"# "�"$>  # $ "~}!# Axj! A~j"
 
 Aq
 Aj!
 A|j" #B � 5 � "�> 
 (�!
  (�"
 
K"
A(K
@@
 A !

A !A !
@@
AF
 
Aq!
A>q!A !
 A�j! Aj!A !@  ( "	 ( j"
 Aqj"6  Aj" Aj( " ( j"
 	I 
Irj"
6   I
 Ir! Aj! Aj! 
Aj"
G
 
 E

 A�j
At"j" Aj j( "
 ( j" j"6  
I  Ir!
 E
 
A(F
 A�j
AtjA6 
Aj!
 
6�
 (�"
 K"A)O
@@ E
  At! A�jA|j! A�jA|j!
@@
 j( "  j( "
G
 A|j"E

 
 
O
 @
 A !
 A 6�

At"
A|j"AvAj"Aq!@@@ A
O
 B !" Aj!

 A����q!B !" Aj!@  5 B
~ "|"">  Aj"
5 B
~ "B �|"">  Aj"
5 B
~ "B �|"">  A
j"
5 B
~ "B �|"">  "B �!" Aj! A|j"
 
 E

 At!@  5 B
~ "|"">  Aj! "B �!" A|j"
 
@ "P
 
A(F
 Aj
j "�6 
Aj!
 
6�

 Aj!
A !A!	@@ �" �"H"
   k�   k I"

A !

 A�j A�jA��
   A�jAB! A�j A�jA��
   A�jAB! A�j A�jA��
   A�jA|j! A�jA|j! AjA|j!
 A�jA|j! A�jA|j! A�jAB! (�! (�! (�!
A !
@@@
!
A)O
E

Aj!
At!A !@@ Aj j( 
  Aj"F

 
K"A)O
 At!@@@@ Aj jA|j( "  j( "
G
 A|j"E

 
A !  
I

A!A !
@@ AF
  Aq!  A>q!
A !
A! Aj! A�j!@  ( "	 ( Asj"
 Aqj"6  Aj" ( " Aj( Asj"
 	I 
Irj"
6   I
 Ir! Aj! Aj!
Aj"
G
 
  E

 Aj
At"j" ( "  j( Asj" j"
6   I
 Ir!
 E
  6�A!  !
 
 K"!A)O
 !At!@@@@ Aj jA|j( "  j( "
G
 A|j"E

 
 
O
 
!!

A!A !
@@ !AF
  !Aq! !A>q!
A !
A! Aj! A�j!@  ( "	 ( Asj"
 Aqj"6  Aj" ( " Aj( Asj"
 	I 
Irj"
6   I
 Ir! Aj! Aj!
Aj"
G
 
 E

 Aj
At"j" ( "  j( Asj" j"
6   I
 Ir!
 E
  !6�  Ar!
 !  ! K"A)O
@@ E
  At!@@
 j( "  j( "
G
 A|j"E

 
 
O
  !!

@ E
 A!A !
@@ AF
  Aq!! A>q!
A !
A! Aj! A�j!@  ( "	 ( Asj"
 Aqj"6  Aj" ( " Aj( Asj"
 	I 
Irj"
6   I
 Ir! Aj! Aj!
Aj"
G
 
 !E

 Aj
At"j" ( "  j( Asj" j"
6   I
 Ir!
 E

  6�  Aj!
    K"
A)O
@@
E
 
At!@@
 j( "  j( "
G
 A|j"E

 
 
O
  !

@
E
 A!A !
@@
AF
 
Aq!!
A>q!A !
A! Aj! A�j!@  ( "	 ( Asj"
 Aqj"6  Aj" ( " Aj( Asj"
 	I 
Irj"
6   I
 Ir! Aj! Aj!
Aj"
G
 
 !E

 Aj
At"j" ( " A�j j( Asj" j"
6   I
 Ir!
 E

 
6�  Aj!
 F
 
j  A0j:  @@
 A !

At"
A|j"AvAj"Aq!@@@ A
O
 B !" Aj!

 A����q!B !" Aj!@  5 B
~ "|"">  Aj"
5 B
~ "B �|"">  Aj"
5 B
~ "B �|"">  A
j"
5 B
~ "B �|"">  "B �!" Aj! A|j"
 
 E

 At!@  5 B
~ "|"">  Aj! "B �!" A|j"
 
 "P
 
A(F
 Aj
j "�6 
Aj!
 
6�
 G
 
A !

  A��� � 
  K
@ 
F
  
k"E
  
jA0 �
 
   ;   6

A��� A
A��� � 
AȈ� A
Aċ� � 
A��� A
Aԋ� � 
A�� A6AČ� � 
A��� A7A��� � 
A��� AA��� � 
A 
A(A��� n 
A(A(A��� � 
A  A(A��� n 
A(A(A��� � 
A 
A(A��� n 
A  A(A��� n 
A��� AA��� � 
A  !A(A��� n 
A��� AA��� � 
A  A(A��� n 
A��� AA��� � 
A 
A(A��� n 
A��� AA��� � 
A(A(A��� � 
  A��� n 
@@@@@@@@ E
  At"
A|j"AvAj"Aq!@@@ A
O
 B !" A�j!

 A����q!B !" A�j!@  5 B~ "|"">  Aj"
5 B~ "B �|"">  Aj"
5 B~ "B �|"">  A
j"
5 B~ "B �|"">  "B �!" Aj! A|j"
 
 E

 At!@  5 B~ "|"">  Aj! "B �!" A|j"
 
@ "PE
  !

 A(F
 A�j
j "�6  Aj!
  6�
 
 K"A)O
@@ E
  At! A�jA|j! AjA|j!
@@
 j( "  j( "
G
 A|j"E

 
 
K 
IkA�q 
A !
 Aj" O
  j-  AqE

  K
  j!@ E
 A !@@  j"
Aj-  A9G
  Aj"jE

 
Aj" -  Aj:  A  k"E

A0 �
 

A1!@
  A1:  A0! Aj"
E
  AjA0
�
 
 Aj! 
  O
  :   Aj!

A(A(A��� � 
A  A(A��� n 
  A�� � 
A   A�� n 
  K
 !
   ;   6

A   A��� n 
   6  A�j$ 
�"|# A�k"$  B 7� B 7� B 7� B 7� B 7x B 7p B 7h B 7` B 7X B 7P B 7H B 7@ B 78 B 70 B 7( B 7  B 7 B 7 B 7 B 7  B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� B 7� A�jA A� �
  At(ԒB" Aj"j!	 A}jAm"
A 
A J"
 k!
At AtkA�� j!
 !
A !@@@
 jA N
 D        !%

( �!%
 %9 
Aj!
Aj!
 Aj" 	M
 
 Aq!A  A~qk!	 At jApj!A !
@D        !%@@@ 
 A !

A !
 !
  !@ % + 
Aj+ �� Aj+ 
+ ��!%
Apj!
 Aj!
A~j"
G
 
 E
A 
k!
 %  
Atj+  
 j
kAtj+ ��!%
 A�j
Atj %9  Aj!
Aj"
 M
 
D      �D      � 
Ahlj"Ahj"A�K"D        D      ` A�pI"D      �? A�xH" A�J" A� A�IA�pj A�wj " A�h A�hKA�j A�j "   A�j�B4���!& Aq!A  A~qk!	 A�jA|j" Atj!A/ kAq!
A0 kAq!
 Axj!
 A�jAxj! Aj!  !
@@ A�j
"At"
j+ !%@ E
  A�j!@  % %D      p>���"'D      p����6 
j+  '�!% Aj!
Axj"
 
@@@ 
  
 !

 %D      ��"%D      �� % !% !

 %D      `�"%D      `� % !% !
 %
A�j�B4���"% %D      �?��D       ���"% %�"!��!%@@@@@@ A J""
 @ 
  A�j AtjA|j( Au!#

A!#A !$ %D      �?fE


 A�j AtjA|j"
( "
u"
tk"6  
u!#
 !j!!
 #AH

A!@ E
 A !
A !
@ AF
  Aq!$ A
q!A !
 A�j!
A !
@
( !@@@@
E
 A���!

 E
A���!
 k6 A !

A!
Aj"( !@@@@
 A���!

 E
A���!
 
 k6 A!
A !

A !
A!
Aj!
 
Aj"
G
 
 $E

 A�j
Atj"
( !
@@
E
 A���!

A!
E
A���!
 
k6 A !
@ "E
 A���!
@@   
A���!
 A�j AtjA|j"
( 
q6 
 !Aj!! #AF

 #!$

D      �? %�"% % &� !%A!$
@ %D        b
  !
 !
@  Aj"K
   Atj!
A !
@@
( 
r!
 E

A|j!
  Aj"M
 
 !
 !
E
  A�j AtjA|j!
@ Aj! Ahj!
( !
A|j!
 E
 

@
Aj!
( !
A|j!
 E
 
 
O
 Aj!
  jAtj!@   j"Atj
"
jAt(�B�9 @@@ 
 A !
D        !%

D        !%A !
 !
  !@ % + 
Aj+ �� Aj+ 
+ ��!%
Apj!
 Aj!
A~j"
G
 
 E
A 
k!
 %  
Atj+   
kAtj+ ��!%
 A�j Atj %9  Aj! ! Aj"
M
 

@@@@A  k"
A�J
 
A�xN
 %D      `�!%
A�pM
A� k!

 %D      ��!%
A�K
A�x k!

 %D      `�!%
A�h
A�hKA�j!

 %D      ��!%
A�
A�IA�pj!
@ %
A�j�B4���"%D      pAf
  A�j Atj %�6 

 A�j Aj"
Atj %D      p>��"6  A�j Atj % �D      p����6 
! !
@@@@ A�J
  A�xH
D      �?!%

 A�K
 A�xj!D      �!%

@ A�pM
  A�j!D      `!%

 A�h A�hKA�j!D        !%

 A� A�IA�pj!D      �!%
 % A�j�B4���!%@@ AqE
  !

 A�j Atj % A�j Atj( ��9  %D      p>�!% Aj!
@ E
 
At A�jjA|j!
At A�jjAxj!@  %D      p>�"'
( ��9  Aj %
Aj( ��9 
Axj!
 Apj! 'D      p>�!%
A~j"
AG
 
 Aj! A�j Atj!	 !
@@@@  
"k"  I" 
 D        !%A !

  AjA~q!
D        !%A !
A !@ %
A�� j+ 
j"
+ ��
A��� j+ 
Aj+ ��!%
Aj!
 Aj"G
 
  Aq

 % At+�B A�j  jAtj+ ��!%
 A�j Atj %9  	Axj!	 Aj!
 
 
@@@@  
D        !(@ E
  !@ AqE
  A�j Atj"
Axj" + "%
+ "'�"&9 
 ' % &��9  Aj!
 AF
  At A�jjApj!
@
+ "'
Aj"
+ "&
Aj"	+ ")�"%�"*9  	 ) & %��9 
 % ' *��9 
Apj!
 A~j"
 
 AF
  At A�jjAxj!
 !@
+ "%
Aj"
+ "'�"&9 
 ' % &��9 
Axj!
 AK!
 Aj!
 
 A�j Atj!
D        !(@ (
+ �!( AK!
Axj!
 Aj! 
 
 +�!%@ $
   %9   (9  +�9

  %�9   (�9  +��9

@@ Aq"
 D        !% !

 A�j Atj!
D        !% !@ Aj! %
+ �!%
Axj!
Aj"
 
@ AI
  At A�jjAhj!
@ %
Aj+ �
Aj+ �
Aj+ �
+ �!%
A`j!
 A|j"AG
 
  %� % $9 

@@ Aq"
 D        !% !

 A�j Atj!
D        !% !@ Aj! %
+ �!%
Axj!
Aj"
 
@ AI
  At A�jjAhj!
@ %
Aj+ �
Aj+ �
Aj+ �
+ �!%
A`j!
 A|j"AG
 
  %� % $9  +� %�!%@ E
  Aq!A!
@ AjAI
  A|q!	 A�jA j!
A !
@ %
Ahj+ �
Apj+ �
Axj+ �
+ �!%
A j!
Aj"
G
 
 E

Aj!
 A�j
Atj!
@ %
+ �!%
Aj!
 Aj"
 
  %� % $9
 A�j$  !Aq
�$	~# Ak"$ @@@@  A�I
 A !  APA (��BkAwqA}j"A@ A@IO
  A
j"Axq!A (ԙB"E
A!  A���O
 A& Avg" kvAq  AtkA>j!

@@@@@@A (ЙB"A  A
jA�q  A
I"Av"v" AqE
   AsAq j"At" Aȗ� j"  AЗ� j( "("F
  6
  6

 A (ؙBM
@  
 A (ԙB" E
  hAtA��� j( "(Axq k! !@@@ (" 
  (" E

  (Axq k"   I"!    !  !
 
 (!@@@ (
"  G
  AA (" j( "
A ! 

 ("  6
   6

 Aj Aj  !@ !	 " Aj  Aj  ("!  AA j( "
 
 	A 6 
 E
@@  (
AtA��� j"( F
 @ ( F
    6  


   6  


   6   E

   6@ ("E
    6   6
 ("E
   6   6

@@   tA t" A   krqh"	At"Aȗ� j" AЗ� j( " ("F
   6
  6

A  A~ 	wq6ЙB
   Ar6   j  k"6    j" Ar6A (ؙB"E
A (��B!@@A (ЙB"A Avt"	q
 A   	r6ЙB AxqAȗ� j"!

 Axq"Aȗ� j! AЗ� j( !
  6  6
  6
  6

A  A~ wq6ЙB
 Aj!   Ar6   j"   (Ar6

  Aj!A  6��BA  6ؙB

A A (ԙBA~ (
wq6ԙB
@@@ AI
   Ar6  j" Ar6  j 6 A (ؙB"E
A (��B! @@A (ЙB"	A Avt"q
 A  	 r6ЙB AxqAȗ� j"!

 Axq"Aȗ� j!	 AЗ� j( !
 	  6   6
   	6
   6

   j" Ar6   j"   (Ar6

A  6��BA  6ؙB
 Aj"E


A  k!@@@@ AtA��� j( "
 A !A ! 

A ! A A Avk AFt!A ! @@ "(Axq"	 I
  	 k"	 O
  ! 	!
 A ! !  !

 ("	   	  A
vAqj("G   	!  At! 
 
@   r
 A !A t" A   kr q" E
  hAtA��� j( ! 
  E

@  (Axq" k"   I!	  I!     O!@  ("
   (!
  	 !   ! !  
 
 E
 @A (ؙB"  I
     kO

 (!@@@ (
"  G
  AA (" j( "
A ! 

 ("  6
   6

 Aj Aj  !@ !	 " Aj  Aj  ("!  AA j( "
 
 	A 6 
@ E
 @@@  (
AtA��� j"( F
 @ ( F
    6  


   6  


   6   E

   6@ ("E
    6   6
 ("E
   6   6

A A (ԙBA~ (
wq6ԙB
@@ AI
   Ar6  j"  Ar6   j 6 @ A�I
    i

@@A (ЙB"A Avt"q
 A   r6ЙB A�qAȗ� j"!

 A�q"Aȗ� j! AЗ� j( !
   6   6
   6
   6

   j" Ar6   j"   (Ar6
 Aj"

@@@@@@@@A (ؙB"  O
 @A (ܙB"  K
 A ! AjA���  A (��B" jA/jA   kq� ("E
	 (
!A A (�B ("	j" 6�BA A (�B"     K6�B@@@A (�B"E
 A��� ! @   ( "  ("jF
  (" 
 

A (��B" E
   I

  O
   K
   (
"Aq
  Av F

A A (��B"     I6��B  	j!A��� ! @@@@@  ( " F
  (" 
 

  (
"Aq
  Av F

A��� ! @@  ( " K
     (j"I

  (! 
 
   6     ( 	j6 AjAxqAxj" Ar6 AjAxqAxj"  j" k! A (�BF
 A (��BF
@ ("AqAG
   Axq"`  j!  j"(!
  A~q6   Ar6   j 6 @ A�I
    i

@@A (ЙB"A Avt"q
 A   r6ЙB A�qAȗ� j"!

 A�q"Aȗ� j! AЗ� j( !
   6   6
   6
   6

A  AjAxq" Axj"6�BA    k 	AXj" jAj"6ܙB  Ar6   jA(6A A���6�B  A`jAxqAxj"    AjI"A6A )��B!
 AjA )��B7  Aj" 
7 A  6ėBA  	6��BA  6��BA   6��B A
j! @  A6   Aj"  I
 
  F
  (A~q6   k" Ar6   6 @  A�I
    i
@@A (ЙB"A  Avt"q
 A   r6ЙB  A�qAȗ� j" !

  A�q" Aȗ� j!  AЗ� j( ! 
  6   6
  6
   6

A    k"6ܙBA A (�B"  j"6�B  Ar6   Ar6  Aj!

A (��B!@@   k"AK
 A A 6��BA A 6ؙB   Ar6   j"   (Ar6

A  6ؙBA   j"6��B  Ar6   j 6   Ar6
 Aj!

    	j6A A (�B" AjAxq"Axj"6�BA    kA (ܙB 	j"jAj"6ܙB  Ar6   jA(6A A���6�B

A   6�BA A (ܙB j"6ܙB   Ar6

A   6��BA A (ؙB j"6ؙB   Ar6   j 6 

A  6��B

 Aj!

A  6ėBA  	6��BA  6��BA Aȗ� 6ԗBA AЗ� 6ܗBA Aȗ� 6ЗBA Aؗ� 6�BA AЗ� 6ؗBA A��� 6�BA Aؗ� 6��BA A�� 6��BA A��� 6�BA A�� 6��BA A�� 6�BA A��� 6��BA A�� 6��BA A��� 6��BA A��� 6��BA A (��B" A  6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6ĘBA A��� 6̘BA A��� 6��BA A��� 6ȘBA AȘ� 6ԘBA AИ� 6ܘBA AȘ� 6ИBA AИ� 6ؘBA Aؘ� 6�BA Aؘ� 6��BA A��� 6�BA A��� 6�BA A�� 6��BA A�� 6�BA A�� 6��BA A�� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6��BA A��� 6ęBA A��� 6��BA A��� 6̙BA A��� 6��BA  AjAxq" Axj"6�BA A��� 6șBA    k 	AXj" jAj"6ܙB  Ar6   jA(6A A���6�B
A !A (ܙB"  M
 A    k"6ܙBA A (�B"  j"6�B  Ar6   Ar6  Aj!
 Aj$  
�
}|{# A� k"$ A !A  ( " A AK"  K"	  Aj"
 
I"Ajl n"
 	 l n"
k" 
K"A AK"
AjA  	 
 
I"
Ajl n"
l n"k"  K"A AK"Aj"l"
A
l!@@@@
Al"A����K
  A����K
  + !! +!"@@ E
 �A! A�"E
 A 6
  6  6� ! A�"
A � 
A ! A 6
 B����� 7A!
A ! A 6  6  6
At!
At"
A����K
 A����K
A!A !A !A!@ E
 �A! A�"E

!
 A 6$  6   6
@ E
 � A�"E
 !
A ! A 60  6,  6(@
K
   K
  Aj! +(!# + !$ +!% +!& +!' + !( ((! (,! 	�! ! 	��")D      �?�"* *��" �! Aj!@
"Aj!
 � �!    I l! ) �� "�"+DZd;�O��?�!, + $�!- + '�!. * +�!/ + *�!0 +�! +D
ףp=
�?��!1 !@@@@@    I j"	 O
   	Atj* !
 ) �� "�"!�!
@ (
"	 ("
G
  Aj� (!
 (" 	Atj
8   	Aj"6
@ 
G
  Aj� (!
 (!
  Atj
8   	Aj"6
@ 
G
  Aj� (!
 � �!
  Atj 8   	Aj6
@ ($"	 (
"G
  A
j� (
!
 ( " 	Atj
8   	Aj"
6$@
 G
  A
j� ( !
 
Atj 8   	Aj6$C  �?C�7�5   ! *� +J  * !� +J��"
��  ! 0J  ! /J��"
���"  \"C�7�5 C�7�5^�"
�! @ ("	 ("
G
  Aj� (!
  �!
 (" 	Atj  8   	Aj"6@ 
G
  Aj� (!
 (!
�!2
�!
  Atj
8   	Aj"6@ 
G
  Aj� (!
  Atj
8   	Aj6@ 2D�������cE
 �
�G�>{�>        !4C�Q�>!

 2D   ����?c
 2D   ���!@c
@@ 2D   ���1@c
  2D   ���<@c
�
=
W?�Ga?        !4C��L?!

C  �?C    
C  ��C  A�"
C    ]"
C  �?^"
C�#��C��?��
C|.>�C\��>�� !4
C�G�=�C��>�!

C  �?C    
C  ���C  0A�"
C    ]"
C  �?^"
C��L>�C   ?�!
��
@
W>
�k>        ���
�?��
?        ��!4

 	 AȘ� � 
�
    H��>        C  �?C    
C��
?�C���?�"
C    ]"
C  �?^"
C �#<��  �
{.�            
C��L=�� ��!4
C�Ga��C\�B?�!

C  �?C    
Cff&��C��A�"
C    ]"
C  �?^"
C�
��C�
?�!
��
�G���L�        ���
{.?�(�>        ��!4
 ! (� .�!3@ ! %� -� #�"2 3 &�"3 3 3b"3 3 2 2 2b"2 3 2c"2D      �dE
  2D      $@cE
 
C��L?
�D      �?D         2D      ����D      !��D      �?�"2 2D        c"2 2D      �?d�C�Q8?�"
��!
 4�
�Q8?�
?         4��
�����!4
@C  �?C    C�k?
�C��u>�"
C    ]"
C  �?^"
C
�#<^E
 
C��Y?�"
C��>
���!
 4
��
���>\�?         4������!4
C��u= 4� 1 !D
ףp=
�?��� , !D��~j�t�?���D      �?��D
ףp=
�?��"
�"
C��u=]!
C��u= 4� 
�" C��u=]"C  �?^!C  �?C��u=
�"
C��u=]"
C  �?^!
@ (0"	 (("
G
  A(j� ((!
C  �?^!C  �?  !
 (," 	Atj
8   	Aj"60@ 
G
  A(j� ((!
 (,!
C  �?
 !
  Atj
8   	Aj"60@ 
G
  A(j� (,!
  Atj
8   	Aj60  Aj"G
 
 
G
 
 l"	Al! 	Al"	A����K
 A����K
A !A !A!@ E
 �A! A�"E
 	!
 A 6<  68  64A !A !@  j! Aj!A !	@  	j"Aj!
  	jAj! 	Aj"	 j!@  kAK
  A4j AAA� (8! (4! (<!
  Atj"
6  6  6
 
6  6  6   Aj"6<  	G
 
  j! 
G
 
   (
6   )7    )7
   (6   )
7   ($6    )(7$   (06,   (<68   )470 A� j$ 
  � 
  � 
A � 
  � 
�~# A� k"$  Aj  ("  ("A��� A	@@@@@@@@@@@@ (  
 - 
 - 
!@ ("E
  (@!@@  (D"I
   F

  j,  A@H
@  j"Aj,  "	AJ
 @@ A~j-  "
�"
A�L
 
Aq!

@@ A}j-  "
�"
A�L
 
Aq!

 A|j-  AqAt
A?qr!
 At
A?qr!
 At 	A?qr!
 Aq
@@ 	A�O
 A!

@ 	A�O
 A~!

A}A| 	A��I!
@  j"
 A !

@@  I
   G

  j,  A@H
  j"Aj,  AJ
 A~j,  A�J

 AqE
A !

 (L!
 (H! (D!
 (@!
 (4AF
 (0"
k"
O
 ($"
 
K! Aj!
Aj! As! (8! ((! )!@@@ 
 j"	1  �B�PE
 
! !

@@@@    I"Aj"
O
  E
  j!@@  j-    j-  G
 Aj"E

 
 
j j!
!

 

  O
    K! !

 
Aԧ� � 
@@  F
@  j-   	 j-  G
   Aj"F


 k!
 !

 
Aħ� � 
k"
I
 

 ("


 (0"
k"
O
 ($"
K! ((! )!@
Aj"
O
  Aj!
Aj!@@@ 
 j"1  �B�PE
  !

@
E
   j! Aj!
!@@  j-    j-  F
  	!

 	Aj!	 Aj"
 
O

!@@  j-    j-  G
  Aj"F

 
  k!
 
k"
I
 

@
 @@@ 
 j"	1  �B�PE
  !

 E
A !@@  j-   	 j-  G
  Aj"F

 
  k!
 
k"
I
 

@ 
 j1  ��Aq
  
Atk!@ 
O

 j! 
k!  1  ��AqE
 
Aԧ� � 
  (D"K
 Aj - 
 (@ b (AqE
 (
!
 A	j"!@@ E
 @  I
   F


  j,  A@H

@@@  G
  !

  j-  APjA�qA
I
 !
 E
@@  	K
   	G


  	j,  A�J

   	 A��� � 
 Aj!
 
A   A��� n 
A !@@@  	kAI
   	j")  B�ƽ�֮�� R
  	Aj"
!@@@@ E
 @  I
   F


  j,  A@H

@@@@  G
  !

  j-  APjA�qA
I
  I

 	 I
@ E
   j,  A@H

 ,  A�L
  j!@@@ 	 k"
 
 -  "
AUj


 -  !
 
A�qA+F"	j!@@@@
 	k"A	I
 A !

 
A !

@ 	�B
~"B ��
	 -  APj"
A	K
 �j"
I
	 Aj! Aj"E

 
A !	@ -  APj"
A	K
 Aj!
 	A
lj!	 Aj"
 
 
I
  K
@
 F
 
E
  
j,  A�L

 
j!@@@ 
k"
 
 -  "AUj


 -  !
  A�qA+F"j!@@@@
 k"A	I
 A !A !

 
A !

@ �B
~"B ��
 -  APj"
A	K

 �j"
I
 Aj! Aj"E

 
A !A !@ -  APj"
A	K
 Aj!
 A
lj! Aj"
 
A!  K
	@ 
  !
@  I
  !
 !  j,  A�L

 Aj!

    	A��� � 
  
 A��� � 
A�� A0A��� � 

A !

    A��� � 
A !
@@@@  ( " K
  ! 

@ 
 A!   A�

  A �" E

�AA�"E
  6   6 A 6   A  6  	A  6
 A� j$  
A � 
AA� 
    A��� � 
  A  A��� � 
�~# A�k"$  A-:    �"	B��������!
  	B?��j!@@@@@@ 	B4�B��"
B R
 
P
 A0j
B�"
B B����ރ��|B � A j
B B�������� B � Aj )("
 )0|"
T� )8|"
B:�
B��"
B B
B �A�}!@B B B ) )"
B���������|
T�|
B��������� Q 	B�B�������?�"
V
B�V"
B� �|B
~|"	B������V
 A�}!@ Aj! 	B
~"	B������S
 
  	B B���̙���B � )"
Bv~ 	|"	B R! 	�!

B��������!
�"A�wj"A��l!@@
B R
  A� jA� A��xjAu"AtkAt")��A"
B 
 AsA�
lAv j"Aj��"	B � A� j )��AB  	B � A� j )h"	 )p|"
 	T� )x|"
B:�
B��"	B B
B � A� j
A  k��"
B�"
}B B
B �
 	B�V"
Tr!
B� �|!
 )X )P"	B��������� | 	T�|�A�q" )H )@"	B~| 	T�|�A�q"  K!

 A�j
 - ��@"��"
B A� Au"AtkAt")��A"
B � A�j
B  )��AB � A�j )�"
 )�|"
T� )�|"
B:�
B��"
B B
B �
A k�� 	B�B�|"
B�V"
Vr!
B� �|!
A )� )�"	B���������| 	T�|�
B��������� Q!
 As!
B���/�"
B�����"	B��4~B(�B���~ 	|"	B�(~B�B������B��~ 	|"	B� ~B
�B��������B�~ 	|"	B8� 	B���B(�� 	B����B� 	B�����B��� 	B�B����� 	B�B����� 	B(�B��� 	B8����!
 
B������V"jAj!
B���/~}"	B R
A� 
B�B�y�kAv!B��������0!

 A0:  A�� ;   Aj!

 	B��4~B(�B���~ 	|"	B�(~B�B������B��~ 	|"	B� ~B
�B��������B�~ 	|"	B8� 	B���B(�� 	B����B� 	B�����B��� 	B�B����� 	B�B����� 	B(�B��� 	B8����"
B��������0|!	A� 
B�B�y�kAvAj!
  j" 	7  
B��������0|7   AA
B������Vj A0j:  A   j"Aj!@ AjAI
  - ! A.:   :    j AKj" AtA��� j) "	>   Aj 	B �<    	B0��j!

@@ A~j L
  Aj! AJ
 A k"j!@ E
    �
  
@ E
  A0 �
 
 A.:   j!

@ E
   Aj �
  
@ Aj" k"E
   jA0 �
 
  jAjA.:    j!

@ Aj"E
    �
  
  jA.:    j!
 A�j$  
�
~# A� k"$ @@@@@@@@@@@ ) "
B Q
  )"
B Q
 )"B Q
 
|" T

T
 AM
 B�������� Z
  /";@ 
}"
78 
 y"�" �"7H 
R
  ;@ 
78 
 �" �"
7H
R
@A�  �k"k�A� lA��jA�m"A� K
  A j At")��A"
B   �B � Aj
B  B � 
B  B �BA   /��Ajk"�"
�"B|! )B?�! ) B?�! )! /��A! A?q! )!@ )(" ) B?�"|"B|"
��"A�� I
  A��=I
@ A���/I
 AA	 A����I"!A���/A���� !
AA A���I"!A��=A��� !
@ A� I
 AA A�I"!A� A� !
A
A A	K"!
 A� A��� � 
A��� A
A��� � 
AȈ� A
A�� � 
A��� A
A��� � 
A�� A6A��� � 
A��� A7A܊� � 
A��� A-A��� � 
A��� A-A�� � 
A  A� j A8jA  A��� � 
A  A� j A8jA  A��� � 
AA A��I"!A�� A�� !
  �!
  |!
 �!  p!	  kAj!
  } |B|" �!
A !@@@@@@@@@@@  j"
  nA0j":    	"� �"
|"V
@  G
  Aj" O
B!

@ A
I
   A
n"p!	 !  Aj"F


A�� � 
@@  j"
B
~"
 ��A0j":   B
~!
B
~"
 �"
V
 !
 ! Aj" O

 
 
}" T!  
}~" |!
  }"Z
  T
  }!
B 
}!
B
~ }!@@
 |" T
   |
|Z
 A !

  Aj":    |"
 T!  Z
  }! !
 T

 
  }" � �"T! 
}"
B|!
 
B|"Z
  T
 
} 
|}!
  | }
 |"
 |}B|!
 | | } } |!B !
@@  |"
 T
 
| Z
 A !

 Aj":   
|" T!
 Z
  |!
 }!
!  T

 
  A��� � 
  A��� � 
 !
@
X
  
 @
 |"
T
 
}
}T

  A 6 

@@
BT
 
 B||X

  A 6 

  
;   Aj6

!
@  X
  
 @  |"
 T
   }
 }T

  A 6 

@@ B~ V
    BX~|X

  A 6 

  
;   Aj6
   6 
 A� j$ 
�

~@@@  
  A 6<   68   64   60  A :   A�;
   6  B 7 
  A6<   68   64   60   6  B7    -  : 

A!A!A !A!A !	@@@ 	 j"
 O
 @  j-  A�q" 
j-  "
I
 @ 
F
 A!A ! !	 Aj!

A  Aj"  F"
! A 
 j!

  jAj" 	k!A !

 A��� � 
  j" I
 
A!A!A !A!
A !
@@@@
 j"
 O
   j-  A�q" 
j-  "
K
@ 
F
 A!
A ! !
 Aj!

A  Aj" 
F"
! A 
 j!

 A��� � 
  jAj"
k!
A !
  j" I
 
@@@@@ 
K""
I
 @@@@@@ 
 "
j" I
   K
    j
�E
 Aq! AjAO
B !A !

   A��� n 
 A|q!
B !A !@B  j"Aj1  �B Aj1  �B Aj1  �B 1  � ����!
 Aj"G
 
 E

  j!@B 1  � �! Aj! Aj"
 
 
k"
 KAj!A!
!
A!

 Aj!
A!	A !A!
A !
@@
" j" O
  k Asj"
 O

 
jk" O
@@@ 
j-  A�q"
  j-  "I
 
 F
 Aj!
A !A!	 !

 Aj"
k!	A !

A  Aj"
 	F"!
A   j!
 	 G
 
A!	A !A!
A !@@
" j" O
  k Asj"
 O

  jk" O
@@@ 
j-  A�q"
  j-  "K
 
 F
 Aj!
A !A!	 !

 Aj"
 k!	A !

A  Aj"
 	F"!
A   j!
 	 G
 
 
 
 Kk!
@@ 
 B !A !

 Aq!@@ AO
 B !A !

 A|q!	B !A !
@B 
j"Aj1  �B Aj1  �B Aj1  �B 1  � ����!
Aj"
G
 
 E

 
j!@B 1  � �! Aj! Aj"
 
A ! !
   6<   68   64   60   6(   6$   6   A 6
   6  
6  
6   7  A6 
A 
 A��� n 
 A��� � 
  A��� � 
  A��� � 
 A��� � 
�
# A k"$ @@@@  ("  ("I
 @@  kAK
    6 A6 A
j   Aj� !

   Aj"6@  (  j"- At/�@ -  At/�@r�At - At.�@r - At.�@r"A H
  A ;
  ;

 A
6 A
j   Aj�
@ /
AG
  (! 

 /!@@@@@@@@@@@ E
  A�xqA��qA��F

 A�� jA��qA��O
 !

 A6   Aj�! 
  ( !@@@  O
   j-  !

 A6 A
j   Aj�@ - 
AG
  (! 

 - 
!
 A�qA� G
   Aj"6@@  O
   j-  !

 A6 A
j   Aj� - 
 - 
!
 A�qA� G
   Aj"6  I
@@  kAK
    6 A6 A
j   Aj� !

   Aj"6@  j"- At/�@ -  At/�@r�At - At.�@r - At.�@r"A H
  A ;
  ;

 A
6 A
j   Aj�
@ /
E
  (! 
 /"A�� jA��qA��K
 
@ (  ("	kAK
   	AAA� (!
  	Aj6 ( 	j"	A�:   	Aj A?qA�r:   	 AvA/qA�r:  ! A�� jA��qA��O
 
 A��qA�I
@ (  ("kAK
   AAA� (!
 ( j!  A��qA�O
 AvA@r!A!

 A�� jA��qA
t A�� jA��qr"A��j!@ (  (" kAK
    AAA� (! 
   Aj6 (  j Av� A
vA?q� AvA?q� A?q��
����            �P�Z   A ! 
 A6   Aj�! 

@ 
 @ (  ("kAK
   AAA� (!
  Aj6 ( j"A�:   Aj A?qA�r:    AvA/qA�r:   A  H! 

   Aj6 A6   Aj�! 

@ 
 @ (  (" kAK
    AAA� (! 
   Aj6 (  j" A�:    Aj A?qA�r:     AvA/qA�r: A ! 

   Aj6 A6   Aj�! 

   AvA?qA�r:  A��qA
vA`r!A!
   :     j6   jAj A?qA�r:  A ! 

@ ("  ( G
  �
 (  j :     Aj6A ! 

   A��� n 
   A��� n 
 (! 
 A j$   
�
}C  �?!	@@@  �"A����F
  �"A����q"E
 @@@  �"
�"A����K
  A����K
  A N
A! A����K
 A����I
A ! A� Avk"v" t G
A Aqk!

   �
A !
@@@@@ A����F
  A����G
@@ A����J A����HkA�q 
C     � AJ
 C     AJ
 AL
  
@@ A����F
  A����G
    �
 AJ

@@@@@@ E
  A����qA����G

C  �?
�
 A H!	 A N
  jA����G
 	 	�"   �
C  �?!
 A N
 
 	� 	 AF
    �"   �
C  ��!
@ A����K
 
C  �K��  A���I""A���q"A����r! AuA�~A� j!A !@ A�� I
 @ A���O
 A!

 A����r! Aj!
 At"*ĒBC  �? *��B"  �"
��"
  �"
 AvA����q AtjA����j�"
 	�"
�A�`q�"	��  
�
� 	���"  	 	�"
C  @@�  
 	��
�"   �          CB�S>�CU2l>��C��>��C���>��C�m�>��C��?���"
��A�`q�" �
  C  @��
����"
 	  �"	��A�`q�"  	��CO8v?�  C�#�����"	 *̒B"
 	  C @v?�"
�� �"	��A�`q�"  	�
�
��!

@ A����I
 @ A����K
 
C  ���" Cp��6�    �C   ?    C  ���C���>����C;�����"	 	  C ��?�"
��A�`q�" 
��!

@ A J
 
C`B�
�C`B�
�
C��Iq�C��Iq�
@ A H
 
C`B�
�C`B�
�
C��Iq�C��Iq�
C  �?  �
  �
@@@   A�`q�"
�"
 
�  �  	��"�" �"A����J
  A����F
  �A����q"A��ؘK
 A��ؘ|G
   
�_E

C`B�
�C`B�
�
C��Iq�C��Iq�
 C<�83�  
�^
  �A����q!
A !@ A����M
 A A��� AvAjv j"A���qA���rA Av"kv"k  A H! 
A���| Aju q��"
��!
@@ At A��~q�" C r1?�"	  C���5�   
��Cr1?��"
�"         �"    CL�13�C�ݵ��CU��8��Ca
6���C��*>���"� C   ���
   	��"   ����C  �?�" �j"A���H
  �! 

   �! 
  �!
 	
C��Iq�C��Iq�
C`B�
�C`B�
�
�~|# A0k"$ @@@ �"B ��"A����q"A�Խ�I
 @ A���I
 @@@ A���I
  A����K
  B��������B��������� ��"��"9    �D      pA�"�"�"9   �D      pA�"9 B 7( B 7  B 7 AA A D        a AjA AvA�wjA
! BW
   6   + 9   +9 

@ Av"  D���m0_�?�D      8C�D      8à"D  @T�!����" D1cba��=�"�"�B4��A�qkAH
 @   D  `a��=�"�"	 Dsp.��;�  	� ��"�"�B4��A�qkA2N
  	!

 	 D   .��;�"�" D�I %��{9� 	 � ��"�!
   9    �6    � �9

  A 6    �"9   9 

  A  k6   + �9   +�9 

@ A��׀I
 @ A���G
 @  D���m0_�?�D      8C�D      8à"D  @T�!����" D1cba��=�"�"�B��������� �B��������?V
 @  D  `a��=�"�"	 Dsp.��;�  	� ��"�"�B��������� �B��������<X
  	!

 	 D   .��;�"�" D�I %��{9� 	 � ��"�!
   9    �6    � �9

@ B S
   A6   D  @T�!��"D1cba��"9     �D1cba��9

  A|6   D  @T�!@�"D1cba��=�"9     �D1cba��=�9

 A��ˀF
@ B S
   A6   D  0|���"Dʔ���齠"9     �Dʔ���齠9

  A}6   D  0|�@�"Dʔ����=�"9     �Dʔ����=�9

@ A��?qA��$F
 @ A����I
 @ BW
   A6   D  @T�!	��"D1cba�འ"9     �D1cba�འ9

  A~6   D  @T�!	@�"D1cba��=�"9     �D1cba��=�9

@ BU
   A6   D  @T�!�?�"D1cba��=�"9     �D1cba��=�9

  A6   D  @T�!���"D1cba�н�"9     �D1cba�н�9

@ Av"  D���m0_�?�D      8C�D      8à"D  @T�!����" D1cba��=�"�"�B4��A�qkAH
 @   D  `a��=�"�"	 Dsp.��;�  	� ��"�"�B4��A�qkA2N
  	!

 	 D   .��;�"�" D�I %��{9� 	 � ��"�!
   9    �6    � �9

@  D���m0_�?�D      8C�D      8à"D  @T�!����" D1cba��=�"�"�B��������� �B��������?V
 @  D  `a��=�"�"	 Dsp.��;�  	� ��"�"�B��������� �B��������<X
  	!

 	 D   .��;�"�" D�I %��{9� 	 � ��"�!
   9    �6    � �9
 A0j$ 
�
{@@@@@@  K
  E
  j!@@@@ AK
  Aj!

@ Apj"�   �
"
�#�d"E
   gAsj!

  Aq"k! A� I
 A� I
  kA� j!@@  j"A�j�  
�#"
 A�j�  
�#"�P A�j�  
�#"�P A�j�  
�#"�P�d
 A@j"A�I

 
 �d"
 �d"
@
�d"
   �dgk jA�j!

  gAsj jA�j!

@ -  A
F
  M! Aj! 

 
  gAsj jA�j!

  gAsj jA�j!

A   A��� n 
 A@j!
@@@@ AN
  !

 Apj!@  j�   
�#�d"
 AJ! Apj"! 
 
A ! A J
A !

  gAsj jApj!

A ! �   
�#�d"E
  gkAj!
  k"	Aj!@ 	 O
 @   j"I
 A !

@ 	AK
 A !@ 	AI
  �\  �
"�#�����
            "�N!
@ A
q"AF
 
 Aj�\   �#���� �N��!
 AF
 
 Aj�\   �#���� �N��!
�

  ��"
�
   ��� !  F
  j!
@  -  A
Fj! Aj" G
 

A !@@@ ApqAj" Aj"  K k"
AO
  !

 
A|q"
j!�
                !
!@
 �\  �
�#�����
            �N��!
 Aj! A|j"
 
�

  ��"
�
   ��� !
F

@  -  A
Fj! Aj" I
 
@ 	A?I
   A@j"K
 @ �  �
"
�#�di j Aj�  
�#�dij A j�  
�#�dij A0j�  
�#�dij! A� j" M
 
@  Apj"K
 @ �   �
�#�di j! Aj" M
 
A !@  O
 A !@@  kAj"	AO
  !

  	A|q"
j!�
                !
!@
 �\  �
�#�����
            �N��!
 Aj! A|j"
 
�

  ��"
�
   ��� !
F

@  -  A
Fj! Aj" G
 
  j!

A   A��� n 
A !A !
    k6   Aj6 
�	~# A0k"$   6  6   6@@@@@@@@  K"
   K"
  K
 E
  O
   j,  A�J
@   Aj"j,  A�J
  A~j" A}j   j,  A�J!
  Aj"  K!   !@@@  F
    j,  A�L


  A��� � 
 Aj" I
 
 !

 A
�B �"	 Aj��7   	 ��7A��  Aj � 
 A
�B �"	 Aj��7   	 Aj��7A���  Aj � 
 A
�B �"	 Aj��7   	 ��7A���  Aj � 
  6
  6@  K
   K
 @  F
 @ E
    j,  A�L

  F
    j,  A�L

  F
@@   j",  "AL
  A�q!

 - A?q! Aq! @ A_K
   At r!

 At - A?qr!@ ApO
    A
tr!

 At - A?qr  AtA��� qr!
  6 A� �B � A
j��7( A� �B � Aj��7  A
�B � ��7A���  Aj � 
      � 
 E
  O
   j,  A�J
@   Aj"j,  A�J
  A~j" A}j   j,  A�J!
  Aj"  K!   !@@@@  F
    j,  A�L


  A��� � 
 Aj" I
 
 !
  6
  6  K
  K
@  F
 @ E
    j,  A�L

  F
    j,  A�L

  F
 @@   j",  "AL
  A�q!

 - A?q! Aq! @ A_K
   At r!

 At - A?qr!@ ApO
    A
tr!

 At - A?qr  AtA��� qr!
  6 A� �B � A
j��7( A� �B � Aj��7  A
�B � Aj��7A��  Aj � 
 � 
      � 
 A
�B �"	 Aj��7   	 Aj��7A���  Aj � 
�
	~|# A0k"$  �!  �!@@@  �B�B�������oV
  �B�B�������oX

  �" D      � D      �a D      �bs    b  as! 

    b"    b"  d" �!@    c"�"B�������V
  P
@ B�������V
 @ PE
 D        ! 

 �"   � �"   ����"	B�"
 B�"| 
}~ B�" ~|"
B?�"
B|"
|!
 	�
}B�B�!
B�B|�! 	 }!
B� 	B�}B�!
|�As!
!	@
 |!
 As! 
|! 	" }!	 B|! 	 �B U
 
@
�B  
B S|"	P
 @B  	}
R
  �B� |�! 

|B�B?� |!
 �! 

  y"	B5|�B�������� 	B4�}B�������� |!
@@@@  }B��������V
 @B��������? B��������� �}"
 |"�" �" 
|"�" �"�"�" D      �? ��   ��   ���   ���     ����"   �"  ���B��������� � �"	B��������� �}"
B��������|B_V
 
B��������|B��������T

  �"	B4��!@@@@ 	B��������"
BV
 @@ 	�  
 A�xj!B�������!

 A�xj!B�������!

B�������|"	B�������Q
 A�xj!
 	B|!

 A�xj!B�������!
 B4�� B4��"k"Aj! B��������B��������! B�B��������B������� �" ~! A}J
 A j B  B � Aj ) " )("
A  At"kA� q�  
 A� q�  )| )  )�B R��!

 D      @>  �! 

  ��" ~ |!
 Aj"A?q�!
@ BB 	B�������V 	|"
�" ~"}B U
 
@  Q
 @ B  	B�������Tk�� |" ~"R
  	B~�!

  }B?� 	|!
  j 	B�������V"jAj�B4� 	 ��|!
D      �
}"	� 	B��������� V! 
 A0j$   
�	~@@@@@@ AI
  Aq"E
  (�"A(K
@ 
   A 6�

 At"A|j"AvAj"Aq! At(�B v�!B !	  !@@ A
I
  A����q!B !	  !@  5  ~ 	|"	>  Aj" 5  ~ 	B �|"	>  Aj" 5  ~ 	B �|"	>  A
j" 5  ~ 	B �|"	>  	B �!	 Aj! A|j"
 
 E

 At!@  5  ~ 	|"	>  Aj! 	B �!	 A|j"
 
@ 	P
  A(F
   j 	�6  Aj!
   6�

  (�"A(K
@ 
   A 6�  
 At5�B! At"A|j"AvAj"Aq!B !	  !@@ A
I
  A����q!B !	  !@  5  ~ 	|"	>  Aj" 5  ~ 	B �|"	>  Aj" 5  ~ 	B �|"	>  A
j" 5  ~ 	B �|"	>  	B �!	 Aj! A|j"
 
 E

 At!@  5  ~ 	|"	>  Aj! 	B �!	 A|j"
 
@ 	P
  A(F
   j 	�6  Aj!
   6�  
A  A(A��� n 
A(A(A��� � 
A  A(A��� n 
A(A(A��� � 
@@@ AqE
   (�"A(K
@@ 
 A !

 At"A|j"AvAj"Aq!B !  !@@ A
I
  A����q!B !  !@  5 B��~ |">  Aj" 5 B��~ B �|">  Aj" 5 B��~ B �|">  A
j" 5 B��~ B �|">  B �! Aj! A|j"
 
 E

 At!@  5 B��~ |">  Aj! B �! A|j"
 
 P
  A(F
   j �6  Aj!
   6�
@ AqE
   A��� A0
@ A qE
   A��� A0
@ A� qE
   A��� A0
@ A�qE
   A��� A
0
@ A�qE
   A܎� A0
   B  
A  A(A��� n 
A(A(A��� � 
�		~# Ak"$   �"!	@ B4��A�q"
   D      �C��"	B4��A�q"AAjA� !
 �"
!
@
B4��A�q"
  D      �C��"
B4��A�q"AAjA� !
 �"
!
@
B4��A�q"
  D      �C��"
B4��A�q"AAjA� !
@@@ A�J
  A�H

   � �! 

 A�wj!@@@ A�J
 
B�B��������B��������!B !
 
B�B��������B��������B  	B�B��������B��������B � )! ) !
@   jA�oj"k"A J
 @  G
  !	 !

@A  k"A?M
 B!

B !
  ��  ��B R��!

@@ A� I
  A�wj! A@j"


  ��!	 A�  k��!

@ A� M
 B!
B !

B !	 A� k�"
�
 �"��"
�B R��!
  �! !

    � A�F! 

B !	 !
@@@@@@
B S
 �"BU"s
  B S  
}
 	T�}"
BU"!
 	}"B  } !
BB 
 	R
} "
PE
 PE
   � �! 

 B?��!
 |
|" 	T�|!
y"
B|"	� B
}��  	�B R��! 
�kA� j! E


 y"
�Aj!@
P
   k!  ��! 


 B� B��!  k! 

A ! !

B  }!
A!
�! @@@@ A�wN
  A�wF
B B B� B��P B�x��"}  �D      `�!  A�pM
 A�j!

@ A�J
  A�xJ
 A�j!  D      `�! 

 A�xj!  D      ��! 

 A�j!  D      `�! 

@@@D      ��D      �C "  a
  B��PE


D         �! 

B  B� B��B��������� �"}  �"   � �! 
  D      `�! A�!
   A�j�B4���! 
 Aj$   
�	~
}# A�k"$  *�!# *�!$ *�!% AjA A��
  �!&C  ��!'@ # $ % �"(�"% �")����� "	A  	A J"
 # $ ) %����� "	A  	A J"	A
 	A
H"
I
  # $ % &����� "	A  	A J"	 # $ & %����� "
A 
A J"
A
A
H"
I
 
A
A
H! 	A
 	A
H! �!* �!+ (C33�>�!, ((! (,! (@! (D! (4! (8! (
! ( ! (! (! (! (! (�!
 (�!
C  ��!'@
"
A
l!
Aj!
!@@@ "  j"
O
 
 A
lj"("	E
 ("
 	Atj!
@@@@@@
/ "A�O
  Aj AvA�?qj"	) "!B ��""�B R
 	 ! "�7 
@@@@@@  M
   M
  M
  M
  M
 &  At"	j* �"% %� )  	j* �"- -��!#  	j* !$@  j-  
  D      �6dE
 C      	j* ". *�"/ / /\"/C     /C    ^ +_

 # $ (�"$ $�]E
 #C�7�5]
 ) - #�"#� $ #�"$��!) & % #� $��!&

  A��� � 
  AК� � 
  A��� � 
  A�� � 
  A��� � 
 # , $�"$ $�"$]E
   M
  	j* "%C  �?C    C  �? # $��"# #C    ]"# #C  �?^�C     . %�"# # #\"#C     #C    ^��"# '^E
  #!'
Aj"
F


 & $�!&
Aj"
F

 
  A��� � 
 
A��� � 
  Aj!   I
 
 I
 
 �"#�!$@ D      ��fE
    '�D      �� '�AtA���xI9   # $ ) ) $]"% % #^�9   # $ & & $]"$ $ #^�9  A�j$ 
  $8�  #8� A�B �"! A�j��7�  ! A�j��7�A���  A�jA��� � 
�	# A�k"$   A
j!@@@@@@@  ("  ("O
 @@@@@@@@@@@@ (  j-  "A�j!



 
 A^j

   Aj"6  O
  (
!   Aj"	6@  j-  A� G
   	F
   Aj"
6  	j-  A� G
 
    KF
   Aj6 
j-  A� F

 A	6p Aj � A� j ( (
�!

   Aj"6  O
  (
!   Aj"	6@  j-  A� G
   	F
   Aj"
6  	j-  A� G
 
    KF
   Aj6 
j-  A� F

 A	6p A(j � A� j (( (,�!

   Aj"6  O
  (
!   Aj"	6@  j-  A� G
   	F
   Aj"
6  	j-  A� G
 
    K"F
   Aj"6 
j-  A� G
   F
   Aj6  j-  A� F

 A	6p A8j � A� j (8 (<�!

 A
: p A� j  �  �!
 A
: p A� j  �  �!
 A: p A� j  �  �!
 A�;p A� j  �  �!
 A ;p A� j  �  �!
   Aj6 A� j  A P )@BQ
 A� j  �  �!

  A 6   Aj6 A� j   I (h! (dAF
  (l6x  6t A: p A� j  �  �!

 APjA�qA
I

 A
6p Aj � A� j ( (
�  �!

 A� j  AP@ )PBR
  (X!

 A� j  �  �!

 A6p Aj � A� j ( (�!

 A6p A j � A� j (  ($�!

 A6p A0j � A� j (0 (4�!

 (H!
 A�j$  
�~# A�k"$ B !	@@@@@@@@ y yB� | B R�" y yB� | B R�"M
  A?K
 A� K
  kA I
 A�j  A�  k"� 5�B|!
B !
B !

  T"  T  QE
B !

   �"
 ~}!B !	B !

   B�����"�"	 ~}B � B �"
� �"B �
  ~}B � B������" �"�!
   ~}! B � 	�!	B !

 A0j  A�  k"� A j   �B !	  B  )0 ) �"
B � Aj B 
B � ) !
@ ) )"
 )|"
T�|B R
  
T" 
T 
QE

  |  |" T�|
} 
T�}!
B|!
 
}!

@@@ A�j  A�  k"� )�!
@  O
  A� j   � A� j  
 )P�"
B �@  )@"
T"  )H"
T 
Q
  
} �}! 
}!
|"
T�|!

  |  |" T�|
} 
T�}! 
}!
|B|"
T�|!

 A�j
�"
B   k"� A� j  
B � A� j )p )x � )� 	| )�"
|"
 	T�|!	@   )h}  )`"
T�}"y 
}"yB� | B R�"M
  A?K


  T"  T  QE

!

   �" ~}!
 |"
T�|!	B !

  } �}!  }!
B|"
P�|!

 
} �}! 
}!B !

  } �}!  }!B!
   7  
7    7   	7 A�j$ 
�
}  A� j!
  A�j!
  A�j!
  �!  �! AK!A !@
 A
l" j"A 6
  j"A 6@
  j" ("E
  A� l!  (!A ! @ !@@   j"A� j-  "E
  Aj* 
_E
 	  AF!
 C    _
  * " �" � Aj* " �" ��"  Aj* �" �^
 @ E
  *
  * � * Aj* "��  *��� A
j* �"]
 *
  *� * ��  *��� ]
 *,  * � *$ ��  *(��� ]
 *<  *0� *4 ��  *8��� ]
 *L  *@� *D ��  *H��� ]
 *\  *P� *T ��  *X��� ]

@@@@  
 Aj!@ (  ("kAK
   AAA� (!
  Aj6 ( Atj" �  �
   � �
  �  �
   � 0�
0

 Aj!  _E
@ (  ("kAK
   AAA� (!
  Aj6 ( Atj" �  �
   � �
  �  �
   � 0�
0

 Aj!@  _E
 @ (  ("kAK
   AAA� (!
  Aj6 ( Atj" �  �
   � �
  �  �
   � 0�
0

@ (  ("kAK
   AAA� (!
  Aj6 ( Atj" �  �
   � �
  �  �
   � 0�
0

@ (  ("kAK
   AAA� (!
  Aj6 ( Atj" �  �
   � �
  �  �
   � 0�
0
   A� j" G
 
 Aj"AG
 
�
|# Ak"$   �!@@  �"A����q"A۟��I
 @ Aҧ�I
 @ A�㈇I
 @@@@@ A����K
  B 7@@ Aڟ��K
   D���m0_�?�D      8C�D      8à"D   P�!���� Dcba�Q���! �!

   AvA�~j"Atk��9  A AjA A 
!@ A H
  +!

A  k! +�!
 Aq
    �! 

  �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V������! 

   �"�"  �� D�F;����>�Dt���� *���   D��n��?�Dw��TUUſ�����! 

  �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V�����! 

  �" ��"  �� D�F;����>�Dt���� *���  D��n��?�Dw��TUUſ�� ���! 

@ A�ۿ�I
 D-DT�!�D-DT�!@ AJ �"  �"�"  �� D�F;����>�Dt���� *���   D��n��?�Dw��TUUſ�����! 

@ A H
  D�!3|���" �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V������! 

 D�!3|�@�" �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V�����! 

@ A�ۀI
 D-DT�!	�D-DT�!	@ AJ �" �" ��"  �� D�F;����>�Dt���� *���  D��n��?�Dw��TUUſ�� ���! 

@ A H
  D-DT�!���" �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V�����! 

 D-DT�!�?�" �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V������! 

@ A����I
   �" �"  �� D�F;����>�Dt���� *���  D��n��?�Dw��TUUſ�� ���! 

   C  ��  C  �{� A���I8 *
 Aj$   
�
|# Ak"$   �!@@@@  �"A����q"A۟��I
 @ Aҧ�I
 @ A�㈇I
 @@@@@ A����K
  B 7@@ Aڟ��K
   D���m0_�?�D      8C�D      8à"D   P�!���� Dcba�Q���! �!

   AvA�~j"Atk��9  A AjA A 
!@ A H
  +!

A  k! +�!
 Aq
    �! 
   �"�"  �� D�F;����>�Dt���� *���   D��n��?�Dw��TUUſ�����! 

  �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V�����! 

  �" ��"  �� D�F;����>�Dt���� *���  D��n��?�Dw��TUUſ�� ���! 

  �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V������! 

 A�ۿ�K
@ AL
  D�!3|���"  �"�"  �� D�F;����>�Dt���� *���   D��n��?�Dw��TUUſ�����! 

D�!3|�� �"  �"�"  �� D�F;����>�Dt���� *���   D��n��?�Dw��TUUſ�����! 

 A�ۀK
@ AL
 D-DT�!�? �"  �"�"  �� D�F;����>�Dt���� *���   D��n��?�Dw��TUUſ�����! 

 D-DT�!�?�"  �"�"  �� D�F;����>�Dt���� *���   D��n��?�Dw��TUUſ�����! 

@ A����I
   �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V�����! 

   C  �{�8 *C  �?! 

D-DT�!�D-DT�!@ AJ �" �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V�����! 

D-DT�!	�D-DT�!	@ AJ �" �"D�^
���߿�D      �?�  �"DB:�SU�?��  � DiP��B��>�D'
��V������! 
 Aj$   
�	}|   J!%@@  + �"& &�  +�"& &�� +D      @�"& &�e
   +�"& &�  + �"& &�� +(D      @�"& &�eE

 +8D333333뿠"& % % %b"% % & & &b"& % &d!%
@ D        e
  %�!
@@  *�"
  *�"
  *�C   ?�" �" ����� "A  A J"
   ����� "A  A J"A
 A
H"I
 
  �"!����� "A  A J"
 ! ����� "A  A J"A
 A
H"I
  A
 A
H!	 A
 A
H!
 �!  ((!
  (,!
  (!
  (
!  ( !  (!  (!  (!  (4!  (8!  (@!  (D!  (�!  (�!
!"@ "A
l! Aj! !@@@ " j" O
   A
lj"(" E
 ("  Atj!@@@@@@@@  / " M
 @@   j-  
    M
C       At"j* "
�"
\"
C    
C    ^ ^E

 Aj" G

   M
   M
   M
 !  j* �"
�
 j* �"
��"#  j* "
�"
]E

  M

 j* "$C  �?C    C  �? #
��"
C    ]"
C  �?^�C    
 $�"
\"
C    
C    ^��"
 "^E

!"

   A��� � 
   A��� � 
   AЛ� � 
   A��� � 
   A�� � 
  
A��� � 
 Aj" F

 
  A��� � 
 Aj! 
I
 
  	O

 
!"
 "�!%
 %
�@@@@@@@@@  A|j"( "Axq"AA Aq" jI
  A'j!@ E
   K

@ A	I
 @  W"
 A 
@    I"E
     �
  
 ( "Axq"AA Aq" jI
 E
  K


A ! APA (��B"	kAwqA}j"A@ A@IO
A A
jAxq A
I!  Axj!@@@@@ E
   j!  O
 A (�BF
 A (��BF
 ("Aq
 Axq"	 j" I
  	`  k"AI
   ( AqrAr6   j" Ar6  j" (Ar6  R
 A�I
  M
 E
  k 	AtK
  
   ( AqrAr6   j" (Ar6

A (ؙB j" I
@@  k"AK
   Aq rAr6   j" (Ar6A !A !

   AqrAr6   j" Ar6  j" 6   (A~q6
A  6��BA  6ؙB

  k"AM
   AqrAr6   j" Ar6  (Ar6  R

A (ܙB j" K


A��� A.A��� � 
A��� A.A��� � 
A��� A.A��� � 
A��� A.A��� � 
   AqrAr6   j"  k"Ar6A  6ܙBA  6�B
 E
   
 
"E
@A|Ax ( "Aq Axqj"   I"
  !

    �
   !
  1
 
�@@   AjA|q"  k"I
   k"Av"E
  Aq!A !A !@   F
 A !A !@   k"	A|K
 A !A !@    j",  A�Jj Aj,  A�Jj Aj,  A�Jj Aj,  A�Jj! Aj"
 
   j!@  ,  A�Jj! Aj! 	Aj"
 
   j!	@ E
  	 A����qj",  A�J! AF
   , A�Jj! AF
   , A�Jj!
  j!@ 	! E
 A� A�I"Aq!@@ At"A�q"
 A !

  j! A ! !@ A
j( "	AsAv 	AvrA���q Aj( "	AsAv 	AvrA���q Aj( "	AsAv 	AvrA���q ( "	AsAv 	AvrA���q jjjj! Aj"  G
 
  k!  j!	 AvA���q A���qjA��lAv j! E
 
  A�qAtj"( "AsAv AvrA���q!@ AF
  ("	AsAv 	AvrA���q j! AF
  ("AsAv AvrA���q j!
 AvA��
q A���qjA��lAv j!

@ 
 A 
 Aq!A !	A !@ AI
  A|q!A !A !	@    	j",  A�Jj Aj,  A�Jj Aj,  A�Jj Aj,  A�Jj!  	Aj"	G
 
 E

   	j!@  ,  A�Jj! Aj! Aj"
 
 
�
~|{# A k"$ �@ A�  A� K"A� A�I"At" l"A�"E
    6   6 @ E
  A� �
 
   6 +�"�!@ D        fE
  A�j!  �D      �?�"�! � �" �
   � �"�


�
      @      @��" ��!  � �"�
 
!  �

!A !A !	@    	�D      �?� ��"  c"  d"� ��" ��! 	Aj!	D        !A !@@@@@@@    D      �?� ��"  c"  d"  >"D      пcE
   � ��" ���� �K"�
 �
 ��AqE
 A�!
A�!
A!

@ D      �cE
 A.!
A� !
A:!

@ D�������?cE
 A� !
A� !
A�!

@ D      
@cE
 A:!
A� !
A8!

@ D     �0@cE
 A2!
A� !
A,!

A� A� D      <@c" !
A� A�  !
A� A�  !
@  D      �?��D       @�� �"D       @�  D        cD333333�?cE
 
Anj!
Anj!
A
AKAnj!
  j"  O
  j"
:    Aj O

Aj
:    Aj O

Aj
:  @  Aj O
  D      �?�!
AjA�:    Aj"F


  Aj A��� � 
   Aȟ� � 
  Aj A؟� � 
  Aj A�� � 
  j!  j! 	 G
 
 A j$ 
  9   9 A�B �" Aj��7   ��7A���  AjA��� � 
A � 
�~# A�k"$  �"
B��������"
B��������
B�B��������
B4��A�q""
B�!A!@@@@@
P"AA A
B��������� �"
P
B��������� Q 
A!

A!

 A�wj! �As!B!

B�������
B�
B�������Q"!
BB ! �As!A�wA�w  j!
 A��q!  ;�  7� B7� 
7�  : �@@@ A�qAK
 AtA �"A H l"A�� I
A��� A%A��� � 
@@@ A~j"A�qE
 A!A��� A��� 
B S"A��� A  !A
B?�� ! A�qAG
 A;� A��q
A! A6� A��� 6� A�j!

 A6� A��� 6� A;�A! A�j!A !A!

 A6� A��� 6� A;� A�j!

  6� A ;�A! A6� A��� 6� A�j!

A��� A
B S"!A��� A���  !
B?��!	 A�j A�j Aj AvAj"
A  kA��~ �AJ"* �!@@ (�E
   (�6�  )�7�

 A�j A�j Aj
 
   !A 	 !@ .�" L
  Aj (� (�   A�jAa (
! (!

A! A;�@ A��q
 A! A6� A��� 6� A�j!

  6� A ;� A6� A��� 6� A�j!
  6�  6�  6�  6�   A�j?! A�j$  
�
~# A0k"$   6( (
!  A(j6,@@@@@@@  j" I
 @  (" AjAvAl AI"AvM
   Aj"  K"AI
@ A����K
  AtAn! A���8K
AA  Ajgkt!

 A j � ($! ( !

  A,jA+A!

 Aj � (
! (!

A AqAj AI!
 Aj" At"j"	 I
  	A����K
 � 	A�"
 Aj A 	� (
! (!

 Aj � (! (!

 j!@ E
  A� �
 
 Aj" AvAl A	I!
@@ 
  ( !

 ( "
) B�B����������! ((!
A ! !
!@@ B R
 @ Aj! Aj") B����������"B���������Q
 
 B����������!
@  
) 
Aj) 
 z�Av jAtkApj"U�"q"	j)  B����������"B R
 A!@ 	 j!	 Aj!  	 q"	j)  B����������"P
 
 B|!@  z�Av 	j q"	j,  A H
  ) B����������z�Av!
  �!  	j Av":    	Axj qjAj :    	AtkApj �   �
 
Aj"
 
  6  6  
 k6A! E
   AtAjApq"jA	j"E
 
 k A�
   6   6  A0j$ 
�
~# A0k"$   6( (
!  A(j6,@@@@@@@  j" I
 @  (" AjAvAl AI"AvM
   Aj"  K"AI
@ A����K
  AtAn! A���8K
AA  Ajgkt!

 A j � ($! ( !

  A,jA+A!

 Aj � (
! (!

A AqAj AI!
 Aj" At"j"	 I
  	A����K
 � 	A�"
 Aj A 	� (
! (!

 Aj � (! (!

 j!@ E
  A� �
 
 Aj" AvAl A	I!
@@ 
  ( !

 ( "
) B�B����������! ((!
A ! !
!@@ B R
 @ Aj! Aj") B����������"B���������Q
 
 B����������!
@  
) 
Aj) 
 z�Av jAtkApj"T�"q"	j)  B����������"B R
 A!@ 	 j!	 Aj!  	 q"	j)  B����������"P
 
 B|!@  z�Av 	j q"	j,  A H
  ) B����������z�Av!
  �!  	j Av":    	Axj qjAj :    	AtkApj �   �
 
Aj"
 
  6  6  
 k6A! E
   AtAjApq"jA	j"E
 
 k A�
   6   6  A0j$ 
�
}
|{ Dffffff@�! �!D        !A !A !@  �D-DT�!@� Ap"�D�������?��"�!    Aq�D�������?��" ���"   ��"J!
 A� p!	   �Cff�>�C���?�"
�D      �?�D333333�?�"� J!
   � J!
    �J!    �J! @
Dffffff�dE
 
D������@cE
  �"
�!
�
                
�   !�
   D      �?  ���   ��
��"��"!�! �� !�!�� �
33��33��33��33�����
33�>33�>33�>33�>��"!��C��'7 ! !��"!�C  �?� !� ��"
\"
C��'7
C��'7^"
���"!C  �?�  !
�" !� "�
 !�"
��"C��'7 C  �?
�"
��" �
�"
�  ����"  \"C��'7 C��'7^"�"�  �"� ��
 �� 
 �"
�� ���
 ��!!
�
 ���!
 �!
 �!
�!
�!
�!
C   ?�
�
� �  �D�������?�"
b"
   b"
 c�
C
�#���"�!
C  @@�! 	�C  �B�! �!
 �!
@  ("	  ( G
   �
  ( 	A� lj"A: X A����6T 
8P  8L 
8H A 6D  8@  !�
0  8, 
8( A 6$  8   8
 
8  8 A����6  8
 
8  8 
8    	Aj6
 D      �?�! A%j!  Aj"G
 
�~# A�k"$  �"A���q"A���r AtA���q AvA�q""�"
B�!
A!	@@@@@ EAAA  A����q" A����F 
A!

A!

 A�~j!
�As!	B!

B���
B� A���F"
!
BB
!
�As!	A�~A�~
 j!
 A��q! 
;� 
7� B7� 
7�  	: �@@@ 	A�qAK
 AtA
�"	A H 	l"	A�� I
A��� A%A��� � 
@@@ 	A~jA�q"E
 A!	A��� A���  A H"
A��� A
 !
A Av ! AG
 A;� A��q
A!	 A6� A��� 6� A�j!

 A6� A��� 6� A;�A!
 A�j!A !A!

 A6� A��� 6� A;� A�j!

  6� A ;�A!	 A6� A��� 6� A�j!

A��� A A H"
!A��� A��� 
!
 Av! A�j A�j Aj 	AvAj"A  kA��~ �AJ"	* 	�!	@@ (�E
   (�6�  )�7�

 A�j A�j Aj  	
  !
A  !@ .�" 	L
  Aj (� (�   A�jAa (
!	 (!

A!	 A;�@ A��q
 A!	 A6� A��� 6� A�j!

  6� A ;� A6� A��� 6� A�j!
  	6�  6�  6� 
6�   A�j?! A�j$  
�
~# Ak"$ @@@@@@@@ ) "B Q
  B�������� Z
 E
A� / y"�k"k�A� lA��jA�m"A� K
  At")��AB   �B � ) B?� )|"A@  /��Ajk"�"��! /��A!@B �"B|" �"PE
  A
K
 AtA��� j(  K

 A?q!	@ A�� I
  A��=I
@ A���/I
 AA	 A����I"!
A���/A���� !

AA A���I"!
A��=A��� !

@ A� I
 AA A�I"!
A� A� !

A
A A	K"
!

A��� A
A��� � 
A��� A$A؇� � 
A��� A!A�� � 
 A� A��� � 
AA A��I"!
A�� A�� !
 	�!@@
 kAj�"
 �"L
  A��q!
 k� 
 k I"
Aj!  p!	A !

    A 
  B
� � � ]

@@@@@ 	!  j  nA0j:    F

 F
@ A
I
   A
n"p!	 !  Aj"F


A��� � 
 Aj!
AjA?q�!B!@@  �P
   A 6 

  O
  j B
~" ��A0j:   B
~!  �!
 Aj"G
 
    
    ]

  A��� � 
    
  � � | � � ]

  A��� � 
  A 6 
 Aj$ 
�	~{  ( !@@  ("Aj"
 @ E
  Aj  �
  
A!A !

A !@@@ Av AqA Gj"	AO
  	!

 	Aq! 	A����q"
At! !
!
@  �  "
�MA���
�N
�
�P���
  Aj!
A~j"
 
F

  j!@  ) "
B�B�B���������
B������߿� �|7  Aj! Aj"
 
@@ AI
   j )  7  

 E
  Aj  �
  
A !@@  ( " j-  A�G
   AsAtj!@@     
 !
  ("
�"	q"
!@  ( "
j)  B����������"
B R
 A!
!@ 
j!
Aj!
   q"j)  B����������"
P
 
@ 
z�Av j q"j,  A H
  ) B����������z�Av!
@ 
k 
ks qAI
   j"
-  !
 	Av"	:    (  Axj qjAj 	:    AtkApj!
A�F
 (  !
  (  6   
6   ( !
  ( 6  
6  ( !
  ( 6  
6  ( 
!
  ( 
6 
 
6 

  j 	Av"
:    (   AxjqjAj
:  

  (!
  (  jA�:    ( 
 AxjqjAjA�:    �   �
  
  F! Aj! E
 
  ("AjAvAl!
     AI  (
k6
�# Ak"$ A!@ ( "A" ("(" 
 @@@@ 
 A !A !

A  k!	A !A !
 !
  !
@@
j!
A !@@
 j"-  "A�jA�qA�I
 A"F
 A� F

 Aj"G
 
j!

 Aj!
@@ ,  "AL
  A�q!

-  A?q!
 Aq! Aj!
@ A_K
  At
r!

At
-  A?qr!
 Aj!
@ ApO
 
 A
tr!

At
-  A?qr AtA��� qr! Aj!
  A AG@ - 
" - 
"k"A�qAF
 @@ 
 j"
K
 
 K
 @  F
 @ E
    j,  A�L

 	jE
   
j j,  A�L

    j
 k j (
"

 E


    
A��� � 
@@ A�I
   (   


   j 

 

@@ A�O
 A!

@ A�O
 A!

AA A��I!
 
j j!
@@ A�O
 A!

@ A�O
 A!

AA A��I!
 
j" j!
k"
 
  j!
  K
  K
  F
 @ E
    j,  A�L

  F
    j,  A@H

    j  k (

 
 A"  !

     A��� � 
A!
 Aj$  
�~# A�k"$  �"
B��������"
B��������
B�B��������
B4��A�q""B�!A!@@@@@
P"AA A
B��������� �"
P
B��������� Q 
A!

A!

 A�wj! �As!B!

B�������  B� B�������Q"!BB ! �As!A�wA�w  j!
  ;�  7� B7x  7p  : �@@@@@@@@@ A�qAK
  A� j A� j AjA (`E
  (h6�  )`7�

 A~j"A�qE
A!A��� A��� 
B S"A��� A  !A
B?�� ! A�qAF
 A6  A��� 6
 A;

 A�j A� j AjA
 (�"E
 (�"-  A0M
A��� A
B S"!	A��� A���  !
B?��!
 .�! A6   6
 A;@ Aj"
  A$j!A!

 A<j! 
68 A;0 A��� 6( A;$ A6,  Aj64A!

 A6  A��� 6
 A;A!A !A!

 A6  A; A��� A���  6

A��� A!A��� � 
A��� AA��� � 
  	 !A
 ! A;
 A;  AA AH"	6 A��� A���  A��� A���   	6  Aj" Au"s k;
  6l  6d  6`  Aj6h   A� j?! A�j$  
�~# A�k"$  �"A���q"A���r AtA���q AvA�q""�"
B�!
A!	@@@@@ EAAA  A����q" A����F 
A!

A!

 A�~j!
�As!	B!

B���
B� A���F"!
BB !
�As!	A�~A�~  j!
 
;�  7� B7x 
7p  	: �@@@@@@@@@ 	A�qAK
  A� j A� j AjA (`E
  (h6�  )`7�

 	A~jA�q"E
A!	A��� A���  A H"A��� A  !A Av !
 AF
 A6  A��� 6
 A;

 A�j A� j AjA
 (�"E
 (�"	-  A0M
A��� A A H"
!A��� A��� 
!
 Av!
 .�! A6   	6
 A;@ Aj"
  A$j!A!

 A<j!  68 A;0 A��� 6( A;$ A6,  	Aj64A!

 A6  A��� 6
 A;A!A !
A!

 A6  A; A��� A���  6

A��� A!A��� � 
A��� AA��� � 
  !A
 !
 A;
 A;  AA AH"6 A��� A���  A��� A���   6  Aj" Au"s k;
  	6l 
6d  6`  Aj6h   A� j?! A�j$  
�
~|# A� k"$ @@@@@@@@@ (" ("O
  A
j"( " j-  "	A.F
 	A� F
 	A� F

 E
B!

  Aj"	6@@ 	 O
   	j!
 Aj!
 	 k! As j!
A !@@
 j-  "
APj"A�q"	A
I
 @ 
  A
64 Aj �  A4j ( (
�6$ A6

A  k!
A rA� G
 A j    S

@ B���̙���X
  B���̙���R
 	AK

 
 j6 B
~ �B��|!
 Aj"G
 
 

 A64  �  A4j (  (�6$ A6

 A j   A  ke

 A j   A S ( E
   ($6  B7 

B !@B  }"B Y
 B! !

 ��B����������!

 �!@@@@  Au"s k"A�I
 @ D        a
 AJ
 D�������! A�j" Au"s k"A�O
 
 At+Ȩ@! AJ
  �!

 A64 Aj �  A4j ( (�6$ A6

  �"�D      �b
  A64 Aj �  A4j ( (
�6$ A6

   � 9( A 6
 ( E
    ($6  B7 

 )(!B !
   7   7 
 A� j$ 
�
~# A�k"$  A A��
 @@@@  (�" I
  A)O
  Atj!@@@ E
  Aj! At!A !A !@  Atj!	@ !
 	!
  F

Aj!
Aj! ( !
 Aj"
!
E
 
�!B ! !
!  !	@ A(O

 
5 | 	5  ~|">  B �!
Aj!
 Aj! 	Aj!
A|j"
 
 !
@ P
 
 j"
A(O
 
Atj �6  !
 
j"
 
K!
!
 
A !A !
@  F

Aj!
 ( !	 Aj"! 	E
  
Aj"  K! !
 
A(A��� � 
 A(A��� � 
 A)O
 Aj! At!   Atj!
A !
  !	A !@@ 
Atj!@
!
 !
F

Aj!
Aj!
 	( ! 	Aj"!	 E
 
 �!B ! !
!	 !@ 	A(O

 
5 | 5  ~|">  B �!
Aj!
 	Aj!	 Aj! A|j"
 
 !
@@ P
 
 j"
A(O
 
Atj �6  !
 
j"
 
K! !

A(A��� � 
 	A(A��� � 
A  A(A��� n 
A  A(A��� n 
   A��
     6� A�j$   
�  Axj"  A|j( "Axq" j!@@ Aq
  AqE
 ( "  j! @  k"A (��BG
  (AqAG
A   6ؙB  (A~q6   Ar6   6 
  `
@@@@@@@@ ("Aq
  A (�BF
 A (��BF
  Axq"`    j" Ar6   j  6  A (��BG
A   6ؙB
  A~q6   Ar6   j  6 
  A�I
   iA !A A (��BAj" 6��B  E


A  6�BA A (ܙB  j" 6ܙB   Ar6@ A (��BG
 A A 6ؙBA A 6��B
  A (�B"M
APA (��B"kAwqAF
A (�B" E
A !A (ܙB"A)I
 E
A��� !@@ ( "  K
     (jI

 (!
 
@@A (ЙB"A  Avt"q
 A   r6ЙB  A�qAȗ� j" !

  A�q" Aȗ� j!  AЗ� j( ! 
  6   6
  6
   6
@A (��B" E
 A !@ Aj!  (" 
 
A  A (��B"    KA  6��B
A  6��BA A (ؙB  j" 6ؙB   Ar6   j  6 
A��� � 
@A (��B"E
 A !@ Aj! ("
 
A  A (��B"  KA 6��B  M
 A A6�B
�~@@ 
  Aj!  (!A-!

A+A  ("A���q"! Av j!
@@ A���q
 A !

@@ AI
   #!

@ 
 A !

 Aq!	A !
A !@ AI
  A
q!
A !
A !@  
j"
,  A�Jj
Aj,  A�Jj
Aj,  A�Jj
Aj,  A�Jj!
Aj"
G
 
 	E

 
j!
@ 
,  A�Jj!
Aj!
 	Aj"
 
  j!
@@@@@@@@@@   /
"
O
  A���q

 k!
A ! A
vAq
  ( "  ("
   �E
A
!

A��qAv!
 A��� q!	  (!
  ( !
 A��q"
E

(! A !A!@
 	   
 Aj"A��q
O

 
    )"�A����yqA����r6A!  ( "	  ("
   �

 A��qF

(!
A !
 kA��q!

A!
   �

  
(

 
@
A��q A��qG
 A 
(!
A !
 kA��q! @
 "
 Aj"A��q  I
 

@@ 	A0
 
 Aj"A��q
O

 
A
 	  
(

 
   7A 
   
(

 !
 
�~{@@@@@@  ("  ("F
   O
  ( " j-  "A"F
  A� F
 @ 
    Aj"6  k!  M
  j!@ AK
  ! !@ -  "A"F
 A� F
 Aj! Aj"
 

@ �   "	�
\\\\\\\\\\\\\\\\"
�#"
 	�
"""""""""""""""""
�#"	�P�dE
  
�d 	�drhj!

  j! A Aqk"j! A I
  j A`jJ
 A`j!@@ �  "
�#"
�#"
�P Aj�  "
�#"�P
�#"	�P�d
 A j" K

 
@
�d
�dr"
   �d 	�drhjAj!

  hj!

 A I
 @  Aj"k"A����q"E
 A  k! !@  j)  "B� B�Ĉ��Ĉ�"�B�����߿�~| B�������_|� Bܸ��ŋ��� �B�����߿�~|��B����������"PE
 Aj! Aj"
 
   Axq j6  �

   z�Av j6
  A��� � 
@  Apj"K
 @@ �   "
�#"
�#"	�P�d
 Aj" K

 
  	�d
�drhj!

  O
 Apj"�   "
�#"
�#"
�P�dE
 
�d
�drhj!
  k!
    j6
�}|# A k"
$   A�j"
  J!@@   +�"�" �   +�"�" ��  +�D      @�" �"e
    +��" �   +��" ��  +�D      @�" �eE

  +�D333333뿠"   b"    b"  d!
  A�j!
Aj         +�
+!
+"
+"J!@@  �" �  �" �� e
    +��" �   +��" ��  +�D      @�" �eE

  +�D333333뿠"   b"    b"  d!
   �"D      �?   b"D      �? D      �?d"�" � �" �" � 
!!    �  � 
!!   Dffffff�?   b"Dffffff�? Dffffff�?d"�" �   �"� 
!!    �  � 
!!  �  ��!  �  ��!@ 	AM
   9  9      b"    b"  d9 C)\�>C)\�� �"
C)\��]"
C)\�>^�9  C=
�>C=
׾ �"
�
C=
�>^"
C=
�>^�9
A j$ 
�~# A�k"$  �"	B��������"
B�������� 	B�B�������� 	B4��A�q""
B�!
A!@@@@@
P"AA A 	B��������� �"
P
B��������� Q 
A!

A!

 A�wj!
�As!B!

B�������
B�
B�������Q"!
BB !
�As!A�wA�w  j!
  ;x 
7p B7h 
7`  : z@@@@@@@ A�qAK
  A��q! A j A� j AjAA��� A 	B S"!A��� A���  ! 	B?��! ( E
  ((6X  ) 7P

 A~j"A�qE
A!A��� A���  	B S"A��� A  !A 	B?�� ! A�qAG
 A;  A��q
A! A6( A��� 6$ A j!

 A� j A� j AjA
   !A  !  (P (T /X  A jAa (! ( !

 A6( A��� 6$ A; A! A j!A !A!

 A6( A��� 6$ A;  A j!

 A60 A ;,A! A6( A��� 6$ A j!
  6\  6X  6T  6P   A� j?! A�j$  
�~# Ak"
$ @@@@
 @
 A!
A !
A !

� 	A
l"
A�"
E
A !
A 6
6
 	Al"6A (Р@!A )Ƞ@! 	!@@ 
kAK
 
Aj
AAA�
(!
(!
(
!
Atj" 6  7 
Aj"
6
 Aj"
 

@@ 	Al"
 K
 @ 	E
 � 	A
l"A�"
E
@ 
 
!

  �
  
!

A!
A !A !
A !A!

A 
 A��� n 
A � 
 	At!@@
  	E
� 	At"A�"
A � 
@@  K
  	E
� 	At"A�"E
 E
   �
  

A   A�� n 
A � 
A!A !
@@@ 	Al" K
 A!
A! 	E
� 	A
l"A�"
A � 
A   AԠ� n 
 E
    �
  
  Ap"	k!@  	F
 �@ At"	A�"
 A 	� 
 	E
 
  	�
  
   6,  
6(   6$   6    6
   6  
6  
6   6
   6   6   6 
Aj$ 
A
� 
�~# A�k"$  �"A���q"A���r AtA���q AvA�q""�"
B�!
A!	@@@@@ EAAA  A����q" A����F 
A!

A!

 A�~j!
�As!	B!

B���
B� A���F"!
BB !
�As!	A�~A�~  j!
 
;x 
7p B7h 
7`  	: z@@@@@@@ 	A�qAK
  A��q!	 A j A� j AjAA��� A A H"!
A��� A���  ! Av! ( E
  ((6X  ) 7P

 	A~jA�q"
E
A!	A��� A���  A H"A��� A  !A Av !
AG
 A;  A��q
A!	 A6( A��� 6$ A j!

 A� j A� j AjA
 
 !A  !  (P (T /X 	 A jAa (!	 ( !

 A6( A��� 6$ A; A! A j!
A !A!

 A6( A��� 6$ A;  A j!

 A60 A ;,A!	 A6( A��� 6$ A j!
  	6\ 
6X  6T  6P   A� j?! A�j$  
�~# A�k"$ @ B��������� Z
    B�Z
 @@  B|"�P
   y�"A~j"�"�"B�������� X
 B��������� Z
   B�"	Z
 A�jB B��������� 	}" 	B � A�j )�" )�"
 	B � A�j 
B�  B�B �  )�} )�" B R�}!B   }!  )�! )�!
@  j"A?I
 @  jA�j"A?nAjAq"E
 @ A� j B    � AAj!
B� )x|! )p!
 Aj"
 
 A�I
 @ A� j B    � A� j )h"
B�|"
 T�   � A� j )X" )`B�|"
 T�   � A0j )H" )PB�|"
 T�   � )@B� )8|! )0!
 A�~j"A>K
 
 A j
  � Aj     A?s��B �  ) )(B��������� �| )" ) B~�| T�|B|B  	B � )"B    V} �!

B ! A� O
     ���!
 A�j$  
 
�~    (8 j68@@  (<"
 A !

 A k"  I"!A!@@ AO
 B !A !

 5  !
@ Ar O
   j3   At�� �! Ar!
@  O
   j1   At�� �!
    )0  At���"70@ 
     )  ) �"	|"
  )"
B
�
  ) |"
�"
|"
B��7  
B �7  
 	B��"	B�
B �|"	�7   	 �7 

    j6<
  k"Aq!@  Axq"O
   )!	  )!  )!
  ) !
@  j)  "
�"
 	|"
 |"
 B
��"|"
 B��!
B��"	B�
B �|"
�!
B �!
�!
 Aj" I
 
   7  
7   	7  
7 
A!@@ AO
 B !A !

  j5  !
@ Ar O
   j j3   At�� �! Ar!
@  O
    jj1   At�� �!
   70   6<
�@@  ("A����qE
 @@@@@ A����qE
   /"
A !

@ AI
   #!

@ 
 A !

 Aq!A !A !@ AI
  A
q!A !A !@   j",  A�Jj Aj,  A�Jj Aj,  A�Jj Aj,  A�Jj!  Aj"G
 
 E

  j!@  ,  A�Jj! Aj! Aj"
 

  j!A ! ! !@ " F
@@ ,  "AL
  Aj!

@ A`O
  Aj!

 AA AoKj!
  k j! Aj"
 
A !
  k!
   /
"O
   k!	A !@@@ A
vAq 
 	!

 	A��qAv!
 A��� q!  (!
  ( !@ A��q"E
 
(!A !A! @    
 Aj"A��q I
 
@   
(

 E
 A
@ 	A��q A��qG
 A 
(!A ! 	 kA��q!@    " 
 Aj"A��q O

 
  (     ((

 ! 
  
�|# Ak"$ A!  ("Aj"6@  ("	O
 A!@@ (
 j-  AUj 
A !
  Aj"6
@@@  	O
   Aj"6@ (
"
 j-  APjA�q"A
I
  A
6  Aj�!  A6    6

  	O
@
 j-  APjA�q"
A
O
  Aj"6@@ A˙�� L
  A̙�� G

AK

 A
l
j! 	 G


     P �

 A6  Aj�!  A6    6

@@ 
   k"AuA����xs   H A Hs!

  j"AuA����xs  A H  Hs!
 �!
@@@@@@  Au"s k"A�I
 @
D        a
 AJ

D�������!
 A�j" Au"s k"A�O
 
 At+Ȩ@!
 AJ

�!

 A6    Aj�6

�"
�D      �b
 A6    Aj�6
A!

  
� 9A !
   6 
 Aj$ 
�|# A k"$ @@@@@@@  �B ��A����q"A�ä�I
  A����K
 Aj   +! +" �!  (Aq
@  �
 D      �?! A����I

D      �?    �"D      �?�"�"D      �? � �    D����>�DwQ�l�V���DLUUUUU�?��  �" �  D�8�������Dı����!>��D�R��O~������  D       �����!

    �!

    �"DIUUUUU�?�   D      �?�       ��  D|��Z:��=�D�+���Z���    D}��W�
�>�D�a��*���D���?����� ���!

D      �?  D      �?�"�"D      �? � �        D����>�DwQ�l�V���DLUUUUU�?��    �" �    D�8�������Dı����!>��D�R��O~������  ����!

    �"DIUUUUU�?�   D      �?�       ��  D|��Z:��=�D�+���Z���    D}��W�
�>�D�a��*���D���?����� ����!

D      �?  D      �?�"�"D      �? � �        D����>�DwQ�l�V���DLUUUUU�?��    �" �    D�8�������Dı����!>��D�R��O~������  �����!
 A j$  
�|# A k"$ @@  �B ��A����q"A�ä�I
 @@@@@ A����K
  Aj   +! +" �"   �! (Aq
    �! 

D      �?  D      �?�"�"D      �? � �        D����>�DwQ�l�V���DLUUUUU�?��  �    D�8�������Dı����!>��D�R��O~������  �����! 

    �"DIUUUUU�?�   D      �?�    �  D|��Z:��=�D�+���Z���    D}��W�
�>�D�a��*���D���?����� ���! 

D      �?  D      �?�"�"D      �? � �        D����>�DwQ�l�V���DLUUUUU�?��  �    D�8�������Dı����!>��D�R��O~������  ����! 

    �"DIUUUUU�?�   D      �?�    �  D|��Z:��=�D�+���Z���    D}��W�
�>�D�a��*���D���?����� ����! 

@ A����I
         �"�    �� D|��Z:��=�D�+���Z���  D}��W�
�>�D�a��*���D���?���DIUUUUUſ���! 

@ A��� I
    D      pG�9 +

   D      p8�9 +
 A j$   
�|  D�~j�t��?� D�� �rh�?���!  D�I
+��?��! D�I
+��?��!  D�I
+�v?� D9��v��z����D      "@�  �D      &@� D      @���!   �!@  D     @j�� D     @e���"D      ^@cE
   D      ^��D      �?�" �D      A@��!
@  D     �k@� D      d@��"D     @`@cE
   D     @`��D      �?�" �D      C@��!
@  D     �a@� D      4���"D     �[@cE
   D     �[��D      �?�" �D       ���!
D      �?D         D      @��D     �K@�" D        c" D      �?d �D�������?�!@   + �  +��" +"D      2@�cE
  D      �?D          �D      2@�" D        c" D      �?d" �D      @  ���"�D      �? �D���������!
@   +�  + ��" +("D      6@�cE
  D      �?D          �D      6@�" D        c" D      �?d" �D      @  ���"�D      �? �D���������!
@ D      w@dE
   D      w��D     �a@�" �D      O@�   �"D      *@��D�Q�
���?� D      
@��D�Q�
���?�D
ףp=
�?����!
 
�~# Ak"$ @@  /
"
   (   ( D!

  (
"6
  ("6  ("6  ( "6 @@  )"
�"A���qE
   (     ((

 
   A����yqA����r"6 B7  A��q!A !A   k"  K!
@ E
 @@@@@@ /   
 Aj( !

 Aj/ "
A!

 Aj( !

 A��j A��jq A��7j A�jqsAvAj!
A  j"  I! A
j! Aj"
 
@@  A��qI
   (   ( D!

  k!A !	@@@ A
vAq  
 !

 A��qAv!
 A��� q!  (!  ( !@ 	A��q"E
  (!A !@    
 Aj"A��q I
 
   D
A ! A��q 	A��qF
  (!A !  	kA��q!@    "
 Aj"A��q I
 
  
7

A!
 Aj$  
�~# A k"$ @@@@@  �"B��������� �B��������� Q
 B  �"}B��������� �P
  B��������� �"	 B��������� �"
T
@ 	B  	B�������x|"  	V"
B��������� �}"
B 
B�������x|" 
V"
B��������� �"
}"B�T
 
Q
 	 �!
@
B4�"
�"
B4�"
�"k"AK
 @
Q
  Aq!@  kA|K
  A
q!@ 	B   	 T}B�"	B   	 T}B�"	B   	 T}B�"	B   	 T}B�!	 A|j"
 
 E

A  k!@ 	B   	 T}B�!	 Aj"
 
 	B   	 T}!

 A� O
 Aj 	B  �  )"
X
  )
 B � ) !

   �"   �! 

 
 	  8!
 B����������!	@ P
   A4 y�A?sk"  I"k�B4� 	|  ��|�! 

 	�! 
 A j$   
�~# A0k"$ @@@@@@@ (" ("O
  (
!@@  j-  "Awj%    
  Aj"6  G
 
 A6  A
j� Aj (  (�!A!

A!  Aj6 Aj A P )"BQ
 )!@@@@ �  
 A:   7  Aj A/jA��� �!

 B����T
 A:   7  Aj A/jA��� �!

 B����T
  A:   7  Aj A/jA��� �!

 �!A !

@ APjA�qA
I
 A!  A/jA��� 
 �!

A! Aj AP@ )"BR
  (!

 )!@@@ �  
 A:   7  Aj A/jA��� �!

 B����T
 A:   7  Aj A/jA��� �!

 B����T
 A:   7  Aj A/jA��� �!
A!  �!

 �!A !

 (!
   6   6  A0j$ 
�	@@@ A�
O
  Av!@@@  (�"E
  Aj! At  jA|j!  jAt  jA|j! A)I!@ E
  j"A(O
  ( 6  A|j! A|j! Aj"AG
 
 Aq!@ E
  At"E
   A  �
 
  (�" j!@ 
    6�  
 Aj"A'K
 !   Atj( A  k"v"E
@ A'K
    Atj 6  Aj!

 A(A��� � 
 A(A��� � 
 A(A��� � 
A��� A
A��� � 
 A(A��� � 
@ Aj"	 O
 @@ AqE
  !

   Aj"Atj"   AtjAxj(  v (  tr6 
 AF
  At  jAtj!@ Aj" Aj"( "
 v (  tr6   (  v
 tr6  Axj! 	 A~j"I
 
   Atj" (  t6    6�  
�@  (�"E
   (� AtA�
@  ( "E
   ( AtA�
@  (
"E
   ( AtA�
@  ("E
   (
 AtA�
@  ($"E
   (( AtA�
@  (0"E
   (4 AtA�
@  (<"E
   (@ A�
@  (H"E
   (L A� lA�
@  (T"E
   (X A� lA�
@  (`"E
   (d A� lA�
@  (l"E
   (p A� lA�
@  (x"E
   (| A� lA�
@  (�"E
   (� A� lA�
  (�!@  (�"E
  !@@ ( "E
  Aj(  AtA�
 A
j! Aj"
 
@  (�"E
   A
lA�
  (�!@  (�"E
  !@ � A� j! Aj"
 
@  (�"E
   A� lA�
@  (�"E
   (� A�lA�
  A�j�  A�j�  A�j�  A�j�
�# Ak"$ @@ ("E
    (   (

 E
 A!

@ (
"E
  (" A
lj!@@@@@ /   
@@ ("A� I
  A
j( !@@  A��� A�  
 E
 A!
 A@j"A� K
 

 E

  A���   A
j( 
 E
A!

   ( ( A
j( 
 E
A!

 /! A : 
 A 6@@ 
 A!

 A��j A��jq A��7j A�jqsAvAj!
 Aj Aj"j"  A
n"	A
lkA0r:  @ E
  Aj 	A
pA0r:   AF
  A~j A� nA
pA0r:   AF
  A}j A�nA
pA0r:   AF
  A|j A�� nA0r:   AF
  A{jA0:   AF
  AzjA0:   AF
  AyjA0:  
   Aj  A
j( 
 E
 A!

 A
j" G
 
A !
 Aj$  
�
|# Ak"$   ("Aj"6@@@  ("O
   k!	 (
Aj!
  kAj!
A !
@@@
 j-  "
APj"A�q"A
I
 @
  A
6  Aj�!  A6    6

 
j!
A rA� G
      ;

@@ B���̙���X
  B���̙���R
 AK

  Aj6 Aj! B
~ �B��|!
Aj"
F


      
je

  F
  	 j!

 A6  Aj�!  A6    6

 �!@@@@  Au"
s
k"
A�I
 @ D        a
 AJ
 D�������! A�j" Au"
s
k"
A�O
 
At+Ȩ@! AJ
  �!

 A6    Aj�6  A6 

  �"�D      �b
  A6    Aj�6  A6 

    � 9  A 6 
 Aj$ 
�# Ak"$ @@@ Aq
  -  "
A !

    Av (

 !

 (
!A !@ Aj!@@@@@ �AJ
  A�q"	A�F
 	A�G
  6   6  B����7  Atj"(   ( E
A!

@    A�q" 
 
   j!

A!

@   Aj" / " 
 
   j!

A!

 Aj! !

A����!
@ AqE
  Aj! ( !
A !	@@ Aq
 A !
 !

 Aj! /  !
@@ Aq
  !

 Aj! /  !
@@ Aq
  !

 Aj! /  !
@ AqE
  
A��qAtj/!
@ A qE
   	A��qAtj/!
  	; 
;
 
6  6   6 @  Atj"(   ( E
 A!

 Aj!
 -  "
 
A !
 Aj$  
�# Ak"$ @@@@@@@@@@@@@@@@@ ( 
 A� F

 A`jA� I
 A��� qA��F
 A I
 A�jA!I
 A��|jA�2I
 A��DjA��I
 A F
 A��@jA��I
 A�I
	 �
 A�I
 dE

  B 7  Aܸ; 
  B 7  A��; 
  B 7  A��; 
  B 7  A��; 
  B 7  A�� ; 

 E
  B 7  A�� ; 

 


 A�I

 x
 y

 �

 A :  A ;  Av- ��A: 	  AvAq- ��A: 
  AvAq- ��A: 
  A
vAq- ��A: 
  AvAq- ��A: 
 Aj ArgAv"j"A� :   AjA� :   Aj A~j"jA� :     )7  A� :   Aq- ��A:    /;A
!

   6 A�!A�!

  B 7  A�� ; 
A!A !
   : 
   : 
 Aj$ 
�# A k"$ @@@  ("  (O
    Aj6   (  j-  : 

 A6 A
j   Aj� - 
AG
  (!

@@@@@@@@@@@ - 
A^jT                                                                           	 
 A
6   Aj�!
    !
@ ("  ( G
  �
 (  jA":     Aj6

@ ("  ( G
  �
 (  jA� :     Aj6

@ ("  ( G
  �
 (  jA/:     Aj6

@ ("  ( G
  �
 (  jA:     Aj6

@ ("  ( G
  �
 (  jA
:     Aj6

@ ("  ( G
  �
 (  jA
:     Aj6

@ ("  ( G
  �
 (  jA
:     Aj6

@ ("  ( G
  �
 (  jA	:     Aj6
A !
 A j$  
�# Ak"$ @@@@@@@ (! A3 (" ("F
  O
@ ( " j-  "A� F
 @ A"F
   Aj6 A6    Aj�

@ ("E
   I
@@@  k" (  kM
    AA� (!

  F

 E
  ( j  j �
  
  A6   Aj6   j"6   6   (6

  I
  A 6     k6    j6  Aj6

  I
@@@  k" (  ("kM
    AA� (!

  F

 E
  ( j  j �
  
  Aj6   j6 A H"E
 
  A6    6

 A6    Aj�

  A��� � 
   A��� n 
   A��� n 
 Aj$ 
   A��� n 
�
~|# A k"$ @@@@@@  ( "�D-C
��6��"D        fE
  D           +"�  +"�" D        c"  d"��"Aj"   I" D          � �" D        c"  d"��" Aj"	l"
j"
  (,"O
 Aj"
 
 I 	l"	 j" O
  ((" 
Atj* �!   Atj* �!@  ��"  ��"�D      �?e
  	 j" O
D      �? �    Atj* �"��D      �? �  �� ��!

 j" I
  A��� � 
 B 7   9 A�B �"
 Aj��7 
 ��7A���  AjA��� � 
 Aؘ� � 
  A�� � 
  A��� � 
     Atj* �"��   �� ��!
 A j$  
�# A k"$   A3@@@@@  ("  ("F
 @  O
@  ( " j-  "A� F
 @ A"F
  A6   Aj�! 

   Aj6A ! 

   Aj"6@@  O
    Aj"6  j-  !

 A6 A
j   Aj� - 
 - 
! !
@@@ A�qA^jT                                                                            
 A
6   Aj�! 

  I
@@  kAK
    6 A6 A
j   Aj�

   Aj6@  j"- At/�@ -  At/�@r - At/�@r - At/�@r�A H
  A ;

 A
6 A
j   Aj�
 /
AG
  (! 

  A3  ("  ("G
 
 A6   Aj�! 

  A��� � 
 (! 

   A��� n 
 A j$   
�# Ak"$ @@@@@@@@@@@@@@@@@@@  -   
 
   - :   A� �B � ��7 (  (Aݖ�  AjF! 

   )7  A� �B � ��7 (  (Aϖ�  AjF! 

   )7  A� �B � ��7 (  (Aϖ�  AjF! 

   +9  A� �B � ��7 (  (A���  AjF! 

   (6  A� �B � ��7 (  (A���  AjF! 
   )7  A� �B � ��7 (  (Aڅ�  AjF! 
 A��� A
�! 
 A��� A
�! 
 A��� A
�! 
 A��� A�! 

 A��� A�! 

 A��� A�! 

 A��� A�! 

 A��� A
�! 

 A��� A�! 

 A��� A
�! 

 A��� A�! 

   (  (�! 
 Aj$   
�# Ak"$ @@@@ ("A���q
  A��� q
   wE
A!

  ( !A !@ Aj jAj Aq- ��A:   Aj! Av"
 
A! AAڏ� A Aj jAjA  k2E


  ( !A !@ Aj jAj Aq- ܏B:   Aj! Av"
 
A! AAڏ� A Aj jAjA  k2

@ ( A؏� A ((

 E
 A!

  Aj!@@ ("A���q
  A��� q
  w!

 ( !A !@ Aj jAj Aq- ��A:   Aj! Av"
 
 AAڏ� A Aj jAjA  k2!

 ( !A !@ Aj jAj Aq- ܏B:   Aj! Av"
 
 AAڏ� A Aj jAjA  k2!
 Aj$  
�# A0k"$   A
j!@@@@@@  ("  ("O
    Aj"6@@  (
" j-  "A0F
  AOjA�qAK
  O
@  j-  APjA�qA	K
   Aj"6  G
 
A !

  O
   j-  APjA�qA	K
  A
6$ Aj � A$j ( (
�!

A !  O
  j-  "A� F
 A� F
 A.G
   Aj"6  O
  j-  APjA�qA	K
  AjF
 Aj!

 A
6$ Aj � A$j ( (
�!

@@  j-  "APjA�qA
O
  Aj"F

 
   6 A rA� G

  �!

   6

 A
6$ Aj � A$j ( (�!
 A0j$  
�	~# A k"$   7  7  )  ) AjU!
@  (
  Aj  A  AjA&
  ("
�q!
B�"
B� �B��������~!  ( !A !A !@@@@  j)  " �"
B�
B�����߿�~|�B����������"
P
 @A!	  
z�Av j qAtkApj"
) � 
)��P

B|
�"
PE
 
 B����������!
@ AF
 
P

z�Av j q!
@
 B��B R
 A!

A !	@ 
j,  "A H
   ) B����������z�Av"
j-  !
 
j
�A� q":   
Axj qjAj :      ( Aqk6    (
Aj6
 
AtkApj"  7   7 
 A j$  	
A !
 Aj" j q!
 
�~# A0k"$  A
j!@@@ (" ("O
   Aj"6@ (
" j-  "A0G
 @@  O
   j-  APjA�qA
I

    B /

 A
6  Aj � A j ( (
�!  B7    6

@ AOjA�qA	I
  A
6  Aj � A j ( (�!  B7    6

 APj�B��!	@  O
 @  j-  APj"A�q"A
O
@ 	B���̙���T
  	B���̙���R
 AK

  Aj"6 	B
~ �B��|!	  G
 
     	/

 A6  Aj � A j ( (
�!  B7    6

 A j   	Z@ ( AG
    ($6  B7 

   +(9  B 7 
 A0j$ 
�# A k"$ @@  
 A߀� ! A!

@  ( "A����M
 A��� ! A� !

   Aj6   Axj" ( Aj"	6 @@@ 	E
   6   6
   Aj6  6
  6  6 AjAj!
@@@ AI
 A !	@ A	K
  A	K
  AK
  A
l j"  (�"O
  (� A� lj A
lj(E
    (�"	O
   (� A�lj Alj"	) 7   	� �
A!
  At"
�

  At"
�A !	 E

  A�
@ A�I
  �
    ( Aj6   ( Aj" 6 @  
  AjAj�
 A j$  	
 
  A��� � 
  	A��� � 
  6
  6  6 Aj�   � 
�   j!@@@  ("Aq
  AqE
  ( " j!@   k" A (��BG
  (AqAG
A  6ؙB  (A~q6   Ar6  6 
   `
@@@ ("Aq
  A (�BF
 A (��BF
  Axq"`    j"Ar6   j 6   A (��BG
A  6ؙB
  A~q6   Ar6   j 6 
@ A�I
    i
@@A (ЙB"A Avt"q
 A   r6ЙB A�qAȗ� j"!

 A�q"Aȗ� j! AЗ� j( !
   6   6
   6
   6
A   6�BA A (ܙB j"6ܙB   Ar6  A (��BG
 A A 6ؙBA A 6��B

A   6��BA A (ؙB j"6ؙB   Ar6   j 6 
�# A k"$ A!  ("Aj"6 A
j!	@  ("
O
 A!@@ 	(  j-  AUj 
A !
  Aj"6
@@@ 
O
   Aj"6@ (
"
 j-  APjA�q"A
I
  A
6  	� Aj (  (�!  A6    6

 
O
@
 j-  APjA�q"	A
O
  Aj"6@@ A˙�� L
  A̙�� G
 	AK

 A
l 	j!
 G


     P �

 A6 Aj 	� Aj ( (
�!  A6    6

@@ 
   k"AuA����xs   H A Hs!

  j"AuA����xs  A H  Hs!
      ~
 A j$ 
�~# A� k"$  �
                �
8  70  B���˧�ٲ� �7   B�ޑ��ܷ� �7   7(   B�����ټ� �7   B��̓׬۷� �7  ) 7H Aj A� jA9 )!  )! 5@! )8! ) ! )! A� j$    B8��"�"B�  |"�"B�    |" B �|"�"B�   B
�  �"|" B �B��|"�"B�   �   B��"|" B �|"�"B�    B
��" |" B �|"�"B�    B��" |" B �|"�"B�  B
�  �" |" B �|"�B� B�  �"B
�  |�"B��  |"B �� �
�~# A� k"$  �
                �
0  7(  B���˧�ٲ� �7  B�ޑ��ܷ� �7   7    B�����ټ� �7   B��̓׬۷� �7   �  �
@  A� jA9 ) !  )! 58! )0! )! )! A� j$    B8��"�"B�  |"�"B�    |" B �|"�"B�   B
�  �"|" B �B��|"�"B�   �   B��"|" B �|"�"B�    B
��" |" B �|"�"B�    B��" |" B �|"�"B�  B
�  �" |" B �|"�B� B�  �"B
�  |�"B��  |"B �� �
�|# A k"$   A�j"  J!	@@   +�"
�"
�   +�"
�"
��  +�D      @�"
�"
e
    +��"
�   +��"
��  +�D      @�"
�eE

  +�D333333뿠"
 	 	 	b"
b"
d!
 Aj       	  +� +!  +" +"
J!	@@ 
�" �
�" ��
e
    +��" �
  +��" ��  +�D      @�" �eE

  +�D333333뿠" 	 	 	b"	 	   b" 	 d!
@ AM
  
9  9    	 	 	b"	 	   b" 	 d9
 A j$ 
�A !@ APA (��BkAwqA}j"A@ A@I  A  AK" kO
   A A
jAxq A
I"jA
j
"E
  Axj!@@  Aj" q
  ! 

 A|j"( "Axq  jA   kqAxj"A     kAKj"  k"k!@ AqE
      (AqrAr6   j" (Ar6   ( AqrAr6   j" (Ar6  R

 ( !   6    j6 
@  ("AqE
  Axq" AjM
     AqrAr6   j"  k"Ar6   j" (Ar6  R
  Aj!
 
�~@@ AI
 @@@  ("  ( I"
 A! AF
  Aj!A!@ ( " I
 Aj! !  Aj"G
 

A! AF
   Aj!A!@ ( " O
 Aj! !  Aj"G
 

  G

 E
    Atj!A !@ Av"AF
  A���?q!A !@  AsAtj") !    Atj") 7   7  )!   A����sAtj") 7  7  Aj" G
 
 AqE

   Atj") !   AsAtj") 7   7 

   A  ArgAtA>s 
�~|# Ak!@@@@@@  �"B ��A����q"A����K
  A����I
  �!  A����I
 A����I
D      �  �! A!

    b
D-DT�!�?  �
A! A����O
 A��� O
   �8
 *
  
  D      ���  D      �?�D      �?��! A!

@ A����I
   D      �  D      �?��! A!

    �D      �  D       @��! A !
    �" �"    D/lj,D����D���R-ޭ���Dm�t�򰳿��Dq#��q����D�똙��ɿ��!      D�"�:��?�D�
v$K{�?��DQ=Рf
�?��Dn L��E�?��D�� �$I�?��D
UUUUU�?��!@ A����I
  At"+��B    �� +ЕB�  ��" �   B S
      ���! 
  
�|# Ak"$ A !@@@@ (" ("M
  Aj!  k!	 (
 j!A !@@  j-  "APjA�qA
I
  A.F
@ A� F
  A� G

      ;

   j6 	 Aj"G
 
 	!
 �!
@@@  Au"s k"A�I
 @
D        a
 AJ

D�������!
 A�j" Au"s k"A�O
 
 At+Ȩ@!
 AJ

�!

 A6    Aj�6  A6 

�"
�D      �b
 A6    Aj�6  A6 

      E

  
� 9  A 6 
 Aj$ 
�@@@@@@@@@@  O
    Atj"( "A N
 !

  A�� � 
@ " O
   Atj"( "AL
  6  ! ( "AJ
 
  O
@   Atj"( "A H
 @ " O
   Atj"( "AL
  6  ! ( "AJ
 
@  F
   O
  O
   (  J"" O
   " O
   Atj" (    Atj"( j6   6 

  A��� � 
  A�� � 
  A��� � 
  A��� � 
  A��� � 
  A��� � 
  A��� � 
�# Ak"$ @@@@@@@ AqE
  Av!

 -  "E
A ! !A !@ Aj!@@ �AJ
 @ A�qA�G
   /  "j!  jAj!

  AqAx"AtA����q AtrA
vj AvAqj AvAqj! E r!

  A�q"j!  j!
 -  "
 
A !  AIq
 A ! At"A H

 

A!A !

�A! A�"E

 A 6  6  6  A���   FE
A��� A�  AjA��� A��� � 
  � 
   (6   ) 7  Aj$ 
�@@@@@@@@@  X
   } X
@  } X
   B�} B�Z

  X
   }"} V
  K
  j!	 
A1!

  A 6 
A !
@@@
j"
Aj-  A9G
 
Aj"
jE

 
Aj" -  Aj:  A 
k"
E

A0
�
 

 A1:  A0!
 Aj"
E
  AjA0
�
 
 Aj�" �L
   O
 
:   Aj!
  M
A   A��� n 
  M
A   Aȏ� n 
  A 6 
A   A��� n 
   ;   6   6 
  A 6 
�~|# A k"$ @@@@@@ (" ("O
  (
!@@  j-  "Awj%    
  Aj"6  G
 
 A6  A
j� Aj (  (�!  A6    6

  Aj6 Aj A P )"BQ
 )!@@@ �  
 �!

 �!

 �!

@ APjA�qA
I
   AjA��� 
 �!  A6    6

 Aj AP@ )"BR
    (6  A6 

 )!@@@ �  
 �!

 �!

 �!
  A 6    	9

   (6  A6 
 A j$ 
�# Ak"
$ A !
@@@  
 A߀� ! A!

@  ( E
 A��� ! A� !

  A6   Axj"
( Aj"
6 
E
  Aj!
@
E
 
6
  6
6
        
A G	!
@ E
   AtA�
@ E
   AtA�
@ E
   AtA�
@ E
   AtA�
    ( Aj6 
( Aj" 6 @  
 
A
j�
Aj$ 

@ E
   AtA�
@ E
   AtA�
@ E
   AtA�
@ E
   AtA�
  
�
 
�  (
!@@@@ A�I
   (!@@@   G
   AA  ("j( "
A !

  (" 6
  6

  Aj  Aj !@ ! "Aj Aj ("! AA j( "
 
 A 6 
 E
@@    (
AtA��� j"( F
  (  F
  6 


  6  E


  6 


@   ("F
   6
  6
A A (ЙBA~ Avwq6ЙB
  6@  ("E
   6  6
  ("E
   6  6

A A (ԙBA~  (
wq6ԙB
� @@@ E
  -  A0M
 AM
 A; @@@@@ �"AH
   6  A��q"K
 A ;
  6   k6 
A!

  6   6
 A; A ;
 A6 A��� 6 A  k"6A!  M
  k" M
  j!

 A6  A��� 6
 A;

 A; A6 A��� 6 A;
  6   k"6    j6
@  K
 A!

  k!
  6( A ;$A!
   6   6 
A��� A!A��� � 
A��� AA��� � 
A��� A"A��� � 
� ! !@@@@@@  AjA|q k"I
    kAq"k!  I
 !
  F
A  k! Aj! A�q!@  j-   F
  Aj"jAF

 
   A��� n 
 Axj!	 A�qA���l!@@ " M
 Axj!A��� 	 j"(  s"
k
rA��� Aj(  s"k rqA����xqA����xF
 
  K
A !@ 
 

 Aj! A�q!@  j-   F
 Aj"AG
 

A!
   6   6 
A   A��� n 
�A !A A
  A��I" Aj"   At(��AA��� qI" Aj"   At(��AA��� qI" Aj"   At(��AA��� qI" Aj"   At(��AA��� qI" Aj"   At(��AA��� qI"At(��AA
t"  A
t"F  Ij j"At"A��� j! (��AAv!A�
!@@ A:K
  (Av! E

 A|j( A��� q!
@  AsjE
    k! Aj!A ! @   A��� j-  j"  K
  Aj"G
 
 Aq
�A !A A  A��I" Ar"   At(��AA��� qI" Ar"   At(��AA��� qI" Ar"   At(��AA��� qI" Aj"   At(��AA��� qI" Aj"   At(��AA��� qI"At(��AA
t"  A
t"F  Ij j"At"A��� j! (��AAv!A�!@@ AK
  (Av! E

 A|j( A��� q!
@  AsjE
    k! Aj!A ! @   A��� j-  j"  K
  Aj"G
 
 Aq
�|# Ak"$ @@@@ (" ("O
  (
!@@  j-  "	APjA�qA	K
  Aj"6  G
 

 	A rA� F

 �!
@@@  Au"s k"A�I
 @
D        a
 AJ

D�������!
 A�j" Au"s k"A�O
 
 At+Ȩ@!
 AJ

�!

 A6    Aj�6  A6 

�"
�D      �b
 A6    Aj�6  A6 

      ;

  
� 9  A 6 
 Aj$ 
�|# Ak"$ @  
 A߀� A� 
@  ( "A����M
 A��� A� � 
   Aj6   Axj" ( Aj"6 @ E
   6
   6   Aj6  A�j  J!@@   +��" �   +��" ��  +�D      @�" �e
    +��" �   +��" ��  +�D      @�" �eE

  +�D333333뿠"   b"    b"  d!
    ( Aj6   ( Aj" 6 @  
  AjAj�
 Aj$  
 
�# Ak"$ @ 
 A߀� A� 
@ ( E
 A��� A� � 
 A6  Axj" ( Aj"6 @@ E
   6
  6  Aj6 A�j!@@ (�AG
 A!A !A !

 (�! A 6� (�! (�! B����� 7�
 � A6�  ( Aj6   ( Aj"6 @ 
  AjAj�
@@  K
  !

 At!@ 
 A!  A�

  A At"�"E

   6   6  Aj$ 
 
A � 
�# Ak"$ @ 
 A߀� A� 
@ ( E
 A��� A� � 
 A6  Axj" ( Aj"6 @@ E
   6
  6  Aj6 A�j!@@ (�AG
 A!A !A !

 (�! A 6� (�! (�! B����� 7�
 � A6�  ( Aj6   ( Aj"6 @ 
  AjAj�
@@  K
  !

 At!@ 
 A!  A�

  A At"�"E

   6   6  Aj$ 
 
A � 
�A !@ Av"E
 A! A���O
  A& g"kvAq AtrA>s!
  B 7   6
 AtA��� j!@A (ԙBA t"q
    6    6    6
    6A A (ԙB r6ԙB
@@@ ( "(Axq G
  !

 A A Avk AFt!@  A
vAqj"("E
 At! ! (Axq G
 
 ("  6
   6  A 6   6
   6
 Aj  6    6    6
    6
�~|@@@@  b    br
 @ �"B ��"A����|j �"r
   Y
 A
vAq"  �"B?��r!@@ B ��A����q" �r
 D-DT�!	�!@    
  
 A����q" rE
@@ A����G
  A����G
 At+�B
 A����F
 A��� j I
@@ E
 D        ! A��� j I

   ��Y!
@@@  
 D\3&����D-DT�!	��
 �
D-DT�!	@ D\3&�����
 At+��B!
 
   �
D-DT�!	@
D-DT�!�?  �
D-DT�!�?  �
� @@@@@@@@@@@@@@@@@@@@@@@@@  (  
 
   (  (�
  Aj �
 A��� A�
 A��� A�
 A��� A�
 A��� A�
 A��� A
�
 A��� A�
 A��� A�
 A��� A�
 A��� A�
 A��� A
�
 A��� A�
 A��� A�
 A��� A�
 A��� A�
 A��� A>�
 A��� A�
 A��� A4�
 A��� A,�
 A��� A$�
 A��� A�
 A��� A�
 A��� A
�
 A��� A�
�~# A k"$ A!@  ) " B?�"� }"B�T
 A!@ A
j j" A|j " B�� �"B�� ~}�"A��qA� n"At/ ��A;    A~j  A� lkA��qAt/ ��A;   A|j! B���V
 
@ B	X
  A
j A~j"j �"   A��qA� n" A� lkA��qAt/ ��A;    �!
@@ P
  P

 A
j Aj"j �At- ��A:  
  BUAA  A
j jA k2! A j$  
�# Ak"$ A
!@  ( " Au" s  k"A�I
 A
!@ Aj j"A|j "   A�� n"A�� lk"A��qA� n"At/ ��A;   A~j  A� lkA��qAt/ ��A;   A|j!  A���K
 
@@ A	K
  ! 

 Aj A~j"j  A��qA� n" A� lkA��qAt/ ��A;  
@@ E
   E

 Aj Aj"j  At- ��A:  
  AsAvAA  Aj jA
 k2! Aj$  
�~# A k"$ @@@   K
   K
A
�B �!   M
   6  6
   A
j��7   Aj��7AՂ�  Aj � 
   6  6
 A
�B �" A
j��7   Aj��7A��  Aj � 
  6  6
 A
�B �" A
j��7   Aj��7A���  Aj � 
  6  6
   A
j��7   Aj��7A���  Aj � 
�}|    �"
D      �?   b"D      �? D      �?d"�"
�  �" �"�   A�j"	  A�j"
!!   
�  � 
!!
    Dffffff�?   b"Dffffff�? Dffffff�?d"�"� 
 �"
� 
!!    � 
� 
!! 
�  ��!  �  ��!@ AM
  C)\�>C)\�� �"
C)\��]"
C)\�>^8 C=
�>C=
׾ �"
�
C=
�>^"
C=
�>^8 
�# A k"
$ @@  
 A߀� ! A!

@  ( "
A����M
 A��� ! A� !

  
Aj6   Axj"
( Aj"
6 @
E
 
6
  6
  Aj"
6
6
 	6
 6
         	4  	At"
AjAj�@ 	E
  
A�
@
A�I
 
�
    ( Aj6 
( Aj" 6 @  
 
AjAj�
A j$ 
 
6
 	6
 6
Aj�  
� 
�# A k"
$ @@  
 A߀� ! A!

@  ( "
A����M
 A��� ! A� !

  
Aj6   Axj"
( Aj"
6 @
E
 
6
  6
  Aj"
6
 	6
 6
 6
        o  At"
AjAj�@ E
  
A�
@ 	A�I
  	�
    ( Aj6 
( Aj" 6 @  
 
AjAj�
A j$ 
 
 	6
 6
 6
Aj�  
� 
�# Ak" $ @A (��B
 A A6��B@@@@@A (��B"A (��B"G
  A (��B"G
 A� A�K"!�o �"AG


  O
A !A (��B Atj( !

  O
A (��B!

@@A (��B"
 A  6��B

  j G

  Aj A (��B  j"A�  (AF
A   ("6��BA  6��B
  Atj Aj"6 A  6��BA (��BAj!
A  6��BA  6��BA (��B!  Aj$   j
 
�~# A k"$ A!  ) "!@ B�T
 A! !@ A
j j" A|j " B�� �"B�� ~}�"A��qA� n"At/ ��A;    A~j  A� lkA��qAt/ ��A;   A|j! B���V
 
@ B	X
  A
j A~j"j �"   A��qA� n" A� lkA��qAt/ ��A;    �!
@@ P
  P

 A
j Aj"j �At- ��A:  
 AAA  A
j jA k2! A j$  
�# A k"$ @@  
 A߀� ! A!

@  ( "	A����M
 A��� ! A� !

   	Aj6   Axj"	 	( Aj"
6 @
E
   	6   6
   Aj"
6  6
  6  6
      V  At"
 AjAj�@ E
  
A�
@ A�I
  �
    ( Aj6  	 	( Aj" 6 @  
  AjAj�
 A j$ 
 
  6
  6  6 Aj�   	� 
�# A k"$ @@  
 A߀� ! A!

@  ( "A����M
 A��� ! A� !

   Aj6   Axj" ( Aj"	6 @ 	E
   6   6
   Aj"	6  6
  6  6 	   D          V  At"	 AjAj�@ E
   	A�
@ A�I
  �
    ( Aj6   ( Aj" 6 @  
  AjAj�
 A j$ 
 
  6
  6  6 Aj�   � 
�@@@@ AjA|q" G
  Axj!A !

  k"   I!@ E
 A ! A�q!A!@  j-   F
  Aj"G
 
  Axj"K

 A�qA���l!@A���  j"(  s"k rA��� Aj(  s"k rqA����xqA����xG
 Aj" M
 
@  F
  A�q!A!@@  j-   G
  !

  Aj"G
 
A !
   6   6 
�# Ak"$ A
!  ( "!@ A�I
 A
! !@ Aj j"A|j "   A�� n"A�� lk"A��qA� n"At/ ��A;   A~j  A� lkA��qAt/ ��A;   A|j!  A���K
 
@@ A	K
  ! 

 Aj A~j"j  A��qA� n" A� lkA��qAt/ ��A;  
@@ E
   E

 Aj Aj"j  At- ��A:  
 AAA  Aj jA
 k2! Aj$  
�A !A A  A��I" Aj"   At(��AA��� qI" Aj"   At(��AA��� qI" Aj"   At(��AA��� qI"At(��AA
t"  A
t"F  Ij j"At"A��� j! (��AAv!A#!@@ A
K
  (Av! E

 A|j( A��� q!
@  AsjE
    k! Aj!A ! @   A��� j-  j"  K
  Aj"G
 
 Aq
�A !A A  A��I" Aj"   At(��AA��� qI" Aj"   At(��AA��� qI" Aj"   At(��AA��� qI"At(��AA
t"  A
t"F  Ij j"At"A��� j! (��AAv!A+!@@ A	K
  (Av! E

 A|j( A��� q!
@  AsjE
    k! Aj!A ! @   A��� j-  j"  K
  Aj"G
 
 Aq
�# A k"$ @  
 A߀� A� 
@  ( "A����M
 A��� A� � 
   Aj6   Axj" ( "Aj"6 @ E
   6   6   Aj6
  6@@ AK
    A
lj"(�"Av"E
   A�j( �"6
 Aj A
jA �@ A�I
  �
 ( !    ( Aj6   Aj" 6   
 A
jAj�

   6   6 A !
 A j$  
 
�# A k"$ @  
 A߀� A� 
@  ( "A����M
 A��� A� � 
   Aj6   Axj" ( "Aj"6 @ E
   6   6   Aj6
  6@@ AK
    A
lj"(�"Av"E
   A�j( �"6
 Aj A
jA �@ A�I
  �
 ( !    ( Aj6   Aj" 6   
 A
jAj�

   6   6 A !
 A j$  
 
�# A k"$ @  
 A߀� A� 
@  ( "A����M
 A��� A� � 
   Aj6   Axj" ( "Aj"6 @ E
   6   6   Aj6
  6@@ AK
    A
lj"(�"Av"E
   A�j( �"6
 Aj A
jA �@ A�I
  �
 ( !    ( Aj6   Aj" 6   
 A
jAj�

   6   6 A !
 A j$  
 
�~@ Av j"E
 @@@ Aj" I"
   k!

  ) !
     Atj") 7  
7 A !
@ At"Ar"   "O
 @@@ Aj" I
  !

    Atj(    Atj( Ij!
   Atj"( "   Atj"( "	O
  6   	6  (!  (6  6 ! At"Ar" I
 
 
 
�|# A k"$  �!@@@@@@  Au"s k"A�I
 @ D        a
 AJ
 D�������! A�j" Au"s k"A�O
 
 At+Ȩ@! AJ
  �!

 A6 Aj A
j�   Aj ( (
�6

  �"�D      �b
 A6  A
j�   Aj (  (�6
A!

    � 9A !
   6  A j$ 
�# A k"$ @ 
 A߀� A� 
@ ( "A����M
 A��� A� � 
  Aj6  Axj" ( Aj"6 @@ E
   6
  6  Aj"6 Aj  $  ( Aj6   ( Aj"6 @ 
  AjAj�
@@ (" ("K
  (
!

 (
!@ 
 A!  A�

  A �"E

   6   6  A j$ 
 
A � 
�  (!@@ A�O
 A!

@ A�O
 A!

AA A��I!
@   (  kM
     AA�
  ( j!@@ A�I
  A?qA�r! Av!@ A�O
   :   A�r:  

 A
v! A?qA�r!@ A��K
   :   :   A�r:  

  :   :   A?qA�r:   AvApr:  

  :  
    j6A 
�  (!@@ A�O
 A!

@ A�O
 A!

AA A��I!
@   (  kM
     �
  ( j!@@ A�I
  A?qA�r! Av!@ A�O
   :   A�r:  

 A
v! A?qA�r!@ A��K
   :   :   A�r:  

  :   :   A?qA�r:   AvApr:  

  :  
    j6A 
�# Ak"$   ( ! @@ - 
Aq
  (    (( ! 

 A 6
@@  A�I
   A?qA�r!  Av!@  A�O
   : 
  A�r: 
A! 

  A
v! A?qA�r!@  A��K
   :   : 
  A�r: 
A! 

  :   :   A?qA�r: 
   AvApr: 
A! 

   : 
A! 
  A
j  :! 
 Aj$   
�~# A� k"$   6  6   6
  6   A�q"- ܐB6  At(АB6@ E
   6
  6 A� �B �"	 Aj��78  	 ��70 A� �B � Aj��7( A� �B � Aj��7 A���  A j � 
 A� �B �"	 Aj��70  	 ��7( A� �B � Aj��7 A���  A j � 
�# Ak"
$ @@  
 A߀� ! A!

@  ( E
 A��� ! A� !

  A6   Axj"
( Aj"
6 @
E
 
6
  6
  Aj"
6
        

@ E
   AtA�
    ( Aj6 
( Aj" 6 @  
 
AjAj�
Aj$ 
 
@ E
   AtA�
  
� 
�~# Ak"$   ( ! @@@ ("A���q
  A��� q
   s! 

  ) !A ! @   jAj �Aq- ��A:    Aj!  B�"B R
 
 AAڏ� A   jAjA   k2! 

  ) !A ! @   jAj �Aq- ܏B:    Aj!  B�"B R
 
 AAڏ� A   jAjA   k2! 
 Aj$   
�# A k"$     ("Aj"6  A
j!@   ("O
 @ (  j-  AUj  
   Aj"6
@@  O
    Aj"6  (
" j-  APjA�qA	K
 A !  O
@  j-  APjA�qA	K
   Aj"6  G
 

 A
6 Aj � Aj ( (
�!
 A j$  
�# A� k"$ @  
 A߀� A� 
@  ( E
 A��� A� � 
  A6   Axj" ( Aj"6 @ E
   6   6
   Aj6 Aj  A�j  A�j     A�j�   (L6�   )D7�   � 4�
�   � $�
�   � �
�    ( Aj6   ( Aj" 6 @  
  AjAj�
 A� j$ 
 
�# A� k"$ @  
 A߀� A� 
@  ( E
 A��� A� � 
  A6   Axj" ( Aj"6 @ E
   6   6
   Aj6 Aj  A�j  A�jA A A  A�j�   (L6�   )D7�   � 4�
�   � $�
�   � �
�    ( Aj6   ( Aj" 6 @  
  AjAj�
 A� j$ 
 
�~|# A0k"$ @@@@  -  A}j    
   �  �
 Aj L! 

@@  +"�"B�B�������oV
   Aj Ajk!  Aj!

A��� A���  B SA���  B��������P!AA B����������B���������Q! 
   6
  6 A�B � Aj��7( (  (A���  A(jF! 

 A�� A�! 
 A0j$   
�# Ak"$ @@@ AK
 A ! E
 -  A.F
 AF
 - A.F
 AF
 - A.F
 AF
 - A.F
 AF
 - A.F
 AF
 - A.F
 AF
 - A.F


 AjA.  vA ! (AG

A!
    -  r:   (   �! Aj$  
�# A k"$ @@@@@@@@A�A�q 
A (ԚB"AL
 Aj" H
A  6ԚBA (ؚB
A  Aj6ԚB

    (  
 Aj   (   : 
  : 
  6  )7A (ؚB AjA (ܚB( A A (ԚB"Aj6ԚB A L

A A : ��B 

 
A��� A
A��� � 
A��� A� A��� � 
   � 
�@ 
 A߀� A� 
@ ( E
 A��� A� � 
@@ Axj( AF
 @@ (�AG
 A!A !

 (�! A 6� (�! (�! B����� 7�@  K
  !

 At!@ 
 A!  A�A !

  A At"�"E

   6   6 
 
A � 
�@ 
 A߀� A� 
@ ( E
 A��� A� � 
@@ Axj( AF
 @@ (�AG
 A!A !

 (�! A 6� (�! (�! B����� 7�@  K
  !

 At!@ 
 A!  A�A !

  A At"�"E

   6   6 
 
A � 
�@ 
 A߀� A� 
@ ( E
 A��� A� � 
@@ Axj( AF
 @@ (�AG
 A!A !

 (�! A 6� (�! (�! B����� 7�@  K
  !

 At!@ 
 A!  A�A !

  A At"�"E

   6   6 
 
A � 
�@ 
 A߀� A� 
@ ( E
 A��� A� � 
@@ Axj( AF
 @@ (�AG
 A!A !

 (�! A 6� (�! (�! B����� 7�@  K
  !

 At!@ 
 A!  A�A !

  A At"�"E

   6   6 
 
A � 
�@ 
 A߀� A� 
@ ( E
 A��� A� � 
@@ Axj( AF
 @@ (�AG
 A!A !

 (�! A 6� (�! (�! B����� 7�@  K
  !

 At!@ 
 A!  A�A !

  A At"�"E

   6   6 
 
A � 
�@ 
 A߀� A� 
@ ( E
 A��� A� � 
@@ Axj( AF
 @@ (�"AG
 A!A !

 (�! A 6� (�! B����� 7�@  K
  !

 At!@ 
 A!  A�A !

  A At"�"E

   6   6 
 
A � 
�@ 
 A߀� A� 
@ ( E
 A��� A� � 
@@ Axj( AF
 @@ (�"AG
 A!A !

 (�! A 6� (�! B����� 7�@  K
  !

 At!@ 
 A!  A�A !

  A At"�"E

   6   6 
 
A � 
�# A k"$ @@@@@  -    
   (6  Aj6
 A� �B � Aj��7 A� �B � A
j��7 (  (A���  AjF! 

 (   - " At(��B  - ��B ((

 ! 

   (" (   (:! 

  (" (    (( ! 
 A j$   
�~# A k"$ @ ( AG
  (
! A 6 B����7 AjA���  ( "(  (F  ("6  )"7   6  7 
 (! A 6 ) ! B����7   6  7�@A
A�"
 AA
� 
  (6  )7   A��� 6   6  A j$ 
�@  
 A߀� A� 
@  ( "A����M
 A��� A� � 
   Aj6   Axj" ( "Aj"6 @@ E
 A !@ AK
  A	K
  A	K
  A
l j"  (�"O
  (� A� lj A
lj(Av!
   6   6  
 
  A��� � 
�# Ak"$ @  
 A߀� A� 
@  ( "A����M
 A��� A� � 
   Aj6   Axj" ( Aj"6 @ E
   6   6   Aj"6   6
     A
j�!    ( Aj6   ( Aj" 6 @  
  Aj�
 Aj$  
 
�# A k"$ @@@@  ("  ("O
   A
j!  (
!@@  j-  Awj2    
   Aj"6  G
 
 A6 Aj  A
j� Aj ( (
�!

   Aj6A !

 A6  � Aj (  (�!
 A j$  
�# Ak"$ @  
 A߀� A� 
@  ( E
 A��� A� � 
  A6   Axj" ( Aj"	6 @ 	E
   6
   6   Aj"	6 	  AA       
    ( Aj6   ( Aj" 6 @  
  AjAj�
 Aj$ 
 
�# Ak"$ @  
 A߀� A� 
@  ( "A����M
 A��� A� � 
   Aj6   Axj" ( Aj"6 @ E
   6
   6   Aj6  A�j  J!    ( Aj6   ( Aj" 6 @  
  AjAj�
 Aj$  
 
�# Ak"$ @  
 A߀� A� 
@  ( "A����M
 A��� A� � 
   Aj6   Axj" ( Aj"6 @ E
   6
   6   Aj6    A�j>!    ( Aj6   ( Aj" 6 @  
  AjAj�
 Aj$  
 
�# Ak"$ @@ E
  Aj     ( @@ (" (
"K
  (!

 At! (!@ 
 A!  A�

  A At"�"E

   6   6  Aj$ 
A  �A  �A��� A2� 
A � 
�# Ak"$ A !@@ A	K
  A	K
  AK
  A
l j"  (�"O
  (� A� lj A
lj"("Av"E
   ( �"6
  A
jA �@ A�I
  �
 !
 Aj$  
  A��� � 
�# Ak"$ @@ E
  Aj    (
 @@ (" (
"K
  (!

 At! (!@ 
 A!  A�

  A At"�"E

   6   6  Aj$ 
A  �A��� A2� 
A � 
�# A�	k"$  Aj@@@ (AG
 A! (
!

 A�j AjA��
  �A�A�"E
A ! A 6 B����7  A
j A�jA��
   Aj!
   6   A  6  A   6  A�	j$ 
AA�� 
�~A!A!@@ � �~"B ��E
 A !

@ �"A����x kM
 A !

@@@@ E
    l  �!

@ 
  !

�  �!
 
    6

   6A !
A!
   j 6    6 
�~A!A!@@ � �~"B ��E
 A !

@ �"A����x kM
 A !

@@@@ E
    l  �!

@ 
  !

�  �!
 
    6

   6A !
A!
   j 6    6 
�~A!A!@@ � �~"B ��E
 A !

@ �"A����x kM
 A !

@@@@ E
    l  �!

@ 
  !

�  �!
 
    6

   6A !
A!
   j 6    6 
�|@  
 A߀� A� 
@  ( A����M
 A��� A� � 
@  Axj( AF
 A!@   +��" �   +��" ��  +�D      @�" �e
    +��" �   +��" ��  +�D      @�" �e!
 
 
�|@  
 A߀� A� 
@  ( A����M
 A��� A� � 
@  Axj( AF
 A!@   +��" �   +��" ��  +�D      @�" �e
    +��" �   +��" ��  +�D      @�" �e!
 
 
�@@ E
 A - �B!A A: �BA�� !A��� A�� M
  A��� A�� kK
  A�q
 A��� A�� k!

A !@ Av A��qA Gj"@ "AG
 A !

 At"Apj  At"A  kF!
  A 6   6   6 
�@  ( "E
   ( AtA�
@  (
"E
   ( AtA�
@  ("E
   (
 AtA�
@  ($"E
   (( AtA�
@  (0"E
   (4 AtA�
@  (<"E
   (@ AtA�
�~A!A!@@ � �~"B ��E
 A !

@ �"A����M
 A !

@@@@ E
    lA �!

@ 
 A!

� A�!
 
   A6

   6A !
A!
   j 6    6 
�# Ak"$ @@  ) B�B�������pT
  A� �B �  ��7 (  (A���  AjF! 

 A :   6  A� �B �  ��7@ A��� A���  AjF
 @ - 
  A��� A�

A ! 

A! 
 Aj$   
�# Ak"$ @  j" O
 A A � 
 Aj  ( "  (AA AF" At"   K"  K"  �@ (AG
  ( (
� 
 (!   6    6 Aj$ 
�# Ak"$ @  j" O
 A A � 
 Aj  ( "  (AA AF" At"   K"  K"  �@ (AG
  ( (
� 
 (!   6    6 Aj$ 
�# Ak"$ @@@@ 
  

 (" ("O
 (
!@  j-  APjA�qA
O
  Aj"6  G
 

 A6    Aj�6A!

  D        D       � 9A !
   6  Aj$ 
�# Ak"$ @  j" O
 A A � 
 Aj  ( "  (AA AF" At"   K"  K"  �@ (AG
  ( (
� 
 (!   6    6 Aj$ 
� @@@@ A� J
  A�N
  C  �
�!  A�~M
 A� j!

  C   �!  A�K
 A�j!

  C  �
�!  A�} A�}KA�j!

  C   �!  A� A�IA�~j!
   AtA����jA����q��
�# Ak"$    Axj"6
@@@@  - 
  
@  ( A����O
   (E
  ( Aj"6  E
  A: 
  �

A��� � 
  A: 

 
  ( Aj" 6 @  
  A
j�
 Aj$ 
�@  ( "AF
 @ E
   ( AtA�
@  (
"E
   ( AtA�
@  ("E
   (
 AtA�
@  ($"E
   (( AtA�
  (0"E
   (4 AtA�
�@ AI
      Av"At"j   A8l"j �!    j  j �!   j  j �!
      ( " ( "I"  ( "Is   Is
�# Ak"$ A!@@@ AqE
 @ Av"E
 � A�"E
 E
     �
  
  6
  6  6

 Aj   \
 Aj! Aj$  
A � 
�# Ak"$ A!@@@ AqE
 @ Av"E
 � A�"E
 E
     �
  
  6
  6  6

 Aj   \
 Aj! Aj$  
A � 
�# Ak"$ @  j" O
 A A � 
 Aj  ( "  ( At"   K"A AK"�@ (AG
  ( (
� 
 (!   6    6 Aj$ 
�# Ak"$ A!@ ( "A' ("(" 
 A!   ( AA G@@ - 
" A�I
   (   E


   - 
"j   k (

 

 A'  !
 Aj$  
}~# A k"$ @@  ( " (
    k! 

 A
�B �"  Aj��7    A
j��7 A
�B �  ��7 (  (Aۃ�  AjF! 
 A j$   
� @@ A N
 A!A!A !

@@@@ E
   A �!

@ 
 A!

� A�!
 
 A!  A6

   6A !
A!
   j 6    6 
n~   B�����" B�����"~" B �" ~"  B �"	~|"B �|"
7     	~  T�B � B ��|
 T�|  ~  ~||7
}# Ak"$ @ E
  Aj    (
    ("AF"6   (
"A  6  A  A�  6  Aj$ 
A  �A  �A��� A2� 
�~# A k"$ @ ( AG
  (
! A 6
 B����7 AjA���  ( "(  (F  (
"6  )"7  6  7 
  A��� 6   6  A j$ 
�~# Ak"$ @@  E
   ( !  B 7  AqE
   )!  )!

 � )! ) !
@A - ȚBAF
 A A: ȚBA  7��BA  7��B Aj$ 
 
{# Ak"$ @ E
  Aj     (  (
!   ("6   A  Aq"6  A   6  Aj$ 
A  �A  �A��� A2� 
{@  ( "AF
 @ E
   ( AtA�
@  (
"E
   ( AtA�
@  ("E
   (
 AtA�
  ($"E
   (( AtA�
y# Ak"$ @ E
  Aj    (
  (
!   ("6   A  Aq"6  A   6  Aj$ 
A  �A  �A��� A2� 
�# Ak"$ @  ( "("AqE
  ( !  Av6  6  A���   (  (" -   - 	� 
 A6    6
 A���   (  (" -   - 	� 
r# Ak"$ @ E
  Aj    (
  (
!   ("6   A  Aq"6  A   6  Aj$ 
A  �A��� A2� 
y} ("A���q!  * !@ A����q
 @ �"C�Z`
  C    \ C��8]q
    A GA7
   A GA .
   A G /)
�| ("A���q!  + !@ A����q
 @ �"D ��7y�ACf
  D        b D-C
��6?cq
    A GA5
   A GA -
   A G /%
k# Ak"$   ( !A ! @ Aj  jAj Aq- ��A:    Aj!  Av"
 
 AAڏ� A Aj  jAjA   k2!  Aj$   
k# Ak"$   ( !A ! @ Aj  jAj Aq- ܏B:    Aj!  Av"
 
 AAڏ� A Aj  jAjA   k2!  Aj$   
m# Ak"$  Aj  ( "  ( At"A AK"AA�@ (AG
  ( (
� 
 (!   6    6 Aj$ 
m# Ak"$  Aj  ( "  ( At"A AK"AA�@ (AG
  ( (
� 
 (!   6    6 Aj$ 
m# Ak"$  Aj  ( "  ( At"A AK"AA�@ (AG
  ( (
� 
 (!   6    6 Aj$ 
m# Ak"$  Aj  ( "  ( At"A AK"AA
�@ (AG
  ( (
� 
 (!   6    6 Aj$ 
n# Ak"$  Aj  ( "  ( At"A AK"AA� �@ (AG
  ( (
� 
 (!   6    6 Aj$ 
m# Ak"$  Aj  ( "  ( At"A AK"AA�@ (AG
  ( (
� 
 (!   6    6 Aj$ 
m# Ak"$  Aj  ( "  ( At"A AK"AA�@ (AG
  ( (
� 
 (!   6    6 Aj$ 
~|# Ak"$ @@@@  (   
  +! A:    9

  )! A:    7

  )! A:    7
   �!  Aj$   
q@  ( " A
j( "E
 @  Aj( "( "E
    
 ("E
    (�
@  AF
     (Aj"6 
   AA�
k# Ak"$ @ E
  Aj    (
  (
!   ("6   A  Aq6  Aj$ 
A  �A  �A��� A2� 
l# Ak"$ @ E
  Aj    (
    - "6   (
A  6  A  - 	 6  Aj$ 
A  �A��� A2� 
|@@  A�I
   �o&A (��B
A A6��B  A (��B"I
   k" A (��BO
A (��B  AtjA (��B6 A   6��BA A (��BAj6��B

 
i# Ak"$  Aj  ( "  ( At"A AK"�@ (AG
  ( (
� 
 (!   6    6 Aj$ 
c# A0k"$   6
  6   �  �
 A
�B � Aj��7( A
�B � Aj��7 A���  A j�! A0j$  
c# A0k"$   6
  6   �  �
 A
�B � Aj��7( A
�B � Aj��7 A��  A j�! A0j$  
j# Ak"$ @ E
  Aj   (
    - "6   (
A  6  A  - 	 6  Aj$ 
A  �A��� A2� 
f# Ak"$ @ E
  Aj     (  (
!   ("6   A  Aq6  Aj$ 
A  �A��� A2� 
f# Ak"$ @ E
  Aj     (%  (
!   ("6   A  Aq6  Aj$ 
A  �A��� A2� 
f# Ak"$ @ E
  Aj     (#  (
!   ("6   A  Aq6  Aj$ 
A  �A��� A2� 
f# Ak"$ @ E
  Aj     (  (
!   ("6   A  Aq6  Aj$ 
A  �A��� A2� 
f# Ak"$ @ E
  Aj     (  (
!   ("6   A  Aq6  Aj$ 
A  �A��� A2� 
f# Ak"$ @ E
  Aj     (!  (
!   ("6   A  Aq6  Aj$ 
A  �A��� A2� 
c# Ak"$ @@@@  E
   Axj"   ( Aj"6    6
 
 A
j�

� 
 E

 Aj$ 
A��� A?� 
e# Ak"$ @ 
 A��� A2� 
 Aj  (  (
!   ("6   A  Aq"6  A   6  Aj$ 
d# Ak"$ @ E
  Aj    (
  (
!   ("6   A  Aq6  Aj$ 
A  �A��� A2� 
hA!@@  A�I
   A��I
  A��8F
   A��GjA� I
   A��GjA�I
   A��DjA��I
   A��@jA��I!
 
  cAs
b# Ak"$ @ E
  Aj   (
  (
!   ("6   A  Aq6  Aj$ 
A  �A��� A2� 
m@@@@@  - 
  
  ( A����O
  (E
   Axj" ( Aj"6  E
  A: 
  �

A��� � 
  A: 

 
b@@  A|j( "Axq"AA Aq" jI
 @ E
   A'jK

  1
A��� A.A��� � 
A��� A.A��� � 
A !@@@@@  Av"Ajj 
  A�-F!

  A�� F!

 
  A�q- ��A!

  A�q- ��AAqAv!
 Aq
\# A k"$   6   6   6
  6 A� �B � Aj��7 A� �B � ��7A���  Aj � 
n @  
 A߀� A� 
@  ( A����M
 A��� A� � 
@  Axj( AG
  
C�̬?C���>  C���>]" C�̬?^C33�?�C{.>�
b@  
 A߀� A� 
@  ( A����M
 A��� A� � 
@  Axj( AF
 A !@ AK
    A
lj(X!
 
 
[@@@   (   ("kM
     AA�  (!

 E

 E
   ( j  �
  
    j6A 
W@   (   ("kM
     AA�  (!
@ At"E
   ( Atj  �
  
    j6
N~@@ A� q
  E
 A  k��  �"��!  �!

  ��!B !
   7    7
N~@@ A� q
  E
  �"� A  k���!  �!

  ��!B !
   7    7
S@  ("  ("O
   ( !@  j-  "A"F
 A� F
 A I
   Aj"6  G
 
W@@@   (   ("kM
     �  (!

 E

 E
   ( j  �
  
    j6A 
Q# Ak"$  Aj (  ("  (Aj"  I (
!   (6    6 Aj$ 
O~# A k"$   6
   6 A
�B �" Aj��7   A
j��7A���  Aj � 
Q# Ak"$ @@  (
E
   !

 Aj A
j�   ( (
�!  AA�
 Aj$  
P# Ak"$  A : �@AA�"
 AA� 
   Aj�7    �7 AA� Aj$ 
L# Ak"$  Aj  (
  ("   (Aj"    I  ( (
�!  Aj$   
JA !@ E
 @@  -  " -  "G
  Aj!  Aj! Aj"E

 
  k!
 
L@  ( "E
    ("At"  Aj" �@ E
   A�
  ( " A�I
   �
L@  ( "E
    ("At"  Aj" �@ E
   A�
  ( " A�I
   �
E @@ A	I
    W!

  
!
@ E
  A|j-  AqE
   E
  A   �
 
 
I# Ak"$  Aj (  ( (  ( (
�!  A:     6 Aj$ 
I# Ak"$  Aj (  ( (  ( (
�!  A;    6 Aj$ 
I# Ak"$  Aj (  ( (  ( (
�!  A6    6 Aj$ 
G@  C���>  ��" �"AvA�q"A�K
 A����xA���| A�ju A� I q�! 
  
B# Ak"$   6   6  A�B � ��7A��  Aj�! Aj$  
B# Ak"$   6   6  A�B � ��7A���  Aj�! Aj$  
RA !A A (��B"Aj6��B@ A H
 A!A - ��B
 A   : ��BA A (��BAj6��BA!
 
H| ("A���q!  + !@ A����q
    A GA 5
   A G /%
B# Ak"$  Aj (  ( ( (
!   (6    6 Aj$ 
># Ak"$   Axj"   ( Aj"6    6
@ 
  A
j�
 Aj$ 
J (! ( !�@AA�"
 AA� 
  6  6   A��� 6   6 
D @  
 A߀� A� 
@  ( A����M
 A��� A� � 
@  Axj( AG
  
A
=# Ak"$  Aj  (
  (  (  ( (
�!  Aj$   
=# Ak"$  Aj  (   (  (  ( (
�!  Aj$   
<# A k"$   6   6
 A;
  6  A
j6 Aj� 
;# Ak"$   6   6  A� �B � ��7A���  Aj � 
A�@AA�"
 AA� 
  6  6
   (6   ) 7  
= @  E
        ( 
A  �A  �A  �A��� A2� 
; @  E
       (
 
A  �A  �A  �A��� A2� 
= @  ( AF
    (  (�
 (  (  (
( " (   (F
;# Ak"$   6
  6   AjA���  A
jA���    � 
6 @ AF
     ( E
 A
@ 
 A 
     (

 
8# A k"$      
 ) !   )7   7  A j$ 
8# A k"$      
 )!   )7   7  A j$ 
7  ( " AjC@  AF
     (Aj"6 
   A�A�
4 @@ iAG
   A����x kK
   E
�   �"

 
 
9@ ("A���q
 @ A��� q
    m
   �
   �
6@  E
 @ ( "E
     
 ("E
     (�
4 @  E
       ( 
A  �A  �A��� A2� 
4 @  E
       ( 
A  �A  �A��� A2� 
4 @  E
       ( 
A  �A  �A��� A2� 
4 @  E
       (
 
A  �A  �A��� A2� 
0#Ak"$       & � �oA� Aj$
2 @  E
      (
 
A  �A  �A��� A2� 
2 @  E
      (
 
A  �A  �A��� A2� 
-# Ak"$  A� �B � Aj��7 A���    � 
1 Axj" ( Aj"6 @ 
  
   6  A��� 6 
+#Ak"$     & z �oA� Aj$
+#Ak"$     & { �oA� Aj$
+#Ak"$     & | �oA� Aj$
- @  E
       ( 
A  �A��� A2� 
- @  E
       (
 
A  �A��� A2� 
- @  E
       (7 
A  �A��� A2� 
- @  E
       (6 
A  �A��� A2� 
- @  E
       (1 
A  �A��� A2� 
- @  E
       (2 
A  �A��� A2� 
- @  E
       ( 
A  �A��� A2� 
- @  E
       (
 
A  �A��� A2� 
- @  E
       ( 
A  �A��� A2� 
- @  E
       (
 
A  �A��� A2� 
- @  E
       (, 
A  �A��� A2� 
- @  E
       (+ 
A  �A��� A2� 
-~# Ak"$   ) !   6
  7 Aj� 
'   ( ( " )   Aj)  (  AtkApjU
'   ( ( " )   Aj)  (  AtkApjT
+ @  E
      (
 
A  �A��� A2� 
+ @  E
      (
 
A  �A��� A2� 
+ @  E
      (
 
A  �A��� A2� 
) @  E
     ( 
A  �A��� A2� 
) @  E
     ( 
A  �A��� A2� 
&# Ak"$      (  ( Aj$ 
(# Ak" $   �  (   (  (  Aj$ 
$# Ak"$   6
   6 Aj� 
$           	r"
&
p
%# Ak"$    � (  ( Aj$ 
$# Ak"$    g (  ( Aj$ 
%# Ak"$    � (  ( Aj$ 
%# Ak"$    � (  ( Aj$ 
%# Ak"$    � (  ( Aj$ 
%# Ak"$    � (  ( Aj$ 
$# Ak"$    h (  ( Aj$ 
%# Ak"$    � (  ( Aj$ 
%# Ak"$    � (  ( Aj$ 
"          r"
 	&
q
  @ E
   � 
   6   6 
# @  -  
  A�� A:
 A�� A:
        r" & t
     -  A.Fr:   (  �
@  ( "AH
   ( A�
   (   (A (КB" A�     
! @ E
 A��� A9A��� � 
  A 6 
       r" & Q
       r" & u
@  ( "E
   ( A�
 @ A	I
    W
  
@  ( "E
   ( A�
 @  E
    � 
� 
 @  
  A�I
  �
    AtAr � 
  (  (  (   (F
o   !r" & 
o   !r" & 
 @ E
     �
   A )��A7  A )��A7 
   A )��A7  A )��A7 
   (     ((

 
   ( (  A (��B(  
        
   (    ((
 
   (    (( 
   (   ( �
      "
   (   ( �
   (   ( �
   (  (  �
 A   6��BA A6��B
   (   ( ,
   A��� 6   6 
    (   (�
    (   (:
   ( "   (
 
   % %  
     �
     ( �
     (
 
   A���   F
    � 
   A���   F
 A��� A#A��� � 
   A���   F
 A��� A+  � 
 A��� A3  � 
 A��� A�   � 
 A��� A�A��� � 
     %
    �
    �
    � 
 A��� A� 
  A��� A�
  A��� A�
    � 
    ) 7 
    � 
  A��� A�
  A��� A:
  A��� A :
     :
     
	    �
	    �
	    �
    
   � 
   � 
 A A: �B
	   A 6 
    
    
    @
    j
   K
 � 
   
   =
   <
   
  
 
  
 A 
 A 
 A+
 
�� A��� 
��                         	   attempted to take ownership of Rust value while it was borrowednull pointer passed to rustrecursive use of an object detected which would lead to unsafe aliasing in rustoasisXoasisZoasisRadiushighlandLakeXhighlandLakeZhighlandLakeRadiusislandLimitwaterLevelterrainSizeterrainSegmentsrockCountinitialPlantCountslice index starts at �
 but ends at � byte range starts at �
 but ends at �  index out of bounds: the len is � but the index is � �	 at line � column � start byte index �' is out of bounds for string of length � end byte index �' is out of bounds for string of length � range start index �" out of range for slice of length � range end index �" out of range for slice of length � string � invalid value: �
, expected � invalid type: �
, expected � min > max. min = �, max = � $min > max, or either was NaN. min = �, max = � assertion `left � right` failed
  left: �
 right: � assertion `left � right` failed: �
  left: �
 right: � Invalid world_config.json: � �: � /cargo/registry/25cdd57fae9f0462/hashbrown-0.17.1/src/raw.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/num/imp/flt2dec/strategy/grisu.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/slice/sort/shared/smallsort.rs src/mesh_opt.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/alloc/src/fmt.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/num/imp/diy_float.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/std/src/sys/sync/rwlock/no_threads.rs /home/runner/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_json-1.0.154/src/error.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/slice/memchr.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/str/pattern.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/num/imp/flt2dec/strategy/dragon.rs src/terrain.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/num/imp/bignum.rs /home/runner/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/js-sys-0.3.107/src/futures/jspi.rs src/foliage.rs /home/runner/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_json-1.0.154/src/de.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/fmt/mod.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/str/mod.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/alloc/src/raw_vec/mod.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/num/imp/flt2dec/mod.rs /home/runner/.cargo/registry/src/index.crates.io-1949cf8c6b5b557f/serde_json-1.0.154/src/read.rs /cargo/registry/25cdd57fae9f0462/dlmalloc-0.2.14/src/dlmalloc.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/num/f64.rs /rustc/20ddd01716a87c0fcf06ae4752d85a4abc15bcdf/library/core/src/num/f32.rs floating point `�` 
character `�` 	integer `�` 	boolean `�` missing field `�` duplicate field `�` start byte index �& is not a char boundary; it is inside � (bytes �
 of string) end byte index �& is not a char boundary; it is inside � (bytes �
 of string) �
 (os error �) z    H      z    X      z    Y      z    ^   #   z    [   #   �
 K   �  	   �
 K   k  	   internal error: entered unreachable codeP ^   �  "   P ^   �  &   A    �  !   A    �     A    �     A    �  1   A    �  '   A    �  '   A    �  "   A    �  &   A    �      A    �  0   A    E  1   A    G  (   A    J  -   A    N  ,   A    O  ,   A    P  ,   A    U  3   33s?���?  @��L@  �@��L@���@ffA  PA���?   @fff@  �@33�?��
@��L@�̌@A    k     A    l     A    m  "   A    &  #   A    G     {
  "oasisX": 60.0,
  "oasisZ": -60.0,
  "oasisRadius": 26.0,
  "highlandLakeX": -160.0,
  "highlandLakeZ": 140.0,
  "highlandLakeRadius": 32.0,
  "islandLimit": 450.0,
  "waterLevel": -0.35,
  "terrainSize": 1200.0,
  "terrainSegments": 128,
  "rockCount": 140,
  "initialPlantCount": 24
}
 z    �     z    �     z    �     z    �         e          e          h          h            �?        M   
       G   
       >          �         �         �         �  
       �         �         �  "       �          �         �         �         �  2       �  '       �  '       �         �         �         �  !       �         �  !       �  !       �         �         �  
       �         �         4         5         6         �          �          �          �          �          �   (         )       �          �          �          �          �          �          �   #       �          �          �          U   
       W   
   �	 `        �	 `   $  >   �	 `      3   �	 `   *  :   � O   �     � O   �     nullassertion failed: self.is_char_boundary(new_len)�	 `   �     �	 `   �  =   �	 `   �  E         �?      $@      Y@     @�@     ��@     j�@    ��.A    �cA    �חA    e��A    _�B   �vH7B   ��mB  @�0�B  �
ļ�B  4&�k
C ��7y�AC �؅W4vC �Ngm��C =�`�X�C@��x
�DP����KD��M���D�J��-�D���yCx�D�(,*� E52���TE���qىE�/�'�E!����1�Eꌠ9Y>)F$���_Fn����F��F"��F|����F�M�raB3G� y��hGiWC��G��*���G
J��H�\��)c=H�7�]rHa���x��Hy��ֲ�HL}�Y��I�\C�kFI�3T�|I\���'��Isȡ�1��I�:�~^J�d~�QJ���v�a�J0}�G��J>n�ll��J�����$KA�j�ZK�=P�1P�KM�Z>d�KW`��M}�Km�n��/LD�����cL��
^�L�p�u
�L�af�irM��?�O8Mr����bnMG�9���Mz��)��M��:Ft�
Nd��ȋBN=��ֺ.wN
9��i��N�C���
�N���u��O��I�LLO�֯�O����O[��п��O����E!P/'�%�UP_��Q���P�6���PbD���P{U�[*QmU��x`Q�*4V��Qz5��߼�Ql�X�
 R��.��4R9��mr"iR�Y)	k�R
عe��R$N(���S�a򮌮>S
}W�-sSO\��]��Sc��bu��S
p�]	�T%L9��hGT.����B}T}Ô%�I�T\��n��Tsq��
�
U�F���QU�`��R�U�
xӫ�U?+d�p�U�5=��%VN��=@[V�ҟ&�V���G0J�V=:�Y���Vf$���0W��&s�dW�����W����)>�W�]3s�MXk5 �!a9X�B �i�oX�)�8�ӣX*4�����X5AHx�Y�(-��\CY�r��%4xY��v/A�Y��i���Y?���ZO����MZ2
0�Hw�Z~$|7�Z�-[b��Z��XC}"[�;/���V[�
;�C-�[���SJ��[= ��\�[M��"4�+\0IΕ�2a\|�A�H�\[R���\ysK�p� ]WP�M�4]m�H�=j]Į]-�f�]u�8W��]a�m�	^�|M$D@^��`-Ut^��x��^W�UH�^��P.5�_[��y�pH_r�]��~_'�:���_�_	k���_���EW�
`�R��V�R`�'�.�N�`��(:W"�`�Y�v5�`��o%��&a���.�s\ax}?�5ȑa�\�,C:�a
4�����a� �z�]1b� ���eb� ��
"�b� �_S��b���7�2cϢ�ER:c���k��pc2g�Fx��c�@BXV��c�h)�5,d���tC7Ddx�0REydV�fY��d6
6����dC�C�u�esTN��Ne����G�e��1e�eax~Z��e=
����"f
β�̈Wf��_��j�f�����b�f8�j���f�D�}�,g�J#���ag�
�Z�q�g�$��
�gwWӈhה�,�5h
:�7�ekhHD�b��hZս��g�h�J�zg�
i�N���@iZb���ti�:�
� �i�D�h�T�i
V�B�ij�kz��IjsYH �j�7-4�j
��8��jL��%k0V(��wSk�k21U�k���j�k*do^��k5=
6~�'l�
��]�]l��8����l���@�4�l7���#�l#s�:V!2m�OBɫ�fm�㒻T�mp�;5���m
±!n�r-3
�;n�g��RJqn���眥n�a�}!�n,}���ov�k*:Eo���bzo=$qE}�o�m͖��o\Ȁ��p�9}�UPpC��D� �pT��&)�p�4�os�p� �%�#qVA1/�XqkY�����q��z�42�q܍���qS�r�-r��C��br�����n�r�1��{J�r
_|s�Ns�v[�0�6s�Tr��ls�t�"��sRy��X�s��W�
�
t���quAtztU��ut����G�tc��2�
�t<�s�Ou
�P�ԣJugm�
e��u�wN�ϴu�����u��L�~B v�>�X
STv/N���g�v�azj���v}��+��vZ�/�v�(wp��-T_w&2��b�w�~�Ù:�w\��4@I�w��!��2x��T):�gx�0�����xg^Jp5|�x�\�By�3t�<y1��/L
ry=Ȓ;���yMzw
�4�yp��f��z�W-�;	Fzo�8`��{zel#|67�zG,��z^Y�!E�{ۗ:5��P{�=���{F�+��D�{L8��
k�{_z�΅$|��FB�Y|�T�k��|8*�ƫ
�|��s�V
�|��f�P/};��k�c}
=!�w�}L�)\Ȕ�}���9�
~�u �<�7~� �K�m~�[@JO��~�r�
�T�~���*
�قnQ:B)�#���v3t�<{�������������������������������������������������������������������������������������������������������          	 ��������������
 
 
 
   ����������������������������������������������������
 
 
 
   ������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������     0 @ P ` p � � ��������������� � � � � � ����������������������������������������������������� � � � � � ������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������������ at line     a   �  !    a   �  
    a     !    a   
  *    a     ,    a     	   EOF while parsing a listEOF while parsing an objectEOF while parsing a stringEOF while parsing a valueexpected `:`expected `,` or `]`expected `,` or `}`expected identexpected valueexpected `"`invalid escapeinvalid numbernumber out of rangeinvalid unicode code pointcontrol character (\u0000-\u001F) found while parsing a stringkey must be a stringinvalid value: expected key to be a number in quotesfloat key must be finite (got NaN or +/-inf)lone leading surrogate in hex escapetrailing commatrailing charactersunexpected end of hex escaperecursion limit exceeded�	 `   w     �	 `   �     inf-infNaN  � O   0  9   � O   �  $                                       e-324  e-323  e-322  e-321  e-320  e-319  e-318  e-317  e-316  e-315  e-314  e-313  e-312  e-311  e-310  e-309  e-308  e-307  e-306  e-305  e-304  e-303  e-302  e-301  e-300  e-299  e-298  e-297  e-296  e-295  e-294  e-293  e-292  e-291  e-290  e-289  e-288  e-287  e-286  e-285  e-284  e-283  e-282  e-281  e-280  e-279  e-278  e-277  e-276  e-275  e-274  e-273  e-272  e-271  e-270  e-269  e-268  e-267  e-266  e-265  e-264  e-263  e-262  e-261  e-260  e-259  e-258  e-257  e-256  e-255  e-254  e-253  e-252  e-251  e-250  e-249  e-248  e-247  e-246  e-245  e-244  e-243  e-242  e-241  e-240  e-239  e-238  e-237  e-236  e-235  e-234  e-233  e-232  e-231  e-230  e-229  e-228  e-227  e-226  e-225  e-224  e-223  e-222  e-221  e-220  e-219  e-218  e-217  e-216  e-215  e-214  e-213  e-212  e-211  e-210  e-209  e-208  e-207  e-206  e-205  e-204  e-203  e-202  e-201  e-200  e-199  e-198  e-197  e-196  e-195  e-194  e-193  e-192  e-191  e-190  e-189  e-188  e-187  e-186  e-185  e-184  e-183  e-182  e-181  e-180  e-179  e-178  e-177  e-176  e-175  e-174  e-173  e-172  e-171  e-170  e-169  e-168  e-167  e-166  e-165  e-164  e-163  e-162  e-161  e-160  e-159  e-158  e-157  e-156  e-155  e-154  e-153  e-152  e-151  e-150  e-149  e-148  e-147  e-146  e-145  e-144  e-143  e-142  e-141  e-140  e-139  e-138  e-137  e-136  e-135  e-134  e-133  e-132  e-131  e-130  e-129  e-128  e-127  e-126  e-125  e-124  e-123  e-122  e-121  e-120  e-119  e-118  e-117  e-116  e-115  e-114  e-113  e-112  e-111  e-110  e-109  e-108  e-107  e-106  e-105  e-104  e-103  e-102  e-101  e-100  e-99   e-98   e-97   e-96   e-95   e-94   e-93   e-92   e-91   e-90   e-89   e-88   e-87   e-86   e-85   e-84   e-83   e-82   e-81   e-80   e-79   e-78   e-77   e-76   e-75   e-74   e-73   e-72   e-71   e-70   e-69   e-68   e-67   e-66   e-65   e-64   e-63   e-62   e-61   e-60   e-59   e-58   e-57   e-56   e-55   e-54   e-53   e-52   e-51   e-50   e-49   e-48   e-47   e-46   e-45   e-44   e-43   e-42   e-41   e-40   e-39   e-38   e-37   e-36   e-35   e-34   e-33   e-32   e-31   e-30   e-29   e-28   e-27   e-26   e-25   e-24   e-23   e-22   e-21   e-20   e-19   e-18   e-17   e-16   e-15   e-14   e-13   e-12   e-11   e-10   e-9    e-8    e-7    e-6    e-5    e-4    e-3    e-2    e-1    e+0    e+1    e+2    e+3    e+4    e+5    e+6    e+7    e+8    e+9    e+10   e+11   e+12   e+13   e+14   e+15   e+16   e+17   e+18   e+19   e+20   e+21   e+22   e+23   e+24   e+25   e+26   e+27   e+28   e+29   e+30   e+31   e+32   e+33   e+34   e+35   e+36   e+37   e+38   e+39   e+40   e+41   e+42   e+43   e+44   e+45   e+46   e+47   e+48   e+49   e+50   e+51   e+52   e+53   e+54   e+55   e+56   e+57   e+58   e+59   e+60   e+61   e+62   e+63   e+64   e+65   e+66   e+67   e+68   e+69   e+70   e+71   e+72   e+73   e+74   e+75   e+76   e+77   e+78   e+79   e+80   e+81   e+82   e+83   e+84   e+85   e+86   e+87   e+88   e+89   e+90   e+91   e+92   e+93   e+94   e+95   e+96   e+97   e+98   e+99   e+100  e+101  e+102  e+103  e+104  e+105  e+106  e+107  e+108  e+109  e+110  e+111  e+112  e+113  e+114  e+115  e+116  e+117  e+118  e+119  e+120  e+121  e+122  e+123  e+124  e+125  e+126  e+127  e+128  e+129  e+130  e+131  e+132  e+133  e+134  e+135  e+136  e+137  e+138  e+139  e+140  e+141  e+142  e+143  e+144  e+145  e+146  e+147  e+148  e+149  e+150  e+151  e+152  e+153  e+154  e+155  e+156  e+157  e+158  e+159  e+160  e+161  e+162  e+163  e+164  e+165  e+166  e+167  e+168  e+169  e+170  e+171  e+172  e+173  e+174  e+175  e+176  e+177  e+178  e+179  e+180  e+181  e+182  e+183  e+184  e+185  e+186  e+187  e+188  e+189  e+190  e+191  e+192  e+193  e+194  e+195  e+196  e+197  e+198  e+199  e+200  e+201  e+202  e+203  e+204  e+205  e+206  e+207  e+208  e+209  e+210  e+211  e+212  e+213  e+214  e+215  e+216  e+217  e+218  e+219  e+220  e+221  e+222  e+223  e+224  e+225  e+226  e+227  e+228  e+229  e+230  e+231  e+232  e+233  e+234  e+235  e+236  e+237  e+238  e+239  e+240  e+241  e+242  e+243  e+244  e+245  e+246  e+247  e+248  e+249  e+250  e+251  e+252  e+253  e+254  e+255  e+256  e+257  e+258  e+259  e+260  e+261  e+262  e+263  e+264  e+265  e+266  e+267  e+268  e+269  e+270  e+271  e+272  e+273  e+274  e+275  e+276  e+277  e+278  e+279  e+280  e+281  e+282  e+283  e+284  e+285  e+286  e+287  e+288  e+289  e+290  e+291  e+292  e+293  e+294  e+295  e+296  e+297  e+298  e+299  e+300  e+301  e+302  e+303  e+304  e+305  e+306  e+307  e+308                                                          
}����_��rb�I�S
Oܼ���w�z����%�	6�=Ϫ���T�a��w
�u
���$j����%oD���z�
�Dk(sKw�j�b��2�
C�g�N�vE$���?�͓�A�"��V�y���xuRCk�DV4�AE���xk�
�
�kA�V�S�V�k��#���k6����췆��,9?
�������2��{O㥃��S̰?�����"\�$�X�h���@�Ѿ���6l7��¹	#-���DG����2(
ԫ�������lQ?2�
�;���Ѝ�g٧=�J����'D��wA��͙
��11�݃��CV@@R�
�>}�r%kf�5(Hf;�^��
��� eC2�@J�6V�c؂j@>Ծ�hN"�uO>����DwZ�ZS�
�6���q��U1(\Q�>��D[Z
���
�����
yX���f���r�9�M�nb�-@�s]Ώ�-!=
��
�h���
��4f�|r�#j�9��N����
N��DGC�� b�f��'�"������b ���K�ɦ���q���=`�?wo"|�����!M8�U�+�T���Hj`F�S*~���O���mB��Dt�.9zc%C1�S��U����X��=��'�~�U5y�c�5u|&��X4/�U�K�<%����o�����ˋ�#w"�����y�^F_uv�����
���
6]��I�{fg��΄�Y�y
�@�'᷂�X�7	�1�������
?��������j g�νߚ�����g�B` A�֋�$m\,���mSx@�I̮n�s���XHh���[ڞ�jPu�9�-^zy����BR��mx�������;Ӧ{����2��_`�d
���J
�&���;\�U����\o����J��
H��H�/�W��
`�&�$�ڔ;�Wζ]y<�X��=�v�$�ˢn�d
K�vTh�m���}�	�}�]/��
T]�L|]C5;����&�T���mJ�{Ě�p���	��A��5��ƌ
$g�bK��c��D�בv@�
�]Bc��y6V�M6���B��Y��+z�C��򝓲{[o>Z[�l��B���,��1r'�0��S��*x��P�N1J�<��(d$5V���6�^�F���6�w�������?n�Y{U�(�&t�~�W�ω�/��3O�H8oꖐ!v�]���?c�Z
����Skuz��m��M���(�YI�ӽ����`3�\ٻ��-qd�4�,9���Ϫ�My��g�A�wG�ܠ�U�����`I��,�Dr��Ć�9b���7]���"�u(
1�:�%˅t׋�k6�2c}�dq��Ө��1��]��M��S�������f-�b��g�{�$�c�r�`��=�ހ�m
�Y��GBx�
�Sa��t����RVfQp�[y͋�l'.�g��2Fq�k��Sۣ�
� 󗿗�φ��(�����}������Ͳ��"al]=�����_ W�kyc1��Ü�;t60���`�w���Ü�D�۾;��մ��D-HU�����-�J
M-�u���xF�\�]c�xZ�b��*�
4�4|�q����z�����M=��5]�W�F��	��Y`�t�׬��XҘ�K�?p8��+�#Tw�����'F�c{�,)Ud�BձL�;��wsj=�J�
_�� >�*�b�����r{�~T��5*�g8�C�#O�a��1������Ԕ�� �d~��8<<��Ӎ@���^p8G�
�E�H�P�$�v��ڍ�W	��$֭;���Ԩ����
ץL�
�
���L!�Lϟ^+ep�̇t�gi  �Gv;?����Ȅs�A ���)	�w�
���XR qh���U���yϴ�f@��q��Փ���0U@H�L��/ �8�'�|jPZ���;�����
���٦J0��F.D�c�
mJ��.>v�J���2N�Y����'D���)?����@(���0�T�|��Y�+ѹx��>ݔ��X0�t����20�:��<6Rj㡌?�������'���D�巧`�����^:�)ޥ�������H�tV֑f��!�d4[I��%�Οk�4� �
���;�iF�B��@OQ]=�
k�)X�Q*���
�������r����G��sۓ���Vieg!�Y��PҸ��,S�>�ih0sUr�sO���:�BA
��NdP#��������僥b}$l��9�J�F�E�r�]Ζ�K����2���kO��|���de2?/�n�Ur��a�ֽ��{S
ȅu�E��6__�,t��R�A���7�#8H,����Q;���,�Z��H�=���"��sM����_
Xf�������`>��ѷ�?�̨&���1���ϻ�RpIFw��ӛ��a՟3�����ȂS|n�����k�.�d�{ch
i���sƣz��=->!Q�a�N\�
����i���b
��OInH&��ޓ������ãۉZ�v:k\�m�
�uZF)��e	�3R��#X񗳻�Y�g��+�,.X�}�jt��@8H۔�
W�N�¨���PF��labM�f
�נ��
��� �w`�2�$^�.
�t�
���������V$���
�`��#�il�������ū����c�
�?�ʳ����ks��|����0���d|F����]���|����
,��k�:Bz��k���.�J��S�Ҙl��Dw`z�d�ط�{��q�J|l_b�rI�d�
G-]����:�ϛ�=
��y4�yx�����N�
�J�`�K�6��9QX*r�����
��C�(�e�N��>'��=z��2��)b"=s��)�f�
�_R?Z}5�&4*��c��&ϰ���R0�4`��ɵ�ݓ���g|�A8?,��C�x ����6)����
L��K�K�1���c����e^y�
}�e�5C��J��FM.�?��EN����KP9�ϛ��d���q/��^�pÂz�}�LZN�'sv]U&����N�o���j:�(��&⻋6U
����۲�����.���t�E+o�OFk�Ȓ�� ɋ
;˻��z�D7@�n�	��ܝ��Y�
j
B̶��T�W�-#J�F��deT���-�����"��G�~)p$w���V��+~xY6��v���Z�U<�N�Wk�w����#k
�"��ą��Y�����E�6�_�Su���������������&�½R֢R|�D��_I�F3m�K���-����-V
@�po��帟�ߦR�kP�L˲&���Ч�F�  ~/xs�$�^��(
�f Ԏ;V��-���2/� �r�k4y�
�˹��:�@+O���׷&�����I���6���2�$����-}��
C1]�?��ƻ
ry
=P��}t��_��*�ΗcL�u|�H���i���>�����"�RD�ha�έ[����A��g��ù?B�r���	k�`ŗ�gɟ���`�鸶� ����� T8>G#g$�h;���#)
�
v�6�!e�
r���Λ���pD�i>[����s�����0
���;H�w���Ho^+�Ʊ(�J����
6��8
2R� l
(���c��%_S��#Y��8Z~H�W7�y�H��Q���Z�-D"�'��e��lE1��k�����Xd˞�����6-��?/"=~Fr�w��������j�
�[꺔�R�̆�G阥�9�'��$b�Gט#?d����ҭ:�
쎉>���$0h�S+�Z��ꌤ�-<Bè_�11eU%��My���7�>_U���
例ػ��n�*��������j[�
�du��uRDZZ�E�.�����g������=Ķ{s�k`���MFUL
u�Z�(Ć�&<Lᗪ�e�Mq3��f0K��=ի{���?�)@���F�_��xۏ�3нrR��|���V�s�@Dm��f>����'vc���J�y ��Y�~�S|�R]
X�`U�qޝh�馴n
�
�b!q&��p������U�i
��"
�ŗ{`=;+*�\�jP|�}����[�z���B����`�w
��@�g��
Y7�8�U�7.�_�߈f/��Flk�⼺;1a��=;K�##wl��}9�
^��U"�S����!J��5��uu\T�
�T.�wA�P~Ғsi�$$�����
�݇w�ÿ-��d�DK�N^��Jbڗ<�>
�;�Z�a��нK'����ꊭ�캔9E�
���J����g��CK,�΁��p����1�^�_B��M�y�%�>;�5����0C�X�n
� ����S�n�ʋH~����t�}4U�d�^wڝXv%Ɲ�*�J6�Q��Ӯ���"���݃:R;uD���B5yr�j��'��� �m���<�u�,��� ��8c���$S�{�tP�
�^�������d弄���
��a��}J
��2l���1+]
��ϟCb.2�:I��62�w������	[�Mľ��泩�yh�.L٬�:�|
�
�K7��\	5�$�������S�KB.�o��e(ˈPo	̼��E.D��?���$�
��H�9�i����������M�ZDs����6A_p�00���
h1��a�w̫=|�6+
���Bz�Ք��Liv�2=�il��7����I�?�#�GG�ŧS
r3܀�+e�X�Ѩ�N@a��;�O��n��&1�
Zd
ףp=
ף�p=
ףp=����������������       �               �               �               �              @�              P�              $�             ���              ��             (k�             ��            @�C�            ���            *焑           �� �           �1�_�           ���           �.���          @v:k
�          �#Ǌ          b���x�         �z�&��         ��n2x��         �W
?h�         ������        ��@aQY�        ȥ���o�        : �'���        �	��x9?�       @�
�6���       P�Ng����       ��"�E@|o�       M��p+��ŝ       ��L67�      (l���V߄�      2�\l:�
�     @<��{Η�     �K �H�½�     Ԇ
�
�P�v�    �D1�P�?�    �U��%��O�    ��]�7�и��    �ʡZ�'ƫ�   @�=J��Cư���   �͜mo\�{�2~�   �# ������]�  ��,���n0��b/5�   �7
�E���=!�  4�"�&E֕C�)�  A+�p�L{�QF��� @_v�
<�$�+v؈ �j�i
��S �ﶓ� zEz
�h�髤8�Հ�֘E��rA�q�fc��PG�+ڦGQlN�@<
�$�g_����e��PK��m�A�����D�����!�z���Ǖh"��!�
j+R-��9��o�ːDv�����j�%p
����SG�6�E"�&'O��e�,Bb�֪����"��~���:MB����+����ާe����w�
3;L��/눟�U�cզ��Ix��%k�qk�<���
'�z�E9NF�V:��q�헬�����u����C�N���
��R='���1�c��K�c���L�
�$_E^�j�t>���6�9��u�D+�S��D]ȩdL����q���`J:
���1�F�U��݈���
�A���c��k��M�Xd��-�~<���슠p`�~��<T��
���Ȍ8eް�K)C_�%;�����ݾ����I���-�-�7Cxl2i5n��{9�.��T���I��ڇ�z���{�^t3���贙����q�=�(�i�#"�׬�
�h
�2�+֫*�
�ҐÐ�?
��e��ǃ��y��g&yR?V��ʸ�8Y��pW&ϫ	^��͆o^�&L�xa
�Z^���[1X�OT�9�w�uܠ!Ǳ=�aciL�q�m���8
�:�_:�JIxX�#�e@�H�{���-K�v�?(d
�b�
qB�
]Ĕ�O2�Х; e
�wet�yd�~�D�� _�j�h��
N���~�v�jE�¿~�!���?�������
��N�����;�JЕJrX��(aʩ]D��܎�En�*&r�<u꽓2�	-�X��,iM�V�_p&&<Y.��w��l�w
�/�oz���U���Gd���m
�?7���ߎ�^��A�$G�� �~��W�,���X�S���^=���7g�g)/l��X![��t� ��y��q����g����Y���pd�ڕ�� Ho�X���4A����	1��4>�Q�ԟY�FK����������p��l�2#�������k��E�k�0�S�
��F�ۄ�F�|��c�ged�n_��O�~�`?�~�OIw�m���83^��
U��
	��,ӿ��\c*�O������/s�s~�M���������g(
Q�5�FƸT�ၲe�	B��&B�|Z"_FiYW�Xi��xu37���/-����
d��R �k}�{x	�#�]�g�2c�PM�E��F6���@���� f����;��P��zBΨ?]�δ��ߌ��G��7�6l3o��#�٨��A]DG 
�
�l�*���tY�
�����C�/�h�7�ȇw�y��T��ØE��)�^T��
j�z����m)�
�4'�R�
fX_�����E���.��]�^]dB
�!�s��Cupv�~Ir����S
yJIji���E���hc�ۇ֒�P��ֶB<]�ҩE�ś[��[���E��#�
2���6h�
�hw�l��d#�D��&�
C��2v�ja5���I��D�ӨŹ��	b�l _��7h��zÇ��6dZ�k"!"���,�TII����k�*�l������=]���S5�Ǭ唔��o���:��B���9#w��x��r�i��nSv*�
��%��úJh���ь[��e�i]�_fX�~8��y/��az��?w/���JX������U���g�].���8σ�S*������\�*��a�{tZ��߈=9tau����q���Gѹ�]��V�7z���"���:�
�U�b���+��	`M1k�{W���_vI��
����~Z�}����A�s���X
��zdұȏ%�زnY�_����F޻�َ_�o�;��#�TX
H�{�%�J �,��j���V���(���ڔ�Q�+�"y����B]��D��(+EW�A��SJt�:5�u-/����\�����B�	.|]�|�ں�5a�i%�9�4���i~���C.�²ϻ�^�g��}�DK��a��xº��
�2����2si*�bd������(����u�{}x��5˲�>��DRs�\��a��d�j�:z
®k����E��[���r���E='W�T���c?�� <�K�x��T�6<Ϗ�(��ݧ�jW��
�������Q
��DmeC�Yxķ��%����Jd�ap��eF���
�]=�Yy
�"�W��U��
��ˇ�u����B$�	ξ�TS�ܷ/�Sm�
�.$*(�����m��h��Vyu����Di}n�UD�`ג������܁�7jU'9��p�{�S⻅b��C��F����xtm�����TfAX��' ���z8ji��Q.۞1��{��A"��������DZҪ��/<��&v�
�'��Uj�;
�t���#�q�VtubeǅIN�gV-��l����8��ae��(�ǅ�in��R���63ᜳ&E[��s4aF��`�BrM��]���'�x\ӛ� ��A����1Ζ3�B)�qR�uqg~A> �i�y��ӄ��b �Mh,�	X�h�x{�REa�75
.�����V�p��|�B�Ǽ���
@v`����]�����5�Г��j�R5���V�CMĸ���S!{�Z�Jp�z3zr�֨�Y���\L.Y�Ot
dp
��s�yo��b�>��ԅ��+�EV�݊�.�7J���6�+>�m���Ň
�7�̶��Ƞ��Ա
��"
@���
�YJ^M�K�
ж�%:0�ܵ��
��d�D.$~sީq��������\�]V�
�G_,�>�%tu�k��P�w�(N/�/�<���R�o���pk��{�
ܿ<�
UM�lcZ���
!�N�T��G<x\��u��q
�4���e���\S�٨
M�A�9|�
4�E�P�	H�
M� �+�2F�
�J�`]�hk��?�VM�
����B�
Ύf��`%6�x�郮Ҁ`Bk|+��0B�$Z���[�L���R
�0I�'��g�3��<D���|����}�@����.A�N��`�(�N���y���'*����Xˊ�׵�۱tgi��e��󦑙)��mʬ?�n̰���*�X
	�����ܔ����LK��ٜ�
=����d��JD��LLv��7��m�U��_�S���m!�aȄ,U��kt�����<�2wj�ۂ����
"3��?��#���J3��?��-��;��@��M�)�#��[
ǲQ�� >t�,4���x�T%k$�M��@���T�¶�� �У�r���)�s$�����ČV<�
t��-���q���e���ez|�/~������~��������1Vx���
�e�>"t*U�5k�\(3�_'����:�VF�s��7�h�*��,�W��Ѕ-C�iu+-���gj��s�)b);�B_��򘢏{����I�wqBv/?�s�!6�p
$��
�S����ӌ#���c]ɞ�@J286�H��|Y�{����>�C�ځ�o��
������(1����&�
��|�r}�c����ca/
����<�J��<g9;c���An�؅��Ղ���J�I�N��D�-K�+�Q�E��!�����E;�R����B�吻�
��bڸCb�;uj=�
������:x
g�
�E}aj��$�f�+�'��A�������-�`���QdһS8��si9��sx^�~cU4����#d{H
�_^�j�I�b�,=�Α�uk�S\��x�@�Av�)c᳹��
���)�;b� (�Dͽ��EcT3�ʺ)2ו@�Gy|��־ԩY�]H�̫��Ip��I0�tZ��V�h\�/j\�&�1�o�.�s�]�ُ]X��~��S�1�%�2��t.�U^��|>�o�?�0:��5_���(�ϧz^KD���[�cрyf�Q6^U�b2ü��@4��õjȧ���+GٍP���4c��Q�����O��ع� ^���3�V���nO�	�5��� G�/�
�bbL�B����X'a�'ͽ}����瘜x��
�8�,ݬ@�!��V��c
G�x�P]��t�l���X�
�RzR���C
�7�ϖ������T�%`���|$ �P�i *�.��G~��t�ґAT�W
3�L
G�
Q.G�R����?�嘡c����#w��X��D^/�g�Hv��	Ws?�5;����Qe��,O�K
���X^�~��aB�.����'����9��'zխc�����yt8Ǳ�Jټ"x��R7H�
o�·�
��"��ƣ�Jy©"�MPu8�A����3��Qa���_(�ׁ�3Ӽ������M"s�ǥ l�"���k���9� 
�4k"h�u���)/��@f� ���S
�o�:��	��ZI`h#`���^���K���[8B,8�
,���מ��rF�㴒���F�j¢l                                closure invoked recursively or after being dropped  � d   �   ,   � d   �       ;   <   =   >   null pointer passed to rustbyte arrayunit valueOption valuenewtype structsequencemapenumunit variantnewtype varianttuple variantstruct variantusizef64            H   I   J   .0  L   
      M   N   O             P   Q   R   S   T         U   V   W   X   \��_�����pl�a�$��=��E�Z�j�&$ˈ�assertion failed: psize >= size + min_overhead  Q
 @   �  	   assertion failed: psize <= size + max_overhead  Q
 @   �  
   Q
 @   M  
   rwlock overflowed read locks� ]      ,             Y   L   
      Z   rwlock has not been locked for reading  � ]   A   	   Hash table capacity overflow <   $   (   capacity overflow   G	 P   
      [   
      \   ]   ^              _   a formatting trait implementation returned an error when the underlying stream did not   H   �     Error                                                                                                                                                                                                                                                 &89
 <e;1

"�	
	

	


	

	

3	

:
%
 H$'$
%� )!9C V Y		

^

Y+F


*
,
>A


AM�<>+
+ &5	e
Q
!� 
  -8	~
Y
�PVg+^V	0 7	 ��<
8F
t
N
!7	
g
	>~
 
1 j&
  *3��

"{-X
/.�
1
$
+
%*�
$$(4

4
 	
*@,H	0!&82

	@ '
	6

PI73
3.
&
�*&8*&
	N$	D

5'	`
/>
;


&


\
H
�6&"E

:

�<dS


F.
HS
I
UX"
	-
 I,	
%
,
�)
U2
 f 
  c
 
   :  
Q


F
 :�[,K9@
	 $"_s
 3  	
  k
	
 � !.	t<�
 
2>

W	�UG
A
   P
 �6:>!p-
 : *�+���)L
 DL=�

4 ,d
%
�7
,	� 
�

8
(

	' 
G

�g                 p  -F
0e#
[
:			+;	* 7

:	
9

9:

;
	(7

:

9	

HQ
b
I7
$	f
  


@
	-u"v	�:
0A0
&
 88�
�@ �! �`  i 
 P �
&
,0$C
/3*�    �� (� A 
 F
1{6)
1=$>
4	_�9
	CUQ�Uje 	�
�
(	.
��RzHX 
4  
 ; ?Q
  . <
�
  72 d� = �� m `�� �    U 1  ��O	     � �1 P  1
 �     
` 0123456789abcdef           i   assertion failed: parts.len() >= 4assertion failed: buf.len() >= MAX_SIG_DIGITS-+NaNinf00.0e00E0assertion failed: buf.len() >= maxlen   �	 W   �  
   _ U   .   	   assertion failed: other > 0assertion failed: noborrow   � R   �     assertion failed: digits < 400000000000000000000000000000000000000000000000000000000000000000entity not foundpermission deniedconnection refusedconnection resethost unreachablenetwork unreachableconnection abortednot connectedaddress in useaddress not availablenetwork downbroken pipeentity already existsoperation would blocknot a directoryis a directorydirectory not emptyread-only filesystem or storage mediumfilesystem loop or indirection limit (e.g. symlink loop)stale network file handleinvalid input parameterinvalid datatimed outwrite zerono storage spaceseek on unseekable filequota exceededfile too largeresource busyexecutable file busydeadlockcross-device link or renametoo many linksinvalid filenameargument list too longoperation interruptedunsupportedunexpected end of fileout of memoryin progresstoo many open filesinput/output errorother erroruncategorized error � O   �     � O   �     � O   �     � O   �  (   � O   �     � K   �     called `Option::unwrap()` on a `None` value==!=matches00010203040506070809101112131415161718192021222324252627282930313233343536373839404142434445464748495051525354555657585960616263646566676869707172737475767778798081828384858687888990919293949596979899. u P   �   	   u P   �   
   attempt to divide by zeroattempt to calculate the remainder with a divisor of zero  j   k   l   assertion failed: !buf.is_empty()   �	 W   �      assertion failed: buf[0] > b'0' �	 W   �      �	 W   �      �	 W   	     �	 W   
     eEe-E-  x  0  `I��`(`-*$ 7t+`<�,�<�� =,��C��`Dn� K���K7!N�#a[D%!��&a��/��V4���C!�GFa� a�� h��9j�@m!�ی���a��!�)�����a� ��� ������F�a���a���a��ڡ� �ᙐ������q��� �������X���  ��B��b��΢����^�"� �b�
���  ��Kõz4� �#�@�C���c�����   �  �` ]� 
 `�, +*0�+o�`,��,
��- � 6��`6��6
!7$
�7�a9/�9�
!K@4�S
a!U�j�UOo!V���V ϡW'��W �aX �![��\��a^���^  n`��`O  
` _� �� 
  d1� �`���sѡ  � . _   �` `
 ��� �!04���!s�a �� �user-provided comparison function does not correctly implement a total order� _   V     �E=������    �ƚ��p�����    Oܼ���w�����    
�kA�V����    <���Ѝ,���    ��U1(\Q�F���    �ɦ���q�a���    ˋ�#w"��{��    mSx@�I̮��
�    Wζ]y<����    7V�M6����
�    O�H8oꖐ��$�    �:�%˅t� �,�    �����φ��4�    �*�
4�5�<�    ��5*�g8�P�D�    ;?����Ȅk�L�    ���'D�Ņ�T�    ��%�Οk���\�    ��b}$l�ۺ�d�    ��_
Xf����l�    &��ޓ�����t�    ��������
�|�    �J|l_b�%���    S0�4`���?���    U&����N�Z���    �~)p$w��t���    ��帟�ߦ����    �}t��_������    ϛ���pD�����    k��������    �11eU%������    �{���?����    ;+*�\�.���    Ӓsi�$$�I���    � ���c���    ��d�~���    ̈Po	̼�����    ,e�X�ѳ���          @���         �����
       b���x�      �	��x9?�
 
     ��{Η�8 $     p\�{�2~�S ,     h�髤8��m 4     E"�&'O�� <     '���1�c�� D     ��Ȍ8eް� L     �e��ǃ� T     �
qB�
]�� \     X��,iM�
d     �pd��'l     Jw�m�Bt     �k}�{x	�\|     w�y��T�w�     �ś[��[���     =]���S5Ȭ�     ����\�*���     �_����F���     %�9�4���     \���r����     ξ�TS�ܷ1�     �A"����L�     �x\ӛ� �f�     �S!{�Z���     :0�ܵ���     ���\S�٨��     <D���|����     D��LLv���     �@���     ,�W���     )1����;
    �
�����U    )�;b� (�p
    �ϧz^KD��$    -ݬ@�!��,    ��D^/�g��4    A����3��<    �㴒���D    �wߺn���L    assertion failed: d.mant > 0C b   �     assertion failed: d.mant < (1 << 61)C b   �     C b   �     C b         C b   5     C b   8  	   C b   n  	   C b   �      assertion failed: d.minus > 0   C b   �      assertion failed: d.plus > 0C b   �      C b   �      assertion failed: d.mant + d.plus < (1 << 61)   C b   �      C b   
     C b     	   C b   B  	   assertion failed: d.mant.checked_sub(d.minus).is_some() C b   �      assertion failed: d.mant.checked_add(d.plus).is_some()  C b   �       c   -      c   .      c   /      c   �  $    c   �  /    c   �      c   �  
    c   n  "    c   1      c   0      c   �       c   �       c   �       c   �       c   �   	    c   
  
    c   $      c   �       c   �         
   d   �  '  �� @B ���  �� ʚ;�o�#   �ﬅ[Am-�  j�d�8n헧���?�O >�.	���8/�t#������ڰͼ3�&�N  |.�[�Ӿr��؇/�P�kpnJ�ؕ�nq�&�fƭ$6
Z�B<T�c�sU���e�(�U��܀��n����_�S C b   �  &   C b   �  &   C b   �  &   ..0x0123456789ABCDEFfalsetrue   � K   �
  &   � K   �
     RefCell already mutably borrowedRefCell already borrowed[z ]z _z  

&8




�v �v �v �v  w w #w 5w Bw Pw ew qw |w �w �w �w �w �w �w 4x Mx dx px yx �x �x �x �x �x �x �x �x 
y y (y >y Sy ^y ty �y �y �y �y �y   �?  �?    ���5     �?            ��� DNn �) �W' �4� b�� <�� A�C cQ� �ޫ �a� :n$ �MB I� 	�. 
�� �
� )�
 �>� �5� D�. �� �&p A~_ ֑9 S�9 ��9 �_� (�� �; ��� � /� 
Z� mm �~6 	�' FO� �f? -�_ �'u ��� ={� �9 �R� �k� �_ ]� 0V {�F �k  �� 6�� �
 ^a� � ��e �_ �@h ��� 'sM 1 �V ɨs {�` k��        @�!�?    -Dt>   ��F�<   `Q�x;   ���9   @ %z8   �"��6    
�i5O�ag��?-DT�!�?����
s�?-DT�!�?�e/"+z<\3&��<���z�p<\3&��<-DT�!�?-DT�!��!3|�@�!3|��               �-DT�!	@-DT�!	� A��� 
�@                                                                                                                                                                                                                                                                                                                                                                                                                                                                             �  �{  ��name dino_wasm_core.wasm��� I<js_sys[173b2b1834468215]::Float32Array>::set::__wbg_set_06b83ca632e9a5b3Ywasm_bindgen[5a2380350bab5903]::__wbindgen_throw::__wbg___wbindgen_throw_4c88d8bf264fd984uwasm_bindgen[5a2380350bab5903]::__wbindgen_copy_to_typed_array::__wbg___wbindgen_copy_to_typed_array_680b191e71920dc11Ref(Slice(F32)) -> NamedExternref("Float32Array")Ref(String) -> Externref4<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>::newKcore[6a51abefd5362b2]::num::imp::flt2dec::strategy::dragon::format_shortest�core[6a51abefd5362b2]::slice::sort::unstable::quicksort::quicksort::<(u32, usize), <[(u32, usize)]>::sort_unstable_by_key<u32, dino_wasm_core[5c3f6ffcdd85fe80]::mesh_opt::try_thin_foliage_components::{closure#0}>::{closure#0}>	B<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>::simplify_env_mesh
?dino_wasm_core[5c3f6ffcdd85fe80]::mesh_opt::run_clustering_pass
Hcore[6a51abefd5362b2]::num::imp::flt2dec::strategy::dragon::format_exact
Tcompiler_builtins[be8bb625fb862959]::math::libm_math::rem_pio2_large::rem_pio2_large
a<dlmalloc[a925a4162214e278]::dlmalloc::Dlmalloc<dlmalloc[a925a4162214e278]::sys::System>>::malloc>dino_wasm_core[5c3f6ffcdd85fe80]::terrain::build_terrain_chunk/serde_json[962451deae530674]::error::make_errorF<f64 as zmij[59a63014625c5da4]::private::Sealed>::write_to_zmij_bufferNcore[6a51abefd5362b2]::num::imp::flt2dec::strategy::grisu::format_shortest_opt7<core[6a51abefd5362b2]::str::pattern::StrSearcher>::newiserde_json[962451deae530674]::read::parse_unicode_escape::<serde_json[962451deae530674]::read::SliceRead>@compiler_builtins[be8bb625fb862959]::math::libm_math::powf::powfHcompiler_builtins[be8bb625fb862959]::math::libm_math::rem_pio2::rem_pio2B<serde_json[962451deae530674]::read::SliceRead>::position_of_index/core[6a51abefd5362b2]::str::slice_error_fail_rtBcompiler_builtins[be8bb625fb862959]::math::libm_math::hypot::hypotEcore[6a51abefd5362b2]::num::imp::flt2dec::strategy::dragon::mul_pow10>compiler_builtins[be8bb625fb862959]::math::libm_math::fma::fmaM<dino_wasm_core[5c3f6ffcdd85fe80]::foliage::WorldProps>::resolve_collision_3d
p<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::peek_invalid_type
Kcompiler_builtins[be8bb625fb862959]::int::specialized_div_rem::u128_div_rem
C<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>::cull_props_frustum@compiler_builtins[be8bb625fb862959]::math::libm_math::sinf::sinf @compiler_builtins[be8bb625fb862959]::math::libm_math::cosf::cosf!N<dino_wasm_core[5c3f6ffcdd85fe80]::foliage::WorldProps>::sample_support_height"(__rustc[488137f9e312a25f]::__rdl_realloc#1core[6a51abefd5362b2]::str::count::do_count_chars$C<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>::build_minimap_rgba%Gcore[6a51abefd5362b2]::fmt::float::float_to_decimal_common_exact::<f64>&�<hashbrown[1512219769049566]::raw::RawTable<(u128, ())>>::reserve_rehash::<hashbrown[1512219769049566]::map::make_hasher<u128, (), std[99852f0363dbaf25]::hash::random::RandomState>::{closure#0}>'�<hashbrown[1512219769049566]::raw::RawTable<(u64, u32)>>::reserve_rehash::<hashbrown[1512219769049566]::map::make_hasher<u64, u32, std[99852f0363dbaf25]::hash::random::RandomState>::{closure#0}>(:dino_wasm_core[5c3f6ffcdd85fe80]::foliage::push_shore_ring)Gcore[6a51abefd5362b2]::fmt::float::float_to_decimal_common_exact::<f32>*Kcore[6a51abefd5362b2]::num::imp::flt2dec::strategy::grisu::format_exact_opt+B<hashbrown[1512219769049566]::raw::RawTableInner>::rehash_in_place,/<str as core[6a51abefd5362b2]::fmt::Debug>::fmt-Ncore[6a51abefd5362b2]::fmt::float::float_to_exponential_common_shortest::<f64>.Ncore[6a51abefd5362b2]::fmt::float::float_to_exponential_common_shortest::<f32>/k<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::parse_number0?<core[6a51abefd5362b2]::num::imp::bignum::Big32x40>::mul_digits1_<dlmalloc[a925a4162214e278]::dlmalloc::Dlmalloc<dlmalloc[a925a4162214e278]::sys::System>>::free25<core[6a51abefd5362b2]::fmt::Formatter>::pad_integral3?<serde_json[962451deae530674]::read::SliceRead>::skip_to_escape4G<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>::resolve_entity_pose_3d5Jcore[6a51abefd5362b2]::fmt::float::float_to_decimal_common_shortest::<f64>6<dino_wasm_core[5c3f6ffcdd85fe80]::mesh_opt::copy_raw_buffers7Jcore[6a51abefd5362b2]::fmt::float::float_to_decimal_common_shortest::<f32>8ccompiler_builtins[be8bb625fb862959]::math::libm_math::support::modular::linear_mul_reduction::<u64>9b<std[99852f0363dbaf25]::hash::random::DefaultHasher as core[6a51abefd5362b2]::hash::Hasher>::write:,<core[6a51abefd5362b2]::fmt::Formatter>::pad;p<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::parse_exponent[1]<>compiler_builtins[be8bb625fb862959]::math::libm_math::cos::cos=>compiler_builtins[be8bb625fb862959]::math::libm_math::sin::sin>=dino_wasm_core[5c3f6ffcdd85fe80]::terrain::get_terrain_height?<<core[6a51abefd5362b2]::fmt::Formatter>::pad_formatted_parts@@compiler_builtins[be8bb625fb862959]::math::libm_math::fmod::fmodA�<core[6a51abefd5362b2]::marker::PhantomData<usize> as serde_core[d8e2f7181b74ed24]::de::DeserializeSeed>::deserialize::<&mut serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>B=<core[6a51abefd5362b2]::num::imp::bignum::Big32x40>::mul_pow2CVcore[6a51abefd5362b2]::ptr::drop_glue::<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>D><core[6a51abefd5362b2]::fmt::Formatter>::write_formatted_partsEl<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::parse_decimalF!core[6a51abefd5362b2]::fmt::writeG<char>::escape_debug_extHaserde_json[962451deae530674]::read::parse_escape::<serde_json[962451deae530674]::read::SliceRead>Id<serde_json[962451deae530674]::read::StrRead as serde_json[962451deae530674]::read::Read>::parse_strJS<dino_wasm_core[5c3f6ffcdd85fe80]::terrain::TerrainHeightfield>::sample_mesh_heightKg<serde_json[962451deae530674]::read::SliceRead as serde_json[962451deae530674]::read::Read>::ignore_strLZ<serde_core[d8e2f7181b74ed24]::de::Unexpected as core[6a51abefd5362b2]::fmt::Display>::fmtM[<core[6a51abefd5362b2]::ops::range::Range<usize> as core[6a51abefd5362b2]::fmt::Debug>::fmtNm<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::ignore_integerOo<hashbrown[1512219769049566]::map::HashMap<u128, (), std[99852f0363dbaf25]::hash::random::RandomState>>::insertPl<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::parse_integerQ"worldengine_get_chunk_layer_boundsRh<dlmalloc[a925a4162214e278]::dlmalloc::Dlmalloc<dlmalloc[a925a4162214e278]::sys::System>>::dispose_chunkSm<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::parse_exponentTp<std[99852f0363dbaf25]::hash::random::RandomState as core[6a51abefd5362b2]::hash::BuildHasher>::hash_one::<&u64>Uq<std[99852f0363dbaf25]::hash::random::RandomState as core[6a51abefd5362b2]::hash::BuildHasher>::hash_one::<&u128>VF<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>::resolve_entity_pos_3dWc<dlmalloc[a925a4162214e278]::dlmalloc::Dlmalloc<dlmalloc[a925a4162214e278]::sys::System>>::memalignX�core[6a51abefd5362b2]::slice::sort::unstable::ipnsort::<(u32, usize), <[(u32, usize)]>::sort_unstable_by_key<u32, dino_wasm_core[5c3f6ffcdd85fe80]::mesh_opt::try_thin_foliage_components::{closure#0}>::{closure#0}>Y@compiler_builtins[be8bb625fb862959]::math::libm_math::atan::atanZq<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::parse_long_integer[7dino_wasm_core[5c3f6ffcdd85fe80]::mesh_opt::union_roots\2alloc[e55a19737d9c830c]::fmt::format::format_inner][core[6a51abefd5362b2]::num::imp::flt2dec::strategy::grisu::format_exact_opt::possibly_round^�<core[6a51abefd5362b2]::marker::PhantomData<f64> as serde_core[d8e2f7181b74ed24]::de::DeserializeSeed>::deserialize::<&mut serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>_
worldengine_simplify_env_mesh`g<dlmalloc[a925a4162214e278]::dlmalloc::Dlmalloc<dlmalloc[a925a4162214e278]::sys::System>>::unlink_chunka;core[6a51abefd5362b2]::num::imp::flt2dec::digits_to_dec_strb5core[6a51abefd5362b2]::slice::memchr::memrchr_alignedcHcore[6a51abefd5362b2]::unicode::unicode_data::cn_planes_0_3::lookup_slowdJcore[6a51abefd5362b2]::unicode::unicode_data::grapheme_extend::lookup_sloweu<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::parse_decimal_overflowf$worldengine_get_entity_ground_heightg
worldengine_take_opt_indicesh worldengine_take_terrain_indicesim<dlmalloc[a925a4162214e278]::dlmalloc::Dlmalloc<dlmalloc[a925a4162214e278]::sys::System>>::insert_large_chunkjBcompiler_builtins[be8bb625fb862959]::math::libm_math::atan2::atan2k\<serde_json[962451deae530674]::error::ErrorCode as core[6a51abefd5362b2]::fmt::Display>::fmtl1<i64 as core[6a51abefd5362b2]::fmt::Display>::fmtm1<i32 as core[6a51abefd5362b2]::fmt::Display>::fmtn5core[6a51abefd5362b2]::slice::index::slice_index_failoD<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>::sample_surface_tiltp"worldengine_resolve_entity_pose_3dqworldengine_sample_surface_tiltr__externref_table_allocs1<u64 as core[6a51abefd5362b2]::fmt::Display>::fmtt!worldengine_resolve_entity_pos_3du
worldengine_resolve_player_posv4core[6a51abefd5362b2]::slice::memchr::memchr_alignedw1<u32 as core[6a51abefd5362b2]::fmt::Display>::fmtxWcore[6a51abefd5362b2]::unicode::unicode_data::default_ignorable_code_point::lookup_slowy=core[6a51abefd5362b2]::unicode::unicode_data::cf::lookup_slowz$worldengine_write_layer_far_matrices{ worldengine_write_layer_matrices|%worldengine_write_layer_near_matrices}�core[6a51abefd5362b2]::slice::sort::unstable::heapsort::heapsort::<(u32, usize), <[(u32, usize)]>::sort_unstable_by_key<u32, dino_wasm_core[5c3f6ffcdd85fe80]::mesh_opt::try_thin_foliage_components::{closure#0}>::{closure#0}>~m<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::f64_from_parts
worldengine_build_minimap_rgba�Z<alloc[e55a19737d9c830c]::string::String as core[6a51abefd5362b2]::fmt::Write>::write_char�]<alloc[e55a19737d9c830c]::string::String as core[6a51abefd5362b2]::fmt::Write>::write_char[1]�2<char as core[6a51abefd5362b2]::fmt::Display>::fmt�5core[6a51abefd5362b2]::panicking::assert_failed_inner�
worldengine_cull_props_frustum�0<&u64 as core[6a51abefd5362b2]::fmt::Debug>::fmt�n<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::ignore_exponent�worldengine_build_terrain_chunk�worldengine_build_terrain�a<serde_json[962451deae530674]::error::JsonUnexpected as core[6a51abefd5362b2]::fmt::Display>::fmt��<<serde_core[d8e2f7181b74ed24]::de::WithDecimalPoint as core[6a51abefd5362b2]::fmt::Display>::fmt::LookForDecimalPoint as core[6a51abefd5362b2]::fmt::Write>::write_str�1std[99852f0363dbaf25]::panicking::panic_with_hook�
worldengine_take_opt_normals�worldengine_take_opt_uvs�worldengine_take_terrain_colors� worldengine_take_terrain_normals�
worldengine_take_terrain_uvs�
worldengine_take_opt_positions�"worldengine_take_terrain_positions�U<core[6a51abefd5362b2]::io::error::Error as core[6a51abefd5362b2]::fmt::Display>::fmt��<std[99852f0363dbaf25]::panicking::panic_handler::FormatStringPayload as alloc[e55a19737d9c830c]::panicking::PanicPayload>::take_box�
worldengine_chunk_layer_count�&worldengine_write_chunk_layer_matrices�q<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::parse_object_colon�worldengine_cull_props�#worldengine_get_mesh_terrain_height�
worldengine_get_terrain_height��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, js_sys[173b2b1834468215]::Array, alloc[e55a19737d9c830c]::vec::Vec<wasm_bindgen[5a2380350bab5903]::JsValue>, true>�K<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>::write_chunk_layer_matrices��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, alloc[e55a19737d9c830c]::vec::Vec<wasm_bindgen[5a2380350bab5903]::JsValue>, true>�worldengine_new�<<alloc[e55a19737d9c830c]::raw_vec::RawVecInner>::finish_grow�?<alloc[e55a19737d9c830c]::raw_vec::RawVecInner>::finish_grow[1]�?<alloc[e55a19737d9c830c]::raw_vec::RawVecInner>::finish_grow[3]�worldengine_is_inside_lake�worldengine_is_near_water�Y<dlmalloc[a925a4162214e278]::sys::System as dlmalloc[a925a4162214e278]::Allocator>::alloc�Ycore[6a51abefd5362b2]::ptr::drop_glue::<[alloc[e55a19737d9c830c]::vec::Vec<f32>; 6usize]>�?<alloc[e55a19737d9c830c]::raw_vec::RawVecInner>::finish_grow[2]�`<serde_core[d8e2f7181b74ed24]::de::WithDecimalPoint as core[6a51abefd5362b2]::fmt::Display>::fmt�|<alloc[e55a19737d9c830c]::raw_vec::RawVecInner<_>>::reserve::do_reserve_and_handle::<alloc[e55a19737d9c830c]::alloc::Global>�<alloc[e55a19737d9c830c]::raw_vec::RawVecInner<_>>::reserve::do_reserve_and_handle::<alloc[e55a19737d9c830c]::alloc::Global>[1]�v<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::parse_exponent_overflow�<alloc[e55a19737d9c830c]::raw_vec::RawVecInner<_>>::reserve::do_reserve_and_handle::<alloc[e55a19737d9c830c]::alloc::Global>[2]�Ecompiler_builtins[be8bb625fb862959]::math::libm_math::scalbn::scalbnf�=js_sys[173b2b1834468215]::futures::jspi::task_waker::raw_wake��core[6a51abefd5362b2]::ptr::drop_glue::<core[6a51abefd5362b2]::option::Option<dino_wasm_core[5c3f6ffcdd85fe80]::terrain::TerrainMeshBuffers>>��core[6a51abefd5362b2]::slice::sort::shared::pivot::median3_rec::<(u32, usize), <[(u32, usize)]>::sort_unstable_by_key<u32, dino_wasm_core[5c3f6ffcdd85fe80]::mesh_opt::try_thin_foliage_components::{closure#0}>::{closure#0}>��<serde_json[962451deae530674]::error::Error as serde_core[d8e2f7181b74ed24]::de::Error>::custom::<core[6a51abefd5362b2]::fmt::Arguments>��<serde_json[962451deae530674]::error::Error as serde_core[d8e2f7181b74ed24]::de::Error>::custom::<core[6a51abefd5362b2]::fmt::Arguments>[1]�<alloc[e55a19737d9c830c]::raw_vec::RawVecInner<_>>::reserve::do_reserve_and_handle::<alloc[e55a19737d9c830c]::alloc::Global>[3]�0<char as core[6a51abefd5362b2]::fmt::Debug>::fmt�X<serde_json[962451deae530674]::error::Error as core[6a51abefd5362b2]::fmt::Display>::fmt�?<alloc[e55a19737d9c830c]::raw_vec::RawVecInner>::finish_grow[4]�__multi3��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<js_sys[173b2b1834468215]::JsString, wasm_bindgen[5a2380350bab5903]::JsValue, core[6a51abefd5362b2]::result::Result<core[6a51abefd5362b2]::option::Option<wasm_bindgen[5a2380350bab5903]::JsValue>, wasm_bindgen[5a2380350bab5903]::JsError>, true>�<std[99852f0363dbaf25]::panicking::panic_handler::FormatStringPayload as alloc[e55a19737d9c830c]::panicking::PanicPayload>::get��<std[99852f0363dbaf25]::sys::thread_local::no_threads::LazyStorage<core[6a51abefd5362b2]::cell::Cell<(u64, u64)>>>::initialize::<<std[99852f0363dbaf25]::hash::random::RandomState>::new::KEYS::__rust_std_internal_init_fn>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsValue, u32, core[6a51abefd5362b2]::result::Result<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsError>, true>��core[6a51abefd5362b2]::ptr::drop_glue::<core[6a51abefd5362b2]::option::Option<dino_wasm_core[5c3f6ffcdd85fe80]::mesh_opt::SimplifiedMeshBuffers>>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsValue, core[6a51abefd5362b2]::result::Result<i32, wasm_bindgen[5a2380350bab5903]::JsError>, true>�<std[99852f0363dbaf25]::panicking::panic_handler::{closure#0}��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, core[6a51abefd5362b2]::result::Result<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsError>, true>�/<f32 as core[6a51abefd5362b2]::fmt::Debug>::fmt�/<f64 as core[6a51abefd5362b2]::fmt::Debug>::fmt�4<isize as core[6a51abefd5362b2]::fmt::LowerHex>::fmt�4<isize as core[6a51abefd5362b2]::fmt::UpperHex>::fmt�C<alloc[e55a19737d9c830c]::raw_vec::RawVec<[f64; 2usize]>>::grow_one�C<alloc[e55a19737d9c830c]::raw_vec::RawVec<[f64; 3usize]>>::grow_one�C<alloc[e55a19737d9c830c]::raw_vec::RawVec<[f32; 2usize]>>::grow_one�C<alloc[e55a19737d9c830c]::raw_vec::RawVec<[f32; 3usize]>>::grow_one�m<alloc[e55a19737d9c830c]::raw_vec::RawVec<dino_wasm_core[5c3f6ffcdd85fe80]::foliage::PropInstance>>::grow_one�9<alloc[e55a19737d9c830c]::raw_vec::RawVec<f32>>::grow_one�9<alloc[e55a19737d9c830c]::raw_vec::RawVec<u16>>::grow_one�><serde_json[962451deae530674]::de::ParserNumber>::invalid_type�b<alloc[e55a19737d9c830c]::rc::Rc<js_sys[173b2b1834468215]::futures::jspi::SpawnedTask>>::drop_slow��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsValue, core[6a51abefd5362b2]::result::Result<(), wasm_bindgen[5a2380350bab5903]::JsError>, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, core[6a51abefd5362b2]::result::Result<bool, wasm_bindgen[5a2380350bab5903]::JsError>, true>�__externref_table_dealloc�8<alloc[e55a19737d9c830c]::raw_vec::RawVec<u8>>::grow_one�e<serde_json[962451deae530674]::error::Error as serde_core[d8e2f7181b74ed24]::de::Error>::invalid_type�f<serde_json[962451deae530674]::error::Error as serde_core[d8e2f7181b74ed24]::de::Error>::invalid_value��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, core[6a51abefd5362b2]::result::Result<bool, wasm_bindgen[5a2380350bab5903]::JsError>, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i8, u32, js_sys[173b2b1834468215]::Int8Array, core[6a51abefd5362b2]::result::Result<(), wasm_bindgen[5a2380350bab5903]::JsError>, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<f64, u32, js_sys[173b2b1834468215]::Float64Array, core[6a51abefd5362b2]::result::Result<(), wasm_bindgen[5a2380350bab5903]::JsError>, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<f32, u32, js_sys[173b2b1834468215]::Float16Array, core[6a51abefd5362b2]::result::Result<(), wasm_bindgen[5a2380350bab5903]::JsError>, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i32, u32, js_sys[173b2b1834468215]::Int32Array, core[6a51abefd5362b2]::result::Result<(), wasm_bindgen[5a2380350bab5903]::JsError>, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i16, u32, js_sys[173b2b1834468215]::Int16Array, core[6a51abefd5362b2]::result::Result<(), wasm_bindgen[5a2380350bab5903]::JsError>, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i64, u32, js_sys[173b2b1834468215]::BigInt64Array, core[6a51abefd5362b2]::result::Result<(), wasm_bindgen[5a2380350bab5903]::JsError>, true>�__wbg_worldengine_free��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<core[6a51abefd5362b2]::result::Result<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsError>, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, core[6a51abefd5362b2]::result::Result<(), wasm_bindgen[5a2380350bab5903]::JsError>, true>�<char>::is_assigned��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, core[6a51abefd5362b2]::result::Result<(), wasm_bindgen[5a2380350bab5903]::JsError>, true>�Djs_sys[173b2b1834468215]::futures::jspi::task_waker::raw_wake_by_ref�(__rustc[488137f9e312a25f]::__rdl_dealloc�Acore[6a51abefd5362b2]::unicode::unicode_data::white_space::lookup�,core[6a51abefd5362b2]::result::unwrap_failed�$worldengine_calc_growth_visual_scale�worldengine_layer_capacity�Y<alloc[e55a19737d9c830c]::string::String as core[6a51abefd5362b2]::fmt::Write>::write_str�9<alloc[e55a19737d9c830c]::vec::Vec<u32>>::append_elements�	__lshrti3�	__ashlti3�D<serde_json[962451deae530674]::read::SliceRead>::skip_to_escape_slow�\<alloc[e55a19737d9c830c]::string::String as core[6a51abefd5362b2]::fmt::Write>::write_str[1]�h<serde_json[962451deae530674]::read::StrRead as serde_json[962451deae530674]::read::Read>::peek_position�4core[6a51abefd5362b2]::panicking::panic_bounds_check��<serde_json[962451deae530674]::error::Error>::fix_position::<<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::fix_position::{closure#0}>�Dstd[99852f0363dbaf25]::sys::random::unsupported::hashmap_random_keys�i<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::peek_error�memcmp��core[6a51abefd5362b2]::ptr::drop_glue::<core[6a51abefd5362b2]::result::Result<wasm_bindgen[5a2380350bab5903]::convert::slices::MutSlice<f64>, &str>>��core[6a51abefd5362b2]::ptr::drop_glue::<core[6a51abefd5362b2]::result::Result<wasm_bindgen[5a2380350bab5903]::convert::slices::MutSlice<f32>, &str>>�-__rustc[488137f9e312a25f]::__rdl_alloc_zeroed�^serde_json[962451deae530674]::read::error::<serde_json[962451deae530674]::read::SliceRead, u8>�_serde_json[962451deae530674]::read::error::<serde_json[962451deae530674]::read::SliceRead, u16>��serde_json[962451deae530674]::read::error::<serde_json[962451deae530674]::read::SliceRead, serde_json[962451deae530674]::read::Reference<[u8]>>�roundf�f<serde_json[962451deae530674]::error::Error as serde_core[d8e2f7181b74ed24]::de::Error>::missing_field�h<serde_json[962451deae530674]::error::Error as serde_core[d8e2f7181b74ed24]::de::Error>::duplicate_field�7std[99852f0363dbaf25]::panicking::panic_count::increase�1<f64 as core[6a51abefd5362b2]::fmt::Display>::fmt�c<serde_json[962451deae530674]::read::StrRead as serde_json[962451deae530674]::read::Read>::position�=js_sys[173b2b1834468215]::futures::jspi::task_waker::raw_drop��<std[99852f0363dbaf25]::panicking::panic_handler::StaticStrPayload as alloc[e55a19737d9c830c]::panicking::PanicPayload>::take_box�worldengine_prop_chunk_grid�d<serde_json[962451deae530674]::de::Deserializer<serde_json[962451deae530674]::read::StrRead>>::error�^serde_json[962451deae530674]::read::error::<serde_json[962451deae530674]::read::SliceRead, ()>�+core[6a51abefd5362b2]::panicking::panic_fmt�,core[6a51abefd5362b2]::option::expect_failed�4<serde_json[962451deae530674]::error::Error>::syntax��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsValue, u32, js_sys[173b2b1834468215]::Array, wasm_bindgen[5a2380350bab5903]::JsValue, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsValue, js_sys[173b2b1834468215]::Set, (), true>�r<std[99852f0363dbaf25]::panicking::panic_handler::FormatStringPayload as core[6a51abefd5362b2]::fmt::Display>::fmt�;core[6a51abefd5362b2]::panicking::assert_failed::<u64, u64>�C<core[6a51abefd5362b2]::fmt::Formatter>::pad_integral::write_prefix�	__udivti3�	__umodti3��<alloc[e55a19737d9c830c]::rc::Rc<wasm_bindgen[5a2380350bab5903]::__rt::WasmRefCell<dino_wasm_core[5c3f6ffcdd85fe80]::WorldEngine>>>::drop_slow�__wbindgen_malloc�/<i32 as core[6a51abefd5362b2]::fmt::Debug>::fmt�__wbindgen_destroy_closure��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsValue, u32, wasm_bindgen[5a2380350bab5903]::JsValue, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, js_sys[173b2b1834468215]::Array, wasm_bindgen[5a2380350bab5903]::JsValue, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, js_sys[173b2b1834468215]::Array, bool, true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, js_sys[173b2b1834468215]::Array, (), true>�5worldengine_write_chunk_layer_matrices externref shim��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<js_sys[173b2b1834468215]::Function<fn(wasm_bindgen[5a2380350bab5903]::JsValue) -> wasm_bindgen[5a2380350bab5903]::sys::Undefined>, js_sys[173b2b1834468215]::Function<fn(wasm_bindgen[5a2380350bab5903]::JsValue) -> wasm_bindgen[5a2380350bab5903]::sys::Undefined>, (), true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsValue, i32, true>�;core[6a51abefd5362b2]::cell::panic_already_mutably_borrowed�>js_sys[173b2b1834468215]::futures::jspi::task_waker::raw_clone�3worldengine_write_layer_far_matrices externref shim�/worldengine_write_layer_matrices externref shim�4worldengine_write_layer_near_matrices externref shim�xwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i8, u32, js_sys[173b2b1834468215]::Int8Array, bool, true>�vwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i8, u32, js_sys[173b2b1834468215]::Int8Array, (), true>�|wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<f64, u32, js_sys[173b2b1834468215]::Float64Array, bool, true>�zwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<f64, u32, js_sys[173b2b1834468215]::Float64Array, (), true>�zwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<f32, u32, js_sys[173b2b1834468215]::Float16Array, (), true>�|wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<f32, u32, js_sys[173b2b1834468215]::Float32Array, bool, true>�zwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i32, u32, js_sys[173b2b1834468215]::Int32Array, bool, true>�xwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i32, u32, js_sys[173b2b1834468215]::Int32Array, (), true>�zwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i16, u32, js_sys[173b2b1834468215]::Int16Array, bool, true>�xwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i16, u32, js_sys[173b2b1834468215]::Int16Array, (), true>�}wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i64, u32, js_sys[173b2b1834468215]::BigInt64Array, bool, true>�{wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<i64, u32, js_sys[173b2b1834468215]::BigInt64Array, (), true>�,__rustc[488137f9e312a25f]::rust_begin_unwind��<hashbrown[1512219769049566]::raw::RawTable<(u128, ())>>::reserve_rehash::<hashbrown[1512219769049566]::map::make_hasher<u128, (), std[99852f0363dbaf25]::hash::random::RandomState>::{closure#0}>::{closure#0}��<hashbrown[1512219769049566]::raw::RawTable<(u64, u32)>>::reserve_rehash::<hashbrown[1512219769049566]::map::make_hasher<u64, u32, std[99852f0363dbaf25]::hash::random::RandomState>::{closure#0}>::{closure#0}��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, wasm_bindgen[5a2380350bab5903]::JsValue, true>�xwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, bool, true>�vwasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, u32, (), true>��wasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, wasm_bindgen[5a2380350bab5903]::JsValue, true>�swasm_bindgen[5a2380350bab5903]::convert::closures::_::invoke::<wasm_bindgen[5a2380350bab5903]::JsValue, bool, true>�.worldengine_build_minimap_rgba multivalue shim�worldengine_new multivalue shim�&std[99852f0363dbaf25]::alloc::rust_oom�1worldengine_resolve_entity_pose_3d externref shim�(worldengine_take_opt_uvs multivalue shim�,worldengine_take_opt_indices multivalue shim�,worldengine_take_opt_normals multivalue shim�,worldengine_take_terrain_uvs multivalue shim�.worldengine_take_opt_positions multivalue shim�/worldengine_take_terrain_colors multivalue shim�0worldengine_take_terrain_indices multivalue shim�0worldengine_take_terrain_normals multivalue shim�2worldengine_take_terrain_positions multivalue shim�.worldengine_sample_surface_tilt externref shim�:<hashbrown[1512219769049566]::raw::Fallibility>::alloc_err�2<bool as core[6a51abefd5362b2]::fmt::Display>::fmt�0worldengine_resolve_entity_pos_3d externref shim��<<serde_core[d8e2f7181b74ed24]::de::WithDecimalPoint as core[6a51abefd5362b2]::fmt::Display>::fmt::LookForDecimalPoint as core[6a51abefd5362b2]::fmt::Write>::write_char�mcore[6a51abefd5362b2]::ptr::drop_glue::<std[99852f0363dbaf25]::panicking::panic_handler::FormatStringPayload>�3std[99852f0363dbaf25]::alloc::rust_oom::{closure#0}�B<hashbrown[1512219769049566]::raw::Fallibility>::capacity_overflow�1worldengine_get_chunk_layer_bounds externref shim�-worldengine_resolve_player_pos externref shim�Pcore[6a51abefd5362b2]::ptr::drop_glue::<alloc[e55a19737d9c830c]::string::String>�&__rustc[488137f9e312a25f]::__rdl_alloc�Score[6a51abefd5362b2]::ptr::drop_glue::<alloc[e55a19737d9c830c]::string::String>[1]�.alloc[e55a19737d9c830c]::raw_vec::handle_error��core[6a51abefd5362b2]::ptr::drop_glue::<core[6a51abefd5362b2]::result::Result<js_sys[173b2b1834468215]::Function<fn(wasm_bindgen[5a2380350bab5903]::JsValue) -> wasm_bindgen[5a2380350bab5903]::sys::Undefined>, &str>>�'core[6a51abefd5362b2]::panicking::panic�S<core[6a51abefd5362b2]::fmt::Arguments as core[6a51abefd5362b2]::fmt::Display>::fmt�@Ref(Slice(F32)) -> NamedExternref("Float32Array") externref shim�'Ref(String) -> Externref externref shim�__wbindgen_free�U<alloc[e55a19737d9c830c]::string::String as core[6a51abefd5362b2]::any::Any>::type_id�2<&str as core[6a51abefd5362b2]::any::Any>::type_id�2<core[6a51abefd5362b2]::fmt::Formatter>::write_str��<core[6a51abefd5362b2]::fmt::builders::FromFn<<core[6a51abefd5362b2]::io::error::repr::Repr as core[6a51abefd5362b2]::fmt::Debug>::fmt::{closure#0}::{closure#0}> as core[6a51abefd5362b2]::fmt::Display>::fmt�,core[6a51abefd5362b2]::str::slice_error_fail�R<&dyn core[6a51abefd5362b2]::fmt::Debug as core[6a51abefd5362b2]::fmt::Debug>::fmt�X<core[6a51abefd5362b2]::fmt::Formatter as core[6a51abefd5362b2]::fmt::Write>::write_char�2<&str as core[6a51abefd5362b2]::fmt::Display>::fmt�)__rustc[488137f9e312a25f]::__rust_realloc�]<&dyn serde_core[d8e2f7181b74ed24]::de::Expected as core[6a51abefd5362b2]::fmt::Display>::fmt�5<&str as core[6a51abefd5362b2]::fmt::Display>::fmt[1]�-<js_sys[173b2b1834468215]::Float32Array>::set�__wbindgen_exn_store�0<&str as core[6a51abefd5362b2]::fmt::Debug>::fmt�|<std[99852f0363dbaf25]::panicking::panic_handler::StaticStrPayload as alloc[e55a19737d9c830c]::panicking::PanicPayload>::get�o<std[99852f0363dbaf25]::panicking::panic_handler::StaticStrPayload as core[6a51abefd5362b2]::fmt::Display>::fmt�5<&str as core[6a51abefd5362b2]::fmt::Display>::fmt[2]�_<core[6a51abefd5362b2]::io::error::CustomOwner as core[6a51abefd5362b2]::ops::drop::Drop>::drop�X<js_sys[173b2b1834468215]::Float32Array>::set::__wbg_set_06b83ca632e9a5b3 externref shim�)__rustc[488137f9e312a25f]::__rust_dealloc�>wasm_bindgen[5a2380350bab5903]::__wbindgen_copy_to_typed_array�\<dyn serde_core[d8e2f7181b74ed24]::de::Expected as core[6a51abefd5362b2]::fmt::Display>::fmt��<<serde_core[d8e2f7181b74ed24]::de::WithDecimalPoint as core[6a51abefd5362b2]::fmt::Display>::fmt::LookForDecimalPoint as core[6a51abefd5362b2]::fmt::Write>::write_fmt�%__rustc[488137f9e312a25f]::rust_panic�Y<alloc[e55a19737d9c830c]::string::String as core[6a51abefd5362b2]::fmt::Write>::write_fmt�3alloc[e55a19737d9c830c]::raw_vec::capacity_overflow�\<alloc[e55a19737d9c830c]::string::String as core[6a51abefd5362b2]::fmt::Write>::write_fmt[1]�,core[6a51abefd5362b2]::option::unwrap_failed�Fcore[6a51abefd5362b2]::panicking::panic_const::panic_const_div_by_zero�Fcore[6a51abefd5362b2]::panicking::panic_const::panic_const_rem_by_zero�Mcore[6a51abefd5362b2]::slice::sort::shared::smallsort::panic_on_ord_violation��wasm_bindgen[5a2380350bab5903]::__wbindgen_copy_to_typed_array::__wbg___wbindgen_copy_to_typed_array_680b191e71920dc1 externref shim�'__rustc[488137f9e312a25f]::__rust_alloc�.__rustc[488137f9e312a25f]::__rust_alloc_zeroed�)wasm_bindgen[5a2380350bab5903]::throw_str�0wasm_bindgen[5a2380350bab5903]::__rt::throw_null��<<usize as serde_core[d8e2f7181b74ed24]::de::Deserialize>::deserialize::PrimitiveVisitor as serde_core[d8e2f7181b74ed24]::de::Visitor>::expecting��<<f64 as serde_core[d8e2f7181b74ed24]::de::Deserialize>::deserialize::PrimitiveVisitor as serde_core[d8e2f7181b74ed24]::de::Visitor>::expecting�5__rustc[488137f9e312a25f]::__rust_alloc_error_handler�<std[99852f0363dbaf25]::panicking::panic_handler::StaticStrPayload as alloc[e55a19737d9c830c]::panicking::PanicPayload>::as_str�2alloc[e55a19737d9c830c]::alloc::handle_alloc_error�M<core[6a51abefd5362b2]::fmt::Error as core[6a51abefd5362b2]::fmt::Debug>::fmt�Y<core[6a51abefd5362b2]::cell::BorrowMutError as core[6a51abefd5362b2]::fmt::Display>::fmt�V<core[6a51abefd5362b2]::cell::BorrowError as core[6a51abefd5362b2]::fmt::Display>::fmt�1<str as core[6a51abefd5362b2]::fmt::Display>::fmt�fma��<<usize as serde_core[d8e2f7181b74ed24]::de::Deserialize>::deserialize::PrimitiveVisitor as serde_core[d8e2f7181b74ed24]::de::Expected>::fmt��<<f64 as serde_core[d8e2f7181b74ed24]::de::Deserialize>::deserialize::PrimitiveVisitor as serde_core[d8e2f7181b74ed24]::de::Expected>::fmt�.<js_sys[173b2b1834468215]::Float32Array>::view�0wasm_bindgen[5a2380350bab5903]::__wbindgen_throw�{std[99852f0363dbaf25]::sys::backtrace::__rust_end_short_backtrace::<std[99852f0363dbaf25]::alloc::rust_oom::{closure#0}, !>��std[99852f0363dbaf25]::sys::backtrace::__rust_end_short_backtrace::<std[99852f0363dbaf25]::panicking::panic_handler::{closure#0}, !>�6std[99852f0363dbaf25]::alloc::default_alloc_error_hook�z<std[99852f0363dbaf25]::panicking::begin_panic::Payload<&str> as alloc[e55a19737d9c830c]::panicking::PanicPayload>::as_str�hypot�powf�fmod�atan2�e<serde_json[962451deae530674]::read::StrRead as serde_json[962451deae530674]::read::Read>::ignore_str�-__rustc[488137f9e312a25f]::__rust_start_panic�sinf�sin�cos�cosf�vjs_sys[173b2b1834468215]::futures::jspi::__wbindgen_jspi_spawn_poll::__wbg___wbindgen_jspi_spawn_poll_30cbea9b93b9cd24�>__rustc[488137f9e312a25f]::__rust_no_alloc_shim_is_unstable_v2�'__rustc[488137f9e312a25f]::__rust_abort��<<core[6a51abefd5362b2]::io::error::OsFunctions>::DEFAULT::{closure#0} as core[6a51abefd5362b2]::ops::function::FnOnce<(i32, &mut core[6a51abefd5362b2]::fmt::Formatter)>>::call_once��<<core[6a51abefd5362b2]::io::error::OsFunctions>::DEFAULT::{closure#2} as core[6a51abefd5362b2]::ops::function::FnOnce<(i32,)>>::call_once��<<core[6a51abefd5362b2]::io::error::OsFunctions>::DEFAULT::{closure#1} as core[6a51abefd5362b2]::ops::function::FnOnce<(i32,)>>::call_once�9wasm_bindgen[5a2380350bab5903]::__rt::link_mem_intrinsics__wbindgen_externrefs __stack_pointer	 .rodata.data }	producerslanguageRust 
processed-byrustc
1.100.1 (20ddd0171 2026-11-25)walrus0.27.3
wasm-bindgen0.2.130 (c93b8ae84) �target_features	+
bulk-memory+bulk-memory-opt+call-indirect-overlong+
multivalue+mutable-globals+nontrapping-fptoint+reference-types+sign-ext+simd128
```

### File: `web\src\wasm-pkg\dino_wasm_core_bg.wasm.d.ts` | Size: 3898 bytes | Ext: `.ts` | Mod: 2026-11-30 19:18:48
```typescript
/* tslint:disable */
/* eslint-disable */
export const memory: WebAssembly.Memory;
export const __wbg_worldengine_free: (a: number, b: number) => void;
export const worldengine_build_minimap_rgba: (a: number, b: number) => [number, number];
export const worldengine_build_terrain: (a: number) => void;
export const worldengine_build_terrain_chunk: (a: number, b: number, c: number, d: number) => void;
export const worldengine_calc_growth_visual_scale: (a: number, b: number) => number;
export const worldengine_chunk_layer_count: (a: number, b: number, c: number, d: number) => number;
export const worldengine_cull_props: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
export const worldengine_cull_props_frustum: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number) => void;
export const worldengine_get_chunk_layer_bounds: (a: number, b: number, c: number, d: number, e: number, f: number, g: any) => number;
export const worldengine_get_entity_ground_height: (a: number, b: number, c: number) => number;
export const worldengine_get_mesh_terrain_height: (a: number, b: number, c: number) => number;
export const worldengine_get_terrain_height: (a: number, b: number, c: number) => number;
export const worldengine_is_inside_lake: (a: number, b: number, c: number) => number;
export const worldengine_is_near_water: (a: number, b: number, c: number) => number;
export const worldengine_layer_capacity: (a: number, b: number) => number;
export const worldengine_new: () => [number, number, number];
export const worldengine_prop_chunk_grid: (a: number) => number;
export const worldengine_resolve_entity_pos_3d: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: any) => void;
export const worldengine_resolve_entity_pose_3d: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: any) => void;
export const worldengine_resolve_player_pos: (a: number, b: number, c: number, d: number, e: number, f: number, g: any) => void;
export const worldengine_sample_surface_tilt: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: any) => void;
export const worldengine_simplify_env_mesh: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number) => number;
export const worldengine_take_opt_indices: (a: number) => [number, number];
export const worldengine_take_opt_normals: (a: number) => [number, number];
export const worldengine_take_opt_positions: (a: number) => [number, number];
export const worldengine_take_opt_uvs: (a: number) => [number, number];
export const worldengine_take_terrain_colors: (a: number) => [number, number];
export const worldengine_take_terrain_indices: (a: number) => [number, number];
export const worldengine_take_terrain_normals: (a: number) => [number, number];
export const worldengine_take_terrain_positions: (a: number) => [number, number];
export const worldengine_take_terrain_uvs: (a: number) => [number, number];
export const worldengine_write_chunk_layer_matrices: (a: number, b: number, c: number, d: number, e: any) => number;
export const worldengine_write_layer_far_matrices: (a: number, b: number, c: any) => number;
export const worldengine_write_layer_matrices: (a: number, b: number, c: any) => number;
export const worldengine_write_layer_near_matrices: (a: number, b: number, c: any) => number;
export const __wbindgen_externrefs: WebAssembly.Table;
export const __wbindgen_free: (a: number, b: number, c: number) => void;
export const __wbindgen_malloc: (a: number, b: number) => number;
export const __externref_table_dealloc: (a: number) => void;
export const __wbindgen_start: () => void;
```

### File: `web\src\wasm-pkg\package.json` | Size: 295 bytes | Ext: `.json` | Mod: 2026-11-29 21:31:02
```json
{
  "name": "dino-wasm-core",
  "type": "module",
  "version": "0.1.0",
  "files": [
    "dino_wasm_core_bg.wasm",
    "dino_wasm_core.js",
    "dino_wasm_core.d.ts"
  ],
  "main": "dino_wasm_core.js",
  "types": "dino_wasm_core.d.ts",
  "sideEffects": [
    "./snippets/*"
  ]
}
```

### File: `web\tsconfig.json` | Size: 581 bytes | Ext: `.json` | Mod: 2026-11-27 00:11:32
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src", "../shared/*.json"]
}
```

### File: `web\tsconfig.tsbuildinfo` | Size: 2600 bytes | Ext: `.tsbuildinfo` | Mod: 2026-11-30 19:14:37
```tsbuildinfo
{"root":["./src/app.tsx","./src/main.tsx","./src/vite-env.d.ts","./src/config/species.ts","./src/config/world.ts","./src/engine/gamecanvas3d.tsx","./src/engine/assetloader.ts","./src/engine/rendererfactory.ts","./src/engine/wasmbridge.ts","./src/engine/wasmfallback.ts","./src/engine/wasmtypes.ts","./src/engine/controller/interactionhints.ts","./src/engine/controller/orbitcamera.ts","./src/engine/controller/playerinput.ts","./src/engine/controller/playermovement.ts","./src/engine/entities/dinoanimmatcher.ts","./src/engine/entities/dinoentities.ts","./src/engine/entities/dinomaterials.ts","./src/engine/entities/dinorig.ts","./src/engine/entities/worlditems.ts","./src/engine/vfx/combatfx.ts","./src/engine/vfx/scentfx.ts","./src/engine/vfx/weatherfx.ts","./src/engine/world/atmospheresystem.ts","./src/engine/world/grassmaterial.ts","./src/engine/world/grasssystem.ts","./src/engine/world/meshcachedb.ts","./src/engine/world/meshsimplify.ts","./src/engine/world/nightfireflies.ts","./src/engine/world/propinstancer.ts","./src/engine/world/proplayerbuilder.ts","./src/engine/world/proplayerconfig.ts","./src/engine/world/shadowcascades.ts","./src/engine/world/terrainchunks.ts","./src/engine/world/treeimpostorbaker.ts","./src/engine/world/watermaterial.ts","./src/engine/world/watersystem.ts","./src/engine/world/worldmanager.ts","./src/features/chat/chatbox.tsx","./src/features/leaderboard/leaderboardmodal.tsx","./src/features/login/loginscreen.tsx","./src/features/map/worldmapmodal.tsx","./src/features/map/maprenderer.ts","./src/features/overlays/combatfeed.tsx","./src/features/overlays/controlshelp.tsx","./src/features/overlays/damageoverlay.tsx","./src/features/overlays/deathoverlay.tsx","./src/features/overlays/nightvisionoverlay.tsx","./src/features/radar/radarminimap.tsx","./src/features/settings/settingsmodal.tsx","./src/features/topbar/topstatusbar.tsx","./src/features/vitals/actionbar.tsx","./src/features/vitals/packinvitetoast.tsx","./src/features/vitals/vitalspanel.tsx","./src/services/ipcsocket.ts","./src/services/soundengine.ts","./src/store/mutablecache.ts","./src/store/usegamestore.ts","./src/store/slices/connectionslice.ts","./src/store/slices/settingsslice.ts","./src/store/slices/uislice.ts","./src/store/slices/vitalsslice.ts","./src/store/slices/worldslice.ts","./src/types/entity.ts","./src/types/index.ts","./src/types/protocol.ts","./src/types/world.ts","./src/wasm-pkg/dino_wasm_core.d.ts","./src/wasm-pkg/dino_wasm_core_bg.wasm.d.ts","../shared/env_manifest.json","../shared/species.json","../shared/world_config.json"],"errors":true,"version":"5.6.3"}
```

### File: `web\vite.config.ts` | Size: 811 bytes | Ext: `.ts` | Mod: 2026-11-30 18:53:27
```typescript
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
function resolvePublicDir(): string {
  const candidates = [
    path.resolve(__dirname, "../../public"),
    path.resolve(__dirname, "../../client/public"),
    path.resolve(__dirname, "../public"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return path.resolve(__dirname, "../../public");
}
export default defineConfig({
  plugins: [react()],
  publicDir: resolvePublicDir(),
  build: {
    target: "esnext",
  },
  optimizeDeps: {
    esbuildOptions: {
      target: "esnext",
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    fs: {
      allow: ["..", "../.."],
    },
  },
});
```

