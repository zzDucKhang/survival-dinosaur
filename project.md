# Project Dump | Root: `C:\Programing\Game\KhungLong` | Generated: 2026-12-05 13:15:35 | Files: 151 | Raw: 882,303B
### `.gitignore` | 2956B | 2026-12-02 15:17:12
```text
# ==============================================================================
# DINO ISLE v2 — ROOT .GITIGNORE (Go Server + Rust WASM + Three.js WebGPU)
# ==============================================================================
# ------------------------------------------------------------------------------
# 1. Tài nguyên 3D & Backup (public/)
# ------------------------------------------------------------------------------
public/model-notuse/
public/models_backup/
public/textures/sky/
client/public/models/
client/public/models_backup/
client/public/textures/
*.glb
*.gltf
*.bin
*.fbx
*.obj
*.mtl
*.ktx2
*.basis
*.dds
*.webp
*.hdr
*.exr
*.mp3
*.ogg
*.wav
# Giữ lại bộ giải mã KTX2/Basis (~250KB) và model/texture 3D đang dùng để chạy ngay sau khi clone
!public/basis/
!public/basis/**
!public/models/
!public/models/dino/
!public/models/dino/*.glb
!public/models/env/
!public/models/env/*.glb
!public/textures/
!public/textures/ground/
!public/textures/ground/*.jpg
!public/textures/rock/
!public/textures/rock/*.jpg
# ------------------------------------------------------------------------------
# 2. Web Client — Node.js / Vite / TypeScript (client_v2/web/)
# ------------------------------------------------------------------------------
node_modules/
**/node_modules/
dist/
**/dist/
dist-ssr/
.vite/
*.tsbuildinfo
*.local
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
# ------------------------------------------------------------------------------
# 3. Rust WASM Build Artifacts (client_v2/wasm-core/)
# ------------------------------------------------------------------------------
target/
**/target/
client_v2/wasm-core/pkg/
**/*.rs.bk
*.rlib
*.rmeta
# QUAN TRỌNG: Không ignore client_v2/web/src/wasm-pkg/
# Vì GitHub Actions biên dịch .wasm và commit vào thư mục này để máy local git pull
!client_v2/web/src/wasm-pkg/
!client_v2/web/src/wasm-pkg/**
# ------------------------------------------------------------------------------
# 4. Go Authoritative Server (server_v2/)
# ------------------------------------------------------------------------------
*.exe
*.exe~
*.dll
*.so
*.dylib
*.pdb
*.test
*.out
server_v2/dino-server*
server_v2/server*
go.work
go.work.sum
# ------------------------------------------------------------------------------
# 5. Biến môi trường, Log & File tạm
# ------------------------------------------------------------------------------
.env
.env.*
!.env.example
*.log
*.tmp
*.temp
*.bak
*.swp
*.swo
# ------------------------------------------------------------------------------
# 6. Hệ điều hành & Trình soạn thảo (Windows / VS Code / IDE)
# ------------------------------------------------------------------------------
Thumbs.db
ehthumbs.db
desktop.ini
$RECYCLE.BIN/
.DS_Store
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
.idea/
*.suo
*.ntvs*
*.njsproj
*.sln
```
### `.github/workflows/build-wasm.yml` | 1672B | 2026-11-30 16:55:28
```yaml
name: Build Rust WASM Core
on:
  push:
    branches: [main]
    paths:
      - "client_v2/wasm-core/**"
      - "client_v2/shared/**"
      - ".github/workflows/build-wasm.yml"
  workflow_dispatch:
permissions:
  contents: write
jobs:
  build-wasm:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
      - name: Setup Rust + wasm32 target
        uses: dtolnay/rust-toolchain@stable
        with:
          targets: wasm32-unknown-unknown
      - name: Cache Cargo dependencies
        uses: Swatinem/rust-cache@v2
        with:
          workspaces: client_v2/wasm-core
      - name: Install wasm-pack
        uses: jetli/wasm-pack-action@v0.4.0
      - name: Build Rust WASM (with SIMD128)
        working-directory: client_v2/wasm-core
        env:
          RUSTFLAGS: "-C target-feature=+simd128"
        run: |
          wasm-pack build --target web --release --out-dir ../web/src/wasm-pkg
          rm -f ../web/src/wasm-pkg/.gitignore
      - name: Upload WASM Artifact (du phong)
        uses: actions/upload-artifact@v4
        with:
          name: dino-wasm-pkg
          path: client_v2/web/src/wasm-pkg
      - name: Auto-commit wasm-pkg to main
        continue-on-error: true
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add -f client_v2/web/src/wasm-pkg
          if ! git diff --cached --quiet; then
            git commit -m "build(wasm): update dino_wasm_core [skip ci]"
            git push
          fi
```
### `client_v2/.gitignore` | 435B | 2026-11-29 23:00:20
```text
# Thư mục biên dịch Rust / Cargo (nguyên nhân chính gây nặng ~500MB)
native/target/
**/target/
**/*.rs.bk
**/*.pdb
**/*.exe
# Thư mục thư viện & bản build của Web Client
**/node_modules/
**/dist/
**/.vite/
# Chặn đẩy nhầm tài nguyên 3D nặng (vì game dùng chung ../../client/public)
**/*.glb
**/*.gltf
**/*.hdr
**/*.bin
# File tạm & log hệ thống
*.log
.DS_Store
Thumbs.db
```
### `client_v2/shared/env_manifest.json` | 408B | 2026-12-04 23:43:56
```json
{"spruceTree":"models/env/spruce_tree.glb","pineSapling":"models/env/pine_sapling_small_1k.glb","fern":"models/env/fern_02_1k.glb","weed":"models/env/weed_plant_02_1k.glb","rockMossSet":"models/env/rock_moss_set_01_1k.glb","rockPittedMossy":"models/env/rock_pitted_mossy_1k.glb","groundDiffuse":"textures/ground/forrest_ground_01_diff_1k.jpg","groundDiffuseKtx2":""}
```
### `client_v2/shared/species.json` | 8367B | 2026-12-04 18:52:55
```json
[{"id":"trex","name":"T-Rex Apex","species":"Tyrannosaurus Rex (Adult)","diet":"carnivore","fileName":"trex.glb","badge":"ĂN THỊT","icon":"🦖","description":"Bạo chúa đỉnh chuỗi thức ăn (150 HP), cú cắn gây chảy máu nặng.","baseMaxHp":150,"biteDamage":26,"bleedSec":4.0,"tailMult":0.85,"special":{"name":"Ngoạm Nghiền Xương","desc":"Gây sát thương lớn + Gãy xương 6s (giảm tốc & khóa chạy nhanh)","cooldown":12.0,"damage":38.0,"rangeBonus":0.0,"is360":false,"bleedSec":5.0,"boneBreakSec":6.0,"knockback":0.0,"dashDist":0.0,"anim":"bite"},"bot":{"walkSpeed":5.0,"sprintSpeed":9.2,"aggroRange":32.0,"baseDamage":21.0},"client":{"targetSize":4.4,"rotationOffset":0.0,"nametagHeight":3.4,"camDistance":10.5,"camHeight":3.8,"lookAtY":1.5,"turnSpeed":3.2,"walkSpeed":7.5,"sprintSpeed":14.5,"backSpeed":5.5}},{"id":"t-rex","name":"T-Rex Alpha","species":"Tyrannosaurus Rex (Alpha)","diet":"carnivore","fileName":"t-rex.glb","badge":"ĂN THỊT","icon":"🦖","description":"Săn mồi cân bằng giữa tốc độ và sức cắn (135 HP).","baseMaxHp":135,"biteDamage":24,"bleedSec":4.0,"tailMult":0.85,"special":{"name":"Ngoạm Nghiền Xương","desc":"Cắn xuyên giáp gây Gãy xương 6s & Chảy máu","cooldown":12.0,"damage":38.0,"rangeBonus":0.0,"is360":false,"bleedSec":5.0,"boneBreakSec":6.0,"knockback":0.0,"dashDist":0.0,"anim":"bite"},"bot":{"walkSpeed":5.2,"sprintSpeed":9.6,"aggroRange":28.0,"baseDamage":18.0},"client":{"targetSize":4.0,"rotationOffset":0.0,"nametagHeight":3.1,"camDistance":9.5,"camHeight":3.5,"lookAtY":1.4,"turnSpeed":3.5,"walkSpeed":8.0,"sprintSpeed":15.0,"backSpeed":6.0}},{"id":"tyranno","name":"Tyranno Juvie","species":"Tyrannosaurus (Juvenile)","diet":"carnivore","fileName":"tyranno.glb","badge":"TỐC ĐỘ CAO","icon":"🦎","description":"Sát thủ tốc độ cao (110 HP), rẽ ngoặt nhanh, săn mồi cực nhạy.","baseMaxHp":110,"biteDamage":17,"bleedSec":5.0,"tailMult":0.85,"special":{"name":"Vồ Săn Mồi","desc":"Lướt tiến 10m chớp nhoáng + cào gây chảy máu 7.5s","cooldown":8.0,"damage":29.0,"rangeBonus":0.0,"is360":false,"bleedSec":7.5,"boneBreakSec":0.0,"knockback":0.0,"dashDist":10.0,"anim":"bite"},"bot":{"walkSpeed":6.2,"sprintSpeed":10.8,"aggroRange":26.0,"baseDamage":14.0},"client":{"targetSize":3.1,"rotationOffset":-1.5707963,"nametagHeight":2.6,"camDistance":8.2,"camHeight":3.0,"lookAtY":1.1,"turnSpeed":4.0,"walkSpeed":9.0,"sprintSpeed":17.0,"backSpeed":6.8}},{"id":"dino_hunter_deadly_shores_vicious","name":"Vicious Predator","species":"Deadly Shores Hunter","diet":"carnivore","fileName":"dino_hunter_deadly_shores_vicious.glb","badge":"ĂN THỊT","icon":"🦖","description":"Dã thú săn mồi hung tợn (130 HP), tốc độ vồ mồi chớp nhoáng.","baseMaxHp":130,"biteDamage":21,"bleedSec":6.5,"tailMult":0.85,"special":{"name":"Vồ Săn Mồi","desc":"Lao tiến 10m vồ mồi + gây chảy máu nặng 7.5s","cooldown":8.0,"damage":29.0,"rangeBonus":0.0,"is360":false,"bleedSec":7.5,"boneBreakSec":0.0,"knockback":0.0,"dashDist":10.0,"anim":"bite"},"bot":{"walkSpeed":5.6,"sprintSpeed":10.0,"aggroRange":26.0,"baseDamage":16.0},"client":{"targetSize":3.9,"rotationOffset":0.0,"nametagHeight":3.0,"camDistance":9.5,"camHeight":3.5,"lookAtY":1.4,"turnSpeed":3.6,"walkSpeed":8.2,"sprintSpeed":15.8,"backSpeed":6.0}},{"id":"tricera","name":"Triceratops","species":"Triceratops Horridus","diet":"herbivore","fileName":"tricera.glb","badge":"ĂN CỎ • TANK","icon":"🦕","description":"Khủng long 3 sừng giáp dày (175 HP), húc văng kẻ săn mồi.","baseMaxHp":175,"biteDamage":25,"bleedSec":0.0,"tailMult":0.85,"special":{"name":"Húc Tam Sừng","desc":"Húc văng kẻ địch ra xa + Gãy xương 4.5s","cooldown":10.0,"damage":36.0,"rangeBonus":1.5,"is360":false,"bleedSec":0.0,"boneBreakSec":4.5,"knockback":7.5,"dashDist":0.0,"anim":"bite"},"bot":{"walkSpeed":5.0,"sprintSpeed":8.0,"aggroRange":26.0,"baseDamage":17.0},"client":{"targetSize":4.2,"rotationOffset":-1.5707963,"nametagHeight":3.0,"camDistance":10.2,"camHeight":3.6,"lookAtY":1.4,"turnSpeed":2.9,"walkSpeed":6.8,"sprintSpeed":13.0,"backSpeed":4.8}},{"id":"stego","name":"Stegosaurus","species":"Stegosaurus Stenops","diet":"herbivore","fileName":"stego.glb","badge":"ĂN CỎ • GAI ĐUÔI","icon":"🦕","description":"Giáp lưng gai sắc bén (165 HP), quất đuôi (E) sát thương diện rộng.","baseMaxHp":165,"biteDamage":23,"bleedSec":0.0,"tailMult":1.25,"special":{"name":"Quất Gai 360°","desc":"Quét gai đuôi xung quanh gây siêu chảy máu 10s","cooldown":9.0,"damage":34.0,"rangeBonus":2.6,"is360":true,"bleedSec":10.0,"boneBreakSec":0.0,"knockback":0.0,"dashDist":0.0,"anim":"tail"},"bot":{"walkSpeed":5.0,"sprintSpeed":8.0,"aggroRange":26.0,"baseDamage":17.0},"client":{"targetSize":4.3,"rotationOffset":-1.5707963,"nametagHeight":3.1,"camDistance":10.2,"camHeight":3.6,"lookAtY":1.4,"turnSpeed":2.8,"walkSpeed":6.5,"sprintSpeed":12.2,"backSpeed":4.5}},{"id":"mammoth","name":"Woolly Mammoth","species":"Mammuthus Primigenius","diet":"herbivore","fileName":"mammoth.glb","badge":"ĂN CỎ • KHỔNG LỒ","icon":"🦣","description":"Voi ma mút tiền sử siêu trâu (210 HP), đầm chắc và mạnh mẽ.","baseMaxHp":210,"biteDamage":28,"bleedSec":0.0,"tailMult":0.85,"special":{"name":"Giẫm Chấn Động","desc":"Chấn động 360° hất văng mọi kẻ thù + Gãy xương 4.5s","cooldown":10.0,"damage":36.0,"rangeBonus":1.5,"is360":true,"bleedSec":0.0,"boneBreakSec":4.5,"knockback":7.5,"dashDist":0.0,"anim":"bite"},"bot":{"walkSpeed":5.0,"sprintSpeed":8.0,"aggroRange":26.0,"baseDamage":21.0},"client":{"targetSize":4.8,"rotationOffset":-1.5707963,"nametagHeight":3.6,"camDistance":11.5,"camHeight":4.2,"lookAtY":1.7,"turnSpeed":2.5,"walkSpeed":6.4,"sprintSpeed":12.0,"backSpeed":4.4}}]
```
### `client_v2/shared/world_config.json` | 379B | 2026-12-04 01:01:09
```json
{"worldSeed":20261130,"chunkSize":64.0,"infiniteWorld":true,"oasisX":60.0,"oasisZ":-60.0,"oasisRadius":26.0,"highlandLakeX":-160.0,"highlandLakeZ":140.0,"highlandLakeRadius":32.0,"islandLimit":450.0,"waterLevel":-0.35,"terrainSize":1200.0,"terrainSegments":128,"rockCount":140,"initialPlantCount":24}
```
### `client_v2/wasm-core/Cargo.toml` | 391B | 2026-11-29 23:02:33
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
### `client_v2/wasm-core/src/biome.rs` | 6992B | 2026-12-04 22:26:39
```rust
use crate::noise::{clamp01,clamp_f64,fbm2d,noise2d,ridged2d,smoothstep};#[repr(u8)] #[derive(Clone,Copy,Debug,PartialEq,Eq)] pub enum BiomeId{Plains=0,PineForest=1,Swamp=2,Desert=3,Highlands=4,} #[derive(Clone,Copy,Debug)] pub struct BiomeSample{pub id:BiomeId,/// Trọng số pha trộn 4 kênh cho Terrain Splatting: [Grass/Plains, Forest/Mud, Sand/Desert, Rock/Highlands]
pub weights:[f32;4],pub color:[f32;3],} struct BiomeEval{sample:BiomeSample,continentalness:f64,raw_weights:[f64;5],} const BIOME_PALETTE:[[f32;3];5]=[[0.48,0.67,0.38], // Plains
[0.32,0.52,0.33], // PineForest
[0.33,0.43,0.27], // Swamp
[0.82,0.71,0.46], // Desert
[0.52,0.55,0.58], // Highlands
];fn evaluate_biome(x:f64,z:f64,seed:u64)->BiomeEval{let dist_origin=(x * x + z * z).sqrt();let raw_c=fbm2d(x * 0.0012,z * 0.0012,seed ^ 0x243f6a8885a308d3,3,2.0,0.5);let t=fbm2d(x * 0.00095 + 19.7,z * 0.00095 - 13.3,seed ^ 0x13198a2e03707344,3,2.0,0.5,);let m=fbm2d(x * 0.00105 - 29.1,z * 0.00105 + 23.9,seed ^ 0xa4093822299f31d0,3,2.0,0.5,);let mut c=raw_c;if dist_origin < 200.0{let origin_blend=1.0 - smoothstep(45.0,200.0,dist_origin);let safe_c=clamp_f64(raw_c,-0.06,0.14);c=raw_c * (1.0 - origin_blend) + safe_c * origin_blend;} let s_high=smoothstep(0.12,0.32,c) * 1.85;let lowland=1.0 - smoothstep(0.14,0.34,c);let s_swamp=(1.0 - smoothstep(-0.02,0.16,c)) * smoothstep(-0.04,0.16,m) * lowland * 1.35;let s_desert=smoothstep(-0.02,0.18,t) * (1.0 - smoothstep(-0.14,0.08,m)) * lowland * 1.35;let s_forest=(1.0 - smoothstep(0.02,0.24,t)) * smoothstep(-0.12,0.12,m) * lowland * 1.25;let t_abs=if t < 0.0{-t} else{t};let m_abs=if m < 0.0{-m} else{m};let s_plains=(0.32 + 0.36 * (1.0 - clamp01(t_abs * 1.5)) * (1.0 - clamp01(m_abs * 1.5))) * lowland;let raw=[s_plains * s_plains,s_forest * s_forest,s_swamp * s_swamp,s_desert * s_desert,s_high * s_high,];let sum=raw[0] + raw[1] + raw[2] + raw[3] + raw[4];let mut bw=[0.0f64;5];if sum<=1e-12{bw[0]=1.0;} else{let inv=1.0 / sum;for i in 0..5{bw[i]=raw[i] * inv;}} let mut best_idx=0usize;let mut best_w=bw[0];for i in 1..5{if bw[i] > best_w{best_w=bw[i];best_idx=i;}} let id=match best_idx{1=>BiomeId::PineForest,2=>BiomeId::Swamp,3=>BiomeId::Desert,4=>BiomeId::Highlands,_=>BiomeId::Plains,};let mut w0=(bw[0] + 0.30 * bw[1]) as f32;let mut w1=(0.70 * bw[1] + bw[2]) as f32;let mut w2=bw[3] as f32;let mut w3=bw[4] as f32;let w_sum=w0 + w1 + w2 + w3;if w_sum > 0.0{let inv_w=1.0 / w_sum;w0*=inv_w;w1*=inv_w;w2*=inv_w;w3*=inv_w;} else{w0=1.0;} let mut col=[0.0f32;3];for i in 0..5{let wi=bw[i] as f32;col[0]+=BIOME_PALETTE[i][0] * wi;col[1]+=BIOME_PALETTE[i][1] * wi;col[2]+=BIOME_PALETTE[i][2] * wi;} BiomeEval{sample:BiomeSample{id,weights:[w0,w1,w2,w3],color:col,},continentalness:c,raw_weights:bw,}} pub fn sample_biome(x:f64,z:f64,seed:u64)->BiomeSample{evaluate_biome(x,z,seed).sample} /// Sinh độ cao địa hình vô hạn + BiomeSample trong 1 lần đánh giá duy nhất, đồng bộ tuyệt đối Rust <-> Go Server.
pub fn get_terrain_height_and_biome(x:f64,z:f64,seed:u64,water_level:f64,)->(f64,BiomeSample){let ev=evaluate_biome(x,z,seed);let c=ev.continentalness;let bw=ev.raw_weights;let dist_origin=(x * x + z * z).sqrt();let sea_blend=1.0 - smoothstep(-0.38,-0.14,c);let land_rise=smoothstep(-0.14,0.25,c) * 7.5;let high_rise=smoothstep(0.18,0.55,c) * 20.0;let mut cont_h=0.9 - sea_blend * 6.5 + land_rise + high_rise;let mut r_noise=fbm2d(x * 0.0016 + 7.1,z * 0.0016 - 4.9,seed ^ 0x517cc1b727220a95,2,2.0,0.5,);if r_noise < 0.0{r_noise=-r_noise;} let river_fade_origin=smoothstep(45.0,90.0,dist_origin);let river_factor=(1.0 - smoothstep(0.015,0.068,r_noise)) * (1.0 - smoothstep(0.14,0.28,c)) * river_fade_origin;if river_factor > 0.0{let river_bed=water_level - 1.65;if cont_h > river_bed{cont_h=cont_h * (1.0 - river_factor) + river_bed * river_factor;}} let detail=fbm2d(x * 0.014,z * 0.014,seed ^ 0x9b05688c2b3e6c1f,3,2.0,0.5);let micro=noise2d(x * 0.045,z * 0.045,seed ^ 0x1f83d9abfb41bd6b);let ridge=ridged2d(x * 0.0085,z * 0.0085,seed ^ 0x5be0cd19137e2179,3,2.0,0.5);let relief=bw[0] * (detail * 1.6 + micro * 0.25) + bw[1] * (detail * 4.8 + ridge * 3.2 + micro * 0.45) + bw[2] * (detail * 1.35 + micro * 0.35) + bw[3] * (detail * 3.8 + ridge * 4.5 + micro * 0.30) + bw[4] * (detail * 6.0 + ridge * 24.0 + micro * 0.80);let swamp_weight=bw[2];let base_h=cont_h * (1.0 - swamp_weight * 0.60) + (water_level + 0.15) * swamp_weight * 0.60;let dampen=0.50 + 0.50 * smoothstep(-2.0,0.5,base_h);let mut h=base_h + relief * dampen * (1.0 - river_factor * 0.75);if dist_origin < 45.0{let t_spawn=clamp01(dist_origin / 45.0);let s_spawn=t_spawn * t_spawn * (3.0 - 2.0 * t_spawn);h=0.8 * (1.0 - s_spawn) + h * s_spawn;} (h,ev.sample)} /// Sinh độ cao địa hình vô hạn đồng bộ tuyệt đối Rust <-> Go Server.
pub fn get_terrain_height(x:f64,z:f64,seed:u64,water_level:f64)->f64{get_terrain_height_and_biome(x,z,seed,water_level).0} pub fn is_under_water(x:f64,z:f64,seed:u64,water_level:f64)->bool{get_terrain_height(x,z,seed,water_level) < water_level - 0.05} pub fn is_near_water(x:f64,z:f64,seed:u64,water_level:f64)->bool{get_terrain_height(x,z,seed,water_level) < water_level||get_terrain_height(x + 5.0,z,seed,water_level) < water_level||get_terrain_height(x - 5.0,z,seed,water_level) < water_level||get_terrain_height(x,z + 5.0,seed,water_level) < water_level||get_terrain_height(x,z - 5.0,seed,water_level) < water_level}
```
### `client_v2/wasm-core/src/chunk_cache.rs` | 8466B | 2026-12-04 22:26:39
```rust
use std::cell::RefCell;use std::collections::HashMap;use std::rc::Rc;use crate::biome::get_terrain_height;use crate::chunk_props::{generate_chunk_props,RockObstacle};use crate::terrain::WorldConfig;const DEFAULT_RUST_CHUNK_CACHE_CAP:usize=128;const INFINITE_WORLD_CLAMP:f64=1_000_000.0;struct CacheSlot{last_used:u64,obstacles:Rc<Vec<RockObstacle> >,} struct ChunkCacheInner{cap:usize,tick:u64,slots:HashMap<(i32,i32),CacheSlot>,} pub struct ChunkCache{inner:RefCell<ChunkCacheInner>,} impl ChunkCache{pub fn new(capacity:usize)->Self{let cap=capacity.max(1);Self{inner:RefCell::new(ChunkCacheInner{cap,tick:0,slots:HashMap::with_capacity(cap),}),}} pub fn default_lru()->Self{Self::new(DEFAULT_RUST_CHUNK_CACHE_CAP)} pub fn clear(&self){let mut inner=self.inner.borrow_mut();inner.slots.clear();inner.tick=0;} pub fn get_or_build(&self,cx:i32,cz:i32,cfg:&WorldConfig)->Rc<Vec<RockObstacle> >{{let mut inner=self.inner.borrow_mut();inner.tick=inner.tick.wrapping_add(1);let now=inner.tick;if let Some(slot)=inner.slots.get_mut(&(cx,cz)){slot.last_used=now;return Rc::clone(&slot.obstacles);}} let built=Rc::new(generate_chunk_props(cx,cz,cfg,false).obstacles);let mut inner=self.inner.borrow_mut();inner.tick=inner.tick.wrapping_add(1);let now=inner.tick;if let Some(slot)=inner.slots.get_mut(&(cx,cz)){slot.last_used=now;return Rc::clone(&slot.obstacles);} if inner.slots.len()>=inner.cap{if let Some(evict_key)=inner.slots.iter().min_by_key(|(_,s)| s.last_used).map(|(k,_)| *k) {inner.slots.remove(&evict_key);}} inner.slots.insert((cx,cz),CacheSlot{last_used:now,obstacles:Rc::clone(&built),},);built} #[inline] pub fn sample_entity_ground(x:f64,z:f64,cfg:&WorldConfig)->f64{let h=get_terrain_height(x,z,cfg.world_seed,cfg.water_level);if h < cfg.water_level{h.max(cfg.water_level - 0.85)} else{h}} /// Giải va chạm 3D vô hạn qua LRU Chunk Cache (duyệt 3x3 chunk lân cận).
pub fn resolve_collision_3d(&self,x_in:f64,z_in:f64,entity_radius:f64,step_height:f64,cfg:&WorldConfig,)->(f64,f64,f64){let cs=if cfg.chunk_size > 0.0{cfg.chunk_size} else{64.0};let cx=(x_in / cs).floor() as i32;let cz=(z_in / cs).floor() as i32;let mut x=x_in;let mut z=z_in;let base_ground=Self::sample_entity_ground(x,z,cfg);let mut support_y=f64::NEG_INFINITY;let grid:[Rc<Vec<RockObstacle> >;9]=[self.get_or_build(cx - 1,cz - 1,cfg),self.get_or_build(cx,cz - 1,cfg),self.get_or_build(cx + 1,cz - 1,cfg),self.get_or_build(cx - 1,cz,cfg),self.get_or_build(cx,cz,cfg),self.get_or_build(cx + 1,cz,cfg),self.get_or_build(cx - 1,cz + 1,cfg),self.get_or_build(cx,cz + 1,cfg),self.get_or_build(cx + 1,cz + 1,cfg),];for _pass in 0..3{for obstacles in &grid{for rock in obstacles.iter(){let odx=x - rock.x;let odz=z - rock.z;let dist_sq=odx * odx + odz * odz;if !rock.is_tree&&step_height > 0.0{let protrusion=(rock.top_y - base_ground.max(rock.ground_y)).max(0.0);if protrusion<=step_height{if _pass==0{let walk_r=rock.radius + entity_radius * 0.35;let walk_r_sq=walk_r * walk_r;if dist_sq < walk_r_sq{let t=(1.0 - dist_sq / walk_r_sq).clamp(0.0,1.0);let rock_h=(rock.top_y - rock.base_y).max(0.0);let surface_y=rock.base_y + rock_h * t.sqrt();if surface_y > support_y{support_y=surface_y;}}} continue;}} let min_dist=rock.radius + entity_radius;if dist_sq < min_dist * min_dist{if dist_sq < 0.000001{x+=min_dist;} else{let dist=dist_sq.sqrt();let push=min_dist - dist;x+=(odx / dist) * push;z+=(odz / dist) * push;}}}}} let limit=if cfg.infinite_world{INFINITE_WORLD_CLAMP} else if cfg.island_limit > 0.0{cfg.island_limit} else{450.0};let rx=x.clamp(-limit,limit);let rz=z.clamp(-limit,limit);let final_y=Self::sample_entity_ground(rx,rz,cfg).max(support_y);(rx,rz,final_y)} pub fn sample_support_height(&self,x:f64,z:f64,step_height:f64,cfg:&WorldConfig,)->f64{let base_ground=Self::sample_entity_ground(x,z,cfg);if step_height<=0.0{return base_ground;} let cs=if cfg.chunk_size > 0.0{cfg.chunk_size} else{64.0};let cx=(x / cs).floor() as i32;let cz=(z / cs).floor() as i32;let mut best_y=base_ground;for dz in -1..=1{for dx in -1..=1{let obstacles=self.get_or_build(cx + dx,cz + dz,cfg);for rock in obstacles.iter(){if rock.is_tree{continue;} if (rock.top_y - base_ground).max(0.0) > step_height{continue;} let odx=x - rock.x;let odz=z - rock.z;let r_sq=rock.radius * rock.radius;let d_sq=odx * odx + odz * odz;if d_sq < r_sq{let t=(1.0 - d_sq / r_sq).clamp(0.0,1.0);let sy=rock.base_y + (rock.top_y - rock.base_y).max(0.0) * t.sqrt();if sy > best_y{best_y=sy;}}}}} best_y} #[allow(clippy::too_many_arguments)] pub fn compute_surface_tilt(&self,x:f64,z:f64,rot:f64,half_len:f64,half_width:f64,step_height:f64,cfg:&WorldConfig,)->(f32,f32){let len=half_len.max(0.5);let wid=half_width.max(0.35);let (sin_r,cos_r)=rot.sin_cos();let h_front=self.sample_support_height(x + sin_r * len,z + cos_r * len,step_height,cfg);let h_back=self.sample_support_height(x - sin_r * len,z - cos_r * len,step_height,cfg);let h_left=self.sample_support_height(x + cos_r * wid,z - sin_r * wid,step_height,cfg);let h_right=self.sample_support_height(x - cos_r * wid,z + sin_r * wid,step_height,cfg);let pitch=(- (h_front - h_back).atan2(2.0 * len) as f32).clamp(-0.42,0.42);let roll=((h_left - h_right).atan2(2.0 * wid) as f32).clamp(-0.28,0.28);(pitch,roll)}}
```
### `client_v2/wasm-core/src/chunk_props.rs` | 20602B | 2026-12-04 22:59:50
```rust
use crate::biome::{get_terrain_height,is_near_water,is_under_water,sample_biome,BiomeId,};use crate::foliage::{compose_mat4,compose_slope_aligned_mat4,LAYER_COUNT};use crate::noise::{hash2d,hash_to_float01,splitmix64};use crate::terrain::WorldConfig;const CHUNK_SUB_GRID:usize=8;const SPRUCE_SCALES:[f64;5]=[0.95,1.45,2.25,3.20,4.25];const PINE_SCALES:[f64;4]=[3.2,5.8,9.4,13.0];// Tọa độ thân cây cục bộ (lx, lz, local_radius) khớp 100% với model GLB sau prepareLayerSubMeshes
const SPRUCE_TRUNKS:[(f64,f64,f64);3]=[(0.0,0.0,0.38),(-0.48,3.145,0.30),(0.0,5.07,0.17),];const PINE_TRUNKS:[(f64,f64,f64);3]=[(-0.956,-0.014,0.08),(0.044,-0.024,0.08),(1.039,-0.024,0.08),];fn sample_terrain_mesh_4m(x:f64,z:f64,seed:u64,water_level:f64,chunk_size:f64,)->f64{let cs=if chunk_size > 0.0{chunk_size} else{64.0};let cell=cs / 16.0;let gx=(x / cell).floor();let gz=(z / cell).floor();let u=x / cell - gx;let v=z / cell - gz;let x0=gx * cell;let x1=x0 + cell;let z0=gz * cell;let z1=z0 + cell;let h_d=get_terrain_height(x1,z0,seed,water_level);let h_b=get_terrain_height(x0,z1,seed,water_level);if u + v<=1.0{let h_a=get_terrain_height(x0,z0,seed,water_level);h_a + u * (h_d - h_a) + v * (h_b - h_a)} else{let h_c=get_terrain_height(x1,z1,seed,water_level);h_c + (1.0 - u) * (h_b - h_c) + (1.0 - v) * (h_d - h_c)}} #[allow(clippy::too_many_arguments)] fn validate_and_push_tree_trunks(obstacles:&mut Vec<RockObstacle>,x:f64,z:f64,scale:f64,max_y:f64,max_spread:f64,is_swamp:bool,cfg:&WorldConfig,mat:&[f32;16],trunks:&[(f64,f64,f64);3],)->Option<f64>{let m0=mat[0] as f64;let m2=mat[2] as f64;let m8=mat[8] as f64;let m10=mat[10] as f64;let water_clearance=cfg.water_level + if is_swamp{0.05} else{0.22};let mut min_all=f64::INFINITY;let mut max_eff=f64::NEG_INFINITY;let mut trunk_coords=[(0.0f64,0.0f64,0.0f64);3];for (idx,&(lx,lz,lr)) in trunks.iter().enumerate(){let tx=x + lx * m0 + lz * m8;let tz=z + lx * m2 + lz * m10;let h_raw=get_terrain_height(tx,tz,cfg.world_seed,cfg.water_level);let h_mesh=sample_terrain_mesh_4m(tx,tz,cfg.world_seed,cfg.water_level,cfg.chunk_size,);let h_eff=h_raw.min(h_mesh);let h1=sample_terrain_mesh_4m(tx - 1.2,tz,cfg.world_seed,cfg.water_level,cfg.chunk_size);let h2=sample_terrain_mesh_4m(tx + 1.2,tz,cfg.world_seed,cfg.water_level,cfg.chunk_size);let h3=sample_terrain_mesh_4m(tx,tz - 1.2,cfg.world_seed,cfg.water_level,cfg.chunk_size);let h4=sample_terrain_mesh_4m(tx,tz + 1.2,cfg.world_seed,cfg.water_level,cfg.chunk_size);let trunk_min_h=h_eff.min(h1.min(h2).min(h3.min(h4)));if trunk_min_h < water_clearance||h_eff > max_y{return None;} if !is_swamp&&(is_under_water(tx - 2.5,tz,cfg.world_seed,cfg.water_level)||is_under_water(tx + 2.5,tz,cfg.world_seed,cfg.water_level)||is_under_water(tx,tz - 2.5,cfg.world_seed,cfg.water_level)||is_under_water(tx,tz + 2.5,cfg.world_seed,cfg.water_level)) {return None;} min_all=min_all.min(trunk_min_h);max_eff=max_eff.max(h_eff);trunk_coords[idx]=(tx,tz,(lr * scale).max(0.22));} if max_eff - min_all > max_spread{return None;} for (tx,tz,radius) in trunk_coords{obstacles.push(RockObstacle{x:tx,z:tz,radius,base_y:min_all,top_y:min_all + 25.0,ground_y:min_all,is_tree:true,});} Some(min_all)} const FERN_SCALES:[f32;4]=[1.6,2.5,3.6,5.0];const WEED_SCALES:[f32;4]=[1.4,2.2,3.2,4.4];#[derive(Clone,Copy,Debug)] pub struct RockObstacle{pub x:f64,pub z:f64,pub radius:f64,pub base_y:f64,pub top_y:f64,pub ground_y:f64,pub is_tree:bool,} pub struct ChunkPropsOutput{pub obstacles:Vec<RockObstacle>,pub layer_matrices:[Vec<f32>;LAYER_COUNT],} struct ChunkFootprint{h_center:f64,h_min:f64,h_max:f64,h_avg:f64,slope_x:f32,slope_z:f32,} fn sample_chunk_footprint(x:f64,z:f64,r:f64,seed:u64,water_level:f64,)->ChunkFootprint{let rad=r.max(0.6);let hc=get_terrain_height(x,z,seed,water_level);let hl=get_terrain_height(x - rad,z,seed,water_level);let hr=get_terrain_height(x + rad,z,seed,water_level);let hd=get_terrain_height(x,z - rad,seed,water_level);let hu=get_terrain_height(x,z + rad,seed,water_level);let h_min=hc.min(hl).min(hr).min(hd).min(hu);let h_max=hc.max(hl).max(hr).max(hd).max(hu);let h_avg=(hc + hl + hr + hd + hu) * 0.2;let inv_span=1.0 / (2.0 * rad);ChunkFootprint{h_center:hc,h_min,h_max,h_avg,slope_x:((hr - hl) * inv_span) as f32,slope_z:((hu - hd) * inv_span) as f32,}} #[inline] fn biome_prop_probs(b:BiomeId)->(f64,f64,f64){match b{BiomeId::PineForest=>(0.07,0.16,0.12),BiomeId::Swamp=>(0.03,0.04,0.06),BiomeId::Desert=>(0.17,0.00,0.008),BiomeId::Highlands=>(0.21,0.05,0.03),BiomeId::Plains=>(0.05,0.03,0.02),}} #[inline] fn biome_detail_probs(b:BiomeId)->(f64,f64){match b{BiomeId::Plains=>(0.10,0.42),BiomeId::PineForest=>(0.26,0.18),BiomeId::Swamp=>(0.48,0.18),BiomeId::Desert=>(0.00,0.06),BiomeId::Highlands=>(0.06,0.08),}} /// Sinh vật cản & ma trận 6 layer xác định 100% cho chunk `(cx, cz)`, đồng bộ tuyệt đối với Go Server.
pub fn generate_chunk_props(cx:i32,cz:i32,cfg:&WorldConfig,build_matrices:bool,)->ChunkPropsOutput{let chunk_size=if cfg.chunk_size > 0.0{cfg.chunk_size} else{64.0};let cell_size=chunk_size / (CHUNK_SUB_GRID as f64);let origin_x=(cx as f64) * chunk_size;let origin_z=(cz as f64) * chunk_size;let chunk_seed=hash2d(cx as i64,cz as i64,cfg.world_seed);let mut obstacles=Vec::with_capacity(16);let mut layer_matrices:[Vec<f32>;LAYER_COUNT]=Default::default();for gz in 0..CHUNK_SUB_GRID{for gx in 0..CHUNK_SUB_GRID{let cell_seed=hash2d(gx as i64,gz as i64,chunk_seed);let jx=hash_to_float01(splitmix64(cell_seed ^ 0x1111111111111111));let jz=hash_to_float01(splitmix64(cell_seed ^ 0x2222222222222222));let x=origin_x + ((gx as f64) + 0.12 + jx * 0.76) * cell_size;let z=origin_z + ((gz as f64) + 0.12 + jz * 0.76) * cell_size;if x * x + z * z>=16.0 * 16.0{let biome=sample_biome(x,z,cfg.world_seed);let (rock_prob,spruce_prob,pine_prob)=biome_prop_probs(biome.id);let role_roll=hash_to_float01(splitmix64(cell_seed ^ 0x3333333333333333));let r1=splitmix64(cell_seed ^ 0x4444444444444444);let r2=splitmix64(cell_seed ^ 0x5555555555555555);let r3=splitmix64(cell_seed ^ 0x6666666666666666);let r4=splitmix64(cell_seed ^ 0x7777777777777777);if role_roll < rock_prob{let (max_y,size_boost)=match biome.id{BiomeId::Desert=>(24.0,1.25),BiomeId::Highlands=>(36.0,1.18),_=>(24.0,1.0),};let h_center=get_terrain_height(x,z,cfg.world_seed,cfg.water_level);if h_center>=cfg.water_level - 0.10&&h_center<=max_y{let rx=(1.15 + hash_to_float01(r1) * 2.15) * size_boost;let ry=(0.75 + hash_to_float01(r2) * 2.25) * size_boost;let rz=(1.15 + hash_to_float01(r3) * 2.20) * size_boost;let max_xz=rx.max(rz);let fp=sample_chunk_footprint(x,z,max_xz * 0.65,cfg.world_seed,cfg.water_level,);if fp.h_max - fp.h_min<=ry * 0.55 + 0.25{let mut base_y=fp.h_min.max(fp.h_center - ry * 0.32);base_y-=ry * 0.12;let top_y=base_y + ry;if top_y - fp.h_center>=0.35{obstacles.push(RockObstacle{x,z,radius:max_xz * 0.86,base_y,top_y,ground_y:fp.h_center,is_tree:false,});if build_matrices{let layer_idx=if (r4 % 3)==0{1} else{0};let yaw=(hash_to_float01(r4) * std::f64::consts::TAU) as f32;let mat=compose_slope_aligned_mat4((x - origin_x) as f32,base_y as f32,(z - origin_z) as f32,yaw,(fp.slope_x * 0.45).clamp(-0.25,0.25),(fp.slope_z * 0.45).clamp(-0.25,0.25),rx as f32,ry as f32,rz as f32,);layer_matrices[layer_idx].extend_from_slice(&mat);}}}}} else if role_roll < rock_prob + spruce_prob{let blocked=if biome.id==BiomeId::Swamp{is_under_water(x,z,cfg.world_seed,cfg.water_level)} else{is_near_water(x,z,cfg.world_seed,cfg.water_level)};if !blocked{let s=SPRUCE_SCALES[(r1 % 5) as usize];let fp=sample_chunk_footprint(x,z,s * 0.6,cfg.world_seed,cfg.water_level,);let max_y=if biome.id==BiomeId::Highlands{18.0} else{23.0};if fp.h_center>=cfg.water_level + 0.15&&fp.h_center<=max_y&&fp.h_max - fp.h_min<=2.8 + s * 0.15 {let sf=s as f32;let yaw=(hash_to_float01(r2) * std::f64::consts::TAU) as f32;let tilt_x=(((r3 % 5) as f32) - 2.0) * 0.01;let tilt_z=(((r4 % 3) as f32) - 1.0) * 0.01;let mat_rot=compose_mat4((x - origin_x) as f32,0.0,(z - origin_z) as f32,yaw,tilt_x,tilt_z,sf,sf,sf,);if let Some(min_all)=validate_and_push_tree_trunks(&mut obstacles,x,z,s,max_y,0.85,biome.id==BiomeId::Swamp,cfg,&mat_rot,&SPRUCE_TRUNKS,){if build_matrices{let by=(min_all as f32) - (0.24f32).max(0.16 * sf);let mut mat=mat_rot;mat[13]=by;layer_matrices[2].extend_from_slice(&mat);}}}}} else if role_roll < rock_prob + spruce_prob + pine_prob{let blocked=if biome.id==BiomeId::Swamp{is_under_water(x,z,cfg.world_seed,cfg.water_level)} else{is_near_water(x,z,cfg.world_seed,cfg.water_level)};if !blocked{let s=PINE_SCALES[(r1 % 4) as usize];let fp=sample_chunk_footprint(x,z,s * 0.18,cfg.world_seed,cfg.water_level,);let max_y=if biome.id==BiomeId::Highlands{17.5} else{22.0};if fp.h_center>=cfg.water_level + 0.15&&fp.h_center<=max_y&&fp.h_max - fp.h_min<=2.6 + s * 0.05 {let sf=s as f32;let yaw=(hash_to_float01(r2) * std::f64::consts::TAU) as f32;let tilt_x=(((r3 % 5) as f32) - 2.0) * 0.01;let tilt_z=(((r4 % 3) as f32) - 1.0) * 0.01;let mat_rot=compose_mat4((x - origin_x) as f32,0.0,(z - origin_z) as f32,yaw,tilt_x,tilt_z,sf,sf,sf,);if let Some(min_all)=validate_and_push_tree_trunks(&mut obstacles,x,z,s,max_y,0.65,biome.id==BiomeId::Swamp,cfg,&mat_rot,&PINE_TRUNKS,){if build_matrices{let by=(min_all as f32) - (0.22f32).max(0.05 * sf);let mut mat=mat_rot;mat[13]=by;layer_matrices[3].extend_from_slice(&mat);}}}}}} if build_matrices{let d_seed=splitmix64(cell_seed ^ 0x8888888888888888);let djx=hash_to_float01(splitmix64(d_seed ^ 0x123456789abcdef0));let djz=hash_to_float01(splitmix64(d_seed ^ 0x0fedcba987654321));let dx=origin_x + ((gx as f64) + 0.10 + djx * 0.80) * cell_size;let dz=origin_z + ((gz as f64) + 0.10 + djz * 0.80) * cell_size;if dx * dx + dz * dz < 8.0 * 8.0{continue;} let d_biome=sample_biome(dx,dz,cfg.world_seed);let (fern_prob,weed_prob)=biome_detail_probs(d_biome.id);let d_roll=hash_to_float01(splitmix64(d_seed ^ 0x9999999999999999));let d1=splitmix64(d_seed ^ 0xaaaaaaaaaaaaaaaa);let d2=splitmix64(d_seed ^ 0xbbbbbbbbbbbbbbbb);let yaw=(hash_to_float01(d2) * std::f64::consts::TAU) as f32;if d_roll < fern_prob{let s=FERN_SCALES[(d1 % 4) as usize];let fp=sample_chunk_footprint(dx,dz,(s as f64) * 0.85,cfg.world_seed,cfg.water_level,);let min_y=if d_biome.id==BiomeId::Swamp{cfg.water_level - 0.10} else{cfg.water_level + 0.12};let h_mesh=sample_terrain_mesh_4m(dx,dz,cfg.world_seed,cfg.water_level,chunk_size,);if fp.h_center>=min_y&&fp.h_min>=cfg.water_level + 0.05&&fp.h_center<=18.0&&fp.h_max - fp.h_min<=0.95 + (s as f64) * 0.18 {let by=(fp.h_min.min(h_mesh) as f32) - 0.08 * s;let mat=compose_slope_aligned_mat4((dx - origin_x) as f32,by,(dz - origin_z) as f32,yaw,fp.slope_x.clamp(-0.42,0.42),fp.slope_z.clamp(-0.42,0.42),s,s,s,);layer_matrices[4].extend_from_slice(&mat);}} else if d_roll < fern_prob + weed_prob{let s=WEED_SCALES[(d1 % 4) as usize];let fp=sample_chunk_footprint(dx,dz,(s as f64) * 0.85,cfg.world_seed,cfg.water_level,);let h_mesh=sample_terrain_mesh_4m(dx,dz,cfg.world_seed,cfg.water_level,chunk_size,);if fp.h_center>=cfg.water_level + 0.10&&fp.h_min>=cfg.water_level + 0.05&&fp.h_center<=16.0&&fp.h_max - fp.h_min<=0.95 + (s as f64) * 0.18 {let by=(fp.h_min.min(h_mesh) as f32) - 0.08 * s;let mat=compose_slope_aligned_mat4((dx - origin_x) as f32,by,(dz - origin_z) as f32,yaw,fp.slope_x.clamp(-0.42,0.42),fp.slope_z.clamp(-0.42,0.42),s,s,s,);layer_matrices[5].extend_from_slice(&mat);}}}}} ChunkPropsOutput{obstacles,layer_matrices,}}
```
### `client_v2/wasm-core/src/chunk_terrain.rs` | 7676B | 2026-12-04 22:26:39
```rust
use crate::biome::{get_terrain_height,get_terrain_height_and_biome,BiomeSample};use crate::terrain::{lerp_rgb,TerrainMeshBuffers,WorldConfig};struct SkirtBuffers<'a>{positions:&'a mut Vec<f32>,normals:&'a mut Vec<f32>,uvs:&'a mut Vec<f32>,colors:&'a mut Vec<f32>,biome_weights:&'a mut Vec<f32>,indices:&'a mut Vec<u32>,} fn push_skirt_strip(buf:&mut SkirtBuffers<'_>,src_indices:impl Iterator<Item=usize>,skirt_depth:f32,flip_winding:bool,){let start=(buf.positions.len() / 3) as u32;let mut base_verts:Vec<u32>=Vec::new();for src_idx in src_indices{base_verts.push(src_idx as u32);let p=src_idx * 3;let u=src_idx * 2;let w=src_idx * 4;let pos=[buf.positions[p],buf.positions[p + 1] - skirt_depth,buf.positions[p + 2]];let nrm=[buf.normals[p],buf.normals[p + 1],buf.normals[p + 2]];let uv=[buf.uvs[u],buf.uvs[u + 1]];let col=[buf.colors[p],buf.colors[p + 1],buf.colors[p + 2]];let bw=[buf.biome_weights[w],buf.biome_weights[w + 1],buf.biome_weights[w + 2],buf.biome_weights[w + 3],];buf.positions.extend_from_slice(&pos);buf.normals.extend_from_slice(&nrm);buf.uvs.extend_from_slice(&uv);buf.colors.extend_from_slice(&col);buf.biome_weights.extend_from_slice(&bw);} for i in 0..base_verts.len().saturating_sub(1){let v0=base_verts[i];let v1=base_verts[i + 1];let s0=start + (i as u32);let s1=start + (i as u32) + 1;if flip_winding{buf.indices.extend_from_slice(&[v0,s0,v1,v1,s0,s1]);} else{buf.indices.extend_from_slice(&[v0,v1,s0,v1,s1,s0]);}}} /// Dựng 1 chunk địa hình vô hạn `(cx, cz)` kích thước `chunk_size × chunk_size` kèm `biome_weights` & `skirt_depth`.
pub fn build_infinite_terrain_chunk(wcfg:&WorldConfig,cx:i32,cz:i32,segs_in:usize,skirt_depth:f32,)->TerrainMeshBuffers{let segs=segs_in.max(1);let chunk_size=if wcfg.chunk_size > 0.0{wcfg.chunk_size} else{64.0};let origin_x=(cx as f64) * chunk_size;let origin_z=(cz as f64) * chunk_size;let step=chunk_size / (segs as f64);let verts_row=segs + 1;let grid_w=segs + 3;let main_verts=verts_row * verts_row;let has_skirt=skirt_depth > 0.0;let skirt_verts=if has_skirt{verts_row * 4} else{0};let total_verts=main_verts + skirt_verts;let mut heights=vec![0.0f64;grid_w * grid_w];let mut biomes:Vec<BiomeSample>=Vec::with_capacity(main_verts);for gz in 0..grid_w{let iz=(gz as isize) - 1;let z=origin_z + (iz as f64) * step;let is_core_z=iz>=0&&iz<=(segs as isize);for gx in 0..grid_w{let ix=(gx as isize) - 1;let x=origin_x + (ix as f64) * step;if is_core_z&&ix>=0&&ix<=(segs as isize){let (h,b)=get_terrain_height_and_biome(x,z,wcfg.world_seed,wcfg.water_level);heights[gz * grid_w + gx]=h;biomes.push(b);} else{heights[gz * grid_w + gx]=get_terrain_height(x,z,wcfg.world_seed,wcfg.water_level);}}} let mut positions=Vec::with_capacity(total_verts * 3);let mut normals=Vec::with_capacity(total_verts * 3);let mut uvs=Vec::with_capacity(total_verts * 2);let mut colors=Vec::with_capacity(total_verts * 3);let mut biome_weights=Vec::with_capacity(total_verts * 4);let mut min_height=f32::INFINITY;let ny=(2.0 * step) as f32;for iz in 0..=segs{let z=origin_z + (iz as f64) * step;let v=(iz as f32) / (segs as f32);let gz=iz + 1;for ix in 0..=segs{let x=origin_x + (ix as f64) * step;let u=(ix as f32) / (segs as f32);let gx=ix + 1;let core_idx=iz * verts_row + ix;let y=heights[gz * grid_w + gx];let y32=y as f32;if y32 < min_height{min_height=y32;} positions.extend_from_slice(&[(x - origin_x) as f32,y32,(z - origin_z) as f32]);uvs.extend_from_slice(&[u,v]);let hl=heights[gz * grid_w + gx - 1];let hr=heights[gz * grid_w + gx + 1];let hd=heights[(gz - 1) * grid_w + gx];let hu=heights[(gz + 1) * grid_w + gx];let nx=(hl - hr) as f32;let nz=(hd - hu) as f32;let inv=1.0 / (nx * nx + ny * ny + nz * nz).sqrt().max(1e-6);let nnx=nx * inv;let nny=ny * inv;let nnz=nz * inv;normals.extend_from_slice(&[nnx,nny,nnz]);let b=biomes[core_idx];biome_weights.extend_from_slice(&b.weights);let mut col=b.color;let shore_dist=y32 - (wcfg.water_level as f32);if shore_dist < -0.20{col=lerp_rgb(col,[0.30,0.37,0.28],0.65);} else if shore_dist < 0.75{let sand_t=(1.0 - ((shore_dist - 0.10).abs() / 0.75)).clamp(0.0,1.0);col=lerp_rgb(col,[0.78,0.70,0.50],sand_t * 0.65);} if y32 > 22.0{let snow_t=((y32 - 22.0) / 8.0).clamp(0.0,1.0);col=lerp_rgb(col,[0.82,0.86,0.90],snow_t);} let cliff_t=((0.90 - nny) / 0.24).clamp(0.0,1.0);if cliff_t > 0.01{col=lerp_rgb(col,[0.46,0.48,0.51],cliff_t * 0.82);} colors.extend_from_slice(&[col[0].clamp(0.06,1.0),col[1].clamp(0.06,1.0),col[2].clamp(0.06,1.0),]);}} let skirt_tris=if has_skirt{segs * 4 * 2} else{0};let mut indices=Vec::with_capacity((segs * segs * 2 + skirt_tris) * 3);for lz in 0..segs{for lx in 0..segs{let a=(lz * verts_row + lx) as u32;let b=((lz + 1) * verts_row + lx) as u32;let c=((lz + 1) * verts_row + lx + 1) as u32;let d=(lz * verts_row + lx + 1) as u32;indices.extend_from_slice(&[a,b,d,b,c,d]);}} if has_skirt{let mut skirt=SkirtBuffers{positions:&mut positions,normals:&mut normals,uvs:&mut uvs,colors:&mut colors,biome_weights:&mut biome_weights,indices:&mut indices,};push_skirt_strip(&mut skirt,0..=segs,skirt_depth,false);push_skirt_strip(&mut skirt,(0..=segs).map(|ix| segs * verts_row + ix),skirt_depth,true);push_skirt_strip(&mut skirt,(0..=segs).map(|iz| iz * verts_row),skirt_depth,true);push_skirt_strip(&mut skirt,(0..=segs).map(|iz| iz * verts_row + segs),skirt_depth,false);} if !min_height.is_finite(){min_height=0.0;} TerrainMeshBuffers{positions,normals,uvs,colors,biome_weights,indices,min_height,}}
```
### `client_v2/wasm-core/src/foliage.rs` | 26493B | 2026-12-04 01:20:22
```rust
use crate::terrain::{is_near_water,TerrainHeightfield,WorldConfig};pub const LAYER_COUNT:usize=6;pub const COLLISION_GRID_DIM:usize=30;pub const PROP_CHUNK_GRID:usize=10;#[derive(Clone,Copy)] pub enum CullTier{Rock,Tree,Detail,} /// Cấu trúc SoA (Structure of Arrays) xếp dữ liệu liền kề trong RAM để tối ưu CPU Cache L1 & WASM SIMD128.
#[derive(Default)] pub struct ObstacleStore{pub x:Vec<f32>,pub z:Vec<f32>,pub radius:Vec<f32>,pub base_y:Vec<f32>,pub top_y:Vec<f32>,pub is_tree:Vec<u8>,} impl ObstacleStore{pub fn with_capacity(cap:usize)->Self{Self{x:Vec::with_capacity(cap),z:Vec::with_capacity(cap),radius:Vec::with_capacity(cap),base_y:Vec::with_capacity(cap),top_y:Vec::with_capacity(cap),is_tree:Vec::with_capacity(cap),}} #[inline] pub fn len(&self)->usize{self.x.len()} #[inline] pub fn push(&mut self,x:f64,z:f64,radius:f64,base_y:f64,top_y:f64,is_tree:bool){self.x.push(x as f32);self.z.push(z as f32);self.radius.push(radius as f32);self.base_y.push(base_y as f32);self.top_y.push(top_y as f32);self.is_tree.push(if is_tree{1} else{0});}} #[derive(Clone)] pub struct PropInstance{pub x:f32,pub y:f32,pub z:f32,pub cull_radius:f32,pub tier:CullTier,pub extra_radius:f32,pub density_rank:f32,pub matrix:[f32;16],} pub struct WorldProps{pub obs:ObstacleStore,pub layers:[Vec<PropInstance>;LAYER_COUNT],grid_cells:Vec<Vec<u16> >,grid_limit:f32,grid_inv_cell:f32,max_rock_radius:f32,chunk_matrices:Vec<[Vec<f32>;LAYER_COUNT]>,chunk_bounds:Vec<[[f32;6];LAYER_COUNT]>,} struct FootprintSample{h_center:f64,h_min:f64,h_max:f64,h_avg:f64,slope_x:f32,slope_z:f32,} fn sample_footprint(x:f64,z:f64,r:f64,hf:&TerrainHeightfield)->FootprintSample{let rad=r.max(0.6);let hc=hf.sample_mesh_height(x,z);let hl=hf.sample_mesh_height(x - rad,z);let hr=hf.sample_mesh_height(x + rad,z);let hd=hf.sample_mesh_height(x,z - rad);let hu=hf.sample_mesh_height(x,z + rad);let h_min=hc.min(hl).min(hr).min(hd).min(hu);let h_max=hc.max(hl).max(hr).max(hd).max(hu);let h_avg=(hc + hl + hr + hd + hu) * 0.2;let inv_span=1.0 / (2.0 * rad);FootprintSample{h_center:hc,h_min,h_max,h_avg,slope_x:((hr - hl) * inv_span) as f32,slope_z:((hu - hd) * inv_span) as f32,}} impl WorldProps{pub fn build(cfg:&WorldConfig,hf:&TerrainHeightfield)->Self{let count=cfg.rock_count.max(1);let mut obs=ObstacleStore::with_capacity(count * 2);let mut layers:[Vec<PropInstance>;LAYER_COUNT]=Default::default();// 1. Sinh 140 tảng đá chuẩn hóa 1:1 (bán kính XZ = 1.0, chiều cao Y = 1.0, đáy Y = 0)
for i in 0..count{let fi=i as f64;let angle=fi * 2.3999632 + (i % 5) as f64 * 0.11;let dist=30.0 + (fi * 19.37) % 360.0;let x=angle.cos() * dist;let z=angle.sin() * dist;if (x - cfg.oasis_x).hypot(z - cfg.oasis_z) < cfg.oasis_radius + 10.0{continue;} if (x - cfg.highland_lake_x).hypot(z - cfg.highland_lake_z)< cfg.highland_lake_radius + 10.0 {continue;} if hf.sample_mesh_height(x,z) > 24.0{continue;} let rx=1.15 + (i % 4) as f64 * 0.72;let ry=0.75 + (i % 5) as f64 * 0.58;let rz=1.15 + (i % 3) as f64 * 0.78;let max_xz=rx.max(rz);let fp=sample_footprint(x,z,max_xz * 0.65,hf);if fp.h_max - fp.h_min > ry * 0.55 + 0.25{continue;} let base_y=fp.h_min.max(fp.h_center - ry * 0.32) - ry * 0.12;let top_y=base_y + ry;if top_y - fp.h_center < 0.35{continue;} let radius=max_xz * 0.86;let rock_idx=obs.len();obs.push(x,z,radius,base_y,top_y,false);let layer_idx=if rock_idx % 3==0{1} else{0};let mat=compose_slope_aligned_mat4(x as f32,base_y as f32,z as f32,(i as f32) * 0.9,(fp.slope_x * 0.45).clamp(-0.25,0.25),(fp.slope_z * 0.45).clamp(-0.25,0.25),rx as f32,ry as f32,rz as f32,);layers[layer_idx].push(PropInstance{x:x as f32,y:(base_y + ry * 0.5) as f32,z:z as f32,cull_radius:(max_xz.max(ry) * 1.45) as f32,tier:CullTier::Rock,extra_radius:(max_xz as f32) + 2.0,density_rank:0.0,matrix:mat,});} struct LayerSpec{layer_idx:usize,count:usize,min_dist:f64,dist_span:f64,dist_step:f64,phase:f64,min_y:f64,max_y:f64,scales:&'static [f32],sink_y_mult:f32,center_y_mult:f32,cull_r_mult:f32,footprint_mult:f64,max_relief_base:f64,max_relief_scale:f64,align_to_slope:bool,solid_threshold:f32,trunk_radius_mult:f64,tier:CullTier,} let specs=[LayerSpec{layer_idx:2,count:135,min_dist:34.0,dist_span:355.0,dist_step:27.3,phase:0.0,min_y:-14.0,max_y:23.0,scales:&[0.95,1.45,2.25,3.20,4.25],sink_y_mult:0.16,center_y_mult:4.5,cull_r_mult:12.0,footprint_mult:0.6,max_relief_base:2.8,max_relief_scale:0.15,align_to_slope:false,solid_threshold:2.0,trunk_radius_mult:0.34,tier:CullTier::Tree,},LayerSpec{layer_idx:3,count:95,min_dist:28.0,dist_span:345.0,dist_step:23.7,phase:0.85,min_y:-14.0,max_y:22.0,scales:&[3.2,5.8,9.4,13.0],sink_y_mult:0.04,center_y_mult:0.65,cull_r_mult:2.2,footprint_mult:0.18,max_relief_base:2.6,max_relief_scale:0.05,align_to_slope:false,solid_threshold:8.0,trunk_radius_mult:0.12,tier:CullTier::Tree,},LayerSpec{layer_idx:4,count:180,min_dist:16.0,dist_span:335.0,dist_step:17.9,phase:0.55,min_y:-14.0,max_y:18.0,scales:&[1.6,2.5,3.6,5.0],sink_y_mult:0.06,center_y_mult:0.4,cull_r_mult:3.0,footprint_mult:0.85,max_relief_base:1.5,max_relief_scale:0.35,align_to_slope:true,solid_threshold:f32::MAX,trunk_radius_mult:0.0,tier:CullTier::Detail,},LayerSpec{layer_idx:5,count:190,min_dist:10.0,dist_span:330.0,dist_step:13.4,phase:2.1,min_y:-14.0,max_y:16.0,scales:&[1.4,2.2,3.2,4.4],sink_y_mult:0.05,center_y_mult:0.4,cull_r_mult:3.0,footprint_mult:0.85,max_relief_base:1.4,max_relief_scale:0.35,align_to_slope:true,solid_threshold:f32::MAX,trunk_radius_mult:0.0,tier:CullTier::Detail,},];for sp in specs{for i in 0..sp.count{let fi=i as f64;let angle=fi * 2.3999632 + sp.phase + (i % 7) as f64 * 0.13;let dist=sp.min_dist + (fi * sp.dist_step) % sp.dist_span;let x=angle.cos() * dist;let z=angle.sin() * dist;if is_near_water(x,z,cfg){continue;} let s=sp.scales[i % sp.scales.len()];let fp=sample_footprint(x,z,(s as f64) * sp.footprint_mult,hf);if fp.h_center < sp.min_y||fp.h_center > sp.max_y{continue;} if fp.h_max - fp.h_min > sp.max_relief_base + (s as f64) * sp.max_relief_scale{continue;} if s>=sp.solid_threshold&&sp.trunk_radius_mult > 0.0{obs.push(x,z,(s as f64) * sp.trunk_radius_mult,fp.h_min,fp.h_min + 25.0,true);} let yaw=(i as f32) * 1.43;let (base_y,mat)=if sp.align_to_slope{let by=(fp.h_center.min(fp.h_avg) as f32) - sp.sink_y_mult * s;let m=compose_slope_aligned_mat4(x as f32,by,z as f32,yaw,fp.slope_x.clamp(-0.42,0.42),fp.slope_z.clamp(-0.42,0.42),s,s,s,);(by,m)} else{let by=(fp.h_min as f32) - sp.sink_y_mult * s;let tilt_x=((i % 5) as f32 - 2.0) * 0.01;let tilt_z=((i % 3) as f32 - 1.0) * 0.01;let m=compose_mat4(x as f32,by,z as f32,yaw,tilt_x,tilt_z,s,s,s);(by,m)};layers[sp.layer_idx].push(PropInstance{x:x as f32,y:base_y + sp.center_y_mult * s,z:z as f32,cull_radius:sp.cull_r_mult * s,tier:sp.tier,extra_radius:if matches!(sp.tier,CullTier::Tree){26.0} else{14.0},density_rank:((i * 37) % 100) as f32 / 100.0,matrix:mat,});}} push_shore_ring(&mut layers[5],cfg,hf,cfg.oasis_x,cfg.oasis_z,cfg.oasis_radius,28);push_shore_ring(&mut layers[5],cfg,hf,cfg.highland_lake_x,cfg.highland_lake_z,cfg.highland_lake_radius,32,);// 2. Uniform Spatial Hash Grid 30x30 trên dữ liệu SoA
let grid_limit=cfg.island_limit.max(1.0) as f32;let grid_inv_cell=(COLLISION_GRID_DIM as f32) / (2.0 * grid_limit);let max_g=(COLLISION_GRID_DIM - 1) as isize;let mut grid_cells=vec![Vec::new();COLLISION_GRID_DIM * COLLISION_GRID_DIM];let mut max_rock_radius=0.0f32;for idx in 0..obs.len(){let ox=obs.x[idx];let oz=obs.z[idx];let orad=obs.radius[idx];if orad > max_rock_radius{max_rock_radius=orad;} let gx0=(((ox - orad + grid_limit) * grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let gx1=(((ox + orad + grid_limit) * grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let gz0=(((oz - orad + grid_limit) * grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let gz1=(((oz + orad + grid_limit) * grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let rock_u16=idx as u16;for gz in gz0..=gz1{let row_off=gz * COLLISION_GRID_DIM;for gx in gx0..=gx1{grid_cells[row_off + gx].push(rock_u16);}}} // 3. Chia toàn bộ 6 lớp vật thể vào lưới Static Prop Chunks 10x10 (mỗi ô 90m x 90m)
let chunk_count=PROP_CHUNK_GRID * PROP_CHUNK_GRID;let mut chunk_matrices:Vec<[Vec<f32>;LAYER_COUNT]>=(0..chunk_count).map(|_| Default::default()).collect();let mut chunk_bounds=vec![[[f32::MAX,f32::MAX,f32::MAX,f32::MIN,f32::MIN,f32::MIN];LAYER_COUNT];chunk_count];let inv_chunk_span=(PROP_CHUNK_GRID as f64) / (2.0 * cfg.island_limit.max(1.0));let limit_f64=cfg.island_limit.max(1.0);let max_c=(PROP_CHUNK_GRID - 1) as isize;for (layer_idx,items) in layers.iter().enumerate(){for item in items{let cx=(((item.x as f64 + limit_f64) * inv_chunk_span).floor() as isize).clamp(0,max_c) as usize;let cz=(((item.z as f64 + limit_f64) * inv_chunk_span).floor() as isize).clamp(0,max_c) as usize;let chunk_idx=cz * PROP_CHUNK_GRID + cx;chunk_matrices[chunk_idx][layer_idx].extend_from_slice(&item.matrix);let r=item.cull_radius.max(1.0);let b=&mut chunk_bounds[chunk_idx][layer_idx];b[0]=b[0].min(item.x - r);b[1]=b[1].min(item.y - r);b[2]=b[2].min(item.z - r);b[3]=b[3].max(item.x + r);b[4]=b[4].max(item.y + r);b[5]=b[5].max(item.z + r);}} Self{obs,layers,grid_cells,grid_limit,grid_inv_cell,max_rock_radius,chunk_matrices,chunk_bounds,}} pub fn chunk_layer_slice(&self,cx:usize,cz:usize,layer_id:usize)->Option<&[f32]>{if cx>=PROP_CHUNK_GRID||cz>=PROP_CHUNK_GRID||layer_id>=LAYER_COUNT{return None;} let chunk_idx=cz * PROP_CHUNK_GRID + cx;Some(self.chunk_matrices[chunk_idx][layer_id].as_slice())} pub fn chunk_layer_bounds(&self,cx:usize,cz:usize,layer_id:usize)->Option<[f32;6]>{if cx>=PROP_CHUNK_GRID||cz>=PROP_CHUNK_GRID||layer_id>=LAYER_COUNT{return None;} let chunk_idx=cz * PROP_CHUNK_GRID + cx;if self.chunk_matrices[chunk_idx][layer_id].is_empty(){return None;} Some(self.chunk_bounds[chunk_idx][layer_id])} /// Giải va chạm 3D O(1) trên cấu trúc SoA: nếu độ nhô của đá <= `step_height`, cho bước lên đỉnh vòm đá.
pub fn resolve_collision_3d(&self,x_in:f64,z_in:f64,entity_radius:f64,step_height:f64,ground_y:f64,island_limit:f64,)->(f64,f64,f64){let mut x=x_in as f32;let mut z=z_in as f32;let e_rad=entity_radius as f32;let step_h=step_height as f32;let g_y=ground_y as f32;let search_r=e_rad + self.max_rock_radius;let max_g=(COLLISION_GRID_DIM - 1) as isize;let gx0=(((x - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let gx1=(((x + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let gz0=(((z - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let gz1=(((z + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let obs_x=&self.obs.x;let obs_z=&self.obs.z;let obs_r=&self.obs.radius;let obs_base=&self.obs.base_y;let obs_top=&self.obs.top_y;let obs_tree=&self.obs.is_tree;let mut visited_bits=[0u64;16];let mut support_y=f32::NEG_INFINITY;for gz in gz0..=gz1{let row_off=gz * COLLISION_GRID_DIM;for gx in gx0..=gx1{for &idx_u16 in &self.grid_cells[row_off + gx]{let idx=idx_u16 as usize;if idx < 1024{let word=idx > > 6;let mask=1u64 << (idx & 63);if (visited_bits[word] & mask)!=0{continue;} visited_bits[word] |=mask;} let dx=x - obs_x[idx];let dz=z - obs_z[idx];let dist_sq=dx * dx + dz * dz;let r=obs_r[idx];let top=obs_top[idx];let protrusion=(top - g_y).max(0.0);if obs_tree[idx]==0&&step_h > 0.0&&protrusion<=step_h{let walk_r=r + e_rad * 0.35;let walk_r_sq=walk_r * walk_r;if dist_sq < walk_r_sq{let t=(1.0 - dist_sq / walk_r_sq).clamp(0.0,1.0);let base=obs_base[idx];let rock_h=(top - base).max(0.0);let surface_y=base + rock_h * t.sqrt();if surface_y > support_y{support_y=surface_y;}} continue;} let min_dist=r + e_rad;if dist_sq < min_dist * min_dist{if dist_sq < 1e-6{x+=min_dist;} else{let dist=dist_sq.sqrt();let push=min_dist - dist;x+=(dx / dist) * push;z+=(dz / dist) * push;}}}}} let lim=island_limit as f32;x=x.clamp(-lim,lim);z=z.clamp(-lim,lim);let sup_out=if support_y.is_finite(){support_y as f64} else{f64::NEG_INFINITY};(x as f64,z as f64,sup_out)} /// Lấy độ cao bề mặt hỗ trợ (mặt đất hoặc đỉnh vòm đá bước qua được) tại 1 điểm chân bất kỳ.
pub fn sample_support_height(&self,x_in:f64,z_in:f64,step_height:f64,hf:&TerrainHeightfield,cfg:&WorldConfig,)->f64{let base_ground=hf.sample_entity_ground(x_in,z_in,cfg);if step_height<=0.0{return base_ground;} let x=x_in as f32;let z=z_in as f32;let step_h=step_height as f32;let g_y=base_ground as f32;let search_r=self.max_rock_radius + 0.5;let max_g=(COLLISION_GRID_DIM - 1) as isize;let gx0=(((x - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let gx1=(((x + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let gz0=(((z - search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let gz1=(((z + search_r + self.grid_limit) * self.grid_inv_cell).floor() as isize).clamp(0,max_g) as usize;let mut best_y=g_y;for gz in gz0..=gz1{let row_off=gz * COLLISION_GRID_DIM;for gx in gx0..=gx1{for &idx_u16 in &self.grid_cells[row_off + gx]{let idx=idx_u16 as usize;if self.obs.is_tree[idx]!=0{continue;} let top=self.obs.top_y[idx];if (top - g_y).max(0.0) > step_h{continue;} let dx=x - self.obs.x[idx];let dz=z - self.obs.z[idx];let r=self.obs.radius[idx];let r_sq=r * r;let d_sq=dx * dx + dz * dz;if d_sq < r_sq{let t=(1.0 - d_sq / r_sq).clamp(0.0,1.0);let base=self.obs.base_y[idx];let sy=base + (top - base).max(0.0) * t.sqrt();if sy > best_y{best_y=sy;}}}}} best_y as f64} /// Tính góc nghiêng bám địa hình/đá (pitch, roll) từ 4 điểm chân quanh thân khủng long (O(1)).
#[allow(clippy::too_many_arguments)] pub fn compute_surface_tilt(&self,x:f64,z:f64,rot:f64,half_len:f64,half_width:f64,step_height:f64,hf:&TerrainHeightfield,cfg:&WorldConfig,)->(f32,f32){let len=half_len.max(0.5);let wid=half_width.max(0.35);let (sin_r,cos_r)=rot.sin_cos();// Forward = (sin_r, cos_r), Left (+X cục bộ) = (cos_r, -sin_r)
let h_front=self.sample_support_height(x + sin_r * len,z + cos_r * len,step_height,hf,cfg);let h_back=self.sample_support_height(x - sin_r * len,z - cos_r * len,step_height,hf,cfg);let h_left=self.sample_support_height(x + cos_r * wid,z - sin_r * wid,step_height,hf,cfg);let h_right=self.sample_support_height(x - cos_r * wid,z + sin_r * wid,step_height,hf,cfg);// Trong Three.js: rotation.x âm ngẩng đầu lên dốc; rotation.z dương nâng bên trái (+X)
let pitch=(- (h_front - h_back).atan2(2.0 * len) as f32).clamp(-0.42,0.42);let roll=((h_left - h_right).atan2(2.0 * wid) as f32).clamp(-0.28,0.28);(pitch,roll)}} fn push_shore_ring(out:&mut Vec<PropInstance>,cfg:&WorldConfig,hf:&TerrainHeightfield,lx:f64,lz:f64,radius:f64,count:usize,){for i in 0..count{let a=(i as f64 / count as f64) * std::f64::consts::TAU + (i % 3) as f64 * 0.05;let r=radius + 2.8 + (i % 4) as f64 * 1.3;let x=lx + a.cos() * r;let z=lz + a.sin() * r;let s=1.45 + (i % 3) as f32 * 0.45;let fp=sample_footprint(x,z,(s as f64) * 0.75,hf);if fp.h_center > -0.7&&fp.h_center < 2.6{let base_y=(fp.h_center.min(fp.h_avg) as f32) - 0.04 * s;let mat=compose_slope_aligned_mat4(x as f32,base_y,z as f32,a as f32,fp.slope_x.clamp(-0.35,0.35),fp.slope_z.clamp(-0.35,0.35),s,s,s,);out.push(PropInstance{x:x as f32,y:base_y + 0.5 * s,z:z as f32,cull_radius:3.0 * s,tier:CullTier::Detail,extra_radius:8.0,density_rank:((i * 37) % 100) as f32 / 100.0,matrix:mat,});}}} #[allow(clippy::too_many_arguments)] pub(crate) fn compose_slope_aligned_mat4(tx:f32,ty:f32,tz:f32,yaw:f32,slope_x:f32,slope_z:f32,sx:f32,sy:f32,sz:f32,)->[f32;16]{let mut ux=-slope_x;let mut uy=1.0f32;let mut uz=-slope_z;let u_len=(ux * ux + uy * uy + uz * uz).sqrt().max(1e-5);ux/=u_len;uy/=u_len;uz/=u_len;let (fx_h,fz_h)=yaw.sin_cos();let mut rx=uy * fz_h;let mut ry=uz * fx_h - ux * fz_h;let mut rz=-uy * fx_h;let r_len=(rx * rx + ry * ry + rz * rz).sqrt().max(1e-5);rx/=r_len;ry/=r_len;rz/=r_len;let fx=ry * uz - rz * uy;let fy=rz * ux - rx * uz;let fz=rx * uy - ry * ux;[rx * sx,ry * sx,rz * sx,0.0,ux * sy,uy * sy,uz * sy,0.0,fx * sz,fy * sz,fz * sz,0.0,tx,ty,tz,1.0,]} #[allow(clippy::too_many_arguments)] pub(crate) fn compose_mat4(tx:f32,ty:f32,tz:f32,yaw:f32,pitch:f32,roll:f32,sx:f32,sy:f32,sz:f32,)->[f32;16]{let (s_y,c_y)=yaw.sin_cos();let (s_x,c_x)=pitch.sin_cos();let (s_z,c_z)=roll.sin_cos();let r00=c_y * c_z + s_y * s_x * s_z;let r01=-c_y * s_z + s_y * s_x * c_z;let r02=s_y * c_x;let r10=c_x * s_z;let r11=c_x * c_z;let r12=-s_x;let r20=-s_y * c_z + c_y * s_x * s_z;let r21=s_y * s_z + c_y * s_x * c_z;let r22=c_y * c_x;[r00 * sx,r10 * sx,r20 * sx,0.0,r01 * sy,r11 * sy,r21 * sy,0.0,r02 * sz,r12 * sz,r22 * sz,0.0,tx,ty,tz,1.0,]}
```
### `client_v2/wasm-core/src/lib.rs` | 24069B | 2026-12-04 21:12:01
```rust
mod biome;mod chunk_cache;mod chunk_props;mod chunk_terrain;mod foliage;mod mesh_opt;mod noise;mod terrain;use chunk_cache::ChunkCache;use foliage::{WorldProps,LAYER_COUNT,PROP_CHUNK_GRID};use js_sys::Float32Array;use mesh_opt::{simplify_mesh_buffers,SimplifiedMeshBuffers};use terrain::{build_minimap_region_rgba,build_minimap_rgba,build_terrain_chunk,build_terrain_mesh,get_terrain_height,is_inside_lake,is_near_water,TerrainHeightfield,TerrainMeshBuffers,WorldConfig,};use wasm_bindgen::prelude::*;const EMBED_WORLD:&str=include_str!("../../shared/world_config.json");#[wasm_bindgen] pub struct WorldEngine{cfg:WorldConfig,heightfield:Option<TerrainHeightfield>,props:Option<WorldProps>,chunk_cache:ChunkCache,terrain_mesh:Option<TerrainMeshBuffers>,staged_chunk_props:Option<[Vec<f32>;LAYER_COUNT]>,opt_mesh:Option<SimplifiedMeshBuffers>,} #[wasm_bindgen] impl WorldEngine{fn from_config(cfg:WorldConfig)->Self{let (heightfield,props)=if cfg.infinite_world{(None,None)} else{let hf=TerrainHeightfield::build(&cfg);let pr=WorldProps::build(&cfg,&hf);(Some(hf),Some(pr))};Self{cfg,heightfield,props,chunk_cache:ChunkCache::default_lru(),terrain_mesh:None,staged_chunk_props:None,opt_mesh:None,}} #[wasm_bindgen(constructor)] pub fn new()->Result<WorldEngine,JsValue>{let cfg:WorldConfig=serde_json::from_str(EMBED_WORLD).map_err(|e| JsValue::from_str(&format!("Invalid world_config.json: {e}")))?;Ok(Self::from_config(cfg))} pub fn new_with_seed(seed:u64)->Result<WorldEngine,JsValue>{let mut cfg:WorldConfig=serde_json::from_str(EMBED_WORLD).map_err(|e| JsValue::from_str(&format!("Invalid world_config.json: {e}")))?;cfg.world_seed=seed;Ok(Self::from_config(cfg))} pub fn set_world_seed(&mut self,seed:u64){if self.cfg.world_seed==seed{return;} self.cfg.world_seed=seed;self.chunk_cache.clear();self.terrain_mesh=None;self.staged_chunk_props=None;if self.cfg.infinite_world{self.heightfield=None;self.props=None;} else{let hf=TerrainHeightfield::build(&self.cfg);let pr=WorldProps::build(&self.cfg,&hf);self.heightfield=Some(hf);self.props=Some(pr);}} pub fn get_world_seed(&self)->u64{self.cfg.world_seed} pub fn build_terrain(&mut self){if let Some(hf)=&self.heightfield{self.terrain_mesh=Some(build_terrain_mesh(&self.cfg,hf));}} pub fn build_terrain_chunk(&mut self,cx:usize,cz:usize,grid_size:usize){if let Some(hf)=&self.heightfield{self.terrain_mesh=Some(build_terrain_chunk(&self.cfg,hf,cx,cz,grid_size));}} /// Sinh lưới địa hình 1 chunk vô hạn `(cx, cz)` kèm trọng số 4 kênh biome & skirt. Trả về `min_height`.
pub fn build_infinite_terrain_chunk(&mut self,cx:i32,cz:i32,segs:usize,skirt_depth:f32,)->f32{let mesh=chunk_terrain::build_infinite_terrain_chunk(&self.cfg,cx,cz,segs,skirt_depth);let min_h=mesh.min_height;self.terrain_mesh=Some(mesh);min_h} pub fn take_terrain_positions(&mut self)->Vec<f32>{self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.positions)).unwrap_or_default()} pub fn take_terrain_normals(&mut self)->Vec<f32>{self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.normals)).unwrap_or_default()} pub fn take_terrain_uvs(&mut self)->Vec<f32>{self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.uvs)).unwrap_or_default()} pub fn take_terrain_colors(&mut self)->Vec<f32>{self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.colors)).unwrap_or_default()} pub fn take_terrain_biome_weights(&mut self)->Vec<f32>{self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.biome_weights)).unwrap_or_default()} pub fn take_terrain_min_height(&self)->f32{self.terrain_mesh.as_ref().map_or(0.0,|m| m.min_height)} pub fn has_chunk_local_coords(&self)->bool{true} pub fn has_multi_trunk_collision(&self)->bool{true} pub fn take_terrain_indices(&mut self)->Vec<u32>{let out=self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.indices)).unwrap_or_default();self.terrain_mesh=None;out} pub fn build_chunk_props(&mut self,cx:i32,cz:i32){let out=chunk_props::generate_chunk_props(cx,cz,&self.cfg,true);self.staged_chunk_props=Some(out.layer_matrices);} pub fn take_chunk_layer_matrices(&mut self,layer_id:usize)->Vec<f32>{let Some(layers)=self.staged_chunk_props.as_mut() else{return Vec::new();};if layer_id>=LAYER_COUNT{return Vec::new();} std::mem::take(&mut layers[layer_id])} pub fn get_terrain_height(&self,x:f64,z:f64)->f64{get_terrain_height(x,z,&self.cfg)} pub fn get_mesh_terrain_height(&self,x:f64,z:f64)->f64{if self.cfg.infinite_world{return get_terrain_height(x,z,&self.cfg);} self.heightfield.as_ref().map_or_else(||get_terrain_height(x,z,&self.cfg),|hf| hf.sample_mesh_height(x,z))} pub fn get_entity_ground_height(&self,x:f64,z:f64)->f64{if self.cfg.infinite_world{return ChunkCache::sample_entity_ground(x,z,&self.cfg);} self.heightfield.as_ref().map_or_else(||ChunkCache::sample_entity_ground(x,z,&self.cfg),|hf| hf.sample_entity_ground(x,z,&self.cfg),)} pub fn sample_biome_id(&self,x:f64,z:f64)->u8{biome::sample_biome(x,z,self.cfg.world_seed).id as u8} pub fn is_under_water(&self,x:f64,z:f64)->bool{biome::is_under_water(x,z,self.cfg.world_seed,self.cfg.water_level)} pub fn heightfield_segs(&self)->u32{self.heightfield.as_ref().map_or(0,|hf| hf.segs as u32)} /// Xuất bản đồ độ cao 129x129 (66 KB) để GPU Compute Shader chạy Horizon Occlusion ẩn vật thể sau núi.
pub fn copy_heightfield(&self)->Vec<f32>{self.heightfield.as_ref().map_or_else(Vec::new,|hf| hf.heights.clone())} pub fn is_inside_lake(&self,x:f64,z:f64)->bool{is_inside_lake(x,z,&self.cfg)} pub fn is_near_water(&self,x:f64,z:f64)->bool{is_near_water(x,z,&self.cfg)} pub fn resolve_player_pos(&self,x:f64,z:f64,radius:f64,out_xyz:&mut [f64]){self.resolve_entity_pos_3d(x,z,radius,0.0,out_xyz);} pub fn resolve_entity_pos_3d(&self,x:f64,z:f64,radius:f64,step_height:f64,out_xyz:&mut [f64],){let (rx,ry,rz)=if self.cfg.infinite_world{let (rx,rz,ry)=self.chunk_cache.resolve_collision_3d(x,z,radius,step_height,&self.cfg);(rx,ry,rz)} else if let (Some(hf),Some(props))=(&self.heightfield,&self.props){let base_ground=hf.sample_entity_ground(x,z,&self.cfg);let (rx,rz,rock_y)=props.resolve_collision_3d(x,z,radius,step_height,base_ground,self.cfg.island_limit,);let final_ground=hf.sample_entity_ground(rx,rz,&self.cfg);(rx,final_ground.max(rock_y),rz)} else{(x,get_terrain_height(x,z,&self.cfg),z)};if out_xyz.len()>=3{out_xyz[0]=rx;out_xyz[1]=ry;out_xyz[2]=rz;}} #[allow(clippy::too_many_arguments)] pub fn resolve_entity_pose_3d(&self,x:f64,z:f64,rot:f64,radius:f64,step_height:f64,half_len:f64,half_width:f64,out_pose:&mut [f64],){let (rx,ry,rz,pitch,roll)=if self.cfg.infinite_world{let (rx,rz,ry)=self.chunk_cache.resolve_collision_3d(x,z,radius,step_height,&self.cfg);let (pitch,roll)=self.chunk_cache.compute_surface_tilt(rx,rz,rot,half_len,half_width,step_height,&self.cfg,);(rx,ry,rz,pitch,roll)} else if let (Some(hf),Some(props))=(&self.heightfield,&self.props){let base_ground=hf.sample_entity_ground(x,z,&self.cfg);let (rx,rz,rock_y)=props.resolve_collision_3d(x,z,radius,step_height,base_ground,self.cfg.island_limit,);let final_ground=hf.sample_entity_ground(rx,rz,&self.cfg);let ry=final_ground.max(rock_y);let (pitch,roll)=props.compute_surface_tilt(rx,rz,rot,half_len,half_width,step_height,hf,&self.cfg,);(rx,ry,rz,pitch,roll)} else{(x,get_terrain_height(x,z,&self.cfg),z,0.0,0.0)};if out_pose.len()>=5{out_pose[0]=rx;out_pose[1]=ry;out_pose[2]=rz;out_pose[3]=pitch as f64;out_pose[4]=roll as f64;}} #[allow(clippy::too_many_arguments)] pub fn sample_surface_tilt(&self,x:f64,z:f64,rot:f64,half_len:f64,half_width:f64,step_height:f64,out_tilt:&mut [f32],){let (pitch,roll)=if self.cfg.infinite_world{self.chunk_cache.compute_surface_tilt(x,z,rot,half_len,half_width,step_height,&self.cfg,)} else if let (Some(hf),Some(props))=(&self.heightfield,&self.props){props.compute_surface_tilt(x,z,rot,half_len,half_width,step_height,hf,&self.cfg,)} else{(0.0,0.0)};if out_tilt.len()>=2{out_tilt[0]=pitch;out_tilt[1]=roll;}} /// Cuộn tròn toàn bộ 4.800 cụm cỏ trong 1 lần gọi WASM duy nhất (thay thế 9.600 lần gọi xuyên cầu JS<->WASM).
#[allow(clippy::too_many_arguments)] pub fn wrap_grass_field(&self,cx:f64,cz:f64,origin_x:f64,origin_z:f64,field_span:f64,active_count:usize,force_all:bool,base_x:&[f32],base_z:&[f32],pos_scale:&mut [f32],meta:&mut [f32],)->bool{let count=active_count.min(base_x.len()).min(base_z.len()).min(pos_scale.len() / 4).min(meta.len() / 3);let inv_span=1.0 / field_span.max(1.0);let water_cut=self.cfg.water_level + 0.18;let island_lim=self.cfg.island_limit - 6.0;let infinite=self.cfg.infinite_world;let mut changed=false;for i in 0..count{let bx=base_x[i] as f64;let bz=base_z[i] as f64;let wx=bx + ((cx - bx) * inv_span).round() * field_span;let wz=bz + ((cz - bz) * inv_span).round() * field_span;let rx=(wx - origin_x) as f32;let rz=(wz - origin_z) as f32;let po=i * 4;if !force_all&&pos_scale[po]==rx&&pos_scale[po + 2]==rz{continue;} changed=true;pos_scale[po]=rx;pos_scale[po + 2]=rz;let under_water=if infinite{biome::is_under_water(wx,wz,self.cfg.world_seed,self.cfg.water_level)} else{wx.abs() > island_lim||wz.abs() > island_lim||is_inside_lake(wx,wz,&self.cfg)};if under_water{pos_scale[po + 1]=-20.0;meta[i * 3 + 2]=0.0;continue;} if infinite{let b=biome::sample_biome(wx,wz,self.cfg.world_seed);if b.id==biome::BiomeId::Desert||b.weights[2] > 0.45{pos_scale[po + 1]=-20.0;meta[i * 3 + 2]=0.0;continue;}} let wy=if infinite{get_terrain_height(wx,wz,&self.cfg)} else if let Some(hf)=&self.heightfield{hf.sample_mesh_height(wx,wz)} else{get_terrain_height(wx,wz,&self.cfg)};pos_scale[po + 1]=(wy as f32) - 0.04;meta[i * 3 + 2]=if (water_cut..=16.5).contains(&wy){1.0} else{0.0};} changed} pub fn calc_growth_visual_scale(&self,growth:f32)->f32{0.17 + 1.15 * growth.clamp(0.3,1.35)} pub fn layer_capacity(&self,layer_id:usize)->u32{self.props.as_ref().and_then(|p| p.layers.get(layer_id)).map_or(0,|v| v.len() as u32)} /// Ghi toàn bộ ma trận 4x4 của 1 lớp vật thể cho GPU-Driven Compute Culling.
pub fn write_all_layer_matrices(&self,layer_id:usize,dst:&Float32Array)->u32{let Some(items)=self.props.as_ref().and_then(|p| p.layers.get(layer_id)) else{return 0;};let count=items.len();if count==0||(dst.length() as usize) < count * 16{return 0;} let mut flat=Vec::with_capacity(count * 16);for item in items{flat.extend_from_slice(&item.matrix);} unsafe{let view=Float32Array::view(&flat);dst.set(&view,0);} count as u32} /// Ghi tâm & bán kính bao [x, y, z, cull_radius] của toàn bộ lớp vật thể cho GPU Compute Shader.
pub fn write_all_layer_bounds(&self,layer_id:usize,dst:&Float32Array)->u32{let Some(items)=self.props.as_ref().and_then(|p| p.layers.get(layer_id)) else{return 0;};let count=items.len();if count==0||(dst.length() as usize) < count * 4{return 0;} let mut flat=Vec::with_capacity(count * 4);for item in items{flat.extend_from_slice(&[item.x,item.y,item.z,item.cull_radius]);} unsafe{let view=Float32Array::view(&flat);dst.set(&view,0);} count as u32} pub fn build_minimap_rgba(&self,px_size:usize)->Vec<u8>{build_minimap_rgba(&self.cfg,px_size)} pub fn build_minimap_region_rgba(&self,center_x:f64,center_z:f64,span:f64,px_size:usize,)->Vec<u8>{build_minimap_region_rgba(&self.cfg,center_x,center_z,span,px_size)} pub fn simplify_env_mesh(&mut self,positions:&[f32],normals:&[f32],uvs:&[f32],indices:&[u32],target_tris:u32,alpha_mask:bool,)->u32{let out=simplify_mesh_buffers(positions,normals,uvs,indices,target_tris,alpha_mask);let tris=(out.indices.len() / 3) as u32;self.opt_mesh=Some(out);tris} pub fn take_opt_positions(&mut self)->Vec<f32>{self.opt_mesh.as_mut().map(|m| std::mem::take(&mut m.positions)).unwrap_or_default()} pub fn take_opt_normals(&mut self)->Vec<f32>{self.opt_mesh.as_mut().map(|m| std::mem::take(&mut m.normals)).unwrap_or_default()} pub fn take_opt_uvs(&mut self)->Vec<f32>{self.opt_mesh.as_mut().map(|m| std::mem::take(&mut m.uvs)).unwrap_or_default()} pub fn take_opt_indices(&mut self)->Vec<u32>{let out=self.opt_mesh.as_mut().map(|m| std::mem::take(&mut m.indices)).unwrap_or_default();self.opt_mesh=None;out} pub fn prop_chunk_grid(&self)->u32{PROP_CHUNK_GRID as u32} pub fn chunk_layer_count(&self,cx:usize,cz:usize,layer_id:usize)->u32{self.props.as_ref().and_then(|p| p.chunk_layer_slice(cx,cz,layer_id)).map_or(0,|s| (s.len() / 16) as u32)} pub fn write_chunk_layer_matrices(&self,cx:usize,cz:usize,layer_id:usize,dst:&Float32Array,)->u32{let Some(buf)=self.props.as_ref().and_then(|p| p.chunk_layer_slice(cx,cz,layer_id)) else{return 0;};let count=buf.len() / 16;if count > 0&&(dst.length() as usize)>=buf.len(){unsafe{let view=Float32Array::view(buf);dst.set(&view,0);}} count as u32} pub fn get_chunk_layer_bounds(&self,cx:usize,cz:usize,layer_id:usize,out_bounds:&mut [f32],)->bool{if out_bounds.len() < 6{return false;} let Some(bounds)=self.props.as_ref().and_then(|p| p.chunk_layer_bounds(cx,cz,layer_id)) else{return false;};out_bounds[..6].copy_from_slice(&bounds);true}} #[cfg(test)] mod tests{use super::*;#[test] fn test_terrain_height_5_sync_points(){let eng=WorldEngine::new().expect("WorldEngine::new");let points=[(0.0,0.0),(123.4,-567.8),(-4096.2,8192.5),(50000.0,-50000.0),(64.0,64.0),];assert!((eng.get_terrain_height(0.0,0.0) - 0.8).abs() < 1e-12);for (x,z) in points{let h=eng.get_terrain_height(x,z);let b=biome::sample_biome(x,z,eng.get_world_seed());let sum=b.weights[0] + b.weights[1] + b.weights[2] + b.weights[3];assert!(h.is_finite(),"height must be finite at ({x}, {z})");assert!((sum - 1.0).abs() < 1e-4,"weights sum={sum} at ({x}, {z})");println!("RUST POINT ({:.1}, {:.1}) => height={:.15} biome={:?}",x,z,h,b.id);}} #[test] fn test_seed_override_infinite_chunks_and_lru(){let mut eng=WorldEngine::new_with_seed(123456789).expect("new_with_seed");assert_eq!(eng.get_world_seed(),123456789);let h1=eng.get_terrain_height(500.0,-300.0);eng.set_world_seed(20261130);assert_eq!(eng.get_world_seed(),20261130);let h2=eng.get_terrain_height(500.0,-300.0);assert!((h1 - h2).abs() > 1e-4);let min_h=eng.build_infinite_terrain_chunk(2,-3,16,2.0);assert!(min_h.is_finite());assert!(eng.has_chunk_local_coords());let pos=eng.take_terrain_positions();let weights=eng.take_terrain_biome_weights();let idx=eng.take_terrain_indices();let vert_count=pos.len() / 3;assert_eq!(weights.len(),vert_count * 4);assert!(!idx.is_empty());assert!(pos[0].abs()<=1e-4&&pos[2].abs()<=1e-4);let region=eng.build_minimap_region_rgba(1280.0,-2560.0,1024.0,64);assert_eq!(region.len(),64 * 64 * 4);eng.build_chunk_props(2,-3);let mut total_mats=0usize;for layer_id in 0..LAYER_COUNT{let mats=eng.take_chunk_layer_matrices(layer_id);assert_eq!(mats.len() % 16,0);total_mats+=mats.len() / 16;} assert!(total_mats > 0);let mut pose=[0.0f64;5];for i in 0..160{let wx=(i as f64) * 64.0 + 12.0;let wz=- (i as f64) * 64.0 - 8.0;eng.resolve_entity_pose_3d(wx,wz,0.5,1.1,0.8,2.2,0.9,&mut pose);assert!(pose[1].is_finite());} eng.resolve_entity_pose_3d(50000.0,-50000.0,0.0,1.0,0.8,2.0,0.8,&mut pose);assert!((pose[0] - 50000.0).abs() < 25.0);assert!((pose[2] + 50000.0).abs() < 25.0);let mut tree_checked=0usize;let mut tree_verified=0usize;let entity_r=0.85f64;for cx in -3..=3{for cz in -3..=3{let out=chunk_props::generate_chunk_props(cx,cz,&eng.cfg,false);for obs in out.obstacles.iter().filter(|o| o.is_tree){tree_checked+=1;let min_dist=obs.radius + entity_r;for k in 0..8{let ang=(k as f64) * std::f64::consts::FRAC_PI_4;let (dz,dx)=ang.sin_cos();let outside_x=obs.x + dx * (min_dist + 0.4);let outside_z=obs.z + dz * (min_dist + 0.4);eng.resolve_entity_pos_3d(outside_x,outside_z,entity_r,1.15,&mut pose);if (pose[0] - outside_x).hypot(pose[2] - outside_z) > 0.05{continue;} let into_x=obs.x + dx * (min_dist * 0.4);let into_z=obs.z + dz * (min_dist * 0.4);eng.resolve_entity_pos_3d(into_x,into_z,entity_r,1.15,&mut pose);let dist=(pose[0] - obs.x).hypot(pose[2] - obs.z);assert!(dist>=min_dist - 0.02,"entity penetrated tree trunk at ({}, {}): dist={} < min={}",obs.x,obs.z,dist,min_dist);tree_verified+=1;break;}}}} assert!(tree_checked > 0&&tree_verified > 0);} #[test] fn test_resolve_entity_pos_3d_far_coords(){let eng=WorldEngine::new().expect("WorldEngine::new");let mut out=[0.0f64;3];eng.resolve_entity_pos_3d(250.0,-400.0,1.0,0.8,&mut out);assert!((out[0] - 250.0).abs() < 25.0,"out_xyz[0]={}",out[0]);assert!((out[2] + 400.0).abs() < 25.0,"out_xyz[2]={}",out[2]);let ground=eng.get_entity_ground_height(out[0],out[2]);assert!(out[1].is_finite()&&(out[1] - ground).abs() < 15.0&&out[1]>=ground - 1e-4,"out_xyz[1]={}, ground={}",out[1],ground);}}
```
### `client_v2/wasm-core/src/mesh_opt.rs` | 17245B | 2026-12-04 23:09:05
```rust
use std::collections::{HashMap,HashSet};#[derive(Default)] pub struct SimplifiedMeshBuffers{pub positions:Vec<f32>,pub normals:Vec<f32>,pub uvs:Vec<f32>,pub indices:Vec<u32>,} /// Rút gọn lưới .glb môi trường (đá/thân cây/cành lá) ngay trong Rust WASM để giữ nguyên dáng model thật mà giảm mạnh tam giác cho iGPU.
pub fn simplify_mesh_buffers(positions:&[f32],normals:&[f32],uvs:&[f32],indices:&[u32],target_tris:u32,alpha_mask:bool,)->SimplifiedMeshBuffers{let vert_count=positions.len() / 3;let tri_count=indices.len() / 3;if vert_count==0||tri_count==0{return SimplifiedMeshBuffers::default();} let has_normals=normals.len()>=vert_count * 3;let has_uvs=uvs.len()>=vert_count * 2;if target_tris==0||(tri_count as u32)<=target_tris{return copy_raw_buffers(positions,normals,uvs,indices,vert_count,has_normals,has_uvs);} if alpha_mask{if let Some(thinned)=try_thin_foliage_components(positions,normals,uvs,indices,target_tris,has_normals,has_uvs) {return thinned;}} simplify_surface_clustering(positions,normals,uvs,indices,target_tris,has_normals,has_uvs,)} fn copy_raw_buffers(positions:&[f32],normals:&[f32],uvs:&[f32],indices:&[u32],vert_count:usize,has_normals:bool,has_uvs:bool,)->SimplifiedMeshBuffers{let norm_vec=if has_normals{normals[..vert_count * 3].to_vec()} else{let mut n=Vec::with_capacity(vert_count * 3);for _ in 0..vert_count{n.extend_from_slice(&[0.0,1.0,0.0]);} n};let uv_vec=if has_uvs{uvs[..vert_count * 2].to_vec()} else{vec![0.0;vert_count * 2]};SimplifiedMeshBuffers{positions:positions[..vert_count * 3].to_vec(),normals:norm_vec,uvs:uv_vec,indices:indices[..(indices.len() / 3) * 3].to_vec(),}} fn find_root(parent:&mut [i32],mut x:usize)->usize{while parent[x]>=0{let p=parent[x] as usize;if parent[p]>=0{parent[x]=parent[p];} x=p;} x} fn union_roots(parent:&mut [i32],a:usize,b:usize){let mut ra=find_root(parent,a);let mut rb=find_root(parent,b);if ra==rb{return;} if parent[ra] > parent[rb]{std::mem::swap(&mut ra,&mut rb);} parent[ra]+=parent[rb];parent[rb]=ra as i32;} fn expand_morton_10(v:u32)->u32{let mut x=v & 0x3ff;x=(x | (x << 16)) & 0x0300_00ff;x=(x | (x << 8)) & 0x0300_f00f;x=(x | (x << 4)) & 0x030c_30c3;x=(x | (x << 2)) & 0x0924_9249;x} /// Dành cho tán lá / kim thông rời (như pine_sapling 25,452 cụm kim): lọc thưa đều theo không gian Morton 3D và phồng nhẹ mỗi cụm giữ lại để giữ nguyên tán rậm mà giữ 100% UV chuẩn.
fn try_thin_foliage_components(positions:&[f32],normals:&[f32],uvs:&[f32],indices:&[u32],target_tris:u32,has_normals:bool,has_uvs:bool,)->Option<SimplifiedMeshBuffers>{let vert_count=positions.len() / 3;let tri_count=indices.len() / 3;let mut parent=vec![-1i32;vert_count];for t in 0..tri_count{let a=indices[t * 3] as usize;let b=indices[t * 3 + 1] as usize;let c=indices[t * 3 + 2] as usize;if a < vert_count&&b < vert_count&&c < vert_count{union_roots(&mut parent,a,b);union_roots(&mut parent,b,c);}} let mut root_to_comp=vec![u32::MAX;vert_count];let mut tri_comp=vec![0u32;tri_count];let mut comp_tris:Vec<u32>=Vec::new();let mut comp_count=0usize;for t in 0..tri_count{let a=indices[t * 3] as usize;if a>=vert_count{continue;} let ra=find_root(&mut parent,a);let mut cid=root_to_comp[ra];if cid==u32::MAX{cid=comp_count as u32;root_to_comp[ra]=cid;comp_tris.push(0);comp_count+=1;} tri_comp[t]=cid;comp_tris[cid as usize]+=1;} // Chỉ dùng lọc cụm lá khi mô hình có nhiều mảnh lá/kim rời nhau (vd: pine_sapling 25k, spruce 622, fern 53)
if comp_count < 24{return None;} let mut comp_sum_x=vec![0.0f64;comp_count];let mut comp_sum_y=vec![0.0f64;comp_count];let mut comp_sum_z=vec![0.0f64;comp_count];let mut comp_vcnt=vec![0u32;comp_count];let mut min_p=[f32::MAX;3];let mut max_p=[f32::MIN;3];for v in 0..vert_count{let px=positions[v * 3];let py=positions[v * 3 + 1];let pz=positions[v * 3 + 2];min_p[0]=min_p[0].min(px);min_p[1]=min_p[1].min(py);min_p[2]=min_p[2].min(pz);max_p[0]=max_p[0].max(px);max_p[1]=max_p[1].max(py);max_p[2]=max_p[2].max(pz);let rv=find_root(&mut parent,v);let cid=root_to_comp[rv];if cid!=u32::MAX{let ci=cid as usize;comp_sum_x[ci]+=px as f64;comp_sum_y[ci]+=py as f64;comp_sum_z[ci]+=pz as f64;comp_vcnt[ci]+=1;}} let span_x=(max_p[0] - min_p[0]).max(1e-4);let span_y=(max_p[1] - min_p[1]).max(1e-4);let span_z=(max_p[2] - min_p[2]).max(1e-4);let axis_x=(min_p[0] + max_p[0]) * 0.5;let axis_z=(min_p[2] + max_p[2]) * 0.5;let mut comp_centroids=vec![[0.0f32;3];comp_count];let mut is_large_comp=vec![false;comp_count];let mut keep_comp=vec![false;comp_count];let mut large_tris=0u32;let mut small_tris=0u32;let mut small_comps:Vec<(u32,f32,usize)>=Vec::new();for ci in 0..comp_count{let n=comp_vcnt[ci].max(1) as f64;let cx=(comp_sum_x[ci] / n) as f32;let cy=(comp_sum_y[ci] / n) as f32;let cz=(comp_sum_z[ci] / n) as f32;comp_centroids[ci]=[cx,cy,cz];if comp_tris[ci]>=12{is_large_comp[ci]=true;keep_comp[ci]=true;large_tris+=comp_tris[ci];} else{small_tris+=comp_tris[ci];let qx=(((cx - min_p[0]) / span_x).clamp(0.0,1.0) * 1023.0) as u32;let qy=(((cy - min_p[1]) / span_y).clamp(0.0,1.0) * 1023.0) as u32;let qz=(((cz - min_p[2]) / span_z).clamp(0.0,1.0) * 1023.0) as u32;let code=expand_morton_10(qx) | (expand_morton_10(qy) << 1) | (expand_morton_10(qz) << 2);let dx=cx - axis_x;let dz=cz - axis_z;small_comps.push((code,dx * dx + dz * dz,ci));}} let small_count=small_comps.len();if small_count==0{return None;} let small_target=target_tris.saturating_sub(large_tris);let avg_small_tris=(small_tris as f32 / small_count as f32).max(1.0);let desired_small=((small_target as f32 / avg_small_tris).round() as usize).clamp(1.min(small_count),small_count);let keep_ratio=desired_small as f32 / small_count as f32;let puff=(1.0 / keep_ratio.powf(0.24)).clamp(1.0,1.24);if small_count < 64{small_comps.sort_unstable_by(|a,b| a.1.total_cmp(&b.1));for &(_,_,ci) in small_comps.iter().take(desired_small){keep_comp[ci]=true;}} else{small_comps.sort_unstable_by_key(|item| item.0);for (sorted_idx,&(_,_,ci)) in small_comps.iter().enumerate(){let b0=(sorted_idx * desired_small) / small_count;let b1=((sorted_idx + 1) * desired_small) / small_count;if b1 > b0{keep_comp[ci]=true;}}} let est_tris=(target_tris as usize).min(tri_count);let mut old_to_new=vec![u32::MAX;vert_count];let mut out_pos=Vec::with_capacity(est_tris * 4);let mut out_norm=Vec::with_capacity(est_tris * 4);let mut out_uv=Vec::with_capacity(est_tris * 3);let mut out_idx=Vec::with_capacity(est_tris * 3);for t in 0..tri_count{let ci=tri_comp[t] as usize;if !keep_comp[ci]{continue;} let centroid=comp_centroids[ci];let comp_puff=if is_large_comp[ci]{1.0} else{puff};let a=indices[t * 3] as usize;let b=indices[t * 3 + 1] as usize;let c=indices[t * 3 + 2] as usize;if a>=vert_count||b>=vert_count||c>=vert_count{continue;} for orig in [a,b,c]{let mut mapped=old_to_new[orig];if mapped==u32::MAX{mapped=(out_pos.len() / 3) as u32;old_to_new[orig]=mapped;let px=centroid[0] + (positions[orig * 3] - centroid[0]) * comp_puff;let py=centroid[1] + (positions[orig * 3 + 1] - centroid[1]) * comp_puff;let pz=centroid[2] + (positions[orig * 3 + 2] - centroid[2]) * comp_puff;out_pos.extend_from_slice(&[px,py,pz]);if has_normals{out_norm.extend_from_slice(&[normals[orig * 3],normals[orig * 3 + 1],normals[orig * 3 + 2],]);} else{out_norm.extend_from_slice(&[0.0,1.0,0.0]);} if has_uvs{out_uv.extend_from_slice(&[uvs[orig * 2],uvs[orig * 2 + 1]]);} else{out_uv.extend_from_slice(&[0.0,0.0]);}} out_idx.push(mapped);}} if out_idx.is_empty(){return None;} Some(SimplifiedMeshBuffers{positions:out_pos,normals:out_norm,uvs:out_uv,indices:out_idx,})} fn simplify_surface_clustering(positions:&[f32],normals:&[f32],uvs:&[f32],indices:&[u32],target_tris:u32,has_normals:bool,has_uvs:bool,)->SimplifiedMeshBuffers{let vert_count=positions.len() / 3;let mut min_p=[f32::MAX;3];let mut max_p=[f32::MIN;3];for v in 0..vert_count{let px=positions[v * 3];let py=positions[v * 3 + 1];let pz=positions[v * 3 + 2];min_p[0]=min_p[0].min(px);min_p[1]=min_p[1].min(py);min_p[2]=min_p[2].min(pz);max_p[0]=max_p[0].max(px);max_p[1]=max_p[1].max(py);max_p[2]=max_p[2].max(pz);} let mut grid=((target_tris as f32 / 3.5).sqrt().round() as u32).clamp(10,48);let mut res=run_clustering_pass(positions,normals,uvs,indices,min_p,max_p,grid,has_normals,has_uvs,);let out_tris=(res.indices.len() / 3) as u32;if out_tris > target_tris.saturating_mul(135) / 100&&grid > 6{let scale=(target_tris as f32 / out_tris.max(1) as f32).sqrt();let next_grid=((grid as f32 * scale).round() as u32).clamp(5,grid - 1);if next_grid < grid{grid=next_grid;let retry=run_clustering_pass(positions,normals,uvs,indices,min_p,max_p,grid,has_normals,has_uvs,);if !retry.indices.is_empty(){res=retry;}}} if res.indices.is_empty(){return copy_raw_buffers(positions,normals,uvs,indices,vert_count,has_normals,has_uvs);} res} #[allow(clippy::too_many_arguments)] fn run_clustering_pass(positions:&[f32],normals:&[f32],uvs:&[f32],indices:&[u32],min_p:[f32;3],max_p:[f32;3],grid:u32,has_normals:bool,has_uvs:bool,)->SimplifiedMeshBuffers{let vert_count=positions.len() / 3;let tri_count=indices.len() / 3;let sx=(grid as f32) / (max_p[0] - min_p[0]).max(1e-5);let sy=(grid as f32) / (max_p[1] - min_p[1]).max(1e-5);let sz=(grid as f32) / (max_p[2] - min_p[2]).max(1e-5);let max_g=(grid - 1) as i32;let mut cluster_map:HashMap<u64,u32>=HashMap::with_capacity(vert_count / 4 + 16);let mut vmap=vec![0u32;vert_count];let mut sum_pos:Vec<[f64;3]>=Vec::new();let mut sum_norm:Vec<[f32;3]>=Vec::new();let mut anchor_uv:Vec<[f32;2]>=Vec::new();let mut sum_uv:Vec<[f64;2]>=Vec::new();let mut uv_counts:Vec<u32>=Vec::new();let mut counts:Vec<u32>=Vec::new();for i in 0..vert_count{let px=positions[i * 3];let py=positions[i * 3 + 1];let pz=positions[i * 3 + 2];let gx=(((px - min_p[0]) * sx) as i32).clamp(0,max_g) as u64;let gy=(((py - min_p[1]) * sy) as i32).clamp(0,max_g) as u64;let gz=(((pz - min_p[2]) * sz) as i32).clamp(0,max_g) as u64;// Gom đỉnh thuần theo ô không gian 3D để bề mặt đá kín tuyệt đối, không bị xé lỗ tại đường cắt UV
let key=(gx << 32) | (gy << 16) | gz;let cid=match cluster_map.get(&key){Some(&id)=>id,None=>{let id=counts.len() as u32;cluster_map.insert(key,id);sum_pos.push([0.0;3]);sum_norm.push([0.0;3]);let au=if has_uvs{uvs[i * 2]} else{0.0};let av=if has_uvs{uvs[i * 2 + 1]} else{0.0};anchor_uv.push([au,av]);sum_uv.push([0.0;2]);uv_counts.push(0);counts.push(0);id}};let idx=cid as usize;vmap[i]=cid;counts[idx]+=1;sum_pos[idx][0]+=px as f64;sum_pos[idx][1]+=py as f64;sum_pos[idx][2]+=pz as f64;if has_normals{sum_norm[idx][0]+=normals[i * 3];sum_norm[idx][1]+=normals[i * 3 + 1];sum_norm[idx][2]+=normals[i * 3 + 2];} else{sum_norm[idx][1]+=1.0;} if has_uvs{let u=uvs[i * 2];let v=uvs[i * 2 + 1];if (u - anchor_uv[idx][0]).abs() < 0.35&&(v - anchor_uv[idx][1]).abs() < 0.35{sum_uv[idx][0]+=u as f64;sum_uv[idx][1]+=v as f64;uv_counts[idx]+=1;}}} let c_len=counts.len();let mut out_pos=Vec::with_capacity(c_len * 3);let mut out_norm=Vec::with_capacity(c_len * 3);let mut out_uv=Vec::with_capacity(c_len * 2);for i in 0..c_len{let inv=1.0 / counts[i].max(1) as f64;out_pos.push((sum_pos[i][0] * inv) as f32);out_pos.push((sum_pos[i][1] * inv) as f32);out_pos.push((sum_pos[i][2] * inv) as f32);let nx=sum_norm[i][0];let ny=sum_norm[i][1];let nz=sum_norm[i][2];let n_len=(nx * nx + ny * ny + nz * nz).sqrt();if n_len > 1e-6{out_norm.push(nx / n_len);out_norm.push(ny / n_len);out_norm.push(nz / n_len);} else{out_norm.extend_from_slice(&[0.0,1.0,0.0]);} if uv_counts[i] > 0{let u_inv=1.0 / uv_counts[i] as f64;out_uv.push((sum_uv[i][0] * u_inv) as f32);out_uv.push((sum_uv[i][1] * u_inv) as f32);} else{out_uv.push(anchor_uv[i][0]);out_uv.push(anchor_uv[i][1]);}} let mut seen_tris:HashSet<u128>=HashSet::with_capacity(tri_count / 8 + 32);let mut out_idx=Vec::with_capacity((tri_count / 4 + 32) * 3);for t in 0..tri_count{let ia=indices[t * 3] as usize;let ib=indices[t * 3 + 1] as usize;let ic=indices[t * 3 + 2] as usize;if ia>=vert_count||ib>=vert_count||ic>=vert_count{continue;} let a=vmap[ia];let b=vmap[ib];let c=vmap[ic];if a==b||b==c||c==a{continue;} let mut sorted=[a,b,c];sorted.sort_unstable();let tri_key=((sorted[0] as u128) << 64) | ((sorted[1] as u128) << 32) | (sorted[2] as u128);if seen_tris.insert(tri_key){out_idx.extend_from_slice(&[a,b,c]);}} SimplifiedMeshBuffers{positions:out_pos,normals:out_norm,uvs:out_uv,indices:out_idx,}}
```
### `client_v2/wasm-core/src/noise.rs` | 4452B | 2026-12-04 01:17:10
```rust
const INV_TWO_POW_53:f64=1.0 / 9007199254740992.0;const SQRT2:f64=1.4142135623730951;// Bảng 16 vector gradient đơn vị cố định (f64) khớp 100% với Go Server.
const GRAD2_TABLE:[[f64;2];16]=[[1.0,0.0],[0.9238795325112867,0.3826834323650898],[0.7071067811865476,0.7071067811865476],[0.3826834323650898,0.9238795325112867],[0.0,1.0],[-0.3826834323650898,0.9238795325112867],[-0.7071067811865476,0.7071067811865476],[-0.9238795325112867,0.3826834323650898],[-1.0,0.0],[-0.9238795325112867,-0.3826834323650898],[-0.7071067811865476,-0.7071067811865476],[-0.3826834323650898,-0.9238795325112867],[0.0,-1.0],[0.3826834323650898,-0.9238795325112867],[0.7071067811865476,-0.7071067811865476],[0.9238795325112867,-0.3826834323650898],];#[inline] pub fn clamp_f64(v:f64,min_v:f64,max_v:f64)->f64{if v < min_v{min_v} else if v > max_v{max_v} else{v}} #[inline] pub fn clamp01(v:f64)->f64{clamp_f64(v,0.0,1.0)} #[inline] pub fn smoothstep(edge0:f64,edge1:f64,x:f64)->f64{if edge1<=edge0{return if x < edge0{0.0} else{1.0};} let t=clamp01((x - edge0) / (edge1 - edge0));t * t * (3.0 - 2.0 * t)} /// SplitMix64 trộn bit xác định chuẩn 64-bit giống hệt Go.
#[inline] pub fn splitmix64(mut z:u64)->u64{z=(z ^ (z > > 30)).wrapping_mul(0xbf58476d1ce4e5b9);z=(z ^ (z > > 27)).wrapping_mul(0x94d049bb133111eb);z ^ (z > > 31)} /// Hash 2D xác định cho tọa độ nguyên (cả âm và dương lớn) + seed.
#[inline] pub fn hash2d(ix:i64,iz:i64,seed:u64)->u64{let mut h=seed ^ 0x9e3779b97f4a7c15;h=splitmix64(h ^ (ix as u64).wrapping_mul(0x9e3779b97f4a7c15));h=splitmix64(h ^ (iz as u64).wrapping_mul(0xc2b2ae3d27d4eb4f));splitmix64(h)} #[inline] pub fn hash_to_float01(h:u64)->f64{((h > > 11) as f64) * INV_TWO_POW_53} #[inline] pub fn hash2d_float01(ix:i64,iz:i64,seed:u64)->f64{hash_to_float01(hash2d(ix,iz,seed))} #[inline] fn grad_dot(ix:i64,iz:i64,dx:f64,dz:f64,seed:u64)->f64{let g=GRAD2_TABLE[(hash2d(ix,iz,seed) & 15) as usize];g[0] * dx + g[1] * dz} /// Gradient Noise 2D nội suy Quintic chuẩn IEEE-754.
pub fn noise2d(x:f64,z:f64,seed:u64)->f64{let fx=x.floor();let fz=z.floor();let ix=fx as i64;let iz=fz as i64;let tx=x - fx;let tz=z - fz;let u=tx * tx * tx * (tx * (tx * 6.0 - 15.0) + 10.0);let v=tz * tz * tz * (tz * (tz * 6.0 - 15.0) + 10.0);let n00=grad_dot(ix,iz,tx,tz,seed);let n10=grad_dot(ix + 1,iz,tx - 1.0,tz,seed);let n01=grad_dot(ix,iz + 1,tx,tz - 1.0,seed);let n11=grad_dot(ix + 1,iz + 1,tx - 1.0,tz - 1.0,seed);let nx0=n00 + u * (n10 - n00);let nx1=n01 + u * (n11 - n01);(nx0 + v * (nx1 - nx0)) * SQRT2} /// Fractal Brownian Motion chuẩn hóa trong [-1, 1].
pub fn fbm2d(x:f64,z:f64,seed:u64,octaves:usize,lacunarity:f64,gain:f64)->f64{let mut sum=0.0;let mut amp=1.0;let mut freq=1.0;let mut norm=0.0;for i in 0..octaves{let oct_seed=seed.wrapping_add((i as u64).wrapping_mul(0x9e3779b97f4a7c15));sum+=noise2d(x * freq,z * freq,oct_seed) * amp;norm+=amp;amp*=gain;freq*=lacunarity;} if norm<=0.0{return 0.0;} sum / norm} /// Ridged Multifractal Noise tạo sống núi sắc nét trong [0, 1].
pub fn ridged2d(x:f64,z:f64,seed:u64,octaves:usize,lacunarity:f64,gain:f64)->f64{let mut sum=0.0;let mut amp=0.5;let mut freq=1.0;let mut weight=1.0;let mut norm=0.0;for i in 0..octaves{let oct_seed=seed.wrapping_add((i as u64).wrapping_mul(0xbf58476d1ce4e5b9));let mut n=noise2d(x * freq,z * freq,oct_seed);if n < 0.0{n=-n;} let mut signal=1.0 - n;if signal < 0.0{signal=0.0;} signal=signal * signal * weight;weight=clamp01(signal * 1.8);sum+=signal * amp;norm+=amp;amp*=gain;freq*=lacunarity;} if norm<=0.0{return 0.0;} clamp01(sum / norm)}
```
### `client_v2/wasm-core/src/terrain.rs` | 14465B | 2026-12-04 14:15:03
```rust
use serde::Deserialize;use crate::biome::{get_terrain_height as biome_get_terrain_height,is_near_water as biome_is_near_water,is_under_water as biome_is_under_water,sample_biome as biome_sample,};fn default_world_seed()->u64{20261130} fn default_chunk_size()->f64{64.0} fn default_infinite_world()->bool{true} #[derive(Debug,Clone,Deserialize)] #[serde(rename_all="camelCase")] #[allow(dead_code)] pub struct WorldConfig{#[serde(default="default_world_seed")] pub world_seed:u64,#[serde(default="default_chunk_size")] pub chunk_size:f64,#[serde(default="default_infinite_world")] pub infinite_world:bool,pub oasis_x:f64,pub oasis_z:f64,pub oasis_radius:f64,pub highland_lake_x:f64,pub highland_lake_z:f64,pub highland_lake_radius:f64,pub island_limit:f64,pub water_level:f64,pub terrain_size:f64,pub terrain_segments:usize,pub rock_count:usize,pub initial_plant_count:usize,} pub struct TerrainMeshBuffers{pub positions:Vec<f32>,pub normals:Vec<f32>,pub uvs:Vec<f32>,pub colors:Vec<f32>,pub biome_weights:Vec<f32>,pub indices:Vec<u32>,pub min_height:f32,} /// Bộ đệm độ cao địa hình trong RAM (129×129 ≈ 66 KB), tra cứu O(1) không lặp lại sin/cos/hypot.
pub struct TerrainHeightfield{pub segs:usize,pub size:f64,pub half:f64,pub cell:f64,pub inv_cell:f64,pub heights:Vec<f32>,} impl TerrainHeightfield{pub fn build(cfg:&WorldConfig)->Self{let segs=cfg.terrain_segments.max(1);let size=cfg.terrain_size;let half=size * 0.5;let cell=size / (segs as f64);let inv_cell=1.0 / cell;let verts=segs + 1;let mut heights=Vec::with_capacity(verts * verts);for iz in 0..=segs{let z=(iz as f64) * cell - half;for ix in 0..=segs{let x=(ix as f64) * cell - half;heights.push(get_terrain_height(x,z,cfg) as f32);}} Self{segs,size,half,cell,inv_cell,heights,}} #[inline] pub fn vertex_height(&self,ix:usize,iz:usize)->f64{let row=self.segs + 1;let cx=ix.min(self.segs);let cz=iz.min(self.segs);self.heights[cz * row + cx] as f64} /// Nội suy tam giác khớp 100% đường chéo `u + v <= 1.0` của lưới địa hình ở độ phức tạp O(1).
pub fn sample_mesh_height(&self,x:f64,z:f64)->f64{let max_g=(self.segs as f64) - 0.0001;let gx=((x + self.half) * self.inv_cell).clamp(0.0,max_g);let gz=((z + self.half) * self.inv_cell).clamp(0.0,max_g);let ix=gx.floor() as usize;let iz=gz.floor() as usize;let ix1=(ix + 1).min(self.segs);let iz1=(iz + 1).min(self.segs);let u=gx - (ix as f64);let v=gz - (iz as f64);let row=self.segs + 1;let h_d=self.heights[iz * row + ix1] as f64;let h_b=self.heights[iz1 * row + ix] as f64;if u + v<=1.0{let h_a=self.heights[iz * row + ix] as f64;h_a + u * (h_d - h_a) + v * (h_b - h_a)} else{let h_c=self.heights[iz1 * row + ix1] as f64;h_c + (1.0 - u) * (h_b - h_c) + (1.0 - v) * (h_d - h_c)}} #[inline] pub fn sample_entity_ground(&self,x:f64,z:f64,cfg:&WorldConfig)->f64{let ground_y=if cfg.infinite_world{get_terrain_height(x,z,cfg)} else{self.sample_mesh_height(x,z)};if ground_y < cfg.water_level{ground_y.max(cfg.water_level - 0.85)} else{ground_y}}} pub fn get_terrain_height(x:f64,z:f64,cfg:&WorldConfig)->f64{biome_get_terrain_height(x,z,cfg.world_seed,cfg.water_level)} #[allow(dead_code)] pub fn get_mesh_terrain_height(x:f64,z:f64,cfg:&WorldConfig)->f64{if cfg.infinite_world{return get_terrain_height(x,z,cfg);} let segs=cfg.terrain_segments.max(1) as f64;let half=cfg.terrain_size * 0.5;let cell=cfg.terrain_size / segs;let gx=((x + half) / cell).clamp(0.0,segs - 0.0001);let gz=((z + half) / cell).clamp(0.0,segs - 0.0001);let ix=gx.floor();let iz=gz.floor();let u=gx - ix;let v=gz - iz;let x0=ix * cell - half;let x1=x0 + cell;let z0=iz * cell - half;let z1=z0 + cell;let h_d=get_terrain_height(x1,z0,cfg);let h_b=get_terrain_height(x0,z1,cfg);if u + v<=1.0{let h_a=get_terrain_height(x0,z0,cfg);h_a + u * (h_d - h_a) + v * (h_b - h_a)} else{let h_c=get_terrain_height(x1,z1,cfg);h_c + (1.0 - u) * (h_b - h_c) + (1.0 - v) * (h_d - h_c)}} pub fn is_inside_lake(x:f64,z:f64,cfg:&WorldConfig)->bool{biome_is_under_water(x,z,cfg.world_seed,cfg.water_level)} pub fn is_near_water(x:f64,z:f64,cfg:&WorldConfig)->bool{biome_is_near_water(x,z,cfg.world_seed,cfg.water_level)} #[allow(dead_code)] pub fn get_entity_ground_height(x:f64,z:f64,cfg:&WorldConfig)->f64{let ground_y=get_mesh_terrain_height(x,z,cfg);if ground_y < cfg.water_level{ground_y.max(cfg.water_level - 0.85)} else{ground_y}} pub fn build_terrain_mesh(wcfg:&WorldConfig,hf:&TerrainHeightfield)->TerrainMeshBuffers{build_terrain_chunk(wcfg,hf,0,0,1)} /// Dựng 1 mảnh địa hình trong lưới `grid_size x grid_size` bằng dữ liệu Heightfield Cache trong RAM.
pub fn build_terrain_chunk(wcfg:&WorldConfig,hf:&TerrainHeightfield,cx:usize,cz:usize,grid_size:usize,)->TerrainMeshBuffers{let grid=grid_size.max(1);let total_segs=hf.segs.max(grid);let ix_start=(cx.min(grid - 1) * total_segs) / grid;let ix_end=((cx.min(grid - 1) + 1) * total_segs) / grid;let iz_start=(cz.min(grid - 1) * total_segs) / grid;let iz_end=((cz.min(grid - 1) + 1) * total_segs) / grid;let segs_x=ix_end.saturating_sub(ix_start).max(1);let segs_z=iz_end.saturating_sub(iz_start).max(1);let verts_x=segs_x + 1;let verts_z=segs_z + 1;let total_verts=verts_x * verts_z;let size=hf.size;let half=hf.half;let step=size / (total_segs as f64);let eps=step * 0.5;let mut positions=Vec::with_capacity(total_verts * 3);let mut normals=Vec::with_capacity(total_verts * 3);let mut uvs=Vec::with_capacity(total_verts * 2);let mut colors=Vec::with_capacity(total_verts * 3);for iz in iz_start..=iz_end{let z=(iz as f64) * step - half;let v=(iz as f32) / (total_segs as f32);for ix in ix_start..=ix_end{let x=(ix as f64) * step - half;let u=(ix as f32) / (total_segs as f32);let y=hf.vertex_height(ix,iz);positions.push(x as f32);positions.push(y as f32);positions.push(z as f32);uvs.push(u);uvs.push(v);let h_l=hf.sample_mesh_height(x - eps,z);let h_r=hf.sample_mesh_height(x + eps,z);let h_d=hf.sample_mesh_height(x,z - eps);let h_u=hf.sample_mesh_height(x,z + eps);let nx=(h_l - h_r) as f32;let ny=(2.0 * eps) as f32;let nz=(h_d - h_u) as f32;let inv_len=1.0 / (nx * nx + ny * ny + nz * nz).sqrt().max(1e-6);let nnx=nx * inv_len;let nny=ny * inv_len;let nnz=nz * inv_len;normals.push(nnx);normals.push(nny);normals.push(nnz);let rgb=sample_biome_vertex_color(x,y,z,nny,wcfg);colors.push(rgb[0]);colors.push(rgb[1]);colors.push(rgb[2]);}} let mut indices=Vec::with_capacity(segs_x * segs_z * 6);for lz in 0..segs_z{for lx in 0..segs_x{let a=(lz * verts_x + lx) as u32;let b=((lz + 1) * verts_x + lx) as u32;let c=((lz + 1) * verts_x + lx + 1) as u32;let d=(lz * verts_x + lx + 1) as u32;indices.extend_from_slice(&[a,b,d,b,c,d]);}} TerrainMeshBuffers{positions,normals,uvs,colors,biome_weights:Vec::new(),indices,min_height:0.0,}} fn sample_biome_vertex_color(x:f64,y:f64,z:f64,normal_y:f32,wcfg:&WorldConfig,)->[f32;3]{let y32=y as f32;let mut base=biome_sample(x,z,wcfg.world_seed).color;let shore_dist=y32 - (wcfg.water_level as f32);if shore_dist < -0.20{base=lerp_rgb(base,[0.30,0.37,0.28],0.65);} else if shore_dist < 0.75{let sand_w=(1.0 - ((shore_dist - 0.10).abs() / 0.75)).clamp(0.0,1.0);base=lerp_rgb(base,[0.80,0.72,0.52],sand_w * 0.65);} if y32 > 22.0{let snow_t=((y32 - 22.0) / 8.0).clamp(0.0,1.0);base=lerp_rgb(base,[0.82,0.86,0.90],snow_t);} let cliff_factor=((0.92 - normal_y) / 0.24).clamp(0.0,1.0);if cliff_factor > 0.01{base=lerp_rgb(base,[0.46,0.48,0.51],cliff_factor * 0.85);} [base[0].clamp(0.06,1.0),base[1].clamp(0.06,1.0),base[2].clamp(0.06,1.0),]} pub(crate) fn lerp_rgb(a:[f32;3],b:[f32;3],t:f32)->[f32;3]{[a[0] + (b[0] - a[0]) * t,a[1] + (b[1] - a[1]) * t,a[2] + (b[2] - a[2]) * t,]} /// Dựng ảnh RGBA độ phân giải đầy đủ cho Bản đồ toàn đảo trong Rust WASM (thay thế vòng lặp TS 90,000 bước).
pub fn build_minimap_rgba(wcfg:&WorldConfig,px_size:usize)->Vec<u8>{let size=px_size.clamp(64,1024);let mut out=vec![255u8;size * size * 4];let half=(size as f64) * 0.5;let limit=wcfg.island_limit;let inv_scale=limit / half;for py in 0..size{let wz=(((py as f64) + 0.5 - half) * inv_scale).clamp(-limit,limit);for px in 0..size{let wx=(((px as f64) + 0.5 - half) * inv_scale).clamp(-limit,limit);let h=get_terrain_height(wx,wz,wcfg);let (mut r,mut g,mut b):(i16,i16,i16)=if is_inside_lake(wx,wz,wcfg)&&h < -0.25{(14,140,215)} else if h < -0.5{(58,76,46)} else if h < 0.4{(128,114,82)} else if h < 7.5{(56,100,58)} else if h < 16.5{(44,82,50)} else if h < 28.0{(88,96,108)} else{(142,152,166)};let contour=h.rem_euclid(8.0);if contour < 0.30{r=(r - 18).max(0);g=(g - 18).max(0);b=(b - 18).max(0);} let idx=(py * size + px) * 4;out[idx]=r as u8;out[idx + 1]=g as u8;out[idx + 2]=b as u8;out[idx + 3]=255;}} out} /// Dựng ảnh RGBA bản đồ vùng vô hạn `span × span` quanh `(center_x, center_z)` theo 5 Biome, mực nước & đường đồng mức.
pub fn build_minimap_region_rgba(wcfg:&WorldConfig,center_x:f64,center_z:f64,span:f64,px_size:usize,)->Vec<u8>{let size=px_size.clamp(64,1024);let safe_span=if span.is_finite()&&span > 1.0{span} else{1024.0};let mut out=vec![255u8;size * size * 4];let half=(size as f64) * 0.5;let inv_scale=safe_span / (size as f64);for py in 0..size{let wz=center_z + ((py as f64) + 0.5 - half) * inv_scale;for px in 0..size{let wx=center_x + ((px as f64) + 0.5 - half) * inv_scale;let h=get_terrain_height(wx,wz,wcfg);let (mut r,mut g,mut b):(i16,i16,i16)=if h < wcfg.water_level - 0.05{let depth_t=((wcfg.water_level - h) / 4.0).clamp(0.0,1.0);let rr=(16.0 - depth_t * 6.0) as i16;let gg=(146.0 - depth_t * 48.0) as i16;let bb=(218.0 - depth_t * 42.0) as i16;(rr,gg,bb)} else{let mut col=biome_sample(wx,wz,wcfg.world_seed).color;let shore_dist=(h - wcfg.water_level) as f32;if shore_dist < 0.65{let sand_t=(1.0 - (shore_dist / 0.65)).clamp(0.0,1.0);col=lerp_rgb(col,[0.78,0.70,0.50],sand_t * 0.65);} if h > 22.0{let snow_t=(((h - 22.0) / 8.0) as f32).clamp(0.0,1.0);col=lerp_rgb(col,[0.84,0.88,0.92],snow_t);} ((col[0] * 215.0).clamp(16.0,245.0) as i16,(col[1] * 215.0).clamp(16.0,245.0) as i16,(col[2] * 215.0).clamp(16.0,245.0) as i16,)};let contour=h.rem_euclid(8.0);if contour < 0.35&&h>=wcfg.water_level - 0.05{r=(r - 20).max(0);g=(g - 20).max(0);b=(b - 20).max(0);} let idx=(py * size + px) * 4;out[idx]=r as u8;out[idx + 1]=g as u8;out[idx + 2]=b as u8;out[idx + 3]=255;}} out}
```
### `client_v2/web/index.html` | 327B | 2026-11-29 21:21:04
```html
<!doctype html><html lang="vi"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Dino Isle 3D (Web + Rust WASM)</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>
```
### `client_v2/web/package.json` | 601B | 2026-11-30 18:44:36
```json
{"name":"dino-isle-web","private":true,"version":"0.3.0","type":"module","scripts":{"dev":"vite --host","build":"tsc -b && vite build","preview":"vite preview"},"dependencies":{"react":"^18.3.1","react-dom":"^18.3.1","three":"^0.187.0","zustand":"^5.0.1"},"devDependencies":{"@types/node":"^22.10.0","@types/react":"^18.3.12","@types/react-dom":"^18.3.1","@types/three":"^0.187.0","@vitejs/plugin-react":"^4.3.4","typescript":"~5.6.2","vite":"^6.0.1"}}
```
### `client_v2/web/tsconfig.json` | 581B | 2026-11-27 00:11:32
```json
{"compilerOptions":{"target":"ES2022","useDefineForClassFields":true,"lib":["ES2022","DOM","DOM.Iterable"],"module":"ESNext","skipLibCheck":true,"moduleResolution":"bundler","allowImportingTsExtensions":true,"resolveJsonModule":true,"isolatedModules":true,"moduleDetection":"force","noEmit":true,"jsx":"react-jsx","strict":true,"noUnusedLocals":true,"noUnusedParameters":true,"noFallthroughCasesInSwitch":true},"include":["src","../shared/*.json"]}
```
### `client_v2/web/vite.config.ts` | 876B | 2026-12-04 00:20:35
```typescript
import fs from "node:fs";import path from "node:path";import{defineConfig} from "vite";import react from "@vitejs/plugin-react";function resolvePublicDir():string{const candidates=[path.resolve(__dirname,"../../public"),path.resolve(__dirname,"../../client/public"),path.resolve(__dirname,"../public"),];for (const dir of candidates){if (fs.existsSync(dir)) return dir;}
return path.resolve(__dirname,"../../public");}
export default defineConfig({plugins:[react()],publicDir:resolvePublicDir(),build:{target:"esnext",copyPublicDir:false,},worker:{format:"es",},optimizeDeps:{esbuildOptions:{target:"esnext",},},server:{port:5173,strictPort:true,fs:{allow:["..","../.."],},},});
```
### `client_v2/web/scripts/optimize-assets.mjs` | 4505B | 2026-12-04 23:42:34
```javascript
import fs from "node:fs";import path from "node:path";import{execFileSync} from "node:child_process";const ROOT=path.resolve(import.meta.dirname,"../../..");const PUBLIC_DIR=fs.existsSync(path.join(ROOT,"public")) ? path.join(ROOT,"public") :path.join(ROOT,"client","public");const MODELS_DIR=path.join(PUBLIC_DIR,"models");const MODELS_BACKUP=path.join(PUBLIC_DIR,"models_backup");const TEXTURES_DIR=path.join(PUBLIC_DIR,"textures");const TEXTURES_BACKUP=path.join(PUBLIC_DIR,"textures_backup");const USE_KTX2=process.argv.includes("--ktx2");const NPX_BIN=process.platform==="win32" ? "npx.cmd" :"npx";const TOKTX_BIN=process.platform==="win32" ? "toktx.exe" :"toktx";function collectByExt(dir,exts,out=[]){if (!fs.existsSync(dir)) return out;for (const entry of fs.readdirSync(dir,{withFileTypes:true})){const full=path.join(dir,entry.name);if (entry.isDirectory()) collectByExt(full,exts,out);else if (exts.some((ext)=>entry.name.toLowerCase().endsWith(ext))){out.push(full);}}
return out;}
function hasToktx(){try{execFileSync(TOKTX_BIN,["--version"],{stdio:"ignore"});return true;} catch{return false;}}
function runTransform(args){execFileSync(NPX_BIN,["-y","@gltf-transform/cli",...args],{stdio:"inherit",shell:process.platform==="win32",shell:process.platform==="win32",});}
function ensureBackup(srcPath,baseDir,backupRoot){const rel=path.relative(baseDir,srcPath);const backupPath=path.join(backupRoot,rel);if (!fs.existsSync(backupPath)){fs.mkdirSync(path.dirname(backupPath),{recursive:true});fs.copyFileSync(srcPath,backupPath);}
return{rel,backupPath};}
function optimizeGlb(filePath,canKtx2){const{rel,backupPath}=ensureBackup(filePath,MODELS_DIR,MODELS_BACKUP);const tmpPath=`${filePath}.opt.glb`;const origKb=(fs.statSync(backupPath).size / 1024).toFixed(0);console.log(`\n[GLB] ${rel} (gốc: ${origKb} KB)`);runTransform(["optimize",backupPath,tmpPath,"--compress","meshopt","--texture-size","1024","--texture-compress","webp","--simplify","false",]);if (canKtx2){const ktxPath=`${filePath}.ktx2.glb`;runTransform(["etc1s",tmpPath,ktxPath,"--quality","180"]);fs.rmSync(tmpPath,{force:true});fs.renameSync(ktxPath,filePath);} else{fs.renameSync(tmpPath,filePath);}
const nextKb=(fs.statSync(filePath).size / 1024).toFixed(0);console.log(`[Done GLB] ${rel}: ${origKb} KB -> ${nextKb} KB`);}
function optimizeTexture(filePath){const{rel,backupPath}=ensureBackup(filePath,TEXTURES_DIR,TEXTURES_BACKUP,);const outKtx2=filePath.replace(/\.(jpg|jpeg|png)$/i,".ktx2");const origKb=(fs.statSync(backupPath).size / 1024).toFixed(0);console.log(`\n[Texture -> KTX2] ${rel} (gốc: ${origKb} KB)`);execFileSync(TOKTX_BIN,["--t2","--encode","etc1s","--genmipmap","--assign_oetf","srgb","--qlevel","180",outKtx2,backupPath,],{stdio:"inherit"},);const nextKb=(fs.statSync(outKtx2).size / 1024).toFixed(0);console.log(`[Done KTX2] ${path.basename(outKtx2)}: ${origKb} KB -> ${nextKb} KB`);}
const toktxReady=USE_KTX2&&hasToktx();if (USE_KTX2&&!toktxReady){console.warn("[Warn] Không tìm thấy `toktx` trong PATH. Cài KTX-Software để nén KTX2; tạm nén Meshopt cho .glb.",);}
const glbFiles=collectByExt(MODELS_DIR,[".glb"]);console.log(`Tìm thấy ${glbFiles.length} file .glb | KTX2: ${toktxReady ? "BẬT (100%)" : "TẮT (Meshopt)"}`,);for (const f of glbFiles) optimizeGlb(f,toktxReady);const texFiles=collectByExt(TEXTURES_DIR,[".jpg",".jpeg",".png"]);if (toktxReady&&texFiles.length > 0){console.log(`\nTìm thấy ${texFiles.length} ảnh trong textures/ -> đang nén sang .ktx2...`);for (const t of texFiles) optimizeTexture(t);} else if (texFiles.length > 0){console.log(`\nTìm thấy ${texFiles.length} ảnh trong textures/ (chạy thêm cờ --ktx2 khi đã cài toktx để nén VRAM).`,);}
console.log("\nHoàn tất! Bản gốc lưu tại:",MODELS_BACKUP);
```
### `client_v2/web/src/App.tsx` | 3774B | 2026-11-29 21:20:29
```tsx
import React,{useEffect} from "react";import{GameCanvas3D} from "./engine/GameCanvas3D";import{ChatBox} from "./features/chat/ChatBox";import{LeaderboardModal} from "./features/leaderboard/LeaderboardModal";import{LoginScreen} from "./features/login/LoginScreen";import{WorldMapModal} from "./features/map/WorldMapModal";import{CombatFeed} from "./features/overlays/CombatFeed";import{ControlsHelp} from "./features/overlays/ControlsHelp";import{DamageOverlay} from "./features/overlays/DamageOverlay";import{DeathOverlay} from "./features/overlays/DeathOverlay";import{NightVisionOverlay} from "./features/overlays/NightVisionOverlay";import{SettingsModal} from "./features/settings/SettingsModal";import{TopStatusBar} from "./features/topbar/TopStatusBar";import{VitalsPanel} from "./features/vitals/VitalsPanel";import{RadarMinimap} from "./features/radar/RadarMinimap";import{ipcSocket} from "./services/ipcSocket";import{useGameStore} from "./store/useGameStore";export const App:React.FC=()=>{const isJoined=useGameStore((s)=>s.isJoined);useEffect(()=>{ipcSocket.connect();return ()=>ipcSocket.disconnect();},[]);useEffect(()=>{const onKeyDown=(e:KeyboardEvent)=>{const tag=(e.target as HTMLElement)?.tagName;const st=useGameStore.getState();if (!st.isJoined||tag==="INPUT"||tag==="TEXTAREA"||st.isChatOpen)
return;if (e.code==="Escape"){if (st.isMapOpen) st.setMapOpen(false);else if (st.isSettingsOpen) st.setSettingsOpen(false);else if (st.deathInfo) st.dismissDeathOverlay();return;}
if (e.code==="KeyM"&&!e.repeat&&!st.isSettingsOpen){e.preventDefault();st.toggleMapOpen();return;}
if (e.code==="Tab"){e.preventDefault();st.setShowLeaderboard(true);return;}
if (e.code==="Enter"&&!e.repeat&&!st.isMapOpen&&!st.isSettingsOpen){e.preventDefault();st.setChatOpen(true);}};const onKeyUp=(e:KeyboardEvent)=>{if (e.code==="Tab"){useGameStore.getState().setShowLeaderboard(false);}};const onBlur=()=>{useGameStore.getState().setShowLeaderboard(false);};window.addEventListener("keydown",onKeyDown);window.addEventListener("keyup",onKeyUp);window.addEventListener("blur",onBlur);return ()=>{window.removeEventListener("keydown",onKeyDown);window.removeEventListener("keyup",onKeyUp);window.removeEventListener("blur",onBlur);};},[]);return (<div style={{width:"100vw",height:"100vh",position:"relative",overflow:"hidden",background:"#040912",}}><GameCanvas3D/>{!isJoined ? (<LoginScreen/>) :(<div style={{position:"fixed",inset:0,pointerEvents:"none",color:"#fff",zIndex:10,}}><NightVisionOverlay/><DamageOverlay/><TopStatusBar/><ChatBox/><CombatFeed/><ControlsHelp/><VitalsPanel/><RadarMinimap/><WorldMapModal/><LeaderboardModal/><DeathOverlay/><SettingsModal/></div>)}</div>);};export default App;
```
### `client_v2/web/src/main.tsx` | 249B | 2026-11-27 00:24:43
```tsx
import{StrictMode} from "react";import{createRoot} from "react-dom/client";import "./styles/global.css";import App from "./App";createRoot(document.getElementById("root")!).render(<StrictMode><App/></StrictMode>,);
```
### `client_v2/web/src/vite-env.d.ts` | 166B | 2026-12-04 00:20:38
```typescript
/// <reference types="vite/client" />
interface ImportMetaEnv{readonly VITE_WS_URL?:string;}
interface ImportMeta{readonly env:ImportMetaEnv;}
```
### `client_v2/web/src/config/species.ts` | 548B | 2026-11-27 00:13:04
```typescript
import rawSpecies from "../../../shared/species.json";import type{DinoSpec} from "../types";const speciesList=rawSpecies as DinoSpec[];export const DINOSAURS:Record<string,DinoSpec>=Object.fromEntries(speciesList.map((s)=>[s.id.toLowerCase(),s]),);export const DINO_LIST:DinoSpec[]=speciesList;export function getDinoSpec(modelId?:string):DinoSpec{if (modelId){const found=DINOSAURS[modelId.toLowerCase()];if (found) return found;}
return DINOSAURS["trex"]||speciesList[0];}
```
### `client_v2/web/src/config/world.ts` | 2145B | 2026-11-27 00:13:13
```typescript
import rawWorld from "../../../shared/world_config.json";import type{WorldConfig} from "../types";export const WORLD_CONFIG:WorldConfig=rawWorld as WorldConfig;function clamp(v:number,minV:number,maxV:number):number{return v < minV ? minV :v > maxV ? maxV :v;}
export function getTerrainHeight(x:number,z:number):number{const cfg=WORLD_CONFIG;const distOrigin=Math.hypot(x,z);let hills=Math.sin(x * 0.011) * Math.cos(z * 0.011) * 11.0 + Math.sin(x * 0.024 + z * 0.017) * 4.5 + Math.cos(x * 0.0055 - z * 0.0065) * 9.0;const dPeak1=Math.hypot(x - 210,z - 170);if (dPeak1 < 120){const t=1 - dPeak1 / 120;hills+=t * t * 34;}
const dPeak2=Math.hypot(x + 220,z + 160);if (dPeak2 < 130){const t=1 - dPeak2 / 130;hills+=t * t * 38;}
const dValley=Math.hypot(x + 140,z - 20);if (dValley < 110){const t=1 - dValley / 110;hills-=t * t * 8;}
const spawnWeight=clamp((distOrigin - 32) / 55,0,1);let h=0.8 + hills * spawnWeight;const dOasis=Math.hypot(x - cfg.oasisX,z - cfg.oasisZ);if (dOasis < cfg.oasisRadius + 18){let t=clamp((dOasis - cfg.oasisRadius) / 18,0,1);t=t * t * (3 - 2 * t);h=-2.2 * (1 - t) + h * t;}
const dLake2=Math.hypot(x - cfg.highlandLakeX,z - cfg.highlandLakeZ);if (dLake2 < cfg.highlandLakeRadius + 22){let t=clamp((dLake2 - cfg.highlandLakeRadius) / 22,0,1);t=t * t * (3 - 2 * t);h=-2.2 * (1 - t) + h * t;}
if (distOrigin > 370){const angle=Math.atan2(z,x);const edgeT=(distOrigin - 370) / 140;const ridge=0.72 + 0.28 * Math.sin(angle * 7) + 0.14 * Math.cos(angle * 13);h+=edgeT * edgeT * 62 * ridge;}
return h;}
export function isInsideLake(x:number,z:number):boolean{const cfg=WORLD_CONFIG;return (Math.hypot(x - cfg.oasisX,z - cfg.oasisZ)<=cfg.oasisRadius + 4||Math.hypot(x - cfg.highlandLakeX,z - cfg.highlandLakeZ)<=cfg.highlandLakeRadius + 5);}
```
### `client_v2/web/src/engine/GameCanvas3D.tsx` | 12862B | 2026-12-04 23:43:56
```tsx
import React,{useEffect,useRef} from "react";import * as THREE from "three";import{localEngineMutable,worldTimeMutable} from "../store/mutableCache";import{useGameStore} from "../store/useGameStore";import{createAssetLoaders} from "./assetLoader";import{OrbitCameraController} from "./controller/orbitCamera";import{PlayerInputController} from "./controller/playerInput";import{PlayerMovementController} from "./controller/playerMovement";import{DinoEntityManager} from "./entities/dinoEntities";import{WorldItemsManager} from "./entities/worldItems";import{HighQualityPostPipeline} from "./postProcessing";import{prewarmScenePipelines} from "./prewarm";import{createGameRenderer,shadowTypeForQuality,targetPixelRatio,} from "./rendererFactory";import{CombatFxManager} from "./vfx/combatFx";import{ScentFxManager} from "./vfx/scentFx";import{WeatherFxManager} from "./vfx/weatherFx";import{floatingOrigin} from "./floatingOrigin";import{loadWorldMathEngine} from "./wasmBridge";import{WorldManager} from "./world/worldManager";export const GameCanvas3D:React.FC=()=>{const containerRef=useRef<HTMLDivElement>(null);const perfRef=useRef<HTMLDivElement>(null);useEffect(()=>{const container=containerRef.current;if (!container) return;let disposed=false;let rafId=0;let cleanupFn:(()=>void) | null=null;const boot=async ()=>{let appliedQuality=useGameStore.getState().graphicsQuality;const [math,created]=await Promise.all([loadWorldMathEngine(),createGameRenderer(appliedQuality),]);if (disposed){created.renderer.dispose();return;}
const{renderer,backendLabel,gpuName}=created;renderer.domElement.style.display="block";renderer.domElement.style.width="100%";renderer.domElement.style.height="100%";container.appendChild(renderer.domElement);const wasmLabel=math.isWasm ? "WASM" :"TS";const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(45,window.innerWidth / Math.max(1,window.innerHeight),0.35,640,);const assets=createAssetLoaders(renderer);const loader=assets.gltfLoader;const world=new WorldManager(scene,math,loader,assets.ktx2Loader,camera,renderer,appliedQuality,);const dinoEntities=new DinoEntityManager(scene,math,loader);const worldItems=new WorldItemsManager(scene,math,loader);const weatherFx=new WeatherFxManager(scene);const scentFx=new ScentFxManager(scene,math);const combatFx=new CombatFxManager(scene);const postPipeline=new HighQualityPostPipeline(renderer,scene,camera);const input=new PlayerInputController(renderer.domElement);const movement=new PlayerMovementController(math);const orbitCam=new OrbitCameraController(math);// Biên dịch sẵn toàn bộ shader TSL/WGSL trước khung hình đầu tiên
await prewarmScenePipelines(renderer,scene,camera);if (disposed){input.detach();postPipeline.dispose();world.dispose();dinoEntities.dispose();worldItems.dispose();weatherFx.dispose();scentFx.dispose();combatFx.dispose();assets.dispose();renderer.dispose();return;}
const onResize=()=>{const w=window.innerWidth;const h=Math.max(1,window.innerHeight);camera.aspect=w / h;camera.updateProjectionMatrix();world.onCameraProjectionChanged();renderer.setSize(w,h);};window.addEventListener("resize",onResize);let prevTime=performance.now();let elapsed=0;let dprScale=1.0;let lowFpsStreak=0;let highFpsStreak=0;let prevJoined=false;let prevModel="";let frameCount=0;let fpsWindowStart=prevTime;let lastMapRenderMs=0;const worldFocusPos=new THREE.Vector3();const renderFocusPos=new THREE.Vector3();const loop=(now:number)=>{if (disposed) return;rafId=requestAnimationFrame(loop);if (document.hidden){prevTime=now;frameCount=0;fpsWindowStart=now;return;}
const dt=Math.min(0.1,Math.max(0.001,(now - prevTime) / 1000));prevTime=now;elapsed+=dt;const st=useGameStore.getState();if (st.graphicsQuality!==appliedQuality){appliedQuality=st.graphicsQuality;dprScale=1.0;lowFpsStreak=0;highFpsStreak=0;renderer.shadowMap.type=shadowTypeForQuality(appliedQuality);renderer.setPixelRatio(targetPixelRatio(appliedQuality));}
if (st.isJoined&&!prevJoined){floatingOrigin.reset();movement.resetSpawn();orbitCam.resetForSpecies(st.selectedModel);world.onOriginShifted();worldItems.invalidateOrigin();scentFx.invalidateOrigin();} else if (!st.isJoined&&prevJoined){floatingOrigin.reset();world.onOriginShifted();worldItems.invalidateOrigin();scentFx.invalidateOrigin();} else if (st.isJoined&&st.selectedModel!==prevModel){orbitCam.resetForSpecies(st.selectedModel);}
prevJoined=st.isJoined;prevModel=st.selectedModel;const localRig=dinoEntities.ensureLocalRig(st.isJoined,st.selectedModel,st.graphicsQuality,);if (st.isJoined&&localRig){world.startPropLoading();movement.update(dt,now,localRig,input);const shift=floatingOrigin.maybeShift(movement.pos.x,movement.pos.z);if (shift.shifted){camera.position.x-=shift.dx;camera.position.z-=shift.dz;localRig.root.position.set(movement.pos.x - floatingOrigin.originX,movement.pos.y,movement.pos.z - floatingOrigin.originZ,);world.onOriginShifted();worldItems.invalidateOrigin();scentFx.invalidateOrigin();combatFx.shiftOrigin(shift.dx,shift.dz);}
orbitCam.updateInGame(dt,camera,input,movement.pos,movement.rot,st.selectedModel,movement.growth,movement.restBlend,movement.desiredAnim,st.dinoScaleMultiplier,);} else{orbitCam.updateLobby(dt,camera,input);}
// Khi bản đồ toàn màn hình [M] đang mở, hạ render 3D xuống ~15 FPS để tiết kiệm GPU
if (st.isMapOpen){lowFpsStreak=0;highFpsStreak=0;if (now - lastMapRenderMs < 66) return;lastMapRenderMs=now;}
if (st.isJoined){worldFocusPos.copy(movement.pos);} else{worldFocusPos.set(camera.position.x + floatingOrigin.originX,camera.position.y,camera.position.z + floatingOrigin.originZ,);}
const prevOx=floatingOrigin.originX;const prevOz=floatingOrigin.originZ;world.update(dt,elapsed,worldFocusPos,camera,worldTimeMutable.value,st.weather,st.graphicsQuality,st.brightness,st.nightVision,st.selectedModel,renderer,);if (floatingOrigin.originX!==prevOx||floatingOrigin.originZ!==prevOz){const dx=floatingOrigin.originX - prevOx;const dz=floatingOrigin.originZ - prevOz;if (localRig){localRig.root.position.set(movement.pos.x - floatingOrigin.originX,movement.pos.y,movement.pos.z - floatingOrigin.originZ,);}
worldItems.invalidateOrigin();scentFx.invalidateOrigin();combatFx.shiftOrigin(dx,dz);}
renderFocusPos.set(worldFocusPos.x - floatingOrigin.originX,worldFocusPos.y,worldFocusPos.z - floatingOrigin.originZ,);dinoEntities.syncRemotes(dt,st.myId,st.packId,worldFocusPos,camera,st.graphicsQuality,st.dinoScaleMultiplier,);worldItems.update(dt,worldFocusPos,world.effectiveFogEnd,st.mapWaypoint);weatherFx.update(dt,elapsed,renderFocusPos,st.weather,st.graphicsQuality);scentFx.update(dt,worldFocusPos,localEngineMutable.scentRemaining);combatFx.update(dt);postPipeline.render(st.graphicsQuality);frameCount++;const fpsElapsed=now - fpsWindowStart;if (fpsElapsed>=500){const nextFps=Math.round((frameCount * 1000) / fpsElapsed);frameCount=0;fpsWindowStart=now;if (!st.isMapOpen){if (nextFps < 45){lowFpsStreak++;highFpsStreak=0;if (lowFpsStreak>=3&&dprScale > 0.85){dprScale=Math.max(0.85,Math.round((dprScale - 0.05) * 100) / 100);renderer.setPixelRatio(targetPixelRatio(appliedQuality) * dprScale);lowFpsStreak=0;}} else if (nextFps>=56){highFpsStreak++;lowFpsStreak=0;if (highFpsStreak>=4&&dprScale < 1.0){dprScale=Math.min(1.0,Math.round((dprScale + 0.05) * 100) / 100);renderer.setPixelRatio(targetPixelRatio(appliedQuality) * dprScale);highFpsStreak=0;}} else{lowFpsStreak=0;highFpsStreak=0;}}
if (st.fps!==nextFps){useGameStore.setState({fps:nextFps});}
if (perfRef.current){const info=renderer.info.render;const drawCalls=(info as unknown as{drawCalls?:number;calls:number}).drawCalls??info.calls;const kTris=(info.triangles / 1000).toFixed(1);const effDpr=(targetPixelRatio(appliedQuality) * dprScale).toFixed(2);const fxTag=postPipeline.isPostActive ? "+POST" :"";perfRef.current.textContent=`${backendLabel}+${wasmLabel}${fxTag} | ${nextFps} FPS | Calls: ${drawCalls} | Tris: ${kTris}k | ${appliedQuality.toUpperCase()} (${effDpr}x) | ${gpuName}`;}}};rafId=requestAnimationFrame(loop);cleanupFn=()=>{cancelAnimationFrame(rafId);window.removeEventListener("resize",onResize);floatingOrigin.reset();input.detach();postPipeline.dispose();world.dispose();dinoEntities.dispose();worldItems.dispose();weatherFx.dispose();scentFx.dispose();combatFx.dispose();assets.dispose();renderer.dispose();if (renderer.domElement.parentNode===container){container.removeChild(renderer.domElement);}};};void boot();return ()=>{disposed=true;cleanupFn?.();};},[]);return (<><div ref={containerRef} style={{position:"fixed",inset:0,zIndex:0,pointerEvents:"auto",}}/><div ref={perfRef} style={{position:"fixed",left:"12px",bottom:"4px",zIndex:25,pointerEvents:"none",fontSize:"10.5px",fontFamily:"ui-monospace, Consolas, monospace",color:"#a7f3d0",background:"rgba(2, 6, 23, 0.72)",padding:"2px 8px",borderRadius:"6px",}}/></>);};
```
### `client_v2/web/src/engine/assetLoader.ts` | 1192B | 2026-11-30 18:44:56
```typescript
import{GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";import{KTX2Loader} from "three/examples/jsm/loaders/KTX2Loader.js";import{MeshoptDecoder} from "three/examples/jsm/libs/meshopt_decoder.module.js";import type{GameRenderer} from "./rendererFactory";export interface AssetLoaderBundle{readonly gltfLoader:GLTFLoader;readonly ktx2Loader:KTX2Loader;dispose():void;}
/** * Bộ nạp tài nguyên 3D tương thích WebGPURenderer (cả backend WebGPU lẫn WebGL2 fallback): * - Giải nén hình học Meshopt (EXT_meshopt_compression). * - Giải nén texture KTX2 (Basis Universal) thẳng vào VRAM phần cứng. */
export function createAssetLoaders(renderer:GameRenderer):AssetLoaderBundle{const ktx2Loader=new KTX2Loader();ktx2Loader.setTranscoderPath("/basis/");ktx2Loader.detectSupport(renderer as unknown as Parameters<KTX2Loader["detectSupport"]>[0]);const gltfLoader=new GLTFLoader();gltfLoader.setKTX2Loader(ktx2Loader);gltfLoader.setMeshoptDecoder(MeshoptDecoder);return{gltfLoader,ktx2Loader,dispose:()=>{ktx2Loader.dispose();},};}
```
### `client_v2/web/src/engine/floatingOrigin.ts` | 2219B | 2026-12-04 14:15:03
```typescript
import * as THREE from "three";import{uniform} from "three/tsl";import{WORLD_CONFIG} from "../config/world";export const SHIFT_THRESHOLD=1024;export const SNAP_STEP=64;export interface FloatingOriginShiftResult{shifted:boolean;dx:number;dz:number;}
/** * Quản lý Floating Origin (tọa độ Render Space nằm trong ±1024m quanh gốc để giữ độ chính xác float32), * trong khi toàn bộ logic game, vật lý WASM, mạng WS và bản đồ giữ nguyên World Space float64. */
export class FloatingOriginManager{public originX=0;public originZ=0;public readonly uOriginOffset=uniform(new THREE.Vector2(0,0));public toRenderX(worldX:number):number{return worldX - this.originX;}
public toRenderZ(worldZ:number):number{return worldZ - this.originZ;}
public toRenderVec3(worldX:number,worldY:number,worldZ:number,out:THREE.Vector3,):THREE.Vector3{return out.set(worldX - this.originX,worldY,worldZ - this.originZ);}
public maybeShift(worldX:number,worldZ:number,):FloatingOriginShiftResult{if (!WORLD_CONFIG.infiniteWorld){return{shifted:false,dx:0,dz:0};}
if (Math.abs(worldX - this.originX) < SHIFT_THRESHOLD&&Math.abs(worldZ - this.originZ) < SHIFT_THRESHOLD){return{shifted:false,dx:0,dz:0};}
const step=WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize :SNAP_STEP;const prevX=this.originX;const prevZ=this.originZ;const nextX=Math.round(worldX / step) * step;const nextZ=Math.round(worldZ / step) * step;const dx=nextX - prevX;const dz=nextZ - prevZ;if (dx===0&&dz===0){return{shifted:false,dx:0,dz:0};}
this.originX=nextX;this.originZ=nextZ;this.uOriginOffset.value.set(nextX,nextZ);return{shifted:true,dx,dz};}
public reset():void{this.originX=0;this.originZ=0;this.uOriginOffset.value.set(0,0);}}
export const floatingOrigin=new FloatingOriginManager();
```
### `client_v2/web/src/engine/postProcessing.ts` | 3497B | 2026-12-03 22:16:07
```typescript
import * as THREE from "three";import{directionToColor,float,mix,mrt,normalView,output,pass,vec4,} from "three/tsl";import{RenderPipeline} from "three/webgpu";import{bloom} from "three/examples/jsm/tsl/display/BloomNode.js";import{ao} from "three/examples/jsm/tsl/display/GTAONode.js";import type{GraphicsQuality} from "../types";import type{GameRenderer} from "./rendererFactory";export class HighQualityPostPipeline{private readonly renderer:GameRenderer;private readonly scene:THREE.Scene;private readonly camera:THREE.PerspectiveCamera;private pipeline:RenderPipeline | null=null;private failed=false;private active=false;constructor(renderer:GameRenderer,scene:THREE.Scene,camera:THREE.PerspectiveCamera,){this.renderer=renderer;this.scene=scene;this.camera=camera;}
public get isPostActive():boolean{return this.active;}
private ensureInitialized():boolean{if (this.pipeline) return true;if (this.failed) return false;try{const scenePass=pass(this.scene,this.camera);scenePass.setMRT(mrt({output,normal:directionToColor(normalView),}),);const normalTex=scenePass.getTexture("normal");if (normalTex){normalTex.type=THREE.UnsignedByteType;}
const scenePassColor=scenePass.getTextureNode("output");const scenePassDepth=scenePass.getTextureNode("depth");const scenePassNormal=scenePass.getTextureNode("normal");// GTAO 1/2 độ phân giải: tạo bóng tiếp xúc sâu dưới chân khủng long & khe đá
const aoPass=ao(scenePassDepth,scenePassNormal,this.camera);aoPass.resolutionScale=0.5;aoPass.radius.value=0.48;aoPass.scale.value=1.15;// Selective Bloom ngưỡng cao (0.92): chỉ phát sáng đom đóm, mặt trời & tia chớp
const bloomPass=bloom(scenePassColor,0.22,0.35,0.92);const aoFactor=mix(float(1.0),aoPass.getTextureNode().r,float(0.58));const finalRgb=scenePassColor.rgb.mul(aoFactor).add(bloomPass.rgb);const pipeline=new RenderPipeline(this.renderer);pipeline.outputNode=vec4(finalRgb,float(1.0));this.pipeline=pipeline;console.log("[PostFX] Đã bật TSL RenderPipeline (GTAO 0.5x + Selective Bloom) cho mức HIGH.");return true;} catch (err){this.failed=true;console.warn("[PostFX] Driver không hỗ trợ MRT/GTAO, quay về render trực tiếp:",err);return false;}}
public render(quality:GraphicsQuality):void{if (quality==="high"&&this.ensureInitialized()&&this.pipeline){try{this.active=true;this.pipeline.render();return;} catch (err){this.failed=true;this.pipeline=null;console.warn("[PostFX] Lỗi runtime RenderPipeline, tự chuyển về render trực tiếp:",err);}}
this.active=false;this.renderer.render(this.scene,this.camera);}
public dispose():void{this.active=false;if (this.pipeline){const disposable=this.pipeline as unknown as{dispose?:()=>void};disposable.dispose?.();this.pipeline=null;}}}
```
### `client_v2/web/src/engine/prewarm.ts` | 1472B | 2026-12-03 22:15:57
```typescript
import * as THREE from "three";import type{GameRenderer} from "./rendererFactory";interface SavedVisibility{obj:THREE.Object3D;visible:boolean;frustumCulled:boolean;}
/** * Biên dịch trước (Pre-warm) toàn bộ pipeline WGSL/GLSL trong cảnh lúc đang ở màn hình chờ * bằng `renderer.compileAsync`, loại bỏ hiện tượng giật 1 nhịp khi trời chuyển mưa/bão, * ban đêm có đom đóm hoặc lần đầu xuất hiện hạt combat. */
export async function prewarmScenePipelines(renderer:GameRenderer,scene:THREE.Scene,camera:THREE.PerspectiveCamera,):Promise<void>{const saved:SavedVisibility[]=[];scene.traverse((obj)=>{if (!obj.visible||obj.frustumCulled){saved.push({obj,visible:obj.visible,frustumCulled:obj.frustumCulled,});obj.visible=true;obj.frustumCulled=false;}});try{const t0=performance.now();await renderer.compileAsync(scene,camera);const ms=Math.round(performance.now() - t0);console.log(`[Prewarm] Đã biên dịch sẵn shader pipeline trong ${ms}ms.`);} catch (err){console.warn("[Prewarm] Bỏ qua lỗi pre-warm shader:",err);} finally{for (let i=0;i < saved.length;i++){const s=saved[i];s.obj.visible=s.visible;s.obj.frustumCulled=s.frustumCulled;}}}
```
### `client_v2/web/src/engine/rendererFactory.ts` | 3310B | 2026-12-04 22:57:52
```typescript
import * as THREE from "three";import{WebGPURenderer} from "three/webgpu";import type{GraphicsQuality} from "../types";export type GameRenderer=WebGPURenderer;export interface CreatedRenderer{readonly renderer:GameRenderer;readonly isWebGpu:boolean;readonly backendLabel:"WebGPU" | "WebGL2";readonly gpuName:string;}
interface InternalBackend{isWebGPUBackend?:boolean;adapter?:{info?:{description?:string;device?:string;vendor?:string};};gl?:WebGL2RenderingContext;}
export function targetPixelRatio(quality:GraphicsQuality):number{const dpr=window.devicePixelRatio||1;if (quality==="low") return Math.min(dpr,1.0);if (quality==="medium") return Math.min(dpr,1.5);return Math.min(dpr,2.0);}
export function shadowTypeForQuality(quality:GraphicsQuality):THREE.ShadowMapType{// Từ Three.js r186+, WebGPURenderer dùng PCFShadowMap (đã hỗ trợ bóng mềm) thay cho PCFSoftShadowMap
return quality==="low" ? THREE.BasicShadowMap :THREE.PCFShadowMap;}
function detectGpuLabel(renderer:GameRenderer):{isWebGpu:boolean;gpuName:string;}{const backend=(renderer as unknown as{backend?:InternalBackend}).backend;const isWebGpu=backend?.isWebGPUBackend===true;if (isWebGpu){const info=backend?.adapter?.info;const raw=info?.description||info?.device||info?.vendor||"WebGPU Hardware";return{isWebGpu:true,gpuName:raw.length > 44 ? `${raw.slice(0, 44)}...` :raw,};}
const gl=backend?.gl;if (gl){const ext=gl.getExtension("WEBGL_debug_renderer_info");if (ext){const raw=String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)||"WebGL2 GPU");return{isWebGpu:false,gpuName:raw.length > 44 ? `${raw.slice(0, 44)}...` :raw,};}}
return{isWebGpu:false,gpuName:"WebGL2 GPU"};}
/** * Khởi tạo WebGPURenderer (tự động dùng WebGPU nếu trình duyệt hỗ trợ, tự fallback sang WebGL2 nếu máy cũ). * Có thể ép chế độ WebGL2 bằng query `?webgl=1` để so sánh hiệu năng trực tiếp. */
export async function createGameRenderer(initialQuality:GraphicsQuality,):Promise<CreatedRenderer>{const params=typeof window!=="undefined" ? new URLSearchParams(window.location.search) :null;const forceWebGL=params?.get("webgl")==="1";const renderer=new WebGPURenderer({antialias:false,powerPreference:"high-performance",forceWebGL,});await renderer.init();renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;renderer.shadowMap.enabled=true;renderer.shadowMap.type=shadowTypeForQuality(initialQuality);renderer.setPixelRatio(targetPixelRatio(initialQuality));renderer.setSize(window.innerWidth,window.innerHeight);const{isWebGpu,gpuName}=detectGpuLabel(renderer);const backendLabel=isWebGpu ? "WebGPU" :"WebGL2";console.log(`[Renderer] Đang chạy backend ${backendLabel} (${gpuName})`);return{renderer,isWebGpu,backendLabel,gpuName};}
```
### `client_v2/web/src/engine/wasmBridge.ts` | 10825B | 2026-12-04 21:12:17
```typescript
import{localEngineMutable} from "../store/mutableCache";import{FallbackTsWorldEngine} from "./wasmFallback";import type{IWorldMathEngine,RawRustEngine} from "./wasmTypes";import{ChunkTreeCollider} from "./world/treeCollision";export type{IWorldMathEngine} from "./wasmTypes";interface WasmModuleShape{default:()=>Promise<unknown>;WorldEngine:new ()=>RawRustEngine;}
const wasmLoaders=import.meta.glob("../wasm-pkg/dino_wasm_core.js");let cachedPromise:Promise<IWorldMathEngine> | null=null;let loadedEngine:IWorldMathEngine | null=null;export function getLoadedWorldMathEngine():IWorldMathEngine | null{return loadedEngine;}
export function loadWorldMathEngine():Promise<IWorldMathEngine>{if (!cachedPromise){cachedPromise=initEngine().then((eng)=>{loadedEngine=eng;return eng;});}
return cachedPromise;}
async function initEngine():Promise<IWorldMathEngine>{const loader=wasmLoaders["../wasm-pkg/dino_wasm_core.js"];if (loader){try{const mod=(await loader()) as WasmModuleShape;await mod.default();const rust=new mod.WorldEngine();console.log("[Engine] Đã nạp lõi tính toán Rust WASM (SIMD128) thành công.");const wrapped=wrapRustEngine(rust);if (Number.isFinite(localEngineMutable.worldSeed)){wrapped.set_world_seed(localEngineMutable.worldSeed);}
return wrapped;} catch (err){console.warn("[Engine] Lỗi nạp Rust WASM, chuyển sang fallback TS:",err);}}
const fallback=new FallbackTsWorldEngine();if (Number.isFinite(localEngineMutable.worldSeed)){fallback.set_world_seed(localEngineMutable.worldSeed);}
return fallback;}
function wrapRustEngine(inner:RawRustEngine):IWorldMathEngine{const hasChunks=typeof inner.build_terrain_chunk==="function";const hasMinimap=typeof inner.build_minimap_rgba==="function";const hasMeshOpt=typeof inner.simplify_env_mesh==="function";const hasStaticChunks=typeof inner.prop_chunk_grid==="function";const hasResolve3d=typeof inner.resolve_entity_pos_3d==="function";const hasPoseTilt=typeof inner.resolve_entity_pose_3d==="function";const hasGrassWrap=typeof inner.wrap_grass_field==="function"&&inner.wrap_grass_field.length>=11;const hasGpuExports=typeof inner.copy_heightfield==="function"&&typeof inner.write_all_layer_matrices==="function"&&typeof inner.write_all_layer_bounds==="function";const hasInfiniteWorld=typeof inner.build_infinite_terrain_chunk==="function"&&typeof inner.set_world_seed==="function";const hasChunkLocalCoords=typeof inner.has_chunk_local_coords==="function"&&Boolean(inner.has_chunk_local_coords());const hasMinimapRegion=typeof inner.build_minimap_region_rgba==="function";const hasMultiTrunkCollision=typeof inner.has_multi_trunk_collision==="function"&&Boolean(inner.has_multi_trunk_collision());const treeCollider=!hasMultiTrunkCollision&&typeof inner.build_chunk_props==="function"&&typeof inner.take_chunk_layer_matrices==="function" ? new ChunkTreeCollider(()=>typeof inner.get_world_seed==="function" ? Number(inner.get_world_seed()) :localEngineMutable.worldSeed,(cx,cz)=>inner.build_chunk_props?.(cx,cz),(layerId)=>inner.take_chunk_layer_matrices?.(layerId)??new Float32Array(0),hasChunkLocalCoords,) :null;const treePushBuf=new Float64Array(2);const resolveWithTrees=(r:number,out:Float64Array,reResolve:(px:number,pz:number)=>void,)=>{if (treeCollider&&treeCollider.resolve(out[0],out[2],r,treePushBuf)){reResolve(treePushBuf[0],treePushBuf[1]);if (treeCollider.resolve(out[0],out[2],r,treePushBuf)){out[0]=treePushBuf[0];out[2]=treePushBuf[1];out[1]=Math.max(out[1],inner.get_entity_ground_height(out[0],out[2]),);}}};return{isWasm:true,hasMeshOpt,hasMinimap,hasStaticChunks,hasPoseTilt,hasGrassWrap,hasGpuExports,hasInfiniteWorld,hasChunkLocalCoords,hasMinimapRegion,set_world_seed:(seed)=>{if (typeof inner.set_world_seed==="function"){try{inner.set_world_seed(BigInt(Math.trunc(seed)));} catch{inner.set_world_seed(seed);}}},get_world_seed:()=>typeof inner.get_world_seed==="function" ? Number(inner.get_world_seed()) :localEngineMutable.worldSeed,build_terrain:()=>inner.build_terrain(),build_terrain_chunk:(cx,cz,grid)=>hasChunks&&inner.build_terrain_chunk ? inner.build_terrain_chunk(cx,cz,grid) :inner.build_terrain(),build_infinite_terrain_chunk:(cx,cz,segs,skirtDepth)=>hasInfiniteWorld&&inner.build_infinite_terrain_chunk ? inner.build_infinite_terrain_chunk(cx,cz,segs,skirtDepth) :0,take_terrain_positions:()=>inner.take_terrain_positions(),take_terrain_normals:()=>inner.take_terrain_normals(),take_terrain_uvs:()=>inner.take_terrain_uvs(),take_terrain_colors:()=>inner.take_terrain_colors(),take_terrain_biome_weights:()=>inner.take_terrain_biome_weights?.()??new Float32Array(0),take_terrain_min_height:()=>inner.take_terrain_min_height?.()??0,take_terrain_indices:()=>inner.take_terrain_indices(),build_chunk_props:(cx,cz)=>{inner.build_chunk_props?.(cx,cz);},take_chunk_layer_matrices:(layerId)=>inner.take_chunk_layer_matrices?.(layerId)??new Float32Array(0),get_terrain_height:(x,z)=>inner.get_terrain_height(x,z),get_mesh_terrain_height:(x,z)=>inner.get_mesh_terrain_height(x,z),get_entity_ground_height:(x,z)=>inner.get_entity_ground_height(x,z),sample_biome_id:(x,z)=>inner.sample_biome_id?.(x,z)??0,heightfield_segs:()=>inner.heightfield_segs?.()??0,copy_heightfield:()=>inner.copy_heightfield?.()??new Float32Array(0),is_under_water:(x,z)=>typeof inner.is_under_water==="function" ? inner.is_under_water(x,z) :inner.is_inside_lake(x,z),is_inside_lake:(x,z)=>inner.is_inside_lake(x,z),is_near_water:(x,z)=>inner.is_near_water(x,z),resolve_player_pos:(x,z,r,out)=>{inner.resolve_player_pos(x,z,r,out);resolveWithTrees(r,out,(px,pz)=>inner.resolve_player_pos(px,pz,r,out));},resolve_entity_pos_3d:(x,z,r,stepH,out)=>{if (hasResolve3d&&inner.resolve_entity_pos_3d){inner.resolve_entity_pos_3d(x,z,r,stepH,out);resolveWithTrees(r,out,(px,pz)=>inner.resolve_entity_pos_3d!(px,pz,r,stepH,out),);} else{inner.resolve_player_pos(x,z,r,out);resolveWithTrees(r,out,(px,pz)=>inner.resolve_player_pos(px,pz,r,out));}},resolve_entity_pose_3d:(x,z,rot,r,stepH,halfL,halfW,out)=>{if (hasPoseTilt&&inner.resolve_entity_pose_3d){inner.resolve_entity_pose_3d(x,z,rot,r,stepH,halfL,halfW,out);resolveWithTrees(r,out,(px,pz)=>inner.resolve_entity_pose_3d!(px,pz,rot,r,stepH,halfL,halfW,out),);} else{if (hasResolve3d&&inner.resolve_entity_pos_3d){inner.resolve_entity_pos_3d(x,z,r,stepH,out);resolveWithTrees(r,out,(px,pz)=>inner.resolve_entity_pos_3d!(px,pz,r,stepH,out),);} else{inner.resolve_player_pos(x,z,r,out);resolveWithTrees(r,out,(px,pz)=>inner.resolve_player_pos(px,pz,r,out));}
out[3]=0;out[4]=0;}},sample_surface_tilt:(x,z,rot,halfL,halfW,stepH,out)=>{if (hasPoseTilt&&inner.sample_surface_tilt){inner.sample_surface_tilt(x,z,rot,halfL,halfW,stepH,out);} else{out[0]=0;out[1]=0;}},wrap_grass_field:(cx,cz,originX,originZ,span,count,forceAll,bx,bz,posScale,meta)=>hasGrassWrap&&inner.wrap_grass_field ? inner.wrap_grass_field(cx,cz,originX,originZ,span,count,forceAll,bx,bz,posScale,meta) :false,calc_growth_visual_scale:(g)=>inner.calc_growth_visual_scale(g),layer_capacity:(id)=>inner.layer_capacity(id),write_all_layer_matrices:(id,dst)=>hasGpuExports&&inner.write_all_layer_matrices ? inner.write_all_layer_matrices(id,dst) :0,write_all_layer_bounds:(id,dst)=>hasGpuExports&&inner.write_all_layer_bounds ? inner.write_all_layer_bounds(id,dst) :0,build_minimap_rgba:(pxSize)=>hasMinimap&&inner.build_minimap_rgba ? inner.build_minimap_rgba(pxSize) :null,build_minimap_region_rgba:(centerX,centerZ,span,pxSize)=>hasMinimapRegion&&inner.build_minimap_region_rgba ? inner.build_minimap_region_rgba(centerX,centerZ,span,pxSize) :null,simplify_env_mesh:(pos,norm,uv,idx,targetTris,alphaMask)=>hasMeshOpt&&inner.simplify_env_mesh ? inner.simplify_env_mesh(pos,norm,uv,idx,targetTris,alphaMask) :0,take_opt_positions:()=>inner.take_opt_positions?.()??new Float32Array(0),take_opt_normals:()=>inner.take_opt_normals?.()??new Float32Array(0),take_opt_uvs:()=>inner.take_opt_uvs?.()??new Float32Array(0),take_opt_indices:()=>inner.take_opt_indices?.()??new Uint32Array(0),prop_chunk_grid:()=>hasStaticChunks&&inner.prop_chunk_grid ? inner.prop_chunk_grid() :0,chunk_layer_count:(cx,cz,layerId)=>hasStaticChunks&&inner.chunk_layer_count ? inner.chunk_layer_count(cx,cz,layerId) :0,write_chunk_layer_matrices:(cx,cz,layerId,dst)=>hasStaticChunks&&inner.write_chunk_layer_matrices ? inner.write_chunk_layer_matrices(cx,cz,layerId,dst) :0,get_chunk_layer_bounds:(cx,cz,layerId,outBounds)=>hasStaticChunks&&inner.get_chunk_layer_bounds ? inner.get_chunk_layer_bounds(cx,cz,layerId,outBounds) :false,};}
```
### `client_v2/web/src/engine/wasmFallback.ts` | 16911B | 2026-12-04 14:15:03
```typescript
import{getTerrainHeight as getTerrainHeightTs,isInsideLake as isInsideLakeTs,WORLD_CONFIG,} from "../config/world";import type{IWorldMathEngine} from "./wasmTypes";export class FallbackTsWorldEngine implements IWorldMathEngine{public readonly isWasm=false;public readonly hasMeshOpt=false;public readonly hasMinimap=false;public readonly hasStaticChunks=false;public readonly hasPoseTilt=false;public readonly hasGrassWrap=false;public readonly hasGpuExports=false;public readonly hasInfiniteWorld=false;public readonly hasChunkLocalCoords=true;public readonly hasMinimapRegion=true;private worldSeed=WORLD_CONFIG.worldSeed??20261130;private positions=new Float32Array(0);private normals=new Float32Array(0);private uvs=new Float32Array(0);private colors=new Float32Array(0);private biomeWeights=new Float32Array(0);private minHeight=0;private indices=new Uint32Array(0);public set_world_seed(seed:number):void{this.worldSeed=seed;}
public get_world_seed():number{return this.worldSeed;}
public sample_biome_id(_x:number,_z:number):number{return 0;}
public is_under_water(x:number,z:number):boolean{return this.is_inside_lake(x,z);}
public get_terrain_height(x:number,z:number):number{return getTerrainHeightTs(x,z);}
public get_mesh_terrain_height(x:number,z:number):number{if (WORLD_CONFIG.infiniteWorld){return getTerrainHeightTs(x,z);}
const cfg=WORLD_CONFIG;const segs=Math.max(1,cfg.terrainSegments);const half=cfg.terrainSize * 0.5;const cell=cfg.terrainSize / segs;const gx=Math.max(0,Math.min(segs - 0.0001,(x + half) / cell));const gz=Math.max(0,Math.min(segs - 0.0001,(z + half) / cell));const ix=Math.floor(gx);const iz=Math.floor(gz);const u=gx - ix;const v=gz - iz;const x0=ix * cell - half;const x1=x0 + cell;const z0=iz * cell - half;const z1=z0 + cell;const hd=getTerrainHeightTs(x1,z0);const hb=getTerrainHeightTs(x0,z1);if (u + v<=1){const ha=getTerrainHeightTs(x0,z0);return ha + u * (hd - ha) + v * (hb - ha);}
const hc=getTerrainHeightTs(x1,z1);return hc + (1 - u) * (hb - hc) + (1 - v) * (hd - hc);}
public heightfield_segs():number{return 0;}
public copy_heightfield():Float32Array{return new Float32Array(0);}
public is_inside_lake(x:number,z:number):boolean{return isInsideLakeTs(x,z);}
public is_near_water(x:number,z:number):boolean{const cfg=WORLD_CONFIG;const r1=cfg.oasisRadius + 6;if ((x - cfg.oasisX) ** 2 + (z - cfg.oasisZ) ** 2<=r1 * r1) return true;const r2=cfg.highlandLakeRadius + 6;return (x - cfg.highlandLakeX) ** 2 + (z - cfg.highlandLakeZ) ** 2<=r2 * r2;}
public get_entity_ground_height(x:number,z:number):number{const gy=this.get_mesh_terrain_height(x,z);return this.is_inside_lake(x,z) ? Math.max(WORLD_CONFIG.waterLevel - 0.85,gy) :gy;}
public resolve_player_pos(x:number,z:number,_r:number,outXyz:Float64Array):void{const lim=WORLD_CONFIG.infiniteWorld ? 1_000_000 :WORLD_CONFIG.islandLimit;const rx=Math.max(-lim,Math.min(lim,x));const rz=Math.max(-lim,Math.min(lim,z));outXyz[0]=rx;outXyz[1]=this.get_entity_ground_height(rx,rz);outXyz[2]=rz;}
public resolve_entity_pos_3d(x:number,z:number,radius:number,_stepHeight:number,outXyz:Float64Array,):void{this.resolve_player_pos(x,z,radius,outXyz);}
public resolve_entity_pose_3d(x:number,z:number,rot:number,radius:number,stepHeight:number,halfLen:number,halfWidth:number,outPose:Float64Array,):void{this.resolve_player_pos(x,z,radius,outPose);const tilt=new Float32Array(2);this.sample_surface_tilt(outPose[0],outPose[2],rot,halfLen,halfWidth,stepHeight,tilt);outPose[3]=tilt[0];outPose[4]=tilt[1];}
public sample_surface_tilt(x:number,z:number,rot:number,halfLen:number,halfWidth:number,_stepHeight:number,outTilt:Float32Array,):void{const len=Math.max(0.5,halfLen);const wid=Math.max(0.35,halfWidth);const s=Math.sin(rot);const c=Math.cos(rot);const hf=this.get_entity_ground_height(x + s * len,z + c * len);const hb=this.get_entity_ground_height(x - s * len,z - c * len);const hl=this.get_entity_ground_height(x + c * wid,z - s * wid);const hr=this.get_entity_ground_height(x - c * wid,z + s * wid);outTilt[0]=Math.max(-0.42,Math.min(0.42,-Math.atan2(hf - hb,2 * len)));outTilt[1]=Math.max(-0.28,Math.min(0.28,Math.atan2(hl - hr,2 * wid)));}
public wrap_grass_field():boolean{return false;}
public calc_growth_visual_scale(growth:number):number{return 0.17 + 1.15 * Math.max(0.3,Math.min(1.35,growth));}
public build_terrain():void{this.build_terrain_chunk(0,0,1);}
public build_terrain_chunk(cx:number,cz:number,gridSize:number):void{const cfg=WORLD_CONFIG;const grid=Math.max(1,gridSize);const totalSegs=Math.max(grid,cfg.terrainSegments);const ixStart=Math.floor((cx * totalSegs) / grid);const ixEnd=Math.floor(((cx + 1) * totalSegs) / grid);const izStart=Math.floor((cz * totalSegs) / grid);const izEnd=Math.floor(((cz + 1) * totalSegs) / grid);const sx=Math.max(1,ixEnd - ixStart);const sz=Math.max(1,izEnd - izStart);const vx=sx + 1;const total=vx * (sz + 1);const half=cfg.terrainSize * 0.5;const step=cfg.terrainSize / totalSegs;const eps=step * 0.5;this.positions=new Float32Array(total * 3);this.normals=new Float32Array(total * 3);this.uvs=new Float32Array(total * 2);this.colors=new Float32Array(total * 3);this.indices=new Uint32Array(sx * sz * 6);let p=0;let uIdx=0;for (let iz=izStart;iz<=izEnd;iz++){const z=iz * step - half;const v=iz / totalSegs;for (let ix=ixStart;ix<=ixEnd;ix++){const x=ix * step - half;const u=ix / totalSegs;this.positions[p]=x;this.positions[p + 1]=getTerrainHeightTs(x,z);this.positions[p + 2]=z;const nx=getTerrainHeightTs(x - eps,z) - getTerrainHeightTs(x + eps,z);const ny=2 * eps;const nz=getTerrainHeightTs(x,z - eps) - getTerrainHeightTs(x,z + eps);const inv=1 / Math.max(1e-6,Math.hypot(nx,ny,nz));this.normals[p]=nx * inv;this.normals[p + 1]=ny * inv;this.normals[p + 2]=nz * inv;this.colors[p]=0.48;this.colors[p + 1]=0.62;this.colors[p + 2]=0.42;this.uvs[uIdx++]=u;this.uvs[uIdx++]=v;p+=3;}}
let idx=0;for (let lz=0;lz < sz;lz++){for (let lx=0;lx < sx;lx++){const a=lz * vx + lx;const b=(lz + 1) * vx + lx;const c=(lz + 1) * vx + lx + 1;const d=lz * vx + lx + 1;this.indices[idx++]=a;this.indices[idx++]=b;this.indices[idx++]=d;this.indices[idx++]=b;this.indices[idx++]=c;this.indices[idx++]=d;}}}
public build_infinite_terrain_chunk(cx:number,cz:number,segs:number,skirtDepth:number,):number{const out=buildFallbackInfiniteChunk(cx,cz,segs,skirtDepth);this.positions=out.positions;this.normals=out.normals;this.uvs=out.uvs;this.colors=out.colors;this.biomeWeights=out.biomeWeights;this.indices=out.indices;this.minHeight=out.minHeight;return out.minHeight;}
public take_terrain_positions():Float32Array{return this.positions;}
public take_terrain_normals():Float32Array{return this.normals;}
public take_terrain_uvs():Float32Array{return this.uvs;}
public take_terrain_colors():Float32Array{return this.colors;}
public take_terrain_biome_weights():Float32Array{return this.biomeWeights;}
public take_terrain_min_height():number{return this.minHeight;}
public take_terrain_indices():Uint32Array{return this.indices;}
public build_chunk_props(_cx:number,_cz:number):void{}
public take_chunk_layer_matrices(_layerId:number):Float32Array{return new Float32Array(0);}
public layer_capacity():number{return 0;}
public write_all_layer_matrices():number{return 0;}
public write_all_layer_bounds():number{return 0;}
public build_minimap_rgba():Uint8Array | null{return null;}
public build_minimap_region_rgba(centerX:number,centerZ:number,span:number,pxSize:number,):Uint8Array | null{return buildFallbackMinimapRegionRgba(centerX,centerZ,span,pxSize);}
public simplify_env_mesh():number{return 0;}
public take_opt_positions():Float32Array{return new Float32Array(0);}
public take_opt_normals():Float32Array{return new Float32Array(0);}
public take_opt_uvs():Float32Array{return new Float32Array(0);}
public take_opt_indices():Uint32Array{return new Uint32Array(0);}
public prop_chunk_grid():number{return 0;}
public chunk_layer_count():number{return 0;}
public write_chunk_layer_matrices():number{return 0;}
public get_chunk_layer_bounds():boolean{return false;}}
export interface FallbackChunkBuffers{positions:Float32Array;normals:Float32Array;uvs:Float32Array;colors:Float32Array;biomeWeights:Float32Array;indices:Uint32Array;minHeight:number;isChunkLocal:boolean;}
/** Tạo lưới chunk địa hình dự phòng trên TypeScript theo tọa độ chunk-local (0..chunkSize). */
export function buildFallbackInfiniteChunk(cx:number,cz:number,segsIn:number,skirtDepth:number,):FallbackChunkBuffers{const segs=Math.max(1,Math.floor(segsIn));const chunkSize=WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize :64;const originX=cx * chunkSize;const originZ=cz * chunkSize;const step=chunkSize / segs;const eps=Math.min(1,step) * 0.5;const vertsRow=segs + 1;const mainVerts=vertsRow * vertsRow;const hasSkirt=skirtDepth > 0;const totalVerts=mainVerts + (hasSkirt ? vertsRow * 4 :0);const positions=new Float32Array(totalVerts * 3);const normals=new Float32Array(totalVerts * 3);const uvs=new Float32Array(totalVerts * 2);const colors=new Float32Array(totalVerts * 3);const biomeWeights=new Float32Array(totalVerts * 4);const indexCount=(segs * segs * 2 + (hasSkirt ? segs * 4 * 2 :0)) * 3;const indices=new Uint32Array(indexCount);let minHeight=Number.POSITIVE_INFINITY;let vi=0;for (let iz=0;iz<=segs;iz++){const localZ=iz * step;const z=originZ + localZ;const v=iz / segs;for (let ix=0;ix<=segs;ix++){const localX=ix * step;const x=originX + localX;const u=ix / segs;const y=getTerrainHeightTs(x,z);if (y < minHeight) minHeight=y;const p3=vi * 3;const p2=vi * 2;const p4=vi * 4;positions[p3]=localX;positions[p3 + 1]=y;positions[p3 + 2]=localZ;uvs[p2]=u;uvs[p2 + 1]=v;const nx=getTerrainHeightTs(x - eps,z) - getTerrainHeightTs(x + eps,z);const ny=2 * eps;const nz=getTerrainHeightTs(x,z - eps) - getTerrainHeightTs(x,z + eps);const inv=1 / Math.max(1e-6,Math.hypot(nx,ny,nz));normals[p3]=nx * inv;normals[p3 + 1]=ny * inv;normals[p3 + 2]=nz * inv;colors[p3]=y < WORLD_CONFIG.waterLevel ? 0.34 :y > 22 ? 0.78 :0.44;colors[p3 + 1]=y < WORLD_CONFIG.waterLevel ? 0.42 :y > 22 ? 0.82 :0.62;colors[p3 + 2]=y < WORLD_CONFIG.waterLevel ? 0.32 :y > 22 ? 0.86 :0.38;biomeWeights[p4]=1;vi++;}}
let idx=0;for (let lz=0;lz < segs;lz++){for (let lx=0;lx < segs;lx++){const a=lz * vertsRow + lx;const b=(lz + 1) * vertsRow + lx;const c=(lz + 1) * vertsRow + lx + 1;const d=lz * vertsRow + lx + 1;indices[idx++]=a;indices[idx++]=b;indices[idx++]=d;indices[idx++]=b;indices[idx++]=c;indices[idx++]=d;}}
if (hasSkirt){const pushStrip=(srcAt:(i:number)=>number,flip:boolean,)=>{const start=vi;for (let i=0;i<=segs;i++){const s=srcAt(i);const sp3=s * 3;const sp2=s * 2;const sp4=s * 4;const dp3=vi * 3;const dp2=vi * 2;const dp4=vi * 4;positions[dp3]=positions[sp3];positions[dp3 + 1]=positions[sp3 + 1] - skirtDepth;positions[dp3 + 2]=positions[sp3 + 2];normals[dp3]=normals[sp3];normals[dp3 + 1]=normals[sp3 + 1];normals[dp3 + 2]=normals[sp3 + 2];uvs[dp2]=uvs[sp2];uvs[dp2 + 1]=uvs[sp2 + 1];colors[dp3]=colors[sp3];colors[dp3 + 1]=colors[sp3 + 1];colors[dp3 + 2]=colors[sp3 + 2];biomeWeights[dp4]=biomeWeights[sp4];biomeWeights[dp4 + 1]=biomeWeights[sp4 + 1];biomeWeights[dp4 + 2]=biomeWeights[sp4 + 2];biomeWeights[dp4 + 3]=biomeWeights[sp4 + 3];vi++;}
for (let i=0;i < segs;i++){const v0=srcAt(i);const v1=srcAt(i + 1);const s0=start + i;const s1=start + i + 1;if (flip){indices[idx++]=v0;indices[idx++]=s0;indices[idx++]=v1;indices[idx++]=v1;indices[idx++]=s0;indices[idx++]=s1;} else{indices[idx++]=v0;indices[idx++]=v1;indices[idx++]=s0;indices[idx++]=v1;indices[idx++]=s1;indices[idx++]=s0;}}};pushStrip((ix)=>ix,false);pushStrip((ix)=>segs * vertsRow + ix,true);pushStrip((iz)=>iz * vertsRow,true);pushStrip((iz)=>iz * vertsRow + segs,false);}
return{positions,normals,uvs,colors,biomeWeights,indices,minHeight:Number.isFinite(minHeight) ? minHeight :0,isChunkLocal:true,};}
/** Dựng ảnh RGBA vùng bản đồ dự phòng trên TS khi WASM chưa có `build_minimap_region_rgba`. */
export function buildFallbackMinimapRegionRgba(centerX:number,centerZ:number,span:number,pxSize:number,):Uint8Array{const size=Math.max(64,Math.min(1024,Math.round(pxSize)));const safeSpan=Number.isFinite(span)&&span > 1 ? span :1024;const out=new Uint8Array(size * size * 4);const half=size * 0.5;const invScale=safeSpan / size;const waterLevel=WORLD_CONFIG.waterLevel;for (let py=0;py < size;py++){const wz=centerZ + (py + 0.5 - half) * invScale;for (let px=0;px < size;px++){const wx=centerX + (px + 0.5 - half) * invScale;const h=getTerrainHeightTs(wx,wz);let r=61;let g=107;let b=60;if (h < waterLevel - 0.05){r=14;g=140;b=215;} else if (h < 0.4){r=128;g=114;b=82;} else if (h < 7.5){r=56;g=100;b=58;} else if (h < 16.5){r=44;g=82;b=50;} else if (h < 28.0){r=88;g=96;b=108;} else{r=142;g=152;b=166;}
const modVal=((h % 8) + 8) % 8;if (modVal < 0.35&&h>=waterLevel - 0.05){r=Math.max(0,r - 18);g=Math.max(0,g - 18);b=Math.max(0,b - 18);}
const idx=(py * size + px) * 4;out[idx]=r;out[idx + 1]=g;out[idx + 2]=b;out[idx + 3]=255;}}
return out;}
```
### `client_v2/web/src/engine/wasmTypes.ts` | 4542B | 2026-12-04 21:12:17
```typescript
export interface IWorldMathEngine{readonly isWasm:boolean;readonly hasMeshOpt:boolean;readonly hasMinimap:boolean;readonly hasStaticChunks:boolean;readonly hasPoseTilt:boolean;readonly hasGrassWrap:boolean;readonly hasGpuExports:boolean;readonly hasInfiniteWorld:boolean;readonly hasChunkLocalCoords:boolean;readonly hasMinimapRegion:boolean;set_world_seed(seed:number):void;get_world_seed():number;build_terrain():void;build_terrain_chunk(cx:number,cz:number,gridSize:number):void;build_infinite_terrain_chunk(cx:number,cz:number,segs:number,skirtDepth:number,):number;take_terrain_positions():Float32Array;take_terrain_normals():Float32Array;take_terrain_uvs():Float32Array;take_terrain_colors():Float32Array;take_terrain_biome_weights():Float32Array;take_terrain_min_height():number;take_terrain_indices():Uint32Array;build_chunk_props(cx:number,cz:number):void;take_chunk_layer_matrices(layerId:number):Float32Array;get_terrain_height(x:number,z:number):number;get_mesh_terrain_height(x:number,z:number):number;get_entity_ground_height(x:number,z:number):number;sample_biome_id(x:number,z:number):number;heightfield_segs():number;copy_heightfield():Float32Array;is_under_water(x:number,z:number):boolean;is_inside_lake(x:number,z:number):boolean;is_near_water(x:number,z:number):boolean;resolve_player_pos(x:number,z:number,radius:number,outXyz:Float64Array):void;resolve_entity_pos_3d(x:number,z:number,radius:number,stepHeight:number,outXyz:Float64Array,):void;resolve_entity_pose_3d(x:number,z:number,rot:number,radius:number,stepHeight:number,halfLen:number,halfWidth:number,outPose:Float64Array,):void;sample_surface_tilt(x:number,z:number,rot:number,halfLen:number,halfWidth:number,stepHeight:number,outTilt:Float32Array,):void;wrap_grass_field(cx:number,cz:number,originX:number,originZ:number,fieldSpan:number,activeCount:number,forceAll:boolean,baseX:Float32Array,baseZ:Float32Array,posScale:Float32Array,meta:Float32Array,):boolean;calc_growth_visual_scale(growth:number):number;layer_capacity(layerId:number):number;write_all_layer_matrices(layerId:number,dst:Float32Array):number;write_all_layer_bounds(layerId:number,dst:Float32Array):number;build_minimap_rgba(pxSize:number):Uint8Array | null;build_minimap_region_rgba(centerX:number,centerZ:number,span:number,pxSize:number,):Uint8Array | null;simplify_env_mesh(positions:Float32Array,normals:Float32Array,uvs:Float32Array,indices:Uint32Array,targetTris:number,alphaMask:boolean,):number;take_opt_positions():Float32Array;take_opt_normals():Float32Array;take_opt_uvs():Float32Array;take_opt_indices():Uint32Array;prop_chunk_grid():number;chunk_layer_count(cx:number,cz:number,layerId:number):number;write_chunk_layer_matrices(cx:number,cz:number,layerId:number,dst:Float32Array):number;get_chunk_layer_bounds(cx:number,cz:number,layerId:number,outBounds:Float32Array):boolean;}
export type RawRustEngine=Partial< Omit<IWorldMathEngine,"set_world_seed" | "get_world_seed"> > &{set_world_seed?:(seed:bigint | number)=>void;get_world_seed?:()=>bigint | number;has_chunk_local_coords?:()=>boolean;has_multi_trunk_collision?:()=>boolean;build_terrain:()=>void;take_terrain_positions:()=>Float32Array;take_terrain_normals:()=>Float32Array;take_terrain_uvs:()=>Float32Array;take_terrain_colors:()=>Float32Array;take_terrain_indices:()=>Uint32Array;get_terrain_height:(x:number,z:number)=>number;get_mesh_terrain_height:(x:number,z:number)=>number;get_entity_ground_height:(x:number,z:number)=>number;is_inside_lake:(x:number,z:number)=>boolean;is_near_water:(x:number,z:number)=>boolean;resolve_player_pos:(x:number,z:number,r:number,out:Float64Array)=>void;calc_growth_visual_scale:(g:number)=>number;layer_capacity:(id:number)=>number;};
```
### `client_v2/web/src/engine/controller/interactionHints.ts` | 1160B | 2026-11-30 17:51:04
```typescript
import{foodsMutable} from "../../store/mutableCache";import type{DietType} from "../../types";export function computeActionHint(rx:number,rz:number,diet:DietType,nearWater:boolean,thirst:number,isResting:boolean,restUnlockLeft:number,):string | null{if (isResting){return restUnlockLeft > 0 ? `💤 Đang nghỉ ngơi (+20 HP/s) — Mở khóa đứng dậy sau ${restUnlockLeft.toFixed(1)}s` :"💤 Đang nghỉ ngơi (+20 HP/s) — Bấm [H] để đứng dậy";}
if (nearWater&&thirst < 99){return "💧 Bấm [G] để Uống nước (+Khát & Cầm máu)";}
const desiredFood=diet==="carnivore" ? "meat" :"plant";for (const id in foodsMutable){const f=foodsMutable[id];if (f&&f.type===desiredFood&&f.amount > 0&&(f.x - rx) ** 2 + (f.z - rz) ** 2 < 64){return desiredFood==="meat" ? "🥩 Bấm [G] để Ăn thịt (+Máu & +11% Trưởng thành)" :"🌿 Bấm [G] để Ăn bụi quả (+Máu & +11% Trưởng thành)";}}
return null;}
```
### `client_v2/web/src/engine/controller/orbitCamera.ts` | 4560B | 2026-12-04 14:15:03
```typescript
import * as THREE from "three";import{getDinoSpec} from "../../config/species";import type{AnimState} from "../../types";import{floatingOrigin} from "../floatingOrigin";import type{IWorldMathEngine} from "../wasmBridge";import type{PlayerInputController} from "./playerInput";export class OrbitCameraController{private readonly math:IWorldMathEngine;private readonly targetPos=new THREE.Vector3();private yaw=0;private pitch=0.28;private zoomDist=10.5;private lobbyAngle=0;private smoothPivotY=0;private currentFov=45;constructor(math:IWorldMathEngine){this.math=math;}
public resetForSpecies(modelId:string):void{const spec=getDinoSpec(modelId);this.zoomDist=spec.client.camDistance;}
public updateLobby(dt:number,camera:THREE.PerspectiveCamera,input:PlayerInputController,):void{input.consumeCameraDeltas();this.lobbyAngle+=dt * 0.08;const r=68;const cx=Math.cos(this.lobbyAngle) * r;const cz=Math.sin(this.lobbyAngle) * r;const cy=this.math.get_mesh_terrain_height(cx,cz) + 24;camera.position.set(cx - floatingOrigin.originX,cy,cz - floatingOrigin.originZ,);camera.lookAt(15 - floatingOrigin.originX,2,-15 - floatingOrigin.originZ,);if (Math.abs(camera.fov - 45) > 0.1){camera.fov=45;camera.updateProjectionMatrix();}}
public updateInGame(dt:number,camera:THREE.PerspectiveCamera,input:PlayerInputController,playerPos:THREE.Vector3,playerRot:number,modelId:string,growth:number,restBlend:number,anim:AnimState,dinoScaleMultiplier:number,):void{const deltas=input.consumeCameraDeltas();if (input.rightMouseHeld){const sens=0.0055;this.yaw-=deltas.dx * sens;this.pitch=Math.max(-1.35,Math.min(1.32,this.pitch + deltas.dy * sens),);}
if (deltas.wheel!==0){this.zoomDist=Math.max(4,Math.min(34,this.zoomDist + deltas.wheel * 1.1),);}
// Tự căn camera về sau lưng nhanh hơn khi chạy thẳng hoặc rẽ A/D (nếu không giữ chuột phải)
const movingFwd=input.forward&&!input.backward;const isTurning=input.left!==input.right;if ((movingFwd||isTurning)&&!input.rightMouseHeld){let diff=(playerRot - this.yaw) % (Math.PI * 2);if (diff > Math.PI) diff-=Math.PI * 2;if (diff < -Math.PI) diff+=Math.PI * 2;const followRate=movingFwd ? 4.2 :2.6;this.yaw+=diff * Math.min(1,dt * followRate);}
// FOV mở rộng nhẹ khi chạy nhanh
const targetFov=anim==="run" ? 50.85 :45;this.currentFov+=(targetFov - this.currentFov) * Math.min(1,dt * 6);if (Math.abs(camera.fov - this.currentFov) > 0.05){camera.fov=this.currentFov;camera.updateProjectionMatrix();}
const spec=getDinoSpec(modelId);const totalMult=this.math.calc_growth_visual_scale(growth) * dinoScaleMultiplier;const rawPivotY=playerPos.y + spec.client.lookAtY * totalMult * (1 - restBlend * 0.3) + 0.6;if (Math.abs(rawPivotY - this.smoothPivotY) > 8){this.smoothPivotY=rawPivotY;} else{this.smoothPivotY+=(rawPivotY - this.smoothPivotY) * Math.min(1,dt * 14);}
const dist=this.zoomDist * (0.7 + 0.35 * totalMult);const horiz=Math.cos(this.pitch) * dist;const camX=playerPos.x - Math.sin(this.yaw) * horiz;const camZ=playerPos.z - Math.cos(this.yaw) * horiz;const desiredY=this.smoothPivotY + Math.sin(this.pitch) * dist;const minY=this.math.get_mesh_terrain_height(camX,camZ) + 0.9;const actualY=Math.max(desiredY,minY);const skyTilt=Math.max(0,actualY - desiredY);this.targetPos.set(camX - floatingOrigin.originX,actualY,camZ - floatingOrigin.originZ,);if (camera.position.distanceToSquared(this.targetPos) > 64 * 64){camera.position.copy(this.targetPos);} else{camera.position.lerp(this.targetPos,Math.min(1,dt * 12));}
camera.lookAt(playerPos.x - floatingOrigin.originX,this.smoothPivotY + skyTilt,playerPos.z - floatingOrigin.originZ,);}}
```
### `client_v2/web/src/engine/controller/playerInput.ts` | 8390B | 2026-11-29 23:42:11
```typescript
import{ipcSocket} from "../../services/ipcSocket";import{soundEngine} from "../../services/soundEngine";import{localEngineMutable,playersMutable} from "../../store/mutableCache";import{useGameStore} from "../../store/useGameStore";import type{AnimState} from "../../types";export class PlayerInputController{public forward=false;public backward=false;public left=false;public right=false;public sprint=false;public rightMouseHeld=false;public mouseDeltaX=0;public mouseDeltaY=0;public wheelDelta=0;public pendingOneShot:{anim:AnimState;duration:number} | null=null;private readonly canvas:HTMLCanvasElement;private lastMouseX=0;private lastMouseY=0;private localSpecialLockUntil=0;constructor(canvas:HTMLCanvasElement){this.canvas=canvas;window.addEventListener("keydown",this.onKeyDown);window.addEventListener("keyup",this.onKeyUp);window.addEventListener("mousemove",this.onMouseMove);window.addEventListener("mouseup",this.onMouseUp);window.addEventListener("blur",this.onBlur);this.canvas.addEventListener("mousedown",this.onMouseDown);this.canvas.addEventListener("wheel",this.onWheel,{passive:false});this.canvas.addEventListener("contextmenu",this.onContextMenu);}
public clearMovement():void{this.forward=false;this.backward=false;this.left=false;this.right=false;this.sprint=false;}
public consumeCameraDeltas():{dx:number;dy:number;wheel:number}{const out={dx:this.mouseDeltaX,dy:this.mouseDeltaY,wheel:this.wheelDelta,};this.mouseDeltaX=0;this.mouseDeltaY=0;this.wheelDelta=0;return out;}
private getLocalPlayer(){const st=useGameStore.getState();return st.myId ? playersMutable[st.myId] :undefined;}
private isInputBlocked(target:EventTarget | null):boolean{const tag=(target as HTMLElement | null)?.tagName;if (tag==="INPUT"||tag==="TEXTAREA") return true;const st=useGameStore.getState();const me=st.myId ? playersMutable[st.myId] :undefined;return !st.isJoined||localEngineMutable.inputBlockedByUi||Boolean(me?.isDead);}
private readonly onKeyDown=(e:KeyboardEvent):void=>{if (this.isInputBlocked(e.target)) return;const st=useGameStore.getState();const me=this.getLocalPlayer();const isResting=Boolean(me?.isResting);const restUnlockLeft=me?.restUnlockLeft??0;const isCrouching=Boolean(me?.isCrouching);const specialCd=me?.specialCd??0;if (!e.repeat){if (e.code==="KeyH"){if (!isResting){this.clearMovement();ipcSocket.sendToggleRest();soundEngine.playRest(true);} else if (restUnlockLeft<=0){ipcSocket.sendToggleRest();soundEngine.playRest(false);}
return;}
if (e.code==="KeyN"){st.toggleNightVision();return;}
if (e.code==="KeyT"){ipcSocket.rotateModel90();return;}
if (e.code==="BracketLeft"){st.setDinoScaleMultiplier(st.dinoScaleMultiplier - 0.1);return;}
if (e.code==="BracketRight"){st.setDinoScaleMultiplier(st.dinoScaleMultiplier + 0.1);return;}}
if (isResting){this.clearMovement();return;}
// Di chuyển WASD / Mũi tên + Shift chạy nhanh (tránh xung đột phím Alt+D mở thanh URL trình duyệt)
switch (e.code){case "KeyW":case "ArrowUp":this.forward=true;break;case "KeyS":case "ArrowDown":this.backward=true;break;case "KeyA":case "ArrowLeft":this.left=true;break;case "KeyD":case "ArrowRight":this.right=true;break;case "ShiftLeft":case "ShiftRight":this.sprint=true;break;case "AltLeft":case "AltRight":e.preventDefault();break;}
if (e.repeat) return;// Chiến đấu, tương tác, đánh hơi, gầm
if (e.code==="Space"||e.code==="KeyF"){e.preventDefault();this.pendingOneShot={anim:"bite",duration:0.55};ipcSocket.sendAttack("bite");} else if (e.code==="KeyE"){this.pendingOneShot={anim:"tail",duration:0.7};ipcSocket.sendAttack("tail");} else if (e.code==="KeyV"&&specialCd<=0&&performance.now()>=this.localSpecialLockUntil){this.localSpecialLockUntil=performance.now() + 450;ipcSocket.markLocalSpecialAudio();localEngineMutable.pendingSpecialFromHud=true;soundEngine.playSpecial();} else if (e.code==="KeyG"){this.pendingOneShot={anim:"bite",duration:0.5};ipcSocket.sendInteract();} else if (e.code==="KeyC"){ipcSocket.sendCrouch(!isCrouching);} else if (e.code==="KeyQ"){ipcSocket.triggerScent();} else if (e.code==="KeyR"||e.code==="Digit1"){this.pendingOneShot={anim:"roar",duration:0.9};ipcSocket.sendRoar(1);} else if (e.code==="Digit2"){this.pendingOneShot={anim:"roar",duration:0.8};ipcSocket.sendRoar(2);} else if (e.code==="Digit3"){this.pendingOneShot={anim:"roar",duration:0.9};ipcSocket.sendRoar(3);} else if (e.code==="Digit4"){this.pendingOneShot={anim:"roar",duration:0.8};ipcSocket.sendRoar(4);}};private readonly onKeyUp=(e:KeyboardEvent):void=>{switch (e.code){case "KeyW":case "ArrowUp":this.forward=false;break;case "KeyS":case "ArrowDown":this.backward=false;break;case "KeyA":case "ArrowLeft":this.left=false;break;case "KeyD":case "ArrowRight":this.right=false;break;case "ShiftLeft":case "ShiftRight":this.sprint=false;break;case "AltLeft":case "AltRight":e.preventDefault();break;}};private readonly onMouseDown=(e:MouseEvent):void=>{if (this.isInputBlocked(null)) return;if (e.button===2){this.rightMouseHeld=true;this.lastMouseX=e.clientX;this.lastMouseY=e.clientY;} else if (e.button===0&&!this.rightMouseHeld){const me=this.getLocalPlayer();if (!me?.isResting){this.pendingOneShot={anim:"bite",duration:0.55};ipcSocket.sendAttack("bite");}}};private readonly onMouseMove=(e:MouseEvent):void=>{if (!this.rightMouseHeld) return;this.mouseDeltaX+=e.clientX - this.lastMouseX;this.mouseDeltaY+=e.clientY - this.lastMouseY;this.lastMouseX=e.clientX;this.lastMouseY=e.clientY;};private readonly onMouseUp=(e:MouseEvent):void=>{if (e.button===2){this.rightMouseHeld=false;}};private readonly onWheel=(e:WheelEvent):void=>{if (this.isInputBlocked(null)) return;e.preventDefault();this.wheelDelta+=Math.sign(e.deltaY);};private readonly onContextMenu=(e:MouseEvent):void=>{e.preventDefault();};private readonly onBlur=():void=>{this.clearMovement();this.rightMouseHeld=false;};public detach():void{window.removeEventListener("keydown",this.onKeyDown);window.removeEventListener("keyup",this.onKeyUp);window.removeEventListener("mousemove",this.onMouseMove);window.removeEventListener("mouseup",this.onMouseUp);window.removeEventListener("blur",this.onBlur);this.canvas.removeEventListener("mousedown",this.onMouseDown);this.canvas.removeEventListener("wheel",this.onWheel);this.canvas.removeEventListener("contextmenu",this.onContextMenu);}}
```
### `client_v2/web/src/engine/controller/playerMovement.ts` | 14392B | 2026-12-04 22:12:47
```typescript
import * as THREE from "three";import{getDinoSpec} from "../../config/species";import{ipcSocket} from "../../services/ipcSocket";import{localEngineMutable,localTransformMutable,playersMutable,} from "../../store/mutableCache";import{useGameStore} from "../../store/useGameStore";import type{AnimState} from "../../types";import{calcDinoBodyMetrics} from "../entities/dinoMaterials";import type{DinoRig} from "../entities/dinoRig";import{floatingOrigin} from "../floatingOrigin";import type{IWorldMathEngine} from "../wasmBridge";import{computeActionHint} from "./interactionHints";import type{PlayerInputController} from "./playerInput";function parseAnim(name:string):AnimState{switch (name.toLowerCase()){case "walk":return "walk";case "run":return "run";case "bite":return "bite";case "roar":return "roar";case "tail":return "tail";case "rest":return "rest";default:return "idle";}}
export class PlayerMovementController{private readonly math:IWorldMathEngine;private readonly poseBuffer=new Float64Array(5); // [rx, ry, rz, pitch, roll]
public readonly pos=new THREE.Vector3();public rot=0;public stamina=100;public growth=0.45;public restBlend=0;public crouchBlend=0;public desiredAnim:AnimState="idle";private sprintExhausted=false;private blockedAnimHold=0;private oneShotLeft=0;private animSpeed=1;private lastRespawnSeq=0;private moveSyncAccum=0;private idleHeartbeatAccum=0;private hintCheckAccum=0;private scentUiAccum=0;private lastSentX=0;private lastSentZ=0;private lastSentRot=0;private lastSentAnim:AnimState="idle";constructor(math:IWorldMathEngine){this.math=math;this.resetSpawn();}
public resetSpawn():void{const y=this.math.get_entity_ground_height(0,0);this.pos.set(0,y,0);this.rot=0;this.stamina=100;this.growth=0.45;this.restBlend=0;this.crouchBlend=0;this.desiredAnim="idle";this.sprintExhausted=false;this.blockedAnimHold=0;this.oneShotLeft=0;this.lastRespawnSeq=0;localTransformMutable.x=0;localTransformMutable.y=y;localTransformMutable.z=0;localTransformMutable.rot=0;}
public update(dt:number,nowMs:number,rig:DinoRig,input:PlayerInputController,):void{const st=useGameStore.getState();// 1. Giảm thời gian đánh hơi [Q]
if (localEngineMutable.scentRemaining > 0){localEngineMutable.scentRemaining=Math.max(0,localEngineMutable.scentRemaining - dt,);this.scentUiAccum+=dt;if (this.scentUiAccum>=0.1||localEngineMutable.scentRemaining===0){this.scentUiAccum=0;const rounded=Math.round(localEngineMutable.scentRemaining * 10) / 10;if (st.scentRemaining!==rounded){useGameStore.setState({scentRemaining:rounded});}}}
const spec=getDinoSpec(st.selectedModel);const me=st.myId ? playersMutable[st.myId] :undefined;if (me?.isDead){input.clearMovement();rig.root.visible=false;return;}
rig.root.visible=true;const isResting=Boolean(me?.isResting);const restUnlockLeft=me?.restUnlockLeft??0;const isCrouching=Boolean(me?.isCrouching);const hasBoneBreak=(me?.boneBreak??0) > 0;const specialCd=me?.specialCd??0;this.growth=Math.max(0.3,me?.growth??0.45);const body=calcDinoBodyMetrics(spec.client.targetSize,this.growth);const totalMult=body.visualScale * st.dinoScaleMultiplier;// 2. Xử lý kỹ năng đặc trưng [V]
if (localEngineMutable.pendingSpecialFromHud){localEngineMutable.pendingSpecialFromHud=false;if (!isResting&&specialCd<=0){input.pendingOneShot={anim:parseAnim(spec.special.anim),duration:0.65,};ipcSocket.sendSpecial(true);if (spec.special.dashDist > 0){const nx=this.pos.x + Math.sin(this.rot) * spec.special.dashDist;const nz=this.pos.z + Math.cos(this.rot) * spec.special.dashDist;this.math.resolve_entity_pos_3d(nx,nz,body.radius,body.stepHeight,this.poseBuffer,);this.pos.set(this.poseBuffer[0],this.poseBuffer[1],this.poseBuffer[2]);}}}
// 3. Đồng bộ hồi sinh & húc văng từ Server Go
if (me){const dist=Math.hypot(me.x - this.pos.x,me.z - this.pos.z);const recentlyHit=nowMs - localEngineMutable.lastDamagedAtMs < 500;const srvRespawn=me.respawnSeq??0;if (srvRespawn > this.lastRespawnSeq||dist > 26){this.lastRespawnSeq=srvRespawn;const gy=typeof me.y==="number"&&Number.isFinite(me.y) ? me.y :this.math.get_entity_ground_height(me.x,me.z);this.pos.set(me.x,gy,me.z);} else if (recentlyHit&&dist > 4.2){const t=Math.min(1,dt * 14);this.pos.x+=(me.x - this.pos.x) * t;this.pos.z+=(me.z - this.pos.z) * t;}}
// 4. Stamina & Di chuyển
const blocked=localEngineMutable.inputBlockedByUi;const movingFwd=!blocked&&!isResting&&input.forward&&!input.backward;const movingBack=!blocked&&!isResting&&input.backward&&!input.forward;const turnLeft=!blocked&&!isResting&&input.left&&!input.right;const turnRight=!blocked&&!isResting&&input.right&&!input.left;const isTurning=turnLeft||turnRight;const isMoving=movingFwd||movingBack;if (this.stamina<=0.5){this.sprintExhausted=true;} else if (this.sprintExhausted&&(this.stamina>=15||(!input.sprint&&this.stamina>=6))){this.sprintExhausted=false;}
const isSprinting=!blocked&&!isResting&&!isCrouching&&!hasBoneBreak&&input.sprint&&(movingFwd||isTurning)&&!this.sprintExhausted&&this.stamina > 0.5;const prevX=this.pos.x;const prevZ=this.pos.z;if (!isResting&&!blocked){const boneMult=hasBoneBreak ? 0.45 :1.0;const turnSpd=spec.client.turnSpeed * 1.25 * (hasBoneBreak ? 0.7 :1.0);const turnDir=movingBack ? -1 :1;if (turnLeft) this.rot+=turnSpd * dt * turnDir;if (turnRight) this.rot-=turnSpd * dt * turnDir;const fx=Math.sin(this.rot);const fz=Math.cos(this.rot);const agility=1.15 - 0.14 * Math.min(1.25,this.growth);const crouchMult=isCrouching ? 0.55 :1.0;if (movingFwd){const spd=(isSprinting ? spec.client.sprintSpeed :spec.client.walkSpeed) * agility * crouchMult * boneMult;this.pos.x+=fx * spd * dt;this.pos.z+=fz * spd * dt;} else if (movingBack){const spd=spec.client.backSpeed * crouchMult * boneMult;this.pos.x-=fx * spd * dt;this.pos.z-=fz * spd * dt;} else if (isTurning){const spd=(isSprinting ? spec.client.sprintSpeed :spec.client.walkSpeed) * 0.65 * crouchMult * boneMult;this.pos.x+=fx * spd * dt;this.pos.z+=fz * spd * dt;}}
const targetX=this.pos.x;const targetZ=this.pos.z;const intendedStep=Math.hypot(targetX - prevX,targetZ - prevZ);// 5. Giải va chạm 3D + trượt tiếp tuyến + lấy góc nghiêng bám dốc 4 điểm chân
this.math.resolve_entity_pose_3d(targetX,targetZ,this.rot,body.radius,body.stepHeight,body.halfLen,body.halfWidth,this.poseBuffer,);let rx=this.poseBuffer[0];let targetY=this.poseBuffer[1];let rz=this.poseBuffer[2];let targetPitch=this.poseBuffer[3];let targetRoll=this.poseBuffer[4];const fwdX=Math.sin(this.rot);const fwdZ=Math.cos(this.rot);if (movingFwd&&intendedStep > 1e-4){const actualDx=rx - prevX;const actualDz=rz - prevZ;const forwardAdvance=actualDx * fwdX + actualDz * fwdZ;if (forwardAdvance < intendedStep * 0.25){const pushX=rx - targetX;const pushZ=rz - targetZ;const pushLen=Math.hypot(pushX,pushZ);if (pushLen > 1e-4){let tx=-pushZ / pushLen;let tz=pushX / pushLen;if (tx * fwdX + tz * fwdZ < 0){tx=-tx;tz=-tz;}
const slideX=prevX + tx * intendedStep;const slideZ=prevZ + tz * intendedStep;this.math.resolve_entity_pose_3d(slideX,slideZ,this.rot,body.radius,body.stepHeight,body.halfLen,body.halfWidth,this.poseBuffer,);const slideStep=Math.hypot(this.poseBuffer[0] - prevX,this.poseBuffer[2] - prevZ,);if (slideStep > Math.hypot(actualDx,actualDz) + 1e-4){rx=this.poseBuffer[0];targetY=this.poseBuffer[1];rz=this.poseBuffer[2];targetPitch=this.poseBuffer[3];targetRoll=this.poseBuffer[4];}}}}
const finalStep=Math.hypot(rx - prevX,rz - prevZ);const isHeadOnStuck=(movingFwd||isTurning)&&intendedStep > 1e-4&&finalStep < intendedStep * 0.15;if (isHeadOnStuck){this.blockedAnimHold+=dt;} else{this.blockedAnimHold=0;}
const nearWater=this.math.is_near_water(rx,rz);const regenRate=isResting ? 40 :nearWater ? 28 :16;if (isSprinting&&!isHeadOnStuck){this.stamina=Math.max(0,this.stamina - dt * 8.0);} else if (!isSprinting){this.stamina=Math.min(100,this.stamina + dt * regenRate);}
const roundedStamina=Math.round(this.stamina);if (st.stamina!==roundedStamina){useGameStore.setState({stamina:roundedStamina});}
const ry=Math.abs(targetY - this.pos.y) > 4.0 ? targetY :this.pos.y + (targetY - this.pos.y) * Math.min(1,dt * 16);this.pos.set(rx,ry,rz);localTransformMutable.x=rx;localTransformMutable.y=ry;localTransformMutable.z=rz;localTransformMutable.rot=this.rot;// 6. Tư thế nghỉ/rón rén & Animation
this.restBlend+=((isResting ? 1 :0) - this.restBlend) * Math.min(1,dt * 7);this.crouchBlend+=((!isResting&&isCrouching ? 1 :0) - this.crouchBlend) * Math.min(1,dt * 9);if (input.pendingOneShot){const shot=input.pendingOneShot;input.pendingOneShot=null;if (!isResting){this.desiredAnim=shot.anim;this.oneShotLeft=shot.duration;this.animSpeed=1;}}
if (isResting){this.oneShotLeft=0;this.desiredAnim="rest";this.animSpeed=0.4;} else if (this.oneShotLeft > 0){this.oneShotLeft=Math.max(0,this.oneShotLeft - dt);} else{const suppressRun=isHeadOnStuck&&this.blockedAnimHold>=0.12;this.desiredAnim=suppressRun ? finalStep > 1e-4 ? "walk" :"idle" :isMoving||isTurning ? isSprinting ? "run" :"walk" :"idle";this.animSpeed=this.desiredAnim==="walk"||this.desiredAnim==="run" ? hasBoneBreak ? 0.52 :isCrouching ? 0.65 :movingBack ? 0.8 :isSprinting ? 1.25 :1.0 :1.0;}
rig.root.position.set(rx - floatingOrigin.originX,ry,rz - floatingOrigin.originZ,);rig.root.rotation.y=this.rot;const extraYaw=localEngineMutable.modelYawOffsets[spec.id.toLowerCase()]||0;rig.setAnimation(this.desiredAnim,this.animSpeed);rig.updateVisual(dt,totalMult,this.restBlend,this.crouchBlend,extraYaw,targetPitch,targetRoll,);// 7. Gợi ý hành động (4Hz) + tự xóa Waypoint
this.hintCheckAccum+=dt;if (this.hintCheckAccum>=0.25){this.hintCheckAccum=0;const nextHint=computeActionHint(rx,rz,spec.diet,nearWater,me?.thirst??90,isResting,restUnlockLeft,);if (st.actionHint!==nextHint){useGameStore.setState({actionHint:nextHint});}}
if (st.mapWaypoint){const dx=rx - st.mapWaypoint.x;const dz=rz - st.mapWaypoint.z;if (dx * dx + dz * dz < 36) st.setMapWaypoint(null);}
// 8. Đồng bộ Go Server ở 20Hz / heartbeat 4Hz
this.moveSyncAccum+=dt;this.idleHeartbeatAccum+=dt;if (!isResting&&this.moveSyncAccum>=0.05){const changed=Math.abs(rx - this.lastSentX) > 0.015||Math.abs(rz - this.lastSentZ) > 0.015||Math.abs(this.rot - this.lastSentRot) > 0.005||this.desiredAnim!==this.lastSentAnim;if (changed||this.idleHeartbeatAccum>=0.25){this.moveSyncAccum=0;this.idleHeartbeatAccum=0;this.lastSentX=rx;this.lastSentZ=rz;this.lastSentRot=this.rot;this.lastSentAnim=this.desiredAnim;ipcSocket.sendMove(rx,ry,rz,this.rot,this.desiredAnim);}}}}
```
### `client_v2/web/src/engine/entities/dinoAnimMatcher.ts` | 3933B | 2026-11-30 17:50:29
```typescript
import * as THREE from "three";import type{AnimState} from "../../types";export interface MatchedClip{clip:THREE.AnimationClip;speedMult:number;}
export const ALL_DINO_STATES:AnimState[]=["idle","walk","run","bite","roar","tail","rest",];const EXCLUDED_ANIM_KEYWORDS=["human","death","die","dead","fall","wounded","hit","stun","shake","sneeze","climb",];const COMBAT_OR_ROAR_KEYWORDS=["bite","chomp","attack","roar","bellow","scream","screech","alert","tail","whip","swipe","horn","headbutt","butt","strike","stomp","ultimatum",];const EXACT_CLIPS:Record<AnimState,string[]>={idle:["idle","idle investigate","idle2","look forward"],walk:["walk","walk loop","slowwalk","walk slow loop"],run:["run","sprint loop","run head loop"],bite:["bite","attack","chase bite","sideswipe"],roar:["roar","bellow","alert_start","attack2"],tail:["attack_tail","tailwhip","bite 90 left","sideswipe","attack2"],rest:["sleep","rest","idle","idle investigate","idle2"],};const KEYWORD_CLIPS:Record<AnimState,string[]>={idle:["idle","stand","wait","breathe","look forward","rest"],walk:["walk","trot","step","move","locomotion","run","sprint"],run:["sprint","run","gallop","chase","walk"],bite:["bite","chomp","horn","headbutt","strike","attack","eat"],roar:["roar","bellow","screech","call","scream","alert","nosedirt"],tail:["tail","whip","swipe","stomp","attack2","attack"],rest:["sleep","rest","sit","lie","crouch","idle","stand"],};export function isOneShotAnim(state:AnimState):boolean{return state==="bite"||state==="roar"||state==="tail";}
function isExcludedName(name:string):boolean{return EXCLUDED_ANIM_KEYWORDS.some((bad)=>name.includes(bad));}
function isTailClip(name:string):boolean{return name.includes("tail")||name.includes("whip");}
function isCombatOrRoarClip(name:string):boolean{return COMBAT_OR_ROAR_KEYWORDS.some((kw)=>name.includes(kw));}
function isTransitionClip(name:string):boolean{return (name.includes("stop")||name.includes("start")||name.includes(" out")||name.includes("to ")||name.includes("back"));}
export function matchDinoClip(state:AnimState,clips:THREE.AnimationClip[],):MatchedClip | null{if (clips.length===0) return null;const named=clips.map((clip)=>({name:clip.name.toLowerCase(),clip})).sort((a,b)=>a.name.localeCompare(b.name));for (const exact of EXACT_CLIPS[state]){const found=named.find((c)=>c.name===exact);if (found) return{clip:found.clip,speedMult:1.0};}
for (const kw of KEYWORD_CLIPS[state]){const found=named.find((c)=>{if (!c.name.includes(kw)||isExcludedName(c.name)) return false;if (state!=="tail"&&isTailClip(c.name)) return false;if ((state==="walk"||state==="run"||state==="idle"||state==="rest")&&(isCombatOrRoarClip(c.name)||isTransitionClip(c.name))){return false;}
return true;});if (found){const speedMult=state==="walk"&&(found.name.includes("run")||found.name.includes("sprint")) ? 0.62 :1.0;return{clip:found.clip,speedMult};}}
const safe=named.find((c)=>{if (isExcludedName(c.name)) return false;if (state!=="tail"&&isTailClip(c.name)) return false;if (!isOneShotAnim(state)&&isCombatOrRoarClip(c.name)) return false;return true;});return{clip:safe ? safe.clip :clips[0],speedMult:1.0};}
```
### `client_v2/web/src/engine/entities/dinoEntities.ts` | 14491B | 2026-12-04 23:31:33
```typescript
import * as THREE from "three";import type{GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";import{getDinoSpec} from "../../config/species";import{localEngineMutable,playersMutable} from "../../store/mutableCache";import type{AnimState,GraphicsQuality} from "../../types";import{floatingOrigin} from "../floatingOrigin";import type{IWorldMathEngine} from "../wasmBridge";import{calcDinoBodyMetrics,DinoAssetCache} from "./dinoMaterials";import{DinoRig} from "./dinoRig";import{DinoVatManager} from "./dinoVatManager";const VAT_ENTER_DIST_SQ=68 * 68;const VAT_EXIT_DIST_SQ=60 * 60;const INTERP_DELAY_MS=105;const MAX_EXTRAP_MS=140;const MAX_SNAPSHOTS=6;interface RemoteSnapshot{t:number;x:number;y:number;z:number;rot:number;}
interface RemoteEntry{rig:DinoRig | null;speciesId:string;wasCulled:boolean;usingVat:boolean;phaseOffset:number;x:number;y:number;z:number;rot:number;snapshots:RemoteSnapshot[];lastSampleX:number;lastSampleZ:number;lastSampleRot:number;cachedGroundY:number;cachedPitch:number;cachedRoll:number;restBlend:number;crouchBlend:number;animAccum:number;lastHp:number;combatShowUntil:number;}
function parseAnimState(raw?:string):AnimState{switch ((raw||"").toLowerCase()){case "walk":return "walk";case "run":return "run";case "bite":return "bite";case "roar":return "roar";case "tail":return "tail";case "rest":return "rest";default:return "idle";}}
function lerpAngle(a:number,b:number,t:number):number{let diff=(b - a) % (Math.PI * 2);if (diff > Math.PI) diff-=Math.PI * 2;if (diff < -Math.PI) diff+=Math.PI * 2;return a + diff * t;}
function hashPhase(id:string):number{let h=0;for (let i=0;i < id.length;i++){h=(h * 31 + id.charCodeAt(i)) | 0;}
return Math.abs(h % 1000) / 1000;}
export class DinoEntityManager{private readonly scene:THREE.Scene;private readonly math:IWorldMathEngine;private readonly cache:DinoAssetCache;private readonly vat:DinoVatManager;private localRig:DinoRig | null=null;private localSpecies="";private readonly remotes=new Map<string,RemoteEntry>();private readonly frustum=new THREE.Frustum();private readonly projScreenMat=new THREE.Matrix4();private readonly testSphere=new THREE.Sphere(new THREE.Vector3(),6);private readonly tiltBuffer=new Float32Array(2);constructor(scene:THREE.Scene,math:IWorldMathEngine,loader:GLTFLoader,){this.scene=scene;this.math=math;this.cache=new DinoAssetCache(loader);this.vat=new DinoVatManager(scene,this.cache);}
public ensureLocalRig(isJoined:boolean,modelId:string,quality:GraphicsQuality,):DinoRig | null{if (!isJoined){if (this.localRig){this.localRig.dispose(this.scene);this.localRig=null;this.localSpecies="";}
return null;}
const clean=modelId.toLowerCase();if (!this.localRig||this.localSpecies!==clean){this.localRig?.dispose(this.scene);this.localRig=new DinoRig(clean,this.cache,quality,true);this.localSpecies=clean;this.scene.add(this.localRig.root);} else{this.localRig.setQuality(quality);}
this.localRig.setDistanceLod(false);return this.localRig;}
private ensureRemoteRig(entry:RemoteEntry,quality:GraphicsQuality,):DinoRig{if (!entry.rig){const rig=new DinoRig(entry.speciesId,this.cache,quality,false);rig.root.position.set(entry.x - floatingOrigin.originX,entry.y,entry.z - floatingOrigin.originZ,);rig.root.rotation.y=entry.rot;this.scene.add(rig.root);entry.rig=rig;}
return entry.rig;}
public syncRemotes(dt:number,myId:string | null,myPackId:string,playerPos:THREE.Vector3,camera:THREE.PerspectiveCamera,quality:GraphicsQuality,dinoScaleMultiplier:number,):void{const now=performance.now();this.vat.beginFrame();for (const [id,entry] of this.remotes){const p=playersMutable[id];const nextSpecies=(p?.model||"trex").toLowerCase();if (!p||id===myId||entry.speciesId!==nextSpecies){entry.rig?.dispose(this.scene);this.remotes.delete(id);}}
const baseCull=quality==="low" ? 95 :quality==="medium" ? 125 :155;const spawnDistSq=(baseCull + 25) * (baseCull + 25);for (const id in playersMutable){if (id===myId||this.remotes.has(id)) continue;const p=playersMutable[id];if (!p) continue;const dx=p.x - playerPos.x;const dz=p.z - playerPos.z;const isPackmate=Boolean(!p.isAi&&myPackId&&p.packId===myPackId);if (!isPackmate&&dx * dx + dz * dz > spawnDistSq) continue;const speciesId=(p.model||"trex").toLowerCase();const groundY=this.math.get_entity_ground_height(p.x,p.z);const startY=typeof p.y==="number"&&Number.isFinite(p.y) ? Math.max(groundY,p.y) :groundY;this.remotes.set(id,{rig:null,speciesId,wasCulled:false,usingVat:false,phaseOffset:hashPhase(id),x:p.x,y:startY,z:p.z,rot:p.rot,snapshots:[{t:now,x:p.x,y:startY,z:p.z,rot:p.rot}],lastSampleX:p.x,lastSampleZ:p.z,lastSampleRot:p.rot,cachedGroundY:groundY,cachedPitch:0,cachedRoll:0,restBlend:0,crouchBlend:0,animAccum:0,lastHp:p.hp??p.maxHp??100,combatShowUntil:0,});}
camera.updateMatrixWorld();this.projScreenMat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse,);this.frustum.setFromProjectionMatrix(this.projScreenMat);const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;const yLerp=Math.min(1,dt * 14);for (const [id,entry] of this.remotes){const p=playersMutable[id];if (!p) continue;const curHp=p.hp??entry.lastHp;const maxHp=Math.max(1,p.maxHp??100);if (curHp < entry.lastHp) entry.combatShowUntil=now + 6000;entry.lastHp=curHp;if (p.aiState==="ATTACK"||p.anim==="bite"||p.anim==="tail"){entry.combatShowUntil=Math.max(entry.combatShowUntil,now + 6000);}
const dx=p.x - playerPos.x;const dz=p.z - playerPos.z;const distSq=dx * dx + dz * dz;const isPackmate=Boolean(!p.isAi&&myPackId&&p.packId===myPackId);const cullDist=isPackmate ? 220 :baseCull;if (distSq > cullDist * cullDist||p.isDead){if (entry.rig) entry.rig.root.visible=false;entry.wasCulled=true;continue;}
const snaps=entry.snapshots;const lastSnap=snaps[snaps.length - 1];const snapY=typeof p.y==="number"&&Number.isFinite(p.y) ? p.y :entry.cachedGroundY;const wasCulled=entry.wasCulled;const teleported=!lastSnap||Math.hypot(p.x - lastSnap.x,p.z - lastSnap.z) > 22;if (wasCulled||teleported){entry.wasCulled=false;snaps.length=0;snaps.push({t:now,x:p.x,y:snapY,z:p.z,rot:p.rot});entry.x=p.x;entry.z=p.z;entry.rot=p.rot;} else{if (Math.abs(p.x - lastSnap.x) > 1e-4||Math.abs(p.z - lastSnap.z) > 1e-4||Math.abs(p.rot - lastSnap.rot) > 1e-4){snaps.push({t:now,x:p.x,y:snapY,z:p.z,rot:p.rot});if (snaps.length > MAX_SNAPSHOTS){snaps.shift();}}
const renderTime=now - INTERP_DELAY_MS;if (snaps.length===1||renderTime<=snaps[0].t){entry.x=snaps[0].x;entry.z=snaps[0].z;entry.rot=snaps[0].rot;} else{const newest=snaps[snaps.length - 1];if (renderTime>=newest.t){const prevSnap=snaps[snaps.length - 2];const spanMs=Math.max(1,newest.t - prevSnap.t);const extrapMs=Math.min(MAX_EXTRAP_MS,renderTime - newest.t);const vx=(newest.x - prevSnap.x) / spanMs;const vz=(newest.z - prevSnap.z) / spanMs;entry.x=newest.x + vx * extrapMs;entry.z=newest.z + vz * extrapMs;entry.rot=newest.rot;} else{for (let i=0;i < snaps.length - 1;i++){const s0=snaps[i];const s1=snaps[i + 1];if (renderTime>=s0.t&&renderTime<=s1.t){const span=Math.max(1,s1.t - s0.t);const alpha=(renderTime - s0.t) / span;entry.x=s0.x + (s1.x - s0.x) * alpha;entry.z=s0.z + (s1.z - s0.z) * alpha;entry.rot=lerpAngle(s0.rot,s1.rot,alpha);break;}}}}}
const moved=wasCulled||teleported||Math.hypot(entry.x - entry.lastSampleX,entry.z - entry.lastSampleZ) > 0.08;const rotated=wasCulled||teleported||Math.abs(entry.rot - entry.lastSampleRot) > 0.02;if (moved){entry.cachedGroundY=this.math.get_entity_ground_height(entry.x,entry.z);if (distSq > 55 * 55){entry.lastSampleX=entry.x;entry.lastSampleZ=entry.z;}}
const targetY=typeof p.y==="number"&&Number.isFinite(p.y) ? Math.max(entry.cachedGroundY,p.y) :entry.cachedGroundY;if (wasCulled||teleported){entry.y=targetY;} else{entry.y=Math.abs(targetY - entry.y) > 5.0 ? targetY :entry.y + (targetY - entry.y) * yLerp;}
const renderX=entry.x - ox;const renderZ=entry.z - oz;this.testSphere.center.set(renderX,entry.y + 2.5,renderZ);this.testSphere.radius=7.5;if (!this.frustum.intersectsSphere(this.testSphere)){if (entry.rig) entry.rig.root.visible=false;continue;}
const growth=p.growth&&p.growth > 0 ? p.growth :0.9;const spec=getDinoSpec(entry.speciesId);const body=calcDinoBodyMetrics(spec.client.targetSize,growth);const visualMult=body.visualScale * dinoScaleMultiplier;const extraYaw=localEngineMutable.modelYawOffsets[entry.speciesId]||0;const anim:AnimState=p.isResting ? "rest" :parseAnimState(p.anim);const showHp=now < entry.combatShowUntil&&curHp > 0;// Vùng đệm trễ (hysteresis): vào VAT tại > 68m, thoát VAT tại < 60m
const vatEligibleAnim=anim==="idle"||anim==="walk"||anim==="run";const wantVat=!showHp&&!p.isResting&&vatEligibleAnim&&(entry.usingVat ? distSq > VAT_EXIT_DIST_SQ :distSq > VAT_ENTER_DIST_SQ);if (wantVat&&this.vat.isReady(entry.speciesId)&&this.vat.pushInstance(entry.speciesId,renderX,entry.y,renderZ,visualMult,entry.rot,extraYaw,anim,entry.phaseOffset,)){entry.usingVat=true;if (entry.rig) entry.rig.root.visible=false;continue;}
entry.usingVat=false;const rig=this.ensureRemoteRig(entry,quality);rig.root.position.set(renderX,entry.y,renderZ);rig.root.rotation.y=entry.rot;rig.root.visible=true;rig.setQuality(quality);rig.setDistanceLod(distSq > 45 * 45);entry.restBlend+=((p.isResting ? 1 :0) - entry.restBlend) * Math.min(1,dt * 7);entry.crouchBlend+=((!p.isResting&&p.isCrouching ? 1 :0) - entry.crouchBlend) * Math.min(1,dt * 9);let pitch=0;let roll=0;if (distSq<=55 * 55){if (moved||rotated){this.math.sample_surface_tilt(entry.x,entry.z,entry.rot,body.halfLen,body.halfWidth,body.stepHeight,this.tiltBuffer,);entry.cachedPitch=this.tiltBuffer[0];entry.cachedRoll=this.tiltBuffer[1];entry.lastSampleX=entry.x;entry.lastSampleZ=entry.z;entry.lastSampleRot=entry.rot;}
pitch=entry.cachedPitch;roll=entry.cachedRoll;}
rig.setAnimation(anim,p.isResting ? 0.4 :1.0);let animDt=dt;if (distSq > 45 * 45){const stepInterval=distSq > 95 * 95 ? 0.1 :0.066;entry.animAccum+=dt;if (entry.animAccum < stepInterval){animDt=0;} else{animDt=entry.animAccum;entry.animAccum=0;}} else{entry.animAccum=0;}
rig.updateVisual(animDt,visualMult,entry.restBlend,entry.crouchBlend,extraYaw,pitch,roll,);rig.updateHealthBar(showHp,curHp / maxHp,visualMult,camera);}
this.vat.commit(now * 0.001);}
public dispose():void{this.localRig?.dispose(this.scene);this.localRig=null;for (const entry of this.remotes.values()){entry.rig?.dispose(this.scene);}
this.remotes.clear();this.vat.dispose();this.cache.dispose();}}
```
### `client_v2/web/src/engine/entities/dinoMaterials.ts` | 5979B | 2026-12-05 08:30:03
```typescript
import * as THREE from "three";import{MeshoptDecoder} from "three/examples/jsm/libs/meshopt_decoder.module.js";import{GLTFLoader,type GLTF} from "three/examples/jsm/loaders/GLTFLoader.js";import{getDinoSpec} from "../../config/species";import{bindShadowMaterial} from "../world/shadowCascades";const sharedGltfCache=new Map<string,Promise<GLTF> >();let activeDinoCache:DinoAssetCache | null=null;let fallbackGltfLoader:GLTFLoader | null=null;/** Tải trước model .glb của 1 loài khủng long với độ ưu tiên cao nhất (dùng ở màn hình Login). */
export function preloadSpecies(speciesId:string):Promise<GLTF>{if (activeDinoCache){return activeDinoCache.preloadSpecies(speciesId);}
const key=speciesId.toLowerCase();let promise=sharedGltfCache.get(key);if (!promise){if (!fallbackGltfLoader){fallbackGltfLoader=new GLTFLoader();fallbackGltfLoader.setMeshoptDecoder(MeshoptDecoder);}
const spec=getDinoSpec(key);promise=fallbackGltfLoader.loadAsync(`/models/dino/${spec.fileName}`).catch((err)=>{sharedGltfCache.delete(key);throw err;});sharedGltfCache.set(key,promise);}
return promise;}
export interface DinoBodyMetrics{visualScale:number;radius:number;stepHeight:number;halfLen:number;halfWidth:number;}
/** Tính kích thước cơ thể & độ cao bước lên đá khớp 100% với Go Server (domain.CalcEntityBody). */
export function calcDinoBodyMetrics(targetSize:number,growth:number,):DinoBodyMetrics{const g=Math.max(0.3,Math.min(1.35,growth));const visualScale=0.17 + 1.15 * g;const sizeFactor=Math.max(0.72,Math.min(1.25,(targetSize > 0 ? targetSize :4.2) / 4.2),);return{visualScale,radius:0.85 * visualScale * sizeFactor,stepHeight:1.15 * visualScale * sizeFactor,halfLen:1.35 * visualScale * sizeFactor,halfWidth:0.65 * visualScale * sizeFactor,};}
export class DinoAssetCache{private readonly loader:GLTFLoader;private readonly maxConcurrent=2;private activeLoads=0;private readonly queue:Array<{key:string;fileName:string;resolve:(gltf:GLTF)=>void;reject:(err:unknown)=>void;}>=[];private readonly farMatCache=new Map<THREE.Material,THREE.Material>();public readonly shadowGeom:THREE.CircleGeometry;public readonly shadowMat:THREE.MeshBasicMaterial;public readonly hpBgGeom:THREE.PlaneGeometry;public readonly hpBgMat:THREE.MeshBasicMaterial;public readonly hpFillGeom:THREE.PlaneGeometry;constructor(loader:GLTFLoader){this.loader=loader;activeDinoCache=this;this.shadowGeom=new THREE.CircleGeometry(1.35,20);this.shadowMat=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.34,depthWrite:false,});this.hpBgGeom=new THREE.PlaneGeometry(2.6,0.28);this.hpBgMat=new THREE.MeshBasicMaterial({color:0x0f172a,transparent:true,opacity:0.78,side:THREE.DoubleSide,depthTest:false,});this.hpFillGeom=new THREE.PlaneGeometry(2.48,0.18);}
public preloadSpecies(speciesId:string):Promise<GLTF>{return this.loadSpecies(speciesId,true);}
public loadSpecies(speciesId:string,priority=false):Promise<GLTF>{const key=speciesId.toLowerCase();const cached=sharedGltfCache.get(key);if (cached) return cached;const spec=getDinoSpec(key);const promise=(priority ? this.loader.loadAsync(`/models/dino/${spec.fileName}`) :new Promise<GLTF>((resolve,reject)=>{this.queue.push({key,fileName:spec.fileName,resolve,reject});this.drainQueue();})).catch((err)=>{sharedGltfCache.delete(key);throw err;});sharedGltfCache.set(key,promise);return promise;}
private drainQueue():void{while (this.activeLoads < this.maxConcurrent&&this.queue.length > 0){const job=this.queue.shift()!;this.activeLoads++;this.loader.loadAsync(`/models/dino/${job.fileName}`).then(job.resolve,job.reject).finally(()=>{this.activeLoads=Math.max(0,this.activeLoads - 1);this.drainQueue();});}}
/** Tái sử dụng 1 bản MeshLambertMaterial duy nhất cho tất cả khủng long cùng loài khi ở xa > 45m. */
public getFarMaterial(origMat:THREE.Material | THREE.Material[],):THREE.Material | THREE.Material[]{return Array.isArray(origMat) ? origMat.map((m)=>this.getOrCreateFarSingle(m)) :this.getOrCreateFarSingle(origMat);}
private getOrCreateFarSingle(mat:THREE.Material):THREE.Material{if (!(mat instanceof THREE.MeshStandardMaterial)) return mat;const cached=this.farMatCache.get(mat);if (cached) return cached;const lambert=new THREE.MeshLambertMaterial({color:mat.color.clone(),map:mat.map,alphaTest:mat.alphaTest,transparent:mat.transparent,opacity:mat.opacity,side:mat.side,vertexColors:mat.vertexColors,});bindShadowMaterial(lambert);this.farMatCache.set(mat,lambert);return lambert;}
public dispose():void{if (activeDinoCache===this){activeDinoCache=null;}
this.queue.length=0;this.shadowGeom.dispose();this.shadowMat.dispose();this.hpBgGeom.dispose();this.hpBgMat.dispose();this.hpFillGeom.dispose();for (const mat of this.farMatCache.values()){mat.dispose();}
this.farMatCache.clear();}}
```
### `client_v2/web/src/engine/entities/dinoRig.ts` | 12733B | 2026-12-05 08:30:03
```typescript
import * as THREE from "three";import type{GLTF} from "three/examples/jsm/loaders/GLTFLoader.js";import{clone as cloneSkinned} from "three/examples/jsm/utils/SkeletonUtils.js";import{getDinoSpec} from "../../config/species";import type{AnimState,GraphicsQuality} from "../../types";import{bindShadowMaterial} from "../world/shadowCascades";import{ALL_DINO_STATES,isOneShotAnim,matchDinoClip,} from "./dinoAnimMatcher";import{DinoAssetCache} from "./dinoMaterials";export{DinoAssetCache} from "./dinoMaterials";export class DinoRig{public readonly speciesId:string;public readonly root=new THREE.Group();private readonly cache:DinoAssetCache;private readonly slopePivot=new THREE.Group();private readonly holder=new THREE.Group();private readonly shadow:THREE.Mesh;private readonly hpGroup=new THREE.Group();private readonly hpFillMesh:THREE.Mesh;private readonly hpFillMat:THREE.MeshBasicMaterial;private readonly nametagHeight:number;private readonly targetSize:number;private readonly explicitYaw:number;private baseScale=1;private baseOffsetY=0;private smoothPitch=0;private smoothRoll=0;private disposed=false;private quality:GraphicsQuality;private isFarLod=false;private proxyGroup:THREE.Group | null=null;private proxyGeoms:THREE.BufferGeometry[]=[];private proxyMat:THREE.Material | null=null;private retryTimer:number | null=null;private readonly boundMeshes:Array<{mesh:THREE.Mesh;origMat:THREE.Material | THREE.Material[];farMat:THREE.Material | THREE.Material[] | null;}>=[];private mixer:THREE.AnimationMixer | null=null;private actions=new Map< AnimState,{action:THREE.AnimationAction;speedMult:number}>();private activeAnim:AnimState | null=null;private desiredAnim:AnimState="idle";private desiredSpeed=1;constructor(speciesId:string,cache:DinoAssetCache,initialQuality:GraphicsQuality="low",priorityLoad=false,){this.cache=cache;this.quality=initialQuality;const spec=getDinoSpec(speciesId);this.speciesId=spec.id.toLowerCase();this.targetSize=spec.client.targetSize;this.explicitYaw=spec.client.rotationOffset;this.nametagHeight=spec.client.nametagHeight||3.2;this.shadow=new THREE.Mesh(cache.shadowGeom,cache.shadowMat);this.shadow.rotation.x=-Math.PI / 2;this.shadow.position.y=0.06;const hpBg=new THREE.Mesh(cache.hpBgGeom,cache.hpBgMat);hpBg.renderOrder=20;this.hpFillMat=new THREE.MeshBasicMaterial({color:0x22c55e,side:THREE.DoubleSide,depthTest:false,});this.hpFillMesh=new THREE.Mesh(cache.hpFillGeom,this.hpFillMat);this.hpFillMesh.position.z=0.01;this.hpFillMesh.renderOrder=21;this.hpGroup.add(hpBg,this.hpFillMesh);this.hpGroup.visible=false;this.buildProxyMesh(spec.diet);this.slopePivot.add(this.holder,this.shadow);this.root.add(this.slopePivot,this.hpGroup);this.loadModel(priorityLoad,priorityLoad);}
private loadModel(priorityLoad:boolean,canRetry:boolean):void{void this.cache.loadSpecies(this.speciesId,priorityLoad).then((gltf)=>{if (!this.disposed) this.attachModel(gltf);}).catch((err)=>{console.warn(`[DinoRig] Lỗi tải model ${this.speciesId}:`,err);if (!this.disposed&&canRetry&&this.retryTimer===null){this.retryTimer=window.setTimeout(()=>{this.retryTimer=null;if (!this.disposed){this.loadModel(true,false);}},1000);}});}
private buildProxyMesh(diet:string):void{const sz=Math.max(1.4,this.targetSize);const bodyLen=sz * 0.55;const bodyH=sz * 0.24;const bodyW=sz * 0.22;const mat=new THREE.MeshLambertMaterial({color:diet==="carnivore" ? 0x8b2626 :0x4d7c3f,});const group=new THREE.Group();const bodyGeom=new THREE.BoxGeometry(bodyW,bodyH,bodyLen);const body=new THREE.Mesh(bodyGeom,mat);body.position.set(0,sz * 0.34,0);const headGeom=new THREE.BoxGeometry(bodyW * 0.72,bodyH * 0.72,bodyLen * 0.38);const head=new THREE.Mesh(headGeom,mat);head.position.set(0,sz * 0.44,bodyLen * 0.62);const tailGeom=new THREE.BoxGeometry(bodyW * 0.42,bodyH * 0.44,bodyLen * 0.65);const tail=new THREE.Mesh(tailGeom,mat);tail.position.set(0,sz * 0.32,-bodyLen * 0.68);const legGeom=new THREE.BoxGeometry(bodyW * 0.34,sz * 0.3,bodyW * 0.36);const legL=new THREE.Mesh(legGeom,mat);legL.position.set(-bodyW * 0.36,sz * 0.15,0);const legR=new THREE.Mesh(legGeom,mat);legR.position.set(bodyW * 0.36,sz * 0.15,0);group.add(body,head,tail,legL,legR);this.holder.add(group);this.holder.visible=true;this.proxyGroup=group;this.proxyGeoms=[bodyGeom,headGeom,tailGeom,legGeom];this.proxyMat=mat;}
private clearProxyMesh():void{if (this.proxyGroup){this.holder.remove(this.proxyGroup);this.proxyGroup=null;}
for (const g of this.proxyGeoms) g.dispose();this.proxyGeoms.length=0;this.proxyMat?.dispose();this.proxyMat=null;}
private attachModel(gltf:GLTF):void{this.clearProxyMesh();const cloned=cloneSkinned(gltf.scene);this.boundMeshes.length=0;cloned.traverse((obj)=>{if (obj instanceof THREE.Mesh){bindShadowMaterial(obj.material);obj.frustumCulled=false;this.boundMeshes.push({mesh:obj,origMat:obj.material,farMat:null});}});this.applyMeshAppearance();cloned.updateMatrixWorld(true);let box=new THREE.Box3().setFromObject(cloned);const size=new THREE.Vector3();box.getSize(size);let maxDim=Math.max(size.x,size.y,size.z);if (!Number.isFinite(maxDim)||maxDim<=0.05){box=this.computeFallbackBounds(cloned);box.getSize(size);maxDim=Math.max(size.x,size.y,size.z);}
if (Number.isFinite(maxDim)&&maxDim > 0.05){this.baseScale=Math.max(0.005,Math.min(50,this.targetSize / maxDim));this.baseOffsetY=Number.isFinite(box.min.y) ? -box.min.y * this.baseScale :0;}
this.holder.add(cloned);this.holder.visible=true;if (gltf.animations.length > 0){this.mixer=new THREE.AnimationMixer(cloned);for (const st of ALL_DINO_STATES){const matched=matchDinoClip(st,gltf.animations);if (!matched) continue;const action=this.mixer.clipAction(matched.clip);this.actions.set(st,{action,speedMult:matched.speedMult});}
this.applyAnimation(this.desiredAnim,this.desiredSpeed,true);}}
/** Tính bounding box dự phòng trực tiếp từ các mesh con khi Box3.setFromObject trả về kết quả rỗng/lỗi trên mesh nén Meshopt/quantized. */
private computeFallbackBounds(root:THREE.Object3D):THREE.Box3{const fallback=new THREE.Box3();const meshBox=new THREE.Box3();const v=new THREE.Vector3();root.traverse((obj)=>{if (!(obj instanceof THREE.Mesh)||!obj.geometry) return;const geom=obj.geometry;if (!geom.boundingBox){geom.computeBoundingBox();}
if (geom.boundingBox&&!geom.boundingBox.isEmpty()){meshBox.copy(geom.boundingBox).applyMatrix4(obj.matrixWorld);fallback.union(meshBox);return;}
const pos=geom.getAttribute("position");if (!pos) return;for (let i=0;i < pos.count;i++){v.set(pos.getX(i),pos.getY(i),pos.getZ(i)).applyMatrix4(obj.matrixWorld);fallback.expandByPoint(v);}});return fallback;}
public setQuality(quality:GraphicsQuality):void{if (this.quality===quality) return;this.quality=quality;this.applyMeshAppearance();}
public setDistanceLod(isFar:boolean):void{if (this.isFarLod===isFar) return;this.isFarLod=isFar;this.applyMeshAppearance();}
private applyMeshAppearance():void{const castShadows=!this.isFarLod;const receiveShadows=!this.isFarLod&&this.quality!=="low";for (const entry of this.boundMeshes){entry.mesh.castShadow=castShadows;entry.mesh.receiveShadow=receiveShadows;if (this.isFarLod){if (!entry.farMat) entry.farMat=this.cache.getFarMaterial(entry.origMat);entry.mesh.material=entry.farMat;} else{entry.mesh.material=entry.origMat;}}}
public setAnimation(state:AnimState,speed=1):void{this.desiredAnim=state;this.desiredSpeed=speed;this.applyAnimation(state,speed,false);}
private applyAnimation(state:AnimState,speed:number,force:boolean):void{if (!this.mixer) return;const entry=this.actions.get(state);if (!entry) return;const nextAction=entry.action;const finalSpeed=speed * entry.speedMult;if (force||this.activeAnim!==state){const prev=this.activeAnim ? this.actions.get(this.activeAnim)?.action??null :null;this.activeAnim=state;const oneShot=isOneShotAnim(state);if (oneShot){nextAction.setLoop(THREE.LoopOnce,1);nextAction.clampWhenFinished=true;} else{nextAction.setLoop(THREE.LoopRepeat,Infinity);nextAction.clampWhenFinished=false;}
if (prev===nextAction&&!oneShot&&!force){nextAction.timeScale=finalSpeed;if (!nextAction.isRunning()) nextAction.play();return;}
if (oneShot||force){nextAction.reset();} else if (prev&&prev!==nextAction){const prevDur=prev.getClip().duration;const nextDur=nextAction.getClip().duration;if (prevDur > 0&&nextDur > 0){nextAction.time=(prev.time / prevDur) * nextDur;}}
nextAction.enabled=true;nextAction.setEffectiveWeight(1);nextAction.timeScale=finalSpeed;nextAction.play();if (prev&&prev!==nextAction){prev.crossFadeTo(nextAction,0.16,true);}} else if (Math.abs(nextAction.timeScale - finalSpeed) > 0.01){nextAction.timeScale=finalSpeed;}}
public updateHealthBar(visible:boolean,hpRatio:number,visualMult:number,camera:THREE.Camera,):void{this.hpGroup.visible=visible;if (!visible) return;const r=Math.max(0,Math.min(1,hpRatio));this.hpGroup.position.set(0,this.nametagHeight * visualMult + 0.85,0);this.hpGroup.quaternion.copy(camera.quaternion);this.hpGroup.rotateY(-this.root.rotation.y);this.hpFillMesh.scale.x=Math.max(0.001,r);this.hpFillMesh.position.x=- (1 - r) * 1.24;this.hpFillMat.color.setHex(r > 0.5 ? 0x22c55e :r > 0.25 ? 0xfacc15 :0xef4444);}
public updateVisual(dt:number,visualMult:number,restBlend:number,crouchBlend:number,userExtraYaw:number,targetPitch=0,targetRoll=0,):void{const tiltLerp=dt > 0 ? Math.min(1,dt * 10) :0.25;this.smoothPitch+=(targetPitch - this.smoothPitch) * tiltLerp;this.smoothRoll+=(targetRoll - this.smoothRoll) * tiltLerp;this.slopePivot.rotation.x=this.smoothPitch + crouchBlend * 0.09 + restBlend * 0.05;this.slopePivot.rotation.z=this.smoothRoll;const scaleYMult=1 - restBlend * 0.24 - crouchBlend * 0.12;const dropY=(restBlend * 0.36 + crouchBlend * 0.16) * visualMult;const s=this.baseScale * visualMult;this.holder.scale.set(s,s * scaleYMult,s);this.holder.position.y=this.baseOffsetY * visualMult * scaleYMult - dropY;this.holder.rotation.y=this.explicitYaw + userExtraYaw;const sh=visualMult * (1 + restBlend * 0.18);this.shadow.scale.set(sh,sh,1);if (dt > 0&&this.mixer&&this.root.visible){this.mixer.update(dt);}}
public dispose(parent:THREE.Object3D):void{this.disposed=true;if (this.retryTimer!==null){clearTimeout(this.retryTimer);this.retryTimer=null;}
this.clearProxyMesh();this.mixer?.stopAllAction();this.mixer=null;this.actions.clear();this.boundMeshes.length=0;this.hpFillMat.dispose();parent.remove(this.root);}}
```
### `client_v2/web/src/engine/entities/dinoVatBaker.ts` | 7866B | 2026-12-03 23:20:03
```typescript
import * as THREE from "three";import type{GLTF} from "three/examples/jsm/loaders/GLTFLoader.js";import{clone as cloneSkinned} from "three/examples/jsm/utils/SkeletonUtils.js";import{attribute,cos,float,floor,fract,mix,mod,normalLocal,sin,texture,transformNormalToView,uniform,varying,vec2,vec3,} from "three/tsl";import{MeshLambertNodeMaterial} from "three/webgpu";import{getDinoSpec} from "../../config/species";import type{AnimState} from "../../types";import{matchDinoClip} from "./dinoAnimMatcher";export const VAT_CLIPS:readonly AnimState[]=["idle","walk","run"];const FRAMES_PER_CLIP=16;function createFloatUniform(){return uniform(0);}
type FloatUniformNode=ReturnType<typeof createFloatUniform>;export interface BakedVatPart{readonly baseGeom:THREE.BufferGeometry;readonly material:MeshLambertNodeMaterial;readonly vatTexture:THREE.DataTexture;}
export interface BakedSpeciesVat{readonly speciesId:string;readonly explicitYaw:number;readonly parts:BakedVatPart[];readonly uTime:{value:number};}
function createVatMaterial(srcMat:THREE.Material,vatTexture:THREE.DataTexture,texW:number,texH:number,rowsPerFrame:number,uTime:FloatUniformNode,):MeshLambertNodeMaterial{const std=srcMat as THREE.MeshStandardMaterial;const aVertIdx=attribute("aVertIdx","float");const aPose=attribute("aVatPose","vec4"); // (worldX, worldY, worldZ, scale)
const aAnim=attribute("aVatAnim","vec4"); // (yaw, clipIdx, phase01, speed)
const frameF=fract(uTime.mul(aAnim.w).add(aAnim.z)).mul(float(FRAMES_PER_CLIP));const f0=floor(frameF);const f1=mod(f0.add(1.0),float(FRAMES_PER_CLIP));const frac=fract(frameF);const baseFrame=aAnim.y.mul(float(FRAMES_PER_CLIP));const vx=mod(aVertIdx,float(texW));const vy=floor(aVertIdx.div(float(texW)));const row0=baseFrame.add(f0).mul(float(rowsPerFrame)).add(vy);const row1=baseFrame.add(f1).mul(float(rowsPerFrame)).add(vy);const uCoord=vx.add(0.5).div(float(texW));const v0=row0.add(0.5).div(float(texH));const v1=row1.add(0.5).div(float(texH));// Dùng level=0 + NearestFilter để đọc chuẩn Vertex Texture trên cả WebGPU và WebGL2
const p0=texture(vatTexture,vec2(uCoord,v0),float(0)).xyz;const p1=texture(vatTexture,vec2(uCoord,v1),float(0)).xyz;const localPos=mix(p0,p1,frac).mul(aPose.w);const cy=cos(aAnim.x);const sy=sin(aAnim.x);const rotX=localPos.x.mul(cy).add(localPos.z.mul(sy));const rotZ=localPos.z.mul(cy).sub(localPos.x.mul(sy));const wnx=normalLocal.x.mul(cy).add(normalLocal.z.mul(sy));const wnz=normalLocal.z.mul(cy).sub(normalLocal.x.mul(sy));const mat=new MeshLambertNodeMaterial({color:std.color ? std.color.clone() :new THREE.Color(0xffffff),map:std.map??null,alphaTest:std.alphaTest??0,transparent:false,side:std.side??THREE.FrontSide,fog:true,toneMapped:true,});mat.positionNode=aPose.xyz.add(vec3(rotX,localPos.y,rotZ));mat.normalNode=transformNormalToView(varying(vec3(wnx,normalLocal.y,wnz)),).normalize();return mat;}
/** * Nướng hoạt ảnh idle/walk/run của 1 loài khủng long sang Vertex Animation Texture (VAT). * Mọi con cùng loài ở xa (> 68m) dùng chung 1 texture này -> 0% CPU tính xương AnimationMixer. */
export function bakeSpeciesVat(speciesId:string,gltf:GLTF,):BakedSpeciesVat | null{if (gltf.animations.length===0) return null;const spec=getDinoSpec(speciesId);const cloned=cloneSkinned(gltf.scene);cloned.updateMatrixWorld(true);const skinnedMeshes:THREE.SkinnedMesh[]=[];cloned.traverse((obj)=>{if (obj instanceof THREE.SkinnedMesh&&obj.geometry){skinnedMeshes.push(obj);}});if (skinnedMeshes.length===0) return null;const box=new THREE.Box3().setFromObject(cloned);const size=new THREE.Vector3();box.getSize(size);const maxDim=Math.max(size.x,size.y,size.z);const baseScale=Number.isFinite(maxDim)&&maxDim > 0.05 ? Math.max(0.005,Math.min(50,spec.client.targetSize / maxDim)) :1;const baseOffsetY=Number.isFinite(box.min.y) ? -box.min.y * baseScale :0;const mixer=new THREE.AnimationMixer(cloned);const actions=VAT_CLIPS.map((st)=>{const matched=matchDinoClip(st,gltf.animations);return matched ? mixer.clipAction(matched.clip) :null;});const totalFrames=VAT_CLIPS.length * FRAMES_PER_CLIP;const uTime=createFloatUniform();const parts:BakedVatPart[]=[];const tmpVec=new THREE.Vector3();for (const sm of skinnedMeshes){const posAttr=sm.geometry.getAttribute("position");if (!posAttr||posAttr.count===0||posAttr.count > 32768) continue;const vertCount=posAttr.count;const texW=vertCount > 12000 ? 512 :256;const rowsPerFrame=Math.ceil(vertCount / texW);const texH=rowsPerFrame * totalFrames;if (texH > 4096) continue;const data=new Float32Array(texW * texH * 4);for (let cIdx=0;cIdx < VAT_CLIPS.length;cIdx++){mixer.stopAllAction();const act=actions[cIdx];let duration=1;if (act){act.reset();act.setLoop(THREE.LoopRepeat,Infinity);act.play();duration=Math.max(0.05,act.getClip().duration);}
for (let f=0;f < FRAMES_PER_CLIP;f++){const t=(f / FRAMES_PER_CLIP) * duration;mixer.setTime(t);cloned.updateMatrixWorld(true);sm.skeleton.update();const frameRowStart=(cIdx * FRAMES_PER_CLIP + f) * rowsPerFrame;for (let v=0;v < vertCount;v++){tmpVec.fromBufferAttribute(posAttr,v);sm.applyBoneTransform(v,tmpVec);tmpVec.applyMatrix4(sm.matrixWorld);const px=v % texW;const py=frameRowStart + Math.floor(v / texW);const off=(py * texW + px) * 4;data[off]=tmpVec.x * baseScale;data[off + 1]=tmpVec.y * baseScale + baseOffsetY;data[off + 2]=tmpVec.z * baseScale;data[off + 3]=1;}}}
const vatTex=new THREE.DataTexture(data,texW,texH,THREE.RGBAFormat,THREE.FloatType,);vatTex.minFilter=THREE.NearestFilter;vatTex.magFilter=THREE.NearestFilter;vatTex.generateMipmaps=false;vatTex.flipY=false;vatTex.needsUpdate=true;const baseGeom=new THREE.BufferGeometry();baseGeom.setAttribute("position",posAttr);const normAttr=sm.geometry.getAttribute("normal");if (normAttr) baseGeom.setAttribute("normal",normAttr);const uvAttr=sm.geometry.getAttribute("uv");if (uvAttr) baseGeom.setAttribute("uv",uvAttr);if (sm.geometry.index) baseGeom.setIndex(sm.geometry.index);const vertIndices=new Float32Array(vertCount);for (let i=0;i < vertCount;i++) vertIndices[i]=i;baseGeom.setAttribute("aVertIdx",new THREE.BufferAttribute(vertIndices,1));const srcMat=Array.isArray(sm.material) ? sm.material[0] :sm.material;const mat=createVatMaterial(srcMat,vatTex,texW,texH,rowsPerFrame,uTime);parts.push({baseGeom,material:mat,vatTexture:vatTex});}
mixer.stopAllAction();if (parts.length===0) return null;return{speciesId:speciesId.toLowerCase(),explicitYaw:spec.client.rotationOffset,parts,uTime,};}
```
### `client_v2/web/src/engine/entities/dinoVatManager.ts` | 7702B | 2026-12-04 21:12:50
```typescript
import * as THREE from "three";import type{AnimState} from "../../types";import type{DinoAssetCache} from "./dinoMaterials";import{type BakedSpeciesVat,bakeSpeciesVat} from "./dinoVatBaker";const MAX_VAT_PER_SPECIES=64;interface SpeciesVatPool{status:"loading" | "ready" | "unsupported";baked:BakedSpeciesVat | null;meshes:THREE.Mesh[];geoms:THREE.InstancedBufferGeometry[];poseData:Float32Array;animData:Float32Array;poseAttr:THREE.InstancedBufferAttribute | null;animAttr:THREE.InstancedBufferAttribute | null;count:number;}
function animToClipIndex(anim:AnimState):number{if (anim==="walk") return 1;if (anim==="run") return 2;return 0;}
function animToSpeed(anim:AnimState):number{if (anim==="run") return 1.15;if (anim==="walk") return 0.85;return 0.45;}
/** * Quản lý render đàn khủng long ở xa (> 68m) bằng Vertex Animation Textures (VAT): * - Mỗi loài chỉ tốn đúng 1-2 Draw Calls bất kể có 10 hay 64 con. * - Tốn 0% CPU cập nhật xương AnimationMixer. */
export class DinoVatManager{private readonly scene:THREE.Scene;private readonly cache:DinoAssetCache;private readonly pools=new Map<string,SpeciesVatPool>();private readonly bakeQueue:Array<{key:string;pool:SpeciesVatPool;gltf:Awaited<ReturnType<DinoAssetCache["loadSpecies"]> >;}>=[];private bakeScheduled=false;private bakeTimerId:number | null=null;private bakeIdleId:number | null=null;private disposed=false;constructor(scene:THREE.Scene,cache:DinoAssetCache){this.scene=scene;this.cache=cache;}
public isReady(speciesId:string):boolean{const key=speciesId.toLowerCase();const pool=this.pools.get(key);if (!pool){this.requestSpecies(key);return false;}
return pool.status==="ready";}
private requestSpecies(key:string):void{const pool:SpeciesVatPool={status:"loading",baked:null,meshes:[],geoms:[],poseData:new Float32Array(MAX_VAT_PER_SPECIES * 4),animData:new Float32Array(MAX_VAT_PER_SPECIES * 4),poseAttr:null,animAttr:null,count:0,};this.pools.set(key,pool);void this.cache.loadSpecies(key).then((gltf)=>{if (this.disposed) return;this.bakeQueue.push({key,pool,gltf});this.scheduleNextBake();}).catch(()=>{pool.status="unsupported";});}
private scheduleNextBake():void{if (this.disposed||this.bakeScheduled||this.bakeQueue.length===0){return;}
this.bakeScheduled=true;const run=()=>{this.bakeScheduled=false;this.bakeTimerId=null;this.bakeIdleId=null;if (this.disposed) return;const item=this.bakeQueue.shift();if (item){this.finalizeSpeciesBake(item.key,item.pool,item.gltf);}
if (this.bakeQueue.length > 0){this.scheduleNextBake();}};if (typeof window!=="undefined"&&typeof window.requestIdleCallback==="function"){this.bakeIdleId=window.requestIdleCallback(run,{timeout:120});} else{this.bakeTimerId=window.setTimeout(run,0);}}
private finalizeSpeciesBake(key:string,pool:SpeciesVatPool,gltf:Awaited<ReturnType<DinoAssetCache["loadSpecies"]> >,):void{const baked=bakeSpeciesVat(key,gltf);if (!baked||this.disposed){pool.status="unsupported";return;}
const poseAttr=new THREE.InstancedBufferAttribute(pool.poseData,4);poseAttr.setUsage(THREE.DynamicDrawUsage);const animAttr=new THREE.InstancedBufferAttribute(pool.animData,4);animAttr.setUsage(THREE.DynamicDrawUsage);for (const part of baked.parts){const geom=new THREE.InstancedBufferGeometry();geom.index=part.baseGeom.index;geom.setAttribute("position",part.baseGeom.getAttribute("position"));const norm=part.baseGeom.getAttribute("normal");if (norm) geom.setAttribute("normal",norm);const uvAttr=part.baseGeom.getAttribute("uv");if (uvAttr) geom.setAttribute("uv",uvAttr);geom.setAttribute("aVertIdx",part.baseGeom.getAttribute("aVertIdx"));geom.setAttribute("aVatPose",poseAttr);geom.setAttribute("aVatAnim",animAttr);geom.instanceCount=0;const mesh=new THREE.Mesh(geom,part.material);mesh.visible=false;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;mesh.matrixAutoUpdate=false;mesh.updateMatrix();this.scene.add(mesh);pool.geoms.push(geom);pool.meshes.push(mesh);}
pool.baked=baked;pool.poseAttr=poseAttr;pool.animAttr=animAttr;pool.status="ready";}
public beginFrame():void{for (const pool of this.pools.values()){pool.count=0;}}
public pushInstance(speciesId:string,x:number,y:number,z:number,scale:number,rot:number,extraYaw:number,anim:AnimState,phaseOffset:number,):boolean{const pool=this.pools.get(speciesId.toLowerCase());if (!pool||pool.status!=="ready"||!pool.baked) return false;if (pool.count>=MAX_VAT_PER_SPECIES) return false;const idx=pool.count++;const o=idx * 4;pool.poseData[o]=x;pool.poseData[o + 1]=y;pool.poseData[o + 2]=z;pool.poseData[o + 3]=scale;pool.animData[o]=rot + pool.baked.explicitYaw + extraYaw;pool.animData[o + 1]=animToClipIndex(anim);pool.animData[o + 2]=phaseOffset;pool.animData[o + 3]=animToSpeed(anim);return true;}
public commit(timeSec:number):void{for (const pool of this.pools.values()){if (pool.status!=="ready"||!pool.baked) continue;const count=pool.count;pool.baked.uTime.value=timeSec;for (let i=0;i < pool.meshes.length;i++){pool.meshes[i].visible=count > 0;pool.geoms[i].instanceCount=count;}
if (count > 0&&pool.poseAttr&&pool.animAttr){pool.poseAttr.clearUpdateRanges();pool.poseAttr.addUpdateRange(0,count * 4);pool.poseAttr.needsUpdate=true;pool.animAttr.clearUpdateRanges();pool.animAttr.addUpdateRange(0,count * 4);pool.animAttr.needsUpdate=true;}}}
public dispose():void{this.disposed=true;this.bakeQueue.length=0;this.bakeScheduled=false;if (this.bakeIdleId!==null&&typeof window!=="undefined"&&typeof window.cancelIdleCallback==="function"){window.cancelIdleCallback(this.bakeIdleId);this.bakeIdleId=null;}
if (this.bakeTimerId!==null){window.clearTimeout(this.bakeTimerId);this.bakeTimerId=null;}
for (const pool of this.pools.values()){for (const m of pool.meshes) this.scene.remove(m);for (const g of pool.geoms) g.dispose();if (pool.baked){for (const p of pool.baked.parts){p.baseGeom.dispose();p.material.dispose();p.vatTexture.dispose();}}}
this.pools.clear();}}
```
### `client_v2/web/src/engine/entities/itemBatcher.ts` | 5679B | 2026-12-03 22:14:39
```typescript
import * as THREE from "three";import{bindShadowMaterial} from "../world/shadowCascades";export const MAX_BATCH_BUSHES=64;export const MAX_BATCH_BERRIES=64 * 4;export const MAX_BATCH_MEATS=64 * 2;export const MAX_BATCH_BONES=64;const TOTAL_INSTANCES=MAX_BATCH_BUSHES + MAX_BATCH_BERRIES + MAX_BATCH_MEATS + MAX_BATCH_BONES;const COLOR_BUSH=new THREE.Color(0x2f6b36);const COLOR_BERRY=new THREE.Color(0xf43f5e);const COLOR_MEAT=new THREE.Color(0xad1a1c);const COLOR_BONE=new THREE.Color(0xebe3cf);/** Chuẩn hóa hình học (chỉ giữ position + normal + index) để gộp chung an toàn vào BatchedMesh. */
function prepareBatchedGeometry(src:THREE.BufferGeometry):THREE.BufferGeometry{const geom=src.clone();geom.deleteAttribute("uv");if (!geom.getAttribute("normal")){geom.computeVertexNormals();}
if (!geom.index){const count=geom.getAttribute("position").count;const idx=new Uint16Array(count);for (let i=0;i < count;i++) idx[i]=i;geom.setIndex(new THREE.BufferAttribute(idx,1));}
src.dispose();return geom;}
/** * Gom 4 loại hình học vật phẩm khác nhau (Bụi fallback, Quả mọng, Miếng thịt, Xương) * vào 1 THREE.BatchedMesh duy nhất -> giảm từ 4 Draw Calls xuống 1 Draw Call. */
export class WorldItemBatcher{private readonly scene:THREE.Scene;private readonly material:THREE.MeshLambertMaterial;private readonly batched:THREE.BatchedMesh;private readonly sourceGeoms:THREE.BufferGeometry[]=[];private readonly bushSlots:number[]=[];private readonly berrySlots:number[]=[];private readonly meatSlots:number[]=[];private readonly boneSlots:number[]=[];private activeBush=0;private activeBerry=0;private activeMeat=0;private activeBone=0;constructor(scene:THREE.Scene){this.scene=scene;this.material=new THREE.MeshLambertMaterial({color:0xffffff});bindShadowMaterial(this.material);const rawBush=new THREE.DodecahedronGeometry(0.95,0);rawBush.translate(0,0.45,0);const bushGeom=prepareBatchedGeometry(rawBush);const berryGeom=prepareBatchedGeometry(new THREE.SphereGeometry(0.18,7,6));const meatGeom=prepareBatchedGeometry(new THREE.SphereGeometry(0.78,10,8));const boneGeom=prepareBatchedGeometry(new THREE.CylinderGeometry(0.14,0.14,1.85,8),);this.sourceGeoms.push(bushGeom,berryGeom,meatGeom,boneGeom);this.batched=new THREE.BatchedMesh(TOTAL_INSTANCES,1024,2048,this.material,);this.batched.frustumCulled=false;this.batched.perObjectFrustumCulled=false;this.batched.sortObjects=false;const bushGeoId=this.batched.addGeometry(bushGeom);const berryGeoId=this.batched.addGeometry(berryGeom);const meatGeoId=this.batched.addGeometry(meatGeom);const boneGeoId=this.batched.addGeometry(boneGeom);this.allocatePool(bushGeoId,MAX_BATCH_BUSHES,COLOR_BUSH,this.bushSlots);this.allocatePool(berryGeoId,MAX_BATCH_BERRIES,COLOR_BERRY,this.berrySlots);this.allocatePool(meatGeoId,MAX_BATCH_MEATS,COLOR_MEAT,this.meatSlots);this.allocatePool(boneGeoId,MAX_BATCH_BONES,COLOR_BONE,this.boneSlots);this.scene.add(this.batched);}
private allocatePool(geoId:number,count:number,color:THREE.Color,outSlots:number[],):void{for (let i=0;i < count;i++){const id=this.batched.addInstance(geoId);this.batched.setColorAt(id,color);this.batched.setVisibleAt(id,false);outSlots.push(id);}}
public setBush(index:number,matrix:THREE.Matrix4):void{if (index < this.bushSlots.length){this.batched.setMatrixAt(this.bushSlots[index],matrix);}}
public setBerry(index:number,matrix:THREE.Matrix4):void{if (index < this.berrySlots.length){this.batched.setMatrixAt(this.berrySlots[index],matrix);}}
public setMeat(index:number,matrix:THREE.Matrix4):void{if (index < this.meatSlots.length){this.batched.setMatrixAt(this.meatSlots[index],matrix);}}
public setBone(index:number,matrix:THREE.Matrix4):void{if (index < this.boneSlots.length){this.batched.setMatrixAt(this.boneSlots[index],matrix);}}
public commitCounts(bushCount:number,berryCount:number,meatCount:number,boneCount:number,):void{this.activeBush=this.syncPoolVisibility(this.bushSlots,this.activeBush,bushCount);this.activeBerry=this.syncPoolVisibility(this.berrySlots,this.activeBerry,berryCount);this.activeMeat=this.syncPoolVisibility(this.meatSlots,this.activeMeat,meatCount);this.activeBone=this.syncPoolVisibility(this.boneSlots,this.activeBone,boneCount);}
private syncPoolVisibility(slots:number[],prevCount:number,nextCount:number,):number{const clamped=Math.min(nextCount,slots.length);for (let i=prevCount;i < clamped;i++){this.batched.setVisibleAt(slots[i],true);}
for (let i=clamped;i < prevCount;i++){this.batched.setVisibleAt(slots[i],false);}
return clamped;}
public dispose():void{this.scene.remove(this.batched);this.batched.dispose();for (const g of this.sourceGeoms) g.dispose();this.sourceGeoms.length=0;this.material.dispose();}}
```
### `client_v2/web/src/engine/entities/worldItems.ts` | 12620B | 2026-12-05 08:22:01
```typescript
import * as THREE from "three";import type{GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";import envManifest from "../../../../shared/env_manifest.json";import{bloodTrailsMutable,foodsMutable,localEngineMutable,} from "../../store/mutableCache";import type{MapWaypoint} from "../../types";import{floatingOrigin} from "../floatingOrigin";import type{IWorldMathEngine} from "../wasmBridge";import{cloneAsFloat32Geometry,disposeUnusedStandardMaps,simplifyGeometryCached,} from "../world/meshSimplify";import{bindShadowMaterial} from "../world/shadowCascades";import{MAX_BATCH_BUSHES,MAX_BATCH_BONES,WorldItemBatcher,} from "./itemBatcher";const MAX_BLOOD=64;const BERRY_OFFSETS=[new THREE.Vector3(0.32,0.72,0.18),new THREE.Vector3(-0.28,0.68,0.25),new THREE.Vector3(0.08,0.85,-0.24),new THREE.Vector3(-0.18,0.62,-0.32),];function commitInstancedMatrices(inst:THREE.InstancedMesh,count:number):void{inst.count=count;if (count > 0){inst.instanceMatrix.clearUpdateRanges();inst.instanceMatrix.addUpdateRange(0,count * 16);inst.instanceMatrix.needsUpdate=true;}}
export class WorldItemsManager{private readonly scene:THREE.Scene;private readonly math:IWorldMathEngine;private readonly batcher:WorldItemBatcher;private readonly bushInsts:THREE.InstancedMesh[]=[];private readonly bloodInst:THREE.InstancedMesh;private readonly foodGroundY=new Map<string,number>();private readonly bloodGroundY=new Map<string,number>();private readonly dummy=new THREE.Object3D();private wpLastX=Number.NaN;private wpLastZ=Number.NaN;private wpGroundY=0;private readonly wpRoot=new THREE.Group();private readonly wpRing:THREE.Mesh;private readonly wpPillarGeom=new THREE.CylinderGeometry(0.65,0.65,84,12);private readonly wpPillarMat=new THREE.MeshBasicMaterial({color:0xfacc15,transparent:true,opacity:0.34,depthWrite:false,});private readonly wpRingGeom=new THREE.RingGeometry(2.1,2.9,28);private readonly wpRingMat=new THREE.MeshBasicMaterial({color:0xfde047,transparent:true,opacity:0.88,side:THREE.DoubleSide,depthWrite:false,});private disposed=false;private lastFoodsVer=-1;private lastBloodVer=-1;private lastCullX=99999;private lastCullZ=99999;private lastHasFern=false;constructor(scene:THREE.Scene,math:IWorldMathEngine,loader:GLTFLoader,){this.scene=scene;this.math=math;this.batcher=new WorldItemBatcher(scene);const bloodGeom=new THREE.CircleGeometry(0.72,12);bloodGeom.rotateX(-Math.PI / 2);const bloodMat=new THREE.MeshBasicMaterial({color:0x991414,transparent:true,opacity:0.8,depthWrite:false,});this.bloodInst=new THREE.InstancedMesh(bloodGeom,bloodMat,MAX_BLOOD);this.bloodInst.count=0;this.bloodInst.frustumCulled=false;this.bloodInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(this.bloodInst);const pillar=new THREE.Mesh(this.wpPillarGeom,this.wpPillarMat);pillar.position.y=42;this.wpRing=new THREE.Mesh(this.wpRingGeom,this.wpRingMat);this.wpRing.rotation.x=-Math.PI / 2;this.wpRing.position.y=0.45;this.wpRoot.add(pillar,this.wpRing);this.wpRoot.visible=false;this.scene.add(this.wpRoot);void this.loadFernModel(loader);}
private async loadFernModel(loader:GLTFLoader):Promise<void>{try{const gltf=await loader.loadAsync(`/${envManifest.fern}`);if (this.disposed) return;gltf.scene.updateMatrixWorld(true);const meshes:THREE.Mesh[]=[];gltf.scene.traverse((obj)=>{if (obj instanceof THREE.Mesh&&obj.geometry){meshes.push(obj);}});for (let i=0;i < meshes.length;i++){const obj=meshes[i];const srcMat=Array.isArray(obj.material) ? obj.material[0] :obj.material;const std=srcMat as THREE.MeshStandardMaterial;const baseGeom=cloneAsFloat32Geometry(obj.geometry);baseGeom.applyMatrix4(obj.matrixWorld);baseGeom.computeBoundingBox();if (baseGeom.boundingBox){const b=baseGeom.boundingBox;baseGeom.translate(- (b.min.x + b.max.x) * 0.5,-b.min.y,- (b.min.z + b.max.z) * 0.5,);}
baseGeom.deleteAttribute("tangent");baseGeom.scale(2.1,2.1,2.1);baseGeom.translate(0,-0.08,0);const optGeom=await simplifyGeometryCached(this.math,baseGeom,`${envManifest.fern}:food:${i}:1500:v6`,1500,true,);if (optGeom!==baseGeom) baseGeom.dispose();if (this.disposed){optGeom.dispose();disposeUnusedStandardMaps(obj.material);obj.geometry.dispose();return;}
const map=std.map??null;if (map) map.anisotropy=1;const mat=new THREE.MeshLambertMaterial({color:std.color ? std.color.clone() :new THREE.Color(0xffffff),map,side:THREE.DoubleSide,});if (map){mat.alphaTest=0.42;mat.transparent=false;}
bindShadowMaterial(mat);const inst=new THREE.InstancedMesh(optGeom,mat,MAX_BATCH_BUSHES);inst.count=0;inst.frustumCulled=false;inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.scene.add(inst);this.bushInsts.push(inst);disposeUnusedStandardMaps(obj.material);obj.geometry.dispose();}} catch{// Dùng bụi fallback trong BatchedMesh nếu thiếu model fern
}}
public invalidateOrigin():void{this.lastFoodsVer=-1;this.lastBloodVer=-1;this.wpLastX=Number.NaN;this.wpLastZ=Number.NaN;}
public update(dt:number,playerPos:THREE.Vector3,effectiveFogEnd:number,waypoint:MapWaypoint | null,):void{const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;const cullSq=Math.pow(Math.min(190,effectiveFogEnd + 18),2);const hasFern=this.bushInsts.length > 0;const dummy=this.dummy;const dxCull=playerPos.x - this.lastCullX;const dzCull=playerPos.z - this.lastCullZ;const movedFar=dxCull * dxCull + dzCull * dzCull > 144;const foodsDirty=localEngineMutable.foodsVersion!==this.lastFoodsVer||movedFar||hasFern!==this.lastHasFern;const bloodDirty=localEngineMutable.bloodVersion!==this.lastBloodVer||movedFar;if (foodsDirty){this.lastFoodsVer=localEngineMutable.foodsVersion;this.lastHasFern=hasFern;for (const id of this.foodGroundY.keys()){const f=foodsMutable[id];if (!f||f.amount<=0) this.foodGroundY.delete(id);}
let bushCount=0;let berryCount=0;let meatCount=0;let boneCount=0;for (const id in foodsMutable){const f=foodsMutable[id];if (!f||f.amount<=0) continue;const dx=f.x - playerPos.x;const dz=f.z - playerPos.z;if (dx * dx + dz * dz > cullSq) continue;let y=this.foodGroundY.get(id);if (y===undefined){y=this.math.get_mesh_terrain_height(f.x,f.z);this.foodGroundY.set(id,y);}
const ratio=Math.max(0.25,f.amount / Math.max(1,f.maxAmount));const rx=f.x - ox;const rz=f.z - oz;if (f.type==="plant"){if (bushCount>=MAX_BATCH_BUSHES) continue;dummy.position.set(rx,y,rz);dummy.rotation.set(0,0,0);dummy.scale.setScalar(ratio);dummy.updateMatrix();if (hasFern){for (const inst of this.bushInsts){inst.setMatrixAt(bushCount,dummy.matrix);}} else{this.batcher.setBush(bushCount,dummy.matrix);}
bushCount++;for (let b=0;b < BERRY_OFFSETS.length;b++){const off=BERRY_OFFSETS[b];dummy.position.set(rx + off.x * ratio,y + off.y * ratio,rz + off.z * ratio,);dummy.rotation.set(0,0,0);dummy.scale.setScalar(ratio);dummy.updateMatrix();this.batcher.setBerry(berryCount++,dummy.matrix);}} else{if (boneCount>=MAX_BATCH_BONES) continue;dummy.position.set(rx,y + 0.35 * ratio,rz);dummy.rotation.set(0,0,0);dummy.scale.set(1.25 * ratio,0.65 * ratio,0.95 * ratio);dummy.updateMatrix();this.batcher.setMeat(meatCount++,dummy.matrix);dummy.position.set(rx + 0.55 * ratio,y + 0.24 * ratio,rz + 0.28 * ratio,);dummy.scale.set(0.75 * ratio,0.5 * ratio,0.65 * ratio);dummy.updateMatrix();this.batcher.setMeat(meatCount++,dummy.matrix);dummy.position.set(rx - 0.15 * ratio,y + 0.42 * ratio,rz);dummy.rotation.set(0.3,0.4,Math.PI / 2);dummy.scale.setScalar(ratio);dummy.updateMatrix();this.batcher.setBone(boneCount++,dummy.matrix);}}
if (hasFern){for (const inst of this.bushInsts){commitInstancedMatrices(inst,bushCount);}
this.batcher.commitCounts(0,berryCount,meatCount,boneCount);} else{this.batcher.commitCounts(bushCount,berryCount,meatCount,boneCount);}}
if (bloodDirty){this.lastBloodVer=localEngineMutable.bloodVersion;let bloodCount=0;if (this.bloodGroundY.size > MAX_BLOOD * 2) this.bloodGroundY.clear();for (let i=0;i < bloodTrailsMutable.length&&bloodCount < MAX_BLOOD;i++){const bt=bloodTrailsMutable[i];const dx=bt.x - playerPos.x;const dz=bt.z - playerPos.z;if (dx * dx + dz * dz > cullSq) continue;let y=this.bloodGroundY.get(bt.id);if (y===undefined){y=this.math.get_mesh_terrain_height(bt.x,bt.z) + 0.08;this.bloodGroundY.set(bt.id,y);}
dummy.position.set(bt.x - ox,y,bt.z - oz);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);dummy.updateMatrix();this.bloodInst.setMatrixAt(bloodCount++,dummy.matrix);}
commitInstancedMatrices(this.bloodInst,bloodCount);}
if (movedFar){this.lastCullX=playerPos.x;this.lastCullZ=playerPos.z;}
if (waypoint){if (waypoint.x!==this.wpLastX||waypoint.z!==this.wpLastZ){this.wpLastX=waypoint.x;this.wpLastZ=waypoint.z;this.wpGroundY=this.math.get_mesh_terrain_height(waypoint.x,waypoint.z);this.wpRoot.position.set(waypoint.x - ox,this.wpGroundY,waypoint.z - oz);}
this.wpRoot.visible=true;this.wpRing.rotation.z+=dt * 1.8;} else{this.wpRoot.visible=false;}}
public dispose():void{this.disposed=true;this.batcher.dispose();const disposedMaps=new Set<THREE.Texture>();for (const m of this.bushInsts){this.scene.remove(m);m.geometry.dispose();const mat=m.material as THREE.Material;if (mat instanceof THREE.MeshLambertMaterial&&mat.map&&!disposedMaps.has(mat.map)){disposedMaps.add(mat.map);mat.map.dispose();}
mat.dispose();}
this.bushInsts.length=0;this.scene.remove(this.bloodInst,this.wpRoot);this.bloodInst.geometry.dispose();(this.bloodInst.material as THREE.Material).dispose();this.wpPillarGeom.dispose();this.wpPillarMat.dispose();this.wpRingGeom.dispose();this.wpRingMat.dispose();}}
```
### `client_v2/web/src/engine/vfx/combatFx.ts` | 8579B | 2026-12-04 14:15:03
```typescript
import * as THREE from "three";import{localEngineMutable} from "../../store/mutableCache";import type{CombatEvent} from "../../types";import{floatingOrigin} from "../floatingOrigin";interface FxParticle{x:number;y:number;z:number;vx:number;vy:number;vz:number;gravity:number;life:number;maxLife:number;baseScale:number;color:THREE.Color;}
interface FxRing{x:number;y:number;z:number;life:number;maxLife:number;startScale:number;endScale:number;color:THREE.Color;}
const MAX_SPARKS=64;const MAX_RINGS=16;const COLOR_BLOOD=new THREE.Color(0xe01f24);const COLOR_HEAL=new THREE.Color(0x3deb85);const COLOR_ROAR=new THREE.Color(0xfac73d);const COLOR_SPECIAL=new THREE.Color(0xfa612e);export class CombatFxManager{private readonly scene:THREE.Scene;private readonly sparkGeom=new THREE.SphereGeometry(0.22,8,6);private readonly sparkMat=new THREE.MeshBasicMaterial({color:0xffffff});private readonly ringGeom=new THREE.RingGeometry(0.78,1.0,28);private readonly ringMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.62,side:THREE.DoubleSide,depthWrite:false,});private readonly sparkInst:THREE.InstancedMesh;private readonly ringInst:THREE.InstancedMesh;private readonly dummy=new THREE.Object3D();private readonly particles:FxParticle[]=[];private readonly rings:FxRing[]=[];constructor(scene:THREE.Scene){this.scene=scene;// Xoay sẵn vòng nằm trên mặt phẳng XZ để mỗi frame chỉ cần scale (s, 1, s)
this.ringGeom.rotateX(-Math.PI / 2);this.sparkInst=new THREE.InstancedMesh(this.sparkGeom,this.sparkMat,MAX_SPARKS,);this.sparkInst.count=0;this.sparkInst.visible=false;this.sparkInst.frustumCulled=false;this.sparkInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);// Cấp phát sẵn buffer instanceColor tránh biên dịch lại shader ở cú cắn đầu tiên
this.sparkInst.setColorAt(0,COLOR_BLOOD);this.ringInst=new THREE.InstancedMesh(this.ringGeom,this.ringMat,MAX_RINGS,);this.ringInst.count=0;this.ringInst.visible=false;this.ringInst.frustumCulled=false;this.ringInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.ringInst.setColorAt(0,COLOR_ROAR);this.scene.add(this.sparkInst,this.ringInst);}
private spawnEvent(ev:CombatEvent):void{const ox=ev.x - floatingOrigin.originX;const oy=ev.y;const oz=ev.z - floatingOrigin.originZ;if (ev.attackType==="roar"){this.spawnRing(ox,Math.max(0.2,oy - 2.0),oz,1.8,18.0,0.75,COLOR_ROAR,);return;}
if (ev.attackType==="heal"){for (let i=0;i < 3;i++){const ang=i * 2.1;this.spawnParticle(ox,oy,oz,Math.cos(ang) * 0.8,3.2 + i * 0.4,Math.sin(ang) * 0.8,-1.5,0.55,0.75,COLOR_HEAL,);}
return;}
const isSpecial=ev.attackType==="special"||ev.attackType==="bonebreak";const count=isSpecial ? 7 :4;for (let i=0;i < count;i++){const ang=(i / count) * Math.PI * 2 + ev.x * 0.37;const spd=isSpecial ? 5.4 :3.6;this.spawnParticle(ox,oy,oz,Math.cos(ang) * spd,3.6 + (i % 3) * 1.1,Math.sin(ang) * spd,14.0,0.45,isSpecial ? 1.1 :0.85,COLOR_BLOOD,);}
if (isSpecial){this.spawnRing(ox,Math.max(0.2,oy - 2.4),oz,1.5,10.5,0.45,COLOR_SPECIAL,);}}
public shiftOrigin(dx:number,dz:number):void{for (let i=0;i < this.particles.length;i++){this.particles[i].x-=dx;this.particles[i].z-=dz;}
for (let i=0;i < this.rings.length;i++){this.rings[i].x-=dx;this.rings[i].z-=dz;}}
private spawnParticle(x:number,y:number,z:number,vx:number,vy:number,vz:number,gravity:number,life:number,baseScale:number,color:THREE.Color,):void{if (this.particles.length>=MAX_SPARKS) return;this.particles.push({x,y,z,vx,vy,vz,gravity,life,maxLife:life,baseScale,color,});}
private spawnRing(x:number,y:number,z:number,startScale:number,endScale:number,life:number,color:THREE.Color,):void{if (this.rings.length>=MAX_RINGS) return;this.rings.push({x,y,z,life,maxLife:life,startScale,endScale,color,});}
public update(dt:number):void{const queue=localEngineMutable.pendingVfxEvents;if (queue.length > 0){for (let i=0;i < queue.length;i++){this.spawnEvent(queue[i]);}
queue.length=0;}
const dummy=this.dummy;// 1. Cập nhật InstancedMesh hạt máu / hồi máu
let sparkCount=0;for (let i=this.particles.length - 1;i>=0;i--){const p=this.particles[i];p.life-=dt;if (p.life<=0){this.particles.splice(i,1);continue;}
p.vy-=p.gravity * dt;p.x+=p.vx * dt;p.y+=p.vy * dt;p.z+=p.vz * dt;}
sparkCount=this.particles.length;if (sparkCount > 0){for (let i=0;i < sparkCount;i++){const p=this.particles[i];const t=Math.max(0,Math.min(1,p.life / p.maxLife));const s=p.baseScale * (0.35 + 0.65 * t);dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,0,0);dummy.scale.setScalar(s);dummy.updateMatrix();this.sparkInst.setMatrixAt(i,dummy.matrix);this.sparkInst.setColorAt(i,p.color);}
this.sparkInst.count=sparkCount;this.sparkInst.visible=true;this.sparkInst.instanceMatrix.clearUpdateRanges();this.sparkInst.instanceMatrix.addUpdateRange(0,sparkCount * 16);this.sparkInst.instanceMatrix.needsUpdate=true;if (this.sparkInst.instanceColor){this.sparkInst.instanceColor.needsUpdate=true;}} else if (this.sparkInst.visible){this.sparkInst.count=0;this.sparkInst.visible=false;}
// 2. Cập nhật InstancedMesh vòng sóng gầm / chiêu đặc biệt
for (let i=this.rings.length - 1;i>=0;i--){const r=this.rings[i];r.life-=dt;if (r.life<=0){this.rings.splice(i,1);}}
const ringCount=this.rings.length;if (ringCount > 0){for (let i=0;i < ringCount;i++){const r=this.rings[i];const progress=1 - Math.max(0,Math.min(1,r.life / r.maxLife));const s=r.startScale + (r.endScale - r.startScale) * progress;dummy.position.set(r.x,r.y,r.z);dummy.rotation.set(0,0,0);dummy.scale.set(s,1,s);dummy.updateMatrix();this.ringInst.setMatrixAt(i,dummy.matrix);this.ringInst.setColorAt(i,r.color);}
this.ringInst.count=ringCount;this.ringInst.visible=true;this.ringInst.instanceMatrix.clearUpdateRanges();this.ringInst.instanceMatrix.addUpdateRange(0,ringCount * 16);this.ringInst.instanceMatrix.needsUpdate=true;if (this.ringInst.instanceColor){this.ringInst.instanceColor.needsUpdate=true;}} else if (this.ringInst.visible){this.ringInst.count=0;this.ringInst.visible=false;}}
public dispose():void{this.scene.remove(this.sparkInst,this.ringInst);this.particles.length=0;this.rings.length=0;this.sparkGeom.dispose();this.sparkMat.dispose();this.ringGeom.dispose();this.ringMat.dispose();}}
```
### `client_v2/web/src/engine/vfx/scentFx.ts` | 10562B | 2026-12-04 23:09:25
```typescript
import * as THREE from "three";import{WORLD_CONFIG} from "../../config/world";import{bloodTrailsMutable,foodsMutable,localEngineMutable,} from "../../store/mutableCache";import type{IWorldMathEngine} from "../wasmBridge";import{floatingOrigin} from "../floatingOrigin";const SCENT_DURATION=6.5;const MAX_BEACONS=64;const MAX_WATER_BEACONS=3;const WATER_SCAN_RADII=[18,36,60,90,125,165];const WATER_SCAN_ANGLES=16;const WATER_MIN_SEP_SQ=35 * 35;function createBeaconInstanced(geom:THREE.BufferGeometry,mat:THREE.Material,capacity=MAX_BEACONS,):THREE.InstancedMesh{const inst=new THREE.InstancedMesh(geom,mat,capacity);inst.count=0;inst.frustumCulled=false;inst.visible=false;inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);return inst;}
function commitRange(inst:THREE.InstancedMesh,count:number):void{inst.count=count;inst.visible=count > 0;if (count > 0){inst.instanceMatrix.clearUpdateRanges();inst.instanceMatrix.addUpdateRange(0,count * 16);inst.instanceMatrix.needsUpdate=true;}}
export class ScentFxManager{private readonly scene:THREE.Scene;private readonly math:IWorldMathEngine;private readonly pulseRing:THREE.Mesh;private readonly waterGroup=new THREE.Group();private readonly oasisMesh:THREE.Mesh;private readonly highlandMesh:THREE.Mesh;private readonly ringGeom=new THREE.RingGeometry(0.92,1.0,48);private readonly ringMat=new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:0.52,side:THREE.DoubleSide,depthWrite:false,});private readonly waterGeom=new THREE.CylinderGeometry(1.2,1.2,48,12);private readonly waterMat=new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:0.42,depthWrite:false,});private readonly foodGeom=new THREE.CylinderGeometry(0.55,0.55,32,10);private readonly meatMat=new THREE.MeshBasicMaterial({color:0xf04545,transparent:true,opacity:0.46,depthWrite:false,});private readonly plantMat=new THREE.MeshBasicMaterial({color:0x4ade80,transparent:true,opacity:0.44,depthWrite:false,});private readonly bloodGeom=new THREE.CylinderGeometry(0.25,0.25,6.8,8);private readonly bloodMat=new THREE.MeshBasicMaterial({color:0xf02e2e,transparent:true,opacity:0.52,depthWrite:false,});private readonly meatInst:THREE.InstancedMesh;private readonly plantInst:THREE.InstancedMesh;private readonly bloodInst:THREE.InstancedMesh;private readonly infiniteWaterInst:THREE.InstancedMesh;private readonly infiniteWaterPoints:Array<{x:number;z:number}>=[];private readonly foodGroundY=new Map<string,number>();private readonly bloodGroundY=new Map<string,number>();private readonly mat4=new THREE.Matrix4();private wasActive=false;private lastFoodsVer=-1;private lastBloodVer=-1;private lastWaterScanX=99999;private lastWaterScanZ=99999;private waterOriginDirty=true;constructor(scene:THREE.Scene,math:IWorldMathEngine){this.scene=scene;this.math=math;this.pulseRing=new THREE.Mesh(this.ringGeom,this.ringMat);this.pulseRing.rotation.x=-Math.PI / 2;this.pulseRing.visible=false;this.scene.add(this.pulseRing);this.oasisMesh=new THREE.Mesh(this.waterGeom,this.waterMat);this.highlandMesh=new THREE.Mesh(this.waterGeom,this.waterMat);this.waterGroup.add(this.oasisMesh,this.highlandMesh);this.waterGroup.visible=false;this.scene.add(this.waterGroup);this.syncWaterGroupPositions();this.meatInst=createBeaconInstanced(this.foodGeom,this.meatMat);this.plantInst=createBeaconInstanced(this.foodGeom,this.plantMat);this.bloodInst=createBeaconInstanced(this.bloodGeom,this.bloodMat);this.infiniteWaterInst=createBeaconInstanced(this.waterGeom,this.waterMat,MAX_WATER_BEACONS,);this.scene.add(this.meatInst,this.plantInst,this.bloodInst,this.infiniteWaterInst,);}
private syncWaterGroupPositions():void{this.oasisMesh.position.set(WORLD_CONFIG.oasisX - floatingOrigin.originX,24,WORLD_CONFIG.oasisZ - floatingOrigin.originZ,);this.highlandMesh.position.set(WORLD_CONFIG.highlandLakeX - floatingOrigin.originX,24,WORLD_CONFIG.highlandLakeZ - floatingOrigin.originZ,);}
public invalidateOrigin():void{this.lastFoodsVer=-1;this.lastBloodVer=-1;this.waterOriginDirty=true;this.syncWaterGroupPositions();}
private scanInfiniteWater(px:number,pz:number):void{this.infiniteWaterPoints.length=0;this.lastWaterScanX=px;this.lastWaterScanZ=pz;for (let rIdx=0;rIdx < WATER_SCAN_RADII.length;rIdx++){const r=WATER_SCAN_RADII[rIdx];const angleOffset=(rIdx % 2) * (Math.PI / WATER_SCAN_ANGLES);for (let a=0;a < WATER_SCAN_ANGLES;a++){const ang=(a / WATER_SCAN_ANGLES) * Math.PI * 2 + angleOffset;const wx=px + Math.cos(ang) * r;const wz=pz + Math.sin(ang) * r;if (!this.math.is_under_water(wx,wz)) continue;let tooClose=false;for (const existing of this.infiniteWaterPoints){const dx=wx - existing.x;const dz=wz - existing.z;if (dx * dx + dz * dz < WATER_MIN_SEP_SQ){tooClose=true;break;}}
if (tooClose) continue;this.infiniteWaterPoints.push({x:wx,z:wz});if (this.infiniteWaterPoints.length>=MAX_WATER_BEACONS) return;}}}
public update(_dt:number,playerPos:THREE.Vector3,scentRemaining:number,):void{const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;const active=scentRemaining > 0;this.pulseRing.visible=active;this.waterGroup.visible=active&&!WORLD_CONFIG.infiniteWorld;if (!active){if (this.wasActive){this.meatInst.visible=false;this.plantInst.visible=false;this.bloodInst.visible=false;this.infiniteWaterInst.visible=false;this.wasActive=false;}
return;}
const progress=Math.max(0,Math.min(1,1 - scentRemaining / SCENT_DURATION),);const radius=3 + ((progress * 2.5) % 1) * 75;this.pulseRing.position.set(playerPos.x - ox,playerPos.y + 0.35,playerPos.z - oz);this.pulseRing.scale.set(radius,radius,1);const justActivated=!this.wasActive;this.wasActive=true;if (WORLD_CONFIG.infiniteWorld){const movedFar=Math.hypot(playerPos.x - this.lastWaterScanX,playerPos.z - this.lastWaterScanZ,) > 24;if (justActivated||movedFar){this.scanInfiniteWater(playerPos.x,playerPos.z);this.waterOriginDirty=true;}
if (this.waterOriginDirty){this.waterOriginDirty=false;for (let i=0;i < this.infiniteWaterPoints.length;i++){const p=this.infiniteWaterPoints[i];this.mat4.makeTranslation(p.x - ox,24,p.z - oz);this.infiniteWaterInst.setMatrixAt(i,this.mat4);}
commitRange(this.infiniteWaterInst,this.infiniteWaterPoints.length);} else if (justActivated){this.infiniteWaterInst.visible=this.infiniteWaterInst.count > 0;}}
if (localEngineMutable.foodsVersion!==this.lastFoodsVer){this.lastFoodsVer=localEngineMutable.foodsVersion;for (const id of this.foodGroundY.keys()){const f=foodsMutable[id];if (!f||f.amount<=0) this.foodGroundY.delete(id);}
let meatCount=0;let plantCount=0;for (const id in foodsMutable){const f=foodsMutable[id];if (!f||f.amount<=0) continue;let y=this.foodGroundY.get(id);if (y===undefined){y=this.math.get_mesh_terrain_height(f.x,f.z);this.foodGroundY.set(id,y);}
this.mat4.makeTranslation(f.x - ox,y + 16,f.z - oz);if (f.type==="meat"){if (meatCount < MAX_BEACONS){this.meatInst.setMatrixAt(meatCount++,this.mat4);}} else if (plantCount < MAX_BEACONS){this.plantInst.setMatrixAt(plantCount++,this.mat4);}}
commitRange(this.meatInst,meatCount);commitRange(this.plantInst,plantCount);} else if (justActivated){this.meatInst.visible=this.meatInst.count > 0;this.plantInst.visible=this.plantInst.count > 0;}
if (localEngineMutable.bloodVersion!==this.lastBloodVer){this.lastBloodVer=localEngineMutable.bloodVersion;if (this.bloodGroundY.size > MAX_BEACONS * 2){this.bloodGroundY.clear();}
let bloodCount=0;for (let i=0;i < bloodTrailsMutable.length&&bloodCount < MAX_BEACONS;i++){const bt=bloodTrailsMutable[i];let y=this.bloodGroundY.get(bt.id);if (y===undefined){y=this.math.get_mesh_terrain_height(bt.x,bt.z);this.bloodGroundY.set(bt.id,y);}
this.mat4.makeTranslation(bt.x - ox,y + 3.4,bt.z - oz);this.bloodInst.setMatrixAt(bloodCount++,this.mat4);}
commitRange(this.bloodInst,bloodCount);} else if (justActivated){this.bloodInst.visible=this.bloodInst.count > 0;}}
public dispose():void{this.scene.remove(this.pulseRing,this.waterGroup,this.meatInst,this.plantInst,this.bloodInst,this.infiniteWaterInst,);this.ringGeom.dispose();this.ringMat.dispose();this.waterGeom.dispose();this.waterMat.dispose();this.foodGeom.dispose();this.meatMat.dispose();this.plantMat.dispose();this.bloodGeom.dispose();this.bloodMat.dispose();}}
```
### `client_v2/web/src/engine/vfx/weatherFx.ts` | 4193B | 2026-11-30 18:56:06
```typescript
import * as THREE from "three";import{attribute,float,mod,positionLocal,select,uniform,vec3} from "three/tsl";import{MeshBasicNodeMaterial} from "three/webgpu";import type{GraphicsQuality,WeatherType} from "../../types";const MAX_RAIN_DROPS=840;const RAIN_AREA=64;const RAIN_HEIGHT=30;const HALF_W=0.035;function hash01(v:number):number{return Math.abs((Math.sin(v) * 43758.545) % 1);}
export class WeatherFxManager{private readonly scene:THREE.Scene;private readonly mesh:THREE.Mesh;private readonly geom:THREE.BufferGeometry;private readonly mat:MeshBasicNodeMaterial;private readonly uTime=uniform(0);private readonly uPlayerPos=uniform(new THREE.Vector3());private readonly uWindX=uniform(1.6);private readonly uFallMult=uniform(1.0);private readonly uStreakLen=uniform(1.0);private readonly uOpacity=uniform(0.3);constructor(scene:THREE.Scene){this.scene=scene;const positions=new Float32Array(MAX_RAIN_DROPS * 9);const seeds=new Float32Array(MAX_RAIN_DROPS * 12);for (let i=0;i < MAX_RAIN_DROPS;i++){const pi=i * 9;positions[pi]=0;positions[pi + 1]=0;positions[pi + 2]=0;positions[pi + 3]=-HALF_W;positions[pi + 4]=1;positions[pi + 5]=0;positions[pi + 6]=HALF_W;positions[pi + 7]=1;positions[pi + 8]=HALF_W;const bx=(hash01(i * 12.9898 + 1) - 0.5) * RAIN_AREA;const by=hash01(i * 78.233 + 2) * RAIN_HEIGHT;const bz=(hash01(i * 37.719 + 3) - 0.5) * RAIN_AREA;const spd=26 + hash01(i * 93.989 + 4) * 14;const si=i * 12;for (let v=0;v < 3;v++){const vo=si + v * 4;seeds[vo]=bx;seeds[vo + 1]=by;seeds[vo + 2]=bz;seeds[vo + 3]=spd;}}
this.geom=new THREE.BufferGeometry();this.geom.setAttribute("position",new THREE.BufferAttribute(positions,3));this.geom.setAttribute("aSeed",new THREE.BufferAttribute(seeds,4));this.geom.setDrawRange(0,0);const aSeed=attribute("aSeed","vec4");const y=mod(aSeed.y.sub(this.uTime.mul(aSeed.w).mul(this.uFallMult)),float(RAIN_HEIGHT),).sub(2.0);const x=mod(aSeed.x.add(this.uTime.mul(this.uWindX)).add(RAIN_AREA * 0.5),float(RAIN_AREA),).sub(RAIN_AREA * 0.5);const isTop=positionLocal.y.greaterThan(0.5);const tipOffset=select(isTop,vec3(positionLocal.x.sub(this.uWindX.mul(0.05)),this.uStreakLen,positionLocal.z),vec3(0.0,0.0,0.0),);this.mat=new MeshBasicNodeMaterial({color:0xccdbf0,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:true,});this.mat.positionNode=this.uPlayerPos.add(vec3(x,y,aSeed.z)).add(tipOffset);this.mat.opacityNode=this.uOpacity;this.mesh=new THREE.Mesh(this.geom,this.mat);this.mesh.visible=false;this.mesh.frustumCulled=false;this.mesh.matrixAutoUpdate=false;this.mesh.updateMatrix();this.scene.add(this.mesh);}
public update(_dt:number,elapsed:number,playerPos:THREE.Vector3,weather:WeatherType,quality:GraphicsQuality,):void{const isStorm=weather==="storm";if (!isStorm&&weather!=="rain"){this.mesh.visible=false;return;}
this.mesh.visible=true;const activeDrops=quality==="low" ? isStorm ? 420 :290 :quality==="medium" ? isStorm ? 600 :420 :isStorm ? 840 :580;this.uTime.value=elapsed;this.uPlayerPos.value.copy(playerPos);this.uWindX.value=isStorm ? 5.2 :1.6;this.uFallMult.value=isStorm ? 1.35 :1.0;this.uStreakLen.value=isStorm ? 1.45 :1.0;this.uOpacity.value=isStorm ? 0.44 :0.3;this.geom.setDrawRange(0,activeDrops * 3);}
public dispose():void{this.scene.remove(this.mesh);this.geom.dispose();this.mat.dispose();}}
```
### `client_v2/web/src/engine/workers/wasmTaskWorker.ts` | 9973B | 2026-12-04 21:12:50
```typescript
import{WORLD_CONFIG} from "../../config/world";interface RawWorkerRust{set_world_seed?:(seed:bigint | number)=>void;get_terrain_height?:(x:number,z:number)=>number;build_infinite_terrain_chunk?:(cx:number,cz:number,segs:number,skirtDepth:number,)=>number;take_terrain_positions?:()=>Float32Array;take_terrain_normals?:()=>Float32Array;take_terrain_uvs?:()=>Float32Array;take_terrain_colors?:()=>Float32Array;take_terrain_biome_weights?:()=>Float32Array;take_terrain_indices?:()=>Uint32Array;build_chunk_props?:(cx:number,cz:number)=>void;take_chunk_layer_matrices?:(layerId:number)=>Float32Array;has_chunk_local_coords?:()=>boolean;simplify_env_mesh?:(pos:Float32Array,norm:Float32Array,uv:Float32Array,idx:Uint32Array,targetTris:number,alphaMask:boolean,)=>number;take_opt_positions?:()=>Float32Array;take_opt_normals?:()=>Float32Array;take_opt_uvs?:()=>Float32Array;take_opt_indices?:()=>Uint32Array;build_minimap_rgba?:(pxSize:number)=>Uint8Array;build_minimap_region_rgba?:(centerX:number,centerZ:number,span:number,pxSize:number,)=>Uint8Array;}
interface WasmPkgShape{default:()=>Promise<unknown>;WorldEngine:new ()=>RawWorkerRust;}
type WorkerRequest=|{id:number;type:"setSeed";worldSeed:number | string | bigint}
|{id:number;type:"buildChunk";cx:number;cz:number;segs:number;skirtDepth:number;includeProps:boolean;}
|{id:number;type:"buildProps";cx:number;cz:number}
|{id:number;type:"minimapRegion";centerX:number;centerZ:number;span:number;pxSize:number;}
|{id:number;type:"simplify";positions:Float32Array;normals:Float32Array;uvs:Float32Array;indices:Uint32Array;targetTris:number;alphaMask:boolean;}
|{id:number;type:"minimap";pxSize:number};const LAYER_COUNT=6;const WATER_SEGS=16;const WATER_ROW=WATER_SEGS + 1;const WATER_VERTS=WATER_ROW * WATER_ROW;const wasmLoaders=import.meta.glob("../../wasm-pkg/dino_wasm_core.js");let enginePromise:Promise<RawWorkerRust | null> | null=null;let pendingWorldSeed:number | string | bigint | null=null;function applySeedToEngine(eng:RawWorkerRust,seed:number | string | bigint,):boolean{if (typeof eng.set_world_seed!=="function") return false;try{const big=typeof seed==="bigint" ? seed :typeof seed==="string" ? BigInt(seed) :BigInt(Math.trunc(seed));eng.set_world_seed(big);return true;} catch{try{eng.set_world_seed(Number(seed));return true;} catch{return false;}}}
function collectTransfers(arrays:ArrayBufferView[]):Transferable[]{const seen=new Set<ArrayBuffer>();const out:Transferable[]=[];for (const view of arrays){const buf=view.buffer;if (view.byteLength > 0&&buf instanceof ArrayBuffer&&!seen.has(buf)){seen.add(buf);out.push(buf);}}
return out;}
function takeChunkProps(eng:RawWorkerRust,cx:number,cz:number,):Float32Array[]{if (!eng.build_chunk_props||!eng.take_chunk_layer_matrices) return [];eng.build_chunk_props(cx,cz);const layers:Float32Array[]=[];for (let i=0;i < LAYER_COUNT;i++){layers.push(eng.take_chunk_layer_matrices(i));}
return layers;}
function getWorkerEngine():Promise<RawWorkerRust | null>{if (!enginePromise){enginePromise=(async ()=>{const loader=wasmLoaders["../../wasm-pkg/dino_wasm_core.js"];if (!loader) return null;try{const mod=(await loader()) as WasmPkgShape;await mod.default();const eng=new mod.WorldEngine();if (pendingWorldSeed!==null){applySeedToEngine(eng,pendingWorldSeed);}
return eng;} catch{return null;}})();}
return enginePromise;}
self.onmessage=async (event:MessageEvent<WorkerRequest>)=>{const req=event.data;if (req.type==="setSeed"){pendingWorldSeed=req.worldSeed;}
const eng=await getWorkerEngine();if (!eng){self.postMessage({id:req.id,ok:false});return;}
try{if (req.type==="setSeed"){const ok=applySeedToEngine(eng,req.worldSeed);self.postMessage({id:req.id,ok});return;}
if (req.type==="buildChunk"){if (!eng.build_infinite_terrain_chunk||!eng.take_terrain_positions||!eng.take_terrain_normals||!eng.take_terrain_uvs||!eng.take_terrain_colors||!eng.take_terrain_indices){self.postMessage({id:req.id,ok:false});return;}
const minHeight=eng.build_infinite_terrain_chunk(req.cx,req.cz,req.segs,req.skirtDepth,);const positions=eng.take_terrain_positions();const normals=eng.take_terrain_normals();const uvs=eng.take_terrain_uvs();const colors=eng.take_terrain_colors();const biomeWeights=eng.take_terrain_biome_weights?.()??new Float32Array(0);const indices=eng.take_terrain_indices();if (positions.length===0||indices.length===0){self.postMessage({id:req.id,ok:false});return;}
const isChunkLocal=typeof eng.has_chunk_local_coords==="function"&&Boolean(eng.has_chunk_local_coords());let waterDepths:Float32Array | undefined;if (minHeight < WORLD_CONFIG.waterLevel + 0.15&&typeof eng.get_terrain_height==="function"){waterDepths=new Float32Array(WATER_VERTS);const chunkSize=WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize :64;const step=chunkSize / WATER_SEGS;const originX=req.cx * chunkSize;const originZ=req.cz * chunkSize;const wl=WORLD_CONFIG.waterLevel;let vi=0;for (let iz=0;iz<=WATER_SEGS;iz++){const wz=originZ + iz * step;for (let ix=0;ix<=WATER_SEGS;ix++){const wx=originX + ix * step;waterDepths[vi++]=wl - eng.get_terrain_height(wx,wz);}}}
const propLayers=req.includeProps ? takeChunkProps(eng,req.cx,req.cz) :undefined;const transfers=collectTransfers([positions,normals,uvs,colors,biomeWeights,indices,...(waterDepths ? [waterDepths] :[]),...(propLayers??[]),]);self.postMessage({id:req.id,ok:true,positions,normals,uvs,colors,biomeWeights,indices,minHeight,waterDepths,propLayers,isChunkLocal,},{transfer:transfers},);return;}
if (req.type==="buildProps"){if (!eng.build_chunk_props||!eng.take_chunk_layer_matrices){self.postMessage({id:req.id,ok:false});return;}
const isChunkLocal=typeof eng.has_chunk_local_coords==="function"&&Boolean(eng.has_chunk_local_coords());const propLayers=takeChunkProps(eng,req.cx,req.cz);const transfers=collectTransfers(propLayers);self.postMessage({id:req.id,ok:true,propLayers,isChunkLocal},{transfer:transfers},);return;}
if (req.type==="minimapRegion"){const rgba=eng.build_minimap_region_rgba?.(req.centerX,req.centerZ,req.span,req.pxSize,);if (!rgba||rgba.length===0){self.postMessage({id:req.id,ok:false});return;}
self.postMessage({id:req.id,ok:true,rgba},{transfer:[rgba.buffer]},);return;}
if (req.type==="simplify"){if (!eng.simplify_env_mesh){self.postMessage({id:req.id,ok:false});return;}
const outTris=eng.simplify_env_mesh(req.positions,req.normals,req.uvs,req.indices,req.targetTris,req.alphaMask,);if (outTris<=0){self.postMessage({id:req.id,ok:false});return;}
const positions=eng.take_opt_positions?.()??new Float32Array(0);const normals=eng.take_opt_normals?.()??new Float32Array(0);const uvs=eng.take_opt_uvs?.()??new Float32Array(0);const indices=eng.take_opt_indices?.()??new Uint32Array(0);const transfers=collectTransfers([positions,normals,uvs,indices]);self.postMessage({id:req.id,ok:true,positions,normals,uvs,indices},{transfer:transfers},);return;}
if (req.type==="minimap"){const rgba=eng.build_minimap_rgba?.(req.pxSize);if (!rgba||rgba.length===0){self.postMessage({id:req.id,ok:false});return;}
self.postMessage({id:req.id,ok:true,rgba},{transfer:[rgba.buffer]},);}} catch{self.postMessage({id:req.id,ok:false});}};
```
### `client_v2/web/src/engine/workers/wasmWorkerClient.ts` | 8945B | 2026-12-04 21:12:50
```typescript
import{getLoadedWorldMathEngine,loadWorldMathEngine,} from "../wasmBridge";import{buildFallbackInfiniteChunk,buildFallbackMinimapRegionRgba,} from "../wasmFallback";export interface SimplifiedBuffersResult{positions:Float32Array;normals:Float32Array;uvs:Float32Array;indices:Uint32Array;}
export interface BuildInfiniteChunkRequest{cx:number;cz:number;segs:number;skirtDepth:number;includeProps:boolean;}
export interface InfiniteChunkBuildResult{positions:Float32Array;normals:Float32Array;uvs:Float32Array;colors:Float32Array;biomeWeights:Float32Array;indices:Uint32Array;minHeight:number;waterDepths?:Float32Array;propLayers?:Float32Array[];isChunkLocal:boolean;}
export interface ChunkPropsBuildResult{layers:Float32Array[];isChunkLocal:boolean;}
interface WorkerResponse{id:number;ok:boolean;positions?:Float32Array;normals?:Float32Array;uvs?:Float32Array;colors?:Float32Array;biomeWeights?:Float32Array;indices?:Uint32Array;minHeight?:number;waterDepths?:Float32Array;propLayers?:Float32Array[];isChunkLocal?:boolean;rgba?:Uint8Array;}
const LAYER_COUNT=6;let worker:Worker | null=null;let workerDisabled=false;let nextId=1;let desiredWorldSeed:number | null=null;const pending=new Map<number,(res:WorkerResponse | null)=>void>();function ensureWorker(syncInitialSeed=true):Worker | null{if (workerDisabled||typeof Worker==="undefined") return null;if (worker) return worker;try{const w=new Worker(new URL("./wasmTaskWorker.ts",import.meta.url),{type:"module",});w.onmessage=(event:MessageEvent<WorkerResponse>)=>{const res=event.data;const resolver=pending.get(res.id);if (resolver){pending.delete(res.id);resolver(res);}};w.onerror=()=>{workerDisabled=true;for (const resolve of pending.values()) resolve(null);pending.clear();w.terminate();worker=null;};worker=w;if (syncInitialSeed&&desiredWorldSeed!==null){w.postMessage({id:0,type:"setSeed",worldSeed:desiredWorldSeed});}
return w;} catch{workerDisabled=true;return null;}}
function sendTask(payload:Record<string,unknown>,transfers:Transferable[],):Promise<WorkerResponse | null>{const w=ensureWorker(payload.type!=="setSeed");if (!w) return Promise.resolve(null);const id=nextId++;return new Promise((resolve)=>{pending.set(id,resolve);try{w.postMessage({...payload,id},transfers);} catch{pending.delete(id);resolve(null);}});}
async function getMathWithSyncedSeed(){const math=getLoadedWorldMathEngine()??(await loadWorldMathEngine());if (desiredWorldSeed!==null&&math.get_world_seed()!==desiredWorldSeed){math.set_world_seed(desiredWorldSeed);}
return math;}
function collectMainThreadProps(math:{build_chunk_props:(cx:number,cz:number)=>void;take_chunk_layer_matrices:(id:number)=>Float32Array},cx:number,cz:number,):Float32Array[]{math.build_chunk_props(cx,cz);const layers:Float32Array[]=[];for (let i=0;i < LAYER_COUNT;i++){layers.push(math.take_chunk_layer_matrices(i));}
return layers;}
/** Đồng bộ worldSeed cho Web Worker (tự lưu để áp lại nếu Worker khởi tạo sau). */
export async function setWorkerWorldSeed(seed:number):Promise<boolean>{if (!Number.isFinite(seed)) return false;desiredWorldSeed=seed;const res=await sendTask({type:"setSeed",worldSeed:seed},[]);return Boolean(res?.ok);}
/** Sinh địa hình + props 1 chunk vô hạn trong Web Worker (Zero-Copy Transferables), tự fallback về Main Thread. */
export async function buildInfiniteChunkInWorker(req:BuildInfiniteChunkRequest,):Promise<InfiniteChunkBuildResult | null>{const res=await sendTask({type:"buildChunk",cx:req.cx,cz:req.cz,segs:req.segs,skirtDepth:req.skirtDepth,includeProps:req.includeProps,},[],);if (res&&res.ok&&res.positions&&res.indices&&res.positions.length > 0&&res.indices.length > 0){return{positions:res.positions,normals:res.normals??new Float32Array(0),uvs:res.uvs??new Float32Array(0),colors:res.colors??new Float32Array(0),biomeWeights:res.biomeWeights??new Float32Array(0),indices:res.indices,minHeight:res.minHeight??0,waterDepths:res.waterDepths,propLayers:res.propLayers,isChunkLocal:Boolean(res.isChunkLocal),};}
const math=await getMathWithSyncedSeed();if (math.hasInfiniteWorld){const minHeight=math.build_infinite_terrain_chunk(req.cx,req.cz,req.segs,req.skirtDepth,);const positions=math.take_terrain_positions();const normals=math.take_terrain_normals();const uvs=math.take_terrain_uvs();const colors=math.take_terrain_colors();const biomeWeights=math.take_terrain_biome_weights();const indices=math.take_terrain_indices();if (positions.length > 0&&indices.length > 0){const propLayers=req.includeProps ? collectMainThreadProps(math,req.cx,req.cz) :undefined;return{positions,normals,uvs,colors,biomeWeights,indices,minHeight,propLayers,isChunkLocal:math.hasChunkLocalCoords,};}}
const fb=buildFallbackInfiniteChunk(req.cx,req.cz,req.segs,req.skirtDepth);return{...fb,propLayers:req.includeProps ? Array.from({length:LAYER_COUNT},()=>new Float32Array(0)) :undefined,};}
/** Sinh riêng 6 lớp prop matrices của 1 chunk khi chunk bước vào bán kính prop từ rìa ngoài. */
export async function buildChunkPropsInWorker(cx:number,cz:number,):Promise<ChunkPropsBuildResult | null>{const res=await sendTask({type:"buildProps",cx,cz},[]);if (res&&res.ok&&Array.isArray(res.propLayers)){return{layers:res.propLayers,isChunkLocal:Boolean(res.isChunkLocal),};}
const math=await getMathWithSyncedSeed();if (!math.hasInfiniteWorld) return null;return{layers:collectMainThreadProps(math,cx,cz),isChunkLocal:math.hasChunkLocalCoords,};}
/** Rút gọn lưới .glb trong Web Worker (Zero-Copy Transferables -> 0ms chặn Main Thread). */
export async function simplifyMeshInWorker(positions:Float32Array,normals:Float32Array,uvs:Float32Array,indices:Uint32Array,targetTris:number,alphaMask:boolean,):Promise<SimplifiedBuffersResult | null>{const res=await sendTask({type:"simplify",positions,normals,uvs,indices,targetTris,alphaMask,},[positions.buffer,normals.buffer,uvs.buffer,indices.buffer],);if (!res||!res.ok||!res.positions||!res.indices||res.positions.length===0||res.indices.length===0){return null;}
return{positions:res.positions,normals:res.normals??new Float32Array(0),uvs:res.uvs??new Float32Array(0),indices:res.indices,};}
/** Dựng bản đồ toàn đảo RGBA 600×600 trong Web Worker ngoài Main Thread. */
export async function buildMinimapInWorker(pxSize:number,):Promise<Uint8Array | null>{const res=await sendTask({type:"minimap",pxSize},[]);if (!res||!res.ok||!res.rgba||res.rgba.length===0){return null;}
return res.rgba;}
/** Dựng ảnh RGBA bản đồ vùng vô hạn `span × span` quanh `(centerX, centerZ)` trong Web Worker. */
export async function buildMinimapRegionInWorker(centerX:number,centerZ:number,span:number,pxSize:number,):Promise<Uint8Array | null>{const res=await sendTask({type:"minimapRegion",centerX,centerZ,span,pxSize},[],);if (res&&res.ok&&res.rgba&&res.rgba.length > 0){return res.rgba;}
const math=await getMathWithSyncedSeed();const wasmRgba=math.build_minimap_region_rgba(centerX,centerZ,span,pxSize);if (wasmRgba&&wasmRgba.length > 0){return wasmRgba;}
return buildFallbackMinimapRegionRgba(centerX,centerZ,span,pxSize);}
```
### `client_v2/web/src/engine/world/atmosphereSystem.ts` | 11948B | 2026-12-04 15:18:28
```typescript
import * as THREE from "three";import{clamp,float,max,mix,positionLocal,pow,uniform} from "three/tsl";import{MeshBasicNodeMaterial} from "three/webgpu";import{getDinoSpec} from "../../config/species";import type{GraphicsQuality,WeatherType} from "../../types";import type{GameRenderer} from "../rendererFactory";import type{ShadowCascadeSystem} from "./shadowCascades";function lerp3(a:[number,number,number],b:[number,number,number],t:number,):[number,number,number]{return [a[0] + (b[0] - a[0]) * t,a[1] + (b[1] - a[1]) * t,a[2] + (b[2] - a[2]) * t,];}
export class AtmosphereSystem{private readonly scene:THREE.Scene;private readonly fog:THREE.Fog;private readonly hemiLight:THREE.HemisphereLight;private readonly nvLight:THREE.PointLight;private readonly skyDome:THREE.Mesh;private readonly skyMat:MeshBasicNodeMaterial;private readonly uSkyHorizon=uniform(new THREE.Color(0.45,0.61,0.7));private readonly uSkyZenith=uniform(new THREE.Color(0.18,0.42,0.72));private readonly sunOrb:THREE.Group;private readonly moonOrb:THREE.Mesh;private readonly starField:THREE.Points;private readonly starMat:THREE.PointsMaterial;private readonly lightDirVec=new THREE.Vector3();private fogBlend=0;private lightningFlash=0;private nextLightningSec=8;public effectiveFogEnd=340;public dayFactor=1;public stormBlend=0;public nvStrength=0;public readonly impostorLightTint=new THREE.Color(1,1,1);public readonly skyHorizonColor=new THREE.Color(0x739cb3);public readonly skyZenithColor=new THREE.Color(0x2e6bb8);public readonly sunLightColor=new THREE.Color(0xfff0db);public readonly sunDirection=new THREE.Vector3(0.4,0.85,0.3);constructor(scene:THREE.Scene){this.scene=scene;this.fog=new THREE.Fog(0x739cb3,75,220);scene.fog=this.fog;scene.background=new THREE.Color(0x739cb3);this.hemiLight=new THREE.HemisphereLight(0xdceeff,0x3b4d38,0.95);scene.add(this.hemiLight);this.nvLight=new THREE.PointLight(0xa6f5d1,0,55,1.4);this.nvLight.visible=false;scene.add(this.nvLight);const{mesh:skyMesh,mat:skyMat}=this.createSkyDome();this.skyDome=skyMesh;this.skyMat=skyMat;scene.add(this.skyDome);this.sunOrb=new THREE.Group();const sunCore=new THREE.Mesh(new THREE.SphereGeometry(15,12,10),new THREE.MeshBasicMaterial({color:0xfff5d1,fog:false}),);const sunHalo=new THREE.Mesh(new THREE.SphereGeometry(27,12,10),new THREE.MeshBasicMaterial({color:0xffdb8f,transparent:true,opacity:0.24,fog:false,depthWrite:false,}),);this.sunOrb.add(sunCore,sunHalo);scene.add(this.sunOrb);this.moonOrb=new THREE.Mesh(new THREE.SphereGeometry(14,12,10),new THREE.MeshBasicMaterial({color:0xf2faff,fog:false}),);this.moonOrb.visible=false;scene.add(this.moonOrb);const{points,mat}=this.createStarfield();this.starField=points;this.starMat=mat;scene.add(this.starField);}
private createSkyDome():{mesh:THREE.Mesh;mat:MeshBasicNodeMaterial}{const geom=new THREE.SphereGeometry(580,20,12);const h=clamp(positionLocal.y.div(490.0),0.0,1.0);const g=pow(max(h,float(0.0001)),float(0.65));const mat=new MeshBasicNodeMaterial({side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:true,});mat.colorNode=mix(this.uSkyHorizon,this.uSkyZenith,g);const mesh=new THREE.Mesh(geom,mat);mesh.renderOrder=-10;return{mesh,mat};}
private createStarfield():{points:THREE.Points;mat:THREE.PointsMaterial;}{const count=72;const positions=new Float32Array(count * 3);for (let i=0;i < count;i++){const h1=Math.abs(Math.sin(i * 12.9898 + 1.7) * 43758.545) % 1;const h2=Math.abs(Math.sin(i * 78.233 + 3.1) * 29731.123) % 1;const theta=h1 * Math.PI * 2;const phi=0.16 + h2 * 1.25;positions[i * 3]=Math.cos(phi) * Math.cos(theta) * 550;positions[i * 3 + 1]=Math.sin(phi) * 550;positions[i * 3 + 2]=Math.cos(phi) * Math.sin(theta) * 550;}
const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.BufferAttribute(positions,3));const mat=new THREE.PointsMaterial({color:0xeef6ff,size:2.5,transparent:true,opacity:0,fog:false,depthWrite:false,});const points=new THREE.Points(geom,mat);points.visible=false;return{points,mat};}
public update(dt:number,elapsed:number,focusPos:THREE.Vector3,camera:THREE.PerspectiveCamera,shadows:ShadowCascadeSystem,worldTime:number,weather:WeatherType,quality:GraphicsQuality,brightness:number,nightVision:boolean,myModel:string,renderer:GameRenderer,):void{const targetFog=weather==="fog" ? 1 :weather==="storm" ? 0.85 :weather==="rain" ? 0.55 :0;const targetStorm=weather==="storm" ? 1 :weather==="rain" ? 0.55 :weather==="fog" ? 0.15 :0;const blend=Math.min(1,dt * 0.7);this.fogBlend+=(targetFog - this.fogBlend) * blend;this.stormBlend+=(targetStorm - this.stormBlend) * blend;if (weather==="storm"){this.nextLightningSec-=dt;if (this.nextLightningSec<=0){this.lightningFlash=1.0;this.nextLightningSec=8 + Math.abs(Math.sin(elapsed * 17.31)) * 11;}}
if (this.lightningFlash > 0){this.lightningFlash=Math.max(0,this.lightningFlash - dt * 2.8);}
const sunAngle=(worldTime - 0.25) * Math.PI * 2;const sunH=Math.sin(sunAngle);const sunDirX=Math.cos(sunAngle) * 140;const sunDirY=sunH * 140;const day=Math.max(0,Math.min(1,(sunH + 0.1) / 0.48));const night=1 - day;const twilight=1 - Math.min(1,Math.abs(sunH) / 0.28);const nv=nightVision ? Math.max(0,Math.min(1,(night - 0.12) / 0.45)) :0;this.dayFactor=day;this.nvStrength=nv;const nvRadius=getDinoSpec(myModel).diet==="carnivore" ? 55 :42;const flash=this.lightningFlash;const storm=this.stormBlend;let horizon=lerp3([0.045,0.09,0.18],[0.56,0.72,0.8],day);let zenith=lerp3([0.015,0.035,0.09],[0.18,0.42,0.72],day);if (twilight > 0.08){horizon=lerp3(horizon,[0.85,0.46,0.29],twilight * 0.56);zenith=lerp3(zenith,[0.24,0.22,0.44],twilight * 0.4);}
if (storm > 0.01){horizon=lerp3(horizon,[0.34,0.4,0.47],storm * (0.45 + day * 0.35));zenith=lerp3(zenith,[0.2,0.26,0.34],storm * (0.45 + day * 0.35));}
if (nv > 0.01){horizon=lerp3(horizon,[0.02,0.08,0.05],nv * 0.85);zenith=lerp3(zenith,[0.01,0.04,0.03],nv * 0.85);}
if (flash > 0.01){horizon=lerp3(horizon,[0.88,0.94,1.0],flash * 0.55);zenith=lerp3(zenith,[0.75,0.86,1.0],flash * 0.45);}
this.fog.color.setRGB(horizon[0],horizon[1],horizon[2]);this.skyHorizonColor.setRGB(horizon[0],horizon[1],horizon[2]);this.skyZenithColor.setRGB(zenith[0],zenith[1],zenith[2]);if (this.scene.background instanceof THREE.Color){this.scene.background.setRGB(horizon[0],horizon[1],horizon[2]);}
const fogCap=quality==="low" ? 340 :quality==="medium" ? 410 :490;const normalStart=(45 + 65 * day) * (1 - this.fogBlend * 0.55);const normalEnd=Math.min(fogCap,(195 + 225 * day) * (1 - this.fogBlend * 0.5));this.fog.near=Math.max(12,normalStart + (nvRadius * 0.45 - normalStart) * nv);this.fog.far=Math.max(55,normalEnd + (nvRadius * 1.15 - normalEnd) * nv);this.effectiveFogEnd=this.fog.far;renderer.toneMappingExposure=Math.max(0.65,Math.min(2.4,brightness * (1 + nv * 0.25 + flash * 0.55)),);let sunCol:[number,number,number];let sunInt:number;if (day>=0.22){this.lightDirVec.set(-sunDirX * 0.5,-Math.max(36,sunDirY),-30).normalize();sunInt=(1.0 + day * 1.6) * (1 - storm * 0.55) + flash * 2.4;sunCol=flash > 0.2 ? [0.88,0.95,1.0] :twilight > 0.18 ? lerp3([1.0,0.94,0.85],[1.0,0.72,0.48],twilight * 0.7) :[1.0,0.94,0.85];} else{this.lightDirVec.set(sunDirX * 0.5,-Math.max(42,Math.abs(sunDirY)),27.5).normalize();sunInt=0.5 * (0.75 + night * 0.25) * (1 - nv * 0.35) * (1 - storm * 0.4) + flash * 2.5;sunCol=[0.72,0.83,1.0];}
this.sunLightColor.setRGB(sunCol[0],sunCol[1],sunCol[2]);this.sunDirection.copy(this.lightDirVec).negate();shadows.update(dt,camera,quality,this.lightDirVec,sunCol[0],sunCol[1],sunCol[2],sunInt,);const hemiInt=(0.4 + 0.65 * day) * (1 - storm * 0.28) + nv * 0.35 + flash * 0.7;this.hemiLight.intensity=hemiInt;const hc:[number,number,number]=nv > 0.25 ? [0.65,0.95,0.82] :lerp3([0.32,0.45,0.68],[0.88,0.93,0.98],day);this.hemiLight.color.setRGB(hc[0],hc[1],hc[2]);const sunW=sunInt * 0.36;const hemiW=hemiInt * 0.58;this.impostorLightTint.setRGB(Math.min(1.5,sunCol[0] * sunW + hc[0] * hemiW),Math.min(1.5,sunCol[1] * sunW + hc[1] * hemiW),Math.min(1.5,sunCol[2] * sunW + hc[2] * hemiW),);this.nvLight.visible=nv > 0.02;if (this.nvLight.visible){this.nvLight.position.set(focusPos.x,focusPos.y + 8.5,focusPos.z);this.nvLight.distance=nvRadius;this.nvLight.intensity=65 * nv;}
this.skyDome.position.set(focusPos.x,0,focusPos.z);this.uSkyHorizon.value.setRGB(horizon[0],horizon[1],horizon[2]);this.uSkyZenith.value.setRGB(zenith[0],zenith[1],zenith[2]);this.sunOrb.visible=sunDirY > -20&&storm < 0.7;if (this.sunOrb.visible){this.sunOrb.position.set(focusPos.x + sunDirX * 2.5,Math.max(12,sunDirY * 2.5),focusPos.z + 150,);}
this.moonOrb.visible=-sunDirY > -18&&storm < 0.65;if (this.moonOrb.visible){this.moonOrb.position.set(focusPos.x - sunDirX * 2.5,Math.max(36,-sunDirY * 2.5),focusPos.z - 137.5,);}
const starAlpha=Math.max(0,Math.min(0.85,night * 0.85 * (1 - storm * 0.9)));this.starField.visible=starAlpha > 0.05;if (this.starField.visible){this.starField.position.set(focusPos.x,0,focusPos.z);this.starMat.opacity=starAlpha;}}
public dispose():void{this.scene.remove(this.hemiLight,this.nvLight,this.skyDome,this.sunOrb,this.moonOrb,this.starField,);this.skyDome.geometry.dispose();this.skyMat.dispose();for (const child of this.sunOrb.children){if (child instanceof THREE.Mesh){child.geometry.dispose();(child.material as THREE.Material).dispose();}}
this.moonOrb.geometry.dispose();(this.moonOrb.material as THREE.Material).dispose();this.starField.geometry.dispose();this.starMat.dispose();}}
```
### `client_v2/web/src/engine/world/chunkPropPool.ts` | 12895B | 2026-12-04 22:57:52
```typescript
import * as THREE from "three";import type{PreparedLayerAssets} from "./propLayerBuilder";import type{BakedTreeImpostor} from "./treeImpostorBaker";const INITIAL_BATCH_CAP=512;interface InstancedBatch{layerId:number;subMeshIdx:number;lodKind:"near" | "far";geometry:THREE.BufferGeometry;material:THREE.Material;mesh:THREE.InstancedMesh;capacity:number;count:number;}
interface ImpostorBatch{layerId:number;impostor:BakedTreeImpostor;mesh:THREE.Mesh;geom:THREE.InstancedBufferGeometry;posAttr:THREE.InstancedBufferAttribute;fwdAttr:THREE.InstancedBufferAttribute;capacity:number;count:number;}
interface LayerBatchGroup{layerId:number;near:InstancedBatch[];far:InstancedBatch[];impostor:ImpostorBatch | null;}
/** * Pool batch toàn cục theo từng (layerId, subMeshIdx, lodKind) cho Infinite Props: * - Gom toàn bộ cây/đá đang nhìn thấy về đúng 1 Draw Call mỗi submesh/LOD. * - Tự mở rộng dung lượng khi số instance vượt capacity hiện tại. */
export class ChunkPropPool{private readonly scene:THREE.Scene;private readonly layers=new Map<number,LayerBatchGroup>();constructor(scene:THREE.Scene){this.scene=scene;}
private createInstancedMesh(geometry:THREE.BufferGeometry,material:THREE.Material,capacity:number,castShadow:boolean,receiveShadow:boolean,renderOrder:number,):THREE.InstancedMesh{const mesh=new THREE.InstancedMesh(geometry,material,capacity);mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.position.set(0,0,0);mesh.updateMatrix();mesh.castShadow=castShadow;mesh.receiveShadow=receiveShadow;mesh.renderOrder=renderOrder;mesh.count=0;mesh.visible=false;this.scene.add(mesh);return mesh;}
private createImpostorMesh(impostor:BakedTreeImpostor,capacity:number,):Omit<ImpostorBatch,"layerId" | "impostor" | "count">{const geom=new THREE.InstancedBufferGeometry();geom.index=impostor.baseQuad.index;geom.setAttribute("position",impostor.baseQuad.getAttribute("position"));geom.setAttribute("uv",impostor.baseQuad.getAttribute("uv"));const posAttr=new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4),4,);posAttr.setUsage(THREE.DynamicDrawUsage);const fwdAttr=new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3),3,);fwdAttr.setUsage(THREE.DynamicDrawUsage);geom.setAttribute("aInstPosScale",posAttr);geom.setAttribute("aInstFwdScaleY",fwdAttr);geom.instanceCount=0;const mesh=new THREE.Mesh(geom,impostor.material);mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;mesh.matrixAutoUpdate=false;mesh.position.set(0,0,0);mesh.updateMatrix();mesh.renderOrder=3;mesh.visible=false;this.scene.add(mesh);return{mesh,geom,posAttr,fwdAttr,capacity};}
public registerLayer(layerId:number,assets:PreparedLayerAssets,allowShadow:boolean,):void{const prev=this.layers.get(layerId);if (prev){this.disposeGroup(prev);}
const isRock=layerId===0||layerId===1;const isDetail=layerId>=4;const castShadow=allowShadow&&!isDetail;const receiveShadow=allowShadow&&isRock;const renderOrder=isRock ? 1 :3;const near:InstancedBatch[]=[];const far:InstancedBatch[]=[];for (let i=0;i < assets.subMeshes.length;i++){const sub=assets.subMeshes[i];near.push({layerId,subMeshIdx:i,lodKind:"near",geometry:sub.nearGeom,material:sub.material,mesh:this.createInstancedMesh(sub.nearGeom,sub.material,INITIAL_BATCH_CAP,castShadow,receiveShadow,renderOrder,),capacity:INITIAL_BATCH_CAP,count:0,});if (!assets.impostor&&sub.farGeom){const farMat=sub.farMaterial??sub.material;far.push({layerId,subMeshIdx:i,lodKind:"far",geometry:sub.farGeom,material:farMat,mesh:this.createInstancedMesh(sub.farGeom,farMat,INITIAL_BATCH_CAP,false,false,renderOrder,),capacity:INITIAL_BATCH_CAP,count:0,});}}
const impostor:ImpostorBatch | null=assets.impostor ?{layerId,impostor:assets.impostor,count:0,...this.createImpostorMesh(assets.impostor,INITIAL_BATCH_CAP),} :null;this.layers.set(layerId,{layerId,near,far,impostor});}
private ensureInstancedCapacity(batch:InstancedBatch,needed:number):void{if (needed<=batch.capacity) return;const nextCap=Math.max(needed,batch.capacity * 2);const oldMesh=batch.mesh;const nextMesh=this.createInstancedMesh(batch.geometry,batch.material,nextCap,oldMesh.castShadow,oldMesh.receiveShadow,oldMesh.renderOrder,);if (batch.count > 0){const oldArr=oldMesh.instanceMatrix.array as Float32Array;const nextArr=nextMesh.instanceMatrix.array as Float32Array;nextArr.set(oldArr.subarray(0,batch.count * 16));}
this.scene.remove(oldMesh);oldMesh.dispose();batch.mesh=nextMesh;batch.capacity=nextCap;}
private ensureImpostorCapacity(batch:ImpostorBatch,needed:number):void{if (needed<=batch.capacity) return;const nextCap=Math.max(needed,batch.capacity * 2);const oldMesh=batch.mesh;const oldGeom=batch.geom;const oldPos=batch.posAttr;const oldFwd=batch.fwdAttr;const created=this.createImpostorMesh(batch.impostor,nextCap);if (batch.count > 0){(created.posAttr.array as Float32Array).set((oldPos.array as Float32Array).subarray(0,batch.count * 4),);(created.fwdAttr.array as Float32Array).set((oldFwd.array as Float32Array).subarray(0,batch.count * 3),);}
this.scene.remove(oldMesh);oldPos.dispose?.();oldFwd.dispose?.();oldGeom.dispose();batch.mesh=created.mesh;batch.geom=created.geom;batch.posAttr=created.posAttr;batch.fwdAttr=created.fwdAttr;batch.capacity=created.capacity;}
public beginBatch():void{for (const group of this.layers.values()){for (const b of group.near) b.count=0;for (const b of group.far) b.count=0;if (group.impostor) group.impostor.count=0;}}
public hasFarLod(layerId:number):boolean{const group=this.layers.get(layerId);return Boolean(group&&(group.far.length > 0||group.impostor!==null));}
public pushSingleInstance(layerId:number,lodKind:"near" | "far",matrices:Float32Array,srcIndex:number,offsetX:number,offsetZ:number,):void{const group=this.layers.get(layerId);if (!group) return;const o=srcIndex * 16;if (lodKind==="far"&&group.impostor){const imp=group.impostor;const start=imp.count;const needed=start + 1;this.ensureImpostorCapacity(imp,needed);const posArr=imp.posAttr.array as Float32Array;const fwdArr=imp.fwdAttr.array as Float32Array;const sx=Math.hypot(matrices[o],matrices[o + 1],matrices[o + 2])||1;const sy=Math.hypot(matrices[o + 4],matrices[o + 5],matrices[o + 6])||1;const fx=matrices[o + 8];const fz=matrices[o + 10];const fLen=Math.hypot(fx,fz)||1;const p4=start * 4;posArr[p4]=matrices[o + 12] + offsetX;posArr[p4 + 1]=matrices[o + 13];posArr[p4 + 2]=matrices[o + 14] + offsetZ;posArr[p4 + 3]=sx;const f3=start * 3;fwdArr[f3]=fx / fLen;fwdArr[f3 + 1]=fz / fLen;fwdArr[f3 + 2]=sy;imp.count=needed;return;}
const targets=lodKind==="near" ? group.near :group.far;for (const batch of targets){const start=batch.count;const needed=start + 1;this.ensureInstancedCapacity(batch,needed);const dst=batch.mesh.instanceMatrix.array as Float32Array;const doff=start * 16;for (let k=0;k < 16;k++){dst[doff + k]=matrices[o + k];}
dst[doff + 12]+=offsetX;dst[doff + 14]+=offsetZ;batch.count=needed;}}
public pushChunkLayer(layerId:number,lodKind:"near" | "far",matrices:Float32Array,instCount:number,offsetX:number,offsetZ:number,):void{const group=this.layers.get(layerId);if (!group||instCount<=0) return;if (lodKind==="far"&&group.impostor){const imp=group.impostor;const start=imp.count;const needed=start + instCount;this.ensureImpostorCapacity(imp,needed);const posArr=imp.posAttr.array as Float32Array;const fwdArr=imp.fwdAttr.array as Float32Array;for (let i=0;i < instCount;i++){const o=i * 16;const sx=Math.hypot(matrices[o],matrices[o + 1],matrices[o + 2])||1;const sy=Math.hypot(matrices[o + 4],matrices[o + 5],matrices[o + 6])||1;const fx=matrices[o + 8];const fz=matrices[o + 10];const fLen=Math.hypot(fx,fz)||1;const p4=(start + i) * 4;posArr[p4]=matrices[o + 12] + offsetX;posArr[p4 + 1]=matrices[o + 13];posArr[p4 + 2]=matrices[o + 14] + offsetZ;posArr[p4 + 3]=sx;const f3=(start + i) * 3;fwdArr[f3]=fx / fLen;fwdArr[f3 + 1]=fz / fLen;fwdArr[f3 + 2]=sy;}
imp.count=needed;return;}
const targets=lodKind==="near" ? group.near :group.far;for (const batch of targets){const start=batch.count;const needed=start + instCount;this.ensureInstancedCapacity(batch,needed);const dst=batch.mesh.instanceMatrix.array as Float32Array;dst.set(matrices.subarray(0,instCount * 16),start * 16);for (let i=0;i < instCount;i++){const o=(start + i) * 16;dst[o + 12]+=offsetX;dst[o + 14]+=offsetZ;}
batch.count=needed;}}
public commitBatches(allowShadow:boolean,qualityChanged:boolean):void{for (const group of this.layers.values()){const isRock=group.layerId===0||group.layerId===1;const isDetail=group.layerId>=4;for (const b of group.near){if (qualityChanged){b.mesh.castShadow=allowShadow&&!isDetail;b.mesh.receiveShadow=allowShadow&&isRock;}
b.mesh.count=b.count;b.mesh.visible=b.count > 0;if (b.count > 0){b.mesh.instanceMatrix.clearUpdateRanges();b.mesh.instanceMatrix.addUpdateRange(0,b.count * 16);b.mesh.instanceMatrix.needsUpdate=true;}}
for (const b of group.far){b.mesh.count=b.count;b.mesh.visible=b.count > 0;if (b.count > 0){b.mesh.instanceMatrix.clearUpdateRanges();b.mesh.instanceMatrix.addUpdateRange(0,b.count * 16);b.mesh.instanceMatrix.needsUpdate=true;}}
if (group.impostor){const imp=group.impostor;imp.geom.instanceCount=imp.count;imp.mesh.visible=imp.count > 0;if (imp.count > 0){imp.posAttr.clearUpdateRanges();imp.posAttr.addUpdateRange(0,imp.count * 4);imp.posAttr.needsUpdate=true;imp.fwdAttr.clearUpdateRanges();imp.fwdAttr.addUpdateRange(0,imp.count * 3);imp.fwdAttr.needsUpdate=true;}}}}
private disposeGroup(group:LayerBatchGroup):void{for (const b of group.near){this.scene.remove(b.mesh);b.mesh.dispose();}
for (const b of group.far){this.scene.remove(b.mesh);b.mesh.dispose();}
if (group.impostor){this.scene.remove(group.impostor.mesh);group.impostor.posAttr.dispose?.();group.impostor.fwdAttr.dispose?.();group.impostor.geom.dispose();}}
public dispose():void{for (const group of this.layers.values()){this.disposeGroup(group);}
this.layers.clear();}}
```
### `client_v2/web/src/engine/world/cloudShadows.ts` | 2929B | 2026-12-04 15:09:10
```typescript
import * as THREE from "three";import{clamp,cos,float,mix,sin,smoothstep,uniform} from "three/tsl";import type{Node} from "three/webgpu";import type{WeatherType} from "../../types";import{floatingOrigin} from "../floatingOrigin";export function createCloudShadowUniforms(){return{uTime:uniform(0),uWindDir:uniform(new THREE.Vector2(0.82,0.57).normalize()),uCloudCover:uniform(0.22),uDayFactor:uniform(1),uOriginOffset:floatingOrigin.uOriginOffset,};}
export type CloudShadowUniforms=ReturnType<typeof createCloudShadowUniforms>;function weatherCloudCover(weather:WeatherType):number{switch (weather){case "storm":return 0.62;case "rain":return 0.45;case "fog":return 0.30;default:return 0.22;}}
/** Cập nhật uniform mây trôi mỗi frame theo thời gian, thời tiết và tỷ lệ ban ngày. */
export function updateCloudShadows(uniforms:CloudShadowUniforms,elapsed:number,weather:WeatherType,dayFactor:number,dt=1 / 60,):void{const targetCover=weatherCloudCover(weather);const blend=Math.min(1,Math.max(0.01,dt * 2.5));uniforms.uCloudCover.value+=(targetCover - uniforms.uCloudCover.value) * blend;uniforms.uTime.value=elapsed;uniforms.uDayFactor.value=Math.max(0,Math.min(1,dayFactor));}
/** * Sinh hệ số ánh sáng bóng mây hữu cơ trong khoảng [1 - strength, 1] từ worldXZ (m), * đồng bộ cho cả địa hình và cỏ tương tác mà không gây lặp lưới cứng. */
export function computeCloudShadowFactor(worldXZ:Node<"vec2">,uniforms:CloudShadowUniforms,):Node<"float">{const macroPos=worldXZ.sub(uniforms.uWindDir.mul(uniforms.uTime.mul(2.4)));const a1=macroPos.x.mul(0.045).add(macroPos.y.mul(0.021));const b1=macroPos.x.mul(-0.019).add(macroPos.y.mul(0.043));const c1=macroPos.x.mul(0.032).sub(macroPos.y.mul(0.031)).add(1.7);const macroWave=sin(a1).mul(cos(b1)).add(sin(c1).mul(0.55)).div(1.55).mul(0.5).add(0.5);const detailPos=worldXZ.sub(uniforms.uWindDir.mul(uniforms.uTime.mul(3.6)));const a2=detailPos.x.mul(0.094).sub(detailPos.y.mul(0.037)).add(2.4);const b2=detailPos.x.mul(0.041).add(detailPos.y.mul(0.088)).sub(0.9);const detailWave=sin(a2).mul(0.5).add(cos(b2).mul(0.5)).mul(0.5).add(0.5);const density=macroWave.mul(0.66).add(detailWave.mul(0.34));const edgeLo=float(0.36).sub(uniforms.uCloudCover.mul(0.24));const edgeHi=float(0.76).sub(uniforms.uCloudCover.mul(0.16));const cloudMask=smoothstep(edgeLo,edgeHi,density);const strength=clamp(uniforms.uCloudCover.mul(uniforms.uDayFactor).mul(0.48),0.0,0.48,);return mix(float(1.0),float(1.0).sub(strength),cloudMask);}
```
### `client_v2/web/src/engine/world/gpuPropCuller.ts` | 14220B | 2026-12-03 22:50:55
```typescript
import * as THREE from "three";import{atomicAdd,atomicLoad,atomicStore,dot,float,Fn,If,instanceIndex,length,mix,storage,uint,uniform,vec2,} from "three/tsl";import{IndirectStorageBufferAttribute,StorageBufferAttribute,} from "three/webgpu";import type{GraphicsQuality} from "../../types";import type{GameRenderer} from "../rendererFactory";import type{IWorldMathEngine} from "../wasmBridge";import{createGpuImpostorMaterial,createGpuPropLambertMaterial,} from "./gpuPropMaterials";import{GpuTerrainHeightfield} from "./gpuTerrainHeightfield";import type{PreparedLayerAssets} from "./propLayerBuilder";import{QUALITY_LOD_SETTINGS} from "./propLayerConfig";import type{BakedTreeImpostor} from "./treeImpostorBaker";interface IndirectMeshRecord{mesh:THREE.Mesh;geometry:THREE.BufferGeometry;material:THREE.Material;indirectAttr:IndirectStorageBufferAttribute;}
type GpuComputeTask=Parameters<GameRenderer["compute"]>[0];interface GpuLayerRecord{layerId:number;capacity:number;nearMeshes:IndirectMeshRecord[];farMeshes:IndirectMeshRecord[];uNearDist:{value:number};uFarDist:{value:number};impostorTint:{value:THREE.Color} | null;impostorAsset:BakedTreeImpostor | null;sourceAssets:PreparedLayerAssets;resetCompute:GpuComputeTask;cullCompute:GpuComputeTask;syncExtraCompute:GpuComputeTask | null;}
type GeometryWithIndirect=THREE.BufferGeometry &{setIndirect(attr:IndirectStorageBufferAttribute):void;};function createIndirectGeometry(srcGeom:THREE.BufferGeometry,):{geom:THREE.BufferGeometry;indirectAttr:IndirectStorageBufferAttribute}{const geom=srcGeom.clone();if (!geom.index){const pos=geom.getAttribute("position");const count=pos ? pos.count :0;const idx=new Uint32Array(count);for (let i=0;i < count;i++) idx[i]=i;geom.setIndex(new THREE.BufferAttribute(idx,1));}
const indexCount=geom.index ? geom.index.count :0;// Bố cục drawIndexedIndirect của WebGPU: [indexCount, instanceCount, firstIndex, baseVertex, firstInstance]
const indirectAttr=new IndirectStorageBufferAttribute(new Uint32Array([indexCount,0,0,0,0]),1,);(geom as GeometryWithIndirect).setIndirect(indirectAttr);return{geom,indirectAttr};}
export class GpuPropCuller{private readonly scene:THREE.Scene;private readonly math:IWorldMathEngine;private readonly renderer:GameRenderer;private readonly heightfield:GpuTerrainHeightfield;private readonly layers:GpuLayerRecord[]=[];private readonly frustum=new THREE.Frustum();private readonly projScreenMat=new THREE.Matrix4();private readonly uCamPos=uniform(new THREE.Vector3());private readonly uPlanes=Array.from({length:6},()=>uniform(new THREE.Vector4(0,1,0,9999)),);private lastQuality:GraphicsQuality;constructor(scene:THREE.Scene,math:IWorldMathEngine,renderer:GameRenderer,initialQuality:GraphicsQuality,){this.scene=scene;this.math=math;this.renderer=renderer;this.lastQuality=initialQuality;this.heightfield=new GpuTerrainHeightfield(math);}
public mountLayer(layerId:number,assets:PreparedLayerAssets):boolean{const capacity=this.math.layer_capacity(layerId);if (capacity<=0||assets.subMeshes.length===0) return false;const rawMatrices=new Float32Array(capacity * 16);const rawBounds=new Float32Array(capacity * 4);const writtenM=this.math.write_all_layer_matrices(layerId,rawMatrices);const writtenB=this.math.write_all_layer_bounds(layerId,rawBounds);const count=Math.min(writtenM,writtenB);if (count<=0) return false;const matrixVec4Count=count * 4;const matricesAttr=new StorageBufferAttribute(rawMatrices.subarray(0,count * 16),4,);const boundsAttr=new StorageBufferAttribute(rawBounds.subarray(0,count * 4),4,);const nearIdxAttr=new StorageBufferAttribute(new Uint32Array(count),1);const farIdxAttr=new StorageBufferAttribute(new Uint32Array(count),1);const allowShadow=this.lastQuality!=="low";const isRock=layerId===0||layerId===1;const isDetail=layerId>=4;const castShadow=allowShadow&&!isDetail;const receiveShadow=allowShadow&&isRock;const nearMeshes:IndirectMeshRecord[]=[];const farMeshes:IndirectMeshRecord[]=[];let impostorTint:{value:THREE.Color} | null=null;for (const sub of assets.subMeshes){const{geom,indirectAttr}=createIndirectGeometry(sub.nearGeom);const mat=createGpuPropLambertMaterial(sub.material,matricesAttr,matrixVec4Count,nearIdxAttr,count,);const mesh=new THREE.Mesh(geom,mat);mesh.frustumCulled=false;mesh.castShadow=castShadow;mesh.receiveShadow=receiveShadow;mesh.matrixAutoUpdate=false;mesh.updateMatrix();this.scene.add(mesh);nearMeshes.push({mesh,geometry:geom,material:mat,indirectAttr});if (!assets.impostor&&sub.farGeom){const farInd=createIndirectGeometry(sub.farGeom);const farMat=createGpuPropLambertMaterial(sub.material,matricesAttr,matrixVec4Count,farIdxAttr,count,);const farMesh=new THREE.Mesh(farInd.geom,farMat);farMesh.frustumCulled=false;farMesh.castShadow=false;farMesh.receiveShadow=false;farMesh.matrixAutoUpdate=false;farMesh.updateMatrix();this.scene.add(farMesh);farMeshes.push({mesh:farMesh,geometry:farInd.geom,material:farMat,indirectAttr:farInd.indirectAttr,});}}
if (assets.impostor){const impInd=createIndirectGeometry(assets.impostor.baseQuad);const impBundle=createGpuImpostorMaterial(assets.impostor,matricesAttr,matrixVec4Count,farIdxAttr,count,);impostorTint=impBundle.lightTintUniform;const impMesh=new THREE.Mesh(impInd.geom,impBundle.material);impMesh.frustumCulled=false;impMesh.castShadow=false;impMesh.receiveShadow=false;impMesh.matrixAutoUpdate=false;impMesh.updateMatrix();this.scene.add(impMesh);farMeshes.push({mesh:impMesh,geometry:impInd.geom,material:impBundle.material,indirectAttr:impInd.indirectAttr,});}
// Dựng các Compute Pass WebGPU: Reset -> Frustum/LOD/Horizon Cull -> Đồng bộ sub-mesh phụ
const uNearDist=uniform(90.0);const uFarDist=uniform(230.0);const hasFar=farMeshes.length > 0;const boundsStore=storage(boundsAttr,"vec4",count).toReadOnly();const nearIdxStore=storage(nearIdxAttr,"uint",count);const farIdxStore=storage(farIdxAttr,"uint",count);const nearCounters=nearMeshes.map((r)=>storage(r.indirectAttr,"uint",5).toAtomic().element(1),);const farCounters=farMeshes.map((r)=>storage(r.indirectAttr,"uint",5).toAtomic().element(1),);const resetCompute=Fn(()=>{for (const c of nearCounters) atomicStore(c,uint(0));for (const c of farCounters) atomicStore(c,uint(0));})().compute(1);const cullCompute=Fn(()=>{If(instanceIndex.lessThan(uint(count)),()=>{const b=boundsStore.element(instanceIndex);const dx=b.x.sub(this.uCamPos.x);const dz=b.z.sub(this.uCamPos.z);const dist=length(vec2(dx,dz));const visible=uint(1).toVar();// 1. Cắt khoảng cách tối đa (Far + bán kính bao)
If(dist.greaterThan(uFarDist.add(b.w)),()=>{visible.assign(uint(0));});// 2. Cắt 6 mặt phẳng Frustum của Camera
for (let p=0;p < 6;p++){const pl=this.uPlanes[p];const side=dot(pl.xyz,b.xyz).add(pl.w);If(side.lessThan(b.w.negate()),()=>{visible.assign(uint(0));});}
// 3. Terrain Horizon Occlusion: bắn 4 mẫu dọc tia nhìn ẩn vật thể sau núi (khi xa > 55m)
if (this.heightfield.valid){If(visible.equal(uint(1)).and(dist.greaterThan(55.0)),()=>{const topY=b.y.add(b.w.mul(1.15));const steps=[0.25,0.45,0.65,0.85];for (const t of steps){const sx=mix(this.uCamPos.x,b.x,float(t));const sz=mix(this.uCamPos.z,b.z,float(t));const rayY=mix(this.uCamPos.y,topY,float(t));const th=this.heightfield.sampleHeight(sx,sz);If(th.greaterThan(rayY.add(3.0)),()=>{visible.assign(uint(0));});}});}
// 4. Phân loại LOD Near / Far và ghi đặc bằng atomicAdd
If(visible.equal(uint(1)),()=>{if (hasFar){If(dist.lessThanEqual(uNearDist),()=>{const slot=atomicAdd(nearCounters[0],uint(1));nearIdxStore.element(slot).assign(instanceIndex);}).Else(()=>{const slot=atomicAdd(farCounters[0],uint(1));farIdxStore.element(slot).assign(instanceIndex);});} else{const slot=atomicAdd(nearCounters[0],uint(1));nearIdxStore.element(slot).assign(instanceIndex);}});});})().compute(count);const hasExtraNear=nearCounters.length > 1;const hasExtraFar=farCounters.length > 1;const syncExtraCompute=hasExtraNear||hasExtraFar ? Fn(()=>{if (hasExtraNear){const n=atomicLoad(nearCounters[0]);for (let i=1;i < nearCounters.length;i++){atomicStore(nearCounters[i],n);}}
if (hasExtraFar){const f=atomicLoad(farCounters[0]);for (let i=1;i < farCounters.length;i++){atomicStore(farCounters[i],f);}}})().compute(1) :null;this.layers.push({layerId,capacity:count,nearMeshes,farMeshes,uNearDist,uFarDist,impostorTint,impostorAsset:assets.impostor,sourceAssets:assets,resetCompute,cullCompute,syncExtraCompute,});return true;}
public syncImpostorLighting(lightTint:THREE.Color):void{for (const layer of this.layers){if (layer.impostorTint){layer.impostorTint.value.copy(lightTint);}}}
public update(camera:THREE.PerspectiveCamera,quality:GraphicsQuality,effectiveFogEnd:number,):void{if (this.layers.length===0) return;if (quality!==this.lastQuality){this.lastQuality=quality;const allowShadow=quality!=="low";for (const layer of this.layers){const isRock=layer.layerId===0||layer.layerId===1;const isDetail=layer.layerId>=4;for (const rec of layer.nearMeshes){rec.mesh.castShadow=allowShadow&&!isDetail;rec.mesh.receiveShadow=allowShadow&&isRock;}}}
camera.updateMatrixWorld();this.projScreenMat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse,);this.frustum.setFromProjectionMatrix(this.projScreenMat);this.uCamPos.value.copy(camera.position);for (let i=0;i < 6;i++){const pl=this.frustum.planes[i];this.uPlanes[i].value.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);}
const qs=QUALITY_LOD_SETTINGS[quality];const fogCap=Math.max(70,effectiveFogEnd + 22);const treeFar=Math.min(qs.treeFar,fogCap);const rockFar=Math.min(qs.rockFar,fogCap);const treeNear=Math.min(qs.treeNear,treeFar);const rockNear=Math.min(qs.rockNear,rockFar);const detailDist=qs.detailDist > 0 ? Math.min(qs.detailDist,fogCap * 0.8) :0;for (const layer of this.layers){const isRock=layer.layerId===0||layer.layerId===1;const isDetail=layer.layerId>=4;layer.uNearDist.value=isDetail ? detailDist :isRock ? rockNear :treeNear;layer.uFarDist.value=isDetail ? detailDist :isRock ? rockFar :treeFar;this.renderer.compute(layer.resetCompute);this.renderer.compute(layer.cullCompute);if (layer.syncExtraCompute){this.renderer.compute(layer.syncExtraCompute);}}}
public dispose():void{for (const layer of this.layers){for (const rec of [...layer.nearMeshes,...layer.farMeshes]){this.scene.remove(rec.mesh);rec.geometry.dispose();rec.material.dispose();}
const mats=new Set<THREE.Material>();for (const sub of layer.sourceAssets.subMeshes){sub.nearGeom.dispose();sub.farGeom?.dispose();if (!mats.has(sub.material)){mats.add(sub.material);sub.material.map?.dispose();sub.material.dispose();}}
if (layer.impostorAsset){layer.impostorAsset.baseQuad.dispose();layer.impostorAsset.material.dispose();layer.impostorAsset.renderTarget.dispose();}}
this.layers.length=0;}}
```
### `client_v2/web/src/engine/world/gpuPropMaterials.ts` | 5015B | 2026-12-04 15:17:43
```typescript
import * as THREE from "three";import{atan,cameraPosition,clamp,dot,float,floor,fract,instanceIndex,length,max,normalLocal,positionLocal,select,storage,texture,transformNormalToView,uint,uniform,uv,varying,vec2,vec3,mod,} from "three/tsl";import{MeshBasicNodeMaterial,MeshLambertNodeMaterial,type StorageBufferAttribute,} from "three/webgpu";import type{BakedTreeImpostor,PropMaterialSource} from "./treeImpostorBaker";/** Tạo MeshLambertNodeMaterial cho vật thể GPU-Driven (Near đá/cây/bụi, Far đá). */
export function createGpuPropLambertMaterial(srcMat:PropMaterialSource,matricesAttr:StorageBufferAttribute,matrixVec4Count:number,visibleIndicesAttr:StorageBufferAttribute,capacity:number,):MeshLambertNodeMaterial{const matStore=storage(matricesAttr,"vec4",matrixVec4Count).toReadOnly();const idxStore=storage(visibleIndicesAttr,"uint",capacity).toReadOnly();const srcIdx=idxStore.element(instanceIndex);const base=srcIdx.mul(uint(4));const c0=matStore.element(base);const c1=matStore.element(base.add(uint(1)));const c2=matStore.element(base.add(uint(2)));const c3=matStore.element(base.add(uint(3)));const worldPos=c0.xyz.mul(positionLocal.x).add(c1.xyz.mul(positionLocal.y)).add(c2.xyz.mul(positionLocal.z)).add(c3.xyz);// Nghịch đảo chuyển vị cho pháp tuyến khi đá bị co giãn không đồng đều (rx != ry != rz)
const sx2=max(dot(c0.xyz,c0.xyz),float(1e-5));const sy2=max(dot(c1.xyz,c1.xyz),float(1e-5));const sz2=max(dot(c2.xyz,c2.xyz),float(1e-5));const worldNormal=c0.xyz.mul(normalLocal.x.div(sx2)).add(c1.xyz.mul(normalLocal.y.div(sy2))).add(c2.xyz.mul(normalLocal.z.div(sz2))).normalize();const mat=new MeshLambertNodeMaterial({color:srcMat.color.clone(),map:srcMat.map,side:srcMat.side,alphaTest:srcMat.alphaTest,transparent:false,fog:true,toneMapped:true,});mat.positionNode=worldPos;mat.normalNode=transformNormalToView(varying(worldNormal)).normalize();return mat;}
export interface GpuImpostorMaterialBundle{readonly material:MeshBasicNodeMaterial;readonly lightTintUniform:{value:THREE.Color};}
/** Tạo vật liệu TSL Tree Impostor 8 góc nhìn đọc trực tiếp từ StorageBuffer đã lọc trên GPU. */
export function createGpuImpostorMaterial(impostor:BakedTreeImpostor,matricesAttr:StorageBufferAttribute,matrixVec4Count:number,visibleIndicesAttr:StorageBufferAttribute,capacity:number,):GpuImpostorMaterialBundle{const matStore=storage(matricesAttr,"vec4",matrixVec4Count).toReadOnly();const idxStore=storage(visibleIndicesAttr,"uint",capacity).toReadOnly();const uLightTint=uniform(new THREE.Color(1,1,1));const srcIdx=idxStore.element(instanceIndex);const base=srcIdx.mul(uint(4));const c0=matStore.element(base);const c1=matStore.element(base.add(uint(1)));const c2=matStore.element(base.add(uint(2)));const c3=matStore.element(base.add(uint(3)));const instPos=c3.xyz;const scaleX=max(length(c0.xyz),float(0.001));const scaleY=max(length(c1.xyz),float(0.001));const fwdRaw=vec2(c2.x,c2.z);const instFwd=fwdRaw.div(max(length(fwdRaw),float(0.001)));const toCamRaw=vec2(cameraPosition.x.sub(instPos.x),cameraPosition.z.sub(instPos.z),);const toCam=toCamRaw.div(max(length(toCamRaw),float(0.001)));const billRight=vec3(toCam.y,float(0.0),toCam.x.negate());const instRight=vec2(instFwd.y,instFwd.x.negate());const angle=atan(dot(toCam,instRight),dot(toCam,instFwd));const normA=fract(angle.div(6.2831853).add(1.0625));const slice=floor(normA.mul(8.0));const col=mod(slice,4.0);const row=floor(slice.mul(0.25));const baseUv=uv();const safeU=clamp(baseUv.x,0.004,0.996);const safeV=clamp(baseUv.y,0.004,0.996);const atlasV=float(1.0).sub(row.add(safeV).mul(0.5));const vAtlasUv=varying(vec2(col.add(safeU).mul(0.25),atlasV));const texSample=texture(impostor.renderTarget.texture,vAtlasUv);const maxRgb=max(texSample.r,max(texSample.g,texSample.b));const maskAlpha=select(maxRgb.greaterThan(0.015),texSample.a,float(0.0));const material=new MeshBasicNodeMaterial({side:THREE.DoubleSide,alphaTest:0.42,fog:true,toneMapped:true,});material.positionNode=instPos.add(billRight.mul(positionLocal.x.mul(scaleX))).add(vec3(float(0.0),positionLocal.y.mul(scaleY),float(0.0)));material.colorNode=texSample.rgb.mul(uLightTint);material.opacityNode=maskAlpha;return{material,lightTintUniform:uLightTint};}
```
### `client_v2/web/src/engine/world/gpuTerrainHeightfield.ts` | 2280B | 2026-12-03 22:52:13
```typescript
import{clamp,float,floor,storage,uint} from "three/tsl";import{type Node,StorageBufferAttribute} from "three/webgpu";import{WORLD_CONFIG} from "../../config/world";import type{IWorldMathEngine} from "../wasmBridge";function createReadOnlyFloatStorage(attr:StorageBufferAttribute,count:number,){return storage(attr,"float",count).toReadOnly();}
type ReadOnlyFloatStorage=ReturnType<typeof createReadOnlyFloatStorage>;/** * Đưa bộ đệm độ cao 129×129 (66 KB) từ Rust WASM lên GPU StorageBuffer chỉ đọc * để WebGPU Compute Shader thực hiện Terrain Horizon Occlusion (ẩn rừng/đá sau lưng núi). */
export class GpuTerrainHeightfield{public readonly valid:boolean;private readonly half:number;private readonly invCell:number;private readonly segsF:number;private readonly rowStride:number;private readonly heightsStore:ReadOnlyFloatStorage | null;constructor(math:IWorldMathEngine){const segs=math.heightfield_segs();const heights=math.copy_heightfield();const expected=(segs + 1) * (segs + 1);if (segs < 1||heights.length < expected){this.valid=false;this.half=600;this.invCell=128 / 1200;this.segsF=128;this.rowStride=129;this.heightsStore=null;return;}
this.valid=true;this.half=WORLD_CONFIG.terrainSize * 0.5;this.invCell=segs / Math.max(1,WORLD_CONFIG.terrainSize);this.segsF=segs;this.rowStride=segs + 1;const attr=new StorageBufferAttribute(heights,1);this.heightsStore=createReadOnlyFloatStorage(attr,heights.length);}
/** Tra cứu độ cao địa hình O(1) ngay trong Compute Shader WGSL. */
public sampleHeight(wx:Node<"float">,wz:Node<"float">):Node<"float">{if (!this.heightsStore) return float(-999.0);const gx=uint(clamp(floor(wx.add(this.half).mul(this.invCell)),0.0,this.segsF),);const gz=uint(clamp(floor(wz.add(this.half).mul(this.invCell)),0.0,this.segsF),);return this.heightsStore.element(gz.mul(uint(this.rowStride)).add(gx),) as unknown as Node<"float">;}}
```
### `client_v2/web/src/engine/world/grassMaterial.ts` | 11683B | 2026-12-04 22:13:41
```typescript
import * as THREE from "three";import{attribute,clamp,cos,float,length,max,mix,positionLocal,sin,smoothstep,uniform,uv,varying,vec2,vec3,} from "three/tsl";import{MeshBasicNodeMaterial,type Node} from "three/webgpu";import{type CloudShadowUniforms,computeCloudShadowFactor,createCloudShadowUniforms,} from "./cloudShadows";export const MAX_GRASS_TRAMPLERS=5;export interface GrassMaterialBundle{readonly material:MeshBasicNodeMaterial;readonly uTime:{value:number};readonly uWindStrength:{value:number};readonly uWindSpeed:{value:number};readonly uFocusPos:{value:THREE.Vector3};readonly uLightTint:{value:THREE.Color};readonly uTramplers:ReadonlyArray<{value:THREE.Vector4}>;}
/** Tạo cụm cỏ 2 lá bắt chéo (6 tam giác/cụm, không cần alphaTest -> 0% alpha overdraw). */
export function createGrassTuftGeometry():THREE.BufferGeometry{const positions:number[]=[];const uvs:number[]=[];const indices:number[]=[];const blades=[{angle:0,height:1.0,lean:0.14,width:0.16},{angle:1.08,height:0.86,lean:-0.12,width:0.14},];let baseVert=0;for (const b of blades){const c=Math.cos(b.angle);const s=Math.sin(b.angle);const hw=b.width * 0.5;const mw=hw * 0.62;const midY=b.height * 0.54;const midZ=b.lean * 0.42;const pts:Array<[number,number,number,number]>=[[-hw,0,0,0],[hw,0,0,0],[-mw,midY,midZ,0.55],[mw,midY,midZ,0.55],[0,b.height,b.lean,1.0],];for (const [lx,ly,lz,v] of pts){positions.push(lx * c - lz * s,ly,lx * s + lz * c);uvs.push(0.5,v);}
indices.push(baseVert,baseVert + 1,baseVert + 2,baseVert + 1,baseVert + 3,baseVert + 2,baseVert + 2,baseVert + 3,baseVert + 4,);baseVert+=5;}
const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));geom.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));geom.setIndex(indices);return geom;}
/** Tạo NodeMaterial TSL cho cỏ: tự uốn theo gió/bão, đồng bộ bóng mây và rẽ lối khi khủng long đi qua (WebGPU & WebGL2). */
export function createInteractiveGrassMaterial(cloudUniforms:CloudShadowUniforms=createCloudShadowUniforms(),):GrassMaterialBundle{const uTime=uniform(0);const uWindStrength=uniform(0.24);const uWindSpeed=uniform(2.1);const uFocusPos=uniform(new THREE.Vector3());const uLightTint=uniform(new THREE.Color(1,1,1));const uTramplers=Array.from({length:MAX_GRASS_TRAMPLERS},()=>uniform(new THREE.Vector4(0,-999,0,0.001)),);// aGrassPos = (worldX, worldY, worldZ, scale), aGrassMeta = (yaw, tint01, visible01)
const aPos=attribute("aGrassPos","vec4");const aMeta=attribute("aGrassMeta","vec3");const instPos=aPos.xyz;const h=uv().y;const bend=h.mul(h);// Làm mượt rìa 25m -> 31.5m để cỏ mọc lên êm ái, không bị bật đột ngột
const distToFocus=length(vec2(instPos.x.sub(uFocusPos.x),instPos.z.sub(uFocusPos.z)),);const edgeT=clamp(distToFocus.sub(25.0).div(6.5),0.0,1.0);const edgeFade=float(1.0).sub(edgeT.mul(edgeT).mul(float(3.0).sub(edgeT.mul(2.0))),);const finalScale=aPos.w.mul(aMeta.z).mul(edgeFade);// Xoay cụm cỏ quanh trục Y theo góc ngẫu nhiên cố định
const cosY=cos(aMeta.x);const sinY=sin(aMeta.x);const rotX=positionLocal.x.mul(cosY).sub(positionLocal.z.mul(sinY));const rotZ=positionLocal.x.mul(sinY).add(positionLocal.z.mul(cosY));// Tính lực rẽ cỏ & đè rạp từ 5 khủng long gần nhất
let pushX:Node<"float">=float(0.0);let pushZ:Node<"float">=float(0.0);let flatten:Node<"float">=float(0.0);for (const uDino of uTramplers){const dx=instPos.x.sub(uDino.x);const dz=instPos.z.sub(uDino.z);const d=length(vec2(dx,dz));const rad=max(uDino.w,float(0.001));const t=clamp(d.sub(0.15).div(rad),0.0,1.0);const weight=float(1.0).sub(t.mul(t).mul(float(3.0).sub(t.mul(2.0))));const invD=float(1.0).div(max(d,float(0.08)));pushX=pushX.add(dx.mul(invD).mul(weight));pushZ=pushZ.add(dz.mul(invD).mul(weight));flatten=max(flatten,weight);}
// Sóng gió hai tầng & bóng mây dùng chung tọa độ thế giới liên tục qua uOriginOffset
const worldXZ=vec2(instPos.x,instPos.z).add(cloudUniforms.uOriginOffset);const windPhase=uTime.mul(uWindSpeed).add(worldXZ.x.mul(0.22)).add(worldXZ.y.mul(0.18)).add(aMeta.y.mul(6.283));const windWave=sin(windPhase).mul(0.65).add(sin(windPhase.mul(2.3)).mul(0.35));const windCalm=float(1.0).sub(flatten.mul(0.75));const windX=windWave.mul(uWindStrength).mul(bend).mul(windCalm);const windZ=windWave.mul(uWindStrength.mul(0.45)).mul(bend).mul(windCalm);const tramplePush=finalScale.mul(0.95).mul(h);const squashY=float(1.0).sub(flatten.mul(0.72));const worldPos=instPos.add(vec3(rotX.mul(finalScale).add(windX).add(pushX.mul(tramplePush)),positionLocal.y.mul(finalScale).mul(squashY),rotZ.mul(finalScale).add(windZ).add(pushZ.mul(tramplePush)),),);// Gradient AO + nhuộm nhẹ theo độ cao/ẩm để hòa tự nhiên với mặt đất & bóng mây
const elevT=smoothstep(2.0,14.0,instPos.y);const rootColor=mix(vec3(0.09,0.19,0.08),vec3(0.14,0.22,0.10),elevT,);const tipLow=mix(vec3(0.26,0.46,0.17),vec3(0.36,0.52,0.20),aMeta.y);const tipHigh=mix(vec3(0.36,0.49,0.18),vec3(0.49,0.57,0.23),aMeta.y);const tipColor=mix(tipLow,tipHigh,elevT);const cloudShadow=varying(computeCloudShadowFactor(worldXZ,cloudUniforms));const material=new MeshBasicNodeMaterial({side:THREE.DoubleSide,fog:true,toneMapped:true,});material.positionNode=worldPos;material.colorNode=mix(rootColor,tipColor,h).mul(uLightTint).mul(cloudShadow);return{material,uTime,uWindStrength,uWindSpeed,uFocusPos,uLightTint,uTramplers,};}
export interface FarGrassMaterialBundle{readonly material:MeshBasicNodeMaterial;readonly uTime:{value:number};readonly uWindStrength:{value:number};readonly uWindSpeed:{value:number};readonly uFocusPos:{value:THREE.Vector3};readonly uOuterCenter:{value:THREE.Vector3};readonly uInnerFadeStart:{value:number};readonly uInnerFadeEnd:{value:number};readonly uOuterFadeStart:{value:number};readonly uOuterFadeEnd:{value:number};readonly uLightTint:{value:THREE.Color};}
/** Tạo cụm cỏ vành ngoài siêu nhẹ chỉ 2 tam giác (2 lá đặt chéo ~65°, không cần alphaTest). */
export function createFarGrassTuftGeometry():THREE.BufferGeometry{const positions:number[]=[];const uvs:number[]=[];const indices:number[]=[];const blades=[{angle:0,height:1.0,lean:0.12,width:0.38},{angle:1.1345,height:0.92,lean:-0.1,width:0.38},];let baseVert=0;for (const b of blades){const c=Math.cos(b.angle);const s=Math.sin(b.angle);const hw=b.width * 0.5;const pts:Array<[number,number,number,number]>=[[-hw,0,0,0],[hw,0,0,0],[0,b.height,b.lean,1.0],];for (const [lx,ly,lz,v] of pts){positions.push(lx * c - lz * s,ly,lx * s + lz * c);uvs.push(0.5,v);}
indices.push(baseVert,baseVert + 1,baseVert + 2);baseVert+=3;}
const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));geom.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));geom.setIndex(indices);return geom;}
/** Tạo NodeMaterial TSL cho vành cỏ xa: bỏ vòng lặp uTramplers, hỗ trợ 2 đầu smoothstep fade & hòa màu mặt đất. */
export function createFarGrassMaterial(cloudUniforms:CloudShadowUniforms=createCloudShadowUniforms(),):FarGrassMaterialBundle{const uTime=uniform(0);const uWindStrength=uniform(0.24);const uWindSpeed=uniform(2.1);const uFocusPos=uniform(new THREE.Vector3());const uOuterCenter=uniform(new THREE.Vector3());const uInnerFadeStart=uniform(19.0);const uInnerFadeEnd=uniform(27.0);const uOuterFadeStart=uniform(38.0);const uOuterFadeEnd=uniform(58.0);const uLightTint=uniform(new THREE.Color(1,1,1));const aPos=attribute("aGrassPos","vec4");const aMeta=attribute("aGrassMeta","vec3");const instPos=aPos.xyz;const h=uv().y;const bend=h.mul(h);const distToFocus=length(vec2(instPos.x.sub(uFocusPos.x),instPos.z.sub(uFocusPos.z)),);const distToOuterCenter=length(vec2(instPos.x.sub(uOuterCenter.x),instPos.z.sub(uOuterCenter.z)),);const innerFade=smoothstep(uInnerFadeStart,uInnerFadeEnd,distToFocus);const outerFade=float(1.0).sub(smoothstep(uOuterFadeStart,uOuterFadeEnd,distToOuterCenter),);const finalScale=aPos.w.mul(aMeta.z).mul(innerFade).mul(outerFade);const cosY=cos(aMeta.x);const sinY=sin(aMeta.x);const rotX=positionLocal.x.mul(cosY).sub(positionLocal.z.mul(sinY));const rotZ=positionLocal.x.mul(sinY).add(positionLocal.z.mul(cosY));const worldXZ=vec2(instPos.x,instPos.z).add(cloudUniforms.uOriginOffset);const windPhase=uTime.mul(uWindSpeed).add(worldXZ.x.mul(0.22)).add(worldXZ.y.mul(0.18)).add(aMeta.y.mul(6.283));const windWave=sin(windPhase);const windX=windWave.mul(uWindStrength).mul(bend);const windZ=windWave.mul(uWindStrength.mul(0.45)).mul(bend);const worldPos=instPos.add(vec3(rotX.mul(finalScale).add(windX),positionLocal.y.mul(finalScale),rotZ.mul(finalScale).add(windZ),),);const elevT=smoothstep(2.0,14.0,instPos.y);const rootColor=mix(vec3(0.09,0.19,0.08),vec3(0.14,0.22,0.10),elevT,);const tipLow=mix(vec3(0.26,0.46,0.17),vec3(0.36,0.52,0.20),aMeta.y);const tipHigh=mix(vec3(0.36,0.49,0.18),vec3(0.49,0.57,0.23),aMeta.y);const tipColor=mix(tipLow,tipHigh,elevT);const baseGrassColor=mix(rootColor,tipColor,h);const terrainGrassTint=vec3(0.36,0.54,0.25);const farBlendT=smoothstep(float(45.0),float(110.0),distToFocus).mul(0.75);const blendedColor=mix(baseGrassColor,terrainGrassTint,farBlendT);const cloudShadow=varying(computeCloudShadowFactor(worldXZ,cloudUniforms));const material=new MeshBasicNodeMaterial({side:THREE.DoubleSide,fog:true,toneMapped:true,});material.positionNode=worldPos;material.colorNode=blendedColor.mul(uLightTint).mul(cloudShadow);return{material,uTime,uWindStrength,uWindSpeed,uFocusPos,uOuterCenter,uInnerFadeStart,uInnerFadeEnd,uOuterFadeStart,uOuterFadeEnd,uLightTint,};}
```
### `client_v2/web/src/engine/world/grassSystem.ts` | 14017B | 2026-12-04 22:18:16
```typescript
import * as THREE from "three";import{WORLD_CONFIG} from "../../config/world";import{playersMutable} from "../../store/mutableCache";import type{GraphicsQuality,WeatherType} from "../../types";import{floatingOrigin} from "../floatingOrigin";import type{IWorldMathEngine} from "../wasmBridge";import type{CloudShadowUniforms} from "./cloudShadows";import{createFarGrassMaterial,createFarGrassTuftGeometry,createGrassTuftGeometry,createInteractiveGrassMaterial,type FarGrassMaterialBundle,type GrassMaterialBundle,MAX_GRASS_TRAMPLERS,} from "./grassMaterial";const INNER_SPAN=64;const INNER_HALF_SPAN=INNER_SPAN * 0.5;const MAX_INNER_TUFTS=4200;const INNER_COUNTS:Record<GraphicsQuality,number>={low:1400,medium:2600,high:MAX_INNER_TUFTS,};const OUTER_CONFIGS:Record<GraphicsQuality,{span:number;count:number}>={low:{span:120,count:1600},medium:{span:160,count:2800},high:{span:200,count:4400},};const MAX_OUTER_TUFTS=4400;const R2_A1=0.7548776662466927;const R2_A2=0.5698402909980532;interface GrassRingBuffers{readonly baseX:Float32Array;readonly baseZ:Float32Array;readonly worldX:Float64Array | null;readonly worldY:Float32Array | null;readonly worldZ:Float64Array | null;readonly posScale:Float32Array;readonly meta:Float32Array;readonly posAttr:THREE.InstancedBufferAttribute;readonly metaAttr:THREE.InstancedBufferAttribute;readonly geom:THREE.InstancedBufferGeometry;readonly mesh:THREE.Mesh;}
function createGrassRing(scene:THREE.Scene,baseTuft:THREE.BufferGeometry,material:THREE.Material,maxTufts:number,initialCount:number,initialSpan:number,scaleBase:number,scaleVar:number,hasWasmWrap:boolean,):GrassRingBuffers{const baseX=new Float32Array(maxTufts);const baseZ=new Float32Array(maxTufts);const worldX=hasWasmWrap ? null :new Float64Array(maxTufts);const worldY=hasWasmWrap ? null :new Float32Array(maxTufts);const worldZ=hasWasmWrap ? null :new Float64Array(maxTufts);const posScale=new Float32Array(maxTufts * 4);const meta=new Float32Array(maxTufts * 3);for (let i=0;i < maxTufts;i++){const u=(0.5 + i * R2_A1) % 1;const v=(0.5 + i * R2_A2) % 1;baseX[i]=(u - 0.5) * initialSpan;baseZ[i]=(v - 0.5) * initialSpan;const scale=scaleBase + ((i * 37) % 100) * scaleVar;if (worldX&&worldY&&worldZ){worldX[i]=Number.NaN;worldY[i]=0;worldZ[i]=Number.NaN;}
posScale[i * 4]=Number.NaN;posScale[i * 4 + 1]=0;posScale[i * 4 + 2]=Number.NaN;posScale[i * 4 + 3]=scale;meta[i * 3]=(i * 2.3999632) % (Math.PI * 2);meta[i * 3 + 1]=((i * 73) % 100) / 100;meta[i * 3 + 2]=0;}
const geom=new THREE.InstancedBufferGeometry();geom.index=baseTuft.index;geom.setAttribute("position",baseTuft.getAttribute("position"));geom.setAttribute("uv",baseTuft.getAttribute("uv"));geom.instanceCount=initialCount;const posAttr=new THREE.InstancedBufferAttribute(posScale,4);posAttr.setUsage(THREE.DynamicDrawUsage);const metaAttr=new THREE.InstancedBufferAttribute(meta,3);metaAttr.setUsage(THREE.DynamicDrawUsage);geom.setAttribute("aGrassPos",posAttr);geom.setAttribute("aGrassMeta",metaAttr);const mesh=new THREE.Mesh(geom,material);mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;mesh.matrixAutoUpdate=false;mesh.updateMatrix();mesh.renderOrder=4;scene.add(mesh);return{baseX,baseZ,worldX,worldY,worldZ,posScale,meta,posAttr,metaAttr,geom,mesh,};}
function updateRingBaseSpan(ring:GrassRingBuffers,span:number,count:number,):void{for (let i=0;i < count;i++){const u=(0.5 + i * R2_A1) % 1;const v=(0.5 + i * R2_A2) % 1;ring.baseX[i]=(u - 0.5) * span;ring.baseZ[i]=(v - 0.5) * span;}}
export class InteractiveGrassSystem{private readonly scene:THREE.Scene;private readonly math:IWorldMathEngine;private readonly bundle:GrassMaterialBundle;private readonly farBundle:FarGrassMaterialBundle;private readonly innerRing:GrassRingBuffers;private readonly outerRing:GrassRingBuffers;private lastWrapX=99999;private lastWrapZ=99999;private lastOuterWrapX=99999;private lastOuterWrapZ=99999;private lastQuality:GraphicsQuality | null=null;private forceInvalidate=false;private readonly camDirBuf=new THREE.Vector3();private readonly nearestPool:Array<{x:number;y:number;z:number;r:number;distSq:number;}>=[];constructor(scene:THREE.Scene,math:IWorldMathEngine,cloudUniforms?:CloudShadowUniforms,){this.scene=scene;this.math=math;this.bundle=createInteractiveGrassMaterial(cloudUniforms);this.farBundle=createFarGrassMaterial(cloudUniforms);const innerTuft=createGrassTuftGeometry();this.innerRing=createGrassRing(scene,innerTuft,this.bundle.material,MAX_INNER_TUFTS,INNER_COUNTS.low,INNER_SPAN,0.58,0.0052,math.hasGrassWrap,);const outerTuft=createFarGrassTuftGeometry();this.outerRing=createGrassRing(scene,outerTuft,this.farBundle.material,MAX_OUTER_TUFTS,OUTER_CONFIGS.low.count,OUTER_CONFIGS.low.span,0.68,0.0055,math.hasGrassWrap,);}
private syncRenderBuffer(ring:GrassRingBuffers,activeCount:number):void{if (ring.worldX&&ring.worldY&&ring.worldZ){const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;for (let i=0;i < activeCount;i++){const o=i * 4;ring.posScale[o]=ring.worldX[i] - ox;ring.posScale[o + 1]=ring.worldY[i];ring.posScale[o + 2]=ring.worldZ[i] - oz;}}
ring.posAttr.clearUpdateRanges();ring.posAttr.addUpdateRange(0,activeCount * 4);ring.posAttr.needsUpdate=true;}
private wrapRingAround(ring:GrassRingBuffers,cx:number,cz:number,fieldSpan:number,activeCount:number,forceAll:boolean,):void{let changed=false;if (this.math.hasGrassWrap){changed=this.math.wrap_grass_field(cx,cz,floatingOrigin.originX,floatingOrigin.originZ,fieldSpan,activeCount,forceAll,ring.baseX,ring.baseZ,ring.posScale,ring.meta,);if (changed){ring.posAttr.clearUpdateRanges();ring.posAttr.addUpdateRange(0,activeCount * 4);ring.posAttr.needsUpdate=true;ring.metaAttr.clearUpdateRanges();ring.metaAttr.addUpdateRange(0,activeCount * 3);ring.metaAttr.needsUpdate=true;}
return;}
const wxArr=ring.worldX!;const wyArr=ring.worldY!;const wzArr=ring.worldZ!;const infinite=WORLD_CONFIG.infiniteWorld;const waterCut=WORLD_CONFIG.waterLevel + 0.18;const islandLim=WORLD_CONFIG.islandLimit - 6;for (let i=0;i < activeCount;i++){const bx=ring.baseX[i];const bz=ring.baseZ[i];const wx=bx + Math.round((cx - bx) / fieldSpan) * fieldSpan;const wz=bz + Math.round((cz - bz) / fieldSpan) * fieldSpan;if (!forceAll&&wxArr[i]===wx&&wzArr[i]===wz){continue;}
changed=true;wxArr[i]=wx;wzArr[i]=wz;const outOfIsland=!infinite&&(Math.abs(wx) > islandLim||Math.abs(wz) > islandLim);const underWater=infinite ? this.math.is_under_water(wx,wz) :this.math.is_inside_lake(wx,wz);if (outOfIsland||underWater){wyArr[i]=-20;ring.meta[i * 3 + 2]=0;continue;}
if (infinite&&this.math.sample_biome_id(wx,wz)===3){wyArr[i]=-20;ring.meta[i * 3 + 2]=0;continue;}
const wy=this.math.get_mesh_terrain_height(wx,wz);wyArr[i]=wy - 0.04;ring.meta[i * 3 + 2]=wy>=waterCut&&wy<=16.5 ? 1 :0;}
if (changed){this.syncRenderBuffer(ring,activeCount);ring.metaAttr.clearUpdateRanges();ring.metaAttr.addUpdateRange(0,activeCount * 3);ring.metaAttr.needsUpdate=true;}}
private syncTramplers(focusPos:THREE.Vector3):void{const slots=this.bundle.uTramplers;const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;const focusGround=this.math.get_mesh_terrain_height(focusPos.x,focusPos.z);const focusOnGround=Math.abs(focusPos.y - focusGround) < 4.5;let slotIdx=0;if (focusOnGround){slots[0].value.set(focusPos.x - ox,focusPos.y,focusPos.z - oz,1.85);slotIdx=1;}
const pool=this.nearestPool;pool.length=0;const maxDistSq=(INNER_HALF_SPAN + 4) * (INNER_HALF_SPAN + 4);for (const id in playersMutable){const p=playersMutable[id];if (!p||p.isDead) continue;const dx=p.x - focusPos.x;const dz=p.z - focusPos.z;const dSq=dx * dx + dz * dz;if (dSq > maxDistSq) continue;if (focusOnGround&&dSq < 0.85){slots[0].value.w=1.05 + (p.growth??0.6) * 1.15;continue;}
pool.push({x:p.x,y:p.y??focusPos.y,z:p.z,r:1.0 + (p.growth??0.85) * 1.15,distSq:dSq,});}
if (pool.length > 1) pool.sort((a,b)=>a.distSq - b.distSq);for (let i=0;i < pool.length&&slotIdx < MAX_GRASS_TRAMPLERS;i++){const d=pool[i];slots[slotIdx++].value.set(d.x - ox,d.y,d.z - oz,d.r);}
while (slotIdx < MAX_GRASS_TRAMPLERS){slots[slotIdx++].value.set(0,-999,0,0.001);}}
public invalidate():void{this.forceInvalidate=true;this.lastWrapX=99999;this.lastWrapZ=99999;this.lastOuterWrapX=99999;this.lastOuterWrapZ=99999;}
public invalidateOrigin():void{if (this.math.hasGrassWrap){this.forceInvalidate=true;} else if (this.lastQuality){this.syncRenderBuffer(this.innerRing,INNER_COUNTS[this.lastQuality]);this.syncRenderBuffer(this.outerRing,OUTER_CONFIGS[this.lastQuality].count);} else{this.forceInvalidate=true;}}
public update(elapsed:number,focusPos:THREE.Vector3,camera:THREE.PerspectiveCamera,weather:WeatherType,quality:GraphicsQuality,lightTint:THREE.Color,):void{const innerCount=INNER_COUNTS[quality];const outerCfg=OUTER_CONFIGS[quality];const outerHalfSpan=outerCfg.span * 0.5;const qualityChanged=quality!==this.lastQuality;if (qualityChanged){this.lastQuality=quality;this.innerRing.geom.instanceCount=innerCount;updateRingBaseSpan(this.outerRing,outerCfg.span,outerCfg.count);this.outerRing.geom.instanceCount=outerCfg.count;this.farBundle.uOuterFadeStart.value=outerHalfSpan - 22;this.farBundle.uOuterFadeEnd.value=outerHalfSpan - 2;}
const forceAll=this.forceInvalidate||qualityChanged;this.forceInvalidate=false;const dx=focusPos.x - this.lastWrapX;const dz=focusPos.z - this.lastWrapZ;if (forceAll||dx * dx + dz * dz > 2.25){this.lastWrapX=focusPos.x;this.lastWrapZ=focusPos.z;this.wrapRingAround(this.innerRing,focusPos.x,focusPos.z,INNER_SPAN,innerCount,forceAll,);}
camera.getWorldDirection(this.camDirBuf);let fwdX=this.camDirBuf.x;let fwdZ=this.camDirBuf.z;const fwdLen=Math.hypot(fwdX,fwdZ);if (fwdLen > 1e-4){fwdX/=fwdLen;fwdZ/=fwdLen;} else{fwdX=0;fwdZ=1;}
const bias=outerHalfSpan * 0.36;const outerCx=focusPos.x + fwdX * bias;const outerCz=focusPos.z + fwdZ * bias;const odx=outerCx - this.lastOuterWrapX;const odz=outerCz - this.lastOuterWrapZ;if (forceAll||odx * odx + odz * odz > 36){this.lastOuterWrapX=outerCx;this.lastOuterWrapZ=outerCz;this.wrapRingAround(this.outerRing,outerCx,outerCz,outerCfg.span,outerCfg.count,forceAll,);}
const isStorm=weather==="storm";const isRain=weather==="rain";const windStrength=isStorm ? 0.56 :isRain ? 0.36 :0.22;const windSpeed=isStorm ? 4.4 :isRain ? 3.0 :2.0;const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;const focusRenderX=focusPos.x - ox;const focusRenderZ=focusPos.z - oz;this.bundle.uTime.value=elapsed;this.bundle.uWindStrength.value=windStrength;this.bundle.uWindSpeed.value=windSpeed;this.bundle.uFocusPos.value.set(focusRenderX,focusPos.y,focusRenderZ);this.bundle.uLightTint.value.copy(lightTint);this.farBundle.uTime.value=elapsed;this.farBundle.uWindStrength.value=windStrength;this.farBundle.uWindSpeed.value=windSpeed;this.farBundle.uFocusPos.value.set(focusRenderX,focusPos.y,focusRenderZ);this.farBundle.uOuterCenter.value.set(outerCx - ox,focusPos.y,outerCz - oz);this.farBundle.uLightTint.value.copy(lightTint);this.syncTramplers(focusPos);}
public dispose():void{for (const ring of [this.innerRing,this.outerRing]){this.scene.remove(ring.mesh);ring.posAttr.dispose?.();ring.metaAttr.dispose?.();ring.geom.dispose();}
this.bundle.material.dispose();this.farBundle.material.dispose();}}
```
### `client_v2/web/src/engine/world/infinitePropStreamer.ts` | 10985B | 2026-12-04 23:09:05
```typescript
import * as THREE from "three";import{WORLD_CONFIG} from "../../config/world";import type{GraphicsQuality} from "../../types";import{floatingOrigin} from "../floatingOrigin";import{buildChunkPropsInWorker} from "../workers/wasmWorkerClient";import{ChunkPropPool} from "./chunkPropPool";import{disposePreparedLayerAssets,type PreparedLayerAssets,} from "./propLayerBuilder";import{QUALITY_LOD_SETTINGS} from "./propLayerConfig";const MAX_CONCURRENT_PROP_WORKERS=3;const FRUSTUM_PAD_M=36;interface InfinitePropChunkRecord{cx:number;cz:number;minX:number;maxX:number;minZ:number;maxZ:number;layers:Float32Array[];isChunkLocal:boolean;}
/** * Bộ stream & phân tầng LOD prop vô hạn theo từng chunk, * gom toàn bộ chunk đang hiển thị về Global Per-Layer Instancing qua ChunkPropPool. */
export class InfinitePropStreamer{private readonly pool:ChunkPropPool;private readonly chunkSize:number;private readonly loadedLayers=new Map<number,PreparedLayerAssets>();private readonly chunkRecords=new Map<string,InfinitePropChunkRecord>();private readonly inFlightChunks=new Set<string>();private readonly missingQueue:Array<{cx:number;cz:number;distSq:number}>=[];private readonly hasActiveTerrainChunk?:(cx:number,cz:number)=>boolean;private readonly frustum=new THREE.Frustum();private readonly projScreenMat=new THREE.Matrix4();private readonly testBox=new THREE.Box3();private readonly camDirBuf=new THREE.Vector3();private readonly lastCamPos=new THREE.Vector3(99999,0,99999);private readonly lastCamDir=new THREE.Vector3(0,0,1);private epoch=0;private disposed=false;private originDirty=true;private lastPcx=0;private lastPcz=0;private lastEvictRadius=6;private lastFogEnd=-9999;public dirty=true;constructor(scene:THREE.Scene,hasActiveTerrainChunk?:(cx:number,cz:number)=>boolean,){this.pool=new ChunkPropPool(scene);this.chunkSize=WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize :64;this.hasActiveTerrainChunk=hasActiveTerrainChunk;}
public hasChunkProps(cx:number,cz:number):boolean{return this.chunkRecords.has(`${cx},${cz}`);}
public getPropRadius(quality:GraphicsQuality):number{const qs=QUALITY_LOD_SETTINGS[quality];return Math.ceil(Math.max(qs.treeFar,qs.rockFar) / this.chunkSize);}
public registerLayer(layerId:number,assets:PreparedLayerAssets,allowShadow:boolean,):void{this.loadedLayers.set(layerId,assets);this.pool.registerLayer(layerId,assets,allowShadow);this.dirty=true;}
public ingestChunkProps(cx:number,cz:number,layers:Float32Array[],_allowShadow:boolean,isChunkLocal:boolean,):void{if (this.disposed) return;const key=`${cx},${cz}`;const minX=cx * this.chunkSize;const minZ=cz * this.chunkSize;this.chunkRecords.set(key,{cx,cz,minX,maxX:minX + this.chunkSize,minZ,maxZ:minZ + this.chunkSize,layers,isChunkLocal,});this.dirty=true;}
public updateOriginOffset():void{this.originDirty=true;this.dirty=true;}
public resetForSeed():void{this.epoch++;this.inFlightChunks.clear();this.chunkRecords.clear();this.pool.beginBatch();this.pool.commitBatches(true,false);this.dirty=true;}
public syncImpostorLighting(lightTint:THREE.Color):void{for (const assets of this.loadedLayers.values()){assets.impostor?.lightTintUniform.value.copy(lightTint);}}
public update(camera:THREE.PerspectiveCamera,focusPos:THREE.Vector3,quality:GraphicsQuality,effectiveFogEnd:number,qualityChanged:boolean,):void{this.lastPcx=Math.floor(focusPos.x / this.chunkSize);this.lastPcz=Math.floor(focusPos.z / this.chunkSize);this.lastEvictRadius=this.getPropRadius(quality) + 2;this.evictAndFill(focusPos,quality);camera.getWorldDirection(this.camDirBuf);const camMovedSq=camera.position.distanceToSquared(this.lastCamPos);const camRotated=this.camDirBuf.dot(this.lastCamDir) < 0.998;const fogChanged=Math.abs(effectiveFogEnd - this.lastFogEnd) > 10;if (!this.dirty&&!this.originDirty&&!qualityChanged&&!fogChanged&&camMovedSq<=9&&!camRotated){return;}
this.dirty=false;this.originDirty=false;this.lastFogEnd=effectiveFogEnd;this.lastCamPos.copy(camera.position);this.lastCamDir.copy(this.camDirBuf);this.rebuildGlobalBatches(camera,quality,effectiveFogEnd,qualityChanged);}
private evictAndFill(focusPos:THREE.Vector3,quality:GraphicsQuality):void{const pcx=Math.floor(focusPos.x / this.chunkSize);const pcz=Math.floor(focusPos.z / this.chunkSize);const propRadius=this.getPropRadius(quality);const evictRadius=propRadius + 2;for (const [key,rec] of this.chunkRecords){const dist=Math.max(Math.abs(rec.cx - pcx),Math.abs(rec.cz - pcz));if (dist > evictRadius){this.chunkRecords.delete(key);this.dirty=true;}}
if (!this.hasActiveTerrainChunk) return;if (this.inFlightChunks.size>=MAX_CONCURRENT_PROP_WORKERS) return;this.missingQueue.length=0;for (let dz=-propRadius;dz<=propRadius;dz++){for (let dx=-propRadius;dx<=propRadius;dx++){const cx=pcx + dx;const cz=pcz + dz;const key=`${cx},${cz}`;if (this.chunkRecords.has(key)||this.inFlightChunks.has(key)) continue;if (!this.hasActiveTerrainChunk(cx,cz)) continue;this.missingQueue.push({cx,cz,distSq:dx * dx + dz * dz});}}
if (this.missingQueue.length===0) return;this.missingQueue.sort((a,b)=>a.distSq - b.distSq);for (let i=0;i < this.missingQueue.length;i++){if (this.inFlightChunks.size>=MAX_CONCURRENT_PROP_WORKERS) break;const{cx,cz}=this.missingQueue[i];const key=`${cx},${cz}`;const taskEpoch=this.epoch;this.inFlightChunks.add(key);void buildChunkPropsInWorker(cx,cz).then((res)=>{if (this.disposed||taskEpoch!==this.epoch) return;this.inFlightChunks.delete(key);if (!res) return;const dist=Math.max(Math.abs(cx - this.lastPcx),Math.abs(cz - this.lastPcz),);if (dist > this.lastEvictRadius) return;this.ingestChunkProps(cx,cz,res.layers,quality!=="low",res.isChunkLocal,);});}}
private rebuildGlobalBatches(camera:THREE.PerspectiveCamera,quality:GraphicsQuality,effectiveFogEnd:number,qualityChanged:boolean,):void{camera.updateMatrixWorld();this.projScreenMat.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse,);this.frustum.setFromProjectionMatrix(this.projScreenMat);const qs=QUALITY_LOD_SETTINGS[quality];const fogCap=Math.max(70,effectiveFogEnd + 22);const treeFar=Math.min(qs.treeFar,fogCap);const rockFar=Math.min(qs.rockFar,fogCap);const treeNear=Math.min(qs.treeNear,treeFar);const rockNear=Math.min(qs.rockNear,rockFar);const detailDist=qs.detailDist > 0 ? Math.min(qs.detailDist,fogCap * 0.8) :0;const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;const camRx=camera.position.x;const camRz=camera.position.z;const planes=this.frustum.planes;const p0=planes[0];const p1=planes[1];const p2=planes[2];const p3=planes[3];const p4=planes[4];const p5=planes[5];this.pool.beginBatch();for (const rec of this.chunkRecords.values()){this.testBox.min.set(rec.minX - ox - FRUSTUM_PAD_M,-60,rec.minZ - oz - FRUSTUM_PAD_M,);this.testBox.max.set(rec.maxX - ox + FRUSTUM_PAD_M,120,rec.maxZ - oz + FRUSTUM_PAD_M,);if (!this.frustum.intersectsBox(this.testBox)) continue;const offsetX=(rec.isChunkLocal ? rec.minX :0) - ox;const offsetZ=(rec.isChunkLocal ? rec.minZ :0) - oz;for (const layerId of this.loadedLayers.keys()){const matrices=rec.layers[layerId];if (!matrices||matrices.length < 16) continue;const count=Math.floor(matrices.length / 16);const isRock=layerId===0||layerId===1;const isTree=layerId===2||layerId===3;const isDetail=layerId>=4;const nearDist=isDetail ? detailDist :isRock ? rockNear :treeNear;const farDist=isDetail ? detailDist :isRock ? rockFar :treeFar;const nearDistSq=nearDist * nearDist;const farDistSq=farDist * farDist;const hasFar=this.pool.hasFarLod(layerId);const margin=isTree ? 24 :isRock ? 7 :4;for (let i=0;i < count;i++){const o=i * 16;const rx=matrices[o + 12] + offsetX;const ry=matrices[o + 13];const rz=matrices[o + 14] + offsetZ;const testY=isTree ? ry + 6 :ry;if (p0.normal.x * rx + p0.normal.y * testY + p0.normal.z * rz + p0.constant < -margin||p1.normal.x * rx + p1.normal.y * testY + p1.normal.z * rz + p1.constant < -margin||p2.normal.x * rx + p2.normal.y * testY + p2.normal.z * rz + p2.constant < -margin||p3.normal.x * rx + p3.normal.y * testY + p3.normal.z * rz + p3.constant < -margin||p4.normal.x * rx + p4.normal.y * testY + p4.normal.z * rz + p4.constant < -margin||p5.normal.x * rx + p5.normal.y * testY + p5.normal.z * rz + p5.constant < -margin){continue;}
const dxInst=rx - camRx;const dzInst=rz - camRz;const dSq=dxInst * dxInst + dzInst * dzInst;if (dSq > farDistSq) continue;const lodKind=dSq<=nearDistSq||!hasFar ? "near" :"far";this.pool.pushSingleInstance(layerId,lodKind,matrices,i,offsetX,offsetZ,);}}}
this.pool.commitBatches(quality!=="low",qualityChanged);}
public dispose():void{this.disposed=true;this.epoch++;this.pool.dispose();for (const assets of this.loadedLayers.values()){disposePreparedLayerAssets(assets);}
this.loadedLayers.clear();this.chunkRecords.clear();this.inFlightChunks.clear();}}
```
### `client_v2/web/src/engine/world/legacyPropGrid.ts` | 7854B | 2026-12-04 13:27:01
```typescript
import * as THREE from "three";import{WORLD_CONFIG} from "../../config/world";import type{GraphicsQuality} from "../../types";import type{IWorldMathEngine} from "../wasmBridge";import{createStaticChunkMesh,disposePreparedLayerAssets,type PreparedLayerAssets,} from "./propLayerBuilder";import{type LayerConfig,QUALITY_LOD_SETTINGS} from "./propLayerConfig";import{type BakedTreeImpostor,createImpostorChunkMesh,} from "./treeImpostorBaker";interface ChunkLayerEntry{layerId:number;near:THREE.InstancedMesh[];far:THREE.Mesh[];}
interface StaticChunkCell{cx:number;cz:number;minX:number;maxX:number;minZ:number;maxZ:number;layers:ChunkLayerEntry[];}
const BOUNDS_PADDING_M=8;function setVisibility(list:THREE.Mesh[],visible:boolean):void{for (const m of list){if (m.visible!==visible) m.visible=visible;}}
/** Chế độ lưới tĩnh 10×10 cho bản đồ đảo cố định (`WORLD_CONFIG.infiniteWorld === false`). */
export class LegacyStaticPropGrid{private readonly scene:THREE.Scene;private readonly math:IWorldMathEngine;private readonly cells:StaticChunkCell[]=[];private readonly impostors:BakedTreeImpostor[]=[];private readonly boundsBuf=new Float32Array(6);constructor(scene:THREE.Scene,math:IWorldMathEngine){this.scene=scene;this.math=math;const gridSize=Math.max(0,math.prop_chunk_grid());if (gridSize<=0) return;const limit=Math.max(1,WORLD_CONFIG.islandLimit);const span=(limit * 2) / gridSize;for (let cz=0;cz < gridSize;cz++){const minZ=cz * span - limit;for (let cx=0;cx < gridSize;cx++){const minX=cx * span - limit;this.cells.push({cx,cz,minX,maxX:minX + span,minZ,maxZ:minZ + span,layers:[],});}}}
public get hasCells():boolean{return this.cells.length > 0;}
public mountLayer(cfg:LayerConfig,assets:PreparedLayerAssets,quality:GraphicsQuality,):boolean{const allowShadow=quality!=="low";const isRock=cfg.layerId===0||cfg.layerId===1;const isDetail=cfg.layerId>=4;const castShadow=allowShadow&&!isDetail;const receiveShadow=allowShadow&&isRock;let mountedChunks=0;for (const cell of this.cells){const count=this.math.chunk_layer_count(cell.cx,cell.cz,cfg.layerId);if (count<=0) continue;const matrixBuf=new Float32Array(count * 16);const written=this.math.write_chunk_layer_matrices(cell.cx,cell.cz,cfg.layerId,matrixBuf);if (written<=0) continue;const chunkBox=new THREE.Box3();if (this.math.get_chunk_layer_bounds(cell.cx,cell.cz,cfg.layerId,this.boundsBuf)){chunkBox.min.set(this.boundsBuf[0],this.boundsBuf[1],this.boundsBuf[2]);chunkBox.max.set(this.boundsBuf[3],this.boundsBuf[4],this.boundsBuf[5]);} else{chunkBox.min.set(cell.minX,-30,cell.minZ);chunkBox.max.set(cell.maxX,60,cell.maxZ);}
const chunkSphere=new THREE.Sphere();chunkBox.getBoundingSphere(chunkSphere);chunkSphere.radius+=BOUNDS_PADDING_M;chunkBox.expandByScalar(BOUNDS_PADDING_M);const nears:THREE.InstancedMesh[]=[];const fars:THREE.Mesh[]=[];for (const sub of assets.subMeshes){const nearInst=createStaticChunkMesh(sub.nearGeom,sub.material,written,matrixBuf,chunkBox,chunkSphere,castShadow,receiveShadow,);this.scene.add(nearInst);nears.push(nearInst);if (!assets.impostor&&sub.farGeom){const farInst=createStaticChunkMesh(sub.farGeom,sub.material,written,matrixBuf,chunkBox,chunkSphere,false,false,);this.scene.add(farInst);fars.push(farInst);}}
if (assets.impostor){const impMesh=createImpostorChunkMesh(assets.impostor,written,matrixBuf,chunkBox,chunkSphere,);this.scene.add(impMesh);fars.push(impMesh);}
cell.layers.push({layerId:cfg.layerId,near:nears,far:fars});mountedChunks++;}
if (mountedChunks===0){disposePreparedLayerAssets(assets);return false;}
if (assets.impostor) this.impostors.push(assets.impostor);return true;}
public syncImpostorLighting(lightTint:THREE.Color):void{for (const imp of this.impostors){imp.lightTintUniform.value.copy(lightTint);}}
public updateLod(camera:THREE.PerspectiveCamera,quality:GraphicsQuality,effectiveFogEnd:number,qualityChanged:boolean,):void{if (qualityChanged){const allowShadow=quality!=="low";for (const cell of this.cells){for (const entry of cell.layers){const isRock=entry.layerId===0||entry.layerId===1;const isDetail=entry.layerId>=4;for (const inst of entry.near){inst.castShadow=allowShadow&&!isDetail;inst.receiveShadow=allowShadow&&isRock;}}}}
const qs=QUALITY_LOD_SETTINGS[quality];const fogCap=Math.max(70,effectiveFogEnd + 22);const treeFar=Math.min(qs.treeFar,fogCap);const rockFar=Math.min(qs.rockFar,fogCap);const treeNear=Math.min(qs.treeNear,treeFar);const rockNear=Math.min(qs.rockNear,rockFar);const detailDist=qs.detailDist > 0 ? Math.min(qs.detailDist,fogCap * 0.8) :0;const camX=camera.position.x;const camZ=camera.position.z;for (const cell of this.cells){const dx=camX < cell.minX ? cell.minX - camX :camX > cell.maxX ? camX - cell.maxX :0;const dz=camZ < cell.minZ ? cell.minZ - camZ :camZ > cell.maxZ ? camZ - cell.maxZ :0;const dist=Math.hypot(dx,dz);for (const entry of cell.layers){const isRock=entry.layerId===0||entry.layerId===1;const isDetail=entry.layerId>=4;const nearDist=isDetail ? detailDist :isRock ? rockNear :treeNear;const farDist=isDetail ? detailDist :isRock ? rockFar :treeFar;if (dist > farDist){setVisibility(entry.near,false);setVisibility(entry.far,false);} else if (dist<=nearDist||entry.far.length===0){setVisibility(entry.near,true);setVisibility(entry.far,false);} else{setVisibility(entry.near,false);setVisibility(entry.far,true);}}}}
public dispose():void{const disposedGeoms=new Set<THREE.BufferGeometry>();const disposedMats=new Set<THREE.Material>();const disposedMaps=new Set<THREE.Texture>();for (const cell of this.cells){for (const entry of cell.layers){for (const m of [...entry.near,...entry.far]){this.scene.remove(m);if (!disposedGeoms.has(m.geometry)){disposedGeoms.add(m.geometry);m.geometry.dispose();}
const mat=m.material as THREE.Material;if (!disposedMats.has(mat)){disposedMats.add(mat);if (mat instanceof THREE.MeshLambertMaterial&&mat.map&&!disposedMaps.has(mat.map)){disposedMaps.add(mat.map);mat.map.dispose();}
mat.dispose();}}}
cell.layers.length=0;}
for (const imp of this.impostors){imp.baseQuad.dispose();imp.renderTarget.dispose();}
this.impostors.length=0;this.cells.length=0;}}
```
### `client_v2/web/src/engine/world/meshCacheDb.ts` | 4034B | 2026-11-30 00:25:52
```typescript
import * as THREE from "three";const DB_NAME="dino-isle-mesh-cache-v1";const DB_VERSION=1;const STORE_NAME="geometries";interface CachedGeometryRecord{positions:Float32Array;normals:Float32Array;uvs:Float32Array;indices:Uint32Array;}
let dbPromise:Promise<IDBDatabase | null> | null=null;function openMeshDb():Promise<IDBDatabase | null>{if (dbPromise) return dbPromise;dbPromise=new Promise((resolve)=>{try{if (typeof indexedDB==="undefined"){resolve(null);return;}
const req=indexedDB.open(DB_NAME,DB_VERSION);req.onupgradeneeded=()=>{if (!req.result.objectStoreNames.contains(STORE_NAME)){req.result.createObjectStore(STORE_NAME);}};req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();dbPromise=null;};resolve(db);};req.onerror=()=>resolve(null);req.onblocked=()=>resolve(null);} catch{resolve(null);}});return dbPromise;}
function toFloat32(attr:THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined,itemSize:number,):Float32Array{if (!attr||attr.count===0) return new Float32Array(0);if (attr instanceof THREE.BufferAttribute&&attr.array instanceof Float32Array){return attr.array;}
const out=new Float32Array(attr.count * itemSize);for (let i=0;i < attr.count;i++){const o=i * itemSize;out[o]=attr.getX(i);if (itemSize>=2) out[o + 1]=attr.getY(i);if (itemSize>=3) out[o + 2]=attr.getZ(i);}
return out;}
export async function getCachedSimplifiedGeometry(cacheKey:string,):Promise<THREE.BufferGeometry | null>{try{const db=await openMeshDb();if (!db) return null;const rec=await new Promise<CachedGeometryRecord | null>((resolve)=>{try{const req=db.transaction(STORE_NAME,"readonly").objectStore(STORE_NAME).get(cacheKey);req.onsuccess=()=>resolve((req.result as CachedGeometryRecord | undefined)??null);req.onerror=()=>resolve(null);} catch{resolve(null);}});if (!rec||!(rec.positions instanceof Float32Array)||!(rec.indices instanceof Uint32Array)||rec.positions.length===0||rec.indices.length===0) return null;const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.BufferAttribute(rec.positions,3));if (rec.normals instanceof Float32Array&&rec.normals.length > 0){geom.setAttribute("normal",new THREE.BufferAttribute(rec.normals,3));}
if (rec.uvs instanceof Float32Array&&rec.uvs.length > 0){geom.setAttribute("uv",new THREE.BufferAttribute(rec.uvs,2));}
geom.setIndex(new THREE.BufferAttribute(rec.indices,1));geom.computeBoundingSphere();geom.computeBoundingBox();return geom;} catch{return null;}}
export async function saveCachedSimplifiedGeometry(cacheKey:string,geom:THREE.BufferGeometry,):Promise<void>{try{const db=await openMeshDb();if (!db) return;const positions=toFloat32(geom.getAttribute("position"),3);const idxAttr=geom.getIndex();if (positions.length===0||!idxAttr||idxAttr.count===0) return;const rawIdx=idxAttr.array;const record:CachedGeometryRecord={positions,normals:toFloat32(geom.getAttribute("normal"),3),uvs:toFloat32(geom.getAttribute("uv"),2),indices:rawIdx instanceof Uint32Array ? rawIdx :new Uint32Array(rawIdx),};await new Promise<void>((resolve)=>{try{const tx=db.transaction(STORE_NAME,"readwrite");tx.objectStore(STORE_NAME).put(record,cacheKey);tx.oncomplete=()=>resolve();tx.onerror=()=>resolve();tx.onabort=()=>resolve();} catch{resolve();}});} catch{/* Bỏ qua nếu trình duyệt chặn IndexedDB */}}
```
### `client_v2/web/src/engine/world/meshSimplify.ts` | 6457B | 2026-12-05 08:22:00
```typescript
import * as THREE from "three";import type{IWorldMathEngine} from "../wasmBridge";import{simplifyMeshInWorker} from "../workers/wasmWorkerClient";import{getCachedSimplifiedGeometry,saveCachedSimplifiedGeometry,} from "./meshCacheDb";export function disposeUnusedStandardMaps(mat:THREE.Material | THREE.Material[],):void{const list=Array.isArray(mat) ? mat :[mat];for (const m of list){if (!(m instanceof THREE.MeshStandardMaterial)) continue;const baseMap=m.map;if (m.normalMap&&m.normalMap!==baseMap) m.normalMap.dispose();if (m.roughnessMap&&m.roughnessMap!==baseMap) m.roughnessMap.dispose();if (m.metalnessMap&&m.metalnessMap!==baseMap) m.metalnessMap.dispose();if (m.aoMap&&m.aoMap!==baseMap) m.aoMap.dispose();if (m.bumpMap&&m.bumpMap!==baseMap) m.bumpMap.dispose();m.dispose();}}
export function getGeometryTriangleCount(geom:THREE.BufferGeometry):number{const pos=geom.getAttribute("position");if (!pos) return 0;return geom.index ? Math.floor(geom.index.count / 3) :Math.floor(pos.count / 3);}
function copyFloat32Attr(src:THREE.BufferGeometry,name:string,itemSize:2 | 3,):THREE.BufferAttribute | null{const attr=src.getAttribute(name);if (!attr||attr.count===0) return null;const arr=new Float32Array(attr.count * itemSize);for (let i=0;i < attr.count;i++){const o=i * itemSize;arr[o]=attr.getX(i);arr[o + 1]=attr.getY(i);if (itemSize===3) arr[o + 2]=attr.getZ(i);}
return new THREE.BufferAttribute(arr,itemSize);}
/** Giải nén hình học lượng tử hóa (KHR_mesh_quantization / InterleavedBuffer) sang Float32Array chuẩn. */
export function cloneAsFloat32Geometry(src:THREE.BufferGeometry,):THREE.BufferGeometry{const geom=new THREE.BufferGeometry();const pos=copyFloat32Attr(src,"position",3);if (pos) geom.setAttribute("position",pos);const norm=copyFloat32Attr(src,"normal",3);if (norm) geom.setAttribute("normal",norm);const uv=copyFloat32Attr(src,"uv",2);if (uv) geom.setAttribute("uv",uv);if (src.index){geom.setIndex(src.index.clone());}
return geom;}
function extractRawMeshBuffers(srcGeom:THREE.BufferGeometry):{positions:Float32Array;normals:Float32Array;uvs:Float32Array;indices:Uint32Array;} | null{const posAttr=srcGeom.getAttribute("position");if (!posAttr||posAttr.count===0) return null;const normAttr=srcGeom.getAttribute("normal");const uvAttr=srcGeom.getAttribute("uv");const vertCount=posAttr.count;const positions=new Float32Array(vertCount * 3);const normals=normAttr ? new Float32Array(vertCount * 3) :new Float32Array(0);const uvs=uvAttr ? new Float32Array(vertCount * 2) :new Float32Array(0);for (let i=0;i < vertCount;i++){const o3=i * 3;positions[o3]=posAttr.getX(i);positions[o3 + 1]=posAttr.getY(i);positions[o3 + 2]=posAttr.getZ(i);if (normAttr){normals[o3]=normAttr.getX(i);normals[o3 + 1]=normAttr.getY(i);normals[o3 + 2]=normAttr.getZ(i);}
if (uvAttr){const o2=i * 2;uvs[o2]=uvAttr.getX(i);uvs[o2 + 1]=uvAttr.getY(i);}}
let indices:Uint32Array;if (srcGeom.index){const raw=srcGeom.index.array;indices=new Uint32Array(raw.length);for (let i=0;i < raw.length;i++) indices[i]=raw[i];} else{indices=new Uint32Array(vertCount);for (let i=0;i < vertCount;i++) indices[i]=i;}
return{positions,normals,uvs,indices};}
function buildGeometryFromBuffers(outPos:Float32Array,outNorm:Float32Array,outUv:Float32Array,outIdx:Uint32Array,):THREE.BufferGeometry{const outGeom=new THREE.BufferGeometry();outGeom.setAttribute("position",new THREE.BufferAttribute(outPos,3));if (outNorm.length > 0){outGeom.setAttribute("normal",new THREE.BufferAttribute(outNorm,3));}
if (outUv.length > 0){outGeom.setAttribute("uv",new THREE.BufferAttribute(outUv,2));}
outGeom.setIndex(new THREE.BufferAttribute(outIdx,1));outGeom.computeBoundingSphere();outGeom.computeBoundingBox();return outGeom;}
export function simplifyGeometryWithWasm(math:IWorldMathEngine,srcGeom:THREE.BufferGeometry,targetTris:number,alphaMask:boolean,):THREE.BufferGeometry{const origTris=getGeometryTriangleCount(srcGeom);if (!math.hasMeshOpt||origTris<=targetTris||targetTris<=0){return srcGeom;}
const raw=extractRawMeshBuffers(srcGeom);if (!raw) return srcGeom;const outTris=math.simplify_env_mesh(raw.positions,raw.normals,raw.uvs,raw.indices,targetTris,alphaMask,);if (outTris<=0) return srcGeom;const outPos=math.take_opt_positions();const outNorm=math.take_opt_normals();const outUv=math.take_opt_uvs();const outIdx=math.take_opt_indices();if (outPos.length===0||outIdx.length===0) return srcGeom;return buildGeometryFromBuffers(outPos,outNorm,outUv,outIdx);}
/** Rút gọn hình học trong Web Worker ngoài Main Thread + lưu đệm IndexedDB. */
export async function simplifyGeometryCached(math:IWorldMathEngine,srcGeom:THREE.BufferGeometry,cacheKey:string,targetTris:number,alphaMask:boolean,):Promise<THREE.BufferGeometry>{const origTris=getGeometryTriangleCount(srcGeom);if (origTris<=targetTris||targetTris<=0){return srcGeom;}
const cached=await getCachedSimplifiedGeometry(cacheKey);if (cached) return cached;let simplified:THREE.BufferGeometry | null=null;if (math.hasMeshOpt){const raw=extractRawMeshBuffers(srcGeom);if (raw){const workerRes=await simplifyMeshInWorker(raw.positions,raw.normals,raw.uvs,raw.indices,targetTris,alphaMask,);if (workerRes){simplified=buildGeometryFromBuffers(workerRes.positions,workerRes.normals,workerRes.uvs,workerRes.indices,);}}}
if (!simplified){simplified=simplifyGeometryWithWasm(math,srcGeom,targetTris,alphaMask);}
if (simplified!==srcGeom){void saveCachedSimplifiedGeometry(cacheKey,simplified);}
return simplified;}
```
### `client_v2/web/src/engine/world/nightFireflies.ts` | 8375B | 2026-12-04 21:12:01
```typescript
import * as THREE from "three";import{attribute,clamp,cos,float,length,mix,positionLocal,pow,sin,uniform,uv,vec2,vec3,} from "three/tsl";import{MeshBasicNodeMaterial} from "three/webgpu";import{WORLD_CONFIG} from "../../config/world";import type{GraphicsQuality} from "../../types";import{floatingOrigin} from "../floatingOrigin";import type{IWorldMathEngine} from "../wasmBridge";const FIELD_SPAN=56;const MAX_FIREFLIES=150;const QUALITY_COUNTS:Record<GraphicsQuality,number>={low:55,medium:95,high:MAX_FIREFLIES,};const R2_A1=0.7548776662466927;const R2_A2=0.5698402909980532;/** * Hệ thống đom đóm & bào tử phát sáng sinh học ban đêm (1 Draw Call, 0% CPU ban ngày). * Chạy 100% trên GPU bằng NodeMaterial TSL + AdditiveBlending. */
export class NightFirefliesSystem{private readonly scene:THREE.Scene;private readonly math:IWorldMathEngine;private readonly geom:THREE.InstancedBufferGeometry;private readonly mat:MeshBasicNodeMaterial;private readonly mesh:THREE.Mesh;private readonly uTime=uniform(0);private readonly uNightAlpha=uniform(0);private readonly uCamRight=uniform(new THREE.Vector3(1,0,0));private readonly uCamUp=uniform(new THREE.Vector3(0,1,0));private readonly baseX=new Float32Array(MAX_FIREFLIES);private readonly baseZ=new Float32Array(MAX_FIREFLIES);private readonly worldX=new Float64Array(MAX_FIREFLIES);private readonly worldY=new Float32Array(MAX_FIREFLIES);private readonly worldZ=new Float64Array(MAX_FIREFLIES);private readonly posSize=new Float32Array(MAX_FIREFLIES * 4);private readonly posAttr:THREE.InstancedBufferAttribute;private lastWrapX=99999;private lastWrapZ=99999;private lastQuality:GraphicsQuality | null=null;private forceInvalidate=false;constructor(scene:THREE.Scene,math:IWorldMathEngine){this.scene=scene;this.math=math;const quad=new THREE.PlaneGeometry(1,1);this.geom=new THREE.InstancedBufferGeometry();this.geom.index=quad.index;this.geom.setAttribute("position",quad.getAttribute("position"));this.geom.setAttribute("uv",quad.getAttribute("uv"));this.geom.instanceCount=QUALITY_COUNTS.low;const meta=new Float32Array(MAX_FIREFLIES * 3);for (let i=0;i < MAX_FIREFLIES;i++){const u=(0.5 + i * R2_A1) % 1;const v=(0.5 + i * R2_A2) % 1;this.baseX[i]=(u - 0.5) * FIELD_SPAN;this.baseZ[i]=(v - 0.5) * FIELD_SPAN;const size=0.24 + ((i * 29) % 100) * 0.0026; // kích thước 0.24m..0.50m
this.worldX[i]=Number.NaN;this.worldY[i]=0;this.worldZ[i]=Number.NaN;this.posSize[i * 4]=Number.NaN;this.posSize[i * 4 + 1]=0;this.posSize[i * 4 + 2]=Number.NaN;this.posSize[i * 4 + 3]=size;meta[i * 3]=((i * 3.17) % (Math.PI * 2)); // phase
meta[i * 3 + 1]=0.9 + ((i * 53) % 100) * 0.014; // tốc độ bay/chớp
meta[i * 3 + 2]=((i * 71) % 100) / 100; // pha màu vàng-lục / ngọc
}
this.posAttr=new THREE.InstancedBufferAttribute(this.posSize,4);this.posAttr.setUsage(THREE.DynamicDrawUsage);const metaAttr=new THREE.InstancedBufferAttribute(meta,3);metaAttr.setUsage(THREE.StaticDrawUsage);this.geom.setAttribute("aFlyPosSize",this.posAttr);this.geom.setAttribute("aFlyMeta",metaAttr);const aPos=attribute("aFlyPosSize","vec4");const aMeta=attribute("aFlyMeta","vec3");const t=this.uTime.mul(aMeta.y).add(aMeta.x);const drift=vec3(sin(t.mul(0.85)).mul(1.15),sin(t.mul(1.35)).mul(0.55),cos(t.mul(0.78)).mul(1.15),);const pulse=sin(t.mul(2.4)).mul(0.4).add(0.6);const size=aPos.w.mul(float(0.75).add(pulse.mul(0.35)));const center=aPos.xyz.add(drift);const worldPos=center.add(this.uCamRight.mul(positionLocal.x.mul(size))).add(this.uCamUp.mul(positionLocal.y.mul(size)));const distCenter=length(uv().sub(vec2(0.5,0.5))).mul(2.0);const softGlow=pow(clamp(float(1.0).sub(distCenter),0.0,1.0),float(2.4));const glowColor=mix(vec3(0.65,0.96,0.35),vec3(1.0,0.88,0.38),aMeta.z);this.mat=new MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true,toneMapped:false,});this.mat.positionNode=worldPos;this.mat.colorNode=glowColor.mul(1.35);this.mat.opacityNode=softGlow.mul(pulse).mul(this.uNightAlpha);this.mesh=new THREE.Mesh(this.geom,this.mat);this.mesh.visible=false;this.mesh.frustumCulled=false;this.mesh.matrixAutoUpdate=false;this.mesh.updateMatrix();this.mesh.renderOrder=6;this.scene.add(this.mesh);}
private syncRenderBuffer(count:number):void{const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;for (let i=0;i < count;i++){const o=i * 4;this.posSize[o]=this.worldX[i] - ox;this.posSize[o + 1]=this.worldY[i];this.posSize[o + 2]=this.worldZ[i] - oz;}
this.posAttr.clearUpdateRanges();this.posAttr.addUpdateRange(0,count * 4);this.posAttr.needsUpdate=true;}
private wrapFieldAround(cx:number,cz:number,count:number,forceAll:boolean):void{const infinite=WORLD_CONFIG.infiniteWorld;const islandLim=WORLD_CONFIG.islandLimit - 8;let changed=false;for (let i=0;i < count;i++){const bx=this.baseX[i];const bz=this.baseZ[i];const wx=bx + Math.round((cx - bx) / FIELD_SPAN) * FIELD_SPAN;const wz=bz + Math.round((cz - bz) / FIELD_SPAN) * FIELD_SPAN;if (!forceAll&&this.worldX[i]===wx&&this.worldZ[i]===wz){continue;}
changed=true;this.worldX[i]=wx;this.worldZ[i]=wz;if (!infinite&&(Math.abs(wx) > islandLim||Math.abs(wz) > islandLim)){this.worldY[i]=-30;continue;}
const gy=this.math.get_entity_ground_height(wx,wz);const floatH=0.75 + ((i * 43) % 100) * 0.028; // lơ lửng cao 0.75m .. 3.55m
this.worldY[i]=gy + floatH;}
if (changed){this.syncRenderBuffer(count);}}
public invalidate():void{this.forceInvalidate=true;this.lastWrapX=99999;this.lastWrapZ=99999;}
public invalidateOrigin():void{if (this.lastQuality&&this.mesh.visible){this.syncRenderBuffer(QUALITY_COUNTS[this.lastQuality]);} else{this.forceInvalidate=true;}}
public update(elapsed:number,focusPos:THREE.Vector3,camera:THREE.PerspectiveCamera,dayFactor:number,stormBlend:number,quality:GraphicsQuality,):void{const nightAlpha=Math.max(0,Math.min(0.95,(1 - dayFactor * 2.0) * (1 - stormBlend * 0.85)),);if (nightAlpha<=0.02){this.mesh.visible=false;return;}
this.mesh.visible=true;const activeCount=QUALITY_COUNTS[quality];const qualityChanged=quality!==this.lastQuality;if (qualityChanged){this.lastQuality=quality;this.geom.instanceCount=activeCount;}
const dx=focusPos.x - this.lastWrapX;const dz=focusPos.z - this.lastWrapZ;const forceAll=this.forceInvalidate||qualityChanged;if (forceAll||dx * dx + dz * dz > 16){this.forceInvalidate=false;this.lastWrapX=focusPos.x;this.lastWrapZ=focusPos.z;this.wrapFieldAround(focusPos.x,focusPos.z,activeCount,forceAll);}
const e=camera.matrixWorld.elements;this.uCamRight.value.set(e[0],e[1],e[2]);this.uCamUp.value.set(e[4],e[5],e[6]);this.uTime.value=elapsed;this.uNightAlpha.value=nightAlpha;}
public dispose():void{this.scene.remove(this.mesh);this.geom.dispose();this.mat.dispose();}}
```
### `client_v2/web/src/engine/world/proceduralIbl.ts` | 5104B | 2026-12-04 21:01:52
```typescript
import * as THREE from "three";import{clamp,float,max,mix,positionLocal,pow,uniform} from "three/tsl";import{MeshBasicNodeMaterial,PMREMGenerator} from "three/webgpu";import type{GraphicsQuality} from "../../types";import type{GameRenderer} from "../rendererFactory";type PmremTarget=ReturnType<PMREMGenerator["fromScene"]>;/** * Nướng bản đồ môi trường PMREM thủ tục từ bầu trời & mặt trời/trăng cho ánh sáng PBR da khủng long. * Tự động tắt trên `low`, throttle tối thiểu 2.5s ở `medium`/`high` và tái sử dụng RenderTarget sạch sẽ. */
export class ProceduralSkyIbl{private readonly scene:THREE.Scene;private readonly renderer:GameRenderer;private readonly pmrem:PMREMGenerator;private readonly iblScene:THREE.Scene;private readonly domeGeom:THREE.SphereGeometry;private readonly domeMat:MeshBasicNodeMaterial;private readonly discGeom:THREE.SphereGeometry;private readonly discMat:THREE.MeshBasicMaterial;private readonly celestialDisc:THREE.Mesh;private readonly uSkyHorizon=uniform(new THREE.Color(0.56,0.72,0.8));private readonly uSkyZenith=uniform(new THREE.Color(0.18,0.42,0.72));private readonly uGroundBounce=uniform(new THREE.Color(0.14,0.18,0.13));private target:PmremTarget | null=null;private lastBakeAt=-999;private lastDay=-1;private lastStorm=-1;private lastNv=false;private disposed=false;constructor(scene:THREE.Scene,renderer:GameRenderer){this.scene=scene;this.renderer=renderer;this.pmrem=new PMREMGenerator(renderer);this.iblScene=new THREE.Scene();this.domeGeom=new THREE.SphereGeometry(12,16,10);const yNorm=positionLocal.y.div(12.0);const upperT=pow(max(clamp(yNorm,0.0,1.0),float(0.0001)),float(0.65));const groundT=clamp(yNorm.negate().mul(2.4),0.0,1.0);const skyGrad=mix(this.uSkyHorizon,this.uSkyZenith,upperT);this.domeMat=new MeshBasicNodeMaterial({side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false,});this.domeMat.colorNode=mix(skyGrad,this.uGroundBounce,groundT);this.iblScene.add(new THREE.Mesh(this.domeGeom,this.domeMat));this.discGeom=new THREE.SphereGeometry(1.15,8,6);this.discMat=new THREE.MeshBasicMaterial({color:0xfff5d1,fog:false,toneMapped:false,});this.celestialDisc=new THREE.Mesh(this.discGeom,this.discMat);this.iblScene.add(this.celestialDisc);}
public update(quality:GraphicsQuality,dayFactor:number,stormBlend:number,nightVision:boolean,skyHorizon:THREE.Color,skyZenith:THREE.Color,sunColor:THREE.Color,sunDir:THREE.Vector3,elapsed:number,):void{if (this.disposed) return;if (quality==="low"){if (this.scene.environment!==null){this.scene.environment=null;}
this.scene.environmentIntensity=0;return;}
if (this.target!==null&&this.scene.environment!==this.target.texture){this.scene.environment=this.target.texture;}
const day=Math.max(0,Math.min(1,dayFactor));const storm=Math.max(0,Math.min(1,stormBlend));const baseInt=0.28 + (0.72 - 0.28) * day;this.scene.environmentIntensity=baseInt * (1 - storm * 0.35) * (nightVision ? 1.15 :1.0);const needsInitial=this.target===null;const minIntervalElapsed=elapsed - this.lastBakeAt>=2.5;const changed=Math.abs(day - this.lastDay)>=0.06||Math.abs(storm - this.lastStorm)>=0.12||nightVision!==this.lastNv;if (!needsInitial&&!(minIntervalElapsed&&changed)){return;}
if (!this.renderer.hasInitialized()){return;}
this.uSkyHorizon.value.copy(skyHorizon);this.uSkyZenith.value.copy(skyZenith);this.uGroundBounce.value.copy(skyHorizon).multiplyScalar(0.32).offsetHSL(0,-0.05,0.04 + 0.05 * day);this.celestialDisc.position.copy(sunDir).normalize().multiplyScalar(8.5);const orbScale=0.7 + 0.8 * day;this.discMat.color.copy(sunColor).multiplyScalar(orbScale * (1 - storm * 0.65));const prevTarget=this.target;const nextTarget=this.pmrem.fromScene(this.iblScene,0.04,0.1,30,{renderTarget:prevTarget,});if (prevTarget&&prevTarget!==nextTarget){prevTarget.dispose();}
this.target=nextTarget;this.scene.environment=nextTarget.texture;this.lastBakeAt=elapsed;this.lastDay=day;this.lastStorm=storm;this.lastNv=nightVision;}
public dispose():void{this.disposed=true;if (this.target&&this.scene.environment===this.target.texture){this.scene.environment=null;}
this.target?.dispose();this.target=null;this.pmrem.dispose();this.domeGeom.dispose();this.domeMat.dispose();this.discGeom.dispose();this.discMat.dispose();}}
```
### `client_v2/web/src/engine/world/propInstancer.ts` | 7448B | 2026-12-04 23:43:54
```typescript
import * as THREE from "three";import type{GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";import{WORLD_CONFIG} from "../../config/world";import type{GraphicsQuality} from "../../types";import type{GameRenderer} from "../rendererFactory";import type{IWorldMathEngine} from "../wasmBridge";import{GpuPropCuller} from "./gpuPropCuller";import{InfinitePropStreamer} from "./infinitePropStreamer";import{LegacyStaticPropGrid} from "./legacyPropGrid";import{disposePreparedLayerAssets,type PreparedLayerAssets,prepareLayerSubMeshes,} from "./propLayerBuilder";import{type LayerConfig,PROP_LAYER_CONFIGS} from "./propLayerConfig";export class PropInstancer{private readonly math:IWorldMathEngine;private readonly loader:GLTFLoader;private readonly renderer:GameRenderer;private readonly gpuCuller:GpuPropCuller | null=null;private readonly legacyGrid:LegacyStaticPropGrid | null=null;private readonly infiniteStreamer:InfinitePropStreamer | null=null;private readonly timers:number[]=[];private disposed=false;private layersStarted=false;private canLoadLayers=false;private dirty=true;private lastQuality:GraphicsQuality;private lastFogEnd=-9999;private readonly lastCamPos=new THREE.Vector3(99999,0,99999);private readonly lastFocusPos=new THREE.Vector3(99999,0,99999);private lastFocusCx=Number.NaN;private lastFocusCz=Number.NaN;private readonly chunkSize:number;constructor(scene:THREE.Scene,math:IWorldMathEngine,loader:GLTFLoader,renderer:GameRenderer,initialQuality:GraphicsQuality,hasActiveTerrainChunk?:(cx:number,cz:number)=>boolean,){this.math=math;this.loader=loader;this.renderer=renderer;this.lastQuality=initialQuality;this.chunkSize=WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize :64;if (WORLD_CONFIG.infiniteWorld){this.infiniteStreamer=new InfinitePropStreamer(scene,hasActiveTerrainChunk);this.canLoadLayers=true;return;}
const isWebGpu=(renderer as unknown as{backend?:{isWebGPUBackend?:boolean}}).backend?.isWebGPUBackend===true;if (isWebGpu&&math.hasGpuExports){this.gpuCuller=new GpuPropCuller(scene,math,renderer,initialQuality);console.log("[Props] Bật GPU-Driven Compute Culling + Terrain Horizon Occlusion (WebGPU).");this.canLoadLayers=true;return;}
this.legacyGrid=new LegacyStaticPropGrid(scene,math);if (this.legacyGrid.hasCells){this.canLoadLayers=true;}}
public getPropRadius(quality:GraphicsQuality):number{return this.infiniteStreamer?.getPropRadius(quality)??0;}
public hasChunkProps(cx:number,cz:number):boolean{return this.infiniteStreamer?.hasChunkProps(cx,cz)??false;}
public markDirty():void{this.dirty=true;}
public startLoadingLayers():void{if (this.disposed||this.layersStarted||!this.canLoadLayers) return;this.layersStarted=true;void this.loadLayersSequentially();}
private async loadLayersSequentially():Promise<void>{for (const cfg of PROP_LAYER_CONFIGS){if (this.disposed) return;await this.loadLayer(cfg);if (this.disposed) return;await new Promise<void>((resolve)=>{const id=window.setTimeout(resolve,150);this.timers.push(id);});}}
private async loadLayer(cfg:LayerConfig):Promise<void>{if (!WORLD_CONFIG.infiniteWorld&&this.math.layer_capacity(cfg.layerId)<=0){return;}
let assets:PreparedLayerAssets={subMeshes:[],impostor:null};try{const gltf=await this.loader.loadAsync(cfg.url);if (this.disposed) return;assets=await prepareLayerSubMeshes(gltf.scene,cfg,this.math,this.renderer,()=>this.disposed,);if (this.disposed||assets.subMeshes.length===0){disposePreparedLayerAssets(assets);return;}
if (this.infiniteStreamer){this.infiniteStreamer.registerLayer(cfg.layerId,assets,this.lastQuality!=="low",);return;}
if (this.gpuCuller){if (!this.gpuCuller.mountLayer(cfg.layerId,assets)){disposePreparedLayerAssets(assets);}
return;}
if (this.legacyGrid?.mountLayer(cfg,assets,this.lastQuality)){this.dirty=true;}} catch (err){disposePreparedLayerAssets(assets);console.warn(`[PropInstancer] Không tải được ${cfg.url}:`,err);}}
public ingestChunkProps(cx:number,cz:number,layers:Float32Array[],isChunkLocal:boolean,):void{this.infiniteStreamer?.ingestChunkProps(cx,cz,layers,this.lastQuality!=="low",isChunkLocal,);}
public updateOriginOffset():void{this.infiniteStreamer?.updateOriginOffset();}
public resetForSeed():void{this.infiniteStreamer?.resetForSeed();this.dirty=true;}
public syncImpostorLighting(lightTint:THREE.Color):void{this.gpuCuller?.syncImpostorLighting(lightTint);this.legacyGrid?.syncImpostorLighting(lightTint);this.infiniteStreamer?.syncImpostorLighting(lightTint);}
public update(camera:THREE.PerspectiveCamera,focusPos:THREE.Vector3,quality:GraphicsQuality,effectiveFogEnd:number,):void{if (this.gpuCuller){this.gpuCuller.update(camera,quality,effectiveFogEnd);return;}
const qualityChanged=quality!==this.lastQuality;this.lastQuality=quality;if (this.infiniteStreamer){this.infiniteStreamer.update(camera,focusPos,quality,effectiveFogEnd,qualityChanged,);return;}
const pcx=Math.floor(focusPos.x / this.chunkSize);const pcz=Math.floor(focusPos.z / this.chunkSize);const chunkChanged=pcx!==this.lastFocusCx||pcz!==this.lastFocusCz;const fogChanged=Math.abs(effectiveFogEnd - this.lastFogEnd) > 10;const camMovedSq=camera.position.distanceToSquared(this.lastCamPos);const focusMovedSq=focusPos.distanceToSquared(this.lastFocusPos);if (!this.dirty&&!chunkChanged&&!qualityChanged&&!fogChanged&&camMovedSq<=16&&focusMovedSq<=16){return;}
this.dirty=false;this.lastFogEnd=effectiveFogEnd;this.lastCamPos.copy(camera.position);this.lastFocusPos.copy(focusPos);this.lastFocusCx=pcx;this.lastFocusCz=pcz;if (this.legacyGrid?.hasCells){this.legacyGrid.updateLod(camera,quality,effectiveFogEnd,qualityChanged);}}
public dispose():void{this.disposed=true;for (const id of this.timers) window.clearTimeout(id);this.timers.length=0;this.gpuCuller?.dispose();this.legacyGrid?.dispose();this.infiniteStreamer?.dispose();}}
```
### `client_v2/web/src/engine/world/propLayerBuilder.ts` | 10183B | 2026-12-05 08:22:01
```typescript
import * as THREE from "three";import{float,mix,modelWorldMatrix,normalLocal,texture,transformNormalToView,uniform,varying,vec3,} from "three/tsl";import{MeshLambertNodeMaterial} from "three/webgpu";import type{GameRenderer} from "../rendererFactory";import type{IWorldMathEngine} from "../wasmBridge";import{cloneAsFloat32Geometry,disposeUnusedStandardMaps,getGeometryTriangleCount,simplifyGeometryCached,} from "./meshSimplify";import type{LayerConfig} from "./propLayerConfig";import{bindShadowMaterial} from "./shadowCascades";import{type BakedTreeImpostor,bakeTreeImpostor,type PropMaterialSource,} from "./treeImpostorBaker";export type PropRenderMaterial=| THREE.MeshLambertMaterial
| MeshLambertNodeMaterial;export interface PreparedSubMesh{nearGeom:THREE.BufferGeometry;farGeom:THREE.BufferGeometry | null;material:PropRenderMaterial;farMaterial:PropRenderMaterial | null;}
export interface PreparedLayerAssets{subMeshes:PreparedSubMesh[];impostor:BakedTreeImpostor | null;}
const EXCLUDED_KEYWORDS=["human","man","person","character","figure","scale","ref","dummy","mannequin",];function isExcludedMesh(name:string):boolean{const low=name.toLowerCase();return EXCLUDED_KEYWORDS.some((k)=>low.includes(k));}
const uFoliageNightLift=uniform(new THREE.Color(0,0,0));/** Đồng bộ độ nâng sáng ban đêm cho tán lá/bụi dương xỉ/cỏ dại để không bị đen kịt lúc 20:00–04:00. */
export function syncFoliageNightLift(dayFactor:number,nvStrength:number,):void{if (dayFactor>=0.7&&nvStrength<=0.01){uFoliageNightLift.value.setRGB(0,0,0);return;}
const nightT=Math.max(0,Math.min(1,(0.7 - dayFactor) / 0.55));const r=0.14 * nightT + 0.08 * nvStrength;const g=0.21 * nightT + 0.24 * nvStrength;const b=0.28 * nightT + 0.16 * nvStrength;uFoliageNightLift.value.setRGB(r,g,b);}
function createPropMaterial(color:THREE.Color,map:THREE.Texture | null,side:THREE.Side,alphaCutoff:number,useLeafMask:boolean,softFoliageShading:boolean,):PropRenderMaterial{if (!softFoliageShading){const lambert=new THREE.MeshLambertMaterial({color:color.clone(),map,side,});if (useLeafMask&&map){lambert.alphaTest=alphaCutoff;lambert.transparent=false;}
bindShadowMaterial(lambert);return lambert;}
// Nâng pháp tuyến lá/bụi hướng lên trời để mặt dưới tán lá không bị tối đen trên DoubleSide
const mat=new MeshLambertNodeMaterial({color:color.clone(),map,side,alphaTest:useLeafMask&&map ? alphaCutoff :0,transparent:false,fog:true,toneMapped:true,});const worldNormal=normalLocal.transformDirection(modelWorldMatrix);const foliageNormal=mix(worldNormal,vec3(0.0,1.0,0.0),float(0.65));mat.normalNode=transformNormalToView(varying(foliageNormal)).normalize();const uTint=uniform(color.clone());const colorSample=map ? texture(map).rgb.mul(uTint.rgb) :uTint.rgb;mat.emissiveNode=colorSample.mul(uFoliageNightLift.rgb);return mat;}
export function disposePreparedLayerAssets(assets:PreparedLayerAssets):void{const mats=new Set<THREE.Material>();const maps=new Set<THREE.Texture>();const collectDispose=(mat:PropRenderMaterial | null | undefined)=>{if (!mat||mats.has(mat)) return;mats.add(mat);if ("map" in mat&&mat.map&&!maps.has(mat.map)){maps.add(mat.map);mat.map.dispose();}
mat.dispose();};for (const item of assets.subMeshes){item.nearGeom.dispose();item.farGeom?.dispose();collectDispose(item.material);collectDispose(item.farMaterial);}
if (assets.impostor){assets.impostor.material.dispose();assets.impostor.renderTarget.dispose();assets.impostor.baseQuad.dispose();}}
export function createStaticChunkMesh(geometry:THREE.BufferGeometry,material:THREE.Material,count:number,matrices:Float32Array,box:THREE.Box3,sphere:THREE.Sphere,castShadow:boolean,receiveShadow:boolean,):THREE.InstancedMesh{const inst=new THREE.InstancedMesh(geometry,material,count);(inst.instanceMatrix.array as Float32Array).set(matrices.subarray(0,count * 16));inst.count=count;inst.instanceMatrix.setUsage(THREE.StaticDrawUsage);inst.instanceMatrix.needsUpdate=true;inst.matrixAutoUpdate=false;inst.updateMatrix();inst.boundingBox=box.clone();inst.boundingSphere=sphere.clone();inst.frustumCulled=true;inst.castShadow=castShadow;inst.receiveShadow=receiveShadow;inst.visible=false;return inst;}
export async function prepareLayerSubMeshes(gltfScene:THREE.Group,cfg:LayerConfig,math:IWorldMathEngine,renderer:GameRenderer,isDisposed:()=>boolean,):Promise<PreparedLayerAssets>{gltfScene.updateMatrixWorld(true);const keptMeshes:THREE.Mesh[]=[];gltfScene.traverse((obj)=>{if (!(obj instanceof THREE.Mesh)||!obj.geometry) return;if (isExcludedMesh(obj.name)||isExcludedMesh(obj.parent?.name||"")) return;const srcMat=Array.isArray(obj.material) ? obj.material[0] :obj.material;if ((srcMat instanceof THREE.MeshStandardMaterial&&!srcMat.map)||(cfg.maxSubMeshes&&keptMeshes.length>=cfg.maxSubMeshes)){disposeUnusedStandardMaps(obj.material);obj.geometry.dispose();return;}
keptMeshes.push(obj);});const anchorBox=new THREE.Box3();const trunkBox=new THREE.Box3();let hasTrunkBox=false;for (const obj of keptMeshes){const box=new THREE.Box3().setFromObject(obj);anchorBox.union(box);if (cfg.layerId===2&&obj.name.toLowerCase().includes("tree")){trunkBox.union(box);hasTrunkBox=true;}}
let offsetX=0;let offsetY=0;let offsetZ=0;// Giữ nguyên gốc X/Z = 0 cho spruce_tree.glb để thân cây chính khớp 100% tâm va chạm; vẫn căn đáy Y=0 nếu min.y > 0.001
if (cfg.layerId===2&&!anchorBox.isEmpty()){if (anchorBox.min.y > 0.001){offsetY=-anchorBox.min.y;}} else if (cfg.layerId!==2&&!anchorBox.isEmpty()){const refBox=hasTrunkBox ? trunkBox :anchorBox;offsetX=- (refBox.min.x + refBox.max.x) * 0.5;offsetZ=- (refBox.min.z + refBox.max.z) * 0.5;offsetY=-refBox.min.y;}
const isRockLayer=cfg.layerId===0||cfg.layerId===1;const isTreeLayer=cfg.layerId===2||cfg.layerId===3;const subMeshes:PreparedSubMesh[]=[];for (let meshIdx=0;meshIdx < keptMeshes.length;meshIdx++){const obj=keptMeshes[meshIdx];const srcMat=Array.isArray(obj.material) ? obj.material[0] :obj.material;const std=srcMat as THREE.MeshStandardMaterial;const baseGeom=cloneAsFloat32Geometry(obj.geometry);baseGeom.applyMatrix4(obj.matrixWorld);if (offsetX!==0||offsetY!==0||offsetZ!==0){baseGeom.translate(offsetX,offsetY,offsetZ);}
baseGeom.deleteAttribute("tangent");baseGeom.computeBoundingBox();if (isRockLayer&&baseGeom.boundingBox){const b=baseGeom.boundingBox;const halfX=Math.max(0.01,(b.max.x - b.min.x) * 0.5);const halfZ=Math.max(0.01,(b.max.z - b.min.z) * 0.5);const heightY=Math.max(0.01,b.max.y - b.min.y);baseGeom.scale(1 / halfX,1 / heightY,1 / halfZ);baseGeom.computeBoundingBox();}
const map=std.map??null;if (map) map.anisotropy=1;const baseColor=std.color ? std.color.clone() :new THREE.Color(0xffffff);const side=(cfg.alphaMask&&(std.alphaTest > 0||std.transparent))||isRockLayer ? THREE.DoubleSide :THREE.FrontSide;const useLeafMask=cfg.alphaMask&&(std.alphaTest > 0||std.transparent);const effectiveCutoff=useLeafMask&&std.alphaTest > 0 ? Math.max(0.18,Math.min(cfg.alphaCutoff,std.alphaTest + 0.06)) :cfg.alphaCutoff;const nearGeom=await simplifyGeometryCached(math,baseGeom,`${cfg.url}:${meshIdx}:${cfg.nearTargetTris}:v6`,cfg.nearTargetTris,useLeafMask,);let farGeom:THREE.BufferGeometry | null=null;if (!isDisposed()&&!isTreeLayer&&cfg.farTargetTris > 0){const candidate=await simplifyGeometryCached(math,baseGeom,`${cfg.url}:${meshIdx}:${cfg.farTargetTris}:v6`,cfg.farTargetTris,useLeafMask,);if (candidate!==nearGeom&&getGeometryTriangleCount(candidate) < getGeometryTriangleCount(nearGeom)){farGeom=candidate;} else if (candidate!==nearGeom&&candidate!==baseGeom){candidate.dispose();}}
if (nearGeom!==baseGeom&&farGeom!==baseGeom) baseGeom.dispose();disposeUnusedStandardMaps(obj.material);obj.geometry.dispose();const softFoliageShading=!isRockLayer&&(useLeafMask||cfg.layerId>=4);const material=createPropMaterial(baseColor,map,side,effectiveCutoff,useLeafMask,softFoliageShading,);const farMaterial:PropRenderMaterial | null=!isTreeLayer&&farGeom ? material :null;if (isDisposed()){nearGeom.dispose();farGeom?.dispose();material.dispose();map?.dispose();disposePreparedLayerAssets({subMeshes,impostor:null,});return{subMeshes:[],impostor:null};}
subMeshes.push({nearGeom,farGeom,material,farMaterial});}
let impostor:BakedTreeImpostor | null=null;if (isTreeLayer&&subMeshes.length > 0&&!isDisposed()){const parts=subMeshes.map((s)=>({geometry:s.nearGeom,material:s.material as unknown as PropMaterialSource,}));impostor=bakeTreeImpostor(renderer,parts);}
return{subMeshes,impostor};}
```
### `client_v2/web/src/engine/world/propLayerConfig.ts` | 2050B | 2026-11-30 01:16:03
```typescript
import envManifest from "../../../../shared/env_manifest.json";import type{GraphicsQuality} from "../../types";export interface LayerConfig{layerId:number;url:string;alphaMask:boolean;alphaCutoff:number;stageDelayMs:number;nearTargetTris:number;farTargetTris:number;maxSubMeshes?:number;}
export interface QualityLodConfig{treeNear:number;treeFar:number;rockNear:number;rockFar:number;detailDist:number;}
export const PROP_LAYER_CONFIGS:LayerConfig[]=[{layerId:0,url:`/${envManifest.rockMossSet}`,alphaMask:false,alphaCutoff:0,stageDelayMs:30,nearTargetTris:1600,farTargetTris:500,maxSubMeshes:1,},{layerId:1,url:`/${envManifest.rockPittedMossy}`,alphaMask:false,alphaCutoff:0,stageDelayMs:90,nearTargetTris:1600,farTargetTris:500,maxSubMeshes:1,},{layerId:2,url:`/${envManifest.spruceTree}`,alphaMask:true,alphaCutoff:0.42,stageDelayMs:180,nearTargetTris:4600,farTargetTris:1600,},{layerId:3,url:`/${envManifest.pineSapling}`,alphaMask:true,alphaCutoff:0.42,stageDelayMs:300,nearTargetTris:5200,farTargetTris:1800,},{layerId:4,url:`/${envManifest.fern}`,alphaMask:true,alphaCutoff:0.42,stageDelayMs:450,nearTargetTris:1500,farTargetTris:0,},{layerId:5,url:`/${envManifest.weed}`,alphaMask:true,alphaCutoff:0.42,stageDelayMs:600,nearTargetTris:1600,farTargetTris:0,},];export const QUALITY_LOD_SETTINGS:Record<GraphicsQuality,QualityLodConfig>={low:{treeNear:85,treeFar:230,rockNear:75,rockFar:210,detailDist:75,},medium:{treeNear:135,treeFar:310,rockNear:110,rockFar:270,detailDist:120,},high:{treeNear:195,treeFar:400,rockNear:160,rockFar:350,detailDist:175,},};
```
### `client_v2/web/src/engine/world/shadowCascades.ts` | 5394B | 2026-12-04 23:09:05
```typescript
import * as THREE from "three";import{CSMShadowNode} from "three/examples/jsm/csm/CSMShadowNode.js";import type{GraphicsQuality} from "../../types";/** * Giữ lại để tương thích ngược với các module cũ: * Với WebGPURenderer + CSMShadowNode, mọi vật liệu nhận sáng tự động ăn bóng đa tầng không cần vá GLSL. */
export function bindShadowMaterial(_mat:THREE.Material | THREE.Material[] | null | undefined,):void{// No-op trên kiến trúc NodeMaterial / CSMShadowNode
}
export function bindShadowObject(_root:THREE.Object3D):void{// No-op trên kiến trúc NodeMaterial / CSMShadowNode
}
function shadowConfigFor(quality:GraphicsQuality):{mapSize:number;maxFar:number;}{if (quality==="high") return{mapSize:1536,maxFar:195};if (quality==="medium") return{mapSize:1024,maxFar:150};return{mapSize:512,maxFar:65};}
export class ShadowCascadeSystem{private readonly scene:THREE.Scene;private readonly sunLight:THREE.DirectionalLight;private readonly csm:CSMShadowNode;private appliedQuality:GraphicsQuality;private lastFov=0;private lastAspect=0;private shadowAccum=0;constructor(scene:THREE.Scene,camera:THREE.PerspectiveCamera,initialQuality:GraphicsQuality,){this.scene=scene;this.appliedQuality=initialQuality;const cfg=shadowConfigFor(initialQuality);this.sunLight=new THREE.DirectionalLight(0xfff0db,2.0);this.sunLight.position.set(50,100,35);this.sunLight.castShadow=true;this.sunLight.shadow.mapSize.set(cfg.mapSize,cfg.mapSize);this.sunLight.shadow.camera.near=1;this.sunLight.shadow.camera.far=260;this.sunLight.shadow.bias=-0.0004;this.sunLight.shadow.normalBias=0.04;this.sunLight.shadow.autoUpdate=false;this.sunLight.shadow.needsUpdate=true;this.csm=new CSMShadowNode(this.sunLight,{cascades:2,maxFar:cfg.maxFar,mode:"practical",lightMargin:45,});this.csm.fade=true;(this.sunLight.shadow as unknown as{shadowNode?:CSMShadowNode}).shadowNode=this.csm;if (initialQuality==="low"&&this.csm.lights.length > 1){this.csm.lights[1].castShadow=false;if (this.csm.lights[1].shadow){this.csm.lights[1].shadow.needsUpdate=false;}}
this.scene.add(this.sunLight,this.sunLight.target);this.lastFov=camera.fov;this.lastAspect=camera.aspect;}
public get maxFar():number{return this.csm.maxFar;}
public onCameraProjectionChanged():void{if (this.csm.camera){this.csm.updateFrustums();}
this.markDirty();}
public markDirty():void{this.sunLight.shadow.needsUpdate=true;for (const light of this.csm.lights){const sh=light.shadow;if (!sh) continue;sh.autoUpdate=false;sh.needsUpdate=light.castShadow;}}
public update(dt:number,camera:THREE.PerspectiveCamera,quality:GraphicsQuality,lightDir:THREE.Vector3,colorR:number,colorG:number,colorB:number,intensity:number,):void{let frustumDirty=false;if (quality!==this.appliedQuality){this.appliedQuality=quality;const cfg=shadowConfigFor(quality);this.csm.maxFar=cfg.maxFar;this.sunLight.shadow.mapSize.set(cfg.mapSize,cfg.mapSize);for (const light of this.csm.lights){const sh=light.shadow;if (!sh) continue;sh.mapSize.set(cfg.mapSize,cfg.mapSize);if (sh.map){sh.map.dispose();sh.map=null;}}
if (this.csm.lights.length > 1){const second=this.csm.lights[1];second.castShadow=quality!=="low";if (quality==="low"&&second.shadow){second.shadow.needsUpdate=false;}}
frustumDirty=true;}
if (Math.abs(camera.fov - this.lastFov) > 0.3||Math.abs(camera.aspect - this.lastAspect) > 0.005){this.lastFov=camera.fov;this.lastAspect=camera.aspect;frustumDirty=true;}
if (frustumDirty&&this.csm.camera){this.csm.updateFrustums();this.markDirty();}
// Đặt nguồn sáng ngược hướng chiếu lightDir (lightDir đi từ mặt trời xuống mặt đất)
this.sunLight.position.set(-lightDir.x * 100,-lightDir.y * 100,-lightDir.z * 100,);this.sunLight.target.position.set(0,0,0);this.sunLight.target.updateMatrixWorld();this.sunLight.intensity=intensity;this.sunLight.color.setRGB(colorR,colorG,colorB);// Shadow Amortization: cập nhật bóng 15Hz (Low) / 20Hz (Medium) / 30Hz (High)
const interval=quality==="low" ? 0.066 :quality==="medium" ? 0.05 :0.033;this.shadowAccum+=dt;if (this.shadowAccum>=interval){this.shadowAccum=0;this.markDirty();}}
public dispose():void{this.csm.dispose();this.scene.remove(this.sunLight,this.sunLight.target);this.sunLight.dispose();}}
```
### `client_v2/web/src/engine/world/terrainChunkPool.ts` | 5011B | 2026-12-04 22:18:15
```typescript
import * as THREE from "three";import{floatingOrigin} from "../floatingOrigin";import type{InfiniteChunkBuildResult} from "../workers/wasmWorkerClient";interface TerrainBuffers{positions:Float32Array;normals:Float32Array;uvs:Float32Array;colors:Float32Array;biomeWeights:Float32Array;indices:Uint32Array;isChunkLocal:boolean;}
function writeFloatAttribute(geom:THREE.BufferGeometry,name:string,src:Float32Array,itemSize:number,expectedLength:number,):void{const existing=geom.getAttribute(name);const safeSrc=src.length===expectedLength ? src :new Float32Array(expectedLength);if (src.length!==expectedLength&&src.length > 0){safeSrc.set(src.subarray(0,Math.min(src.length,expectedLength)));} else if (src.length===0&&name==="aBiomeWeights"){for (let i=0;i < expectedLength;i+=4) safeSrc[i]=1;}
if (existing instanceof THREE.BufferAttribute&&existing.array instanceof Float32Array&&existing.array.length===expectedLength&&existing.itemSize===itemSize){existing.array.set(safeSrc);existing.needsUpdate=true;return;}
const copy=new Float32Array(expectedLength);copy.set(safeSrc);const attr=new THREE.BufferAttribute(copy,itemSize);attr.setUsage(THREE.DynamicDrawUsage);geom.setAttribute(name,attr);}
function writeIndexBuffer(geom:THREE.BufferGeometry,indices:Uint32Array,):void{const existing=geom.getIndex();if (existing&&existing.array instanceof Uint32Array&&existing.array.length===indices.length){existing.array.set(indices);existing.needsUpdate=true;return;}
const attr=new THREE.BufferAttribute(new Uint32Array(indices),1);attr.setUsage(THREE.DynamicDrawUsage);geom.setIndex(attr);}
/** * Pool bộ đệm VRAM phân theo mức `segs` với tọa độ đỉnh chunk-local `(0..chunkSize)` * và `mesh.position` đặt trong Render Space theo Floating Origin. */
export class TerrainChunkPool{private readonly group:THREE.Group;private readonly material:THREE.Material;private readonly pools=new Map<number,THREE.Mesh[]>();private readonly allMeshes=new Set<THREE.Mesh>();constructor(group:THREE.Group,material:THREE.Material){this.group=group;this.material=material;}
public acquire(segs:number,data:InfiniteChunkBuildResult,cx:number,cz:number,chunkSize:number,):THREE.Mesh{const bucket=this.pools.get(segs);let mesh=bucket?.pop();if (!mesh){const geom=new THREE.BufferGeometry();mesh=new THREE.Mesh(geom,this.material);mesh.receiveShadow=true;mesh.castShadow=false;mesh.frustumCulled=true;mesh.matrixAutoUpdate=false;mesh.renderOrder=0;this.group.add(mesh);this.allMeshes.add(mesh);}
this.uploadBuffers(mesh.geometry,data,cx * chunkSize,cz * chunkSize);mesh.position.set(cx * chunkSize - floatingOrigin.originX,0,cz * chunkSize - floatingOrigin.originZ,);mesh.updateMatrix();mesh.visible=true;return mesh;}
public release(mesh:THREE.Mesh,segs:number):void{mesh.visible=false;let bucket=this.pools.get(segs);if (!bucket){bucket=[];this.pools.set(segs,bucket);}
bucket.push(mesh);}
private uploadBuffers(geom:THREE.BufferGeometry,data:TerrainBuffers,originX:number,originZ:number,):void{const vertCount=Math.floor(data.positions.length / 3);writeFloatAttribute(geom,"position",data.positions,3,vertCount * 3);// Nếu wasm-pkg chưa rebuild bản chunk-local, trừ (cx*64, cz*64) ngay trước khi tính bounding
if (!data.isChunkLocal&&(originX!==0||originZ!==0)){const posAttr=geom.getAttribute("position") as THREE.BufferAttribute;const arr=posAttr.array as Float32Array;for (let i=0;i < arr.length;i+=3){arr[i]-=originX;arr[i + 2]-=originZ;}
posAttr.needsUpdate=true;}
writeFloatAttribute(geom,"normal",data.normals,3,vertCount * 3);writeFloatAttribute(geom,"uv",data.uvs,2,vertCount * 2);writeFloatAttribute(geom,"color",data.colors,3,vertCount * 3);writeFloatAttribute(geom,"aBiomeWeights",data.biomeWeights,4,vertCount * 4,);writeIndexBuffer(geom,data.indices);geom.computeBoundingBox();geom.computeBoundingSphere();}
public dispose():void{for (const mesh of this.allMeshes){this.group.remove(mesh);mesh.geometry.dispose();}
this.allMeshes.clear();this.pools.clear();}}
```
### `client_v2/web/src/engine/world/terrainChunks.ts` | 14298B | 2026-12-04 22:14:03
```typescript
import * as THREE from "three";import type{KTX2Loader} from "three/examples/jsm/loaders/KTX2Loader.js";import envManifest from "../../../../shared/env_manifest.json";import{WORLD_CONFIG} from "../../config/world";import type{GraphicsQuality} from "../../types";import{floatingOrigin} from "../floatingOrigin";import type{IWorldMathEngine} from "../wasmBridge";import{buildInfiniteChunkInWorker,type InfiniteChunkBuildResult,} from "../workers/wasmWorkerClient";import type{CloudShadowUniforms} from "./cloudShadows";import{bindShadowMaterial} from "./shadowCascades";import{TerrainChunkPool} from "./terrainChunkPool";import{createTslTerrainMaterial,type TerrainMaterialBundle,} from "./terrainMaterial";const LEGACY_CHUNK_GRID=4;const MAX_CONCURRENT_WORKERS=4;const MAX_MOUNTS_PER_FRAME=4;export interface ActiveChunkMeta{cx:number;cz:number;segs:number;minHeight:number;waterDepths?:Float32Array;}
export interface TerrainChunkCallbacks{shouldIncludeProps?:(cx:number,cz:number,chebDist:number)=>boolean;onChunkPropsReady?:(cx:number,cz:number,layers:Float32Array[],isChunkLocal:boolean,)=>void;onChunkMounted?:(cx:number,cz:number)=>void;}
interface ActiveChunkEntry{cx:number;cz:number;segs:number;minHeight:number;waterDepths?:Float32Array;mesh:THREE.Mesh;}
interface QueuedChunkReq{key:string;cx:number;cz:number;segs:number;skirtDepth:number;distSq:number;chebDist:number;}
interface ReadyChunkItem{key:string;cx:number;cz:number;segs:number;epoch:number;data:InfiniteChunkBuildResult;}
function anisoForQuality(quality:GraphicsQuality):number{return quality==="high" ? 4 :quality==="medium" ? 2 :1;}
function radiusForQuality(quality:GraphicsQuality):number{return quality==="high" ? 8 :quality==="medium" ? 6 :4;}
function lodForDistance(dist:number):{segs:number;skirtDepth:number}{if (dist<=2) return{segs:16,skirtDepth:2.5};if (dist<=4) return{segs:8,skirtDepth:4.5};return{segs:4,skirtDepth:9.0};}
function chunkKey(cx:number,cz:number):string{return `${cx},${cz}`;}
function inFlightKey(cx:number,cz:number,segs:number,epoch:number):string{return `${cx},${cz}:${segs}:${epoch}`;}
export class TerrainChunkSystem{private readonly group=new THREE.Group();private readonly tslMaterial:TerrainMaterialBundle | null=null;private readonly material:THREE.Material;private readonly pool:TerrainChunkPool;private readonly chunkSize:number;private readonly callbacks?:TerrainChunkCallbacks;private texture:THREE.Texture | null=null;private currentQuality:GraphicsQuality;private disposed=false;private epoch=0;private lastPcx=Number.NaN;private lastPcz=Number.NaN;private lastRadius=-1;private needsRefresh=true;public activeVersion=0;private readonly activeChunks=new Map<string,ActiveChunkEntry>();private readonly inFlight=new Set<string>();private readonly pendingQueue:QueuedChunkReq[]=[];private readonly readyQueue:ReadyChunkItem[]=[];private readonly legacyGeoms:THREE.BufferGeometry[]=[];constructor(scene:THREE.Scene,math:IWorldMathEngine,ktx2Loader:KTX2Loader,initialQuality:GraphicsQuality,callbacks?:TerrainChunkCallbacks,cloudUniforms?:CloudShadowUniforms,){this.currentQuality=initialQuality;this.callbacks=callbacks;this.chunkSize=WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize :64;if (WORLD_CONFIG.infiniteWorld){this.tslMaterial=createTslTerrainMaterial(cloudUniforms);this.material=this.tslMaterial.material;} else{this.material=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true,});}
bindShadowMaterial(this.material);this.pool=new TerrainChunkPool(this.group,this.material);if (!WORLD_CONFIG.infiniteWorld){this.buildLegacyIsland(math);}
scene.add(this.group);void this.loadGroundTexture(ktx2Loader);}
private buildLegacyIsland(math:IWorldMathEngine):void{for (let cz=0;cz < LEGACY_CHUNK_GRID;cz++){for (let cx=0;cx < LEGACY_CHUNK_GRID;cx++){math.build_terrain_chunk(cx,cz,LEGACY_CHUNK_GRID);const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.BufferAttribute(math.take_terrain_positions(),3));geom.setAttribute("normal",new THREE.BufferAttribute(math.take_terrain_normals(),3));geom.setAttribute("uv",new THREE.BufferAttribute(math.take_terrain_uvs(),2));geom.setAttribute("color",new THREE.BufferAttribute(math.take_terrain_colors(),3));geom.setIndex(new THREE.BufferAttribute(math.take_terrain_indices(),1));geom.computeBoundingSphere();geom.computeBoundingBox();const mesh=new THREE.Mesh(geom,this.material);mesh.receiveShadow=true;mesh.castShadow=false;mesh.frustumCulled=true;mesh.matrixAutoUpdate=false;mesh.updateMatrix();this.group.add(mesh);this.legacyGeoms.push(geom);}}}
private async loadGroundTexture(ktx2Loader:KTX2Loader):Promise<void>{let loaded:THREE.Texture | null=null;if (envManifest.groundDiffuseKtx2){try{loaded=await ktx2Loader.loadAsync(`/${envManifest.groundDiffuseKtx2}`);} catch{// Fallback sang ảnh .jpg gốc
}}
if (!loaded&&!this.disposed){try{const texLoader=new THREE.TextureLoader();loaded=await texLoader.loadAsync(`/${envManifest.groundDiffuse}`);loaded.colorSpace=THREE.SRGBColorSpace;} catch (err){console.warn("[Terrain] Không tải được texture mặt đất:",err);return;}}
if (!loaded) return;if (this.disposed){loaded.dispose();return;}
loaded.wrapS=THREE.RepeatWrapping;loaded.wrapT=THREE.RepeatWrapping;const rep=WORLD_CONFIG.infiniteWorld ? 5 :88;loaded.repeat.set(rep,rep);loaded.anisotropy=anisoForQuality(this.currentQuality);this.texture=loaded;if (this.tslMaterial){this.tslMaterial.setTexture(loaded);} else if (this.material instanceof THREE.MeshLambertMaterial){this.material.map=loaded;this.material.needsUpdate=true;}}
public setQuality(quality:GraphicsQuality):void{if (this.currentQuality===quality) return;this.currentQuality=quality;if (this.texture){this.texture.anisotropy=anisoForQuality(quality);this.texture.needsUpdate=true;}
this.needsRefresh=true;}
public resetForSeed():void{this.epoch++;this.pendingQueue.length=0;this.readyQueue.length=0;this.inFlight.clear();for (const entry of this.activeChunks.values()){this.pool.release(entry.mesh,entry.segs);}
this.activeChunks.clear();this.activeVersion++;this.needsRefresh=true;}
public getActiveChunkMeta():ActiveChunkMeta[]{const out:ActiveChunkMeta[]=[];for (const entry of this.activeChunks.values()){out.push({cx:entry.cx,cz:entry.cz,segs:entry.segs,minHeight:entry.minHeight,waterDepths:entry.waterDepths,});}
return out;}
public getChunkMinHeight(cx:number,cz:number):number | undefined{return this.activeChunks.get(chunkKey(cx,cz))?.minHeight;}
public hasActiveChunk(cx:number,cz:number):boolean{return this.activeChunks.has(chunkKey(cx,cz));}
public updateOriginOffset():void{const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;for (const entry of this.activeChunks.values()){entry.mesh.position.set(entry.cx * this.chunkSize - ox,0,entry.cz * this.chunkSize - oz,);entry.mesh.updateMatrix();}}
public update(focusPos:THREE.Vector3,quality:GraphicsQuality,csmMaxFar=195,):void{this.setQuality(quality);if (!WORLD_CONFIG.infiniteWorld||this.disposed) return;const pcx=Math.floor(focusPos.x / this.chunkSize);const pcz=Math.floor(focusPos.z / this.chunkSize);const radius=radiusForQuality(quality);if (this.needsRefresh||pcx!==this.lastPcx||pcz!==this.lastPcz||radius!==this.lastRadius){this.lastPcx=pcx;this.lastPcz=pcz;this.lastRadius=radius;this.needsRefresh=false;this.scheduleRingAround(pcx,pcz,radius);}
this.dispatchWorkerTasks();this.mountReadyChunks(pcx,pcz,radius);const shadowCutoff=csmMaxFar + this.chunkSize;for (const entry of this.activeChunks.values()){const cxW=(entry.cx + 0.5) * this.chunkSize;const czW=(entry.cz + 0.5) * this.chunkSize;const wantShadow=Math.hypot(cxW - focusPos.x,czW - focusPos.z)<=shadowCutoff;if (entry.mesh.receiveShadow!==wantShadow){entry.mesh.receiveShadow=wantShadow;}}}
private scheduleRingAround(pcx:number,pcz:number,radius:number):void{for (const [key,entry] of this.activeChunks){const dist=Math.max(Math.abs(entry.cx - pcx),Math.abs(entry.cz - pcz));if (dist > radius){this.pool.release(entry.mesh,entry.segs);this.activeChunks.delete(key);this.activeVersion++;}}
const readyLookup=new Map<string,number>();for (const item of this.readyQueue){readyLookup.set(item.key,item.segs);}
this.pendingQueue.length=0;for (let dz=-radius;dz<=radius;dz++){for (let dx=-radius;dx<=radius;dx++){const chebDist=Math.max(Math.abs(dx),Math.abs(dz));const{segs,skirtDepth}=lodForDistance(chebDist);const cx=pcx + dx;const cz=pcz + dz;const key=chunkKey(cx,cz);if (this.activeChunks.get(key)?.segs===segs) continue;if (this.inFlight.has(inFlightKey(cx,cz,segs,this.epoch))) continue;if (readyLookup.get(key)===segs) continue;this.pendingQueue.push({key,cx,cz,segs,skirtDepth,distSq:dx * dx + dz * dz,chebDist,});}}
this.pendingQueue.sort((a,b)=>a.distSq - b.distSq);}
private dispatchWorkerTasks():void{while (this.inFlight.size < MAX_CONCURRENT_WORKERS&&this.pendingQueue.length > 0){const req=this.pendingQueue.shift()!;const taskEpoch=this.epoch;const flightKey=inFlightKey(req.cx,req.cz,req.segs,taskEpoch);const includeProps=this.callbacks?.shouldIncludeProps?.(req.cx,req.cz,req.chebDist)??true;this.inFlight.add(flightKey);void buildInfiniteChunkInWorker({cx:req.cx,cz:req.cz,segs:req.segs,skirtDepth:req.skirtDepth,includeProps,}).then((data)=>{if (this.disposed||taskEpoch!==this.epoch) return;this.inFlight.delete(flightKey);if (!data) return;const curDist=Math.max(Math.abs(req.cx - this.lastPcx),Math.abs(req.cz - this.lastPcz),);if (curDist > this.lastRadius) return;if (lodForDistance(curDist).segs!==req.segs) return;this.readyQueue.push({key:req.key,cx:req.cx,cz:req.cz,segs:req.segs,epoch:taskEpoch,data,});});}}
private mountReadyChunks(pcx:number,pcz:number,radius:number):void{let mounted=0;while (mounted < MAX_MOUNTS_PER_FRAME&&this.readyQueue.length > 0){const item=this.readyQueue.shift()!;if (item.epoch!==this.epoch) continue;const curDist=Math.max(Math.abs(item.cx - pcx),Math.abs(item.cz - pcz),);if (curDist > radius||lodForDistance(curDist).segs!==item.segs){continue;}
const prev=this.activeChunks.get(item.key);if (prev){this.pool.release(prev.mesh,prev.segs);}
const mesh=this.pool.acquire(item.segs,item.data,item.cx,item.cz,this.chunkSize,);this.activeChunks.set(item.key,{cx:item.cx,cz:item.cz,segs:item.segs,minHeight:item.data.minHeight,waterDepths:item.data.waterDepths,mesh,});this.activeVersion++;if (item.data.propLayers&&this.callbacks?.onChunkPropsReady){this.callbacks.onChunkPropsReady(item.cx,item.cz,item.data.propLayers,item.data.isChunkLocal,);} else{this.callbacks?.onChunkMounted?.(item.cx,item.cz);}
mounted++;}}
public dispose(scene:THREE.Scene):void{this.disposed=true;this.epoch++;this.pendingQueue.length=0;this.readyQueue.length=0;this.inFlight.clear();this.activeChunks.clear();scene.remove(this.group);this.pool.dispose();for (const g of this.legacyGeoms) g.dispose();this.legacyGeoms.length=0;if (this.tslMaterial){this.tslMaterial.dispose();} else{this.material.dispose();}
this.texture?.dispose();this.texture=null;}}
```
### `client_v2/web/src/engine/world/terrainMaterial.ts` | 5958B | 2026-12-04 22:13:41
```typescript
import * as THREE from "three";import{abs,attribute,clamp,cos,float,max,mix,normalWorld,positionWorld,sin,smoothstep,texture,varying,vec2,vec3,} from "three/tsl";import{MeshLambertNodeMaterial,type Node} from "three/webgpu";import{WORLD_CONFIG} from "../../config/world";import{type CloudShadowUniforms,computeCloudShadowFactor,createCloudShadowUniforms,} from "./cloudShadows";export interface TerrainMaterialBundle{readonly material:MeshLambertNodeMaterial;setTexture:(tex:THREE.Texture)=>void;dispose:()=>void;}
/** * Tạo vật liệu TSL Multi-Biome Splatting + 2-Tap Stochastic Anti-Tiling UV + Cloud Shadows * cho địa hình vô hạn (tương thích WebGPU, WebGL2 và CSMShadowNode 2 tầng bóng). */
export function createTslTerrainMaterial(cloudUniforms:CloudShadowUniforms=createCloudShadowUniforms(),):TerrainMaterialBundle{// 228 sRGB ≈ 0.78 linear làm fallback sáng dịu trước khi texture KTX2/JPG tải xong
const neutralData=new Uint8Array([228,228,228,255]);const fallbackTex=new THREE.DataTexture(neutralData,1,1,THREE.RGBAFormat,);fallbackTex.colorSpace=THREE.SRGBColorSpace;fallbackTex.wrapS=THREE.RepeatWrapping;fallbackTex.wrapT=THREE.RepeatWrapping;fallbackTex.needsUpdate=true;const worldXZ=positionWorld.xz.add(cloudUniforms.uOriginOffset);// 2-tap Stochastic UV xoay lệch 0° và ~37° ở tỷ lệ khác nhau để xóa lặp ô vuông
const uv1=worldXZ.mul(0.085);const rotX=worldXZ.x.mul(0.7986355).sub(worldXZ.y.mul(0.601815));const rotZ=worldXZ.x.mul(0.601815).add(worldXZ.y.mul(0.7986355));const uv2=vec2(rotX,rotZ).mul(0.055).add(vec2(0.37,0.61));const texNode1=texture(fallbackTex,uv1);const texNode2=texture(fallbackTex,uv2);const antiTileWave=varying(sin(worldXZ.x.mul(0.025).add(cos(worldXZ.y.mul(0.025)).mul(1.1))).mul(cos(worldXZ.y.mul(0.025).sub(sin(worldXZ.x.mul(0.021)).mul(0.9)))).mul(0.5).add(0.5),);const texDetail=mix(texNode1.rgb,texNode2.rgb,clamp(antiTileWave,0.0,1.0),);const grainBoost=mix(vec3(0.84),texDetail.mul(1.30),float(0.84));// Giải mã đúng 4 kênh từ WASM biome.rs: [Plains/Grass, Forest/Swamp-Mud, Sand/Desert, Rock/Highlands]
const bw=attribute("aBiomeWeights","vec4");const vCol=attribute("color","vec3");const wSum=max(bw.x.add(bw.y).add(bw.z).add(bw.w),float(0.0001));const wPlains=bw.x.div(wSum);const wForestMud=bw.y.div(wSum);const wDesert=bw.z.div(wSum);const wHighlands=bw.w.div(wSum);// Tách sắc thái PineForest (rêu xanh) và Swamp (bùn nâu-lục) nhờ vertexColor từ BIOME_PALETTE
const swampHint=clamp(float(1.0).sub(vCol.g.sub(vCol.r).mul(6.5)),0.0,1.0,);const forestSwampCol=mix(vec3(0.36,0.59,0.35),vec3(0.41,0.48,0.29),swampHint,);const splatColor=vec3(0.54,0.76,0.43).mul(wPlains).add(forestSwampCol.mul(wForestMud)).add(vec3(0.92,0.79,0.50).mul(wDesert)).add(vec3(0.57,0.61,0.65).mul(wHighlands));const biomeSurface=splatColor.mul(grainBoost);// Kết hợp nhẹ vertexColors để giữ chuyển sắc địa hình mượt mà vẫn sáng rõ
const tintedVertex=vCol.mul(texDetail.mul(1.28));let surface:Node<"vec3">=mix(biomeSurface,tintedVertex,float(0.22));// Bờ nước ẩm (Wet Shoreline): luôn truyền (low < high) vào smoothstep cho WGSL/GLSL
const wl=float(WORLD_CONFIG.waterLevel);const wetBand=float(1.0).sub(smoothstep(wl.sub(0.35),wl.add(0.75),positionWorld.y),);const sandZone=clamp(float(1.0).sub(abs(positionWorld.y.sub(wl.add(0.22))).div(0.62)),0.0,1.0,);const deepWetZone=float(1.0).sub(smoothstep(wl.sub(0.55),wl.add(0.08),positionWorld.y),);const shoreSand=vec3(0.74,0.66,0.46).mul(grainBoost);const wetMud=vec3(0.27,0.32,0.24).mul(grainBoost);surface=mix(surface,shoreSand,sandZone.mul(0.68).mul(wetBand.mul(0.55).add(0.45)));surface=mix(surface,wetMud,deepWetZone.mul(0.78));// Đỉnh cao nguyên sáng / tuyết nhẹ trên 22m
const peakT=smoothstep(22.0,30.0,positionWorld.y);const peakColor=vec3(0.84,0.88,0.93).mul(mix(vec3(0.92),texDetail.mul(1.12),float(0.45)),);surface=mix(surface,peakColor,peakT.mul(0.82));// Phát hiện vách đá theo độ dốc normalWorld.y < 0.86 kèm vân địa tầng theo Y
const cliffT=float(1.0).sub(smoothstep(0.54,0.86,normalWorld.y));const strataWave=sin(positionWorld.y.mul(1.85).add(sin(worldXZ.x.mul(0.09)).mul(1.2)),).mul(0.5).add(0.5);const streakWave=cos(worldXZ.x.mul(0.22).add(worldXZ.y.mul(0.19)),).mul(0.5).add(0.5);const cliffShade=mix(vec3(0.35,0.37,0.40),vec3(0.54,0.56,0.60),strataWave.mul(0.72).add(streakWave.mul(0.28)),).mul(mix(vec3(0.86),texDetail.mul(1.16),float(0.72)));surface=mix(surface,cliffShade,cliffT.mul(0.88));const cloudShadow=varying(computeCloudShadowFactor(worldXZ,cloudUniforms));// Tắt vertexColors tích hợp vì shader đã tự đọc attribute("color") để tránh nhân tối 2 lần
const material=new MeshLambertNodeMaterial({color:0xffffff,vertexColors:false,fog:true,});material.colorNode=surface.mul(cloudShadow);return{material,setTexture:(tex:THREE.Texture)=>{texNode1.value=tex;texNode2.value=tex;material.needsUpdate=true;},dispose:()=>{material.dispose();fallbackTex.dispose();},};}
```
### `client_v2/web/src/engine/world/treeCollision.ts` | 4530B | 2026-12-04 19:00:20
```typescript
import{WORLD_CONFIG} from "../../config/world";const MAX_CACHED_CHUNKS=128;// Khớp 100% với SPRUCE_TRUNKS & PINE_TRUNKS trong chunk_props.rs / chunk_props.go
const SPRUCE_TRUNKS:ReadonlyArray<readonly [number,number,number]>=[[0.0,0.0,0.38],[-0.48,3.145,0.3],[0.0,5.07,0.17],];const PINE_TRUNKS:ReadonlyArray<readonly [number,number,number]>=[[-0.956,-0.014,0.08],[0.044,-0.024,0.08],[1.039,-0.024,0.08],];function appendTrunksFromMatrices(out:number[],matrices:Float32Array,trunks:ReadonlyArray<readonly [number,number,number]>,originX:number,originZ:number,):void{const count=Math.floor(matrices.length / 16);for (let i=0;i < count;i++){const o=i * 16;const scale=Math.hypot(matrices[o],matrices[o + 1],matrices[o + 2]);if (!(scale > 0.01)) continue;const ix=originX + matrices[o + 12];const iz=originZ + matrices[o + 14];const m0=matrices[o];const m2=matrices[o + 2];const m8=matrices[o + 8];const m10=matrices[o + 10];for (let t=0;t < trunks.length;t++){const [lx,lz,lr]=trunks[t];out.push(ix + lx * m0 + lz * m8,iz + lx * m2 + lz * m10,Math.max(0.22,lr * scale),);}}}
/** * Bộ giải va chạm thân cây đa trụ (spruce + pine) đồng bộ 100% với ma trận render từ WASM & Go Server. */
export class ChunkTreeCollider{private readonly chunkSize:number;private readonly isChunkLocal:boolean;private readonly getSeed:()=>number;private readonly buildProps:(cx:number,cz:number)=>void;private readonly takeMatrices:(layerId:number)=>Float32Array;private readonly cache=new Map<string,Float64Array>();private lastSeed=Number.NaN;constructor(getSeed:()=>number,buildProps:(cx:number,cz:number)=>void,takeMatrices:(layerId:number)=>Float32Array,isChunkLocal:boolean,){this.chunkSize=WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize :64;this.getSeed=getSeed;this.buildProps=buildProps;this.takeMatrices=takeMatrices;this.isChunkLocal=isChunkLocal;}
private getChunkTrunks(cx:number,cz:number):Float64Array{const seed=this.getSeed();if (seed!==this.lastSeed){this.cache.clear();this.lastSeed=seed;}
const key=`${cx},${cz}`;const cached=this.cache.get(key);if (cached){this.cache.delete(key);this.cache.set(key,cached);return cached;}
this.buildProps(cx,cz);const spruceMats=this.takeMatrices(2);const pineMats=this.takeMatrices(3);const ox=this.isChunkLocal ? cx * this.chunkSize :0;const oz=this.isChunkLocal ? cz * this.chunkSize :0;const flat:number[]=[];if (spruceMats.length>=16){appendTrunksFromMatrices(flat,spruceMats,SPRUCE_TRUNKS,ox,oz);}
if (pineMats.length>=16){appendTrunksFromMatrices(flat,pineMats,PINE_TRUNKS,ox,oz);}
const arr=new Float64Array(flat);if (this.cache.size>=MAX_CACHED_CHUNKS){const oldest=this.cache.keys().next().value;if (oldest!==undefined) this.cache.delete(oldest);}
this.cache.set(key,arr);return arr;}
public resolve(xIn:number,zIn:number,entityRadius:number,outXZ:Float64Array,):boolean{let x=xIn;let z=zIn;let pushedAny=false;const cx=Math.floor(x / this.chunkSize);const cz=Math.floor(z / this.chunkSize);for (let pass=0;pass < 3;pass++){for (let dz=-1;dz<=1;dz++){for (let dx=-1;dx<=1;dx++){const trunks=this.getChunkTrunks(cx + dx,cz + dz);for (let i=0;i < trunks.length;i+=3){const odx=x - trunks[i];const odz=z - trunks[i + 1];const minDist=trunks[i + 2] + entityRadius;const distSq=odx * odx + odz * odz;if (distSq < minDist * minDist){pushedAny=true;if (distSq < 1e-6){x+=minDist;} else{const dist=Math.sqrt(distSq);const push=minDist - dist;x+=(odx / dist) * push;z+=(odz / dist) * push;}}}}}}
outXZ[0]=x;outXZ[1]=z;return pushedAny;}}
```
### `client_v2/web/src/engine/world/treeImpostorBaker.ts` | 9420B | 2026-12-04 22:13:41
```typescript
import * as THREE from "three";import{atan,attribute,cameraPosition,clamp,dot,float,floor,fract,length,max,mix,mod,modelPosition,normalWorld,positionLocal,select,texture,uniform,uv,varying,vec2,vec3,} from "three/tsl";import{MeshBasicNodeMaterial} from "three/webgpu";import type{GameRenderer} from "../rendererFactory";export interface PropMaterialSource{readonly color:THREE.Color;readonly map:THREE.Texture | null;readonly side:THREE.Side;readonly alphaTest:number;}
export interface ImpostorSourcePart{geometry:THREE.BufferGeometry;material:PropMaterialSource;}
export interface BakedTreeImpostor{readonly baseQuad:THREE.PlaneGeometry;readonly width:number;readonly height:number;readonly centerY:number;readonly material:MeshBasicNodeMaterial;readonly lightTintUniform:{value:THREE.Color};readonly renderTarget:THREE.RenderTarget;}
const ATLAS_COLS=4;const ATLAS_ROWS=2;const SLICE_COUNT=ATLAS_COLS * ATLAS_ROWS;const CELL_SIZE=256;/** Tạo Mesh Impostor tĩnh cho 1 chunk rừng (7 float/cây, 2 tam giác/cây). */
export function createImpostorChunkMesh(impostor:BakedTreeImpostor,count:number,matrices:Float32Array,box:THREE.Box3,sphere:THREE.Sphere,):THREE.Mesh{const baseQuad=impostor.baseQuad;const geom=new THREE.InstancedBufferGeometry();geom.index=baseQuad.index;geom.setAttribute("position",baseQuad.getAttribute("position"));geom.setAttribute("uv",baseQuad.getAttribute("uv"));geom.instanceCount=count;const posScale=new Float32Array(count * 4);const fwdScaleY=new Float32Array(count * 3);for (let i=0;i < count;i++){const o=i * 16;const sx=Math.hypot(matrices[o],matrices[o + 1],matrices[o + 2])||1;const sy=Math.hypot(matrices[o + 4],matrices[o + 5],matrices[o + 6])||1;const fx=matrices[o + 8];const fz=matrices[o + 10];const fLen=Math.hypot(fx,fz)||1;posScale[i * 4]=matrices[o + 12];posScale[i * 4 + 1]=matrices[o + 13];posScale[i * 4 + 2]=matrices[o + 14];posScale[i * 4 + 3]=sx;fwdScaleY[i * 3]=fx / fLen;fwdScaleY[i * 3 + 1]=fz / fLen;fwdScaleY[i * 3 + 2]=sy;}
const posAttr=new THREE.InstancedBufferAttribute(posScale,4);posAttr.setUsage(THREE.StaticDrawUsage);const fwdAttr=new THREE.InstancedBufferAttribute(fwdScaleY,3);fwdAttr.setUsage(THREE.StaticDrawUsage);geom.setAttribute("aInstPosScale",posAttr);geom.setAttribute("aInstFwdScaleY",fwdAttr);geom.boundingBox=box.clone();geom.boundingSphere=sphere.clone();const mesh=new THREE.Mesh(geom,impostor.material);mesh.frustumCulled=true;mesh.castShadow=false;mesh.receiveShadow=false;mesh.matrixAutoUpdate=false;mesh.updateMatrix();mesh.visible=false;return mesh;}
/** Tạo vật liệu TSL trung tính cho bước nướng Atlas (kẹp RGB >= 0.03 để tách tuyệt đối khỏi nền đen). */
function createBakePartMaterial(srcMat:PropMaterialSource,):MeshBasicNodeMaterial{const mat=new MeshBasicNodeMaterial({side:srcMat.side,fog:false,toneMapped:false,});const isLeaf=srcMat.alphaTest > 0;const effY=isLeaf ? mix(normalWorld.y,float(1.0),float(0.6)) :normalWorld.y;const hemi=effY.mul(0.5).add(0.5);const shade=mix(float(0.68),float(1.14),hemi);const uTint=uniform(srcMat.color.clone());if (srcMat.map){const tex=texture(srcMat.map);mat.colorNode=max(tex.rgb.mul(uTint).mul(shade),vec3(0.03,0.03,0.03));if (isLeaf){mat.alphaTest=srcMat.alphaTest;mat.opacityNode=tex.a;}} else{mat.colorNode=max(uTint.mul(shade),vec3(0.03,0.03,0.03));}
return mat;}
/** * Nướng 8 góc nhìn 360° của cây trong 1 lượt render duy nhất (lưới 4x2), * tránh hoàn toàn lỗi setViewport/setScissor và clearAlpha trên WebGPURenderer. */
export function bakeTreeImpostor(renderer:GameRenderer,parts:ImpostorSourcePart[],):BakedTreeImpostor | null{if (parts.length===0) return null;const bounds=new THREE.Box3();for (const p of parts){if (!p.geometry.boundingBox) p.geometry.computeBoundingBox();if (p.geometry.boundingBox) bounds.union(p.geometry.boundingBox);}
if (bounds.isEmpty()) return null;const radiusXZ=Math.max(0.25,Math.abs(bounds.min.x),Math.abs(bounds.max.x),Math.abs(bounds.min.z),Math.abs(bounds.max.z),) * 1.06;const minY=Math.min(0,bounds.min.y);const maxY=Math.max(minY + 0.5,bounds.max.y);const treeH=maxY - minY;const cellW=radiusXZ * 2.12;const cellH=treeH * 1.06;const padY=(cellH - treeH) * 0.5;const centerY=(minY + maxY) * 0.5;const bakeScene=new THREE.Scene();const bakeMats=parts.map((p)=>createBakePartMaterial(p.material));for (let i=0;i < SLICE_COUNT;i++){const col=i % ATLAS_COLS;const row=Math.floor(i / ATLAS_COLS);const cellGroup=new THREE.Group();cellGroup.position.set((col - 1.5) * cellW,(row - 1) * cellH + padY - minY,0,);cellGroup.rotation.y=- (i / SLICE_COUNT) * Math.PI * 2;for (let pIdx=0;pIdx < parts.length;pIdx++){cellGroup.add(new THREE.Mesh(parts[pIdx].geometry,bakeMats[pIdx]));}
bakeScene.add(cellGroup);}
const atlasW=ATLAS_COLS * CELL_SIZE;const atlasH=ATLAS_ROWS * CELL_SIZE;const rt=new THREE.RenderTarget(atlasW,atlasH,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,generateMipmaps:false,depthBuffer:true,});rt.texture.colorSpace=THREE.LinearSRGBColorSpace;const halfW=ATLAS_COLS * cellW * 0.5;const halfH=ATLAS_ROWS * cellH * 0.5;const cam=new THREE.OrthographicCamera(-halfW,halfW,halfH,-halfH,0.1,radiusXZ * 10 + 10,);cam.position.set(0,0,radiusXZ * 4 + 2);cam.lookAt(0,0,0);cam.updateMatrixWorld();const prevTarget=renderer.getRenderTarget();const prevClearColor=new THREE.Color();renderer.getClearColor(prevClearColor);const prevClearAlpha=renderer.getClearAlpha();const prevShadow=renderer.shadowMap.enabled;const prevTone=renderer.toneMapping;const prevAutoClear=renderer.autoClear;renderer.shadowMap.enabled=false;renderer.toneMapping=THREE.NoToneMapping;renderer.autoClear=true;renderer.setRenderTarget(rt);renderer.setClearColor(0x000000,0);renderer.render(bakeScene,cam);renderer.setRenderTarget(prevTarget);renderer.setClearColor(prevClearColor,prevClearAlpha);renderer.shadowMap.enabled=prevShadow;renderer.toneMapping=prevTone;renderer.autoClear=prevAutoClear;for (const m of bakeMats) m.dispose();// Dựng vật liệu Billboard 8 góc nhìn bằng TSL (cắt sạch nền bằng cả alpha lẫn color-key)
const uLightTint=uniform(new THREE.Color(1,1,1));const aPosScale=attribute("aInstPosScale","vec4");const aFwdScaleY=attribute("aInstFwdScaleY","vec3");const instPos=aPosScale.xyz;const scaleX=aPosScale.w;const instFwd=aFwdScaleY.xy;const scaleY=aFwdScaleY.z;const worldInstPos=modelPosition.add(instPos);const toCamRaw=vec2(cameraPosition.x.sub(worldInstPos.x),cameraPosition.z.sub(worldInstPos.z),);const distToCam=length(toCamRaw);const toCam=toCamRaw.div(max(distToCam,float(0.001)));const billRight=vec3(toCam.y,float(0.0),toCam.x.negate());const instRight=vec2(instFwd.y,instFwd.x.negate());const angle=atan(dot(toCam,instRight),dot(toCam,instFwd));const normA=fract(angle.div(6.2831853).add(1.0625));const slice=floor(normA.mul(8.0));const col=mod(slice,4.0);const row=floor(slice.mul(0.25));const baseUv=uv();const safeU=clamp(baseUv.x,0.004,0.996);const safeV=clamp(baseUv.y,0.004,0.996);const atlasV=float(1.0).sub(row.add(safeV).mul(0.5));const atlasUv=varying(vec2(col.add(safeU).mul(0.25),atlasV));const texSample=texture(rt.texture,atlasUv);const maxRgb=max(texSample.r,max(texSample.g,texSample.b));const hasTree=maxRgb.greaterThan(0.015);const maskAlpha=select(hasTree,texSample.a,float(0.0));const material=new MeshBasicNodeMaterial({side:THREE.DoubleSide,alphaTest:0.42,fog:true,toneMapped:true,});material.positionNode=instPos.add(billRight.mul(positionLocal.x.mul(scaleX))).add(vec3(float(0.0),positionLocal.y.mul(scaleY),float(0.0)));material.colorNode=texSample.rgb.mul(uLightTint);material.opacityNode=maskAlpha;const baseQuad=new THREE.PlaneGeometry(cellW,cellH);baseQuad.translate(0,centerY,0);return{width:cellW,height:cellH,centerY,material,lightTintUniform:uLightTint,renderTarget:rt,baseQuad};}
```
### `client_v2/web/src/engine/world/waterMaterial.ts` | 8227B | 2026-12-04 15:19:19
```typescript
import * as THREE from "three";import{attribute,cameraPosition,clamp,cos,dot,float,length,max,mix,positionLocal,positionWorld,pow,sin,smoothstep,uniform,uv,vec2,vec3,} from "three/tsl";import{MeshBasicNodeMaterial,type Node} from "three/webgpu";import{floatingOrigin} from "../floatingOrigin";export interface WaterMaterialBundle{readonly material:MeshBasicNodeMaterial;readonly uTime:{value:number};readonly uStorm:{value:number};readonly uDayFactor:{value:number};readonly uDeepColor:{value:THREE.Color};readonly uShallowColor:{value:THREE.Color};readonly uSkyColor:{value:THREE.Color};readonly uSunColor:{value:THREE.Color};readonly uSunDir:{value:THREE.Vector3};}
/** Tạo đĩa mặt nước chia vòng đồng tâm nằm sẵn trên mặt phẳng XZ (cho map đảo cố định). */
export function createWaterDiscGeometry(radius:number,radialSegs=40,rings=8,):THREE.BufferGeometry{const positions:number[]=[];const uvs:number[]=[];const indices:number[]=[];for (let r=0;r<=rings;r++){const t=r / rings;const rad=t * radius;for (let s=0;s<=radialSegs;s++){const a=(s / radialSegs) * Math.PI * 2;const ca=Math.cos(a);const sa=Math.sin(a);positions.push(ca * rad,0,sa * rad);uvs.push(0.5 + ca * t * 0.5,0.5 + sa * t * 0.5);}}
const stride=radialSegs + 1;for (let r=0;r < rings;r++){for (let s=0;s < radialSegs;s++){const a=r * stride + s;const b=(r + 1) * stride + s;const c=(r + 1) * stride + s + 1;const d=r * stride + s + 1;indices.push(a,d,b,b,d,c);}}
const geom=new THREE.BufferGeometry();geom.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));geom.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));geom.setIndex(indices);geom.computeBoundingSphere();geom.computeBoundingBox();return geom;}
function createWaterUniforms(){return{uTime:uniform(0),uStorm:uniform(0),uDayFactor:uniform(1),uDeepColor:uniform(new THREE.Color(0.03,0.25,0.38)),uShallowColor:uniform(new THREE.Color(0.08,0.5,0.6)),uSkyColor:uniform(new THREE.Color(0.56,0.72,0.8)),uSunColor:uniform(new THREE.Color(1.0,0.94,0.85)),uSunDir:uniform(new THREE.Vector3(0.4,0.85,0.3)),};}
type WaterInternalUniforms=ReturnType<typeof createWaterUniforms>;interface WaterSurfaceProfile{readonly worldX:Node<"float">;readonly worldZ:Node<"float">;readonly shoreDamp:Node<"float">;readonly waterBase:Node<"vec3">;readonly foamMask:Node<"float">;readonly edgeAlpha:Node<"float">;readonly deepMinAlpha:number;readonly deepMaxAlpha:number;}
function buildWaterMaterial(buildProfile:(uniforms:WaterInternalUniforms)=>WaterSurfaceProfile,):WaterMaterialBundle{const uniforms=createWaterUniforms();const{uTime,uStorm,uDayFactor,uDeepColor,uShallowColor,uSkyColor,uSunColor,uSunDir,}=uniforms;const profile=buildProfile(uniforms);const{worldX,worldZ,shoreDamp,waterBase,foamMask,edgeAlpha}=profile;// 1. Sóng mặt nước 2 tầng liên tục theo tọa độ thế giới
const w1=sin(worldX.mul(0.28).add(uTime.mul(1.8)));const w2=cos(worldZ.mul(0.32).sub(uTime.mul(1.45)));const waveAmp=float(0.045).add(uStorm.mul(0.07));const dy=w1.add(w2).mul(waveAmp).mul(shoreDamp);// 2. Pháp tuyến gợn sóng thủ tục + Phản chiếu bầu trời Fresnel
const ripScale=float(1.0).add(uStorm.mul(0.9));const nx=cos(worldX.mul(0.75).add(uTime.mul(2.2))).mul(0.075).add(sin(worldZ.mul(1.15).sub(uTime.mul(1.7))).mul(0.045)).mul(ripScale);const nz=sin(worldZ.mul(0.82).add(uTime.mul(1.9))).mul(0.075).add(cos(worldX.mul(1.05).add(uTime.mul(2.4))).mul(0.045)).mul(ripScale);const nRaw=vec3(nx,float(1.0),nz);const N=nRaw.div(max(length(nRaw),float(0.001)));const vRaw=cameraPosition.sub(positionWorld);const V=vRaw.div(max(length(vRaw),float(0.001)));const ndv=clamp(dot(N,V),0.0,1.0);const fresnel=float(0.06).add(float(0.72).mul(pow(float(1.0).sub(ndv),float(3.2))),);// 3. Ánh lấp lánh mặt trời / mặt trăng Blinn-Phong
const hRaw=uSunDir.add(V);const H=hRaw.div(max(length(hRaw),float(0.001)));const specPower=pow(max(dot(N,H),float(0.0)),float(64.0));const spec=specPower.mul(uDayFactor.mul(0.85).add(0.22)).mul(float(1.0).sub(uStorm.mul(0.75)));const litWater=mix(waterBase,uSkyColor,fresnel).add(uSunColor.mul(spec));const foamColor=mix(vec3(0.65,0.8,0.88),vec3(0.95,0.99,1.0),uDayFactor,);const baseAlpha=mix(float(profile.deepMinAlpha),float(profile.deepMaxAlpha),fresnel,);const material=new MeshBasicNodeMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,fog:true,toneMapped:true,});material.positionNode=positionLocal.add(vec3(float(0.0),dy,float(0.0)));material.colorNode=mix(litWater,foamColor,clamp(foamMask,0.0,0.82));material.opacityNode=max(baseAlpha.mul(edgeAlpha),foamMask.mul(0.68).mul(edgeAlpha),);return{material,uTime,uStorm,uDayFactor,uDeepColor,uShallowColor,uSkyColor,uSunColor,uSunDir,};}
/** NodeMaterial TSL cho mặt nước hồ tròn trên bản đồ đảo cố định. */
export function createTslWaterMaterial():WaterMaterialBundle{return buildWaterMaterial(({uTime,uDeepColor,uShallowColor})=>{const rNorm=clamp(length(uv().sub(vec2(0.5,0.5))).mul(2.0),0.0,1.0);const worldX=positionWorld.x.add(floatingOrigin.uOriginOffset.x);const worldZ=positionWorld.z.add(floatingOrigin.uOriginOffset.y);const shoreDamp=float(1.0).sub(clamp(rNorm.sub(0.82).div(0.18),0.0,1.0),);const waterBase=mix(uDeepColor,uShallowColor,pow(rNorm,float(1.6)));const foamWave=sin(rNorm.mul(26.0).sub(uTime.mul(2.6)).add(worldX.mul(0.35)),).mul(0.5).add(0.5);const shoreBand=clamp(rNorm.sub(0.83).div(0.14),0.0,1.0);const outerFade=float(1.0).sub(clamp(rNorm.sub(0.95).div(0.05),0.0,1.0),);return{worldX,worldZ,shoreDamp,waterBase,foamMask:shoreBand.mul(outerFade).mul(float(0.35).add(foamWave.mul(0.65))),edgeAlpha:float(1.0).sub(clamp(rNorm.sub(0.92).div(0.08),0.0,1.0)),deepMinAlpha:0.82,deepMaxAlpha:0.94,};});}
/** * NodeMaterial TSL cho Water Chunk vô hạn: nối sóng liên tục qua biên chunk 64m bằng `uOriginOffset` * và vẽ sắc độ nông/sâu + bọt ven bờ động dựa trên attribute `aWaterDepth = waterLevel - terrainY`. */
export function createInfiniteWaterMaterial(uOriginOffset:typeof floatingOrigin.uOriginOffset=floatingOrigin.uOriginOffset,):WaterMaterialBundle{return buildWaterMaterial(({uTime,uDeepColor,uShallowColor})=>{const worldX=positionWorld.x.add(uOriginOffset.x);const worldZ=positionWorld.z.add(uOriginOffset.y);const depth=max(attribute("aWaterDepth","float"),float(0.0));const shoreDamp=smoothstep(0.0,0.6,depth);const depthT=smoothstep(0.8,3.5,depth);const waterBase=mix(uShallowColor,uDeepColor,depthT);const foamIn=smoothstep(0.01,0.14,depth);const foamOut=float(1.0).sub(smoothstep(0.3,0.75,depth));const foamWave=sin(depth.mul(16.0).sub(uTime.mul(2.8)).add(worldX.mul(0.28)).add(worldZ.mul(0.22)),).mul(0.5).add(0.5);return{worldX,worldZ,shoreDamp,waterBase,foamMask:foamIn.mul(foamOut).mul(float(0.35).add(foamWave.mul(0.65))),edgeAlpha:smoothstep(0.02,0.55,depth),deepMinAlpha:0.86,deepMaxAlpha:0.95,};});}
```
### `client_v2/web/src/engine/world/waterSystem.ts` | 10236B | 2026-12-04 22:18:16
```typescript
import * as THREE from "three";import{WORLD_CONFIG} from "../../config/world";import{floatingOrigin} from "../floatingOrigin";import type{IWorldMathEngine} from "../wasmBridge";import type{ActiveChunkMeta} from "./terrainChunks";import{createInfiniteWaterMaterial,createTslWaterMaterial,createWaterDiscGeometry,type WaterMaterialBundle,} from "./waterMaterial";const WATER_SEGS=16;const WATER_ROW=WATER_SEGS + 1;const WATER_VERTS=WATER_ROW * WATER_ROW;interface WaterChunkSlot{cx:number;cz:number;mesh:THREE.Mesh;depthAttr:THREE.BufferAttribute;}
interface SharedChunkBuffers{posAttr:THREE.BufferAttribute;uvAttr:THREE.BufferAttribute;indexAttr:THREE.BufferAttribute;box:THREE.Box3;sphere:THREE.Sphere;}
function buildSharedWaterBuffers(chunkSize:number):SharedChunkBuffers{const positions=new Float32Array(WATER_VERTS * 3);const uvs=new Float32Array(WATER_VERTS * 2);const step=chunkSize / WATER_SEGS;let vi=0;for (let iz=0;iz<=WATER_SEGS;iz++){const z=iz * step;const v=iz / WATER_SEGS;for (let ix=0;ix<=WATER_SEGS;ix++){const x=ix * step;const u=ix / WATER_SEGS;positions[vi * 3]=x;positions[vi * 3 + 1]=0;positions[vi * 3 + 2]=z;uvs[vi * 2]=u;uvs[vi * 2 + 1]=v;vi++;}}
const indices=new Uint16Array(WATER_SEGS * WATER_SEGS * 6);let idx=0;for (let lz=0;lz < WATER_SEGS;lz++){for (let lx=0;lx < WATER_SEGS;lx++){const a=lz * WATER_ROW + lx;const b=(lz + 1) * WATER_ROW + lx;const c=(lz + 1) * WATER_ROW + lx + 1;const d=lz * WATER_ROW + lx + 1;indices[idx++]=a;indices[idx++]=b;indices[idx++]=d;indices[idx++]=b;indices[idx++]=c;indices[idx++]=d;}}
const box=new THREE.Box3(new THREE.Vector3(0,-1,0),new THREE.Vector3(chunkSize,1,chunkSize),);const sphere=new THREE.Sphere();box.getBoundingSphere(sphere);return{posAttr:new THREE.BufferAttribute(positions,3),uvAttr:new THREE.BufferAttribute(uvs,2),indexAttr:new THREE.BufferAttribute(indices,1),box,sphere,};}
export class WaterSystem{private readonly group=new THREE.Group();private readonly math:IWorldMathEngine | null;private readonly bundle:WaterMaterialBundle;private readonly chunkSize:number;private readonly geometries:THREE.BufferGeometry[]=[];private readonly lakes:Array<{mesh:THREE.Mesh;x:number;z:number}>=[];private readonly sharedChunk:SharedChunkBuffers | null=null;private readonly activeChunks=new Map<string,WaterChunkSlot>();private readonly freePool:WaterChunkSlot[]=[];private readonly neededKeys=new Set<string>();private lastTerrainVersion=-1;constructor(scene:THREE.Scene,math:IWorldMathEngine | null=null){this.math=math;this.chunkSize=WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize :64;if (WORLD_CONFIG.infiniteWorld){this.bundle=createInfiniteWaterMaterial(floatingOrigin.uOriginOffset);this.sharedChunk=buildSharedWaterBuffers(this.chunkSize);} else{this.bundle=createTslWaterMaterial();const w=WORLD_CONFIG;const specs=[{x:w.oasisX,z:w.oasisZ,r:w.oasisRadius + 6.2},{x:w.highlandLakeX,z:w.highlandLakeZ,r:w.highlandLakeRadius + 7.2},];for (const sp of specs){const geom=createWaterDiscGeometry(sp.r,40,8);this.geometries.push(geom);const mesh=new THREE.Mesh(geom,this.bundle.material);mesh.position.set(sp.x - floatingOrigin.originX,w.waterLevel,sp.z - floatingOrigin.originZ,);mesh.matrixAutoUpdate=false;mesh.updateMatrix();mesh.renderOrder=5;this.group.add(mesh);this.lakes.push({mesh,x:sp.x,z:sp.z});}}
scene.add(this.group);}
private acquireWaterChunk(cx:number,cz:number,precomputedDepths?:Float32Array,):WaterChunkSlot | null{if (!this.sharedChunk) return null;if ((!precomputedDepths||precomputedDepths.length!==WATER_VERTS)&&!this.math){return null;}
let slot=this.freePool.pop();if (!slot){const geom=new THREE.BufferGeometry();geom.setAttribute("position",this.sharedChunk.posAttr);geom.setAttribute("uv",this.sharedChunk.uvAttr);geom.setIndex(this.sharedChunk.indexAttr);const depthAttr=new THREE.BufferAttribute(new Float32Array(WATER_VERTS),1,);depthAttr.setUsage(THREE.DynamicDrawUsage);geom.setAttribute("aWaterDepth",depthAttr);geom.boundingBox=this.sharedChunk.box.clone();geom.boundingSphere=this.sharedChunk.sphere.clone();this.geometries.push(geom);const mesh=new THREE.Mesh(geom,this.bundle.material);mesh.frustumCulled=true;mesh.matrixAutoUpdate=false;mesh.renderOrder=5;mesh.visible=false;this.group.add(mesh);slot={cx,cz,mesh,depthAttr};}
slot.cx=cx;slot.cz=cz;const depths=slot.depthAttr.array as Float32Array;const originX=cx * this.chunkSize;const originZ=cz * this.chunkSize;const wl=WORLD_CONFIG.waterLevel;if (precomputedDepths&&precomputedDepths.length===WATER_VERTS){depths.set(precomputedDepths);} else if (this.math){const step=this.chunkSize / WATER_SEGS;let vi=0;for (let iz=0;iz<=WATER_SEGS;iz++){const wz=originZ + iz * step;for (let ix=0;ix<=WATER_SEGS;ix++){const wx=originX + ix * step;depths[vi++]=wl - this.math.get_terrain_height(wx,wz);}}}
slot.depthAttr.needsUpdate=true;slot.mesh.position.set(originX - floatingOrigin.originX,wl,originZ - floatingOrigin.originZ,);slot.mesh.updateMatrix();slot.mesh.visible=true;return slot;}
private syncWaterChunks(terrainChunks:ActiveChunkMeta[]):void{const threshold=WORLD_CONFIG.waterLevel + 0.15;this.neededKeys.clear();for (let i=0;i < terrainChunks.length;i++){const meta=terrainChunks[i];if (meta.minHeight>=threshold) continue;this.neededKeys.add(`${meta.cx},${meta.cz}`);}
for (const [key,slot] of this.activeChunks){if (!this.neededKeys.has(key)){slot.mesh.visible=false;this.freePool.push(slot);this.activeChunks.delete(key);}}
for (let i=0;i < terrainChunks.length;i++){const meta=terrainChunks[i];if (meta.minHeight>=threshold) continue;const key=`${meta.cx},${meta.cz}`;if (this.activeChunks.has(key)) continue;const slot=this.acquireWaterChunk(meta.cx,meta.cz,meta.waterDepths);if (slot) this.activeChunks.set(key,slot);}}
public resetForSeed():void{for (const slot of this.activeChunks.values()){slot.mesh.visible=false;this.freePool.push(slot);}
this.activeChunks.clear();this.lastTerrainVersion=-1;}
public updateOriginOffset():void{const y=WORLD_CONFIG.waterLevel;const ox=floatingOrigin.originX;const oz=floatingOrigin.originZ;for (const lake of this.lakes){lake.mesh.position.set(lake.x - ox,y,lake.z - oz);lake.mesh.updateMatrix();}
for (const slot of this.activeChunks.values()){slot.mesh.position.set(slot.cx * this.chunkSize - ox,y,slot.cz * this.chunkSize - oz);slot.mesh.updateMatrix();}}
public update(elapsed:number,day:number,storm:number,nvStrength:number,skyColor:THREE.Color,sunColor:THREE.Color,sunDir:THREE.Vector3,terrainChunks?:ActiveChunkMeta[],terrainVersion?:number,effectiveFogEnd?:number,focusPos?:THREE.Vector3,):void{if (WORLD_CONFIG.infiniteWorld&&terrainChunks){if (terrainVersion===undefined||terrainVersion!==this.lastTerrainVersion){if (terrainVersion!==undefined){this.lastTerrainVersion=terrainVersion;}
this.syncWaterChunks(terrainChunks);}
if (focusPos&&effectiveFogEnd!==undefined){const fogCullDist=effectiveFogEnd + 40;const half=this.chunkSize * 0.5;for (const slot of this.activeChunks.values()){const cxW=slot.cx * this.chunkSize + half;const czW=slot.cz * this.chunkSize + half;const visible=Math.hypot(cxW - focusPos.x,czW - focusPos.z)<=fogCullDist;if (slot.mesh.visible!==visible){slot.mesh.visible=visible;}}}}
const b=this.bundle;b.uTime.value=elapsed;b.uStorm.value=storm;b.uDayFactor.value=day;b.uSkyColor.value.copy(skyColor);b.uSunColor.value.copy(sunColor);b.uSunDir.value.copy(sunDir);const stormDim=1 - storm * 0.42;let dR=0.015 + (0.03 * stormDim - 0.015) * day;let dG=0.06 + (0.26 * stormDim - 0.06) * day;let dB=0.13 + (0.4 * stormDim - 0.13) * day;let sR=0.03 + (0.08 * stormDim - 0.03) * day;let sG=0.12 + (0.5 * stormDim - 0.12) * day;let sB=0.2 + (0.6 * stormDim - 0.2) * day;if (nvStrength > 0.01){const nv=nvStrength * 0.55;dR=dR * (1 - nv) + 0.04 * nv;dG=dG * (1 - nv) + 0.34 * nv;dB=dB * (1 - nv) + 0.24 * nv;sR=sR * (1 - nv) + 0.1 * nv;sG=sG * (1 - nv) + 0.58 * nv;sB=sB * (1 - nv) + 0.42 * nv;}
b.uDeepColor.value.setRGB(dR,dG,dB);b.uShallowColor.value.setRGB(sR,sG,sB);}
public dispose(scene:THREE.Scene):void{scene.remove(this.group);this.activeChunks.clear();this.freePool.length=0;for (const g of this.geometries) g.dispose();this.geometries.length=0;this.bundle.material.dispose();}}
```
### `client_v2/web/src/engine/world/worldManager.ts` | 7360B | 2026-12-04 23:43:56
```typescript
import * as THREE from "three";import type{GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";import type{KTX2Loader} from "three/examples/jsm/loaders/KTX2Loader.js";import{localEngineMutable} from "../../store/mutableCache";import type{GraphicsQuality,WeatherType} from "../../types";import{floatingOrigin} from "../floatingOrigin";import type{GameRenderer} from "../rendererFactory";import type{IWorldMathEngine} from "../wasmBridge";import{setWorkerWorldSeed} from "../workers/wasmWorkerClient";import{AtmosphereSystem} from "./atmosphereSystem";import{type CloudShadowUniforms,createCloudShadowUniforms,updateCloudShadows,} from "./cloudShadows";import{InteractiveGrassSystem} from "./grassSystem";import{NightFirefliesSystem} from "./nightFireflies";import{ProceduralSkyIbl} from "./proceduralIbl";import{PropInstancer} from "./propInstancer";import{syncFoliageNightLift} from "./propLayerBuilder";import{ShadowCascadeSystem} from "./shadowCascades";import{TerrainChunkSystem} from "./terrainChunks";import{WaterSystem} from "./waterSystem";export class WorldManager{private readonly scene:THREE.Scene;private readonly math:IWorldMathEngine;private readonly shadows:ShadowCascadeSystem;private readonly terrain:TerrainChunkSystem;private readonly water:WaterSystem;private readonly atmosphere:AtmosphereSystem;private readonly props:PropInstancer;private readonly grass:InteractiveGrassSystem;private readonly fireflies:NightFirefliesSystem;private readonly ibl:ProceduralSkyIbl;private readonly cloudUniforms:CloudShadowUniforms;private readonly renderFocusBuf=new THREE.Vector3();private lastWorldSeed:number;private currentQuality:GraphicsQuality;constructor(scene:THREE.Scene,math:IWorldMathEngine,loader:GLTFLoader,ktx2Loader:KTX2Loader,camera:THREE.PerspectiveCamera,renderer:GameRenderer,initialQuality:GraphicsQuality,){this.scene=scene;this.math=math;this.currentQuality=initialQuality;this.lastWorldSeed=localEngineMutable.worldSeed;this.math.set_world_seed(this.lastWorldSeed);void setWorkerWorldSeed(this.lastWorldSeed);this.shadows=new ShadowCascadeSystem(scene,camera,initialQuality);this.cloudUniforms=createCloudShadowUniforms();this.props=new PropInstancer(scene,math,loader,renderer,initialQuality,(cx,cz)=>this.terrain.hasActiveChunk(cx,cz),);this.terrain=new TerrainChunkSystem(scene,math,ktx2Loader,initialQuality,{shouldIncludeProps:(cx,cz,dist)=>dist<=this.props.getPropRadius(this.currentQuality)&&!this.props.hasChunkProps(cx,cz),onChunkPropsReady:(cx,cz,layers,isChunkLocal)=>this.props.ingestChunkProps(cx,cz,layers,isChunkLocal),onChunkMounted:()=>this.props.markDirty(),},this.cloudUniforms,);this.water=new WaterSystem(scene,math);this.atmosphere=new AtmosphereSystem(scene);this.ibl=new ProceduralSkyIbl(scene,renderer);this.grass=new InteractiveGrassSystem(scene,math,this.cloudUniforms);this.fireflies=new NightFirefliesSystem(scene,math);}
public startPropLoading():void{this.props.startLoadingLayers();}
public get effectiveFogEnd():number{return this.atmosphere.effectiveFogEnd;}
public onCameraProjectionChanged():void{this.shadows.onCameraProjectionChanged();}
public onOriginShifted():void{this.terrain.updateOriginOffset();this.props.updateOriginOffset();this.water.updateOriginOffset();this.grass.invalidateOrigin();this.fireflies.invalidateOrigin();this.shadows.markDirty();}
public update(dt:number,elapsed:number,worldFocusPos:THREE.Vector3,camera:THREE.PerspectiveCamera,worldTime:number,weather:WeatherType,quality:GraphicsQuality,brightness:number,nightVision:boolean,myModel:string,renderer:GameRenderer,):void{this.currentQuality=quality;if (localEngineMutable.worldSeed!==this.lastWorldSeed){this.lastWorldSeed=localEngineMutable.worldSeed;const prevOx=floatingOrigin.originX;const prevOz=floatingOrigin.originZ;floatingOrigin.reset();if (prevOx!==0||prevOz!==0){camera.position.x+=prevOx;camera.position.z+=prevOz;camera.updateMatrixWorld();}
this.math.set_world_seed(this.lastWorldSeed);void setWorkerWorldSeed(this.lastWorldSeed);this.terrain.resetForSeed();this.props.resetForSeed();this.water.resetForSeed();this.water.updateOriginOffset();this.grass.invalidate();this.fireflies.invalidate();}
this.terrain.update(worldFocusPos,quality,this.shadows.maxFar);this.renderFocusBuf.set(worldFocusPos.x - floatingOrigin.originX,worldFocusPos.y,worldFocusPos.z - floatingOrigin.originZ,);this.atmosphere.update(dt,elapsed,this.renderFocusBuf,camera,this.shadows,worldTime,weather,quality,brightness,nightVision,myModel,renderer,);updateCloudShadows(this.cloudUniforms,elapsed,weather,this.atmosphere.dayFactor,dt,);this.water.update(elapsed,this.atmosphere.dayFactor,this.atmosphere.stormBlend,this.atmosphere.nvStrength,this.atmosphere.skyHorizonColor,this.atmosphere.sunLightColor,this.atmosphere.sunDirection,this.terrain.getActiveChunkMeta(),this.terrain.activeVersion,this.atmosphere.effectiveFogEnd,worldFocusPos,);this.ibl.update(quality,this.atmosphere.dayFactor,this.atmosphere.stormBlend,nightVision,this.atmosphere.skyHorizonColor,this.atmosphere.skyZenithColor,this.atmosphere.sunLightColor,this.atmosphere.sunDirection,elapsed,);this.props.syncImpostorLighting(this.atmosphere.impostorLightTint);syncFoliageNightLift(this.atmosphere.dayFactor,this.atmosphere.nvStrength,);this.props.update(camera,worldFocusPos,quality,this.atmosphere.effectiveFogEnd,);this.grass.update(elapsed,worldFocusPos,camera,weather,quality,this.atmosphere.impostorLightTint,);this.fireflies.update(elapsed,worldFocusPos,camera,this.atmosphere.dayFactor,this.atmosphere.stormBlend,quality,);}
public dispose():void{this.terrain.dispose(this.scene);this.water.dispose(this.scene);this.ibl.dispose();this.atmosphere.dispose();this.props.dispose();this.grass.dispose();this.fireflies.dispose();this.shadows.dispose();}}
```
### `client_v2/web/src/features/chat/ChatBox.tsx` | 4450B | 2026-11-29 23:00:24
```tsx
import React,{useEffect,useRef,useState} from "react";import{ipcSocket} from "../../services/ipcSocket";import{useGameStore} from "../../store/useGameStore";export const ChatBox:React.FC=()=>{const chatMessages=useGameStore((s)=>s.chatMessages);const isChatVisible=useGameStore((s)=>s.isChatVisible);const isChatOpen=useGameStore((s)=>s.isChatOpen);const setChatOpen=useGameStore((s)=>s.setChatOpen);const [text,setText]=useState("");const inputRef=useRef<HTMLInputElement>(null);const listRef=useRef<HTMLDivElement>(null);useEffect(()=>{if (isChatOpen&&inputRef.current){inputRef.current.focus();}},[isChatOpen]);useEffect(()=>{if (listRef.current){listRef.current.scrollTop=listRef.current.scrollHeight;}},[chatMessages]);if (!isChatVisible) return null;const closeChat=()=>{inputRef.current?.blur();setChatOpen(false);};const handleSubmit=(e:React.FormEvent)=>{e.preventDefault();const trimmed=text.trim();if (trimmed){ipcSocket.sendChat(trimmed);setText("");}
closeChat();};const handleKeyDown=(e:React.KeyboardEvent<HTMLInputElement>)=>{e.stopPropagation();if (e.key==="Escape"){closeChat();}};return (<div style={{position:"absolute",top:"64px",right:"16px",width:"min(300px, calc(100vw - 32px))",pointerEvents:"auto",display:"flex",flexDirection:"column",gap:"6px",}}><div ref={listRef} style={{maxHeight:"155px",overflowY:"auto",background:isChatOpen ? "rgba(15, 23, 42, 0.90)" :"rgba(15, 23, 42, 0.58)",borderRadius:"10px",padding:"8px 12px",display:"flex",flexDirection:"column",gap:"4px",fontSize:"11.5px",border:"1px solid rgba(255,255,255,0.12)",boxShadow:"0 4px 16px rgba(0,0,0,0.35)",}}>{chatMessages.length===0 ? (<div style={{color:"#cbd5e1",fontSize:"11px"}}>💬 Nhấn <b>[Enter]</b> để chat cùng phòng LAN / Online.</div>) :(chatMessages.map((m)=>(<div key={m.id} style={{lineHeight:1.35,wordBreak:"break-word"}}>{m.isSystem ? (<span style={{color:"#fde047",fontWeight:600}}>{m.text}</span>) :(<><span style={{color:"#34d399",fontWeight:700}}>{m.sender}:{" "}</span><span style={{color:"#f8fafc"}}>{m.text}</span></>)}</div>)))}</div>{isChatOpen ? (<form onSubmit={handleSubmit}><input ref={inputRef} type="text" value={text} onChange={(e)=>setText(e.target.value)} onKeyDown={handleKeyDown} onBlur={closeChat} placeholder="Nhập tin nhắn (Enter gửi, Esc thoát)..." maxLength={140} style={{width:"100%",padding:"8px 10px",background:"rgba(15, 23, 42, 0.96)",border:"1px solid #10b981",borderRadius:"8px",color:"#fff",fontSize:"12px",outline:"none",}}/></form>) :(<button onClick={(e)=>{e.currentTarget.blur();setChatOpen(true);}} style={{alignSelf:"flex-end",background:"rgba(15, 23, 42, 0.78)",border:"1px solid rgba(255,255,255,0.15)",borderRadius:"7px",padding:"4px 10px",color:"#cbd5e1",fontSize:"10.5px",cursor:"pointer",}}>💬 Nhấn [Enter] để Chat</button>)}</div>);};
```
### `client_v2/web/src/features/leaderboard/LeaderboardModal.tsx` | 8636B | 2026-11-27 00:20:00
```tsx
import React from "react";import{createPortal} from "react-dom";import{getDinoSpec} from "../../config/species";import{ipcSocket} from "../../services/ipcSocket";import{playersMutable} from "../../store/mutableCache";import{useGameStore} from "../../store/useGameStore";export const LeaderboardModal:React.FC=()=>{const showLeaderboard=useGameStore((s)=>s.showLeaderboard);const setShowLeaderboard=useGameStore((s)=>s.setShowLeaderboard);const myId=useGameStore((s)=>s.myId);const myPackId=useGameStore((s)=>s.packId);const selectedModel=useGameStore((s)=>s.selectedModel);const playerIds=useGameStore((s)=>s.playerIds);if (!showLeaderboard||typeof document==="undefined") return null;const myDiet=getDinoSpec(selectedModel).diet;const list=playerIds.map((id)=>playersMutable[id]).filter(Boolean).sort((a,b)=>{if (Boolean(a.isAi)!==Boolean(b.isAi)) return a.isAi ? 1 :-1;const killDiff=(b.kills||0) - (a.kills||0);if (killDiff!==0) return killDiff;return (b.growth||0) - (a.growth||0);});return createPortal(<div onMouseDown={(e)=>e.stopPropagation()} onClick={()=>setShowLeaderboard(false)} style={{position:"fixed",inset:0,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(2, 6, 23, 0.58)",pointerEvents:"auto",zIndex:900,}}><div onClick={(e)=>e.stopPropagation()} style={{width:"min(650px, 94vw)",maxHeight:"76vh",overflowY:"auto",background:"var(--bg-panel-solid)",border:"1px solid var(--border-emerald)",borderRadius:"14px",padding:"16px 20px",boxShadow:"var(--shadow-modal)",}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px",gap:"8px",flexWrap:"wrap",}}><span style={{fontSize:"15px",fontWeight:800,color:"#4ade80"}}>🏆 BẢNG SINH TỒN &amp;BẦY ĐÀN ({list.length})</span><div style={{display:"flex",alignItems:"center",gap:"8px"}}>{myPackId&&(<button onClick={()=>ipcSocket.sendPackLeave()} style={{background:"rgba(239, 68, 68, 0.22)",border:"1px solid rgba(239, 68, 68, 0.55)",color:"#fca5a5",padding:"4px 10px",borderRadius:"6px",fontSize:"11px",fontWeight:700,cursor:"pointer",}}>🚪 Rời Bầy Đàn</button>)}<button onClick={()=>setShowLeaderboard(false)} style={{background:"#1e293b",border:"1px solid rgba(255,255,255,0.16)",color:"#cbd5e1",padding:"4px 10px",borderRadius:"6px",fontSize:"11px",fontWeight:700,cursor:"pointer",}}>Đóng [Tab]</button></div></div><table style={{width:"100%",borderCollapse:"collapse",fontSize:"12px",}}><thead><tr style={{color:"#94a3b8",borderBottom:"1px solid rgba(255,255,255,0.12)",}}><th style={{textAlign:"left",padding:"6px 4px"}}>Tên</th><th style={{textAlign:"left",padding:"6px 4px"}}>Loài</th><th style={{textAlign:"right",padding:"6px 4px"}}>Lớn</th><th style={{textAlign:"right",padding:"6px 4px"}}>HP</th><th style={{textAlign:"right",padding:"6px 4px"}}>Hạ gục</th><th style={{textAlign:"right",padding:"6px 4px"}}>Bầy đàn</th></tr></thead><tbody>{list.map((p)=>{const isMe=p.id===myId;const spec=getDinoSpec(p.model);const isSamePack=Boolean(!p.isAi&&myPackId&&p.packId===myPackId,);const canInvite=!isMe&&!p.isAi&&!isSamePack&&(p.diet||spec.diet)===myDiet;return (<tr key={p.id} style={{background:isMe ? "rgba(16, 185, 129, 0.16)" :isSamePack ? "rgba(56, 189, 248, 0.14)" :"transparent",borderBottom:"1px solid rgba(255,255,255,0.06)",}}><td style={{padding:"7px 4px",fontWeight:isMe||isSamePack ? 800 :600,color:isMe ? "#4ade80" :isSamePack ? "#7dd3fc" :"#f8fafc",}}>{p.isAi ? "🤖 " :isSamePack ? "🐾 " :"🦖 "} {p.name} {p.isResting ? " 💤" :""}</td><td style={{padding:"7px 4px",color:"#cbd5e1"}}>{spec.icon}{spec.name}</td><td style={{padding:"7px 4px",textAlign:"right",color:"#fde047",fontWeight:700,}}>{Math.round((p.growth||0.45) * 100)}%</td><td style={{padding:"7px 4px",textAlign:"right",color:"#fca5a5",}}>{Math.round(p.hp||0)}/{p.maxHp||100}</td><td style={{padding:"7px 4px",textAlign:"right",color:"#f87171",fontWeight:800,}}>{p.kills||0}</td><td style={{padding:"7px 4px",textAlign:"right"}}>{isSamePack ? (<span style={{color:"#38bdf8",fontSize:"11px",fontWeight:800,}}>Đồng đội</span>) :canInvite ? (<button onClick={()=>ipcSocket.sendPackInvite(p.id)} style={{background:"rgba(14, 165, 233, 0.25)",border:"1px solid #38bdf8",color:"#7dd3fc",padding:"3px 8px",borderRadius:"5px",fontSize:"10.5px",fontWeight:700,cursor:"pointer",}}>+ Mời</button>) :(<span style={{color:"#475569",fontSize:"11px"}}>—</span>)}</td></tr>);})}</tbody></table></div></div>,document.body,);};
```
### `client_v2/web/src/features/login/LoginScreen.tsx` | 11604B | 2026-12-04 23:20:39
```tsx
import React,{useEffect,useState} from "react";import{DINO_LIST} from "../../config/species";import{preloadSpecies} from "../../engine/entities/dinoMaterials";import{ipcSocket} from "../../services/ipcSocket";import{useGameStore} from "../../store/useGameStore";import type{DinoModelType} from "../../types";export const LoginScreen:React.FC=()=>{const serverConnected=useGameStore((s)=>s.serverConnected);const myName=useGameStore((s)=>s.myName);const selectedModel=useGameStore((s)=>s.selectedModel);const setMyName=useGameStore((s)=>s.setMyName);const setSelectedModel=useGameStore((s)=>s.setSelectedModel);const [nameInput,setNameInput]=useState(myName||"Apex Predator");const [submitting,setSubmitting]=useState(false);useEffect(()=>{void preloadSpecies(selectedModel);},[selectedModel]);const handleStartGame=(e:React.FormEvent)=>{e.preventDefault();if (!serverConnected||submitting) return;const trimmed=nameInput.trim()||"Wild Raptor";setMyName(trimmed);setSubmitting(true);ipcSocket.join(trimmed,selectedModel);window.setTimeout(()=>setSubmitting(false),1500);};return (<div style={{position:"fixed",inset:0,display:"flex",alignItems:"center",justifyContent:"center",background:"radial-gradient(circle at center, rgba(17,24,39,0.58) 0%, rgba(3,7,18,0.82) 100%)",color:"#f3f4f6",zIndex:100,padding:"16px",}}><div style={{position:"relative",width:"100%",maxWidth:"740px",maxHeight:"94vh",display:"flex",flexDirection:"column",padding:"24px 26px",background:"var(--bg-panel-solid)",border:"1px solid var(--border-emerald)",borderRadius:"16px",boxShadow:"var(--shadow-modal)",textAlign:"center",}}><div style={{fontSize:"36px",lineHeight:1,marginBottom:"6px"}}>🦖</div><h1 style={{fontSize:"24px",fontWeight:900,letterSpacing:"2px",textTransform:"uppercase",margin:"0 0 4px 0",background:"linear-gradient(135deg, #4ade80 0%, #10b981 50%, #059669 100%)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",}}>Dino Isle 3D Web</h1><p style={{fontSize:"11px",color:"#9ca3af",margin:"0 0 12px 0",letterSpacing:"0.6px",}}>RUST WASM CORE + THREE.JS INSTANCED 3D ({DINO_LIST.length} LOÀI SẴN SÀNG)</p><div style={{display:"flex",justifyContent:"center",alignItems:"center",flexWrap:"wrap",gap:"8px",marginBottom:"16px",}}><StatusPill ok={serverConnected} okText={`Server Go (${ipcSocket.getUrl()}): Đã kết nối`} waitText={`Đang chờ Server Go (${ipcSocket.getUrl()})...`}/>{!serverConnected&&(<button type="button" onClick={()=>ipcSocket.reconnectNow()} style={{padding:"4px 10px",borderRadius:"9999px",border:"1px solid rgba(56, 189, 248, 0.5)",background:"rgba(14, 165, 233, 0.16)",color:"#7dd3fc",fontSize:"11px",fontWeight:700,cursor:"pointer",}}>🔄 Kết nối lại</button>)}</div><form onSubmit={handleStartGame} style={{display:"flex",flexDirection:"column",minHeight:0}}><div style={{textAlign:"left",marginBottom:"14px"}}><label style={{display:"block",fontSize:"11px",fontWeight:700,textTransform:"uppercase",color:"#34d399",marginBottom:"8px",letterSpacing:"1px",}}>CHỌN LOÀI KHỦNG LONG</label><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill, minmax(195px, 1fr))",gap:"10px",maxHeight:"260px",overflowY:"auto",paddingRight:"4px",}}>{DINO_LIST.map((dino)=>{const isSelected=selectedModel.toLowerCase()===dino.id.toLowerCase();const isHerb=dino.diet==="herbivore";return (<div key={dino.id} onClick={()=>setSelectedModel(dino.id as DinoModelType)} style={{background:isSelected ? "rgba(16, 185, 129, 0.16)" :"rgba(0, 0, 0, 0.42)",border:isSelected ? "2px solid #10b981" :"1px solid rgba(255, 255, 255, 0.1)",borderRadius:"10px",padding:"10px 12px",cursor:"pointer",transition:"all 0.15s ease",}}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"5px",}}><span style={{fontSize:"20px"}}>{dino.icon}</span><span style={{fontSize:"9px",fontWeight:800,padding:"2px 5px",borderRadius:"4px",background:isHerb ? "rgba(34, 197, 94, 0.25)" :"rgba(249, 115, 22, 0.25)",color:isHerb ? "#86efac" :"#fdba74",}}>{dino.badge}</span></div><div style={{fontSize:"12px",fontWeight:700,color:isSelected ? "#4ade80" :"#f3f4f6",marginBottom:"3px",}}>{dino.name}</div><div style={{fontSize:"10px",color:"#9ca3af",lineHeight:1.35,marginBottom:"6px",}}>{dino.description}</div><div style={{display:"flex",justifyContent:"space-between",fontSize:"9.5px",fontWeight:700,color:"#cbd5e1",borderTop:"1px solid rgba(255,255,255,0.08)",paddingTop:"5px",}}><span style={{color:"#fca5a5"}}>❤️{dino.baseMaxHp}</span><span style={{color:"#fdba74"}}>⚔️{dino.biteDamage}</span><span style={{color:"#7dd3fc"}}>⚡{dino.special.name}</span></div></div>);})}</div></div><div style={{textAlign:"left",marginBottom:"16px"}}><label style={{display:"block",fontSize:"11px",fontWeight:600,textTransform:"uppercase",color:"#9ca3af",marginBottom:"6px",letterSpacing:"1px",}}>Tên Khủng Long (Player Name)</label><input type="text" value={nameInput} onChange={(e)=>setNameInput(e.target.value)} placeholder="Nhập tên khủng long..." maxLength={20} required style={{width:"100%",padding:"11px 14px",background:"rgba(0, 0, 0, 0.5)",border:"1px solid rgba(34, 197, 94, 0.4)",borderRadius:"8px",color:"#fff",fontSize:"14px",outline:"none",}}/></div><button type="submit" disabled={!serverConnected||submitting} style={{width:"100%",padding:"13px 20px",background:serverConnected ? "linear-gradient(135deg, #16a34a 0%, #15803d 100%)" :"rgba(51, 65, 85, 0.85)",border:"none",borderRadius:"8px",color:"#fff",fontSize:"15px",fontWeight:700,letterSpacing:"1px",textTransform:"uppercase",cursor:serverConnected ? "pointer" :"not-allowed",boxShadow:serverConnected ? "0 4px 20px rgba(22, 163, 74, 0.4)" :"none",}}>{submitting ? "ĐANG VÀO ĐẢO..." :serverConnected ? "VÀO SINH TỒN (ENTER THE ISLE)" :"HÃY BẬT SERVER GO (:8080) TRƯỚC"}</button></form></div></div>);};const StatusPill:React.FC<{ok:boolean;okText:string;waitText:string;}>=({ok,okText,waitText})=>(<div style={{display:"inline-flex",alignItems:"center",gap:"7px",padding:"4px 12px",background:"rgba(0, 0, 0, 0.42)",border:"1px solid rgba(255, 255, 255, 0.08)",borderRadius:"9999px",fontSize:"11.5px",}}><span style={{width:"8px",height:"8px",borderRadius:"50%",background:ok ? "#22c55e" :"#eab308",}}/><span style={{color:ok ? "#86efac" :"#fde047"}}>{ok ? okText :waitText}</span></div>);
```
### `client_v2/web/src/features/map/WorldMapModal.tsx` | 13356B | 2026-12-04 14:15:03
```tsx
import React,{useEffect,useRef,useState} from "react";import{createPortal} from "react-dom";import{getTerrainHeight,WORLD_CONFIG} from "../../config/world";import{getLoadedWorldMathEngine} from "../../engine/wasmBridge";import{localTransformMutable} from "../../store/mutableCache";import{useGameStore} from "../../store/useGameStore";import{getBiomeDisplayName,getOrBuildTerrainCanvas,MAP_PX,MAP_ZOOM_SPANS,mapToWorld,type MapZoomSpan,regionMapToWorld,renderInfiniteWorldMapFrame,renderWorldMapFrame,} from "./mapRenderer";const btnStyle=(active=false):React.CSSProperties=>({background:active ? "rgba(16, 185, 129, 0.28)" :"#1e293b",border:active ? "1px solid #10b981" :"1px solid rgba(56, 189, 248, 0.45)",color:active ? "#4ade80" :"#7dd3fc",padding:"5px 9px",borderRadius:"7px",fontSize:"11px",fontWeight:700,cursor:"pointer",});export const WorldMapModal:React.FC=()=>{const isMapOpen=useGameStore((s)=>s.isMapOpen);const setMapOpen=useGameStore((s)=>s.setMapOpen);const mapWaypoint=useGameStore((s)=>s.mapWaypoint);const setMapWaypoint=useGameStore((s)=>s.setMapWaypoint);const canvasRef=useRef<HTMLCanvasElement>(null);const coordLabelRef=useRef<HTMLDivElement>(null);const backdropPressRef=useRef(false);const [isRound,setIsRound]=useState(false);const [zoomSpan,setZoomSpan]=useState<MapZoomSpan>(1024);const viewCenterRef=useRef({x:0,z:0});const zoomSpanRef=useRef<MapZoomSpan>(1024);zoomSpanRef.current=zoomSpan;const dragRef=useRef({active:false,startX:0,startY:0,lastX:0,lastY:0,moved:false,});useEffect(()=>{if (!isMapOpen) return;if (WORLD_CONFIG.infiniteWorld){viewCenterRef.current={x:localTransformMutable.x,z:localTransformMutable.z,};}
const legacyBg=WORLD_CONFIG.infiniteWorld ? null :getOrBuildTerrainCanvas();const ctx=canvasRef.current?.getContext("2d")??null;if (!ctx) return;let animId=0;let lastDraw=0;const draw=(now:number)=>{const st=useGameStore.getState();if (WORLD_CONFIG.infiniteWorld){renderInfiniteWorldMapFrame(ctx,now,viewCenterRef.current.x,viewCenterRef.current.z,zoomSpanRef.current,st.myId,st.packId,st.mapWaypoint,);} else if (legacyBg){renderWorldMapFrame(ctx,legacyBg,now,st.myId,st.packId,st.mapWaypoint,);}};draw(performance.now());const loop=(now:number)=>{if (now - lastDraw>=50){lastDraw=now;draw(now);}
animId=requestAnimationFrame(loop);};animId=requestAnimationFrame(loop);return ()=>cancelAnimationFrame(animId);},[isMapOpen]);useEffect(()=>{if (!isMapOpen||!WORLD_CONFIG.infiniteWorld) return;const canvas=canvasRef.current;if (!canvas) return;const onWheel=(e:WheelEvent)=>{if (e.deltaY===0) return;e.preventDefault();e.stopPropagation();const curIdx=MAP_ZOOM_SPANS.indexOf(zoomSpanRef.current);const nextIdx=e.deltaY < 0 ? Math.max(0,curIdx - 1) :Math.min(MAP_ZOOM_SPANS.length - 1,curIdx + 1);setZoomSpan(MAP_ZOOM_SPANS[nextIdx]);};canvas.addEventListener("wheel",onWheel,{passive:false});return ()=>canvas.removeEventListener("wheel",onWheel);},[isMapOpen]);if (!isMapOpen||typeof document==="undefined") return null;const getCoordsFromMouse=(e:React.MouseEvent<HTMLCanvasElement>,):[number,number]=>{const rect=e.currentTarget.getBoundingClientRect();const mx=(e.clientX - rect.left) * (MAP_PX / Math.max(1,rect.width));const my=(e.clientY - rect.top) * (MAP_PX / Math.max(1,rect.height));if (WORLD_CONFIG.infiniteWorld){return regionMapToWorld(mx,my,viewCenterRef.current.x,viewCenterRef.current.z,zoomSpanRef.current,);}
return mapToWorld(mx,my);};const handlePointerDown=(e:React.PointerEvent<HTMLCanvasElement>)=>{if (!WORLD_CONFIG.infiniteWorld||e.button!==0) return;e.currentTarget.setPointerCapture(e.pointerId);dragRef.current={active:true,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false,};};const handlePointerMove=(e:React.PointerEvent<HTMLCanvasElement>)=>{if (WORLD_CONFIG.infiniteWorld&&dragRef.current.active){const rect=e.currentTarget.getBoundingClientRect();const dxPx=e.clientX - dragRef.current.lastX;const dyPx=e.clientY - dragRef.current.lastY;dragRef.current.lastX=e.clientX;dragRef.current.lastY=e.clientY;if (Math.hypot(e.clientX - dragRef.current.startX,e.clientY - dragRef.current.startY,) > 5){dragRef.current.moved=true;}
const scaleX=zoomSpanRef.current / Math.max(1,rect.width);const scaleY=zoomSpanRef.current / Math.max(1,rect.height);viewCenterRef.current.x-=dxPx * scaleX;viewCenterRef.current.z-=dyPx * scaleY;}
if (!coordLabelRef.current) return;const [wx,wz]=getCoordsFromMouse(e);const h=getLoadedWorldMathEngine()?.get_terrain_height(wx,wz)??getTerrainHeight(wx,wz);const wy=Math.round(h * 10) / 10;const biomeSuffix=WORLD_CONFIG.infiniteWorld ? ` | ${getBiomeDisplayName(wx, wz)}` :"";coordLabelRef.current.textContent=`Con trỏ: X ${wx} | Z ${wz} | Cao ${wy}m${biomeSuffix}`;};const handlePointerUp=(e:React.PointerEvent<HTMLCanvasElement>)=>{if (!dragRef.current.active) return;dragRef.current.active=false;if (e.currentTarget.hasPointerCapture(e.pointerId)){e.currentTarget.releasePointerCapture(e.pointerId);}};const handleMapClick=(e:React.MouseEvent<HTMLCanvasElement>)=>{if (dragRef.current.moved){dragRef.current.moved=false;return;}
const [wx,wz]=getCoordsFromMouse(e);setMapWaypoint({x:wx,z:wz});};const handleMapContextMenu=(e:React.MouseEvent<HTMLCanvasElement>)=>{e.preventDefault();setMapWaypoint(null);};const handleMapMouseLeave=()=>{if (!coordLabelRef.current) return;coordLabelRef.current.textContent=`Vị trí bạn: X ${Math.round(localTransformMutable.x)} | Z ${Math.round(localTransformMutable.z)}`;};const recenterToPlayer=()=>{viewCenterRef.current={x:localTransformMutable.x,z:localTransformMutable.z,};};return createPortal(<div onMouseDown={(e)=>{e.stopPropagation();backdropPressRef.current=e.target===e.currentTarget;}} onClick={(e)=>{if (e.target===e.currentTarget&&backdropPressRef.current){setMapOpen(false);}
backdropPressRef.current=false;}} style={{position:"fixed",inset:0,background:"rgba(2, 6, 23, 0.86)",display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"auto",zIndex:950,padding:"16px",}}><div onClick={(e)=>e.stopPropagation()} style={{background:"var(--bg-panel-solid)",border:"1px solid rgba(52, 211, 153, 0.5)",borderRadius:"18px",padding:"16px 20px",boxShadow:"var(--shadow-modal)",display:"flex",flexDirection:"column",alignItems:"center",gap:"12px",maxWidth:"94vw",maxHeight:"95vh",}}><div style={{width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",gap:"12px",flexWrap:"wrap",}}><div><div style={{fontSize:"15px",fontWeight:900,color:"#4ade80",letterSpacing:"1px",}}>{WORLD_CONFIG.infiniteWorld ? `🗺️ BẢN ĐỒ THẾ GIỚI VÔ HẠN (${zoomSpan}m × ${zoomSpan}m)` :"🗺️ BẢN ĐỒ TOÀN ĐẢO KHỦNG LONG (900m × 900m)"}</div><div style={{fontSize:"11px",color:"#94a3b8"}}>{WORLD_CONFIG.infiniteWorld ? "Kéo chuột để cuộn • Lăn chuột đổi thu phóng • Click trái đặt ghim 📍 • Click phải xóa ghim" :"Click trái để đặt ghim dẫn đường 📍 (hiện cột sáng 3D) • Click phải xóa ghim"}</div></div><div style={{display:"flex",alignItems:"center",gap:"6px",flexWrap:"wrap"}}>{WORLD_CONFIG.infiniteWorld&&(<>{MAP_ZOOM_SPANS.map((sp)=>(<button key={sp} onClick={()=>setZoomSpan(sp)} style={btnStyle(zoomSpan===sp)}>{sp} m</button>))}<button onClick={recenterToPlayer} style={btnStyle(false)}>🎯 Về vị trí tôi</button></>)}<button onClick={()=>setIsRound((v)=>!v)} style={btnStyle(false)}>{isRound ? "⬜ Vuông" :"⭕ Tròn"}</button>{mapWaypoint&&(<button onClick={()=>setMapWaypoint(null)} style={{background:"rgba(239, 68, 68, 0.2)",border:"1px solid rgba(239, 68, 68, 0.5)",color:"#fca5a5",padding:"5px 10px",borderRadius:"7px",fontSize:"11px",fontWeight:700,cursor:"pointer",}}>✕ Xóa ghim</button>)}<button onClick={()=>setMapOpen(false)} style={{background:"#dc2626",border:"none",color:"#fff",padding:"5px 12px",borderRadius:"7px",fontSize:"12px",fontWeight:800,cursor:"pointer",}}>Đóng [M / Esc]</button></div></div><div style={{width:"min(600px, 74vmin)",height:"min(600px, 74vmin)",position:"relative",borderRadius:isRound ? "50%" :"12px",overflow:"hidden",border:"2px solid rgba(52, 211, 153, 0.55)",boxShadow:"0 0 30px rgba(16, 185, 129, 0.25)",flexShrink:0,}}><canvas ref={canvasRef} width={MAP_PX} height={MAP_PX} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerUp} onPointerCancel={handlePointerUp} onClick={handleMapClick} onContextMenu={handleMapContextMenu} onMouseLeave={handleMapMouseLeave} style={{width:"100%",height:"100%",cursor:WORLD_CONFIG.infiniteWorld ? "grab" :"crosshair",display:"block",touchAction:"none",}}/></div><div style={{width:"100%",display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:"11px",color:"#cbd5e1",flexWrap:"wrap",gap:"8px",}}><div>🟡 Bạn • 🩵 Bầy đàn • 🔴 Người chơi • 🟢 Ăn cỏ • 🟣 Ăn thịt AI • 🩸 Vệt máu • ♦️ Thịt</div><div ref={coordLabelRef} style={{color:"#fde047",fontWeight:700}}>{`Vị trí bạn: X ${Math.round(localTransformMutable.x)} | Z ${Math.round(localTransformMutable.z)}`}</div></div></div></div>,document.body,);};
```
### `client_v2/web/src/features/map/mapOverlay.ts` | 6536B | 2026-12-04 14:15:03
```typescript
import{bloodTrailsMutable,foodsMutable,localTransformMutable,playersMutable,} from "../../store/mutableCache";import type{MapWaypoint} from "../../types";export const MAP_PX=600;export interface LabelRect{x1:number;y1:number;x2:number;y2:number;}
export function drawLabelPill(ctx:CanvasRenderingContext2D,text:string,cx:number,baselineY:number,color:string,font="600 11px Inter, system-ui, sans-serif",):LabelRect{ctx.font=font;ctx.textAlign="center";const w=ctx.measureText(text).width + 10;const h=16;const rx=Math.max(4,Math.min(MAP_PX - w - 4,cx - w / 2));const ry=Math.max(4,Math.min(MAP_PX - h - 4,baselineY - 12));ctx.fillStyle="rgba(2, 6, 23, 0.74)";ctx.beginPath();ctx.roundRect(rx,ry,w,h,4);ctx.fill();ctx.fillStyle=color;ctx.fillText(text,rx + w / 2,ry + 12);return{x1:rx - 2,y1:ry - 2,x2:rx + w + 2,y2:ry + h + 2};}
function rectsOverlap(a:LabelRect,b:LabelRect):boolean{return a.x1 < b.x2&&a.x2 > b.x1&&a.y1 < b.y2&&a.y2 > b.y1;}
export function drawMapDynamicOverlay(ctx:CanvasRenderingContext2D,toCanvas:(wx:number,wz:number)=>[number,number],now:number,myId:string | null,myPackId:string,waypoint:MapWaypoint | null,blockedBoxes:readonly LabelRect[],):void{// 1. Vệt máu truy dấu
for (let i=0;i < bloodTrailsMutable.length;i++){const bt=bloodTrailsMutable[i];const [bx,by]=toCanvas(bt.x,bt.z);if (bx < -8||bx > MAP_PX + 8||by < -8||by > MAP_PX + 8) continue;ctx.fillStyle="rgba(220, 38, 38, 0.72)";ctx.beginPath();ctx.arc(bx,by,2.6,0,Math.PI * 2);ctx.fill();}
// 2. Nguồn thức ăn
for (const id in foodsMutable){const f=foodsMutable[id];if (!f||f.amount<=0) continue;const [fx,fy]=toCanvas(f.x,f.z);if (fx < -8||fx > MAP_PX + 8||fy < -8||fy > MAP_PX + 8) continue;ctx.fillStyle=f.type==="meat" ? "#f43f5e" :"#86efac";if (f.type==="meat"){ctx.beginPath();ctx.moveTo(fx,fy - 5);ctx.lineTo(fx + 5,fy);ctx.lineTo(fx,fy + 5);ctx.lineTo(fx - 5,fy);ctx.closePath();ctx.fill();} else{ctx.fillRect(fx - 3,fy - 3,6,6);}}
// 3. Các sinh vật khác (ưu tiên đồng đội bầy đàn màu xanh dương, chống đè chữ)
const labelCandidates:Array<{name:string;px:number;py:number;color:string;priority:number;}>=[];for (const id in playersMutable){if (id===myId) continue;const p=playersMutable[id];if (!p) continue;const [px,py]=toCanvas(p.x,p.z);if (px < -16||px > MAP_PX + 16||py < -16||py > MAP_PX + 16) continue;const isPackmate=Boolean(!p.isAi&&myPackId&&p.packId===myPackId);const isHunting=p.aiState==="CHASE"||p.aiState==="ATTACK";ctx.fillStyle=isPackmate ? "#38bdf8" :isHunting ? "#f97316" :p.diet==="herbivore" ? "#34d399" :p.isAi ? "#a78bfa" :"#ef4444";const radius=isPackmate ? 6.2 :!p.isAi ? 6 :p.growth&&p.growth > 1.1 ? 5.5 :4.2;ctx.beginPath();ctx.arc(px,py,radius,0,Math.PI * 2);ctx.fill();if (isPackmate){ctx.strokeStyle="#ffffff";ctx.lineWidth=1.6;ctx.stroke();}
if (isPackmate||!p.isAi||(p.growth&&p.growth>=1.28)){labelCandidates.push({name:p.name,px,py:py - 9,color:isPackmate ? "#7dd3fc" :!p.isAi ? "#fca5a5" :"#e9d5ff",priority:isPackmate ? 3 :!p.isAi ? 2 :1,});}}
labelCandidates.sort((a,b)=>b.priority - a.priority);const drawnBoxes:LabelRect[]=[...blockedBoxes];ctx.font="600 10.5px Inter, system-ui, sans-serif";for (const item of labelCandidates){const w=ctx.measureText(item.name).width + 10;const box:LabelRect={x1:item.px - w / 2 - 2,y1:item.py - 14,x2:item.px + w / 2 + 2,y2:item.py + 4,};if (drawnBoxes.some((b)=>rectsOverlap(b,box))) continue;drawnBoxes.push(drawLabelPill(ctx,item.name,item.px,item.py,item.color,"600 10.5px Inter, system-ui, sans-serif",),);}
const [meX,meY]=toCanvas(localTransformMutable.x,localTransformMutable.z);// 4. Đường dẫn & điểm ghim Waypoint (kẹp vào mép bản đồ nếu nằm ngoài vùng hiển thị)
if (waypoint){const [rawWx,rawWy]=toCanvas(waypoint.x,waypoint.z);const pad=16;const wx=Math.max(pad,Math.min(MAP_PX - pad,rawWx));const wy=Math.max(pad,Math.min(MAP_PX - pad,rawWy));const distM=Math.round(Math.hypot(waypoint.x - localTransformMutable.x,waypoint.z - localTransformMutable.z,),);ctx.save();ctx.setLineDash([7,5]);ctx.strokeStyle="rgba(250, 204, 21, 0.9)";ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(meX,meY);ctx.lineTo(wx,wy);ctx.stroke();ctx.restore();const pulse=9 + Math.sin(now * 0.008) * 3.5;ctx.strokeStyle="#fde047";ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(wx,wy,pulse,0,Math.PI * 2);ctx.stroke();ctx.fillStyle="#facc15";ctx.beginPath();ctx.arc(wx,wy,5,0,Math.PI * 2);ctx.fill();ctx.font="bold 12px Inter, system-ui, sans-serif";ctx.textAlign="center";ctx.fillStyle="#fef08a";ctx.fillText(`📍 ${distM}m`,wx,wy > 26 ? wy - 14 :wy + 22);}
// 5. Người chơi hiện tại
if (meX>=-24&&meX<=MAP_PX + 24&&meY>=-24&&meY<=MAP_PX + 24){const rot=localTransformMutable.rot;ctx.strokeStyle="#fde047";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(meX,meY);ctx.lineTo(meX + Math.sin(rot) * 20,meY + Math.cos(rot) * 20);ctx.stroke();ctx.fillStyle="#fde047";ctx.strokeStyle="#0f172a";ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(meX,meY,6.5,0,Math.PI * 2);ctx.fill();ctx.stroke();}}
```
### `client_v2/web/src/features/map/mapRenderer.ts` | 13023B | 2026-12-04 14:15:03
```typescript
import{getTerrainHeight,isInsideLake,WORLD_CONFIG} from "../../config/world";import{getLoadedWorldMathEngine} from "../../engine/wasmBridge";import{buildMinimapInWorker,buildMinimapRegionInWorker,} from "../../engine/workers/wasmWorkerClient";import{localEngineMutable,localTransformMutable} from "../../store/mutableCache";import type{MapWaypoint} from "../../types";import{drawLabelPill,drawMapDynamicOverlay,type LabelRect,MAP_PX} from "./mapOverlay";export{MAP_PX} from "./mapOverlay";export const MAP_ZOOM_SPANS=[512,1024,2048] as const;export type MapZoomSpan=(typeof MAP_ZOOM_SPANS)[number];const BIOME_NAMES=["Đồng cỏ","Rừng thông","Đầm lầy","Sa mạc","Cao nguyên"] as const;const LANDMARK_BOXES:LabelRect[]=[];let cachedTerrainCanvas:HTMLCanvasElement | null=null;let prewarmScheduled=false;export function getBiomeDisplayName(wx:number,wz:number):string{const id=getLoadedWorldMathEngine()?.sample_biome_id(wx,wz)??0;return BIOME_NAMES[id]??BIOME_NAMES[0];}
export function regionWorldToMap(wx:number,wz:number,centerX:number,centerZ:number,span:number,):[number,number]{const half=MAP_PX * 0.5;const scale=MAP_PX / span;return [half + (wx - centerX) * scale,half + (wz - centerZ) * scale];}
export function regionMapToWorld(mx:number,my:number,centerX:number,centerZ:number,span:number,):[number,number]{const half=MAP_PX * 0.5;const invScale=span / MAP_PX;return [Math.round(centerX + (mx - half) * invScale),Math.round(centerZ + (my - half) * invScale),];}
export function worldToMap(wx:number,wz:number):[number,number]{return regionWorldToMap(wx,wz,0,0,WORLD_CONFIG.islandLimit * 2);}
export function mapToWorld(mx:number,my:number):[number,number]{const limit=WORLD_CONFIG.islandLimit;const [wx,wz]=regionMapToWorld(mx,my,0,0,limit * 2);return [Math.max(-limit,Math.min(limit,wx)),Math.max(-limit,Math.min(limit,wz))];}
function drawRgbaToCanvas(canvas:HTMLCanvasElement,rgba:Uint8Array):void{const ctx=canvas.getContext("2d");if (!ctx) return;const img=ctx.createImageData(MAP_PX,MAP_PX);if (rgba.length===img.data.length){img.data.set(rgba);ctx.putImageData(img,0,0);}}
class InfiniteRegionCache{private readonly canvas:HTMLCanvasElement | null=typeof document!=="undefined" ? document.createElement("canvas") :null;private hasRegion=false;private cachedX=0;private cachedZ=0;private cachedSpan=1024;private cachedSeed=-1;private latestReqId=0;private inFlight=false;private reqX=0;private reqZ=0;private reqSpan=1024;private reqSeed=-1;constructor(){if (this.canvas){this.canvas.width=MAP_PX;this.canvas.height=MAP_PX;}}
public prewarm(centerX:number,centerZ:number,span:number):void{if (!this.canvas||this.hasRegion||this.inFlight) return;this.requestRegion(centerX,centerZ,span,localEngineMutable.worldSeed);}
private requestRegion(cx:number,cz:number,span:number,seed:number):void{const reqId=++this.latestReqId;this.inFlight=true;this.reqX=cx;this.reqZ=cz;this.reqSpan=span;this.reqSeed=seed;void buildMinimapRegionInWorker(cx,cz,span,MAP_PX).then((rgba)=>{if (reqId===this.latestReqId) this.inFlight=false;if (!rgba||!this.canvas||reqId!==this.latestReqId) return;if (localEngineMutable.worldSeed!==seed) return;drawRgbaToCanvas(this.canvas,rgba);this.cachedX=cx;this.cachedZ=cz;this.cachedSpan=span;this.cachedSeed=seed;this.hasRegion=true;});}
public renderFrame(ctx:CanvasRenderingContext2D,now:number,viewX:number,viewZ:number,viewSpan:number,myId:string | null,myPackId:string,waypoint:MapWaypoint | null,):void{const curSeed=localEngineMutable.worldSeed;if (this.cachedSeed!==curSeed){this.hasRegion=false;this.cachedSeed=curSeed;}
const needRefresh=!this.hasRegion||this.cachedSpan!==viewSpan||Math.abs(viewX - this.cachedX) > viewSpan * 0.15||Math.abs(viewZ - this.cachedZ) > viewSpan * 0.15;const reqCovered=this.inFlight&&this.reqSeed===curSeed&&this.reqSpan===viewSpan&&Math.abs(viewX - this.reqX)<=viewSpan * 0.15&&Math.abs(viewZ - this.reqZ)<=viewSpan * 0.15;if (needRefresh&&!reqCovered){this.requestRegion(viewX,viewZ,viewSpan,curSeed);}
ctx.fillStyle="#090d16";ctx.fillRect(0,0,MAP_PX,MAP_PX);if (this.canvas&&this.hasRegion){const scale=this.cachedSpan / viewSpan;const drawSize=MAP_PX * scale;const pxPerMeter=MAP_PX / viewSpan;const offsetX=(this.cachedX - viewX) * pxPerMeter + (MAP_PX - drawSize) * 0.5;const offsetY=(this.cachedZ - viewZ) * pxPerMeter + (MAP_PX - drawSize) * 0.5;ctx.drawImage(this.canvas,offsetX,offsetY,drawSize,drawSize);}
drawInfiniteGrid(ctx,viewX,viewZ,viewSpan);drawMapDynamicOverlay(ctx,(wx,wz)=>regionWorldToMap(wx,wz,viewX,viewZ,viewSpan),now,myId,myPackId,waypoint,[],);}}
function drawInfiniteGrid(ctx:CanvasRenderingContext2D,centerX:number,centerZ:number,span:number,):void{const step=span>=2048 ? 256 :span>=1024 ? 128 :64;const minX=centerX - span * 0.5;const maxX=centerX + span * 0.5;const minZ=centerZ - span * 0.5;const maxZ=centerZ + span * 0.5;ctx.strokeStyle="rgba(255, 255, 255, 0.09)";ctx.lineWidth=1;ctx.font="600 9.5px ui-monospace, Consolas, monospace";ctx.fillStyle="rgba(226, 232, 240, 0.55)";for (let gx=Math.ceil(minX / step) * step;gx<=maxX;gx+=step){const [sx]=regionWorldToMap(gx,centerZ,centerX,centerZ,span);ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx,MAP_PX);ctx.stroke();ctx.textAlign="left";ctx.fillText(`${Math.round(gx)}`,sx + 3,12);}
for (let gz=Math.ceil(minZ / step) * step;gz<=maxZ;gz+=step){const [,sy]=regionWorldToMap(centerX,gz,centerX,centerZ,span);ctx.beginPath();ctx.moveTo(0,sy);ctx.lineTo(MAP_PX,sy);ctx.stroke();ctx.textAlign="left";ctx.fillText(`${Math.round(gz)}`,4,sy - 3);}
ctx.font="700 10px Inter, system-ui, sans-serif";ctx.fillStyle="rgba(226, 232, 240, 0.72)";ctx.textAlign="center";ctx.fillText("BẮC (N)",MAP_PX / 2,14);ctx.fillText("NAM (S)",MAP_PX / 2,MAP_PX - 6);}
const infiniteRegionCache=new InfiniteRegionCache();export function renderInfiniteWorldMapFrame(ctx:CanvasRenderingContext2D,now:number,viewCenterX:number,viewCenterZ:number,viewSpan:number,myId:string | null,myPackId:string,waypoint:MapWaypoint | null,):void{infiniteRegionCache.renderFrame(ctx,now,viewCenterX,viewCenterZ,viewSpan,myId,myPackId,waypoint,);}
export function scheduleTerrainPrewarm():void{if (prewarmScheduled||typeof window==="undefined") return;if (WORLD_CONFIG.infiniteWorld){prewarmScheduled=true;window.setTimeout(()=>{infiniteRegionCache.prewarm(localTransformMutable.x,localTransformMutable.z,1024);},350);return;}
if (cachedTerrainCanvas) return;prewarmScheduled=true;const run=()=>{void buildMinimapInWorker(MAP_PX).then((rgba)=>{if (!cachedTerrainCanvas) getOrBuildTerrainCanvas(rgba);});};const win=window as unknown as{requestIdleCallback?:(cb:()=>void,opts?:{timeout:number})=>void;};if (typeof win.requestIdleCallback==="function"){win.requestIdleCallback(run,{timeout:1500});} else{window.setTimeout(run,350);}}
export function getOrBuildTerrainCanvas(precomputedRgba?:Uint8Array | null):HTMLCanvasElement{if (cachedTerrainCanvas) return cachedTerrainCanvas;const offscreen=document.createElement("canvas");offscreen.width=MAP_PX;offscreen.height=MAP_PX;const ctx=offscreen.getContext("2d");if (!ctx) return offscreen;const img=ctx.createImageData(MAP_PX,MAP_PX);const wasmRgba=precomputedRgba??getLoadedWorldMathEngine()?.build_minimap_rgba(MAP_PX)??null;if (wasmRgba&&wasmRgba.length===img.data.length){img.data.set(wasmRgba);} else{const step=2;const half=MAP_PX / 2;const limit=WORLD_CONFIG.islandLimit;const invScale=limit / half;const data=img.data;for (let py=0;py < MAP_PX;py+=step){const wz=Math.round(Math.max(-limit,Math.min(limit,(py + 1 - half) * invScale)));for (let px=0;px < MAP_PX;px+=step){const wx=Math.round(Math.max(-limit,Math.min(limit,(px + 1 - half) * invScale)));const h=getTerrainHeight(wx,wz);let r=61;let g=107;let b=60;if (isInsideLake(wx,wz)&&h < -0.25){r=14;g=140;b=215;} else if (h < -0.5){r=58;g=76;b=46;} else if (h < 0.4){r=128;g=114;b=82;} else if (h < 7.5){r=56;g=100;b=58;} else if (h < 16.5){r=44;g=82;b=50;} else if (h < 28.0){r=88;g=96;b=108;} else{r=142;g=152;b=166;}
const modVal=((h % 8) + 8) % 8;if (modVal < 0.32){r=Math.max(0,r - 18);g=Math.max(0,g - 18);b=Math.max(0,b - 18);}
for (let dy=0;dy < step&&py + dy < MAP_PX;dy++){for (let dx=0;dx < step&&px + dx < MAP_PX;dx++){const idx=((py + dy) * MAP_PX + (px + dx)) * 4;data[idx]=r;data[idx + 1]=g;data[idx + 2]=b;data[idx + 3]=255;}}}}}
ctx.putImageData(img,0,0);ctx.strokeStyle="rgba(255, 255, 255, 0.08)";ctx.lineWidth=1;const gridStep=MAP_PX / 6;for (let i=1;i < 6;i++){const pos=i * gridStep;ctx.beginPath();ctx.moveTo(pos,0);ctx.lineTo(pos,MAP_PX);ctx.stroke();ctx.beginPath();ctx.moveTo(0,pos);ctx.lineTo(MAP_PX,pos);ctx.stroke();}
const drawLakeOutline=(lx:number,lz:number,radius:number)=>{const [sx,sy]=worldToMap(lx,lz);const rPx=(radius / WORLD_CONFIG.islandLimit) * (MAP_PX / 2);ctx.fillStyle="rgba(14, 165, 233, 0.58)";ctx.strokeStyle="rgba(125, 211, 252, 0.92)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(sx,sy,rPx,0,Math.PI * 2);ctx.fill();ctx.stroke();};drawLakeOutline(WORLD_CONFIG.oasisX,WORLD_CONFIG.oasisZ,WORLD_CONFIG.oasisRadius);drawLakeOutline(WORLD_CONFIG.highlandLakeX,WORLD_CONFIG.highlandLakeZ,WORLD_CONFIG.highlandLakeRadius);const landmarks=[{label:"💧 Hồ Oasis",x:WORLD_CONFIG.oasisX,z:WORLD_CONFIG.oasisZ - 42,color:"#7dd3fc"},{label:"💧 Hồ Cao Nguyên",x:WORLD_CONFIG.highlandLakeX,z:WORLD_CONFIG.highlandLakeZ - 48,color:"#7dd3fc"},{label:"🏔️ Núi Đá Đông Nam",x:215,z:175,color:"#e2e8f0"},{label:"🏔️ Đỉnh Tây Bắc",x:-220,z:-165,color:"#e2e8f0"},{label:"🌿 Thung Lũng",x:-165,z:-28,color:"#bbf7d0"},{label:"⭐ Trung Tâm",x:0,z:36,color:"#fef08a"},];LANDMARK_BOXES.length=0;for (const lm of landmarks){const [lx,ly]=worldToMap(lm.x,lm.z);LANDMARK_BOXES.push(drawLabelPill(ctx,lm.label,lx,ly,lm.color));}
ctx.font="700 10px Inter, system-ui, sans-serif";ctx.fillStyle="rgba(226, 232, 240, 0.72)";ctx.textAlign="center";ctx.fillText("BẮC (N)",MAP_PX / 2,14);ctx.fillText("NAM (S)",MAP_PX / 2,MAP_PX - 6);cachedTerrainCanvas=offscreen;return offscreen;}
export function renderWorldMapFrame(ctx:CanvasRenderingContext2D,bgCanvas:HTMLCanvasElement,now:number,myId:string | null,myPackId:string,waypoint:MapWaypoint | null,):void{ctx.clearRect(0,0,MAP_PX,MAP_PX);ctx.drawImage(bgCanvas,0,0);drawMapDynamicOverlay(ctx,worldToMap,now,myId,myPackId,waypoint,LANDMARK_BOXES);}
```
### `client_v2/web/src/features/overlays/CombatFeed.tsx` | 3920B | 2026-11-27 23:26:57
```tsx
import React,{useEffect,useState} from "react";import{combatEventsQueue,playersMutable} from "../../store/mutableCache";import{useGameStore} from "../../store/useGameStore";interface FeedItem{id:string;text:string;color:string;bg:string;border:string;}
export const CombatFeed:React.FC=()=>{const myId=useGameStore((s)=>s.myId);const [items,setItems]=useState<FeedItem[]>([]);useEffect(()=>{const refresh=()=>{const now=performance.now();const next:FeedItem[]=[];for (let i=combatEventsQueue.length - 1;i>=0&&next.length < 4;i--){const ev=combatEventsQueue[i];if (now - ev.createdAt > 4200) continue;if (ev.attackType==="roar") continue;const isMeAtk=Boolean(myId&&ev.attackerId===myId);const isMeTarget=Boolean(myId&&ev.targetId===myId);if (!isMeAtk&&!isMeTarget&&!ev.isKill) continue;const atkName=playersMutable[ev.attackerId]?.name||"Khủng long";const tgtName=playersMutable[ev.targetId]?.name||"Mục tiêu";if (ev.attackType==="heal"&&isMeTarget){next.push({id:ev.id,text:`💚 +${ev.damage} HP`,color:"#86efac",bg:"rgba(6, 78, 59, 0.78)",border:"rgba(52, 211, 153, 0.45)",});} else if (ev.attackType==="bleed"&&isMeTarget){next.push({id:ev.id,text:`🩸 Chảy máu -${ev.damage} HP`,color:"#fca5a5",bg:"rgba(127, 29, 29, 0.78)",border:"rgba(248, 113, 113, 0.45)",});} else if (ev.isKill){next.push({id:ev.id,text:`💀 ${atkName} đã hạ gục ${tgtName}!`,color:"#fde047",bg:"rgba(120, 53, 15, 0.85)",border:"rgba(250, 204, 21, 0.55)",});} else if (isMeAtk){const icon=ev.attackType==="bonebreak" ? "🦴" :ev.attackType==="special" ? "⚡" :"⚔️";next.push({id:ev.id,text:`${icon} Gây ${ev.damage} ST lên ${tgtName}`,color:"#fed7aa",bg:"rgba(124, 45, 18, 0.82)",border:"rgba(251, 146, 60, 0.5)",});} else if (isMeTarget){next.push({id:ev.id,text:`💥 ${atkName} cắn -${ev.damage} HP`,color:"#fecaca",bg:"rgba(127, 29, 29, 0.84)",border:"rgba(239, 68, 68, 0.55)",});}}
setItems((prev)=>{if (prev.length===next.length&&prev.every((p,idx)=>p.id===next[idx].id)){return prev;}
return next;});};refresh();const timer=window.setInterval(refresh,220);return ()=>window.clearInterval(timer);},[myId]);if (items.length===0) return null;return (<div style={{position:"absolute",bottom:"22px",left:"16px",display:"flex",flexDirection:"column-reverse",gap:"6px",pointerEvents:"none",maxWidth:"clamp(170px, calc(50vw - 255px), 270px)",}}>{items.map((item)=>(<div key={item.id} className="hud-glass" style={{background:item.bg,border:`1px solid ${item.border}`,color:item.color,padding:"5px 11px",borderRadius:"8px",fontSize:"11.5px",fontWeight:700,boxShadow:"0 6px 18px rgba(0, 0, 0, 0.45)",}}>{item.text}</div>))}</div>);};
```
### `client_v2/web/src/features/overlays/ControlsHelp.tsx` | 3101B | 2026-11-29 23:15:01
```tsx
import React from "react";import{useGameStore} from "../../store/useGameStore";export const ControlsHelp:React.FC=()=>{const showHelp=useGameStore((s)=>s.showHelp);const toggleHelp=useGameStore((s)=>s.toggleHelp);if (!showHelp) return null;return (<div style={{position:"absolute",top:"60px",left:"16px",pointerEvents:"auto",}}><div style={{background:"var(--bg-panel-solid)",border:"1px solid rgba(56, 189, 248, 0.35)",borderRadius:"12px",padding:"12px 16px",fontSize:"11.5px",color:"#cbd5e1",display:"flex",flexDirection:"column",gap:"5px",width:"355px",boxShadow:"var(--shadow-panel)",}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",fontWeight:700,color:"#38bdf8",marginBottom:"2px",}}><span>🎮 PHÍM ĐIỀU KHIỂN (3D WEB + RUST WASM)</span><span onClick={toggleHelp} style={{cursor:"pointer",color:"#94a3b8"}}>✕</span></div><div>• <b>W / A / S / D (↑ ← ↓ →):</b> Di chuyển &amp;Rẽ</div><div>• <b>Giữ Shift / Phím C:</b> Chạy nhanh / Rón rén ẩn nấp</div><div>• <b>Chuột Phải + Kéo / Lăn:</b> Xoay 360° ngắm trời &amp;Zoom</div><div>• <b>Chuột Trái / Space / F / E:</b> Cắn / Quất đuôi (E)</div><div>• <b>Phím V:</b> Kỹ năng đặc trưng loài (Nghiền xương / Húc văng / Quất gai / Vồ mồi)</div><div>• <b>Phím 1 / 2 / 3 / 4 / R:</b> 4 kiểu gọi (Lãnh thổ / Thân thiện / Đe dọa / Kêu cứu)</div><div>• <b>Phím G:</b> Uống nước tại hồ / Ăn thịt &amp;quả (+Lớn)</div><div>• <b>Phím H / Nút HUD:</b> Nghỉ ngơi (+20 HP/s,khóa hành động,mở sau 3s)</div><div>• <b>Phím M / Bấm Radar:</b> Mở Bản đồ toàn đảo &amp;ghim dẫn đường 📍</div><div>• <b>Phím N / Q:</b> Tầm nhìn đêm / Đánh hơi thức ăn &amp;vệt máu</div><div>• <b>Phím Tab / Nút 🏆:</b> Bảng sinh tồn &amp;Mời vào Bầy đàn</div><div>• <b>Phím T / Phím []:</b> Xoay hướng đầu thú 90° / Chỉnh cỡ thú</div><div>• <b>Ngoài giao chiến 30s:</b> Tự động hồi +5 HP/giây</div></div></div>);};
```
### `client_v2/web/src/features/overlays/DamageOverlay.tsx` | 874B | 2026-11-30 01:22:02
```tsx
import React,{useEffect,useState} from "react";import{useGameStore} from "../../store/useGameStore";export const DamageOverlay:React.FC=()=>{const lastDamagedAt=useGameStore((s)=>s.lastDamagedAt);const [visible,setVisible]=useState(false);useEffect(()=>{if (!lastDamagedAt) return;setVisible(true);const timer=window.setTimeout(()=>setVisible(false),380);return ()=>window.clearTimeout(timer);},[lastDamagedAt]);if (!visible) return null;return (<div style={{position:"fixed",inset:0,pointerEvents:"none",background:"radial-gradient(circle, transparent 52%, rgba(220, 38, 38, 0.48) 100%)",willChange:"opacity",transition:"opacity 0.25s ease-out",zIndex:60,}}/>);};
```
### `client_v2/web/src/features/overlays/DeathOverlay.tsx` | 2361B | 2026-11-29 23:42:15
```tsx
import React from "react";import{ipcSocket} from "../../services/ipcSocket";import{useGameStore} from "../../store/useGameStore";export const DeathOverlay:React.FC=()=>{const deathInfo=useGameStore((s)=>s.deathInfo);const dismissDeathOverlay=useGameStore((s)=>s.dismissDeathOverlay);if (!deathInfo) return null;const handleContinue=()=>{ipcSocket.sendRespawn();dismissDeathOverlay();};return (<div onMouseDown={(e)=>e.stopPropagation()} style={{position:"fixed",inset:0,background:"radial-gradient(circle, rgba(127,29,29,0.45) 0%, rgba(2,6,23,0.84) 100%)",display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"auto",zIndex:850,}}><div style={{background:"var(--bg-panel-solid)",border:"1px solid rgba(239, 68, 68, 0.55)",borderRadius:"16px",padding:"28px 36px",textAlign:"center",maxWidth:"400px",boxShadow:"var(--shadow-modal)",}}><div style={{fontSize:"42px",marginBottom:"8px"}}>💀</div><h2 style={{margin:"0 0 8px 0",color:"#f87171",fontSize:"22px",fontWeight:900,letterSpacing:"1.5px",}}>BẠN ĐÃ BỊ HẠ GỤC!</h2><p style={{margin:"0 0 6px 0",color:"#e2e8f0",fontSize:"13.5px"}}>Nguyên nhân:<b style={{color:"#fde047"}}>{deathInfo.killedBy}</b></p><p style={{margin:"0 0 18px 0",color:"#94a3b8",fontSize:"12px"}}>Bấm nút bên dưới để hồi sinh ở vị trí mới dưới dạng con non (45% trưởng thành).</p><button onClick={handleContinue} style={{padding:"10px 24px",borderRadius:"8px",border:"none",background:"linear-gradient(135deg, #16a34a, #15803d)",color:"#fff",fontWeight:800,fontSize:"13px",cursor:"pointer",}}>Tiếp tục sinh tồn</button></div></div>);};
```
### `client_v2/web/src/features/overlays/NightVisionOverlay.tsx` | 1984B | 2026-12-03 19:40:15
```tsx
import React,{useEffect,useState} from "react";import{getDinoSpec} from "../../config/species";import{worldTimeMutable} from "../../store/mutableCache";import{useGameStore} from "../../store/useGameStore";export const NightVisionOverlay:React.FC=()=>{const nightVision=useGameStore((s)=>s.nightVision);const selectedModel=useGameStore((s)=>s.selectedModel);const [isDaytime,setIsDaytime]=useState(false);useEffect(()=>{if (!nightVision) return;const check=()=>{const sunAngle=(worldTimeMutable.value - 0.25) * Math.PI * 2;setIsDaytime(Math.sin(sunAngle) > 0.15);};check();const timer=window.setInterval(check,500);return ()=>window.clearInterval(timer);},[nightVision]);if (!nightVision) return null;const dino=getDinoSpec(selectedModel);const nvRadius=dino.diet==="carnivore" ? 55 :42;return (<div style={{position:"fixed",inset:0,pointerEvents:"none",background:isDaytime ? "radial-gradient(circle, transparent 58%, rgba(6, 78, 59, 0.22) 100%)" :"radial-gradient(circle, rgba(16, 185, 129, 0.03) 36%, rgba(2, 18, 14, 0.52) 82%, rgba(0, 6, 5, 0.80) 100%)",zIndex:45,}}><div style={{position:"absolute",top:"64px",left:"50%",transform:"translateX(-50%)",background:"rgba(4, 38, 29, 0.86)",border:"1px solid #34d399",color:"#6ee7b7",padding:"5px 14px",borderRadius:"999px",fontSize:"11px",fontWeight:800,letterSpacing:"0.8px",whiteSpace:"nowrap",}}>👁️ TẦM NHÌN BAN ĐÊM • RÕ TRONG BÁN KÍNH{nvRadius} m [N] {isDaytime ? " • (Đang ban ngày)" :""}</div></div>);};
```
### `client_v2/web/src/features/radar/RadarMinimap.tsx` | 7894B | 2026-12-04 14:15:03
```tsx
import React,{useEffect,useRef} from "react";import{WORLD_CONFIG} from "../../config/world";import{foodsMutable,localTransformMutable,playersMutable,} from "../../store/mutableCache";import{useGameStore} from "../../store/useGameStore";const RADAR_WORLD_RANGE=240;const RADAR_MAX_DIST_SQ=(RADAR_WORLD_RANGE + 18) * (RADAR_WORLD_RANGE + 18);export const RadarMinimap:React.FC=()=>{const setMapOpen=useGameStore((s)=>s.setMapOpen);const mapWaypoint=useGameStore((s)=>s.mapWaypoint);const radarCanvasRef=useRef<HTMLCanvasElement>(null);useEffect(()=>{const canvas=radarCanvasRef.current;const ctx=canvas?.getContext("2d")??null;if (!canvas||!ctx) return;let animId=0;let lastDraw=0;const renderRadar=(now:number)=>{if (now - lastDraw>=50){lastDraw=now;const w=canvas.width;const h=canvas.height;const cx=w * 0.5;const cy=h * 0.5;const radarRadius=w * 0.48;const mapScale=radarRadius / RADAR_WORLD_RANGE;const meX=localTransformMutable.x;const meZ=localTransformMutable.z;const st=useGameStore.getState();const myId=st.myId;ctx.clearRect(0,0,w,h);ctx.save();ctx.beginPath();ctx.arc(cx,cy,radarRadius,0,Math.PI * 2);ctx.clip();ctx.strokeStyle="rgba(52, 211, 153, 0.22)";ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,w * 0.24,0,Math.PI * 2);ctx.stroke();if (!WORLD_CONFIG.infiniteWorld){const drawLake=(lx:number,lz:number,r:number)=>{const sx=cx + (lx - meX) * mapScale;const sz=cy + (lz - meZ) * mapScale;ctx.fillStyle="rgba(14, 165, 233, 0.55)";ctx.beginPath();ctx.arc(sx,sz,Math.max(4,r * mapScale),0,Math.PI * 2);ctx.fill();};drawLake(WORLD_CONFIG.oasisX,WORLD_CONFIG.oasisZ,WORLD_CONFIG.oasisRadius,);drawLake(WORLD_CONFIG.highlandLakeX,WORLD_CONFIG.highlandLakeZ,WORLD_CONFIG.highlandLakeRadius,);}
for (const id in foodsMutable){const f=foodsMutable[id];if (!f||f.amount<=0) continue;const dx=f.x - meX;const dz=f.z - meZ;if (dx * dx + dz * dz > RADAR_MAX_DIST_SQ) continue;ctx.fillStyle=f.type==="meat" ? "#f43f5e" :"#86efac";ctx.fillRect(cx + dx * mapScale - 2,cy + dz * mapScale - 2,4,4);}
for (const id in playersMutable){if (id===myId) continue;const p=playersMutable[id];if (!p) continue;const dx=p.x - meX;const dz=p.z - meZ;if (dx * dx + dz * dz > RADAR_MAX_DIST_SQ) continue;const px=cx + dx * mapScale;const pz=cy + dz * mapScale;const isPackmate=Boolean(!p.isAi&&st.packId&&p.packId===st.packId,);const isHunting=p.aiState==="CHASE"||p.aiState==="ATTACK";ctx.fillStyle=isPackmate ? "#38bdf8" :isHunting ? "#f97316" :p.diet==="herbivore" ? "#34d399" :p.isAi ? "#818cf8" :"#ef4444";const dotSize=isPackmate ? 4.6 :p.growth&&p.growth > 1.1 ? 4.8 :p.growth&&p.growth < 0.55 ? 2.6 :3.6;ctx.beginPath();ctx.arc(px,pz,dotSize,0,Math.PI * 2);ctx.fill();if (isPackmate){ctx.strokeStyle="#ffffff";ctx.lineWidth=1.2;ctx.stroke();}}
const wp=st.mapWaypoint;if (wp){let dx=(wp.x - meX) * mapScale;let dz=(wp.z - meZ) * mapScale;const d=Math.hypot(dx,dz);const edgeClamped=d > radarRadius - 6;if (edgeClamped){dx=(dx / d) * (radarRadius - 6);dz=(dz / d) * (radarRadius - 6);}
const wx=cx + dx;const wz=cy + dz;ctx.fillStyle="#facc15";ctx.strokeStyle="#0f172a";ctx.lineWidth=1.5;if (edgeClamped){const ang=Math.atan2(dz,dx);ctx.save();ctx.translate(wx,wz);ctx.rotate(ang);ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-4.5,-4.5);ctx.lineTo(-4.5,4.5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();} else{ctx.beginPath();ctx.moveTo(wx,wz - 5);ctx.lineTo(wx + 5,wz);ctx.lineTo(wx,wz + 5);ctx.lineTo(wx - 5,wz);ctx.closePath();ctx.fill();ctx.stroke();}}
ctx.fillStyle="#fde047";ctx.beginPath();ctx.arc(cx,cy,4.2,0,Math.PI * 2);ctx.fill();ctx.strokeStyle="#fde047";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx + Math.sin(localTransformMutable.rot) * 12,cy + Math.cos(localTransformMutable.rot) * 12,);ctx.stroke();ctx.font="bold 9px Inter, system-ui, sans-serif";ctx.fillStyle="rgba(148, 163, 184, 0.85)";ctx.textAlign="center";ctx.fillText("N",cx,11);ctx.restore();}
animId=requestAnimationFrame(renderRadar);};animId=requestAnimationFrame(renderRadar);return ()=>cancelAnimationFrame(animId);},[]);return (<div onMouseDown={(e)=>e.stopPropagation()} onClick={(e)=>{e.stopPropagation();setMapOpen(true);}} title="Bấm để mở Bản Đồ Toàn Đảo (Phím M)" style={{position:"absolute",bottom:"22px",right:"20px",background:"var(--bg-panel)",border:mapWaypoint ? "1px solid rgba(250, 204, 21, 0.55)" :"1px solid rgba(52, 211, 153, 0.35)",borderRadius:"12px",padding:"10px",display:"flex",flexDirection:"column",alignItems:"center",gap:"4px",pointerEvents:"auto",cursor:"pointer",boxShadow:"var(--shadow-panel)",}}><div style={{fontSize:"10px",fontWeight:800,color:"#34d399",letterSpacing:"0.8px",}}>🗺️ BẤM MỞ BẢN ĐỒ [M]</div><div style={{width:"136px",height:"136px",flexShrink:0}}><canvas ref={radarCanvasRef} width={136} height={136} style={{width:"136px",height:"136px",borderRadius:"50%",background:"#090d16",}}/></div><div style={{fontSize:"9px",color:mapWaypoint ? "#fde047" :"#94a3b8"}}>{mapWaypoint ? `📍 Đang ghim (${Math.round(mapWaypoint.x)}, ${Math.round(mapWaypoint.z)})` :"🟡 Bạn • 🩵 Bầy • 🟢 Cỏ • 🟣 Thịt"}</div></div>);};
```
### `client_v2/web/src/features/settings/SettingsModal.tsx` | 8506B | 2026-11-29 21:20:52
```tsx
import React from "react";import{ipcSocket} from "../../services/ipcSocket";import{useGameStore} from "../../store/useGameStore";import type{GraphicsQuality} from "../../types";const QUALITIES:Array<{id:GraphicsQuality;label:string}>=[{id:"low",label:"Thấp (Max FPS)"},{id:"medium",label:"Trung bình"},{id:"high",label:"Cao"},];export const SettingsModal:React.FC=()=>{const isSettingsOpen=useGameStore((s)=>s.isSettingsOpen);const setSettingsOpen=useGameStore((s)=>s.setSettingsOpen);const brightness=useGameStore((s)=>s.brightness);const setBrightness=useGameStore((s)=>s.setBrightness);const graphicsQuality=useGameStore((s)=>s.graphicsQuality);const setGraphicsQuality=useGameStore((s)=>s.setGraphicsQuality);const soundEnabled=useGameStore((s)=>s.soundEnabled);const setSoundEnabled=useGameStore((s)=>s.setSoundEnabled);const dinoScaleMultiplier=useGameStore((s)=>s.dinoScaleMultiplier);const setDinoScaleMultiplier=useGameStore((s)=>s.setDinoScaleMultiplier);const rotateModel90=useGameStore((s)=>s.rotateModel90);const setJoined=useGameStore((s)=>s.setJoined);if (!isSettingsOpen) return null;const handleLeave=()=>{setSettingsOpen(false);ipcSocket.leave();setJoined(false);};return (<div style={{position:"fixed",inset:0,background:"rgba(2, 6, 23, 0.58)",display:"flex",alignItems:"center",justifyContent:"center",pointerEvents:"auto",zIndex:800,}} onClick={()=>setSettingsOpen(false)}><div onClick={(e)=>e.stopPropagation()} style={{width:"385px",background:"var(--bg-panel-solid)",border:"1px solid var(--border-emerald)",borderRadius:"14px",padding:"20px 22px",boxShadow:"var(--shadow-modal)",display:"flex",flexDirection:"column",gap:"16px",}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",}}><span style={{fontSize:"16px",fontWeight:800,color:"#4ade80"}}>⚙️ CÀI ĐẶT GAME (3D WEB + WASM)</span><button onClick={()=>setSettingsOpen(false)} style={{background:"transparent",border:"none",color:"#94a3b8",fontSize:"18px",cursor:"pointer",}}>✕</button></div><div><div style={{display:"flex",justifyContent:"space-between",fontSize:"12px",marginBottom:"6px",}}><span style={{color:"#cbd5e1",fontWeight:600}}>☀️ Độ sáng màn hình</span><span style={{color:"#fde047",fontWeight:700}}>{Math.round(brightness * 100)}%</span></div><input type="range" min={0.8} max={2.1} step={0.05} value={brightness} onChange={(e)=>setBrightness(parseFloat(e.target.value))} style={{width:"100%",accentColor:"#10b981",cursor:"pointer"}}/></div><div><div style={{fontSize:"12px",color:"#cbd5e1",fontWeight:600,marginBottom:"6px",}}>🖥️ Chất lượng Đồ họa 3D (Tối ưu FPS)</div><div style={{display:"grid",gridTemplateColumns:"repeat(3, 1fr)",gap:"6px",}}>{QUALITIES.map((q)=>{const active=graphicsQuality===q.id;return (<button key={q.id} onClick={()=>setGraphicsQuality(q.id)} style={{padding:"7px 6px",borderRadius:"7px",fontSize:"11px",fontWeight:700,cursor:"pointer",border:active ? "1px solid #10b981" :"1px solid rgba(255,255,255,0.12)",background:active ? "rgba(16, 185, 129, 0.25)" :"#1e293b",color:active ? "#4ade80" :"#cbd5e1",}}>{q.label}</button>);})}</div></div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px",}}><button onClick={()=>setSoundEnabled(!soundEnabled)} style={{padding:"9px 10px",borderRadius:"8px",border:"1px solid rgba(255,255,255,0.14)",background:soundEnabled ? "rgba(16, 185, 129, 0.2)" :"#1e293b",color:soundEnabled ? "#4ade80" :"#94a3b8",fontSize:"12px",fontWeight:700,cursor:"pointer",}}>{soundEnabled ? "🔊 Âm thanh: BẬT" :"🔇 Âm thanh: TẮT"}</button><button onClick={rotateModel90} style={{padding:"9px 10px",borderRadius:"8px",border:"1px solid #38bdf8",background:"rgba(56, 189, 248, 0.14)",color:"#38bdf8",fontSize:"12px",fontWeight:700,cursor:"pointer",}}>↻ Xoay đầu 90° (T)</button></div><div><div style={{display:"flex",justifyContent:"space-between",fontSize:"12px",marginBottom:"6px",}}><span style={{color:"#cbd5e1",fontWeight:600}}>📏 Hệ số Kích thước Thú ([/])</span><span style={{color:"#34d399",fontWeight:700}}>{dinoScaleMultiplier.toFixed(1)} x</span></div><input type="range" min={0.4} max={2.2} step={0.1} value={dinoScaleMultiplier} onChange={(e)=>setDinoScaleMultiplier(parseFloat(e.target.value))} style={{width:"100%",accentColor:"#10b981",cursor:"pointer"}}/></div><hr style={{border:"none",borderTop:"1px solid rgba(255,255,255,0.1)",margin:"2px 0",}}/><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px",}}><button onClick={()=>setSettingsOpen(false)} style={{padding:"10px",borderRadius:"8px",border:"none",background:"#16a34a",color:"#fff",fontWeight:700,fontSize:"13px",cursor:"pointer",}}>Tiếp tục chơi</button><button onClick={handleLeave} style={{padding:"10px",borderRadius:"8px",border:"1px solid rgba(239, 68, 68, 0.5)",background:"rgba(239, 68, 68, 0.2)",color:"#fca5a5",fontWeight:700,fontSize:"13px",cursor:"pointer",}}>🚪 Đổi Loài / Rời</button></div></div></div>);};
```
### `client_v2/web/src/features/topbar/TopStatusBar.tsx` | 7871B | 2026-11-27 23:26:57
```tsx
import React,{useEffect,useState} from "react";import{getDinoSpec} from "../../config/species";import{ipcSocket} from "../../services/ipcSocket";import{worldTimeMutable} from "../../store/mutableCache";import{useGameStore} from "../../store/useGameStore";import type{WeatherType} from "../../types";const WEATHER_BADGE:Record<WeatherType,{label:string;color:string}>={clear:{label:"🌤️ Quang",color:"#fde68a"},fog:{label:"🌫️ Sương mù",color:"#cbd5e1"},rain:{label:"🌧️ Mưa rào",color:"#7dd3fc"},storm:{label:"⛈️ Bão giông",color:"#c084fc"},};export const TopStatusBar:React.FC=()=>{const selectedModel=useGameStore((s)=>s.selectedModel);const playerCount=useGameStore((s)=>s.playerIds.length);const kills=useGameStore((s)=>s.kills);const weather=useGameStore((s)=>s.weather);const fps=useGameStore((s)=>s.fps);const ipcConnected=useGameStore((s)=>s.ipcConnected);const serverConnected=useGameStore((s)=>s.serverConnected);const isSettingsOpen=useGameStore((s)=>s.isSettingsOpen);const setSettingsOpen=useGameStore((s)=>s.setSettingsOpen);const isChatVisible=useGameStore((s)=>s.isChatVisible);const toggleChatVisible=useGameStore((s)=>s.toggleChatVisible);const showHelp=useGameStore((s)=>s.showHelp);const toggleHelp=useGameStore((s)=>s.toggleHelp);const rotateModel90=useGameStore((s)=>s.rotateModel90);const nightVision=useGameStore((s)=>s.nightVision);const toggleNightVision=useGameStore((s)=>s.toggleNightVision);const scentRemaining=useGameStore((s)=>s.scentRemaining);const isMapOpen=useGameStore((s)=>s.isMapOpen);const toggleMapOpen=useGameStore((s)=>s.toggleMapOpen);const showLeaderboard=useGameStore((s)=>s.showLeaderboard);const setShowLeaderboard=useGameStore((s)=>s.setShowLeaderboard);const [clockLabel,setClockLabel]=useState("☀️ 08:30");useEffect(()=>{const syncClock=()=>{const totalMins=Math.floor(worldTimeMutable.value * 24 * 60);const hh=Math.floor(totalMins / 60) % 24;const mm=totalMins % 60;const icon=hh>=6&&hh < 18 ? "☀️" :"🌙";setClockLabel(`${icon} ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,);};syncClock();const timer=window.setInterval(syncClock,500);return ()=>window.clearInterval(timer);},[]);const dino=getDinoSpec(selectedModel);const weatherMeta=WEATHER_BADGE[weather]||WEATHER_BADGE.clear;const fpsColor=fps>=55 ? "#4ade80" :fps>=30 ? "#facc15" :"#f87171";const online=ipcConnected&&serverConnected;const iconBtnStyle=(active:boolean):React.CSSProperties=>({width:"38px",height:"38px",borderRadius:"10px",border:active ? "1px solid #34d399" :"1px solid rgba(255,255,255,0.16)",background:active ? "rgba(16, 185, 129, 0.30)" :"rgba(11, 18, 32, 0.80)",color:"#f8fafc",fontSize:"17px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:active ? "0 4px 16px rgba(16, 185, 129, 0.35)" :"0 4px 12px rgba(0,0,0,0.4)",});const handleBtn=(fn:()=>void)=>(e:React.MouseEvent<HTMLButtonElement>)=>{e.stopPropagation();e.currentTarget.blur();fn();};return (<div style={{position:"absolute",top:"14px",left:"16px",maxWidth:"calc(100vw - 32px)",display:"flex",alignItems:"center",flexWrap:"nowrap",overflowX:"auto",gap:"8px",pointerEvents:"auto",}}><button className="hud-icon-btn hud-glass" onClick={handleBtn(()=>setSettingsOpen(!isSettingsOpen))} title="Cài đặt & Đồ họa" style={iconBtnStyle(isSettingsOpen)}>⚙️</button><button className="hud-icon-btn hud-glass" onClick={handleBtn(toggleChatVisible)} title="Ẩn / Hiện khung Chat" style={iconBtnStyle(isChatVisible)}>💬</button><button className="hud-icon-btn hud-glass" onClick={handleBtn(toggleHelp)} title="Bảng phím điều khiển" style={iconBtnStyle(showHelp)}>🎮</button><button className="hud-icon-btn hud-glass" onClick={handleBtn(rotateModel90)} title="Xoay hướng đầu thú 90° (Phím T)" style={iconBtnStyle(false)}>↻</button><button className="hud-icon-btn hud-glass" onClick={handleBtn(toggleNightVision)} title="Tầm nhìn Ban Đêm (Phím N)" style={iconBtnStyle(nightVision)}>👁️</button><button className="hud-icon-btn hud-glass" onClick={handleBtn(()=>ipcSocket.triggerScent())} title="Đánh hơi thức ăn, nước & vệt máu (Phím Q)" style={iconBtnStyle(scentRemaining > 0)}>👃</button><button className="hud-icon-btn hud-glass" onClick={handleBtn(toggleMapOpen)} title="Mở Bản Đồ Toàn Đảo (Phím M)" style={iconBtnStyle(isMapOpen)}>🗺️</button><button className="hud-icon-btn hud-glass" onClick={handleBtn(()=>setShowLeaderboard(!showLeaderboard))} title="Bảng Sinh Tồn & Bầy Đàn (Tab)" style={iconBtnStyle(showLeaderboard)}>🏆</button><div className="hud-glass" style={{height:"38px",background:"rgba(11, 18, 32, 0.88)",border:"1px solid var(--border-subtle)",borderRadius:"10px",padding:"0 14px",display:"flex",alignItems:"center",gap:"11px",fontSize:"12px",fontWeight:700,whiteSpace:"nowrap",flexShrink:0,boxShadow:"0 6px 16px rgba(0,0,0,0.4)",}}><span style={{color:"#4ade80"}}>{dino.icon}{dino.species}</span><span style={{color:"#475569"}}>|</span><span style={{color:"#fde047"}}>{clockLabel}</span><span style={{color:weatherMeta.color}}>{weatherMeta.label}</span>{scentRemaining > 0&&(<span style={{color:"#38bdf8"}}>👃{scentRemaining.toFixed(1)} s</span>)}<span style={{color:"#f87171"}}>💀{kills}</span><span style={{color:"#38bdf8",display:"flex",alignItems:"center",gap:"5px",}}><span style={{width:"7px",height:"7px",borderRadius:"50%",background:online ? "#22c55e" :"#ef4444",}}/>{playerCount}</span><span style={{color:fpsColor,display:"inline-block",minWidth:"64px",textAlign:"right",fontFamily:'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',fontVariantNumeric:"tabular-nums",}}>{fps} FPS</span></div></div>);};
```
### `client_v2/web/src/features/vitals/ActionBar.tsx` | 5944B | 2026-12-04 23:09:25
```tsx
import React from "react";import{getDinoSpec} from "../../config/species";import{ipcSocket} from "../../services/ipcSocket";import{soundEngine} from "../../services/soundEngine";import{useGameStore} from "../../store/useGameStore";export const ActionBar:React.FC=()=>{const selectedModel=useGameStore((s)=>s.selectedModel);const specialCd=useGameStore((s)=>s.specialCd);const isResting=useGameStore((s)=>s.isResting);const restUnlockLeft=useGameStore((s)=>s.restUnlockLeft);const combatTimerLeft=useGameStore((s)=>s.combatTimerLeft);const regenRate=useGameStore((s)=>s.regenRate);const dino=getDinoSpec(selectedModel);const canExitRest=isResting&&restUnlockLeft<=0;const canUseSpecial=!isResting&&specialCd<=0;const maxCd=Math.max(1,dino.special.cooldown);const cdProgressPct=specialCd > 0 ? Math.min(100,(specialCd / maxCd) * 100) :0;const handleRestClick=(e:React.MouseEvent<HTMLButtonElement>)=>{e.currentTarget.blur();if (!isResting){ipcSocket.sendToggleRest();soundEngine.playRest(true);} else if (canExitRest){ipcSocket.sendToggleRest();soundEngine.playRest(false);}};const handleSpecialClick=(e:React.MouseEvent<HTMLButtonElement>)=>{e.currentTarget.blur();if (!canUseSpecial) return;ipcSocket.markLocalSpecialAudio();ipcSocket.sendSpecial();soundEngine.playSpecial();};return (<div style={{display:"flex",alignItems:"center",flexWrap:"wrap",justifyContent:"center",maxWidth:"calc(100vw - 24px)",gap:"6px",pointerEvents:"auto",}}><button onClick={handleSpecialClick} disabled={!canUseSpecial} title={dino.special.desc} className="hud-icon-btn" style={{position:"relative",overflow:"hidden",background:canUseSpecial ? "linear-gradient(135deg, #d97706, #b45309)" :"rgba(15, 23, 42, 0.88)",border:canUseSpecial ? "1px solid #fbbf24" :"1px solid rgba(148, 163, 184, 0.3)",color:canUseSpecial ? "#fffbeb" :"#cbd5e1",padding:"6px 12px",borderRadius:"999px",fontSize:"12px",fontWeight:800,maxWidth:"100%",whiteSpace:"normal",textAlign:"center",cursor:canUseSpecial ? "pointer" :"not-allowed",boxShadow:canUseSpecial ? "0 4px 16px rgba(245, 158, 11, 0.45)" :"none",}}>{cdProgressPct > 0&&(<span style={{position:"absolute",left:0,top:0,bottom:0,width:`${100 - cdProgressPct}%`,background:"rgba(245, 158, 11, 0.25)",transition:"width 0.15s linear",}}/>)}<span style={{position:"relative"}}>{specialCd > 0 ? `⏳ ${dino.special.name} (${specialCd.toFixed(1)}s)` :`⚡ ${dino.special.name} [V]`}</span></button>{!isResting ? (<button onClick={handleRestClick} className="hud-icon-btn" style={{background:"rgba(15, 23, 42, 0.88)",border:"1px solid #38bdf8",color:"#7dd3fc",padding:"6px 12px",borderRadius:"999px",fontSize:"12px",fontWeight:800,maxWidth:"100%",whiteSpace:"normal",textAlign:"center",cursor:"pointer",boxShadow:"0 4px 14px rgba(0,0,0,0.45)",}}>💤 Nghỉ ngơi (+20 HP/s) [H]</button>) :(<button onClick={handleRestClick} disabled={!canExitRest} className="hud-icon-btn" style={{background:canExitRest ? "linear-gradient(135deg, #0284c7, #0369a1)" :"rgba(30, 41, 59, 0.92)",border:canExitRest ? "1px solid #38bdf8" :"1px solid rgba(148, 163, 184, 0.35)",color:canExitRest ? "#ffffff" :"#94a3b8",padding:"7px 18px",borderRadius:"999px",fontSize:"12.5px",fontWeight:800,cursor:canExitRest ? "pointer" :"not-allowed",boxShadow:canExitRest ? "0 0 18px rgba(56, 189, 248, 0.55)" :"none",}}>{canExitRest ? "✅ HẾT NGHỈ NGƠI [H]" :`🔒 Hết nghỉ ngơi (mở sau ${restUnlockLeft.toFixed(1)}s)`}</button>)} {combatTimerLeft > 0&&!isResting&&(<div style={{background:"rgba(127, 29, 29, 0.9)",border:"1px solid #f87171",color:"#fecaca",padding:"6px 12px",borderRadius:"999px",fontSize:"11.5px",fontWeight:800,maxWidth:"100%",whiteSpace:"normal",textAlign:"center",}}>⚔️ Giao chiến ({combatTimerLeft} s nữa hồi +5 HP/s)</div>)} {regenRate > 0&&(<div style={{background:regenRate>=20 ? "rgba(2, 132, 199, 0.92)" :"rgba(22, 163, 74, 0.92)",color:"#ffffff",padding:"6px 12px",borderRadius:"999px",fontSize:"11.5px",fontWeight:800,boxShadow:"0 4px 14px rgba(16, 185, 129, 0.35)",}}>💚 Hồi +{regenRate} HP/s</div>)}</div>);};
```
### `client_v2/web/src/features/vitals/PackInviteToast.tsx` | 1835B | 2026-11-27 00:19:15
```tsx
import React from "react";import{ipcSocket} from "../../services/ipcSocket";import{useGameStore} from "../../store/useGameStore";export const PackInviteToast:React.FC=()=>{const packInviteFrom=useGameStore((s)=>s.packInviteFrom);const packInviteName=useGameStore((s)=>s.packInviteName);if (!packInviteFrom) return null;return (<div style={{pointerEvents:"auto",background:"var(--bg-panel-solid)",border:"1px solid var(--accent-sky)",borderRadius:"10px",padding:"8px 14px",display:"flex",alignItems:"center",gap:"10px",fontSize:"12px",boxShadow:"0 8px 24px rgba(56, 189, 248, 0.35)",}}><span>🐾 <b style={{color:"#7dd3fc"}}>{packInviteName||"Người chơi"}</b>{" "} mời bạn vào Bầy Đàn!</span><button onClick={(e)=>{e.currentTarget.blur();ipcSocket.sendPackAccept();}} style={{background:"#16a34a",border:"none",color:"#fff",padding:"4px 10px",borderRadius:"6px",fontSize:"11px",fontWeight:800,cursor:"pointer",}}>✅ Đồng ý</button><button onClick={(e)=>{e.currentTarget.blur();ipcSocket.sendPackLeave();}} style={{background:"#334155",border:"none",color:"#cbd5e1",padding:"4px 9px",borderRadius:"6px",fontSize:"11px",fontWeight:700,cursor:"pointer",}}>✕</button></div>);};
```
### `client_v2/web/src/features/vitals/VitalsPanel.tsx` | 7569B | 2026-12-04 23:09:25
```tsx
import React from "react";import{useGameStore} from "../../store/useGameStore";import{ActionBar} from "./ActionBar";import{PackInviteToast} from "./PackInviteToast";export const VitalsPanel:React.FC=()=>{const myName=useGameStore((s)=>s.myName);const stamina=useGameStore((s)=>s.stamina);const health=useGameStore((s)=>s.health);const maxHealth=useGameStore((s)=>s.maxHealth);const hunger=useGameStore((s)=>s.hunger);const thirst=useGameStore((s)=>s.thirst);const growth=useGameStore((s)=>s.growth);const bleed=useGameStore((s)=>s.bleed);const boneBreak=useGameStore((s)=>s.boneBreak);const isResting=useGameStore((s)=>s.isResting);const regenRate=useGameStore((s)=>s.regenRate);const isCrouching=useGameStore((s)=>s.isCrouching);const packId=useGameStore((s)=>s.packId);const actionHint=useGameStore((s)=>s.actionHint);const hpPercent=Math.max(0,Math.min(100,(health / Math.max(1,maxHealth)) * 100),);const isCritical=hpPercent < 25||bleed > 0||hunger < 18||thirst < 18;const growthPct=Math.round(growth * 100);const stageLabel=growthPct>=115 ? "APEX TITAN" :growthPct>=95 ? "ADULT" :growthPct>=65 ? "SUB-ADULT" :"JUVENILE";return (<div style={{position:"absolute",bottom:"22px",left:"50%",transform:"translateX(-50%)",maxWidth:"calc(100vw - 24px)",display:"flex",flexDirection:"column",alignItems:"center",gap:"8px",pointerEvents:"none",}}><PackInviteToast/><ActionBar/>{actionHint&&(<div style={{background:isResting ? "rgba(2, 132, 199, 0.92)" :"rgba(16, 185, 129, 0.92)",color:isResting ? "#f8fafc" :"#030712",padding:"5px 14px",borderRadius:"999px",fontSize:"11.5px",fontWeight:800,boxShadow:"0 4px 16px rgba(0, 0, 0, 0.45)",}}>{actionHint}</div>)}<div className={`hud-glass${isCritical ? " hud-critical-pulse" : ""}`} style={{width:"min(460px, 92vw)",background:"var(--bg-panel)",border:bleed > 0 ? "1px solid #ef4444" :boneBreak > 0 ? "1px solid #fb923c" :isResting ? "1px solid #38bdf8" :isCrouching ? "1px solid #facc15" :"1px solid rgba(255, 255, 255, 0.14)",borderRadius:"14px",padding:"13px 18px",boxShadow:"var(--shadow-panel)",}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px",gap:"8px",}}><div style={{display:"flex",alignItems:"center",gap:"6px",flexWrap:"wrap",}}><span style={{fontWeight:700,fontSize:"14px",color:"#f8fafc"}}>{myName}</span>{packId&&(<StatusTag bg="#0369a1" color="#e0f2fe" text="🐾 BẦY ĐÀN"/>)} {isResting&&(<StatusTag bg="#0284c7" color="#fff" text="💤 KHÓA HÀNH ĐỘNG"/>)} {isCrouching&&!isResting&&(<StatusTag bg="#ca8a04" color="#fff" text="🐾 ẨN NẤP [C]"/>)} {boneBreak > 0&&(<StatusTag bg="#ea580c" color="#fff" text={`🦴 GÃY XƯƠNG ${boneBreak}s`}/>)} {bleed > 0&&(<StatusTag bg="#dc2626" color="#fff" text={`🩸 CHẢY MÁU ${bleed}s`}/>)}</div><span style={{fontSize:"11px",fontWeight:700,color:"#fde047",whiteSpace:"nowrap",}}>🧬{stageLabel} ({growthPct}%)</span></div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"8px",}}><VitalBar label={`❤️ MÁU${regenRate > 0 ? ` (+${regenRate}/s)` : ""}`} valueText={`${Math.round(health)}/${maxHealth}`} percent={hpPercent} color="#f87171" gradient={regenRate > 0 ? "linear-gradient(90deg, #ef4444, #22c55e)" :"linear-gradient(90deg, #ef4444, #dc2626)"} height={7}/><VitalBar label="⚡ THỂ LỰC" valueText={`${Math.round(stamina)}%`} percent={stamina} color="#34d399" gradient="linear-gradient(90deg, #10b981, #059669)" height={7}/></div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",}}><VitalBar label="🍖 ĐÓI" valueText={`${hunger}%`} percent={hunger} color="#fb923c" gradient="linear-gradient(90deg, #f97316, #ea580c)" height={6}/><VitalBar label="💧 KHÁT" valueText={`${thirst}%`} percent={thirst} color="#38bdf8" gradient="linear-gradient(90deg, #0ea5e9, #0284c7)" height={6}/></div></div></div>);};const StatusTag:React.FC<{bg:string;color:string;text:string}>=({bg,color,text,})=>(<span style={{background:bg,color,fontSize:"10px",fontWeight:800,padding:"2px 6px",borderRadius:"4px",}}>{text}</span>);const VitalBar:React.FC<{label:string;valueText:string;percent:number;color:string;gradient:string;height:number;}>=({label,valueText,percent,color,gradient,height})=>(<div><div style={{display:"flex",justifyContent:"space-between",fontSize:"10px",fontWeight:700,color,marginBottom:"3px",}}><span>{label}</span><span>{valueText}</span></div><div style={{height:`${height}px`,background:"rgba(0,0,0,0.5)",borderRadius:"4px",overflow:"hidden",}}><div style={{width:`${Math.max(0, Math.min(100, percent))}%`,height:"100%",background:gradient,transition:"width 0.14s ease-out",}}/></div></div>);
```
### `client_v2/web/src/services/ipcSocket.ts` | 10390B | 2026-12-04 14:15:03
```typescript
import{getLoadedWorldMathEngine} from "../engine/wasmBridge";import{setWorkerWorldSeed} from "../engine/workers/wasmWorkerClient";import{scheduleTerrainPrewarm} from "../features/map/mapRenderer";import type{GraphicsQuality,ServerInboundMsg} from "../types";import{localEngineMutable,localTransformMutable} from "../store/mutableCache";import{useGameStore} from "../store/useGameStore";import{soundEngine} from "./soundEngine";function resolveWebSocketUrl():string{const envWs=import.meta.env.VITE_WS_URL?.trim();if (typeof window==="undefined"){return envWs||"/ws";}
const params=new URLSearchParams(window.location.search);const queryWs=(params.get("ws")||params.get("server")||"").trim();if (queryWs){return queryWs;}
if (envWs){return envWs;}
const wsProto=window.location.protocol==="https:" ? "wss:" :"ws:";if (window.location.port==="5173"){return `${wsProto}//${window.location.hostname}:8080/ws`;}
return `${wsProto}//${window.location.host}/ws`;}
class DirectGameSocket{private ws:WebSocket | null=null;private url:string;private reconnectTimer:number | null=null;private reconnectAttempt=0;private intentionalClose=false;private lastLocalSpecialAt=0;constructor(){this.url=resolveWebSocketUrl();}
public getUrl():string{return this.url;}
public markLocalSpecialAudio():void{this.lastLocalSpecialAt=performance.now();}
public reconnectNow():void{if (this.reconnectTimer!==null){clearTimeout(this.reconnectTimer);this.reconnectTimer=null;}
this.reconnectAttempt=0;this.connect();}
public connect():void{if (this.ws&&(this.ws.readyState===WebSocket.OPEN||this.ws.readyState===WebSocket.CONNECTING)){return;}
this.intentionalClose=false;let ws:WebSocket;try{ws=new WebSocket(this.url);} catch (err){console.error("[WS] Cannot create WebSocket:",err);this.scheduleReconnect();return;}
this.ws=ws;ws.onopen=()=>{if (this.ws!==ws) return;this.reconnectAttempt=0;console.log("[WS] Connected directly to Go server:",this.url);const st=useGameStore.getState();st.setIpcConnected(true);this.setUiFocus(false);// Tự động rejoin nếu bị rớt mạng trong lúc đang chơi
if (st.isJoined){this.join(st.myName,st.selectedModel);}};ws.onmessage=(event)=>{if (this.ws!==ws) return;const raw=typeof event.data==="string" ? event.data :"";if (!raw) return;try{const msg=JSON.parse(raw) as ServerInboundMsg;this.handleMessage(msg);} catch{// Bỏ qua gói tin hỏng
}};ws.onerror=(err)=>{if (this.ws!==ws) return;console.warn("[WS] WebSocket error:",err);};ws.onclose=(ev)=>{if (this.ws!==ws) return;console.warn("[WS] Disconnected:",ev.code,ev.reason);useGameStore.getState().setIpcConnected(false);this.ws=null;if (!this.intentionalClose){this.scheduleReconnect();}};}
private handleMessage(msg:ServerInboundMsg):void{const store=useGameStore.getState();if (msg.type==="INIT"){if (msg.id){store.setMyId(msg.id);}
if (typeof msg.worldSeed==="number"&&Number.isFinite(msg.worldSeed)){localEngineMutable.worldSeed=msg.worldSeed;getLoadedWorldMathEngine()?.set_world_seed(msg.worldSeed);void setWorkerWorldSeed(msg.worldSeed);}
store.setJoined(true);scheduleTerrainPrewarm();store.syncFromServer({players:msg.players,foods:msg.foods,bloodTrails:msg.bloodTrails,worldTime:msg.worldTime,weather:msg.weather,});return;}
if (msg.type==="SYNC"){if (msg.events&&msg.events.length > 0){let playedBite=false;let playedSpecial=false;const now=performance.now();for (const ev of msg.events){localEngineMutable.pendingVfxEvents.push(ev);if (store.myId&&ev.targetId===store.myId&&ev.attackType!=="heal"&&ev.attackType!=="roar"){localEngineMutable.lastDamagedAtMs=now;}
if (ev.attackType==="roar"){const dist=Math.hypot(ev.x - localTransformMutable.x,ev.z - localTransformMutable.z,);if (dist<=220){const vol=dist<=25 ? 1.0 :Math.max(0.12,1.0 - (dist - 25) / 195);soundEngine.playRoar(ev.damage,store.growth,vol);}} else if (ev.attackerId===store.myId){if (!playedSpecial&&(ev.attackType==="special"||ev.attackType==="bonebreak")){playedSpecial=true;if (now - this.lastLocalSpecialAt > 250){soundEngine.playSpecial();}} else if (!playedBite&&(ev.attackType==="bite"||ev.attackType==="tail")){playedBite=true;soundEngine.playBite();}}}
if (localEngineMutable.pendingVfxEvents.length > 60){localEngineMutable.pendingVfxEvents.splice(0,localEngineMutable.pendingVfxEvents.length - 60,);}}
store.syncFromServer({players:msg.players,foods:msg.foods,bloodTrails:msg.bloodTrails,events:msg.events,chats:msg.chats,worldTime:msg.worldTime,weather:msg.weather,});}}
private scheduleReconnect():void{if (this.reconnectTimer!==null) return;const delays=[500,1000,1500,2000];const delay=delays[Math.min(this.reconnectAttempt,delays.length - 1)];this.reconnectAttempt++;this.reconnectTimer=window.setTimeout(()=>{this.reconnectTimer=null;this.connect();},delay);}
private sendGo(type:string,payload:Record<string,unknown>={}):void{if (this.ws&&this.ws.readyState===WebSocket.OPEN){this.ws.send(JSON.stringify({type,payload}));}}
// --- Các lệnh gửi trực tiếp lên Go Server (:8080) ---
public join(name:string,model:string):void{this.sendGo("JOIN",{name,model});}
public leave():void{this.sendGo("LEAVE",{});}
public sendRespawn():void{this.sendGo("RESPAWN",{});}
public sendMove(x:number,y:number,z:number,rotation:number,animState:string,):void{this.sendGo("MOVE",{x:Math.round(x * 100) / 100,y:Math.round(y * 100) / 100,z:Math.round(z * 100) / 100,rotation:Math.round(rotation * 1000) / 1000,animState,});}
public sendAttack(attackType:"bite" | "tail"):void{this.sendGo("ATTACK",{attackType});}
public sendSpecial(from3DController=false):void{if (!from3DController){localEngineMutable.pendingSpecialFromHud=true;return;}
this.sendGo("SPECIAL",{});}
public sendInteract():void{this.sendGo("INTERACT",{});}
public sendChat(text:string):void{this.sendGo("CHAT",{text});}
public sendToggleRest():void{this.sendGo("REST",{});}
public sendCrouch(crouching:boolean):void{this.sendGo("CROUCH",{crouching});}
public sendRoar(callType:number):void{this.sendGo("ROAR",{callType});}
public sendPackInvite(targetId:string):void{this.sendGo("PACK_INVITE",{targetId});}
public sendPackAccept():void{this.sendGo("PACK_ACCEPT",{});}
public sendPackLeave():void{this.sendGo("PACK_LEAVE",{});}
// --- Các lệnh cài đặt cục bộ cho bộ 3D trên trình duyệt (0ms, không cần IPC) ---
public setQuality(_quality:GraphicsQuality):void{// Zustand store đã cập nhật trực tiếp
}
public setBrightness(_value:number):void{// Zustand store đã cập nhật trực tiếp
}
public setDinoScale(_value:number):void{// Zustand store đã cập nhật trực tiếp
}
public rotateModel90():void{const model=useGameStore.getState().selectedModel.toLowerCase();const cur=localEngineMutable.modelYawOffsets[model]||0;localEngineMutable.modelYawOffsets[model]=(cur + Math.PI / 2) % (Math.PI * 2);}
public toggleNightVision():void{// Zustand store đã cập nhật trực tiếp
}
public triggerScent():void{localEngineMutable.scentRemaining=6.5;useGameStore.setState({scentRemaining:6.5});soundEngine.playScent();}
public setWaypoint(_x:number,_z:number):void{// Zustand store đã cập nhật trực tiếp
}
public clearWaypoint():void{// Zustand store đã cập nhật trực tiếp
}
public setUiFocus(blocked:boolean):void{localEngineMutable.inputBlockedByUi=blocked;}
public disconnect():void{this.intentionalClose=true;if (this.reconnectTimer!==null){clearTimeout(this.reconnectTimer);this.reconnectTimer=null;}
if (this.ws){const old=this.ws;this.ws=null;old.onopen=null;old.onmessage=null;old.onerror=null;old.onclose=null;if (old.readyState===WebSocket.OPEN||old.readyState===WebSocket.CONNECTING){old.close();}}}}
export const ipcSocket=new DirectGameSocket();
```
### `client_v2/web/src/services/soundEngine.ts` | 4564B | 2026-11-27 22:20:07
```typescript
class SoundEngine{private ctx:AudioContext | null=null;private enabled=true;public setEnabled(enabled:boolean):void{this.enabled=enabled;}
private getContext():AudioContext | null{if (!this.enabled||typeof window==="undefined") return null;if (!this.ctx){const AudioCtx=window.AudioContext||(window as unknown as{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if (AudioCtx){this.ctx=new AudioCtx();}}
if (this.ctx&&this.ctx.state==="suspended"){void this.ctx.resume();}
return this.ctx;}
public playRoar(callType=1,growth=0.8,volume=1.0):void{const ctx=this.getContext();if (!ctx||volume<=0.02) return;const now=ctx.currentTime;const osc=ctx.createOscillator();const gain=ctx.createGain();const sizePitch=Math.max(0.65,1.45 - growth * 0.55);const peakGain=Math.max(0.01,Math.min(0.2,0.18 * volume));if (callType===2){osc.type="triangle";osc.frequency.setValueAtTime(210 * sizePitch,now);osc.frequency.exponentialRampToValueAtTime(320 * sizePitch,now + 0.25);osc.frequency.exponentialRampToValueAtTime(190 * sizePitch,now + 0.55);} else if (callType===3){osc.type="sawtooth";osc.frequency.setValueAtTime(115 * sizePitch,now);osc.frequency.exponentialRampToValueAtTime(48 * sizePitch,now + 0.75);} else if (callType===4){osc.type="sine";osc.frequency.setValueAtTime(420 * sizePitch,now);osc.frequency.exponentialRampToValueAtTime(260 * sizePitch,now + 0.45);} else{osc.type="sawtooth";osc.frequency.setValueAtTime(155 * sizePitch,now);osc.frequency.exponentialRampToValueAtTime(62 * sizePitch,now + 0.9);}
gain.gain.setValueAtTime(0.01,now);gain.gain.linearRampToValueAtTime(peakGain,now + 0.12);gain.gain.exponentialRampToValueAtTime(0.001,now + 1.0);osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now + 1.05);}
public playBite():void{const ctx=this.getContext();if (!ctx) return;const now=ctx.currentTime;const osc=ctx.createOscillator();const gain=ctx.createGain();osc.type="triangle";osc.frequency.setValueAtTime(190,now);osc.frequency.exponentialRampToValueAtTime(45,now + 0.14);gain.gain.setValueAtTime(0.22,now);gain.gain.exponentialRampToValueAtTime(0.001,now + 0.16);osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now + 0.18);}
public playSpecial():void{const ctx=this.getContext();if (!ctx) return;const now=ctx.currentTime;const osc=ctx.createOscillator();const gain=ctx.createGain();osc.type="sawtooth";osc.frequency.setValueAtTime(220,now);osc.frequency.exponentialRampToValueAtTime(38,now + 0.34);gain.gain.setValueAtTime(0.26,now);gain.gain.exponentialRampToValueAtTime(0.001,now + 0.38);osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now + 0.4);}
public playScent():void{const ctx=this.getContext();if (!ctx) return;const now=ctx.currentTime;const osc=ctx.createOscillator();const gain=ctx.createGain();osc.type="sine";osc.frequency.setValueAtTime(340,now);osc.frequency.exponentialRampToValueAtTime(620,now + 0.35);gain.gain.setValueAtTime(0.08,now);gain.gain.exponentialRampToValueAtTime(0.001,now + 0.4);osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now + 0.42);}
public playRest(entering:boolean):void{const ctx=this.getContext();if (!ctx) return;const now=ctx.currentTime;const osc=ctx.createOscillator();const gain=ctx.createGain();osc.type="sine";osc.frequency.setValueAtTime(entering ? 240 :180,now);osc.frequency.exponentialRampToValueAtTime(entering ? 120 :300,now + 0.25,);gain.gain.setValueAtTime(0.1,now);gain.gain.exponentialRampToValueAtTime(0.001,now + 0.28);osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now + 0.3);}}
export const soundEngine=new SoundEngine();
```
### `client_v2/web/src/store/mutableCache.ts` | 1031B | 2026-12-04 01:24:42
```typescript
import{WORLD_CONFIG} from "../config/world";import type{BloodTrail,CombatEvent,FoodItem,PlayerData} from "../types";export const playersMutable:Record<string,PlayerData>={};export const foodsMutable:Record<string,FoodItem>={};export const bloodTrailsMutable:BloodTrail[]=[];export const localTransformMutable={x:0,y:0,z:0,rot:0};export const worldTimeMutable={value:0.36};export const combatEventsQueue:Array<CombatEvent &{createdAt:number}>=[];export const syncGuardsMutable={leaveIgnoreUntil:0,settingsIgnoreUntil:0,waypointIgnoreUntil:0,};/** Trạng thái nội bộ 60 FPS dùng chung giữa React HUD và bộ dựng hình 3D Three.js */
export const localEngineMutable={worldSeed:WORLD_CONFIG.worldSeed??20261130,inputBlockedByUi:false,scentRemaining:0,foodsVersion:0,bloodVersion:0,modelYawOffsets:{} as Record<string,number>,pendingSpecialFromHud:false,lastDamagedAtMs:0,pendingVfxEvents:[] as CombatEvent[],};
```
### `client_v2/web/src/store/useGameStore.ts` | 10691B | 2026-12-04 23:30:47
```typescript
import{create} from "zustand";import{scheduleTerrainPrewarm} from "../features/map/mapRenderer";import type{BloodTrail,ChatMessage,CombatEvent,FoodItem,LocalTelemetryMsg,PlayerData,WeatherType,} from "../types";import{bloodTrailsMutable,combatEventsQueue,foodsMutable,localEngineMutable,localTransformMutable,playersMutable,syncGuardsMutable,worldTimeMutable,} from "./mutableCache";import{createConnectionSlice,type ConnectionSlice,} from "./slices/connectionSlice";import{createVitalsSlice,type VitalsSlice} from "./slices/vitalsSlice";import{createWorldSlice,type WorldSlice} from "./slices/worldSlice";import{createUiSlice,type UiSlice} from "./slices/uiSlice";import{createSettingsSlice,type SettingsSlice,} from "./slices/settingsSlice";interface SyncActions{applyLocalTelemetry:(msg:LocalTelemetryMsg)=>void;syncFromServer:(payload:{players?:Record<string,PlayerData>;foods?:Record<string,FoodItem>;bloodTrails?:BloodTrail[];events?:CombatEvent[];chats?:ChatMessage[];worldTime?:number;weather?:WeatherType;})=>void;}
export type GameStore=ConnectionSlice & VitalsSlice & WorldSlice & UiSlice & SettingsSlice & SyncActions;function arraysEqual(a:string[],b:string[]):boolean{if (a.length!==b.length) return false;for (let i=0;i < a.length;i++){if (a[i]!==b[i]) return false;}
return true;}
export const useGameStore=create<GameStore>()((...a)=>{const [set,get]=a;return{...createConnectionSlice(...a),...createVitalsSlice(...a),...createWorldSlice(...a),...createUiSlice(...a),...createSettingsSlice(...a),applyLocalTelemetry:(msg)=>{localTransformMutable.x=msg.x;localTransformMutable.y=msg.y;localTransformMutable.z=msg.z;localTransformMutable.rot=msg.rot;const now=performance.now();const s=get();const patch:Partial<GameStore>={};if (msg.serverConnected!==s.serverConnected)
patch.serverConnected=msg.serverConnected;if (now>=syncGuardsMutable.leaveIgnoreUntil){if (msg.isJoined!==s.isJoined){patch.isJoined=msg.isJoined;if (msg.isJoined){scheduleTerrainPrewarm();}}
if (msg.myId&&msg.myId!==s.myId){patch.myId=msg.myId;} else if (!msg.isJoined&&msg.myId===null&&s.myId!==null){patch.myId=null;}}
if (msg.myName&&msg.myName!==s.myName) patch.myName=msg.myName;if (msg.myModel&&msg.myModel!==s.selectedModel)
patch.selectedModel=msg.myModel;if (Math.round(msg.stamina)!==s.stamina)
patch.stamina=Math.round(msg.stamina);if (msg.fps!==s.fps) patch.fps=msg.fps;if (msg.actionHint!==s.actionHint) patch.actionHint=msg.actionHint;if (now>=syncGuardsMutable.settingsIgnoreUntil){if (msg.nightVision!==s.nightVision)
patch.nightVision=msg.nightVision;if (msg.quality!==s.graphicsQuality)
patch.graphicsQuality=msg.quality;if (Math.abs(msg.brightness - s.brightness) > 0.01)
patch.brightness=msg.brightness;if (Math.abs(msg.dinoScale - s.dinoScaleMultiplier) > 0.01){patch.dinoScaleMultiplier=msg.dinoScale;}}
if (msg.scentRemaining!==s.scentRemaining)
patch.scentRemaining=msg.scentRemaining;if (now>=syncGuardsMutable.waypointIgnoreUntil){const wp=msg.waypoint ?{x:msg.waypoint[0],z:msg.waypoint[1]} :null;if ((wp===null&&s.mapWaypoint!==null)||(wp!==null&&(s.mapWaypoint?.x!==wp.x||s.mapWaypoint?.z!==wp.z))){patch.mapWaypoint=wp;}}
if (Object.keys(patch).length > 0){set(patch);}},syncFromServer:({players,foods,bloodTrails,events,chats,worldTime,weather,})=>{if (typeof worldTime==="number"){worldTimeMutable.value=worldTime;}
const state=get();const patch:Partial<GameStore>={};if (weather&&weather!==state.weather){patch.weather=weather;}
if (players){for (const key in playersMutable){if (!(key in players)) delete playersMutable[key];}
const incomingIds:string[]=[];for (const id in players){const prev=playersMutable[id];const next=players[id];if (prev){if (!next.name) next.name=prev.name;if (!next.model) next.model=prev.model;if (!next.diet) next.diet=prev.diet;}
playersMutable[id]=next;incomingIds.push(id);}
const myId=state.myId;if (myId&&players[myId]){const me=players[myId];const nextHp=typeof me.hp==="number" ? me.hp :state.health;const nextMaxHp=typeof me.maxHp==="number" ? me.maxHp :state.maxHealth;const nextHunger=typeof me.hunger==="number" ? Math.round(me.hunger) :state.hunger;const nextThirst=typeof me.thirst==="number" ? Math.round(me.thirst) :state.thirst;const nextGrowth=typeof me.growth==="number" ? Math.round(me.growth * 100) / 100 :state.growth;const nextBleed=typeof me.bleed==="number" ? Math.ceil(me.bleed) :state.bleed;const nextBoneBreak=typeof me.boneBreak==="number" ? Math.ceil(me.boneBreak) :state.boneBreak;const nextSpecialCd=typeof me.specialCd==="number" ? Math.max(0,Math.round(me.specialCd * 10) / 10) :0;const nextKills=typeof me.kills==="number" ? me.kills :state.kills;const nextResting=Boolean(me.isResting);const nextRestUnlock=typeof me.restUnlockLeft==="number" ? Math.max(0,Math.round(me.restUnlockLeft * 10) / 10) :0;const nextCombatTimer=typeof me.combatTimerLeft==="number" ? Math.max(0,Math.ceil(me.combatTimerLeft)) :0;const nextRegenRate=typeof me.regenRate==="number" ? me.regenRate :0;const nextCrouching=Boolean(me.isCrouching);const nextPackId=me.packId||"";const nextInviteFrom=me.packInviteFrom||"";const nextInviteName=me.packInviteName||"";const nextRespawnSeq=typeof me.respawnSeq==="number" ? me.respawnSeq :state.respawnSeq;if (nextHp!==state.health) patch.health=nextHp;if (nextMaxHp!==state.maxHealth) patch.maxHealth=nextMaxHp;if (nextHunger!==state.hunger) patch.hunger=nextHunger;if (nextThirst!==state.thirst) patch.thirst=nextThirst;if (nextGrowth!==state.growth) patch.growth=nextGrowth;if (nextBleed!==state.bleed) patch.bleed=nextBleed;if (nextBoneBreak!==state.boneBreak)
patch.boneBreak=nextBoneBreak;if (nextSpecialCd!==state.specialCd)
patch.specialCd=nextSpecialCd;if (nextKills!==state.kills) patch.kills=nextKills;if (nextResting!==state.isResting) patch.isResting=nextResting;if (nextRestUnlock!==state.restUnlockLeft)
patch.restUnlockLeft=nextRestUnlock;if (nextCombatTimer!==state.combatTimerLeft)
patch.combatTimerLeft=nextCombatTimer;if (nextRegenRate!==state.regenRate)
patch.regenRate=nextRegenRate;if (nextCrouching!==state.isCrouching)
patch.isCrouching=nextCrouching;if (nextPackId!==state.packId) patch.packId=nextPackId;if (nextInviteFrom!==state.packInviteFrom)
patch.packInviteFrom=nextInviteFrom;if (nextInviteName!==state.packInviteName)
patch.packInviteName=nextInviteName;if (nextRespawnSeq > state.respawnSeq){patch.respawnSeq=nextRespawnSeq;if (me.isDead){patch.deathInfo={killedBy:me.lastKilledBy||"Thiên nhiên khắc nghiệt",diedAt:performance.now(),};} else if (state.deathInfo!==null){patch.deathInfo=null;}} else if (!me.isDead&&state.deathInfo!==null){patch.deathInfo=null;}}
if (!arraysEqual(state.playerIds,incomingIds)){patch.playerIds=incomingIds;}}
if (foods){for (const key in foodsMutable){if (!(key in foods)) delete foodsMutable[key];}
const incomingFoodIds:string[]=[];for (const id in foods){foodsMutable[id]=foods[id];incomingFoodIds.push(id);}
localEngineMutable.foodsVersion++;if (!arraysEqual(state.foodIds,incomingFoodIds)){patch.foodIds=incomingFoodIds;}}
if (bloodTrails){bloodTrailsMutable.length=0;for (let i=0;i < bloodTrails.length;i++){bloodTrailsMutable.push(bloodTrails[i]);}
localEngineMutable.bloodVersion++;patch.bloodTrailsVersion=state.bloodTrailsVersion + 1;}
if (events&&events.length > 0){const now=performance.now();for (const evt of events){combatEventsQueue.push({...evt,createdAt:now});if (state.myId&&evt.targetId===state.myId&&evt.attackType!=="heal"&&evt.attackType!=="roar"){patch.lastDamagedAt=now;}}
if (combatEventsQueue.length > 45){combatEventsQueue.splice(0,combatEventsQueue.length - 45);}}
if (chats&&chats.length > 0){patch.chatMessages=[...state.chatMessages,...chats].slice(-30);}
if (Object.keys(patch).length > 0){set(patch);}},};});
```
### `client_v2/web/src/store/slices/connectionSlice.ts` | 2712B | 2026-11-30 00:29:36
```typescript
import type{StateCreator} from "zustand";import type{DinoModelType} from "../../types";import{bloodTrailsMutable,combatEventsQueue,foodsMutable,localEngineMutable,playersMutable,syncGuardsMutable,} from "../mutableCache";import type{GameStore} from "../useGameStore";export interface ConnectionSlice{ipcConnected:boolean;serverConnected:boolean;isJoined:boolean;myId:string | null;myName:string;selectedModel:DinoModelType;fps:number;setIpcConnected:(connected:boolean)=>void;setMyId:(id:string)=>void;setMyName:(name:string)=>void;setSelectedModel:(model:DinoModelType)=>void;setJoined:(joined:boolean)=>void;}
export const createConnectionSlice:StateCreator< GameStore,[],[],ConnectionSlice>=(set)=>({ipcConnected:false,serverConnected:false,isJoined:false,myId:null,myName:"Apex Predator",selectedModel:"trex",fps:60,setIpcConnected:(connected)=>set({ipcConnected:connected,serverConnected:connected}),setMyId:(id)=>set({myId:id}),setMyName:(name)=>set({myName:name}),setSelectedModel:(model)=>set({selectedModel:model}),setJoined:(joined)=>{if (joined){syncGuardsMutable.leaveIgnoreUntil=0;localEngineMutable.inputBlockedByUi=false;set({isJoined:true,deathInfo:null});return;}
syncGuardsMutable.leaveIgnoreUntil=performance.now() + 450;localEngineMutable.inputBlockedByUi=false;localEngineMutable.scentRemaining=0;localEngineMutable.pendingVfxEvents.length=0;for (const k in playersMutable) delete playersMutable[k];for (const k in foodsMutable) delete foodsMutable[k];bloodTrailsMutable.length=0;combatEventsQueue.length=0;localEngineMutable.foodsVersion++;localEngineMutable.bloodVersion++;set({isJoined:false,myId:null,respawnSeq:0,stamina:100,health:100,maxHealth:100,hunger:90,thirst:90,growth:0.45,kills:0,bleed:0,playerIds:[],foodIds:[],bloodTrailsVersion:0,actionHint:null,isResting:false,restUnlockLeft:0,combatTimerLeft:0,regenRate:0,isCrouching:false,boneBreak:0,specialCd:0,packId:"",packInviteFrom:"",packInviteName:"",deathInfo:null,showLeaderboard:false,isMapOpen:false,isSettingsOpen:false,mapWaypoint:null,scentRemaining:0,});},});
```
### `client_v2/web/src/store/slices/settingsSlice.ts` | 2074B | 2026-11-29 21:40:21
```typescript
import type{StateCreator} from "zustand";import type{GraphicsQuality} from "../../types";import{ipcSocket} from "../../services/ipcSocket";import{soundEngine} from "../../services/soundEngine";import{syncGuardsMutable} from "../mutableCache";import type{GameStore} from "../useGameStore";export interface SettingsSlice{nightVision:boolean;brightness:number;graphicsQuality:GraphicsQuality;dinoScaleMultiplier:number;soundEnabled:boolean;toggleNightVision:()=>void;setBrightness:(val:number)=>void;setGraphicsQuality:(q:GraphicsQuality)=>void;setDinoScaleMultiplier:(val:number)=>void;setSoundEnabled:(enabled:boolean)=>void;rotateModel90:()=>void;}
export const createSettingsSlice:StateCreator< GameStore,[],[],SettingsSlice>=(set,get)=>({nightVision:false,brightness:1.25,graphicsQuality:"low",dinoScaleMultiplier:1.0,soundEnabled:true,toggleNightVision:()=>{syncGuardsMutable.settingsIgnoreUntil=performance.now() + 400;set({nightVision:!get().nightVision});ipcSocket.toggleNightVision();},setBrightness:(val)=>{syncGuardsMutable.settingsIgnoreUntil=performance.now() + 400;const clamped=Math.round(Math.max(0.8,Math.min(2.2,val)) * 100) / 100;set({brightness:clamped});ipcSocket.setBrightness(clamped);},setGraphicsQuality:(q)=>{syncGuardsMutable.settingsIgnoreUntil=performance.now() + 400;set({graphicsQuality:q});ipcSocket.setQuality(q);},setDinoScaleMultiplier:(val)=>{syncGuardsMutable.settingsIgnoreUntil=performance.now() + 400;const clamped=Math.round(Math.max(0.3,Math.min(2.5,val)) * 10) / 10;set({dinoScaleMultiplier:clamped});ipcSocket.setDinoScale(clamped);},setSoundEnabled:(enabled)=>{soundEngine.setEnabled(enabled);set({soundEnabled:enabled});},rotateModel90:()=>{ipcSocket.rotateModel90();},});
```
### `client_v2/web/src/store/slices/uiSlice.ts` | 2737B | 2026-11-27 00:17:05
```typescript
import type{StateCreator} from "zustand";import{ipcSocket} from "../../services/ipcSocket";import type{GameStore} from "../useGameStore";export interface UiSlice{isSettingsOpen:boolean;isMapOpen:boolean;isChatVisible:boolean;isChatOpen:boolean;showHelp:boolean;showLeaderboard:boolean;setSettingsOpen:(open:boolean)=>void;setMapOpen:(open:boolean)=>void;toggleMapOpen:()=>void;toggleChatVisible:()=>void;setChatOpen:(open:boolean)=>void;toggleHelp:()=>void;setShowLeaderboard:(open:boolean)=>void;}
function syncFocus(next:{isSettingsOpen:boolean;isMapOpen:boolean;isChatOpen:boolean;}):void{ipcSocket.setUiFocus(next.isSettingsOpen||next.isMapOpen||next.isChatOpen,);}
export const createUiSlice:StateCreator<GameStore,[],[],UiSlice>=(set,get,)=>({isSettingsOpen:false,isMapOpen:false,isChatVisible:true,isChatOpen:false,showHelp:false,showLeaderboard:false,setSettingsOpen:(open)=>{const nextMap=open ? false :get().isMapOpen;set({isSettingsOpen:open,isMapOpen:nextMap});syncFocus({isSettingsOpen:open,isMapOpen:nextMap,isChatOpen:get().isChatOpen,});},setMapOpen:(open)=>{const nextSettings=open ? false :get().isSettingsOpen;set({isMapOpen:open,isSettingsOpen:nextSettings});syncFocus({isSettingsOpen:nextSettings,isMapOpen:open,isChatOpen:get().isChatOpen,});},toggleMapOpen:()=>{const nextMap=!get().isMapOpen;const nextSettings=nextMap ? false :get().isSettingsOpen;set({isMapOpen:nextMap,isSettingsOpen:nextSettings});syncFocus({isSettingsOpen:nextSettings,isMapOpen:nextMap,isChatOpen:get().isChatOpen,});},toggleChatVisible:()=>{const nextVisible=!get().isChatVisible;const nextOpen=nextVisible ? get().isChatOpen :false;set({isChatVisible:nextVisible,isChatOpen:nextOpen});syncFocus({isSettingsOpen:get().isSettingsOpen,isMapOpen:get().isMapOpen,isChatOpen:nextOpen,});},setChatOpen:(open)=>{set({isChatOpen:open,isChatVisible:open ? true :get().isChatVisible});syncFocus({isSettingsOpen:get().isSettingsOpen,isMapOpen:get().isMapOpen,isChatOpen:open,});},toggleHelp:()=>set((s)=>({showHelp:!s.showHelp})),setShowLeaderboard:(open)=>{if (get().showLeaderboard!==open){set({showLeaderboard:open});}},});
```
### `client_v2/web/src/store/slices/vitalsSlice.ts` | 1296B | 2026-11-27 00:17:30
```typescript
import type{StateCreator} from "zustand";import type{DeathInfo} from "../../types";import type{GameStore} from "../useGameStore";export interface VitalsSlice{stamina:number;health:number;maxHealth:number;hunger:number;thirst:number;growth:number;bleed:number;boneBreak:number;specialCd:number;kills:number;isResting:boolean;restUnlockLeft:number;combatTimerLeft:number;regenRate:number;isCrouching:boolean;packId:string;packInviteFrom:string;packInviteName:string;respawnSeq:number;deathInfo:DeathInfo | null;lastDamagedAt:number;actionHint:string | null;dismissDeathOverlay:()=>void;}
export const createVitalsSlice:StateCreator<GameStore,[],[],VitalsSlice>=(set,)=>({stamina:100,health:100,maxHealth:100,hunger:90,thirst:90,growth:0.45,bleed:0,boneBreak:0,specialCd:0,kills:0,isResting:false,restUnlockLeft:0,combatTimerLeft:0,regenRate:0,isCrouching:false,packId:"",packInviteFrom:"",packInviteName:"",respawnSeq:0,deathInfo:null,lastDamagedAt:0,actionHint:null,dismissDeathOverlay:()=>set({deathInfo:null}),});
```
### `client_v2/web/src/store/slices/worldSlice.ts` | 1069B | 2026-11-27 22:14:54
```typescript
import type{StateCreator} from "zustand";import type{ChatMessage,MapWaypoint,WeatherType} from "../../types";import{ipcSocket} from "../../services/ipcSocket";import{syncGuardsMutable} from "../mutableCache";import type{GameStore} from "../useGameStore";export interface WorldSlice{playerIds:string[];foodIds:string[];bloodTrailsVersion:number;weather:WeatherType;scentRemaining:number;mapWaypoint:MapWaypoint | null;chatMessages:ChatMessage[];setMapWaypoint:(wp:MapWaypoint | null)=>void;}
export const createWorldSlice:StateCreator<GameStore,[],[],WorldSlice>=(set,)=>({playerIds:[],foodIds:[],bloodTrailsVersion:0,weather:"clear",scentRemaining:0,mapWaypoint:null,chatMessages:[],setMapWaypoint:(wp)=>{syncGuardsMutable.waypointIgnoreUntil=performance.now() + 400;set({mapWaypoint:wp});if (wp){ipcSocket.setWaypoint(wp.x,wp.z);} else{ipcSocket.clearWaypoint();}},});
```
### `client_v2/web/src/styles/global.css` | 1285B | 2026-11-30 01:22:15
```css
@import "./theme.css";*{box-sizing:border-box;} html,body,#root{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent;color:var(--text-primary);user-select:none;-webkit-user-select:none;font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;} button,input{font-family:inherit;}.hud-glass{background-image:linear-gradient(180deg,rgba(255,255,255,0.05) 0%,rgba(255,255,255,0) 48%);}.hud-icon-btn{transition:transform 0.12s ease,border-color 0.15s ease,background 0.15s ease;}.hud-icon-btn:hover{transform:translateY(-1px);border-color:rgba(52,211,153,0.7) !important;}.hud-icon-btn:active{transform:scale(0.95);} @keyframes pulseCritical{0%,100%{border-color:rgba(239,68,68,0.45);} 50%{border-color:rgba(248,113,113,1);}}.hud-critical-pulse{animation:pulseCritical 1.2s ease-in-out infinite;}::-webkit-scrollbar{width:6px;height:6px;}::-webkit-scrollbar-track{background:rgba(15,23,42,0.4);}::-webkit-scrollbar-thumb{background:rgba(148,163,184,0.35);border-radius:999px;}
```
### `client_v2/web/src/styles/theme.css` | 799B | 2026-11-27 23:05:14
```css
:root{--bg-panel:rgba(11,18,32,0.78);--bg-panel-solid:rgba(11,18,32,0.94);--bg-glass:rgba(15,23,42,0.68);--bg-dark:rgba(2,6,23,0.74);--border-subtle:rgba(255,255,255,0.14);--border-emerald:rgba(52,211,153,0.45);--border-sky:rgba(56,189,248,0.48);--accent-emerald:#10b981;--accent-emerald-bright:#4ade80;--accent-sky:#38bdf8;--accent-amber:#facc15;--accent-red:#ef4444;--accent-orange:#fb923c;--text-primary:#f8fafc;--text-secondary:#cbd5e1;--text-muted:#94a3b8;--shadow-panel:0 10px 32px rgba(0,0,0,0.55),inset 0 1px 0 rgba(255,255,255,0.06);--shadow-modal:0 28px 72px rgba(0,0,0,0.85),inset 0 1px 0 rgba(255,255,255,0.08);--radius-sm:6px;--radius-md:10px;--radius-lg:14px;}
```
### `client_v2/web/src/types/entity.ts` | 1736B | 2026-11-29 23:37:01
```typescript
export type DinoModelType=string;export type DietType="carnivore" | "herbivore";export type AnimState=| "idle"
| "walk"
| "run"
| "bite"
| "roar"
| "tail"
| "rest";export interface SpecialSkillSpec{name:string;desc:string;cooldown:number;damage:number;rangeBonus:number;is360:boolean;bleedSec:number;boneBreakSec:number;knockback:number;dashDist:number;anim:string;}
export interface ClientDinoParams{targetSize:number;rotationOffset:number;nametagHeight:number;camDistance:number;camHeight:number;lookAtY:number;turnSpeed:number;walkSpeed:number;sprintSpeed:number;backSpeed:number;}
export interface DinoSpec{id:DinoModelType;name:string;species:string;diet:DietType;fileName:string;badge:string;icon:string;description:string;baseMaxHp:number;biteDamage:number;bleedSec:number;special:SpecialSkillSpec;client:ClientDinoParams;}
export interface PlayerData{id:string;name:string;model?:DinoModelType;diet?:DietType;x:number;y?:number;z:number;rot:number;anim:string;hp?:number;maxHp?:number;hunger?:number;thirst?:number;growth?:number;bleed?:number;boneBreak?:number;specialCd?:number;kills?:number;isResting?:boolean;restUnlockLeft?:number;combatTimerLeft?:number;regenRate?:number;isCrouching?:boolean;packId?:string;packInviteFrom?:string;packInviteName?:string;respawnSeq?:number;lastKilledBy?:string;isDead?:boolean;isAi?:boolean;aiState?:string;}
```
### `client_v2/web/src/types/index.ts` | 82B | 2026-11-27 00:12:55
```typescript
export * from "./entity";export * from "./world";export * from "./protocol";
```
### `client_v2/web/src/types/protocol.ts` | 1039B | 2026-12-04 01:24:33
```typescript
import type{PlayerData} from "./entity";import type{BloodTrail,ChatMessage,CombatEvent,FoodItem,GraphicsQuality,WeatherType,} from "./world";export interface ServerInboundMsg{type:"INIT" | "SYNC";id?:string;worldSeed?:number;players?:Record<string,PlayerData>;foods?:Record<string,FoodItem>;bloodTrails?:BloodTrail[];events?:CombatEvent[];chats?:ChatMessage[];worldTime?:number;weather?:WeatherType;}
export interface LocalTelemetryMsg{type:"LOCAL_TELEMETRY";serverConnected:boolean;isJoined:boolean;myId:string | null;myName:string;myModel:string;x:number;y:number;z:number;rot:number;stamina:number;fps:number;nightVision:boolean;scentRemaining:number;quality:GraphicsQuality;brightness:number;dinoScale:number;actionHint:string | null;waypoint:[number,number] | null;}
export type IpcInboundMessage=ServerInboundMsg | LocalTelemetryMsg;
```
### `client_v2/web/src/types/world.ts` | 1236B | 2026-12-04 01:24:31
```typescript
export type GraphicsQuality="low" | "medium" | "high";export type WeatherType="clear" | "fog" | "rain" | "storm";export interface WorldConfig{worldSeed:number;chunkSize:number;infiniteWorld:boolean;oasisX:number;oasisZ:number;oasisRadius:number;highlandLakeX:number;highlandLakeZ:number;highlandLakeRadius:number;islandLimit:number;waterLevel:number;terrainSize:number;terrainSegments:number;rockCount:number;initialPlantCount:number;}
export interface FoodItem{id:string;type:"meat" | "plant";x:number;z:number;amount:number;maxAmount:number;}
export interface BloodTrail{id:string;x:number;z:number;}
export interface CombatEvent{id:string;attackerId:string;targetId:string;damage:number;targetHp:number;isKill:boolean;attackType:string;x:number;y:number;z:number;}
export interface ChatMessage{id:string;sender:string;text:string;ts:number;isSystem?:boolean;}
export interface MapWaypoint{x:number;z:number;}
export interface DeathInfo{killedBy:string;diedAt:number;}
```
### `server_v2/go.mod` | 76B | 2026-11-26 23:24:28
```mod
module dino-server-v2
go 1.22
require github.com/gorilla/websocket v1.5.3
```
### `server_v2/cmd/server/main.go` | 3296B | 2026-12-04 00:19:49
```go
package main
import ("context"
"errors"
"fmt"
"log"
"net"
"net/http"
"os"
"os/signal"
"path/filepath"
"strings"
"syscall"
"time"
"dino-server-v2/internal/ai"
"dino-server-v2/internal/config"
"dino-server-v2/internal/engine"
"dino-server-v2/internal/store"
"dino-server-v2/internal/transport"
"dino-server-v2/internal/world")
func getLocalLANIPs() []string{var ips []string
addrs,err:=net.InterfaceAddrs()
if err!=nil{return ips}
for _,addr:=range addrs{if ipNet,ok:=addr.(*net.IPNet);ok&&!ipNet.IP.IsLoopback(){if ip4:=ipNet.IP.To4();ip4!=nil{ips=append(ips,ip4.String())}}}
return ips}
func formatPortSuffix(addr string) string{if _,port,err:=net.SplitHostPort(addr);err==nil&&port!=""{return ":" + port}
if strings.HasPrefix(addr,":"){return addr}
return ":" + addr}
func displayMountedDir(dir string) string{if dir==""{return "(not found)"}
if abs,err:=filepath.Abs(dir);err==nil{return abs}
return dir}
func main(){ctx,stop:=signal.NotifyContext(context.Background(),os.Interrupt,syscall.SIGTERM)
defer stop()
cfg:=config.LoadServerConfig()
reg:=config.LoadRegistry(cfg.SharedDir)
wld:=world.NewWorld(reg.World)
memStore:=store.NewMemoryStore(wld.CreateInitialPlants(),cfg.DefaultDay)
botCtrl:=ai.NewController(reg,wld)
gameEngine:=engine.NewGameEngine(cfg,reg,wld,memStore,botCtrl)
router:=transport.NewWSRouter(gameEngine)
hub:=transport.NewHub(router)
go hub.Run(ctx)
gameEngine.Start(ctx,hub)
mux:=http.NewServeMux()
mux.HandleFunc("/ws",func(w http.ResponseWriter,r *http.Request){transport.ServeWs(hub,w,r)})
mux.HandleFunc("/api/status",func(w http.ResponseWriter,r *http.Request){entitiesCount,foodsCount,worldTime,weather:=gameEngine.StatusSummary()
w.Header().Set("Content-Type","application/json")
w.Header().Set("Access-Control-Allow-Origin","*")
fmt.Fprintf(w,`{"status":"ok","name":"Dino Isle Server v2","onlineClients":%d,"entitiesCount":%d,"foodsCount":%d,"worldTime":%.2f,"weather":"%s"}`,hub.ClientCount(),entitiesCount,foodsCount,worldTime,weather,)})
transport.RegisterStaticRoutes(mux,cfg.PublicDir,cfg.WebDistDir)
srv:=&http.Server{Addr: cfg.Port,Handler: mux,ReadHeaderTimeout: 5 * time.Second,}
portSuffix:=formatPortSuffix(cfg.Port)
go func(){log.Printf("📦 [Static] PublicDir=%q | WebDistDir=%q\n",displayMountedDir(cfg.PublicDir),displayMountedDir(cfg.WebDistDir))
log.Printf("🦖 [DINO ISLE SERVER v2] Local: http://localhost%s\n",portSuffix)
for _,ip:=range getLocalLANIPs(){log.Printf("🌐 [LAN MULTIPLAYER] Máy khác cùng Wi-Fi mở link: http://%s%s\n",ip,portSuffix)}
if err:=srv.ListenAndServe();err!=nil&&!errors.Is(err,http.ErrServerClosed){log.Fatalf("Fatal server error: %v",err)}}()
<-ctx.Done()
log.Println("[Main] Đang tắt server an toàn...")
shutdownCtx,cancel:=context.WithTimeout(context.Background(),5*time.Second)
defer cancel()
_=srv.Shutdown(shutdownCtx)}
```
### `server_v2/internal/ai/bot_spawner.go` | 1445B | 2026-12-04 15:09:10
```go
package ai
type botSpawnDef struct{id string
name string
model string
x float64
z float64
rot float64
growth float64}
var initialBotRoster=[]botSpawnDef{// 6 Bot Ăn Thịt
{"bot-baby-rex","Baby Rex [Nhỏ]","tyranno",26,22,0.4,0.38},{"bot-juvie-hunter","Juvie Stalker","t-rex",-36,30,1.2,0.58},{"bot-adult-vicious","Vicious Hunter","dino_hunter_deadly_shores_vicious",95,-25,-0.7,0.92},{"bot-apex-rex","Gorgon-Rex [Khổng Lồ]","trex",-75,-65,1.5,1.32},{"bot-roam-tyranno","Swift Tyranno","tyranno",145,95,2.2,0.78},{"bot-valley-rex","Valley Tyrant","trex",-155,-105,-1.1,1.15},// 6 Bot Ăn Cỏ
{"bot-baby-tricera","Baby Tricera [Nhỏ]","tricera",-24,-22,0.8,0.40},{"bot-juvie-stego","Young Stego","stego",42,48,-0.5,0.65},{"bot-adult-stego","Stego-Guardian","stego",-95,95,1.9,1.02},{"bot-adult-tricera","Tricera-Bull","tricera",125,-125,2.4,1.08},{"bot-baby-mammoth","Calf Mammoth [Nhỏ]","mammoth",-55,65,0.2,0.48},{"bot-titan-mammoth","Titan Mammoth [Khổng Lồ]","mammoth",-135,165,-2.0,1.30},}
func (c *Controller) SpawnInitial(spawnFn func(id,name,model string,x,z,rot,growth float64)){if c.world!=nil&&c.world.Cfg.InfiniteWorld{return}
for _,b:=range initialBotRoster{spawnFn(b.id,b.name,b.model,b.x,b.z,b.rot,b.growth)}}
```
### `server_v2/internal/ai/dynamic_spawner.go` | 7201B | 2026-12-04 21:01:36
```go
package ai
import ("fmt"
"math"
"math/rand"
"sort"
"strings"
"time"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/world")
const (dynamicSpawnerInterval=2.5
dynPlayerLocalRadius=155.0
dynPlayerLocalRadiusSq=dynPlayerLocalRadius * dynPlayerLocalRadius
dynMaxBotsNearPlayer=9
dynMaxServerBots=60
dynSpawnMinR=65.0
dynSpawnMaxR=140.0
dynMinHumanClearance=52.0
dynMinHumanClearanceSq=dynMinHumanClearance * dynMinHumanClearance
dynMaxGroundHeight=26.0
dynDespawnRadius=210.0
dynDespawnRadiusSq=dynDespawnRadius * dynDespawnRadius
dynIdleBotCap=12
dynCombatProtectSeconds=30.0
dynMaxSpawnAttempts=6
dynMaxSpawnPerPass=2)
var biomeSpeciesPools=map[world.BiomeId][]string{world.BiomePlains:{"tricera","stego","tyranno","t-rex"},world.BiomePineForest:{"stego","trex","tyranno","dino_hunter_deadly_shores_vicious"},world.BiomeSwamp:{"dino_hunter_deadly_shores_vicious","tyranno","stego"},world.BiomeDesert:{"t-rex","dino_hunter_deadly_shores_vicious","tricera"},world.BiomeHighlands:{"mammoth","trex","tricera"},}
var shortSpeciesNames=map[string]string{"trex": "Rex","t-rex": "Rex","tyranno": "Tyranno","dino_hunter_deadly_shores_vicious": "Stalker","tricera": "Tricera","stego": "Stego","mammoth": "Mammoth",}
func (c *Controller) stepDynamicSpawner(entities map[string]*domain.Entity,humans []*domain.Entity,now time.Time,){if c.world==nil||!c.world.Cfg.InfiniteWorld{return}
// Phòng trống người chơi: tạm dừng spawn mới và dọn Bot vượt quá 12 con.
if len(humans)==0{c.trimExcessIdleBots(entities,dynIdleBotCap,now)
return}
livingHumans:=make([]*domain.Entity,0,len(humans))
for _,h:=range humans{if !h.IsDead{livingHumans=append(livingHumans,h)}}
// Hủy Bot cách TẤT CẢ người chơi sống > 210m (giữ Bot đang giao chiến / bị khiêu khích < 30s).
totalBots:=0
for id,bot:=range entities{if !bot.IsAI{continue}
if isBotProtectedInCombat(bot,now)||isWithinRadiusOfAny(bot.X,bot.Z,humans,dynDespawnRadiusSq){totalBots++
continue}
delete(entities,id)}
if len(livingHumans)==0||totalBots>=dynMaxServerBots{return}
for _,player:=range livingHumans{if totalBots>=dynMaxServerBots{break}
localCount:=countLivingBotsWithinRadius(entities,player.X,player.Z,dynPlayerLocalRadiusSq)
spawned:=0
for localCount < dynMaxBotsNearPlayer&&spawned < dynMaxSpawnPerPass&&totalBots < dynMaxServerBots{bot:=c.trySpawnBotNearPlayer(player,livingHumans)
if bot==nil{break}
entities[bot.ID]=bot
localCount++
totalBots++
spawned++}}}
func (c *Controller) trimExcessIdleBots(entities map[string]*domain.Entity,maxKeep int,now time.Time){var bots []*domain.Entity
for _,e:=range entities{if e.IsAI{bots=append(bots,e)}}
if len(bots)<=maxKeep{return}
// Ưu tiên giữ Bot đang giao chiến hoặc ở gần gốc (0, 0).
sort.Slice(bots,func(i,j int) bool{pi:=isBotProtectedInCombat(bots[i],now)
pj:=isBotProtectedInCombat(bots[j],now)
if pi!=pj{return pi}
di:=bots[i].X*bots[i].X + bots[i].Z*bots[i].Z
dj:=bots[j].X*bots[j].X + bots[j].Z*bots[j].Z
return di < dj})
for i:=maxKeep;i < len(bots);i++{delete(entities,bots[i].ID)}}
func isBotProtectedInCombat(bot *domain.Entity,now time.Time) bool{if bot.AI.ProvokedTimer > 0{return true}
return !bot.Timers.LastCombat.IsZero()&&now.Sub(bot.Timers.LastCombat).Seconds() < dynCombatProtectSeconds}
func isWithinRadiusOfAny(x,z float64,list []*domain.Entity,radiusSq float64) bool{for _,target:=range list{dx:=x - target.X
dz:=z - target.Z
if dx*dx+dz*dz<=radiusSq{return true}}
return false}
func countLivingBotsWithinRadius(entities map[string]*domain.Entity,x,z,radiusSq float64) int{count:=0
for _,e:=range entities{if !e.IsAI||e.IsDead{continue}
dx:=e.X - x
dz:=e.Z - z
if dx*dx+dz*dz<=radiusSq{count++}}
return count}
func (c *Controller) trySpawnBotNearPlayer(player *domain.Entity,humans []*domain.Entity) *domain.Entity{for attempt:=0;attempt < dynMaxSpawnAttempts;attempt++{angle:=rand.Float64() * 2 * math.Pi
dist:=dynSpawnMinR + rand.Float64()* (dynSpawnMaxR-dynSpawnMinR)
cx:=player.X + math.Cos(angle)*dist
cz:=player.Z + math.Sin(angle)*dist
if c.world.IsUnderWater(cx,cz)||c.world.GetTerrainHeight(cx,cz) > dynMaxGroundHeight{continue}
if isWithinRadiusOfAny(cx,cz,humans,dynMinHumanClearanceSq){continue}
biome:=c.world.SampleBiome(cx,cz)
spec:=c.pickSpeciesForBiome(biome.ID)
growth:=math.Round((0.42+rand.Float64()* (1.28-0.42))*1000) / 1000
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,growth)
rx,rz,ry:=c.world.ResolveObstacleCollision3D(cx,cz,radius,stepH)
if c.world.IsUnderWater(rx,rz)||ry > dynMaxGroundHeight{continue}
if isWithinRadiusOfAny(rx,rz,humans,dynMinHumanClearanceSq){continue}
c.spawnSeq++
scaledHP:=domain.ScaleMaxHP(spec.BaseMaxHP,growth)
bot:=&domain.Entity{ID: fmt.Sprintf("bot-dyn-%d",c.spawnSeq),Name: formatDynamicBotName(spec,growth),Model: spec.ID,Diet: spec.Diet,IsAI: true,X: rx,Y: ry,Z: rz,Rotation: rand.Float64() * 2 * math.Pi,AnimState: "idle",HP: scaledHP,MaxHP: scaledHP,BaseMaxHP: spec.BaseMaxHP,Hunger: 90.0,Thirst: 90.0,Growth: growth,AI: domain.AIControl{State: StateWander,},}
c.pickRandomWaypoint(bot)
return bot}
return nil}
func (c *Controller) pickSpeciesForBiome(biomeID world.BiomeId) domain.SpeciesSpec{pool,ok:=biomeSpeciesPools[biomeID]
if !ok{pool=biomeSpeciesPools[world.BiomePlains]}
valid:=make([]domain.SpeciesSpec,0,len(pool))
for _,id:=range pool{if spec,exists:=c.reg.Species[strings.ToLower(id)];exists{valid=append(valid,spec)}}
if len(valid) > 0{return valid[rand.Intn(len(valid))]}
return c.reg.DefaultSpec}
func formatDynamicBotName(spec domain.SpeciesSpec,growth float64) string{shortName,ok:=shortSpeciesNames[strings.ToLower(spec.ID)]
if !ok{shortName=spec.Name}
stage:="Wild"
switch{case growth < 0.56:stage="Young"
case growth < 0.88:stage="Wild"
case growth < 1.12:stage="Fierce"
default:stage="Alpha"}
return stage + " " + shortName}
```
### `server_v2/internal/ai/dynamic_spawner_test.go` | 5136B | 2026-12-04 15:09:10
```go
package ai
import ("math"
"testing"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/world")
func testAIRegistry() *config.Registry{return config.LoadRegistry("")}
func TestDynamicMobSpawnerAndSteerInfiniteWorld(t *testing.T){reg:=testAIRegistry()
reg.World.InfiniteWorld=true
wld:=world.NewWorld(reg.World)
ctrl:=NewController(reg,wld)
spawnInitialCalled:=0
ctrl.SpawnInitial(func(id,name,model string,x,z,rot,growth float64){spawnInitialCalled++})
if spawnInitialCalled!=0{t.Fatalf("expected SpawnInitial to skip fixed bots in InfiniteWorld, got %d",spawnInitialCalled)}
px,pz:=0.0,0.0
for probe:=800.0;probe<=4000.0;probe+=64.0{if !wld.IsUnderWater(probe,-probe)&&wld.GetTerrainHeight(probe,-probe) < 12.0{px,pz=probe,-probe
break}}
entities:=map[string]*domain.Entity{"human-1":{ID: "human-1",Name: "Explorer",Model: "trex",Diet: domain.DietCarnivore,IsAI: false,X: px,Z: pz},"bot-far":{ID: "bot-far",Name: "Old Bot",Model: "trex",Diet: domain.DietCarnivore,IsAI: true,X: px + 500,Z: pz + 500},"bot-provoked":{ID: "bot-provoked",Name: "Fighting Bot",Model: "stego",Diet: domain.DietHerbivore,IsAI: true,X: px + 500,Z: pz + 510,AI: domain.AIControl{ProvokedTimer: 10.0},},"bot-recent-combat":{ID: "bot-recent-combat",Name: "Recent Combat Bot",Model: "trex",Diet: domain.DietCarnivore,IsAI: true,X: px + 520,Z: pz + 500,Timers: domain.Timers{LastCombat: time.Now().Add(-15 * time.Second)},},"bot-old-combat":{ID: "bot-old-combat",Name: "Expired Combat Bot",Model: "trex",Diet: domain.DietCarnivore,IsAI: true,X: px + 540,Z: pz + 500,Timers: domain.Timers{LastCombat: time.Now().Add(-35 * time.Second)},},}
// Nhịp 1 (2.5s): bot xa ngoài combat & bot hết bảo vệ 30s bị hủy; bot provoked/trong 30s combat được giữ lại.
ctrl.Step(entities,map[string]*domain.WorldFood{},2.5,nil)
if _,exists:=entities["bot-far"];exists{t.Fatal("expected distant non-combat bot (>210m) to despawn")}
if _,exists:=entities["bot-old-combat"];exists{t.Fatal("expected distant bot with combat >30s ago to despawn")}
if _,exists:=entities["bot-provoked"];!exists{t.Fatal("expected provoked bot to be protected from despawn")}
if _,exists:=entities["bot-recent-combat"];!exists{t.Fatal("expected bot within 30s combat to be protected from despawn")}
// Kiểm tra trực tiếp trySpawnBotNearPlayer giữ vành đai 65..140m (cách mọi player >= 52m)
sampleBot:=ctrl.trySpawnBotNearPlayer(entities["human-1"],[]*domain.Entity{entities["human-1"]})
if sampleBot!=nil{sd:=math.Hypot(sampleBot.X-px,sampleBot.Z-pz)
if sd < dynMinHumanClearance||sd > dynSpawnMaxR+12.0{t.Fatalf("unexpected direct spawn distance %.2fm",sd)}}
// Chạy thêm để đủ số lượng Bot quanh người chơi
for step:=0;step < 5;step++{ctrl.Step(entities,map[string]*domain.WorldFood{},2.5,nil)}
nearCount:=0
for _,e:=range entities{if !e.IsAI||e.ID=="bot-provoked"||e.ID=="bot-recent-combat"{continue}
d:=math.Hypot(e.X-px,e.Z-pz)
if d > 210.0{t.Fatalf("unexpected bot outside 210m %.2fm around player: %+v",d,e)}
if e.Growth < 0.42||e.Growth > 1.28{t.Fatalf("unexpected bot growth %.3f",e.Growth)}
nearCount++}
if nearCount==0||nearCount > dynMaxBotsNearPlayer{t.Fatalf("expected 1..%d spawned bots near player, got %d",dynMaxBotsNearPlayer,nearCount)}
// Khi phòng trống (len(humans) == 0), dọn xuống <= 12 bots và dừng spawn mới
delete(entities,"human-1")
for i:=0;i < 15;i++{id:="extra-bot-" + string(rune('a'+i))
entities[id]=&domain.Entity{ID: id,IsAI: true,X: float64(i * 20),Z: 0,HP: 100,MaxHP: 100}}
ctrl.stepDynamicSpawner(entities,nil,time.Now())
aiTotal:=0
for _,e:=range entities{if e.IsAI{aiTotal++}}
if aiTotal > dynIdleBotCap{t.Fatalf("expected <= %d idle bots when room is empty, got %d",dynIdleBotCap,aiTotal)}
// Kiểm tra pickRandomWaypoint không ép bot ở xa về (0,0)
farBot:=&domain.Entity{ID: "far-wander",IsAI: true,X: 4000,Z: -4000}
ctrl.pickRandomWaypoint(farBot)
if math.Hypot(farBot.AI.TargetX-farBot.X,farBot.AI.TargetZ-farBot.Z) > 150.0{t.Fatalf("expected local infinite waypoint near (4000,-4000), got (%.1f, %.1f)",farBot.AI.TargetX,farBot.AI.TargetZ)}
// Kiểm tra StateFlee không bị steerAndMove ghi đè StateTimer
fleeBot:=&domain.Entity{ID: "flee-bot",IsAI: true,Model: "tricera",X: 0,Z: 0,Rotation: 0,AI: domain.AIControl{State: StateFlee,StateTimer: 3.0},}
ctrl.steerAndMove(fleeBot,0,50000,10.0,4.0,0.1)
if fleeBot.AI.StateTimer!=3.0{t.Fatalf("expected StateFlee StateTimer untouched by steerAndMove, got %.2f",fleeBot.AI.StateTimer)}}
```
### `server_v2/internal/ai/fsm.go` | 8578B | 2026-12-04 15:09:10
```go
package ai
import ("fmt"
"math"
"math/rand"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/engine"
"dino-server-v2/internal/world")
const (StateIdle="IDLE"
StateWander="WANDER"
StateGraze="GRAZE"
StateChase="CHASE"
StateAttack="ATTACK"
StateFlee="FLEE")
type Controller struct{reg *config.Registry
world *world.World
spawnerAccum float64
spawnSeq uint64}
func NewController(reg *config.Registry,wld *world.World) *Controller{return &Controller{reg: reg,world: wld,}}
func (c *Controller) Step(entities map[string]*domain.Entity,foods map[string]*domain.WorldFood,dt float64,onDeath engine.DeathCallback,) []domain.CombatEvent{var events []domain.CombatEvent
now:=time.Now()
humans:=make([]*domain.Entity,0,8)
for _,e:=range entities{if !e.IsAI{humans=append(humans,e)}}
if c.world!=nil&&c.world.Cfg.InfiniteWorld{c.spawnerAccum+=dt
if c.spawnerAccum>=dynamicSpawnerInterval{c.spawnerAccum=0
c.stepDynamicSpawner(entities,humans,now)}}
for _,bot:=range entities{if !bot.IsAI{continue}
if bot.AI.State==""{bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
if bot.MaxHP<=0{bot.MaxHP=120
bot.HP=120}
spec:=c.reg.GetSpecies(bot.Model)
bot.AI.StateTimer-=dt
if bot.AI.ProvokedTimer > 0{bot.AI.ProvokedTimer-=dt
if bot.AI.ProvokedTimer<=0{bot.AI.ProvokedByID=""}}
nearestPlayer,nearestDist:=findNearestHuman(bot,humans)
c.evaluateTransitions(bot,spec,entities,nearestPlayer,nearestDist)
if evt:=c.executeState(bot,spec,entities,foods,nearestPlayer,dt,now,onDeath);evt!=nil{events=append(events,*evt)}
// Bot tự hồi +5 HP/s sau 30s ngoài giao chiến khi không truy đuổi
if (bot.AI.State==StateIdle||bot.AI.State==StateWander||bot.AI.State==StateGraze)&&bot.HP < bot.MaxHP&&(bot.Timers.LastCombat.IsZero()||now.Sub(bot.Timers.LastCombat).Seconds()>=engine.OutOfCombatSeconds){bot.Timers.RegenTickAccum+=dt
if bot.Timers.RegenTickAccum>=1.0{bot.Timers.RegenTickAccum-=1.0
bot.HP=int(math.Min(float64(bot.MaxHP),float64(bot.HP+engine.OutOfCombatHealPS)))}} else{bot.Timers.RegenTickAccum=0}}
return events}
func (c *Controller) evaluateTransitions(bot *domain.Entity,spec domain.SpeciesSpec,entities map[string]*domain.Entity,nearestPlayer *domain.Entity,nearestDist float64,){hpRatio:=float64(bot.HP) / float64(bot.MaxHP)
isBaby:=bot.Growth < 0.50
if (hpRatio < 0.25||(isBaby&&nearestPlayer!=nil&&nearestPlayer.Growth > bot.Growth+0.2))&&nearestPlayer!=nil&&nearestDist < 28.0{if bot.AI.State!=StateFlee{bot.AI.State=StateFlee
bot.AI.StateTimer=5.0}
return}
if bot.Diet==domain.DietHerbivore{if bot.AI.ProvokedByID!=""{if aggressor,ok:=entities[bot.AI.ProvokedByID];ok&&!aggressor.IsDead{d:=math.Hypot(aggressor.X-bot.X,aggressor.Z-bot.Z)
if d<=7.2{bot.AI.State=StateAttack
bot.AI.TargetPlayerID=aggressor.ID} else if d<=28.0{bot.AI.State=StateChase
bot.AI.TargetPlayerID=aggressor.ID} else{bot.AI.ProvokedByID=""
bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}} else{bot.AI.ProvokedByID=""
bot.AI.TargetPlayerID=""
bot.AI.State=StateWander}} else if bot.AI.State==StateChase||bot.AI.State==StateAttack{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
return}
if bot.AI.State==StateFlee{return}
aggroRange:=spec.Bot.AggroRange
if nearestPlayer!=nil&&nearestPlayer.IsCrouching{aggroRange*=0.5}
biteRange:=6.0 + bot.Growth*1.2
if nearestPlayer!=nil&&nearestDist<=biteRange{bot.AI.State=StateAttack
bot.AI.TargetPlayerID=nearestPlayer.ID} else if nearestPlayer!=nil&&nearestDist<=aggroRange{bot.AI.State=StateChase
bot.AI.TargetPlayerID=nearestPlayer.ID} else if bot.AI.State==StateChase||bot.AI.State==StateAttack{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}}
func (c *Controller) executeState(bot *domain.Entity,spec domain.SpeciesSpec,entities map[string]*domain.Entity,foods map[string]*domain.WorldFood,nearestPlayer *domain.Entity,dt float64,now time.Time,onDeath engine.DeathCallback,) *domain.CombatEvent{switch bot.AI.State{case StateIdle:bot.AnimState="idle"
bot.Rotation+=math.Sin(float64(now.UnixMilli())*0.001) * 0.2 * dt
if bot.AI.StateTimer<=0{desiredFood:="plant"
if bot.Diet==domain.DietCarnivore{desiredFood="meat"}
if rand.Float64() < 0.45{if foodNode:=findNearestFood(bot,foods,desiredFood);foodNode!=nil{bot.AI.TargetX=foodNode.X + (rand.Float64()-0.5)*3.5
bot.AI.TargetZ=foodNode.Z + (rand.Float64()-0.5)*3.5
bot.AI.StateTimer=14.0
bot.AI.State=StateGraze
return nil}}
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
case StateGraze:dx,dz:=bot.AI.TargetX-bot.X,bot.AI.TargetZ-bot.Z
if dx*dx+dz*dz < 12.25||bot.AI.StateTimer<=0{bot.AI.State=StateIdle
bot.AI.StateTimer=3.0 + rand.Float64()*3.0
bot.AnimState="idle"
if bot.HP < bot.MaxHP{bot.HP=int(math.Min(float64(bot.MaxHP),float64(bot.HP+15)))}} else{c.steerAndMove(bot,bot.AI.TargetX,bot.AI.TargetZ,4.6,2.0,dt)
bot.AnimState="walk"}
case StateWander:dx,dz:=bot.AI.TargetX-bot.X,bot.AI.TargetZ-bot.Z
if dx*dx+dz*dz < 20.25||bot.AI.StateTimer<=0{bot.AI.State=StateIdle
bot.AI.StateTimer=2.0 + rand.Float64()*3.0
bot.AnimState="idle"} else{c.steerAndMove(bot,bot.AI.TargetX,bot.AI.TargetZ,spec.Bot.WalkSpeed,2.1,dt)
bot.AnimState="walk"}
case StateChase:target,ok:=entities[bot.AI.TargetPlayerID]
if !ok||target.IsDead{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)
return nil}
c.steerAndMove(bot,target.X,target.Z,spec.Bot.SprintSpeed,3.5,dt)
bot.AnimState="run"
case StateAttack:target,ok:=entities[bot.AI.TargetPlayerID]
if !ok||target.IsDead{bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)
return nil}
desiredYaw:=math.Atan2(target.X-bot.X,target.Z-bot.Z)
bot.Rotation=lerpAngle(bot.Rotation,desiredYaw,math.Min(1.0,dt*5.0))
const cooldown=1650 * time.Millisecond
if now.Sub(bot.Timers.LastAttack)>=cooldown{bot.Timers.LastAttack=now
bot.AnimState="bite"
dmgFloat:=spec.Bot.BaseDamage * (0.55 + 0.55*bot.Growth)
if target.IsResting{dmgFloat*=1.4}
dmg:=int(math.Round(dmgFloat))
hitX,hitY,hitZ:=target.X,target.Y,target.Z
target.Timers.LastCombat=now
target.CombatTimerLeft=engine.OutOfCombatSeconds
bot.Timers.LastCombat=now
target.HP-=dmg
if bot.Diet==domain.DietCarnivore{target.BleedTimer=math.Max(target.BleedTimer,5.0)}
isKill:=false
if target.HP<=0{isKill=true
if onDeath!=nil{onDeath(target,bot,bot.Name,now)}
bot.AI.TargetPlayerID=""
bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}
return &domain.CombatEvent{ID: fmt.Sprintf("evt-%d-%s",now.UnixNano(),bot.ID),AttackerID: bot.ID,TargetID: target.ID,Damage: dmg,TargetHP: target.HP,IsKill: isKill,AttackType: "bite",X: hitX,Y: hitY + 2.8,Z: hitZ,}} else if now.Sub(bot.Timers.LastAttack) > 550*time.Millisecond{bot.AnimState="idle"}
case StateFlee:if nearestPlayer!=nil{awayX:=bot.X + (bot.X - nearestPlayer.X)
awayZ:=bot.Z + (bot.Z - nearestPlayer.Z)
c.steerAndMove(bot,awayX,awayZ,11.2,4.0,dt)
bot.AnimState="run"}
if bot.AI.StateTimer<=0{bot.AI.State=StateWander
c.pickRandomWaypoint(bot)}}
return nil}
```
### `server_v2/internal/ai/perception.go` | 1009B | 2026-12-04 15:09:10
```go
package ai
import ("math"
"dino-server-v2/internal/domain")
func findNearestHuman(bot *domain.Entity,humans []*domain.Entity) (*domain.Entity,float64){var closest *domain.Entity
minDistSq:=math.MaxFloat64
for _,p:=range humans{if p.IsDead{continue}
dx:=p.X - bot.X
dz:=p.Z - bot.Z
dSq:=dx*dx + dz*dz
if dSq < minDistSq{minDistSq=dSq
closest=p}}
if closest==nil{return nil,math.MaxFloat64}
return closest,math.Sqrt(minDistSq)}
const maxFoodSenseDistSq=180.0 * 180.0
func findNearestFood(bot *domain.Entity,foods map[string]*domain.WorldFood,foodType string,) *domain.WorldFood{var closest *domain.WorldFood
minDistSq:=maxFoodSenseDistSq
for _,f:=range foods{if f.Type!=foodType||f.Amount<=0{continue}
dx:=f.X - bot.X
dz:=f.Z - bot.Z
dSq:=dx*dx + dz*dz
if dSq < minDistSq{minDistSq=dSq
closest=f}}
return closest}
```
### `server_v2/internal/ai/steering.go` | 3452B | 2026-12-04 15:09:10
```go
package ai
import ("math"
"math/rand"
"dino-server-v2/internal/domain")
func (c *Controller) pickRandomWaypoint(bot *domain.Entity){if c.world==nil{return}
isInfinite:=c.world.Cfg.InfiniteWorld
for i:=0;i < 10;i++{angle:=rand.Float64() * 2 * math.Pi
step:=30.0 + rand.Float64()*85.0
wx:=bot.X + math.Cos(angle)*step
wz:=bot.Z + math.Sin(angle)*step
if isInfinite{if !c.world.IsUnderWater(wx,wz)&&c.world.GetEntityGroundHeight(wx,wz)<=26.0{bot.AI.TargetX=wx
bot.AI.TargetZ=wz
bot.AI.StateTimer=10.0 + rand.Float64()*10.0
return}
continue}
if math.Abs(wx) < 350.0&&math.Abs(wz) < 350.0&&!c.world.IsNearWater(wx,wz)&&c.world.GetEntityGroundHeight(wx,wz) < 22.0{bot.AI.TargetX=wx
bot.AI.TargetZ=wz
bot.AI.StateTimer=10.0 + rand.Float64()*10.0
return}}
if isInfinite{bot.AI.TargetX=bot.X + (rand.Float64()-0.5)*70.0
bot.AI.TargetZ=bot.Z + (rand.Float64()-0.5)*70.0
bot.AI.StateTimer=8.0 + rand.Float64()*4.0
return}
bot.AI.TargetX=(rand.Float64() - 0.5) * 140.0
bot.AI.TargetZ=(rand.Float64() - 0.5) * 140.0
bot.AI.StateTimer=12.0}
func (c *Controller) isSteerHazard(bot *domain.Entity,nx,nz float64) bool{if c.world.GetEntityGroundHeight(nx,nz) > 26.0{return true}
if c.world.Cfg.InfiniteWorld&&bot.AI.State!=StateChase&&!c.world.IsUnderWater(bot.X,bot.Z)&&c.world.IsUnderWater(nx,nz){return true}
return false}
func (c *Controller) steerAndMove(bot *domain.Entity,targetX,targetZ,speed,turnRate,dt float64){if c.world==nil{return}
if bot.BoneBreakTimer > 0{speed*=0.45
turnRate*=0.70}
dx:=targetX - bot.X
dz:=targetZ - bot.Z
desiredYaw:=math.Atan2(dx,dz)
yaw:=lerpAngle(bot.Rotation,desiredYaw,math.Min(1.0,dt*turnRate))
nextX:=bot.X + math.Sin(yaw)*speed*dt
nextZ:=bot.Z + math.Cos(yaw)*speed*dt
if c.isSteerHazard(bot,nextX,nextZ){if bot.AI.State==StateFlee||bot.AI.State==StateChase{// Lệch hướng dọc bờ biển/vách núi để tránh đóng băng hoặc reset Flee StateTimer
solved:=false
for _,offset:=range []float64{math.Pi / 3,-math.Pi / 3,math.Pi / 2,-math.Pi / 2,2 * math.Pi / 3,-2 * math.Pi / 3}{altYaw:=lerpAngle(bot.Rotation,desiredYaw+offset,math.Min(1.0,dt*turnRate*1.4))
ax:=bot.X + math.Sin(altYaw)*speed*dt
az:=bot.Z + math.Cos(altYaw)*speed*dt
if !c.isSteerHazard(bot,ax,az){yaw=altYaw
nextX=ax
nextZ=az
solved=true
break}}
if !solved{bot.Rotation=lerpAngle(bot.Rotation,desiredYaw+math.Pi/2,math.Min(1.0,dt*turnRate))
return}} else{c.pickRandomWaypoint(bot)
return}}
bot.Rotation=yaw
spec:=c.reg.GetSpecies(bot.Model)
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,bot.Growth)
bot.X,bot.Z,bot.Y=c.world.ResolveObstacleCollision3D(nextX,nextZ,radius,stepH)
if !c.world.Cfg.InfiniteWorld&&(math.Abs(bot.X)>=380.0||math.Abs(bot.Z)>=380.0){c.pickRandomWaypoint(bot)}}
func lerpAngle(a,b,t float64) float64{diff:=math.Mod(b-a,2*math.Pi)
if diff > math.Pi{diff-=2 * math.Pi}
if diff < -math.Pi{diff+=2 * math.Pi}
return a + diff*t}
```
### `server_v2/internal/config/config.go` | 1511B | 2026-12-04 00:18:41
```go
package config
import ("os"
"path/filepath"
"strings"
"time")
type ServerConfig struct{Port string
TickRate time.Duration
SharedDir string
WebDistDir string
PublicDir string
DefaultDay float64}
func resolveDir(envKey string,candidates ...string) string{if v:=strings.TrimSpace(os.Getenv(envKey));v!=""{return v}
for _,c:=range candidates{if st,err:=os.Stat(c);err==nil&&st.IsDir(){return c}}
return ""}
func LoadServerConfig() ServerConfig{port:=strings.TrimSpace(os.Getenv("DINO_PORT"))
if port==""{port=":8080"} else if !strings.Contains(port,":"){port=":" + port}
sharedDir:=resolveDir("DINO_SHARED_DIR",filepath.Join("..","client_v2","shared"),filepath.Join("client_v2","shared"),filepath.Join("..","..","client_v2","shared"),)
webDistDir:=resolveDir("DINO_WEB_DIST_DIR",filepath.Join("..","client_v2","web","dist"),filepath.Join("client_v2","web","dist"),filepath.Join("..","..","client_v2","web","dist"),)
publicDir:=resolveDir("DINO_PUBLIC_DIR",filepath.Join("..","public"),"public",filepath.Join("..","client","public"),filepath.Join("..","..","public"),)
return ServerConfig{Port: port,TickRate: 50 * time.Millisecond, // 20 Hz
SharedDir: sharedDir,WebDistDir: webDistDir,PublicDir: publicDir,DefaultDay: 0.36, // ~08:38 sáng
}}
```
### `server_v2/internal/config/config_test.go` | 2446B | 2026-12-04 01:27:27
```go
package config
import ("os"
"path/filepath"
"testing")
func TestLoadServerConfigEnvOverrides(t *testing.T){t.Setenv("DINO_PORT","9090")
t.Setenv("DINO_SHARED_DIR","/custom/shared")
t.Setenv("DINO_WEB_DIST_DIR","/custom/dist")
t.Setenv("DINO_PUBLIC_DIR","/custom/public")
cfg:=LoadServerConfig()
if cfg.Port!=":9090"{t.Fatalf("expected :9090, got %q",cfg.Port)}
if cfg.SharedDir!="/custom/shared"{t.Fatalf("expected /custom/shared, got %q",cfg.SharedDir)}
if cfg.WebDistDir!="/custom/dist"{t.Fatalf("expected /custom/dist, got %q",cfg.WebDistDir)}
if cfg.PublicDir!="/custom/public"{t.Fatalf("expected /custom/public, got %q",cfg.PublicDir)}}
func TestLoadServerConfigAutoDetectsCandidates(t *testing.T){tmp:=t.TempDir()
origWD,err:=os.Getwd()
if err!=nil{t.Fatal(err)}
t.Cleanup(func(){_=os.Chdir(origWD)})
sub:=filepath.Join(tmp,"server_v2")
distDir:=filepath.Join(tmp,"client_v2","web","dist")
pubDir:=filepath.Join(tmp,"client","public")
if err:=os.MkdirAll(sub,0o755);err!=nil{t.Fatal(err)}
if err:=os.MkdirAll(distDir,0o755);err!=nil{t.Fatal(err)}
if err:=os.MkdirAll(pubDir,0o755);err!=nil{t.Fatal(err)}
if err:=os.Chdir(sub);err!=nil{t.Fatal(err)}
t.Setenv("DINO_WEB_DIST_DIR","")
t.Setenv("DINO_PUBLIC_DIR","")
cfg:=LoadServerConfig()
wantDist:=filepath.Join("..","client_v2","web","dist")
if cfg.WebDistDir!=wantDist{t.Fatalf("expected WebDistDir=%q, got %q",wantDist,cfg.WebDistDir)}
wantPub:=filepath.Join("..","client","public")
if cfg.PublicDir!=wantPub{t.Fatalf("expected PublicDir=%q, got %q",wantPub,cfg.PublicDir)}}
func TestLoadRegistryWorldSeedEnvOverrideAndZeroRandom(t *testing.T){t.Setenv("DINO_WORLD_SEED","987654321")
reg1:=LoadRegistry("")
if reg1.World.WorldSeed!=987654321{t.Fatalf("expected WorldSeed=987654321, got %d",reg1.World.WorldSeed)}
if reg1.World.ChunkSize!=64.0||!reg1.World.InfiniteWorld{t.Fatalf("expected ChunkSize=64.0 and InfiniteWorld=true, got %+v",reg1.World)}
t.Setenv("DINO_WORLD_SEED","0")
reg2:=LoadRegistry("")
if reg2.World.WorldSeed==0{t.Fatal("expected random non-zero WorldSeed when DINO_WORLD_SEED=0")}
if reg2.World.WorldSeed > 0x001FFFFFFFFFFFFF{t.Fatalf("expected WorldSeed within 53-bit JS safe range, got %d",reg2.World.WorldSeed)}}
```
### `server_v2/internal/config/registry.go` | 6767B | 2026-12-04 01:01:34
```go
package config
import ("crypto/rand"
"encoding/binary"
"encoding/json"
"log"
"os"
"path/filepath"
"strconv"
"strings"
"time"
"dino-server-v2/internal/domain")
const DefaultWorldSeed uint64=20261130
type Registry struct{Species map[string]domain.SpeciesSpec
DefaultSpec domain.SpeciesSpec
World domain.WorldConfig}
func LoadRegistry(sharedDir string) *Registry{reg:=&Registry{Species: make(map[string]domain.SpeciesSpec),World: defaultWorldConfig(),}
for _,spec:=range defaultSpeciesList(){reg.Species[strings.ToLower(spec.ID)]=spec}
if sharedDir!=""{reg.loadWorldJSON(filepath.Join(sharedDir,"world_config.json"))
reg.loadSpeciesJSON(filepath.Join(sharedDir,"species.json"))}
applyWorldSeedEnv(&reg.World)
if def,ok:=reg.Species["trex"];ok{reg.DefaultSpec=def} else{reg.DefaultSpec=defaultSpeciesList()[0]}
log.Printf("[Config] Loaded %d species (sharedDir=%q, worldSeed=%d, infiniteWorld=%v)",len(reg.Species),sharedDir,reg.World.WorldSeed,reg.World.InfiniteWorld)
return reg}
func (r *Registry) GetSpecies(modelID string) domain.SpeciesSpec{if spec,ok:=r.Species[strings.ToLower(strings.TrimSpace(modelID))];ok{return spec}
return r.DefaultSpec}
func (r *Registry) loadWorldJSON(path string){raw,err:=os.ReadFile(path)
if err!=nil{log.Printf("[Config] Using fallback world_config (%v)",err)
return}
cfg:=defaultWorldConfig()
if err:=json.Unmarshal(raw,&cfg);err!=nil{log.Printf("[Config] Invalid world_config.json (%v), using fallback",err)
return}
if cfg.ChunkSize<=0{cfg.ChunkSize=64.0}
if cfg.IslandLimit > 0||cfg.InfiniteWorld{r.World=cfg}}
func applyWorldSeedEnv(cfg *domain.WorldConfig){if raw:=strings.TrimSpace(os.Getenv("DINO_WORLD_SEED"));raw!=""{parsed,err:=strconv.ParseUint(raw,10,64)
if err!=nil{log.Printf("[Config] Invalid DINO_WORLD_SEED=%q (%v), keeping %d",raw,err,cfg.WorldSeed)} else{cfg.WorldSeed=parsed}}
if cfg.WorldSeed==0{cfg.WorldSeed=generateRandomWorldSeed()}}
func generateRandomWorldSeed() uint64{var buf [8]byte
var seed uint64
if _,err:=rand.Read(buf[:]);err==nil{seed=binary.LittleEndian.Uint64(buf[:])} else{seed=uint64(time.Now().UnixNano())}
// Giữ trong phạm vi 53-bit an toàn cho IEEE-754 number bên JS/TS
seed &=0x001FFFFFFFFFFFFF
if seed==0{return DefaultWorldSeed}
return seed}
func (r *Registry) loadSpeciesJSON(path string){raw,err:=os.ReadFile(path)
if err!=nil{log.Printf("[Config] Using fallback species list (%v)",err)
return}
var list []domain.SpeciesSpec
if err:=json.Unmarshal(raw,&list);err!=nil{log.Printf("[Config] Invalid species.json (%v), using fallback",err)
return}
if len(list)==0{return}
loaded:=make(map[string]domain.SpeciesSpec,len(list))
for _,s:=range list{if s.ID==""{continue}
if s.TailMult<=0{s.TailMult=0.85}
if s.Special.Cooldown<=0{s.Special.Cooldown=8.0}
if s.Bot.WalkSpeed<=0{s.Bot.WalkSpeed=5.0}
if s.Bot.SprintSpeed<=0{s.Bot.SprintSpeed=9.0}
if s.Bot.AggroRange<=0{s.Bot.AggroRange=26.0}
if s.Bot.BaseDamage<=0{s.Bot.BaseDamage=14.0}
loaded[strings.ToLower(s.ID)]=s}
if len(loaded) > 0{r.Species=loaded}}
func defaultWorldConfig() domain.WorldConfig{return domain.WorldConfig{WorldSeed: DefaultWorldSeed,ChunkSize: 64.0,InfiniteWorld: true,OasisX: 60.0,OasisZ: -60.0,OasisRadius: 26.0,HighlandLakeX: -160.0,HighlandLakeZ: 140.0,HighlandLakeRadius: 32.0,IslandLimit: 450.0,WaterLevel: -0.35,TerrainSize: 1200.0,TerrainSegments: 128,RockCount: 140,InitialPlantCount: 24,}}
func defaultSpeciesList() []domain.SpeciesSpec{return []domain.SpeciesSpec{{ID: "trex",Name: "T-Rex Apex",Diet: domain.DietCarnivore,BaseMaxHP: 150,BiteDamage: 26,BleedSec: 4.0,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 12,Damage: 38,BleedSec: 5,BoneBreakSec: 6,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 9.2,AggroRange: 32,BaseDamage: 21},},{ID: "t-rex",Name: "T-Rex Alpha",Diet: domain.DietCarnivore,BaseMaxHP: 135,BiteDamage: 24,BleedSec: 4.0,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 12,Damage: 38,BleedSec: 5,BoneBreakSec: 6,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.2,SprintSpeed: 9.6,AggroRange: 28,BaseDamage: 18},},{ID: "tyranno",Name: "Tyranno Juvie",Diet: domain.DietCarnivore,BaseMaxHP: 110,BiteDamage: 17,BleedSec: 5.0,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 8,Damage: 29,BleedSec: 7.5,DashDist: 10,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 6.2,SprintSpeed: 10.8,AggroRange: 26,BaseDamage: 14},},{ID: "dino_hunter_deadly_shores_vicious",Name: "Vicious Predator",Diet: domain.DietCarnivore,BaseMaxHP: 130,BiteDamage: 21,BleedSec: 6.5,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 8,Damage: 29,BleedSec: 7.5,DashDist: 10,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.6,SprintSpeed: 10.0,AggroRange: 26,BaseDamage: 16},},{ID: "tricera",Name: "Triceratops",Diet: domain.DietHerbivore,BaseMaxHP: 175,BiteDamage: 25,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 10,Damage: 36,RangeBonus: 1.5,BoneBreakSec: 4.5,Knockback: 7.5,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 8.0,AggroRange: 26,BaseDamage: 17},},{ID: "stego",Name: "Stegosaurus",Diet: domain.DietHerbivore,BaseMaxHP: 165,BiteDamage: 23,TailMult: 1.25,Special: domain.SpecialSkillSpec{Cooldown: 9,Damage: 34,RangeBonus: 2.6,Is360: true,BleedSec: 10,Anim: "tail"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 8.0,AggroRange: 26,BaseDamage: 17},},{ID: "mammoth",Name: "Woolly Mammoth",Diet: domain.DietHerbivore,BaseMaxHP: 210,BiteDamage: 28,TailMult: 0.85,Special: domain.SpecialSkillSpec{Cooldown: 10,Damage: 36,RangeBonus: 1.5,Is360: true,BoneBreakSec: 4.5,Knockback: 7.5,Anim: "bite"},Bot: domain.BotBehaviorSpec{WalkSpeed: 5.0,SprintSpeed: 8.0,AggroRange: 26,BaseDamage: 21},},}}
```
### `server_v2/internal/domain/entity.go` | 1979B | 2026-11-29 23:35:52
```go
package domain
import "time"
type Timers struct{LastAttack time.Time
LastSpecial time.Time
LastEat time.Time
LastCombat time.Time
RestStarted time.Time
LastRoar time.Time
BleedTickAccum float64
BloodTrailAccum float64
StarveTickAccum float64
RegenTickAccum float64}
type AIControl struct{State string
TargetX float64
TargetZ float64
TargetPlayerID string
ProvokedByID string
ProvokedTimer float64
StateTimer float64}
type Entity struct{ID string
Name string
Model string
Diet string
IsAI bool
X float64
Y float64
Z float64
Rotation float64
AnimState string
HP int
MaxHP int
BaseMaxHP int
Hunger float64
Thirst float64
Growth float64
BleedTimer float64
BoneBreakTimer float64
SpecialCDLeft float64
Kills int
IsResting bool
RestUnlockLeft float64
CombatTimerLeft float64
RegenRate int
IsCrouching bool
PackID string
PackInviteFrom string
PackInviteName string
RespawnSeq int
LastKilledBy string
IsDead bool
Timers Timers
AI AIControl}
// ResetCombatAndStatus dọn sạch toàn bộ debuff/timer dùng chung cho cả AI & Player khi hồi sinh.
func (e *Entity) ResetCombatAndStatus(){e.IsResting=false
e.RestUnlockLeft=0
e.IsCrouching=false
e.CombatTimerLeft=0
e.RegenRate=0
e.BleedTimer=0
e.BoneBreakTimer=0
e.SpecialCDLeft=0
e.AnimState="idle"
e.Timers.LastCombat=time.Time{}
e.Timers.LastSpecial=time.Time{}
e.Timers.RestStarted=time.Time{}
e.Timers.BleedTickAccum=0
e.Timers.BloodTrailAccum=0
e.Timers.StarveTickAccum=0
e.Timers.RegenTickAccum=0
e.AI.ProvokedByID=""
e.AI.ProvokedTimer=0
e.AI.TargetPlayerID=""
e.AI.TargetX=0
e.AI.TargetZ=0}
```
### `server_v2/internal/domain/species.go` | 2073B | 2026-11-30 01:11:41
```go
package domain
import "math"
const (DietCarnivore="carnivore"
DietHerbivore="herbivore")
type SpecialSkillSpec struct{Name string `json:"name"`
Desc string `json:"desc"`
Cooldown float64 `json:"cooldown"`
Damage float64 `json:"damage"`
RangeBonus float64 `json:"rangeBonus"`
Is360 bool `json:"is360"`
BleedSec float64 `json:"bleedSec"`
BoneBreakSec float64 `json:"boneBreakSec"`
Knockback float64 `json:"knockback"`
DashDist float64 `json:"dashDist"`
Anim string `json:"anim"`}
type BotBehaviorSpec struct{WalkSpeed float64 `json:"walkSpeed"`
SprintSpeed float64 `json:"sprintSpeed"`
AggroRange float64 `json:"aggroRange"`
BaseDamage float64 `json:"baseDamage"`}
type ClientRenderSpec struct{TargetSize float64 `json:"targetSize"`}
type SpeciesSpec struct{ID string `json:"id"`
Name string `json:"name"`
Species string `json:"species"`
Diet string `json:"diet"`
BaseMaxHP int `json:"baseMaxHp"`
BiteDamage int `json:"biteDamage"`
BleedSec float64 `json:"bleedSec"`
TailMult float64 `json:"tailMult"`
Special SpecialSkillSpec `json:"special"`
Bot BotBehaviorSpec `json:"bot"`
Client ClientRenderSpec `json:"client"`}
func ScaleMaxHP(baseHP int,growth float64) int{if baseHP<=0{baseHP=100}
return int(math.Round(float64(baseHP) * (0.45 + 0.65*growth)))}
// CalcEntityBody tính bán kính va chạm và chiều cao bước lên đá (stepHeight) khớp 100% với Client.
func CalcEntityBody(targetSize,growth float64) (radius,stepHeight float64){if targetSize<=0{targetSize=4.2}
g:=math.Max(0.3,math.Min(1.35,growth))
visualScale:=0.17 + 1.15*g
sizeFactor:=math.Max(0.72,math.Min(1.25,targetSize/4.2))
radius=0.85 * visualScale * sizeFactor
stepHeight=1.15 * visualScale * sizeFactor
return radius,stepHeight}
```
### `server_v2/internal/domain/world_state.go` | 1623B | 2026-12-04 01:01:13
```go
package domain
const (WeatherClear="clear"
WeatherFog="fog"
WeatherRain="rain"
WeatherStorm="storm")
type WorldConfig struct{WorldSeed uint64 `json:"worldSeed"`
ChunkSize float64 `json:"chunkSize"`
InfiniteWorld bool `json:"infiniteWorld"`
OasisX float64 `json:"oasisX"`
OasisZ float64 `json:"oasisZ"`
OasisRadius float64 `json:"oasisRadius"`
HighlandLakeX float64 `json:"highlandLakeX"`
HighlandLakeZ float64 `json:"highlandLakeZ"`
HighlandLakeRadius float64 `json:"highlandLakeRadius"`
IslandLimit float64 `json:"islandLimit"`
WaterLevel float64 `json:"waterLevel"`
TerrainSize float64 `json:"terrainSize"`
TerrainSegments int `json:"terrainSegments"`
RockCount int `json:"rockCount"`
InitialPlantCount int `json:"initialPlantCount"`}
type WorldFood struct{ID string
Type string // "meat" | "plant"
X float64
Z float64
Amount int
MaxAmount int
ExpiresAt int64}
type BloodTrail struct{ID string
X float64
Z float64
ExpiresAt int64}
type CombatEvent struct{ID string
AttackerID string
TargetID string
Damage int
TargetHP int
IsKill bool
AttackType string // "bite" | "tail" | "special" | "bleed" | "heal" | "roar" | "bonebreak"
X float64
Y float64
Z float64}
type ChatMessage struct{ID string
Sender string
Text string
IsSystem bool
Timestamp int64}
```
### `server_v2/internal/engine/combat.go` | 6221B | 2026-12-03 19:18:22
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain")
func (e *GameEngine) ProcessPlayerAttack(attackerID,attackType string){e.store.Lock()
defer e.store.Unlock()
attacker,exists:=e.store.Entities[attackerID]
if !exists||attacker.IsDead||attacker.IsResting{return}
now:=time.Now()
if attackType!="tail"{attackType="bite"}
cooldown:=750 * time.Millisecond
if attackType=="tail"{cooldown=1100 * time.Millisecond}
if now.Sub(attacker.Timers.LastAttack) < cooldown{return}
attacker.Timers.LastAttack=now
attacker.AnimState=attackType
spec:=e.reg.GetSpecies(attacker.Model)
baseDamage:=float64(spec.BiteDamage)
attackRange:=7.2 + attacker.Growth*1.5
bleedSec:=spec.BleedSec
if attackType=="tail"{baseDamage*=spec.TailMult
attackRange+=1.5}
growthScale:=0.55 + 0.55*math.Max(0.35,attacker.Growth)
baseFinalDamage:=baseDamage * growthScale
attackRangeSq:=attackRange * attackRange
forwardX:=math.Sin(attacker.Rotation)
forwardZ:=math.Cos(attacker.Rotation)
for id,target:=range e.store.Entities{if id==attackerID||target.IsDead||IsSamePack(attacker,target){continue}
dx:=target.X - attacker.X
dz:=target.Z - attacker.Z
distSq:=dx*dx + dz*dz
if distSq > attackRangeSq||distSq < 0.000001{continue}
if attackType!="tail"{dist:=math.Sqrt(distSq)
dot:=forwardX* (dx/dist) + forwardZ* (dz/dist)
if dot < 0.25{continue}}
attacker.Timers.LastCombat=now
attacker.CombatTimerLeft=OutOfCombatSeconds
target.Timers.LastCombat=now
target.CombatTimerLeft=OutOfCombatSeconds
dmgFloat:=baseFinalDamage
if target.IsResting{dmgFloat*=1.4}
finalDamage:=int(math.Round(dmgFloat))
hitX,hitY,hitZ:=target.X,target.Y,target.Z
target.HP-=finalDamage
if bleedSec > 0&&attackType=="bite"{target.BleedTimer=math.Max(target.BleedTimer,bleedSec)}
if target.IsAI&&target.Diet==domain.DietHerbivore{target.AI.ProvokedByID=attacker.ID
target.AI.ProvokedTimer=12.0}
isKill:=false
if target.HP<=0{isKill=true
e.HandleDeathLocked(target,attacker,attacker.Name,now)}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("hit-%d-%s",now.UnixNano(),target.ID),AttackerID: attacker.ID,TargetID: target.ID,Damage: finalDamage,TargetHP: target.HP,IsKill: isKill,AttackType: attackType,X: hitX,Y: hitY + 3.0,Z: hitZ,})}}
// ProcessPlayerSpecial xử lý chiêu đặc trưng [V] hoàn toàn data-driven từ species.json (va chạm đá 3D).
func (e *GameEngine) ProcessPlayerSpecial(attackerID string){e.store.Lock()
defer e.store.Unlock()
attacker,exists:=e.store.Entities[attackerID]
if !exists||attacker.IsDead||attacker.IsResting{return}
spec:=e.reg.GetSpecies(attacker.Model)
sp:=spec.Special
now:=time.Now()
if !attacker.Timers.LastSpecial.IsZero()&&now.Sub(attacker.Timers.LastSpecial).Seconds() < sp.Cooldown{return}
attacker.Timers.LastSpecial=now
attacker.SpecialCDLeft=sp.Cooldown
forwardX:=math.Sin(attacker.Rotation)
forwardZ:=math.Cos(attacker.Rotation)
if sp.DashDist > 0{aRad,aStepH:=domain.CalcEntityBody(spec.Client.TargetSize,attacker.Growth)
dashX,dashZ,dashY:=e.world.ResolveObstacleCollision3D(attacker.X+forwardX*sp.DashDist,attacker.Z+forwardZ*sp.DashDist,aRad,aStepH,)
attacker.X=dashX
attacker.Z=dashZ
attacker.Y=dashY}
if sp.Anim!=""{attacker.AnimState=sp.Anim} else{attacker.AnimState="bite"}
attackRange:=8.5 + attacker.Growth*1.8 + sp.RangeBonus
growthScale:=0.55 + 0.55*math.Max(0.35,attacker.Growth)
baseFinalDamage:=sp.Damage * growthScale
rangeSq:=attackRange * attackRange
for id,target:=range e.store.Entities{if id==attackerID||target.IsDead||IsSamePack(attacker,target){continue}
dx:=target.X - attacker.X
dz:=target.Z - attacker.Z
distSq:=dx*dx + dz*dz
if distSq > rangeSq||distSq < 0.000001{continue}
dist:=math.Sqrt(distSq)
if !sp.Is360{dot:=forwardX* (dx/dist) + forwardZ* (dz/dist)
if dot < 0.15{continue}}
attacker.Timers.LastCombat=now
attacker.CombatTimerLeft=OutOfCombatSeconds
target.Timers.LastCombat=now
target.CombatTimerLeft=OutOfCombatSeconds
dmgFloat:=baseFinalDamage
if target.IsResting{dmgFloat*=1.4}
finalDamage:=int(math.Round(dmgFloat))
hitX,hitY,hitZ:=target.X,target.Y,target.Z
target.HP-=finalDamage
if sp.BleedSec > 0{target.BleedTimer=math.Max(target.BleedTimer,sp.BleedSec)}
if sp.BoneBreakSec > 0{target.BoneBreakTimer=math.Max(target.BoneBreakTimer,sp.BoneBreakSec)}
if sp.Knockback > 0{targetSpec:=e.reg.GetSpecies(target.Model)
tRad,tStepH:=domain.CalcEntityBody(targetSpec.Client.TargetSize,target.Growth)
kx,kz,ky:=e.world.ResolveObstacleCollision3D(target.X+ (dx/dist)*sp.Knockback,target.Z+ (dz/dist)*sp.Knockback,tRad,tStepH,)
target.X=kx
target.Z=kz
target.Y=ky}
if target.IsAI&&target.Diet==domain.DietHerbivore{target.AI.ProvokedByID=attacker.ID
target.AI.ProvokedTimer=14.0}
isKill:=false
if target.HP<=0{isKill=true
e.HandleDeathLocked(target,attacker,attacker.Name,now)}
evtType:="special"
if sp.BoneBreakSec > 0&&!isKill{evtType="bonebreak"}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("spec-%d-%s",now.UnixNano(),target.ID),AttackerID: attacker.ID,TargetID: target.ID,Damage: finalDamage,TargetHP: target.HP,IsKill: isKill,AttackType: evtType,X: hitX,Y: hitY + 3.2,Z: hitZ,})}}
```
### `server_v2/internal/engine/engine_infinite_test.go` | 3856B | 2026-12-04 15:09:10
```go
package engine
import ("encoding/json"
"math"
"sync"
"testing"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/protocol"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
type mockBroadcaster struct{mu sync.Mutex
clients []string
inbox map[string][][]byte}
func (m *mockBroadcaster) Broadcast(_ []byte){}
func (m *mockBroadcaster) ClientCount() int{m.mu.Lock()
defer m.mu.Unlock()
return len(m.clients)}
func (m *mockBroadcaster) ForEachClient(fn func(clientID string,send func([]byte))){m.mu.Lock()
ids:=append([]string(nil),m.clients...)
m.mu.Unlock()
for _,id:=range ids{cid:=id
fn(cid,func(b []byte){m.mu.Lock()
if m.inbox==nil{m.inbox=make(map[string][][]byte)}
m.inbox[cid]=append(m.inbox[cid],append([]byte(nil),b...))
m.mu.Unlock()})}}
func TestInfiniteLifecycleRespawnAndAOIStepTick(t *testing.T){cfg:=config.ServerConfig{DefaultDay: 0.36}
reg:=config.LoadRegistry("")
reg.World.InfiniteWorld=true
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(wld.CreateInitialPlants(),cfg.DefaultDay)
eng:=NewGameEngine(cfg,reg,wld,st,nil)
eng.AddPlayer("p1","RexOne","trex")
initMsg:=eng.BuildClientInit("p1")
if initMsg.Type!="INIT"||initMsg.Players["p1"]==nil{t.Fatalf("unexpected INIT: %+v",initMsg)}
if len(initMsg.Foods) < 10{t.Fatalf("expected dynamic initial plants in INIT for p1, got %d",len(initMsg.Foods))}
farX,farZ:=700.0,700.0
for probe:=600.0;probe<=2000.0;probe+=64.0{if !wld.IsUnderWater(probe,probe)&&wld.GetTerrainHeight(probe,probe) < 12.0{farX,farZ=probe,probe
break}}
eng.store.Lock()
eng.SpawnBotLocked("bot-prey","Prey","stego",5,5,0,0.8)
eng.SpawnBotLocked("bot-far","FarBot","trex",farX-50,farZ-50,0,1.0)
eng.HandleDeathLocked(eng.store.Entities["bot-prey"],eng.store.Entities["p1"],"RexOne",time.Now())
if _,ok:=eng.store.Entities["bot-prey"];ok{eng.store.Unlock()
t.Fatal("expected dead AI bot deleted in InfiniteWorld")}
hasCarcass:=false
for _,f:=range eng.store.Foods{if f.Type=="meat"{hasCarcass=true
break}}
eng.store.Unlock()
if !hasCarcass{t.Fatal("expected carcass left behind after AI bot death")}
eng.AddPlayer("p2","FarPlayer","trex")
eng.store.Lock()
p2:=eng.store.Entities["p2"]
p2.X=farX
p2.Z=farZ
p2.IsDead=true
eng.store.Unlock()
eng.RespawnPlayer("p2")
eng.store.RLock()
respawnDist:=math.Hypot(eng.store.Entities["p2"].X-farX,eng.store.Entities["p2"].Z-farZ)
isWater:=eng.world.IsUnderWater(eng.store.Entities["p2"].X,eng.store.Entities["p2"].Z)
eng.store.RUnlock()
if isWater{t.Fatal("expected respawn on dry land")}
if respawnDist > 160.0{t.Fatalf("expected respawn near death anchor, got dist=%.2f",respawnDist)}
hub:=&mockBroadcaster{clients: []string{"p1","p2"}}
eng.stepTick(hub,0.05)
if len(hub.inbox["p1"])!=1||len(hub.inbox["p2"])!=1{t.Fatalf("expected 1 SYNC per client, got p1=%d p2=%d",len(hub.inbox["p1"]),len(hub.inbox["p2"]))}
var syncP1,syncP2 protocol.OutboundMessage
if err:=json.Unmarshal(hub.inbox["p1"][0],&syncP1);err!=nil{t.Fatal(err)}
if err:=json.Unmarshal(hub.inbox["p2"][0],&syncP2);err!=nil{t.Fatal(err)}
if syncP1.Players["bot-far"]!=nil{t.Fatal("expected p1 AOI to exclude bot-far")}
if syncP2.Players["bot-far"]==nil{t.Fatalf("expected p2 AOI near (%.1f,%.1f) to include bot-far",farX,farZ)}
if syncP1.Players["p2"]==nil||syncP2.Players["p1"]==nil{t.Fatal("expected both human players always visible in Players")}}
```
### `server_v2/internal/engine/interact.go` | 2830B | 2026-11-29 23:42:17
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain")
func (e *GameEngine) ProcessRoar(playerID string,callType int){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsDead||p.IsResting{return}
now:=time.Now()
if now.Sub(p.Timers.LastRoar) < 1200*time.Millisecond{return}
if callType < 1||callType > 4{callType=1}
p.Timers.LastRoar=now
p.AnimState="roar"
icon:="📢"
desc:="gầm vang lãnh thổ"
switch callType{case 2:icon="💚"
desc="gọi bầy thân thiện"
case 3:icon="💢"
desc="gầm đe dọa"
case 4:icon="🆘"
desc="kêu cứu khẩn cấp"}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("roar-%d-%s",now.UnixNano(),p.ID),AttackerID: p.ID,TargetID: p.ID,Damage: callType,TargetHP: p.HP,IsKill: false,AttackType: "roar",X: p.X,Y: p.Y + 3.0,Z: p.Z,})
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("roar-msg-%d-%s",now.UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("%s %s %s!",icon,p.Name,desc),IsSystem: true,Timestamp: now.UnixMilli(),})}
func (e *GameEngine) ProcessInteract(playerID string){e.store.Lock()
defer e.store.Unlock()
p,exists:=e.store.Entities[playerID]
if !exists||p.IsDead||p.IsResting{return}
now:=time.Now()
if now.Sub(p.Timers.LastEat) < 850*time.Millisecond{return}
// Ưu tiên uống nước nếu đang ở gần hồ và còn khát
if e.world.IsNearWater(p.X,p.Z)&&p.Thirst < 99{p.Timers.LastEat=now
p.Thirst=math.Min(100,p.Thirst+35)
p.BleedTimer=math.Max(0,p.BleedTimer-2.5)
return}
desiredType:="meat"
if p.Diet==domain.DietHerbivore{desiredType="plant"}
var bestFood *domain.WorldFood
bestDistSq:=64.0 // bán kính 8m
for _,f:=range e.store.Foods{if f.Type!=desiredType||f.Amount<=0{continue}
dx:=f.X - p.X
dz:=f.Z - p.Z
dSq:=dx*dx + dz*dz
if dSq < bestDistSq{bestDistSq=dSq
bestFood=f}}
if bestFood==nil{return}
p.Timers.LastEat=now
biteAmount:=25
if bestFood.Amount < biteAmount{biteAmount=bestFood.Amount}
bestFood.Amount-=biteAmount
e.store.FoodsDirty=true
p.Hunger=math.Min(100,p.Hunger+float64(biteAmount)*1.4)
p.HP=int(math.Min(float64(p.MaxHP),float64(p.HP+16)))
if p.Growth < 1.25{p.Growth=math.Min(1.25,p.Growth+0.11)
newMax:=domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)
if newMax > p.MaxHP{p.HP+=newMax - p.MaxHP
p.MaxHP=newMax}}}
```
### `server_v2/internal/engine/lifecycle.go` | 6710B | 2026-12-04 23:09:25
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/protocol")
func (e *GameEngine) SpawnBotLocked(id,name,model string,x,z,rot,growth float64){spec:=e.reg.GetSpecies(model)
scaledHP:=domain.ScaleMaxHP(spec.BaseMaxHP,growth)
y:=e.world.GetEntityGroundHeight(x,z)
e.store.Entities[id]=&domain.Entity{ID: id,Name: name,Model: spec.ID,Diet: spec.Diet,IsAI: true,X: x,Y: y,Z: z,Rotation: rot,AnimState: "idle",HP: scaledHP,MaxHP: scaledHP,BaseMaxHP: spec.BaseMaxHP,Hunger: 90.0,Thirst: 90.0,Growth: growth,AI: domain.AIControl{State: "WANDER",},}}
func (e *GameEngine) HasPlayer(id string) bool{e.store.Lock()
defer e.store.Unlock()
_,exists:=e.store.Entities[id]
return exists}
func (e *GameEngine) AddPlayer(id,name,model string){e.store.Lock()
defer e.store.Unlock()
e.addPlayerLocked(id,name,model)}
func (e *GameEngine) AddPlayerAndBuildInit(id,name,model string) protocol.OutboundMessage{e.store.Lock()
defer e.store.Unlock()
e.addPlayerLocked(id,name,model)
return e.buildClientInitLocked(id)}
func (e *GameEngine) addPlayerLocked(id,name,model string){if _,exists:=e.store.Entities[id];exists{return}
spec:=e.reg.GetSpecies(model)
const startGrowth=0.45
maxHP:=domain.ScaleMaxHP(spec.BaseMaxHP,startGrowth)
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,startGrowth)
spawnX,spawnZ:=0.0,0.0
spawnY:=e.world.GetEntityGroundHeight(0.0,0.0)
const minPlayerClearanceSq=3.5 * 3.5
for attempt:=0;attempt < 16;attempt++{ang:=float64(attempt) * (2.0 * math.Pi / 16.0)
dist:=4.0 + float64(attempt%4)*5.5
cx:=math.Cos(ang) * dist
cz:=math.Sin(ang) * dist
rx,rz,ry:=e.world.ResolveObstacleCollision3D(cx,cz,radius,stepH)
if e.world.IsUnderWater(rx,rz){continue}
tooClose:=false
for _,ent:=range e.store.Entities{if ent.IsAI||ent.IsDead{continue}
dx:=rx - ent.X
dz:=rz - ent.Z
if dx*dx+dz*dz < minPlayerClearanceSq{tooClose=true
break}}
if !tooClose{spawnX,spawnY,spawnZ=rx,ry,rz
break}}
p:=&domain.Entity{ID: id,Name: name,Model: spec.ID,Diet: spec.Diet,IsAI: false,X: spawnX,Y: spawnY,Z: spawnZ,Rotation: 0.0,AnimState: "idle",HP: maxHP,MaxHP: maxHP,BaseMaxHP: spec.BaseMaxHP,Hunger: 90.0,Thirst: 90.0,Growth: startGrowth,}
e.store.Entities[p.ID]=p
if e.world.Cfg.InfiniteWorld{e.maintainDynamicPlantsLocked()}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("join-%d-%s",time.Now().UnixNano(),p.ID),Sender: "ISLE",Text: fmt.Sprintf("🦖 %s vừa tiến vào hòn đảo!",p.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) RemovePlayer(id string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[id]
e.store.DeleteViewerStateLocked(id)
if !ok{return}
delete(e.store.Entities,id)
if !p.IsAI&&p.Name!=""{e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("leave-%d-%s",time.Now().UnixNano(),id),Sender: "ISLE",Text: fmt.Sprintf("👋 %s đã rời khỏi hòn đảo.",p.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}}
func (e *GameEngine) UpdatePlayerMove(id string,x,z,rot float64,anim string){if math.IsNaN(x)||math.IsInf(x,0)||math.IsNaN(z)||math.IsInf(z,0)||math.IsNaN(rot)||math.IsInf(rot,0){return}
e.store.Lock()
defer e.store.Unlock()
p,exists:=e.store.Entities[id]
if !exists||p.IsDead{return}
if p.IsResting{p.AnimState="rest"
return}
spec:=e.reg.GetSpecies(p.Model)
radius,stepH:=domain.CalcEntityBody(spec.Client.TargetSize,p.Growth)
cx,cz,cy:=e.world.ResolveObstacleCollision3D(x,z,radius,stepH)
p.X=cx
p.Z=cz
p.Y=cy
p.Rotation=rot
p.AnimState=anim}
// HandleDeathLocked là điểm xử lý chết/hồi sinh duy nhất cho cả Player lẫn AI Bot.
func (e *GameEngine) HandleDeathLocked(target,attacker *domain.Entity,cause string,now time.Time){carcass:=e.world.CreateCarcass(target.ID,target.X,target.Z,now)
e.store.Foods[carcass.ID]=carcass
e.store.FoodsDirty=true
killerName:=cause
if attacker!=nil{attacker.Kills++
killerName=attacker.Name
prefix:="⚔️"
verb:="đã hạ gục"
if attacker.IsAI{prefix="🦖"
verb="đã săn hạ"}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("kill-%d-%s",now.UnixNano(),target.ID),Sender: "ISLE",Text: fmt.Sprintf("%s %s %s %s!",prefix,attacker.Name,verb,target.Name),IsSystem: true,Timestamp: now.UnixMilli(),})} else{e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("death-%d-%s",now.UnixNano(),target.ID),Sender: "ISLE",Text: fmt.Sprintf("💀 %s đã gục ngã vì %s!",target.Name,cause),IsSystem: true,Timestamp: now.UnixMilli(),})}
if target.IsAI{if e.world.Cfg.InfiniteWorld{delete(e.store.Entities,target.ID)} else{target.HP=target.MaxHP
target.ResetCombatAndStatus()
target.X,target.Y,target.Z=e.world.PickSafeRespawn(55.0,195.0,2.0)}} else{// Người chơi chờ bấm "Tiếp tục sinh tồn" mới hồi sinh
target.IsDead=true
target.HP=0
target.RespawnSeq++
target.LastKilledBy=killerName
target.ResetCombatAndStatus()
target.AnimState="rest"}}
func (e *GameEngine) RespawnPlayer(id string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[id]
if !ok||p.IsAI||!p.IsDead{return}
p.IsDead=false
p.Growth=0.45
p.MaxHP=domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)
p.HP=p.MaxHP
p.Hunger=85.0
p.Thirst=85.0
p.RespawnSeq++
p.ResetCombatAndStatus()
spec:=e.reg.GetSpecies(p.Model)
radius,_:=domain.CalcEntityBody(spec.Client.TargetSize,p.Growth)
if e.world.Cfg.InfiniteWorld{p.X,p.Y,p.Z=e.world.PickSafeRespawnAround(p.X,p.Z,45.0,130.0,radius)
e.maintainDynamicPlantsLocked()} else{p.X,p.Y,p.Z=e.world.PickSafeRespawn(55.0,195.0,radius)}}
```
### `server_v2/internal/engine/loop.go` | 5651B | 2026-12-04 23:33:35
```go
package engine
import ("context"
"encoding/json"
"fmt"
"log"
"strings"
"time"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/protocol"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
type Broadcaster interface{Broadcast(msg []byte)
ForEachClient(fn func(clientID string,send func([]byte)))
ClientCount() int}
type SyncBroadcaster interface{Broadcaster
ForEachSyncClient(fn func(clientID string,queueLen func() int,send func([]byte)))}
type DeathCallback func(target,attacker *domain.Entity,cause string,now time.Time)
type BotController interface{SpawnInitial(spawnFn func(id,name,model string,x,z,rot,growth float64))
Step(entities map[string]*domain.Entity,foods map[string]*domain.WorldFood,dt float64,onDeath DeathCallback,) []domain.CombatEvent}
type GameEngine struct{cfg config.ServerConfig
reg *config.Registry
world *world.World
store *store.MemoryStore
bots BotController
plantRegenAccum float64
plantSpawnAccum float64
plantSeq uint64
tickCount uint64}
func NewGameEngine(cfg config.ServerConfig,reg *config.Registry,wld *world.World,st *store.MemoryStore,bots BotController,) *GameEngine{eng:=&GameEngine{cfg: cfg,reg: reg,world: wld,store: st,bots: bots,}
if bots!=nil{st.Lock()
bots.SpawnInitial(eng.SpawnBotLocked)
st.Unlock()}
return eng}
func (e *GameEngine) BuildClientInit(viewerID string) protocol.OutboundMessage{e.store.Lock()
defer e.store.Unlock()
return e.buildClientInitLocked(viewerID)}
func (e *GameEngine) buildClientInitLocked(viewerID string) protocol.OutboundMessage{msg:=e.store.BuildClientSyncLocked(viewerID,true)
msg.Type="INIT"
msg.ID=viewerID
msg.WorldSeed=e.world.WorldSeed()
msg.Events=nil
msg.Chats=nil
return msg}
func (e *GameEngine) GetFullSnapshot() (map[string]*protocol.PlayerDTO,map[string]*protocol.WorldFoodDTO,[]protocol.BloodTrailDTO,float64,string,){return e.store.GetFullSnapshot()}
func (e *GameEngine) StatusSummary() (entitiesCount,foodsCount int,worldTime float64,weather string){return e.store.StatusSummary()}
func (e *GameEngine) WorldSeed() uint64{return e.world.WorldSeed()}
func (e *GameEngine) AddChatMessage(sender,text string,isSystem bool){trimmed:=strings.TrimSpace(text)
if trimmed==""{return}
if runes:=[]rune(trimmed);len(runes) > 140{trimmed=string(runes[:140])}
e.store.Lock()
defer e.store.Unlock()
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("chat-%d",time.Now().UnixNano()),Sender: sender,Text: trimmed,IsSystem: isSystem,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) Start(ctx context.Context,hub Broadcaster){tickRate:=e.cfg.TickRate
if tickRate<=0{tickRate=50 * time.Millisecond}
ticker:=time.NewTicker(tickRate)
lastTime:=time.Now()
log.Printf("[Engine] Loop started at %v/tick (Weather + Skills + BoneBreak + Pack + BloodTrails)",tickRate)
go func(){defer ticker.Stop()
for{select{case<-ctx.Done():log.Println("[Engine] Loop stopped gracefully")
return
case<-ticker.C:now:=time.Now()
dt:=now.Sub(lastTime).Seconds()
lastTime=now
if dt > 0.15{dt=0.15}
e.stepTick(hub,dt)}}}()}
type clientSyncTarget struct{id string
queueLen func() int
send func([]byte)}
type queuedClientSync struct{queueLen func() int
send func([]byte)
msg protocol.OutboundMessage}
func (e *GameEngine) stepTick(hub Broadcaster,dt float64){e.tickCount++
var targets []clientSyncTarget
if hub.ClientCount() > 0{targets=make([]clientSyncTarget,0,hub.ClientCount())
if sb,ok:=hub.(SyncBroadcaster);ok{sb.ForEachSyncClient(func(clientID string,queueLen func() int,send func([]byte)){targets=append(targets,clientSyncTarget{id: clientID,queueLen: queueLen,send: send})})} else{hub.ForEachClient(func(clientID string,send func([]byte)){targets=append(targets,clientSyncTarget{id: clientID,send: send})})}}
e.store.Lock()
e.store.WorldTime+=dt / 600.0
if e.store.WorldTime>=1.0{e.store.WorldTime-=1.0}
e.stepWeatherLocked(dt)
e.stepSurvivalLocked(dt)
if e.bots!=nil{aiEvents:=e.bots.Step(e.store.Entities,e.store.Foods,dt,e.HandleDeathLocked)
for _,ev:=range aiEvents{e.store.AppendCombatEventLocked(ev)}}
if len(targets)==0{e.store.ClearPendingTickBuffersLocked()
e.store.Unlock()
return}
forceAux:=e.tickCount%100==0
e.store.CommitAuxVersionsLocked()
outbound:=make([]queuedClientSync,0,len(targets))
for _,t:=range targets{outbound=append(outbound,queuedClientSync{queueLen: t.queueLen,send: t.send,msg: e.store.BuildClientSyncLocked(t.id,forceAux),})}
e.store.ClearPendingTickBuffersLocked()
e.store.Unlock()
for i:=range outbound{hasPriority:=len(outbound[i].msg.Events) > 0||len(outbound[i].msg.Chats) > 0
if !hasPriority&&outbound[i].queueLen!=nil&&outbound[i].queueLen() > 4{continue}
payload,err:=json.Marshal(outbound[i].msg)
if err!=nil{continue}
outbound[i].send(payload)}}
```
### `server_v2/internal/engine/pack.go` | 2486B | 2026-11-26 23:17:29
```go
package engine
import ("fmt"
"time"
"dino-server-v2/internal/domain")
func IsSamePack(a,b *domain.Entity) bool{return !a.IsAI&&!b.IsAI&&a.PackID!=""&&a.PackID==b.PackID}
func makePackID(leaderID string) string{if len(leaderID) > 8{return fmt.Sprintf("pack-%s",leaderID[:8])}
return fmt.Sprintf("pack-%s",leaderID)}
func (e *GameEngine) InviteToPack(inviterID,targetID string){e.store.Lock()
defer e.store.Unlock()
if inviterID==targetID{return}
inviter,ok1:=e.store.Entities[inviterID]
target,ok2:=e.store.Entities[targetID]
if !ok1||!ok2||target.IsAI||inviter.Diet!=target.Diet{return}
if inviter.PackID==""{inviter.PackID=makePackID(inviter.ID)}
target.PackInviteFrom=inviter.ID
target.PackInviteName=inviter.Name
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("pack-inv-%d",time.Now().UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("🐾 %s đã mời %s gia nhập Bầy Đàn!",inviter.Name,target.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) AcceptPackInvite(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.PackInviteFrom==""{return}
inviter,okInv:=e.store.Entities[p.PackInviteFrom]
if !okInv||inviter.Diet!=p.Diet{p.PackInviteFrom=""
p.PackInviteName=""
return}
if inviter.PackID==""{inviter.PackID=makePackID(inviter.ID)}
p.PackID=inviter.PackID
p.PackInviteFrom=""
p.PackInviteName=""
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("pack-acc-%d",time.Now().UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("🤝 %s đã gia nhập Bầy Đàn cùng %s!",p.Name,inviter.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
func (e *GameEngine) LeavePack(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok{return}
p.PackInviteFrom=""
p.PackInviteName=""
if p.PackID!=""{p.PackID=""
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("pack-lv-%d",time.Now().UnixNano()),Sender: "ISLE",Text: fmt.Sprintf("🐾 %s đã rời khỏi Bầy Đàn.",p.Name),IsSystem: true,Timestamp: time.Now().UnixMilli(),})}}
```
### `server_v2/internal/engine/survival.go` | 8253B | 2026-12-04 21:01:36
```go
package engine
import ("fmt"
"math"
"time"
"dino-server-v2/internal/domain")
const (OutOfCombatSeconds=30.0
RestUnlockSeconds=3.0
OutOfCombatHealPS=5
RestHealPS=20)
func (e *GameEngine) ToggleRest(playerID string){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsDead{return}
now:=time.Now()
if !p.IsResting{p.IsResting=true
p.IsCrouching=false
p.Timers.RestStarted=now
p.RestUnlockLeft=RestUnlockSeconds
p.Timers.RegenTickAccum=0
p.AnimState="rest"
return}
if now.Sub(p.Timers.RestStarted).Seconds() < RestUnlockSeconds{return}
p.IsResting=false
p.RestUnlockLeft=0
p.Timers.RegenTickAccum=0
p.AnimState="idle"}
func (e *GameEngine) SetCrouch(playerID string,crouching bool){e.store.Lock()
defer e.store.Unlock()
p,ok:=e.store.Entities[playerID]
if !ok||p.IsDead||p.IsResting{return}
p.IsCrouching=crouching}
func (e *GameEngine) stepSurvivalLocked(dt float64){now:=time.Now()
nowUnix:=now.Unix()
// 1. Dọn vệt máu quá 45s
if len(e.store.BloodTrails) > 0{kept:=e.store.BloodTrails[:0]
for _,bt:=range e.store.BloodTrails{if nowUnix < bt.ExpiresAt{kept=append(kept,bt)} else{e.store.BloodDirty=true}}
e.store.BloodTrails=kept}
// 2. Hồi phục bụi quả, dọn xác thịt hết hạn & duy trì bụi quả động quanh người chơi
e.plantRegenAccum+=dt
shouldRegenPlants:=false
if e.plantRegenAccum>=0.5{e.plantRegenAccum-=0.5
shouldRegenPlants=true}
for id,food:=range e.store.Foods{if food.Type=="meat"&&(food.Amount<=0||(food.ExpiresAt > 0&&nowUnix>=food.ExpiresAt)){delete(e.store.Foods,id)
e.store.FoodsDirty=true} else if food.Type=="plant"&&shouldRegenPlants&&food.Amount < food.MaxAmount{food.Amount++
e.store.FoodsDirty=true}}
if e.world.Cfg.InfiniteWorld{e.plantSpawnAccum+=dt
if e.plantSpawnAccum>=3.0{e.plantSpawnAccum=0
e.maintainDynamicPlantsLocked()}}
isRaining:=e.store.Weather==domain.WeatherRain||e.store.Weather==domain.WeatherStorm
for _,p:=range e.store.Entities{// Giảm hiệu ứng gãy xương & rải vệt máu cho cả AI và Người chơi
if p.BoneBreakTimer > 0{decay:=dt
if p.IsResting{decay=dt * 1.8}
p.BoneBreakTimer=math.Max(0,p.BoneBreakTimer-decay)}
if p.BleedTimer > 0{p.Timers.BloodTrailAccum+=dt
if p.Timers.BloodTrailAccum>=2.2{p.Timers.BloodTrailAccum=0
e.store.AddBloodTrailLocked(domain.BloodTrail{ID: fmt.Sprintf("bld-%d-%s",now.UnixNano(),p.ID),X: math.Round(p.X*100) / 100,Z: math.Round(p.Z*100) / 100,ExpiresAt: nowUnix + 45,})}} else{p.Timers.BloodTrailAccum=0}
if p.IsAI{if p.BleedTimer > 0{p.BleedTimer=math.Max(0,p.BleedTimer-dt)}
continue}
e.stepPlayerSurvivalLocked(p,dt,now,isRaining)}}
func (e *GameEngine) stepPlayerSurvivalLocked(p *domain.Entity,dt float64,now time.Time,isRaining bool){if p.IsDead{return}
// Cooldown chiêu đặc trưng [V]
if !p.Timers.LastSpecial.IsZero(){cd:=e.reg.GetSpecies(p.Model).Special.Cooldown
elapsed:=now.Sub(p.Timers.LastSpecial).Seconds()
if elapsed < cd{p.SpecialCDLeft=math.Round((cd-elapsed)*10) / 10} else{p.SpecialCDLeft=0}} else{p.SpecialCDLeft=0}
// Khóa đứng dậy 3s đầu khi nghỉ ngơi
if p.IsResting{elapsedRest:=now.Sub(p.Timers.RestStarted).Seconds()
if elapsedRest < RestUnlockSeconds{p.RestUnlockLeft=math.Round((RestUnlockSeconds-elapsedRest)*10) / 10} else{p.RestUnlockLeft=0}
p.AnimState="rest"} else{p.RestUnlockLeft=0}
// Đếm ngược 30s ngoài giao chiến
if !p.Timers.LastCombat.IsZero(){sinceCombat:=now.Sub(p.Timers.LastCombat).Seconds()
if sinceCombat < OutOfCombatSeconds{p.CombatTimerLeft=math.Round((OutOfCombatSeconds-sinceCombat)*10) / 10} else{p.CombatTimerLeft=0}} else{p.CombatTimerLeft=0}
// Tiêu hao Đói / Khát (mưa/bão giảm 55% tốc độ tụt khát)
drainMult:=1.0
if p.IsResting{drainMult=0.5} else if p.IsCrouching{drainMult=0.8}
thirstWeatherMult:=1.0
if isRaining{thirstWeatherMult=0.45}
// 1 phút (60 giây) chỉ giảm 1% Đói và 1% Khát
const baseDrainPerSec=1.0 / 60.0
p.Hunger=math.Max(0,p.Hunger-dt*baseDrainPerSec*drainMult)
p.Thirst=math.Max(0,p.Thirst-dt*baseDrainPerSec*drainMult*thirstWeatherMult)
// Tăng trưởng tự nhiên tới Apex Titan (125%)
if p.Growth < 1.25&&p.Hunger > 20&&p.Thirst > 20{growRate:=0.0065
if p.IsResting{growRate=0.0105}
p.Growth=math.Min(1.25,p.Growth+dt*growRate)
newMax:=domain.ScaleMaxHP(p.BaseMaxHP,p.Growth)
if newMax > p.MaxHP{diff:=newMax - p.MaxHP
p.MaxHP=newMax
p.HP=int(math.Min(float64(p.MaxHP),float64(p.HP+diff)))}}
// Sát thương chảy máu
if p.BleedTimer > 0{bleedDecay:=dt
if p.IsResting{bleedDecay=dt * 3.0}
p.BleedTimer=math.Max(0,p.BleedTimer-bleedDecay)
p.Timers.BleedTickAccum+=dt
if p.Timers.BleedTickAccum>=1.0{p.Timers.BleedTickAccum-=1.0
bleedDmg:=3
if p.AnimState=="run"{bleedDmg=5} else if p.IsResting{bleedDmg=1}
hitX,hitY,hitZ:=p.X,p.Y,p.Z
p.HP-=bleedDmg
isKill:=p.HP<=0
if isKill{e.HandleDeathLocked(p,nil,"Mất máu",now)}
e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("bleed-%d-%s",now.UnixNano(),p.ID),AttackerID: "bleed",TargetID: p.ID,Damage: bleedDmg,TargetHP: p.HP,IsKill: isKill,AttackType: "bleed",X: hitX,Y: hitY + 2.6,Z: hitZ,})
if isKill{return}}} else{p.Timers.BleedTickAccum=0}
// Chết đói/khát hoặc Hồi máu (+20 HP/s nghỉ | +5 HP/s sau 30s không giao chiến)
p.RegenRate=0
if p.Hunger<=0||p.Thirst<=0{p.Timers.RegenTickAccum=0
p.Timers.StarveTickAccum+=dt
if p.Timers.StarveTickAccum>=2.0{p.Timers.StarveTickAccum-=2.0
p.HP-=4
if p.HP<=0{cause:="Đói lả"
if p.Thirst<=0{cause="Khát nước"}
e.HandleDeathLocked(p,nil,cause,now)}}
return}
p.Timers.StarveTickAccum=0
healPerSec:=0
if p.IsResting{healPerSec=RestHealPS} else if p.CombatTimerLeft<=0&&p.BleedTimer<=0{healPerSec=OutOfCombatHealPS}
if healPerSec > 0&&p.HP < p.MaxHP{p.RegenRate=healPerSec
p.Timers.RegenTickAccum+=dt
if p.Timers.RegenTickAccum>=1.0{p.Timers.RegenTickAccum-=1.0
actualHeal:=healPerSec
if p.HP+actualHeal > p.MaxHP{actualHeal=p.MaxHP - p.HP}
p.HP+=actualHeal
if actualHeal > 0{e.store.AppendCombatEventLocked(domain.CombatEvent{ID: fmt.Sprintf("heal-%d-%s",now.UnixNano(),p.ID),AttackerID: p.ID,TargetID: p.ID,Damage: actualHeal,TargetHP: p.HP,IsKill: false,AttackType: "heal",X: p.X,Y: p.Y + 2.8,Z: p.Z,})}}} else{p.Timers.RegenTickAccum=0}}
func (e *GameEngine) maintainDynamicPlantsLocked(){if !e.world.Cfg.InfiniteWorld{return}
humans:=make([]*domain.Entity,0,8)
livingHumans:=make([]*domain.Entity,0,8)
for _,ent:=range e.store.Entities{if ent.IsAI{continue}
humans=append(humans,ent)
if !ent.IsDead{livingHumans=append(livingHumans,ent)}}
if e.world.MaintainDynamicPlants(e.store.Foods,humans,livingHumans,&e.plantSeq){e.store.FoodsDirty=true}}
```
### `server_v2/internal/engine/weather.go` | 1796B | 2026-11-26 23:16:34
```go
package engine
import ("fmt"
"math/rand"
"time"
"dino-server-v2/internal/domain")
func (e *GameEngine) stepWeatherLocked(dt float64){e.store.WeatherTimer-=dt
if e.store.WeatherTimer > 0{return}
prev:=e.store.Weather
r:=rand.Float64()
switch prev{case domain.WeatherClear:if r < 0.55{e.store.Weather=domain.WeatherFog
e.store.WeatherTimer=65 + rand.Float64()*40} else{e.store.Weather=domain.WeatherRain
e.store.WeatherTimer=70 + rand.Float64()*45}
case domain.WeatherFog:if r < 0.50{e.store.Weather=domain.WeatherRain
e.store.WeatherTimer=70 + rand.Float64()*45} else{e.store.Weather=domain.WeatherClear
e.store.WeatherTimer=95 + rand.Float64()*50}
case domain.WeatherRain:if r < 0.42{e.store.Weather=domain.WeatherStorm
e.store.WeatherTimer=55 + rand.Float64()*35} else{e.store.Weather=domain.WeatherClear
e.store.WeatherTimer=95 + rand.Float64()*55}
default:e.store.Weather=domain.WeatherFog
e.store.WeatherTimer=55 + rand.Float64()*35}
if e.store.Weather==prev{return}
msg:="☀️ Bầu trời đã quang đãng trở lại."
switch e.store.Weather{case domain.WeatherFog:msg="🌫️ Sương mù dày đặc đang bao phủ khu rừng..."
case domain.WeatherRain:msg="🌧️ Trời bắt đầu đổ mưa rào (giảm tụt khát)."
case domain.WeatherStorm:msg="⛈️ Bão giông tiền sử kéo đến kèm sấm chớp!"}
e.store.AppendChatLocked(domain.ChatMessage{ID: fmt.Sprintf("weather-%d",time.Now().UnixNano()),Sender: "ISLE",Text: msg,IsSystem: true,Timestamp: time.Now().UnixMilli(),})}
```
### `server_v2/internal/protocol/mapper.go` | 3448B | 2026-12-04 15:09:10
```go
package protocol
import ("math"
"dino-server-v2/internal/domain")
func round2(v float64) float64{return math.Round(v*100) / 100}
func round3(v float64) float64{return math.Round(v*1000) / 1000}
func EntityToDTO(src *domain.Entity) *PlayerDTO{return &PlayerDTO{ID: src.ID,Name: src.Name,Model: src.Model,Diet: src.Diet,X: round2(src.X),Y: round2(src.Y),Z: round2(src.Z),Rotation: round3(src.Rotation),AnimState: src.AnimState,HP: src.HP,MaxHP: src.MaxHP,Hunger: round2(src.Hunger),Thirst: round2(src.Thirst),Growth: round3(src.Growth),BleedTimer: round2(src.BleedTimer),BoneBreakTimer: round2(src.BoneBreakTimer),SpecialCDLeft: round2(src.SpecialCDLeft),Kills: src.Kills,IsResting: src.IsResting,RestUnlockLeft: src.RestUnlockLeft,CombatTimerLeft: src.CombatTimerLeft,RegenRate: src.RegenRate,IsCrouching: src.IsCrouching,PackID: src.PackID,PackInviteFrom: src.PackInviteFrom,PackInviteName: src.PackInviteName,RespawnSeq: src.RespawnSeq,LastKilledBy: src.LastKilledBy,IsDead: src.IsDead,IsAI: src.IsAI,AIState: src.AI.State,}}
func MapPlayersToDTO(entities map[string]*domain.Entity) map[string]*PlayerDTO{out:=make(map[string]*PlayerDTO,len(entities))
for id,e:=range entities{out[id]=EntityToDTO(e)}
return out}
func FoodToDTO(f *domain.WorldFood) *WorldFoodDTO{return &WorldFoodDTO{ID: f.ID,Type: f.Type,X: round2(f.X),Z: round2(f.Z),Amount: f.Amount,MaxAmount: f.MaxAmount,}}
func MapFoodsToDTO(foods map[string]*domain.WorldFood) map[string]*WorldFoodDTO{out:=make(map[string]*WorldFoodDTO,len(foods))
for id,f:=range foods{out[id]=FoodToDTO(f)}
return out}
func BloodTrailToDTO(bt domain.BloodTrail) BloodTrailDTO{return BloodTrailDTO{ID: bt.ID,X: round2(bt.X),Z: round2(bt.Z),}}
func MapBloodTrailsToDTO(trails []domain.BloodTrail) []BloodTrailDTO{if len(trails)==0{return nil}
out:=make([]BloodTrailDTO,len(trails))
for i,bt:=range trails{out[i]=BloodTrailToDTO(bt)}
return out}
func CombatEventToDTO(ev domain.CombatEvent) CombatEventDTO{return CombatEventDTO{ID: ev.ID,AttackerID: ev.AttackerID,TargetID: ev.TargetID,Damage: ev.Damage,TargetHP: ev.TargetHP,IsKill: ev.IsKill,AttackType: ev.AttackType,X: round2(ev.X),Y: round2(ev.Y),Z: round2(ev.Z),}}
func MapCombatEventsToDTO(events []domain.CombatEvent) []CombatEventDTO{if len(events)==0{return nil}
out:=make([]CombatEventDTO,len(events))
for i,ev:=range events{out[i]=CombatEventToDTO(ev)}
return out}
func MapChatsToDTO(chats []domain.ChatMessage) []ChatMessageDTO{if len(chats)==0{return nil}
out:=make([]ChatMessageDTO,len(chats))
for i,c:=range chats{out[i]=ChatMessageDTO{ID: c.ID,Sender: c.Sender,Text: c.Text,IsSystem: c.IsSystem,Timestamp: c.Timestamp,}}
return out}
```
### `server_v2/internal/protocol/messages.go` | 4771B | 2026-12-04 23:30:47
```go
package protocol
import "encoding/json"
type PlayerDTO struct{ID string `json:"id"`
Name string `json:"name,omitempty"`
Model string `json:"model,omitempty"`
Diet string `json:"diet,omitempty"`
X float64 `json:"x"`
Y float64 `json:"y"`
Z float64 `json:"z"`
Rotation float64 `json:"rot"`
AnimState string `json:"anim"`
HP int `json:"hp"`
MaxHP int `json:"maxHp"`
Hunger float64 `json:"hunger"`
Thirst float64 `json:"thirst"`
Growth float64 `json:"growth"`
BleedTimer float64 `json:"bleed,omitempty"`
BoneBreakTimer float64 `json:"boneBreak,omitempty"`
SpecialCDLeft float64 `json:"specialCd,omitempty"`
Kills int `json:"kills,omitempty"`
IsResting bool `json:"isResting,omitempty"`
RestUnlockLeft float64 `json:"restUnlockLeft,omitempty"`
CombatTimerLeft float64 `json:"combatTimerLeft,omitempty"`
RegenRate int `json:"regenRate,omitempty"`
IsCrouching bool `json:"isCrouching,omitempty"`
PackID string `json:"packId,omitempty"`
PackInviteFrom string `json:"packInviteFrom,omitempty"`
PackInviteName string `json:"packInviteName,omitempty"`
RespawnSeq int `json:"respawnSeq,omitempty"`
LastKilledBy string `json:"lastKilledBy,omitempty"`
IsDead bool `json:"isDead,omitempty"`
IsAI bool `json:"isAi"`
AIState string `json:"aiState,omitempty"`}
type WorldFoodDTO struct{ID string `json:"id"`
Type string `json:"type"`
X float64 `json:"x"`
Z float64 `json:"z"`
Amount int `json:"amount"`
MaxAmount int `json:"maxAmount"`}
type BloodTrailDTO struct{ID string `json:"id"`
X float64 `json:"x"`
Z float64 `json:"z"`}
type CombatEventDTO struct{ID string `json:"id"`
AttackerID string `json:"attackerId"`
TargetID string `json:"targetId"`
Damage int `json:"damage"`
TargetHP int `json:"targetHp"`
IsKill bool `json:"isKill"`
AttackType string `json:"attackType"`
X float64 `json:"x"`
Y float64 `json:"y"`
Z float64 `json:"z"`}
type ChatMessageDTO struct{ID string `json:"id"`
Sender string `json:"sender"`
Text string `json:"text"`
IsSystem bool `json:"isSystem,omitempty"`
Timestamp int64 `json:"ts"`}
type InboundMessage struct{Type string `json:"type"`
Payload json.RawMessage `json:"payload"`}
type JoinPayload struct{Name string `json:"name"`
Model string `json:"model,omitempty"`}
type MovePayload struct{X float64 `json:"x"`
Y float64 `json:"y,omitempty"`
Z float64 `json:"z"`
Rotation float64 `json:"rotation"`
AnimState string `json:"animState"`}
type AttackPayload struct{AttackType string `json:"attackType"`}
type ChatPayload struct{Text string `json:"text"`}
type CrouchPayload struct{Crouching bool `json:"crouching"`}
type RoarPayload struct{CallType int `json:"callType"`}
type PackPayload struct{TargetID string `json:"targetId"`}
type OutboundMessage struct{Type string `json:"type"`
ID string `json:"id,omitempty"`
WorldSeed uint64 `json:"worldSeed,omitempty"`
Players map[string]*PlayerDTO `json:"players,omitempty"`
Foods map[string]*WorldFoodDTO `json:"foods,omitempty"`
BloodTrails []BloodTrailDTO `json:"bloodTrails,omitempty"`
Events []CombatEventDTO `json:"events,omitempty"`
Chats []ChatMessageDTO `json:"chats,omitempty"`
WorldTime float64 `json:"worldTime"`
Weather string `json:"weather,omitempty"`
Message string `json:"message,omitempty"`}
// MarshalJSON giữ nguyên field type trên Go struct nhưng vẫn phát `{}` / `[]` khi non-nil rỗng
// để client dọn trạng thái Foods / BloodTrails ngoài vùng AOI, còn nil vẫn được omit như cũ.
func (m OutboundMessage) MarshalJSON() ([]byte,error){type outboundAlias OutboundMessage
wire:=struct{outboundAlias
Foods *map[string]*WorldFoodDTO `json:"foods,omitempty"`
BloodTrails *[]BloodTrailDTO `json:"bloodTrails,omitempty"`}{outboundAlias: outboundAlias(m),}
if m.Foods!=nil{foods:=m.Foods
wire.Foods=&foods}
if m.BloodTrails!=nil{trails:=m.BloodTrails
wire.BloodTrails=&trails}
return json.Marshal(wire)}
```
### `server_v2/internal/protocol/messages_test.go` | 1358B | 2026-12-04 15:09:10
```go
package protocol
import ("encoding/json"
"strings"
"testing")
func TestOutboundMessageMarshalEmptyVsNilAux(t *testing.T){omittedMsg:=OutboundMessage{Type: "SYNC",WorldTime: 0.5,}
b1,err:=json.Marshal(omittedMsg)
if err!=nil{t.Fatal(err)}
s1:=string(b1)
if strings.Contains(s1,`"foods"`)||strings.Contains(s1,`"bloodTrails"`){t.Fatalf("expected nil Foods/BloodTrails omitted, got %s",s1)}
emptyClearedMsg:=OutboundMessage{Type: "SYNC",Foods: make(map[string]*WorldFoodDTO),BloodTrails: make([]BloodTrailDTO,0),WorldTime: 0.5,}
b2,err:=json.Marshal(emptyClearedMsg)
if err!=nil{t.Fatal(err)}
s2:=string(b2)
if !strings.Contains(s2,`"foods":{}`)||!strings.Contains(s2,`"bloodTrails":[]`){t.Fatalf("expected non-nil empty Foods/BloodTrails encoded as {}/[], got %s",s2)}
var roundTrip OutboundMessage
if err:=json.Unmarshal(b2,&roundTrip);err!=nil{t.Fatal(err)}
if roundTrip.Foods==nil||len(roundTrip.Foods)!=0{t.Fatalf("expected empty non-nil Foods map on roundtrip, got %+v",roundTrip.Foods)}
if roundTrip.BloodTrails==nil||len(roundTrip.BloodTrails)!=0{t.Fatalf("expected empty non-nil BloodTrails slice on roundtrip, got %+v",roundTrip.BloodTrails)}}
```
### `server_v2/internal/store/memory_store.go` | 7499B | 2026-12-04 23:30:47
```go
package store
import ("sync"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/protocol")
const (MaxBloodTrails=44
AOIEntityRadius=225.0
AOIEntityRadiusSq=AOIEntityRadius * AOIEntityRadius
AOIAuxRadius=225.0
AOIAuxRadiusSq=AOIAuxRadius * AOIAuxRadius
AOIMoveRefresh=24.0
AOIMoveRefreshSq=AOIMoveRefresh * AOIMoveRefresh
AOICombatRadius=165.0
AOICombatRadiusSq=AOICombatRadius * AOICombatRadius)
type ViewerSyncState struct{LastFoodX float64
LastFoodZ float64
LastBloodX float64
LastBloodZ float64
LastFoodsVersion uint64
LastBloodVersion uint64
FoodInitialized bool
BloodInitialized bool
KnownEntities map[string]string}
type MemoryStore struct{mu sync.RWMutex
Entities map[string]*domain.Entity
Foods map[string]*domain.WorldFood
BloodTrails []domain.BloodTrail
PendingCombatEvents []domain.CombatEvent
PendingChats []domain.ChatMessage
WorldTime float64
Weather string
WeatherTimer float64
FoodsDirty bool
BloodDirty bool
FoodsVersion uint64
BloodVersion uint64
ViewerSync map[string]*ViewerSyncState}
func NewMemoryStore(initialFoods map[string]*domain.WorldFood,defaultDay float64) *MemoryStore{if initialFoods==nil{initialFoods=make(map[string]*domain.WorldFood)}
return &MemoryStore{Entities: make(map[string]*domain.Entity,64),Foods: initialFoods,BloodTrails: make([]domain.BloodTrail,0,MaxBloodTrails+4),PendingCombatEvents: make([]domain.CombatEvent,0,16),PendingChats: make([]domain.ChatMessage,0,8),WorldTime: defaultDay,Weather: domain.WeatherClear,WeatherTimer: 95.0,FoodsDirty: true,BloodDirty: true,ViewerSync: make(map[string]*ViewerSyncState,32),}}
func (s *MemoryStore) Lock(){s.mu.Lock()}
func (s *MemoryStore) Unlock(){s.mu.Unlock()}
func (s *MemoryStore) RLock(){s.mu.RLock()}
func (s *MemoryStore) RUnlock(){s.mu.RUnlock()}
func (s *MemoryStore) AppendChatLocked(msg domain.ChatMessage){s.PendingChats=append(s.PendingChats,msg)}
func (s *MemoryStore) AppendCombatEventLocked(evt domain.CombatEvent){s.PendingCombatEvents=append(s.PendingCombatEvents,evt)}
func (s *MemoryStore) AddBloodTrailLocked(bt domain.BloodTrail){s.BloodTrails=append(s.BloodTrails,bt)
if len(s.BloodTrails) > MaxBloodTrails{s.BloodTrails=s.BloodTrails[len(s.BloodTrails)-MaxBloodTrails:]}
s.BloodDirty=true}
func (s *MemoryStore) DeleteViewerStateLocked(viewerID string){delete(s.ViewerSync,viewerID)}
func (s *MemoryStore) CommitAuxVersionsLocked(){if s.FoodsDirty{s.FoodsVersion++
s.FoodsDirty=false}
if s.BloodDirty{s.BloodVersion++
s.BloodDirty=false}}
func (s *MemoryStore) ClearPendingTickBuffersLocked(){s.PendingCombatEvents=s.PendingCombatEvents[:0]
s.PendingChats=s.PendingChats[:0]}
func (s *MemoryStore) StatusSummary() (entitiesCount,foodsCount int,worldTime float64,weather string){s.mu.RLock()
defer s.mu.RUnlock()
return len(s.Entities),len(s.Foods),s.WorldTime,s.Weather}
func (s *MemoryStore) GetFullSnapshot() (map[string]*protocol.PlayerDTO,map[string]*protocol.WorldFoodDTO,[]protocol.BloodTrailDTO,float64,string,){s.mu.RLock()
defer s.mu.RUnlock()
return protocol.MapPlayersToDTO(s.Entities),protocol.MapFoodsToDTO(s.Foods),protocol.MapBloodTrailsToDTO(s.BloodTrails),s.WorldTime,s.Weather}
// BuildClientSyncLocked tạo bản tin SYNC đã lọc AOI riêng cho một viewer mà không xóa Pending buffers dùng chung.
func (s *MemoryStore) BuildClientSyncLocked(viewerID string,forceAux bool) protocol.OutboundMessage{viewer,hasViewer:=s.Entities[viewerID]
vx,vz:=0.0,0.0
if hasViewer{vx,vz=viewer.X,viewer.Z}
// Không tạo ViewerSyncState khi viewer chưa JOIN hoặc vừa bị RemovePlayer (tránh leak bộ nhớ).
var vs *ViewerSyncState
needFoods:=forceAux||s.FoodsDirty
needBlood:=forceAux||s.BloodDirty
if hasViewer{vs=s.ViewerSync[viewerID]
if vs==nil{vs=&ViewerSyncState{KnownEntities: make(map[string]string,32),}
s.ViewerSync[viewerID]=vs} else if vs.KnownEntities==nil{vs.KnownEntities=make(map[string]string,32)}
movedFood:=!vs.FoodInitialized||(vx-vs.LastFoodX)* (vx-vs.LastFoodX)+ (vz-vs.LastFoodZ)* (vz-vs.LastFoodZ) > AOIMoveRefreshSq
needFoods=needFoods||vs.LastFoodsVersion!=s.FoodsVersion||movedFood
movedBlood:=!vs.BloodInitialized||(vx-vs.LastBloodX)* (vx-vs.LastBloodX)+ (vz-vs.LastBloodZ)* (vz-vs.LastBloodZ) > AOIMoveRefreshSq
needBlood=needBlood||vs.LastBloodVersion!=s.BloodVersion||movedBlood}
pSnap:=make(map[string]*protocol.PlayerDTO,len(s.Entities))
for id,e:=range s.Entities{if id!=viewerID&&e.IsAI{dx:=e.X - vx
dz:=e.Z - vz
if dx*dx+dz*dz > AOIEntityRadiusSq{continue}}
dto:=protocol.EntityToDTO(e)
if vs!=nil{sig:=e.Name + "|" + e.Model + "|" + e.Diet
if !forceAux{if prevSig,known:=vs.KnownEntities[id];known&&prevSig==sig{dto.Name=""
dto.Model=""
dto.Diet=""} else{vs.KnownEntities[id]=sig}} else{vs.KnownEntities[id]=sig}}
pSnap[id]=dto}
if vs!=nil{for knownID:=range vs.KnownEntities{if _,ok:=pSnap[knownID];!ok{delete(vs.KnownEntities,knownID)}}}
var fSnap map[string]*protocol.WorldFoodDTO
if needFoods{fSnap=make(map[string]*protocol.WorldFoodDTO)
for id,f:=range s.Foods{dx:=f.X - vx
dz:=f.Z - vz
if dx*dx+dz*dz<=AOIAuxRadiusSq{fSnap[id]=protocol.FoodToDTO(f)}}
if vs!=nil{vs.LastFoodX=vx
vs.LastFoodZ=vz
vs.LastFoodsVersion=s.FoodsVersion
vs.FoodInitialized=true}}
var bSnap []protocol.BloodTrailDTO
if needBlood{bSnap=make([]protocol.BloodTrailDTO,0)
for _,bt:=range s.BloodTrails{dx:=bt.X - vx
dz:=bt.Z - vz
if dx*dx+dz*dz<=AOIAuxRadiusSq{bSnap=append(bSnap,protocol.BloodTrailToDTO(bt))}}
if vs!=nil{vs.LastBloodX=vx
vs.LastBloodZ=vz
vs.LastBloodVersion=s.BloodVersion
vs.BloodInitialized=true}}
var events []protocol.CombatEventDTO
if len(s.PendingCombatEvents) > 0{for _,ev:=range s.PendingCombatEvents{if ev.IsKill||ev.AttackerID==viewerID||ev.TargetID==viewerID{events=append(events,protocol.CombatEventToDTO(ev))
continue}
dx:=ev.X - vx
dz:=ev.Z - vz
if dx*dx+dz*dz<=AOICombatRadiusSq{events=append(events,protocol.CombatEventToDTO(ev))}}}
var chats []protocol.ChatMessageDTO
if len(s.PendingChats) > 0{chats=protocol.MapChatsToDTO(s.PendingChats)}
return protocol.OutboundMessage{Type: "SYNC",Players: pSnap,Foods: fSnap,BloodTrails: bSnap,Events: events,Chats: chats,WorldTime: s.WorldTime,Weather: s.Weather,}}
```
### `server_v2/internal/store/memory_store_test.go` | 3422B | 2026-12-04 15:09:10
```go
package store
import ("testing"
"dino-server-v2/internal/domain")
func TestBuildClientSyncLockedAOIAndAuxTracking(t *testing.T){st:=NewMemoryStore(nil,0.4)
st.Entities["p1"]=&domain.Entity{ID: "p1",X: 0,Z: 0,IsAI: false}
st.Entities["p2"]=&domain.Entity{ID: "p2",X: 800,Z: 800,IsAI: false}
st.Entities["bot-near"]=&domain.Entity{ID: "bot-near",X: 220,Z: 0,IsAI: true}
st.Entities["bot-far"]=&domain.Entity{ID: "bot-far",X: 230,Z: 0,IsAI: true}
st.Foods["f-near"]=&domain.WorldFood{ID: "f-near",Type: "plant",X: 200,Z: 0,Amount: 100,MaxAmount: 100}
st.Foods["f-far"]=&domain.WorldFood{ID: "f-far",Type: "plant",X: 240,Z: 0,Amount: 100,MaxAmount: 100}
st.BloodTrails=append(st.BloodTrails,domain.BloodTrail{ID: "b-near",X: 100,Z: 0,ExpiresAt: 9999999999},domain.BloodTrail{ID: "b-far",X: 300,Z: 0,ExpiresAt: 9999999999},)
st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-far",AttackerID: "x",TargetID: "y",X: 170,Z: 0})
st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-near",AttackerID: "x",TargetID: "y",X: 160,Z: 0})
st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-kill",AttackerID: "x",TargetID: "y",X: 900,Z: 0,IsKill: true})
st.AppendCombatEventLocked(domain.CombatEvent{ID: "ev-mine",AttackerID: "p1",TargetID: "y",X: 900,Z: 0})
st.CommitAuxVersionsLocked()
msg1:=st.BuildClientSyncLocked("p1",false)
msg2:=st.BuildClientSyncLocked("p2",false)
// Players: p1 + p2 (far human) + bot-near; bot-far excluded for p1
if _,ok:=msg1.Players["p1"];!ok{t.Fatal("missing self")}
if _,ok:=msg1.Players["p2"];!ok{t.Fatal("missing distant human")}
if _,ok:=msg1.Players["bot-near"];!ok{t.Fatal("missing bot within 225m")}
if _,ok:=msg1.Players["bot-far"];ok{t.Fatal("unexpected bot outside 225m")}
// Both viewers got initial Foods/BloodTrails on first sync even after CommitAuxVersionsLocked
if msg1.Foods==nil||len(msg1.Foods)!=1||msg1.Foods["f-near"]==nil{t.Fatalf("unexpected p1 foods: %+v",msg1.Foods)}
if msg2.Foods==nil||len(msg2.Foods)!=0{t.Fatalf("expected non-nil empty foods for p2 out of range, got %+v",msg2.Foods)}
if len(msg1.BloodTrails)!=1||msg1.BloodTrails[0].ID!="b-near"{t.Fatalf("unexpected p1 blood trails: %+v",msg1.BloodTrails)}
if len(msg1.Events)!=3{t.Fatalf("expected 3 combat events (near/kill/mine), got %+v",msg1.Events)}
// No movement or dirty -> nil aux on next tick
st.ClearPendingTickBuffersLocked()
msg1Next:=st.BuildClientSyncLocked("p1",false)
if msg1Next.Foods!=nil||msg1Next.BloodTrails!=nil{t.Fatalf("expected omitted Foods/BloodTrails when clean and stationary, got foods=%+v blood=%+v",msg1Next.Foods,msg1Next.BloodTrails)}
// Move > 24m -> triggers Foods & BloodTrails resend for p1 only
st.Entities["p1"].X=25.0
msg1Moved:=st.BuildClientSyncLocked("p1",false)
if msg1Moved.Foods==nil||msg1Moved.BloodTrails==nil{t.Fatal("expected Foods/BloodTrails resend after moving >24m")}
// Unjoined / already-removed viewer must NOT leak ViewerSync entry
_=st.BuildClientSyncLocked("ghost-unjoined",false)
if _,leaked:=st.ViewerSync["ghost-unjoined"];leaked{t.Fatal("expected no ViewerSync allocation for unjoined/removed viewer")}}
```
### `server_v2/internal/transport/client.go` | 2495B | 2026-12-04 23:33:34
```go
package transport
import ("log"
"sync"
"time"
"github.com/gorilla/websocket")
const (writeWait=10 * time.Second
pongWait=60 * time.Second
pingPeriod=(pongWait * 9) / 10
maxMessageSize=4096)
type Client struct{Hub *Hub
Conn *websocket.Conn
Send chan []byte
ID string
Name string
nameMu sync.RWMutex
sendMu sync.Mutex
closed bool}
func (c *Client) SetName(name string){c.nameMu.Lock()
c.Name=name
c.nameMu.Unlock()}
func (c *Client) GetName() string{c.nameMu.RLock()
name:=c.Name
c.nameMu.RUnlock()
return name}
func (c *Client) SendQueueLen() int{return len(c.Send)}
func (c *Client) TrySend(msg []byte) bool{c.sendMu.Lock()
defer c.sendMu.Unlock()
if c.closed{return false}
select{case c.Send<-msg:return true
default:return false}}
func (c *Client) IsClosed() bool{c.sendMu.Lock()
closed:=c.closed
c.sendMu.Unlock()
return closed}
func (c *Client) CloseSend(){c.sendMu.Lock()
if !c.closed{c.closed=true
close(c.Send)}
c.sendMu.Unlock()}
func (c *Client) ReadPump(){defer func(){c.Hub.Unregister(c)
_=c.Conn.Close()}()
c.Conn.SetReadLimit(maxMessageSize)
_=c.Conn.SetReadDeadline(time.Now().Add(pongWait))
c.Conn.SetPongHandler(func(string) error{_=c.Conn.SetReadDeadline(time.Now().Add(pongWait))
return nil})
sendFn:=func(b []byte) bool{return c.TrySend(b)}
for{_,message,err:=c.Conn.ReadMessage()
if err!=nil{if websocket.IsUnexpectedCloseError(err,websocket.CloseGoingAway,websocket.CloseAbnormalClosure){log.Printf("[Client %s] Read error: %v",c.ID,err)}
break}
c.Hub.handler.HandleMessage(c.ID,c.SetName,c.GetName,sendFn,message)}}
func (c *Client) WritePump(){ticker:=time.NewTicker(pingPeriod)
defer func(){ticker.Stop()
_=c.Conn.Close()}()
for{select{case message,ok:=<-c.Send:_=c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
if !ok{_=c.Conn.WriteMessage(websocket.CloseMessage,[]byte{})
return}
if err:=c.Conn.WriteMessage(websocket.TextMessage,message);err!=nil{return}
case<-ticker.C:_=c.Conn.SetWriteDeadline(time.Now().Add(writeWait))
if err:=c.Conn.WriteMessage(websocket.PingMessage,nil);err!=nil{return}}}}
```
### `server_v2/internal/transport/hub.go` | 4360B | 2026-12-04 23:33:34
```go
package transport
import ("context"
"crypto/rand"
"fmt"
"log"
"net/http"
"sync"
"sync/atomic"
"github.com/gorilla/websocket")
var upgrader=websocket.Upgrader{ReadBufferSize: 2048,WriteBufferSize: 4096,CheckOrigin: func(r *http.Request) bool{return true},}
type MessageHandler interface{HandleMessage(clientID string,setName func(string),getName func() string,sendFn func([]byte) bool,rawMsg []byte)
HandleDisconnect(clientID string)}
func GenerateUUID() string{b:=make([]byte,16)
_,_=rand.Read(b)
b[6]=(b[6] & 0x0f) | 0x40
b[8]=(b[8] & 0x3f) | 0x80
return fmt.Sprintf("%x-%x-%x-%x-%x",b[0:4],b[4:6],b[6:8],b[8:10],b[10:])}
type Hub struct{clients map[*Client]bool
broadcast chan []byte
register chan *Client
unregister chan *Client
handler MessageHandler
mu sync.Mutex
count atomic.Int32}
func NewHub(handler MessageHandler) *Hub{return &Hub{clients: make(map[*Client]bool),broadcast: make(chan []byte,256),register: make(chan *Client,64),unregister: make(chan *Client,64),handler: handler,}}
func (h *Hub) ClientCount() int{return int(h.count.Load())}
func (h *Hub) Broadcast(msg []byte){if h.count.Load()==0{return}
select{case h.broadcast<-msg:default:}}
// ForEachClient duyệt qua snapshot các client đang kết nối mà không giữ khóa Hub lúc gọi callback.
func (h *Hub) ForEachClient(fn func(clientID string,send func([]byte))){h.ForEachSyncClient(func(clientID string,_ func() int,send func([]byte)){fn(clientID,send)})}
// ForEachSyncClient duyệt qua snapshot các client kèm hàm đọc độ dài hàng đợi gửi để chống dồn ứ SYNC.
func (h *Hub) ForEachSyncClient(fn func(clientID string,queueLen func() int,send func([]byte))){h.mu.Lock()
if len(h.clients)==0{h.mu.Unlock()
return}
snapshot:=make([]*Client,0,len(h.clients))
for client:=range h.clients{snapshot=append(snapshot,client)}
h.mu.Unlock()
for _,client:=range snapshot{c:=client
fn(c.ID,c.SendQueueLen,func(msg []byte){if !c.TrySend(msg)&&!c.IsClosed(){h.Unregister(c)}})}}
func (h *Hub) Unregister(c *Client){select{case h.unregister<-c:default:}}
func (h *Hub) Run(ctx context.Context){for{select{case<-ctx.Done():h.closeAllClients()
return
case client:=<-h.register:h.mu.Lock()
h.clients[client]=true
h.count.Store(int32(len(h.clients)))
h.mu.Unlock()
log.Printf("[Hub] Client connected: %s (online=%d)",client.ID,h.ClientCount())
case client:=<-h.unregister:removed:=false
h.mu.Lock()
if _,ok:=h.clients[client];ok{delete(h.clients,client)
h.count.Store(int32(len(h.clients)))
removed=true}
h.mu.Unlock()
if removed{client.CloseSend()
h.handler.HandleDisconnect(client.ID)
log.Printf("[Hub] Client disconnected: %s (%s)",client.GetName(),client.ID)}
case message:=<-h.broadcast:var dropped []*Client
h.mu.Lock()
for client:=range h.clients{if !client.TrySend(message){delete(h.clients,client)
dropped=append(dropped,client)}}
if len(dropped) > 0{h.count.Store(int32(len(h.clients)))}
h.mu.Unlock()
for _,client:=range dropped{client.CloseSend()
_=client.Conn.Close()
h.handler.HandleDisconnect(client.ID)
log.Printf("[Hub] Dropped slow client: %s",client.ID)}}}}
func (h *Hub) closeAllClients(){h.mu.Lock()
all:=make([]*Client,0,len(h.clients))
for c:=range h.clients{all=append(all,c)
delete(h.clients,c)}
h.count.Store(0)
h.mu.Unlock()
for _,c:=range all{c.CloseSend()
_=c.Conn.Close()}}
func ServeWs(hub *Hub,w http.ResponseWriter,r *http.Request){conn,err:=upgrader.Upgrade(w,r,nil)
if err!=nil{log.Println("[ServeWs] Upgrade error:",err)
return}
client:=&Client{Hub: hub,Conn: conn,Send: make(chan []byte,256),ID: GenerateUUID(),}
hub.register<-client
go client.WritePump()
go client.ReadPump()}
```
### `server_v2/internal/transport/router.go` | 3923B | 2026-12-04 23:09:25
```go
package transport
import ("encoding/json"
"log"
"strings"
"sync"
"time"
"unicode"
"dino-server-v2/internal/engine"
"dino-server-v2/internal/protocol")
func sanitizePlayerName(raw string) string{trimmed:=strings.TrimSpace(raw)
runes:=make([]rune,0,20)
for _,r:=range trimmed{if r < 32||unicode.IsControl(r){continue}
runes=append(runes,r)
if len(runes)>=20{break}}
name:=strings.TrimSpace(string(runes))
if name==""{return "Wild Raptor"}
return name}
type WSRouter struct{engine *engine.GameEngine
chatMu sync.Mutex
lastChat map[string]time.Time}
func NewWSRouter(eng *engine.GameEngine) *WSRouter{return &WSRouter{engine: eng,lastChat: make(map[string]time.Time),}}
func (r *WSRouter) HandleMessage(clientID string,setName func(string),getName func() string,sendFn func([]byte) bool,rawMsg []byte,){var inbound protocol.InboundMessage
if err:=json.Unmarshal(rawMsg,&inbound);err!=nil{return}
switch inbound.Type{case "JOIN":if r.engine.HasPlayer(clientID){return}
var payload protocol.JoinPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err!=nil{return}
name:=sanitizePlayerName(payload.Name)
if setName!=nil{setName(name)}
modelType:=strings.TrimSpace(payload.Model)
if modelType==""{modelType="trex"}
initResp:=r.engine.AddPlayerAndBuildInit(clientID,name,modelType)
if respBytes,err:=json.Marshal(initResp);err==nil{if !sendFn(respBytes){r.engine.RemovePlayer(clientID)
return}}
log.Printf("[Router] Player joined: %s (%s) model=%s",name,clientID,modelType)
case "LEAVE":r.engine.RemovePlayer(clientID)
r.chatMu.Lock()
delete(r.lastChat,clientID)
r.chatMu.Unlock()
case "RESPAWN":r.engine.RespawnPlayer(clientID)
case "MOVE":var payload protocol.MovePayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.UpdatePlayerMove(clientID,payload.X,payload.Z,payload.Rotation,payload.AnimState)}
case "ATTACK":var payload protocol.AttackPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.ProcessPlayerAttack(clientID,payload.AttackType)}
case "SPECIAL":r.engine.ProcessPlayerSpecial(clientID)
case "INTERACT":r.engine.ProcessInteract(clientID)
case "CHAT":now:=time.Now()
r.chatMu.Lock()
if prev,ok:=r.lastChat[clientID];ok&&now.Sub(prev) < 600*time.Millisecond{r.chatMu.Unlock()
return}
r.lastChat[clientID]=now
r.chatMu.Unlock()
var payload protocol.ChatPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{sender:=""
if getName!=nil{sender=getName()}
if sender==""{sender="Dino"}
r.engine.AddChatMessage(sender,payload.Text,false)}
case "REST":r.engine.ToggleRest(clientID)
case "CROUCH":var payload protocol.CrouchPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.SetCrouch(clientID,payload.Crouching)}
case "ROAR":var payload protocol.RoarPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.ProcessRoar(clientID,payload.CallType)}
case "PACK_INVITE":var payload protocol.PackPayload
if err:=json.Unmarshal(inbound.Payload,&payload);err==nil{r.engine.InviteToPack(clientID,payload.TargetID)}
case "PACK_ACCEPT":r.engine.AcceptPackInvite(clientID)
case "PACK_LEAVE":r.engine.LeavePack(clientID)}}
func (r *WSRouter) HandleDisconnect(clientID string){r.engine.RemovePlayer(clientID)
r.chatMu.Lock()
delete(r.lastChat,clientID)
r.chatMu.Unlock()}
```
### `server_v2/internal/transport/router_test.go` | 1800B | 2026-12-04 15:09:10
```go
package transport
import ("encoding/json"
"testing"
"dino-server-v2/internal/config"
"dino-server-v2/internal/domain"
"dino-server-v2/internal/engine"
"dino-server-v2/internal/protocol"
"dino-server-v2/internal/store"
"dino-server-v2/internal/world")
func TestRouterJoinInitIncludesWorldSeed(t *testing.T){cfg:=config.ServerConfig{DefaultDay: 0.36}
reg:=&config.Registry{Species: map[string]domain.SpeciesSpec{"trex":{ID: "trex",Name: "T-Rex",Diet: domain.DietCarnivore,BaseMaxHP: 150},},DefaultSpec: domain.SpeciesSpec{ID: "trex",Name: "T-Rex",Diet: domain.DietCarnivore,BaseMaxHP: 150},World: domain.WorldConfig{WorldSeed: 4242424242,ChunkSize: 64.0,InfiniteWorld: true,WaterLevel: -0.35,},}
wld:=world.NewWorld(reg.World)
st:=store.NewMemoryStore(nil,cfg.DefaultDay)
eng:=engine.NewGameEngine(cfg,reg,wld,st,nil)
router:=NewWSRouter(eng)
clientName:=""
var sent []byte
joinMsg,err:=json.Marshal(map[string]any{"type": "JOIN","payload": map[string]string{"name": "Tester","model": "trex"},})
if err!=nil{t.Fatal(err)}
router.HandleMessage("cli-1",func(n string){clientName=n},func() string{return clientName},func(b []byte) bool{sent=append([]byte(nil),b...)
return true},joinMsg,)
if clientName!="Tester"{t.Fatalf("expected setName Tester, got %q",clientName)}
var out protocol.OutboundMessage
if err:=json.Unmarshal(sent,&out);err!=nil{t.Fatalf("invalid INIT json: %v",err)}
if out.Type!="INIT"||out.WorldSeed!=4242424242{t.Fatalf("expected INIT with WorldSeed=4242424242, got type=%q worldSeed=%d",out.Type,out.WorldSeed)}}
```
### `server_v2/internal/transport/static.go` | 6342B | 2026-12-04 23:20:41
```go
package transport
import ("compress/gzip"
"encoding/json"
"fmt"
"mime"
"net/http"
"os"
"path"
"strings")
const (immutableCacheControl="public, max-age=31536000, immutable"
maxGzipAssetSize=15 * 1024 * 1024)
func init(){_=mime.AddExtensionType(".wasm","application/wasm")
_=mime.AddExtensionType(".glb","model/gltf-binary")
_=mime.AddExtensionType(".ktx2","image/ktx2")
_=mime.AddExtensionType(".js","application/javascript; charset=utf-8")
_=mime.AddExtensionType(".mjs","application/javascript; charset=utf-8")}
// noDirFS wraps an http.FileSystem and blocks directory listing.
type noDirFS struct{root http.FileSystem}
func (fs noDirFS) Open(name string) (http.File,error){f,err:=fs.root.Open(name)
if err!=nil{return nil,err}
info,err:=f.Stat()
if err!=nil{_=f.Close()
return nil,err}
if info.IsDir(){_=f.Close()
return nil,os.ErrPermission}
return f,nil}
// RegisterStaticRoutes mounts public 3D assets (/models/, /textures/, /basis/)
// and the Vite frontend SPA (/) onto mux.
func RegisterStaticRoutes(mux *http.ServeMux,publicDir,webDistDir string){publicHandler:=newPublicAssetHandler(publicDir)
mux.Handle("/models/",publicHandler)
mux.Handle("/textures/",publicHandler)
mux.Handle("/basis/",publicHandler)
mux.Handle("/",newWebDistHandler(webDistDir))}
func newPublicAssetHandler(publicDir string) http.Handler{if !dirExists(publicDir){return http.NotFoundHandler()}
fs:=noDirFS{root: http.Dir(publicDir)}
fileServer:=http.FileServer(fs)
return http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){w.Header().Set("Access-Control-Allow-Origin","*")
if r.Method==http.MethodOptions{w.Header().Set("Access-Control-Allow-Methods","GET, HEAD, OPTIONS")
w.WriteHeader(http.StatusNoContent)
return}
cleanPath:=sanitizeURLPath(r.URL.Path)
var gzipSize int64
if f,info,ok:=openRegularFile(fs,cleanPath);ok{_=f.Close()
gzipSize=info.Size()
w.Header().Set("Cache-Control",immutableCacheControl)
w.Header().Set("ETag",buildETag(info))}
if shouldGzipAsset(cleanPath,gzipSize,r){gzw:=&gzipAssetResponseWriter{ResponseWriter: w}
defer gzw.Close()
fileServer.ServeHTTP(gzw,r)
return}
fileServer.ServeHTTP(w,r)})}
func shouldGzipAsset(cleanPath string,size int64,r *http.Request) bool{if r.Method!=http.MethodGet||size<=0||size>=maxGzipAssetSize{return false}
if r.Header.Get("Range")!=""{return false}
if !strings.Contains(r.Header.Get("Accept-Encoding"),"gzip"){return false}
ext:=strings.ToLower(path.Ext(cleanPath))
return ext==".glb"||ext==".wasm"}
type gzipAssetResponseWriter struct{http.ResponseWriter
gw *gzip.Writer
wroteHeader bool
bypass bool}
func (g *gzipAssetResponseWriter) WriteHeader(statusCode int){if g.wroteHeader{return}
g.wroteHeader=true
if statusCode!=http.StatusOK{g.bypass=true
g.ResponseWriter.WriteHeader(statusCode)
return}
g.Header().Del("Content-Length")
g.Header().Set("Content-Encoding","gzip")
g.Header().Add("Vary","Accept-Encoding")
g.ResponseWriter.WriteHeader(statusCode)}
func (g *gzipAssetResponseWriter) Write(p []byte) (int,error){if !g.wroteHeader{g.WriteHeader(http.StatusOK)}
if g.bypass{return g.ResponseWriter.Write(p)}
if g.gw==nil{g.gw=gzip.NewWriter(g.ResponseWriter)}
return g.gw.Write(p)}
func (g *gzipAssetResponseWriter) Close(){if g.gw!=nil{_=g.gw.Close()
g.gw=nil}}
func newWebDistHandler(webDistDir string) http.Handler{return http.HandlerFunc(func(w http.ResponseWriter,r *http.Request){cleanPath:=sanitizeURLPath(r.URL.Path)
if isReservedPrefix(cleanPath){http.NotFound(w,r)
return}
if !dirExists(webDistDir){writeDistNotBuiltJSON(w,webDistDir)
return}
distFS:=noDirFS{root: http.Dir(webDistDir)}
idxFile,idxInfo,hasIndex:=openRegularFile(distFS,"/index.html")
if !hasIndex{writeDistNotBuiltJSON(w,webDistDir)
return}
if cleanPath!="/"&&cleanPath!="/index.html"{if f,info,ok:=openRegularFile(distFS,cleanPath);ok{_=idxFile.Close()
cacheControl:="no-cache"
if strings.HasPrefix(cleanPath,"/assets/"){cacheControl=immutableCacheControl}
serveRegularFile(w,r,f,info,cacheControl)
return}}
serveRegularFile(w,r,idxFile,idxInfo,"no-cache")})}
func serveRegularFile(w http.ResponseWriter,r *http.Request,f http.File,info os.FileInfo,cacheControl string){defer f.Close()
w.Header().Set("Cache-Control",cacheControl)
w.Header().Set("ETag",buildETag(info))
http.ServeContent(w,r,info.Name(),info.ModTime(),f)}
func writeDistNotBuiltJSON(w http.ResponseWriter,webDistDir string){w.Header().Set("Content-Type","application/json; charset=utf-8")
w.Header().Set("Cache-Control","no-store")
w.Header().Set("Access-Control-Allow-Origin","*")
w.WriteHeader(http.StatusOK)
_=json.NewEncoder(w).Encode(map[string]string{"status": "not_built","message": "Frontend production build (WebDistDir) not found.","hint": "Run: cd client_v2/web && npm run build","webDistDir": webDistDir,"apiStatus": "/api/status","wsEndpoint": "/ws",})}
func sanitizeURLPath(raw string) string{normalized:=strings.ReplaceAll(raw,"\\","/")
if !strings.HasPrefix(normalized,"/"){normalized="/" + normalized}
return path.Clean(normalized)}
func isReservedPrefix(cleanPath string) bool{for _,p:=range []string{"/ws","/api","/models","/textures","/basis"}{if cleanPath==p||strings.HasPrefix(cleanPath,p+"/"){return true}}
return false}
func dirExists(dir string) bool{if dir==""{return false}
st,err:=os.Stat(dir)
return err==nil&&st.IsDir()}
func openRegularFile(fs http.FileSystem,cleanPath string) (http.File,os.FileInfo,bool){f,err:=fs.Open(cleanPath)
if err!=nil{return nil,nil,false}
info,err:=f.Stat()
if err!=nil||info.IsDir(){_=f.Close()
return nil,nil,false}
return f,info,true}
func buildETag(info os.FileInfo) string{return fmt.Sprintf(`"%x-%x"`,info.ModTime().UnixNano(),info.Size())}
```
### `server_v2/internal/transport/static_test.go` | 5621B | 2026-12-04 00:21:46
```go
package transport
import ("encoding/json"
"net/http"
"net/http/httptest"
"os"
"path/filepath"
"strings"
"testing")
func setupStaticTestDirs(t *testing.T) (string,string){t.Helper()
tmp:=t.TempDir()
pubDir:=filepath.Join(tmp,"public")
distDir:=filepath.Join(tmp,"dist")
files:=map[string]string{filepath.Join(pubDir,"models","dino","trex.glb"): "glTF-binary-payload-0123456789",filepath.Join(pubDir,"textures","ground.ktx2"): "ktx2-payload",filepath.Join(pubDir,"basis","basis_transcoder.wasm"): "wasm-payload",filepath.Join(pubDir,"basis","basis_transcoder.js"): "console.log('basis');",filepath.Join(pubDir,"basis","helper.mjs"): "export const x = 1;",filepath.Join(distDir,"index.html"): "<!doctype html><html><body>Dino</body></html>",filepath.Join(distDir,"assets","index-hash123.js"): "console.log('app');",}
for p,content:=range files{if err:=os.MkdirAll(filepath.Dir(p),0o755);err!=nil{t.Fatal(err)}
if err:=os.WriteFile(p,[]byte(content),0o644);err!=nil{t.Fatal(err)}}
return pubDir,distDir}
func TestStaticPublicAssetsHeadersRangeAndDirBlock(t *testing.T){pubDir,distDir:=setupStaticTestDirs(t)
mux:=http.NewServeMux()
RegisterStaticRoutes(mux,pubDir,distDir)
cases:=[]struct{path string
wantCT string
wantImmutable bool}{{"/models/dino/trex.glb","model/gltf-binary",true},{"/textures/ground.ktx2","image/ktx2",true},{"/basis/basis_transcoder.wasm","application/wasm",true},{"/basis/basis_transcoder.js","application/javascript; charset=utf-8",true},{"/basis/helper.mjs","application/javascript; charset=utf-8",true},}
for _,tc:=range cases{req:=httptest.NewRequest(http.MethodGet,tc.path,nil)
rec:=httptest.NewRecorder()
mux.ServeHTTP(rec,req)
if rec.Code!=http.StatusOK{t.Fatalf("%s: expected 200, got %d",tc.path,rec.Code)}
if got:=rec.Header().Get("Content-Type");got!=tc.wantCT{t.Fatalf("%s: expected Content-Type %q, got %q",tc.path,tc.wantCT,got)}
if got:=rec.Header().Get("Cache-Control");tc.wantImmutable&&got!=immutableCacheControl{t.Fatalf("%s: expected Cache-Control %q, got %q",tc.path,immutableCacheControl,got)}
if got:=rec.Header().Get("Access-Control-Allow-Origin");got!="*"{t.Fatalf("%s: expected ACAO *, got %q",tc.path,got)}
if rec.Header().Get("ETag")==""{t.Fatalf("%s: expected non-empty ETag",tc.path)}}
// Range request test
rangeReq:=httptest.NewRequest(http.MethodGet,"/models/dino/trex.glb",nil)
rangeReq.Header.Set("Range","bytes=0-3")
rangeRec:=httptest.NewRecorder()
mux.ServeHTTP(rangeRec,rangeReq)
if rangeRec.Code!=http.StatusPartialContent||rangeRec.Body.String()!="glTF"{t.Fatalf("range failed: code=%d body=%q",rangeRec.Code,rangeRec.Body.String())}
// Block directory listing
for _,dirPath:=range []string{"/models/","/models/dino/","/textures/","/basis/"}{req:=httptest.NewRequest(http.MethodGet,dirPath,nil)
rec:=httptest.NewRecorder()
mux.ServeHTTP(rec,req)
if rec.Code==http.StatusOK||strings.Contains(rec.Body.String(),"trex.glb"){t.Fatalf("%s: expected directory listing blocked, got code=%d",dirPath,rec.Code)}}}
func TestStaticWebDistCacheSPAAndMissingDist(t *testing.T){pubDir,distDir:=setupStaticTestDirs(t)
mux:=http.NewServeMux()
mux.HandleFunc("/api/status",func(w http.ResponseWriter,r *http.Request){_,_=w.Write([]byte(`{"status":"ok"}`))})
RegisterStaticRoutes(mux,pubDir,distDir)
// Root index.html -> no-cache
rec:=httptest.NewRecorder()
mux.ServeHTTP(rec,httptest.NewRequest(http.MethodGet,"/",nil))
if rec.Code!=http.StatusOK||rec.Header().Get("Cache-Control")!="no-cache"{t.Fatalf("/: code=%d cache=%q",rec.Code,rec.Header().Get("Cache-Control"))}
// Hashed asset -> immutable
assetRec:=httptest.NewRecorder()
mux.ServeHTTP(assetRec,httptest.NewRequest(http.MethodGet,"/assets/index-hash123.js",nil))
if assetRec.Code!=http.StatusOK||assetRec.Header().Get("Cache-Control")!=immutableCacheControl{t.Fatalf("/assets: code=%d cache=%q",assetRec.Code,assetRec.Header().Get("Cache-Control"))}
// SPA fallback
spaRec:=httptest.NewRecorder()
mux.ServeHTTP(spaRec,httptest.NewRequest(http.MethodGet,"/lobby/room1",nil))
if spaRec.Code!=http.StatusOK||!strings.Contains(spaRec.Body.String(),"Dino"){t.Fatalf("SPA fallback failed: code=%d body=%q",spaRec.Code,spaRec.Body.String())}
// Reserved paths must not fallback to index.html
for _,p:=range []string{"/ws","/api/unknown","/models/missing.glb"}{rRec:=httptest.NewRecorder()
mux.ServeHTTP(rRec,httptest.NewRequest(http.MethodGet,p,nil))
if rRec.Code!=http.StatusNotFound{t.Fatalf("%s: expected 404, got %d",p,rRec.Code)}}
// Missing WebDistDir returns status JSON with npm run build hint
missingMux:=http.NewServeMux()
RegisterStaticRoutes(missingMux,pubDir,filepath.Join(t.TempDir(),"does-not-exist"))
mRec:=httptest.NewRecorder()
missingMux.ServeHTTP(mRec,httptest.NewRequest(http.MethodGet,"/",nil))
if mRec.Code!=http.StatusOK{t.Fatalf("missing dist expected 200 JSON, got %d",mRec.Code)}
var payload map[string]string
if err:=json.Unmarshal(mRec.Body.Bytes(),&payload);err!=nil{t.Fatalf("invalid JSON: %v",err)}
if !strings.Contains(payload["hint"],"npm run build"){t.Fatalf("expected npm run build hint, got %+v",payload)}}
```
### `server_v2/internal/world/biome.go` | 5173B | 2026-12-04 01:17:07
```go
package world
import "math"
type BiomeId uint8
const (BiomePlains BiomeId=0
BiomePineForest BiomeId=1
BiomeSwamp BiomeId=2
BiomeDesert BiomeId=3
BiomeHighlands BiomeId=4)
type BiomeSample struct{ID BiomeId
Weights [4]float32 // [Grass/Plains, Forest/Mud, Sand/Desert, Rock/Highlands]
Color [3]float32}
type biomeEval struct{sample BiomeSample
continentalness float64
rawWeights [5]float64}
var biomePalette=[5][3]float32{{0.48,0.67,0.38}, // Plains
{0.32,0.52,0.33}, // PineForest
{0.33,0.43,0.27}, // Swamp
{0.82,0.71,0.46}, // Desert
{0.52,0.55,0.58}, // Highlands
}
func evaluateBiome(x,z float64,seed uint64) biomeEval{distOrigin:=math.Sqrt(x*x + z*z)
rawC:=Fbm2D(x*0.0012,z*0.0012,seed^0x243f6a8885a308d3,3,2.0,0.5)
t:=Fbm2D(x*0.00095+19.7,z*0.00095-13.3,seed^0x13198a2e03707344,3,2.0,0.5)
m:=Fbm2D(x*0.00105-29.1,z*0.00105+23.9,seed^0xa4093822299f31d0,3,2.0,0.5)
c:=rawC
if distOrigin < 200.0{originBlend:=1.0 - Smoothstep(45.0,200.0,distOrigin)
safeC:=Clamp(rawC,-0.06,0.14)
c=rawC* (1.0-originBlend) + safeC*originBlend}
sHigh:=Smoothstep(0.12,0.32,c) * 1.85
lowland:=1.0 - Smoothstep(0.14,0.34,c)
sSwamp:=(1.0 - Smoothstep(-0.02,0.16,c)) * Smoothstep(-0.04,0.16,m) * lowland * 1.35
sDesert:=Smoothstep(-0.02,0.18,t) * (1.0 - Smoothstep(-0.14,0.08,m)) * lowland * 1.35
sForest:=(1.0 - Smoothstep(0.02,0.24,t)) * Smoothstep(-0.12,0.12,m) * lowland * 1.25
tAbs:=t
if tAbs < 0.0{tAbs=-tAbs}
mAbs:=m
if mAbs < 0.0{mAbs=-mAbs}
sPlains:=(0.32 + 0.36* (1.0-Clamp01(tAbs*1.5))* (1.0-Clamp01(mAbs*1.5))) * lowland
raw:=[5]float64{sPlains * sPlains,sForest * sForest,sSwamp * sSwamp,sDesert * sDesert,sHigh * sHigh,}
sum:=raw[0] + raw[1] + raw[2] + raw[3] + raw[4]
var bw [5]float64
if sum<=1e-12{bw[0]=1.0} else{inv:=1.0 / sum
for i:=0;i < 5;i++{bw[i]=raw[i] * inv}}
bestIdx:=0
bestW:=bw[0]
for i:=1;i < 5;i++{if bw[i] > bestW{bestW=bw[i]
bestIdx=i}}
w0:=float32(bw[0] + 0.30*bw[1])
w1:=float32(0.70*bw[1] + bw[2])
w2:=float32(bw[3])
w3:=float32(bw[4])
wSum:=w0 + w1 + w2 + w3
if wSum > 0.0{invW:=1.0 / wSum
w0*=invW
w1*=invW
w2*=invW
w3*=invW} else{w0=1.0}
var col [3]float32
for i:=0;i < 5;i++{wi:=float32(bw[i])
col[0]+=biomePalette[i][0] * wi
col[1]+=biomePalette[i][1] * wi
col[2]+=biomePalette[i][2] * wi}
return biomeEval{sample: BiomeSample{ID: BiomeId(bestIdx),Weights: [4]float32{w0,w1,w2,w3},Color: col,},continentalness: c,rawWeights: bw,}}
func SampleBiomeSeeded(x,z float64,seed uint64) BiomeSample{return evaluateBiome(x,z,seed).sample}
// GetTerrainHeightSeeded sinh độ cao địa hình vô hạn đồng bộ tuyệt đối Go <-> Rust.
func GetTerrainHeightSeeded(x,z float64,seed uint64,waterLevel float64) float64{ev:=evaluateBiome(x,z,seed)
c:=ev.continentalness
bw:=ev.rawWeights
distOrigin:=math.Sqrt(x*x + z*z)
seaBlend:=1.0 - Smoothstep(-0.38,-0.14,c)
landRise:=Smoothstep(-0.14,0.25,c) * 7.5
highRise:=Smoothstep(0.18,0.55,c) * 20.0
contH:=0.9 - seaBlend*6.5 + landRise + highRise
rNoise:=Fbm2D(x*0.0016+7.1,z*0.0016-4.9,seed^0x517cc1b727220a95,2,2.0,0.5)
if rNoise < 0.0{rNoise=-rNoise}
riverFadeOrigin:=Smoothstep(45.0,90.0,distOrigin)
riverFactor:=(1.0 - Smoothstep(0.015,0.068,rNoise)) * (1.0 - Smoothstep(0.14,0.28,c)) * riverFadeOrigin
if riverFactor > 0.0{riverBed:=waterLevel - 1.65
if contH > riverBed{contH=contH* (1.0-riverFactor) + riverBed*riverFactor}}
detail:=Fbm2D(x*0.014,z*0.014,seed^0x9b05688c2b3e6c1f,3,2.0,0.5)
micro:=Noise2D(x*0.045,z*0.045,seed^0x1f83d9abfb41bd6b)
ridge:=Ridged2D(x*0.0085,z*0.0085,seed^0x5be0cd19137e2179,3,2.0,0.5)
relief:=bw[0]* (detail*1.6+micro*0.25) + bw[1]* (detail*4.8+ridge*3.2+micro*0.45) + bw[2]* (detail*1.35+micro*0.35) + bw[3]* (detail*3.8+ridge*4.5+micro*0.30) + bw[4]* (detail*6.0+ridge*24.0+micro*0.80)
swampWeight:=bw[2]
baseH:=contH* (1.0-swampWeight*0.60) + (waterLevel+0.15)*swampWeight*0.60
dampen:=0.50 + 0.50*Smoothstep(-2.0,0.5,baseH)
h:=baseH + relief*dampen* (1.0-riverFactor*0.75)
if distOrigin < 45.0{tSpawn:=Clamp01(distOrigin / 45.0)
sSpawn:=tSpawn * tSpawn * (3.0 - 2.0*tSpawn)
h=0.8* (1.0-sSpawn) + h*sSpawn}
return h}
func IsUnderWaterSeeded(x,z float64,seed uint64,waterLevel float64) bool{return GetTerrainHeightSeeded(x,z,seed,waterLevel) < waterLevel-0.05}
func IsNearWaterSeeded(x,z float64,seed uint64,waterLevel float64) bool{return GetTerrainHeightSeeded(x,z,seed,waterLevel) < waterLevel||GetTerrainHeightSeeded(x+5.0,z,seed,waterLevel) < waterLevel||GetTerrainHeightSeeded(x-5.0,z,seed,waterLevel) < waterLevel||GetTerrainHeightSeeded(x,z+5.0,seed,waterLevel) < waterLevel||GetTerrainHeightSeeded(x,z-5.0,seed,waterLevel) < waterLevel}
```
### `server_v2/internal/world/chunk_props.go` | 8700B | 2026-12-04 23:00:25
```go
package world
import ("math"
"dino-server-v2/internal/domain")
const chunkSubGrid=8
type RockObstacle struct{X float64
Z float64
Radius float64
BaseY float64
TopY float64
GroundY float64
IsTree bool}
type chunkFootprint struct{hCenter float64
hMin float64
hMax float64}
var (spruceScales=[5]float64{0.95,1.45,2.25,3.20,4.25}
pineScales=[4]float64{3.2,5.8,9.4,13.0}
spruceTrunks=[3][3]float64{{0.0,0.0,0.38},{-0.48,3.145,0.30},{0.0,5.07,0.17},}
pineTrunks=[3][3]float64{{-0.956,-0.014,0.08},{0.044,-0.024,0.08},{1.039,-0.024,0.08},})
func sampleTerrainMesh4m(x,z float64,seed uint64,waterLevel,chunkSize float64) float64{cs:=chunkSize
if cs<=0{cs=64.0}
cell:=cs / 16.0
gx:=math.Floor(x / cell)
gz:=math.Floor(z / cell)
u:=x/cell - gx
v:=z/cell - gz
x0:=gx * cell
x1:=x0 + cell
z0:=gz * cell
z1:=z0 + cell
hD:=GetTerrainHeightSeeded(x1,z0,seed,waterLevel)
hB:=GetTerrainHeightSeeded(x0,z1,seed,waterLevel)
if u+v<=1.0{hA:=GetTerrainHeightSeeded(x0,z0,seed,waterLevel)
return hA + u* (hD-hA) + v* (hB-hA)}
hC:=GetTerrainHeightSeeded(x1,z1,seed,waterLevel)
return hC + (1.0-u)* (hB-hC) + (1.0-v)* (hD-hC)}
func validateAndAppendTreeTrunks(obstacles []RockObstacle,x,z,scale,maxY,maxSpread float64,isSwamp bool,cfg domain.WorldConfig,r2,r3,r4 uint64,trunks [3][3]float64,) []RockObstacle{yaw:=float64(float32(HashToFloat01(r2) * 2.0 * math.Pi))
pitch:=float64(float32(int(r3%5)-2) * 0.01)
roll:=float64(float32(int(r4%3)-1) * 0.01)
sY,cY:=math.Sincos(yaw)
sX,cX:=math.Sincos(pitch)
sZ,cZ:=math.Sincos(roll)
m0:=(cY*cZ + sY*sX*sZ) * scale
m2:=(-sY*cZ + cY*sX*sZ) * scale
m8:=(sY * cX) * scale
m10:=(cY * cX) * scale
waterClearance:=cfg.WaterLevel + 0.22
if isSwamp{waterClearance=cfg.WaterLevel + 0.05}
minAll:=math.Inf(1)
maxEff:=math.Inf(-1)
var trunkCoords [3][3]float64
for idx,t:=range trunks{tx:=x + t[0]*m0 + t[1]*m8
tz:=z + t[0]*m2 + t[1]*m10
hRaw:=GetTerrainHeightSeeded(tx,tz,cfg.WorldSeed,cfg.WaterLevel)
hMesh:=sampleTerrainMesh4m(tx,tz,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
hEff:=math.Min(hRaw,hMesh)
h1:=sampleTerrainMesh4m(tx-1.2,tz,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
h2:=sampleTerrainMesh4m(tx+1.2,tz,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
h3:=sampleTerrainMesh4m(tx,tz-1.2,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
h4:=sampleTerrainMesh4m(tx,tz+1.2,cfg.WorldSeed,cfg.WaterLevel,cfg.ChunkSize)
trunkMinH:=math.Min(hEff,math.Min(math.Min(h1,h2),math.Min(h3,h4)))
if trunkMinH < waterClearance||hEff > maxY{return obstacles}
if !isSwamp{if IsUnderWaterSeeded(tx-2.5,tz,cfg.WorldSeed,cfg.WaterLevel)||IsUnderWaterSeeded(tx+2.5,tz,cfg.WorldSeed,cfg.WaterLevel)||IsUnderWaterSeeded(tx,tz-2.5,cfg.WorldSeed,cfg.WaterLevel)||IsUnderWaterSeeded(tx,tz+2.5,cfg.WorldSeed,cfg.WaterLevel){return obstacles}}
if trunkMinH < minAll{minAll=trunkMinH}
if hEff > maxEff{maxEff=hEff}
r:=t[2] * scale
if r < 0.22{r=0.22}
trunkCoords[idx]=[3]float64{tx,tz,r}}
if maxEff-minAll > maxSpread{return obstacles}
for _,tc:=range trunkCoords{obstacles=append(obstacles,RockObstacle{X: tc[0],Z: tc[1],Radius: tc[2],BaseY: minAll,TopY: minAll + 25.0,GroundY: minAll,IsTree: true,})}
return obstacles}
func sampleChunkFootprint(x,z,r float64,seed uint64,waterLevel float64) chunkFootprint{if r < 0.6{r=0.6}
hc:=GetTerrainHeightSeeded(x,z,seed,waterLevel)
hl:=GetTerrainHeightSeeded(x-r,z,seed,waterLevel)
hr:=GetTerrainHeightSeeded(x+r,z,seed,waterLevel)
hd:=GetTerrainHeightSeeded(x,z-r,seed,waterLevel)
hu:=GetTerrainHeightSeeded(x,z+r,seed,waterLevel)
minH:=hc
if hl < minH{minH=hl}
if hr < minH{minH=hr}
if hd < minH{minH=hd}
if hu < minH{minH=hu}
maxH:=hc
if hl > maxH{maxH=hl}
if hr > maxH{maxH=hr}
if hd > maxH{maxH=hd}
if hu > maxH{maxH=hu}
return chunkFootprint{hCenter: hc,hMin: minH,hMax: maxH}}
func biomePropProbs(b BiomeId) (rockProb,spruceProb,pineProb float64){switch b{case BiomePineForest:return 0.07,0.16,0.12
case BiomeSwamp:return 0.03,0.04,0.06
case BiomeDesert:return 0.17,0.00,0.008
case BiomeHighlands:return 0.21,0.05,0.03
default: // BiomePlains
return 0.05,0.03,0.02}}
// GenerateChunkObstacles sinh vật cản đá & cây xác định 100% cho chunk (cx, cz), khớp tuyệt đối với Rust WASM.
func GenerateChunkObstacles(cx,cz int64,cfg domain.WorldConfig) []RockObstacle{chunkSize:=cfg.ChunkSize
if chunkSize<=0{chunkSize=64.0}
cellSize:=chunkSize / float64(chunkSubGrid)
originX:=float64(cx) * chunkSize
originZ:=float64(cz) * chunkSize
chunkSeed:=Hash2D(cx,cz,cfg.WorldSeed)
obstacles:=make([]RockObstacle,0,16)
for gz:=0;gz < chunkSubGrid;gz++{for gx:=0;gx < chunkSubGrid;gx++{cellSeed:=Hash2D(int64(gx),int64(gz),chunkSeed)
jx:=HashToFloat01(SplitMix64(cellSeed ^ 0x1111111111111111))
jz:=HashToFloat01(SplitMix64(cellSeed ^ 0x2222222222222222))
x:=originX + (float64(gx)+0.12+jx*0.76)*cellSize
z:=originZ + (float64(gz)+0.12+jz*0.76)*cellSize
// Giữ vùng lõi spawn 16m quanh (0,0) thông thoáng
if x*x+z*z < 16.0*16.0{continue}
biome:=SampleBiomeSeeded(x,z,cfg.WorldSeed)
rockProb,spruceProb,pineProb:=biomePropProbs(biome.ID)
roleRoll:=HashToFloat01(SplitMix64(cellSeed ^ 0x3333333333333333))
r1:=SplitMix64(cellSeed ^ 0x4444444444444444)
r2:=SplitMix64(cellSeed ^ 0x5555555555555555)
r3:=SplitMix64(cellSeed ^ 0x6666666666666666)
r4:=SplitMix64(cellSeed ^ 0x7777777777777777)
if roleRoll < rockProb{maxY:=24.0
sizeBoost:=1.0
if biome.ID==BiomeDesert{sizeBoost=1.25} else if biome.ID==BiomeHighlands{maxY=36.0
sizeBoost=1.18}
hCenter:=GetTerrainHeightSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel)
if hCenter < cfg.WaterLevel-0.10||hCenter > maxY{continue}
rx:=(1.15 + HashToFloat01(r1)*2.15) * sizeBoost
ry:=(0.75 + HashToFloat01(r2)*2.25) * sizeBoost
rz:=(1.15 + HashToFloat01(r3)*2.20) * sizeBoost
maxXZ:=rx
if rz > maxXZ{maxXZ=rz}
fp:=sampleChunkFootprint(x,z,maxXZ*0.65,cfg.WorldSeed,cfg.WaterLevel)
if fp.hMax-fp.hMin > ry*0.55+0.25{continue}
baseY:=fp.hMin
if fp.hCenter-ry*0.32 > baseY{baseY=fp.hCenter - ry*0.32}
baseY-=ry * 0.12
topY:=baseY + ry
if topY-fp.hCenter < 0.35{continue}
obstacles=append(obstacles,RockObstacle{X: x,Z: z,Radius: maxXZ * 0.86,BaseY: baseY,TopY: topY,GroundY: fp.hCenter,IsTree: false,})
continue}
if roleRoll < rockProb+spruceProb{if biome.ID==BiomeSwamp{if IsUnderWaterSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel){continue}} else if IsNearWaterSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel){continue}
s:=spruceScales[int(r1%5)]
fp:=sampleChunkFootprint(x,z,s*0.6,cfg.WorldSeed,cfg.WaterLevel)
maxY:=23.0
if biome.ID==BiomeHighlands{maxY=18.0}
if fp.hCenter < cfg.WaterLevel+0.15||fp.hCenter > maxY{continue}
if fp.hMax-fp.hMin > 2.8+s*0.15{continue}
obstacles=validateAndAppendTreeTrunks(obstacles,x,z,s,maxY,0.85,biome.ID==BiomeSwamp,cfg,r2,r3,r4,spruceTrunks,)
continue}
if roleRoll < rockProb+spruceProb+pineProb{if biome.ID==BiomeSwamp{if IsUnderWaterSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel){continue}} else if IsNearWaterSeeded(x,z,cfg.WorldSeed,cfg.WaterLevel){continue}
s:=pineScales[int(r1%4)]
fp:=sampleChunkFootprint(x,z,s*0.18,cfg.WorldSeed,cfg.WaterLevel)
maxY:=22.0
if biome.ID==BiomeHighlands{maxY=17.5}
if fp.hCenter < cfg.WaterLevel+0.15||fp.hCenter > maxY{continue}
if fp.hMax-fp.hMin > 2.6+s*0.05{continue}
obstacles=validateAndAppendTreeTrunks(obstacles,x,z,s,maxY,0.65,biome.ID==BiomeSwamp,cfg,r2,r3,r4,pineTrunks,)}}}
return obstacles}
```
### `server_v2/internal/world/noise.go` | 3779B | 2026-12-04 01:16:18
```go
package world
import "math"
const invTwoPow53=1.0 / 9007199254740992.0
const sqrt2=1.4142135623730951
// Bảng 16 vector gradient đơn vị cố định (float64) để đảm bảo đồng bộ tuyệt đối 100% giữa Go và Rust.
var grad2Table=[16][2]float64{{1.0,0.0},{0.9238795325112867,0.3826834323650898},{0.7071067811865476,0.7071067811865476},{0.3826834323650898,0.9238795325112867},{0.0,1.0},{-0.3826834323650898,0.9238795323650897},{-0.7071067811865476,0.7071067811865476},{-0.9238795325112867,0.3826834323650898},{-1.0,0.0},{-0.9238795325112867,-0.3826834323650898},{-0.7071067811865476,-0.7071067811865476},{-0.3826834323650898,-0.9238795323650897},{0.0,-1.0},{0.3826834323650898,-0.9238795323650897},{0.7071067811865476,-0.7071067811865476},{0.9238795325112867,-0.3826834323650898},}
func Clamp(v,minV,maxV float64) float64{if v < minV{return minV}
if v > maxV{return maxV}
return v}
func Clamp01(v float64) float64{return Clamp(v,0.0,1.0)}
func Smoothstep(edge0,edge1,x float64) float64{if edge1<=edge0{if x < edge0{return 0.0}
return 1.0}
t:=Clamp01((x - edge0) / (edge1 - edge0))
return t * t * (3.0 - 2.0*t)}
// SplitMix64 trộn bit xác định chuẩn 64-bit giống hệt Rust.
func SplitMix64(z uint64) uint64{z=(z ^ (z > > 30)) * 0xbf58476d1ce4e5b9
z=(z ^ (z > > 27)) * 0x94d049bb133111eb
return z ^ (z > > 31)}
// Hash2D băm tọa độ nguyên (cả âm và dương lớn) + seed thành uint64 xác định.
func Hash2D(ix,iz int64,seed uint64) uint64{h:=seed ^ 0x9e3779b97f4a7c15
h=SplitMix64(h ^ uint64(ix)*0x9e3779b97f4a7c15)
h=SplitMix64(h ^ uint64(iz)*0xc2b2ae3d27d4eb4f)
return SplitMix64(h)}
func HashToFloat01(h uint64) float64{return float64(h> >11) * invTwoPow53}
func Hash2DFloat01(ix,iz int64,seed uint64) float64{return HashToFloat01(Hash2D(ix,iz,seed))}
func gradDot(ix,iz int64,dx,dz float64,seed uint64) float64{g:=grad2Table[Hash2D(ix,iz,seed)&15]
return g[0]*dx + g[1]*dz}
// Noise2D tính Gradient Noise 2D nội suy Quintic chuẩn IEEE-754.
func Noise2D(x,z float64,seed uint64) float64{fx:=math.Floor(x)
fz:=math.Floor(z)
ix:=int64(fx)
iz:=int64(fz)
tx:=x - fx
tz:=z - fz
u:=tx * tx * tx * (tx* (tx*6.0-15.0) + 10.0)
v:=tz * tz * tz * (tz* (tz*6.0-15.0) + 10.0)
n00:=gradDot(ix,iz,tx,tz,seed)
n10:=gradDot(ix+1,iz,tx-1.0,tz,seed)
n01:=gradDot(ix,iz+1,tx,tz-1.0,seed)
n11:=gradDot(ix+1,iz+1,tx-1.0,tz-1.0,seed)
nx0:=n00 + u* (n10-n00)
nx1:=n01 + u* (n11-n01)
return (nx0 + v* (nx1-nx0)) * sqrt2}
// Fbm2D tính Fractal Brownian Motion chuẩn hóa trong [-1, 1].
func Fbm2D(x,z float64,seed uint64,octaves int,lacunarity,gain float64) float64{sum:=0.0
amp:=1.0
freq:=1.0
norm:=0.0
for i:=0;i < octaves;i++{octSeed:=seed + uint64(i)*0x9e3779b97f4a7c15
sum+=Noise2D(x*freq,z*freq,octSeed) * amp
norm+=amp
amp*=gain
freq*=lacunarity}
if norm<=0.0{return 0.0}
return sum / norm}
// Ridged2D tính Ridged Multifractal Noise tạo sống núi sắc nét trong [0, 1].
func Ridged2D(x,z float64,seed uint64,octaves int,lacunarity,gain float64) float64{sum:=0.0
amp:=0.5
freq:=1.0
weight:=1.0
norm:=0.0
for i:=0;i < octaves;i++{octSeed:=seed + uint64(i)*0xbf58476d1ce4e5b9
n:=Noise2D(x*freq,z*freq,octSeed)
if n < 0.0{n=-n}
signal:=1.0 - n
if signal < 0.0{signal=0.0}
signal=signal * signal * weight
weight=Clamp01(signal * 1.8)
sum+=signal * amp
norm+=amp
amp*=gain
freq*=lacunarity}
if norm<=0.0{return 0.0}
return Clamp01(sum / norm)}
```
### `server_v2/internal/world/obstacles.go` | 3830B | 2026-12-04 22:26:39
```go
package world
import ("container/list"
"math"
"sync")
const defaultChunkCacheCap=512
type ChunkCoord struct{CX int64
CZ int64}
type chunkCacheEntry struct{key ChunkCoord
obstacles []RockObstacle}
type chunkLRUCache struct{mu sync.RWMutex
cap int
items map[ChunkCoord]*list.Element
order *list.List}
func newChunkLRUCache(capacity int) *chunkLRUCache{if capacity < 1{capacity=defaultChunkCacheCap}
return &chunkLRUCache{cap: capacity,items: make(map[ChunkCoord]*list.Element,capacity),order: list.New(),}}
func (c *chunkLRUCache) len() int{c.mu.RLock()
defer c.mu.RUnlock()
return len(c.items)}
func (c *chunkLRUCache) getOrBuild(key ChunkCoord,buildFn func() []RockObstacle) []RockObstacle{c.mu.RLock()
if elem,ok:=c.items[key];ok{obs:=elem.Value.(*chunkCacheEntry).obstacles
isFront:=elem==c.order.Front()
c.mu.RUnlock()
if isFront{return obs}
c.mu.Lock()
if elem2,ok2:=c.items[key];ok2{c.order.MoveToFront(elem2)
obs=elem2.Value.(*chunkCacheEntry).obstacles
c.mu.Unlock()
return obs}
c.mu.Unlock()} else{c.mu.RUnlock()}
built:=buildFn()
c.mu.Lock()
defer c.mu.Unlock()
if elem,ok:=c.items[key];ok{c.order.MoveToFront(elem)
return elem.Value.(*chunkCacheEntry).obstacles}
entry:=&chunkCacheEntry{key: key,obstacles: built}
elem:=c.order.PushFront(entry)
c.items[key]=elem
if c.order.Len() > c.cap{tail:=c.order.Back()
if tail!=nil{evicted:=c.order.Remove(tail).(*chunkCacheEntry)
delete(c.items,evicted.key)}}
return built}
func (w *World) getChunkObstacles(cx,cz int64) []RockObstacle{key:=ChunkCoord{CX: cx,CZ: cz}
return w.chunkCache.getOrBuild(key,func() []RockObstacle{return GenerateChunkObstacles(cx,cz,w.Cfg)})}
func (w *World) ResolveObstacleCollision(x,z,entityRadius float64) (float64,float64){rx,rz,_:=w.ResolveObstacleCollision3D(x,z,entityRadius,0.0)
return rx,rz}
// ResolveObstacleCollision3D tra cứu tối đa 3x3 chunk từ LRU cache và hỗ trợ bước lên vòm đá <= stepHeight.
func (w *World) ResolveObstacleCollision3D(x,z,entityRadius,stepHeight float64) (float64,float64,float64){limit:=w.worldClampLimit()
cs:=w.chunkSize()
cx:=int64(math.Floor(x / cs))
cz:=int64(math.Floor(z / cs))
baseGround:=w.GetEntityGroundHeight(x,z)
supportY:=math.Inf(-1)
var grid [9][]RockObstacle
idx:=0
for dz:=int64(-1);dz<=1;dz++{for dx:=int64(-1);dx<=1;dx++{grid[idx]=w.getChunkObstacles(cx+dx,cz+dz)
idx++}}
for pass:=0;pass < 3;pass++{for _,obstacles:=range grid{for i:=range obstacles{rock:=&obstacles[i]
odx:=x - rock.X
odz:=z - rock.Z
distSq:=odx*odx + odz*odz
if !rock.IsTree&&stepHeight > 0{protrusion:=math.Max(0.0,rock.TopY-math.Max(baseGround,rock.GroundY))
if protrusion<=stepHeight{if pass==0{walkR:=rock.Radius + entityRadius*0.35
walkRSq:=walkR * walkR
if distSq < walkRSq{t:=clamp(1.0-distSq/walkRSq,0.0,1.0)
rockH:=math.Max(0.0,rock.TopY-rock.BaseY)
surfaceY:=rock.BaseY + rockH*math.Sqrt(t)
if surfaceY > supportY{supportY=surfaceY}}}
continue}}
minDist:=rock.Radius + entityRadius
if distSq < minDist*minDist{if distSq < 0.000001{x+=minDist} else{dist:=math.Sqrt(distSq)
push:=minDist - dist
x+=(odx / dist) * push
z+=(odz / dist) * push}}}}}
rx:=clamp(x,-limit,limit)
rz:=clamp(z,-limit,limit)
finalY:=math.Max(w.GetEntityGroundHeight(rx,rz),supportY)
return rx,rz,finalY}
```
### `server_v2/internal/world/spawner.go` | 6519B | 2026-12-04 15:09:10
```go
package world
import ("fmt"
"math"
"math/rand"
"time"
"dino-server-v2/internal/domain")
const (dynPlantLocalRadius=160.0
dynPlantLocalRadiusSq=dynPlantLocalRadius * dynPlantLocalRadius
dynPlantSpawnMinR=40.0
dynPlantSpawnMaxR=150.0
dynPlantDespawnRadius=240.0
dynPlantDespawnRadiusSq=dynPlantDespawnRadius * dynPlantDespawnRadius
dynPlantMaxServer=120
dynPlantMaxHeight=18.0
dynPlantMinSpacingSq=6.0 * 6.0)
func (w *World) CreateInitialPlants() map[string]*domain.WorldFood{if w.Cfg.InfiniteWorld{return make(map[string]*domain.WorldFood)}
count:=w.Cfg.InitialPlantCount
if count<=0{count=24}
foods:=make(map[string]*domain.WorldFood,count)
for i:=0;i < count;i++{angle:=float64(i) * 2.3999632
dist:=35.0 + math.Mod(float64(i)*31.7,310.0)
x:=math.Cos(angle) * dist
z:=math.Sin(angle) * dist
if w.IsNearWater(x,z)||w.GetTerrainHeight(x,z) > 20.0{x=math.Cos(angle) * 48.0
z=math.Sin(angle) * 48.0}
id:=fmt.Sprintf("plant-%d",i+1)
foods[id]=&domain.WorldFood{ID: id,Type: "plant",X: math.Round(x*100) / 100,Z: math.Round(z*100) / 100,Amount: 100,MaxAmount: 100,ExpiresAt: 0,}}
return foods}
func (w *World) CreateCarcass(targetID string,x,z float64,now time.Time) *domain.WorldFood{return &domain.WorldFood{ID: fmt.Sprintf("meat-%d-%s",now.UnixNano(),targetID),Type: "meat",X: math.Round(x*100) / 100,Z: math.Round(z*100) / 100,Amount: 100,MaxAmount: 100,ExpiresAt: now.Add(120 * time.Second).Unix(),}}
func (w *World) PickSafeRespawn(minR,maxR,entityRadius float64) (float64,float64,float64){return w.PickSafeRespawnAround(0.0,0.0,minR,maxR,entityRadius)}
func (w *World) PickSafeRespawnAround(anchorX,anchorZ,minR,maxR,entityRadius float64) (float64,float64,float64){if math.IsNaN(anchorX)||math.IsInf(anchorX,0)||math.IsNaN(anchorZ)||math.IsInf(anchorZ,0){anchorX,anchorZ=0.0,0.0}
span:=maxR - minR
if span<=0{span=85.0}
for attempt:=0;attempt < 24;attempt++{angle:=rand.Float64() * 2 * math.Pi
r:=minR + rand.Float64()*span
rx,rz:=w.ResolveObstacleCollision(anchorX+math.Cos(angle)*r,anchorZ+math.Sin(angle)*r,entityRadius)
if w.IsUnderWater(rx,rz)||w.GetTerrainHeight(rx,rz)>=22.0{continue}
if attempt < 14&&w.IsNearWater(rx,rz){continue}
return rx,w.GetEntityGroundHeight(rx,rz),rz}
if anchorX!=0.0||anchorZ!=0.0{return w.PickSafeRespawnAround(0.0,0.0,minR,maxR,entityRadius)}
rx,rz:=w.ResolveObstacleCollision(0.0,0.0,entityRadius)
return rx,w.GetEntityGroundHeight(rx,rz),rz}
// MaintainDynamicPlants sinh bụi quả quanh người chơi sống và dọn bụi quả vượt quá 240m.
func (w *World) MaintainDynamicPlants(foods map[string]*domain.WorldFood,humans []*domain.Entity,livingHumans []*domain.Entity,plantSeq *uint64,) bool{if !w.Cfg.InfiniteWorld{return false}
dirty:=false
totalPlants:=0
for id,f:=range foods{if f.Type!="plant"{continue}
keep:=false
for _,h:=range humans{dx:=f.X - h.X
dz:=f.Z - h.Z
if dx*dx+dz*dz<=dynPlantDespawnRadiusSq{keep=true
break}}
if !keep{delete(foods,id)
dirty=true
continue}
totalPlants++}
if len(livingHumans)==0||totalPlants>=dynPlantMaxServer{return dirty}
for _,h:=range livingHumans{if totalPlants>=dynPlantMaxServer{break}
target:=plantTargetForBiome(w.SampleBiome(h.X,h.Z).ID)
nearCount:=countPlantsNear(foods,h.X,h.Z,dynPlantLocalRadiusSq)
for nearCount < target&&totalPlants < dynPlantMaxServer{plant:=w.trySpawnDynamicPlantAround(h.X,h.Z,foods,plantSeq)
if plant==nil{break}
foods[plant.ID]=plant
nearCount++
totalPlants++
dirty=true}}
return dirty}
func plantTargetForBiome(b BiomeId) int{switch b{case BiomeDesert,BiomeHighlands:return 10
default:return 14}}
func biomePlantAcceptChance(b BiomeId) float64{switch b{case BiomePlains,BiomePineForest,BiomeSwamp:return 1.0
case BiomeHighlands:return 0.40
case BiomeDesert:return 0.25
default:return 0.80}}
func countPlantsNear(foods map[string]*domain.WorldFood,x,z,radiusSq float64) int{count:=0
for _,f:=range foods{if f.Type!="plant"{continue}
dx:=f.X - x
dz:=f.Z - z
if dx*dx+dz*dz<=radiusSq{count++}}
return count}
func hasNearbyFood(foods map[string]*domain.WorldFood,x,z,minSq float64) bool{for _,f:=range foods{dx:=f.X - x
dz:=f.Z - z
if dx*dx+dz*dz < minSq{return true}}
return false}
func (w *World) trySpawnDynamicPlantAround(px,pz float64,foods map[string]*domain.WorldFood,plantSeq *uint64,) *domain.WorldFood{var fallbackX,fallbackZ float64
hasFallback:=false
for attempt:=0;attempt < 10;attempt++{angle:=rand.Float64() * 2 * math.Pi
r:=dynPlantSpawnMinR + rand.Float64()* (dynPlantSpawnMaxR-dynPlantSpawnMinR)
cx:=px + math.Cos(angle)*r
cz:=pz + math.Sin(angle)*r
if w.IsUnderWater(cx,cz)||w.GetTerrainHeight(cx,cz)>=dynPlantMaxHeight{continue}
rx,rz:=w.ResolveObstacleCollision(cx,cz,1.0)
if w.IsUnderWater(rx,rz)||w.GetTerrainHeight(rx,rz)>=dynPlantMaxHeight{continue}
if hasNearbyFood(foods,rx,rz,dynPlantMinSpacingSq){continue}
prob:=biomePlantAcceptChance(w.SampleBiome(rx,rz).ID)
if rand.Float64()<=prob{return createDynamicPlant(rx,rz,plantSeq)}
if !hasFallback{fallbackX,fallbackZ=rx,rz
hasFallback=true}}
if hasFallback{return createDynamicPlant(fallbackX,fallbackZ,plantSeq)}
return nil}
func createDynamicPlant(x,z float64,plantSeq *uint64) *domain.WorldFood{*plantSeq++
return &domain.WorldFood{ID: fmt.Sprintf("plant-dyn-%d",*plantSeq),Type: "plant",X: math.Round(x*100) / 100,Z: math.Round(z*100) / 100,Amount: 100,MaxAmount: 100,ExpiresAt: 0,}}
```
### `server_v2/internal/world/spawner_test.go` | 1672B | 2026-12-04 15:09:10
```go
package world
import ("math"
"testing"
"dino-server-v2/internal/domain")
func TestMaintainDynamicPlantsAndSafeRespawnAround(t *testing.T){cfg:=testWorldConfig()
w:=NewWorld(cfg)
if initFoods:=w.CreateInitialPlants();len(initFoods)!=0{t.Fatalf("expected 0 static initial plants in InfiniteWorld, got %d",len(initFoods))}
human:=&domain.Entity{ID: "p1",IsAI: false,X: 0,Z: 0}
foods:=map[string]*domain.WorldFood{"plant-far":{ID: "plant-far",Type: "plant",X: 350,Z: 0,Amount: 100,MaxAmount: 100},"meat-keep":{ID: "meat-keep",Type: "meat",X: 350,Z: 0,Amount: 100,MaxAmount: 100},}
var seq uint64
dirty:=w.MaintainDynamicPlants(foods,[]*domain.Entity{human},[]*domain.Entity{human},&seq)
if !dirty{t.Fatal("expected dirty=true after pruning far plant and spawning near plants")}
if _,ok:=foods["plant-far"];ok{t.Fatal("expected plant >240m from all players to be removed")}
if _,ok:=foods["meat-keep"];!ok{t.Fatal("expected meat carcass not to be pruned by plant distance cleanup")}
plantCount:=0
for _,f:=range foods{if f.Type=="plant"{plantCount++
d:=math.Hypot(f.X-human.X,f.Z-human.Z)
if d > dynPlantDespawnRadius{t.Fatalf("plant %s spawned unexpectedly far: %.1fm",f.ID,d)}}}
if plantCount < 10||plantCount > 14{t.Fatalf("expected 10..14 nearby plants, got %d",plantCount)}
rx,ry,rz:=w.PickSafeRespawnAround(0,0,45.0,130.0,1.5)
if w.IsUnderWater(rx,rz)||ry>=22.0{t.Fatalf("expected safe dry respawn point, got (%.2f, %.2f, %.2f)",rx,ry,rz)}}
```
### `server_v2/internal/world/terrain.go` | 1929B | 2026-12-04 01:18:30
```go
package world
import ("math"
"dino-server-v2/internal/domain")
const infiniteWorldClamp=1_000_000.0
type World struct{Cfg domain.WorldConfig
chunkCache *chunkLRUCache}
func NewWorld(cfg domain.WorldConfig) *World{if cfg.ChunkSize<=0{cfg.ChunkSize=64.0}
if cfg.WorldSeed==0{cfg.WorldSeed=20261130}
return &World{Cfg: cfg,chunkCache: newChunkLRUCache(defaultChunkCacheCap),}}
func (w *World) WorldSeed() uint64{return w.Cfg.WorldSeed}
func (w *World) chunkSize() float64{if w.Cfg.ChunkSize > 0{return w.Cfg.ChunkSize}
return 64.0}
func (w *World) worldClampLimit() float64{if w.Cfg.InfiniteWorld{return infiniteWorldClamp}
if w.Cfg.IslandLimit > 0{return w.Cfg.IslandLimit}
return 450.0}
func clamp(v,minV,maxV float64) float64{return Clamp(v,minV,maxV)}
func (w *World) GetTerrainHeight(x,z float64) float64{return GetTerrainHeightSeeded(x,z,w.Cfg.WorldSeed,w.Cfg.WaterLevel)}
// GetMeshTerrainHeight giữ tương thích API cũ, chuyển tiếp trực tiếp sang lõi địa hình Noise.
func (w *World) GetMeshTerrainHeight(x,z float64) float64{return w.GetTerrainHeight(x,z)}
func (w *World) SampleBiome(x,z float64) BiomeSample{return SampleBiomeSeeded(x,z,w.Cfg.WorldSeed)}
func (w *World) IsUnderWater(x,z float64) bool{return IsUnderWaterSeeded(x,z,w.Cfg.WorldSeed,w.Cfg.WaterLevel)}
func (w *World) IsInsideLake(x,z float64) bool{return w.IsUnderWater(x,z)}
func (w *World) IsNearWater(x,z float64) bool{return IsNearWaterSeeded(x,z,w.Cfg.WorldSeed,w.Cfg.WaterLevel)}
// GetEntityGroundHeight tính trực tiếp từ GetTerrainHeight và kẹp đáy nước ở waterLevel - 0.85.
func (w *World) GetEntityGroundHeight(x,z float64) float64{h:=w.GetTerrainHeight(x,z)
if h < w.Cfg.WaterLevel{return math.Max(w.Cfg.WaterLevel-0.85,h)}
return h}
```
### `server_v2/internal/world/world_test.go` | 3724B | 2026-12-04 19:02:38
```go
package world
import ("fmt"
"math"
"sync"
"testing"
"dino-server-v2/internal/domain")
func testWorldConfig() domain.WorldConfig{return domain.WorldConfig{WorldSeed: 20261130,ChunkSize: 64.0,InfiniteWorld: true,WaterLevel: -0.35,IslandLimit: 450.0,}}
func TestTerrainHeight5SyncPoints(t *testing.T){w:=NewWorld(testWorldConfig())
points:=[][2]float64{{0,0},{123.4,-567.8},{-4096.2,8192.5},{50000,-50000},{64,64},}
if h0:=w.GetTerrainHeight(0,0);math.Abs(h0-0.8) > 1e-12{t.Fatalf("expected spawn height (0,0) = 0.8, got %.15f",h0)}
for _,pt:=range points{h:=w.GetTerrainHeight(pt[0],pt[1])
b:=w.SampleBiome(pt[0],pt[1])
if math.IsNaN(h)||math.IsInf(h,0){t.Fatalf("invalid height at (%.1f, %.1f): %v",pt[0],pt[1],h)}
wSum:=b.Weights[0] + b.Weights[1] + b.Weights[2] + b.Weights[3]
if math.Abs(float64(wSum)-1.0) > 1e-4{t.Fatalf("biome weights sum != 1 at (%.1f, %.1f): %v",pt[0],pt[1],b.Weights)}
t.Logf("POINT (%.1f, %.1f) => height=%.15f biome=%d weights=%v",pt[0],pt[1],h,b.ID,b.Weights)}}
func TestInfiniteCollisionAndLRUCache(t *testing.T){w:=NewWorld(testWorldConfig())
rx,rz,ry:=w.ResolveObstacleCollision3D(50000.0,-50000.0,1.2,0.9)
if math.Abs(rx-50000.0) > 25.0||math.Abs(rz+50000.0) > 25.0{t.Fatalf("expected infinite world position near (50000,-50000), got (%.2f, %.2f)",rx,rz)}
if math.IsNaN(ry)||math.IsInf(ry,0){t.Fatalf("invalid resolved Y at infinite coords: %v",ry)}
// Tạo > 512 chunk để kiểm chứng LRU không vượt trần 512
var wg sync.WaitGroup
for g:=0;g < 4;g++{wg.Add(1)
go func(worker int){defer wg.Done()
for i:=0;i < 160;i++{cx:=float64(worker*200+i) * 64.0
cz:=float64(i) * 64.0
_,_,_=w.ResolveObstacleCollision3D(cx,cz,1.0,0.5)}}(g)}
wg.Wait()
if got:=w.chunkCache.len();got > defaultChunkCacheCap{t.Fatalf("expected LRU cache len <= %d, got %d",defaultChunkCacheCap,got)}
obsA:=GenerateChunkObstacles(3,-4,w.Cfg)
obsB:=GenerateChunkObstacles(3,-4,w.Cfg)
if len(obsA)!=len(obsB){t.Fatalf("chunk props non-deterministic: %d != %d",len(obsA),len(obsB))}
for i:=range obsA{if obsA[i]!=obsB[i]{t.Fatalf("obstacle %d mismatch: %+v != %+v",i,obsA[i],obsB[i])}}
_=fmt.Sprintf("verified %d deterministic obstacles",len(obsA))}
func TestTreeTrunksBlockCollision(t *testing.T){w:=NewWorld(testWorldConfig())
const entityR=0.85
var checked,verified int
for cx:=int64(-4);cx<=4;cx++{for cz:=int64(-4);cz<=4;cz++{for _,obs:=range GenerateChunkObstacles(cx,cz,w.Cfg){if !obs.IsTree{continue}
checked++
minDist:=obs.Radius + entityR
for k:=0;k < 8;k++{ang:=float64(k) * math.Pi / 4.0
dx,dz:=math.Cos(ang),math.Sin(ang)
outsideX:=obs.X + dx* (minDist+0.4)
outsideZ:=obs.Z + dz* (minDist+0.4)
ox,oz,_:=w.ResolveObstacleCollision3D(outsideX,outsideZ,entityR,1.15)
if math.Hypot(ox-outsideX,oz-outsideZ) > 0.05{continue}
intoX:=obs.X + dx* (minDist*0.4)
intoZ:=obs.Z + dz* (minDist*0.4)
rx,rz,_:=w.ResolveObstacleCollision3D(intoX,intoZ,entityR,1.15)
dist:=math.Hypot(rx-obs.X,rz-obs.Z)
if dist < minDist-0.01{t.Fatalf("entity penetrated tree trunk at (%.2f,%.2f): dist=%.3f < min=%.3f",obs.X,obs.Z,dist,minDist)}
verified++
break}}}}
if checked==0||verified==0{t.Fatalf("expected verified tree trunk collisions (checked=%d verified=%d)",checked,verified)}}
```
