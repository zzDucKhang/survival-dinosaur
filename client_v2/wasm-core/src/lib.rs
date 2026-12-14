mod biome;
mod chunk_cache;
mod chunk_props;
mod chunk_terrain;
mod foliage;
mod mesh_opt;
mod noise;
mod terrain;

use chunk_cache::ChunkCache;
use foliage::{WorldProps, LAYER_COUNT, PROP_CHUNK_GRID};
use js_sys::{Float32Array, Uint32Array};
use mesh_opt::{simplify_mesh_buffers, SimplifiedMeshBuffers};
use terrain::{
    build_minimap_region_rgba, build_minimap_rgba, build_terrain_chunk, build_terrain_mesh,
    get_terrain_height, is_inside_lake, is_near_water, TerrainHeightfield, TerrainMeshBuffers,
    WorldConfig,
};
use wasm_bindgen::prelude::*;

const EMBED_WORLD: &str = include_str!("../../shared/world_config.json");

#[wasm_bindgen]
pub struct WorldEngine {
    cfg: WorldConfig,
    heightfield: Option<TerrainHeightfield>,
    props: Option<WorldProps>,
    chunk_cache: ChunkCache,
    terrain_mesh: Option<TerrainMeshBuffers>,
    terrain_scratch: chunk_terrain::TerrainScratchBuffers,
    staged_chunk_props: Option<[Vec<f32>; chunk_props::INFINITE_LAYER_COUNT]>,
    opt_mesh: Option<SimplifiedMeshBuffers>,
}

#[wasm_bindgen]
impl WorldEngine {
    fn from_config(cfg: WorldConfig) -> Self {
        let (heightfield, props) = if cfg.infinite_world {
            (None, None)
        } else {
            let hf = TerrainHeightfield::build(&cfg);
            let pr = WorldProps::build(&cfg, &hf);
            (Some(hf), Some(pr))
        };
        Self {
            cfg,
            heightfield,
            props,
            chunk_cache: ChunkCache::default_lru(),
            terrain_mesh: None,
            terrain_scratch: chunk_terrain::TerrainScratchBuffers::default(),
            staged_chunk_props: None,
            opt_mesh: None,
        }
    }

    #[wasm_bindgen(constructor)]
    pub fn new() -> Result<WorldEngine, JsValue> {
        let cfg: WorldConfig = serde_json::from_str(EMBED_WORLD)
            .map_err(|e| JsValue::from_str(&format!("Invalid world_config.json: {e}")))?;
        Ok(Self::from_config(cfg))
    }

    pub fn new_with_seed(seed: u64) -> Result<WorldEngine, JsValue> {
        let mut cfg: WorldConfig = serde_json::from_str(EMBED_WORLD)
            .map_err(|e| JsValue::from_str(&format!("Invalid world_config.json: {e}")))?;
        cfg.world_seed = seed;
        Ok(Self::from_config(cfg))
    }

    pub fn set_world_seed(&mut self, seed: u64) {
        if self.cfg.world_seed == seed {
            return;
        }
        self.cfg.world_seed = seed;
        self.chunk_cache.clear();
        self.terrain_mesh = None;
        self.staged_chunk_props = None;
        if self.cfg.infinite_world {
            self.heightfield = None;
            self.props = None;
        } else {
            let hf = TerrainHeightfield::build(&self.cfg);
            let pr = WorldProps::build(&self.cfg, &hf);
            self.heightfield = Some(hf);
            self.props = Some(pr);
        }
    }

    pub fn get_world_seed(&self) -> u64 {
        self.cfg.world_seed
    }

    pub fn build_terrain(&mut self) {
        if let Some(hf) = &self.heightfield {
            self.terrain_mesh = Some(build_terrain_mesh(&self.cfg, hf));
        }
    }

    pub fn build_terrain_chunk(&mut self, cx: usize, cz: usize, grid_size: usize) {
        if let Some(hf) = &self.heightfield {
            self.terrain_mesh =
                Some(build_terrain_chunk(&self.cfg, hf, cx, cz, grid_size));
        }
    }

    /// Sinh lưới địa hình 1 chunk vô hạn `(cx, cz)` kèm trọng số 4 kênh biome & skirt. Trả về `min_height`.
    pub fn build_infinite_terrain_chunk(
        &mut self,
        cx: i32,
        cz: i32,
        segs: usize,
        skirt_depth: f32,
    ) -> f32 {
        let mesh = chunk_terrain::build_infinite_terrain_chunk(
            &self.cfg,
            cx,
            cz,
            segs,
            skirt_depth,
            &mut self.terrain_scratch,
        );
        let min_h = mesh.min_height;
        self.terrain_mesh = Some(mesh);
        min_h
    }

    pub fn take_terrain_positions(&mut self) -> Vec<f32> {
        self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.positions)).unwrap_or_default()
    }

    pub fn take_terrain_normals(&mut self) -> Vec<f32> {
        self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.normals)).unwrap_or_default()
    }

    pub fn take_terrain_uvs(&mut self) -> Vec<f32> {
        self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.uvs)).unwrap_or_default()
    }

    pub fn take_terrain_colors(&mut self) -> Vec<f32> {
        self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.colors)).unwrap_or_default()
    }

    pub fn take_terrain_biome_weights(&mut self) -> Vec<f32> {
        self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.biome_weights)).unwrap_or_default()
    }

    pub fn take_terrain_water_depths(&mut self) -> Vec<f32> {
        self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.water_depths)).unwrap_or_default()
    }

    pub fn take_terrain_min_height(&self) -> f32 {
        self.terrain_mesh.as_ref().map_or(0.0, |m| m.min_height)
    }

    pub fn has_chunk_local_coords(&self) -> bool {
        true
    }

    pub fn has_multi_trunk_collision(&self) -> bool {
        true
    }

    pub fn has_rust_broadleaf(&self) -> bool {
        true
    }

    pub fn take_terrain_indices(&mut self) -> Vec<u32> {
        let out = self.terrain_mesh.as_mut().map(|m| std::mem::take(&mut m.indices)).unwrap_or_default();
        self.terrain_mesh = None;
        out
    }

    pub fn terrain_positions_len(&self) -> u32 {
        self.terrain_mesh.as_ref().map_or(0, |m| m.positions.len() as u32)
    }

    pub fn copy_terrain_positions_to(&mut self, dst: &Float32Array) -> u32 {
        let Some(m) = self.terrain_mesh.as_mut() else {
            return 0;
        };
        let len = m.positions.len();
        if len == 0 || (dst.length() as usize) < len {
            return 0;
        }
        unsafe {
            let view = Float32Array::view(&m.positions);
            dst.set(&view, 0);
        }
        m.positions.clear();
        len as u32
    }

    pub fn terrain_normals_len(&self) -> u32 {
        self.terrain_mesh.as_ref().map_or(0, |m| m.normals.len() as u32)
    }

    pub fn copy_terrain_normals_to(&mut self, dst: &Float32Array) -> u32 {
        let Some(m) = self.terrain_mesh.as_mut() else {
            return 0;
        };
        let len = m.normals.len();
        if len == 0 || (dst.length() as usize) < len {
            return 0;
        }
        unsafe {
            let view = Float32Array::view(&m.normals);
            dst.set(&view, 0);
        }
        m.normals.clear();
        len as u32
    }

    pub fn terrain_uvs_len(&self) -> u32 {
        self.terrain_mesh.as_ref().map_or(0, |m| m.uvs.len() as u32)
    }

    pub fn copy_terrain_uvs_to(&mut self, dst: &Float32Array) -> u32 {
        let Some(m) = self.terrain_mesh.as_mut() else {
            return 0;
        };
        let len = m.uvs.len();
        if len == 0 || (dst.length() as usize) < len {
            return 0;
        }
        unsafe {
            let view = Float32Array::view(&m.uvs);
            dst.set(&view, 0);
        }
        m.uvs.clear();
        len as u32
    }

    pub fn terrain_colors_len(&self) -> u32 {
        self.terrain_mesh.as_ref().map_or(0, |m| m.colors.len() as u32)
    }

    pub fn copy_terrain_colors_to(&mut self, dst: &Float32Array) -> u32 {
        let Some(m) = self.terrain_mesh.as_mut() else {
            return 0;
        };
        let len = m.colors.len();
        if len == 0 || (dst.length() as usize) < len {
            return 0;
        }
        unsafe {
            let view = Float32Array::view(&m.colors);
            dst.set(&view, 0);
        }
        m.colors.clear();
        len as u32
    }

    pub fn terrain_biome_weights_len(&self) -> u32 {
        self.terrain_mesh.as_ref().map_or(0, |m| m.biome_weights.len() as u32)
    }

    pub fn copy_terrain_biome_weights_to(&mut self, dst: &Float32Array) -> u32 {
        let Some(m) = self.terrain_mesh.as_mut() else {
            return 0;
        };
        let len = m.biome_weights.len();
        if len == 0 || (dst.length() as usize) < len {
            return 0;
        }
        unsafe {
            let view = Float32Array::view(&m.biome_weights);
            dst.set(&view, 0);
        }
        m.biome_weights.clear();
        len as u32
    }

    pub fn terrain_water_depths_len(&self) -> u32 {
        self.terrain_mesh.as_ref().map_or(0, |m| m.water_depths.len() as u32)
    }

    pub fn copy_terrain_water_depths_to(&mut self, dst: &Float32Array) -> u32 {
        let Some(m) = self.terrain_mesh.as_mut() else {
            return 0;
        };
        let len = m.water_depths.len();
        if len == 0 || (dst.length() as usize) < len {
            return 0;
        }
        unsafe {
            let view = Float32Array::view(&m.water_depths);
            dst.set(&view, 0);
        }
        m.water_depths.clear();
        len as u32
    }

    pub fn terrain_indices_len(&self) -> u32 {
        self.terrain_mesh.as_ref().map_or(0, |m| m.indices.len() as u32)
    }

    pub fn copy_terrain_indices_to(&mut self, dst: &Uint32Array) -> u32 {
        let Some(mut m) = self.terrain_mesh.take() else {
            return 0;
        };
        let len = m.indices.len();
        if len > 0 && (dst.length() as usize) >= len {
            unsafe {
                let view = Uint32Array::view(&m.indices);
                dst.set(&view, 0);
            }
            m.indices.clear();
            return len as u32;
        }
        self.terrain_mesh = Some(m);
        0
    }

    pub fn build_chunk_props(&mut self, cx: i32, cz: i32) {
        let out = chunk_props::generate_chunk_props(cx, cz, &self.cfg, true);
        self.staged_chunk_props = Some(out.layer_matrices);
    }

    pub fn staged_chunk_layer_len(&self, layer_id: usize) -> u32 {
        self.staged_chunk_props
            .as_ref()
            .and_then(|layers| layers.get(layer_id))
            .map_or(0, |v| v.len() as u32)
    }

    pub fn write_chunk_layer_matrices_to(&mut self, layer_id: usize, dst: &Float32Array) -> u32 {
        let Some(layers) = self.staged_chunk_props.as_mut() else {
            return 0;
        };
        let Some(src) = layers.get_mut(layer_id) else {
            return 0;
        };
        let len = src.len();
        if len == 0 || (dst.length() as usize) < len {
            return 0;
        }
        unsafe {
            let view = Float32Array::view(src);
            dst.set(&view, 0);
        }
        src.clear();
        len as u32
    }

    pub fn take_chunk_layer_matrices(&mut self, layer_id: usize) -> Vec<f32> {
        let Some(layers) = self.staged_chunk_props.as_mut() else {
            return Vec::new();
        };
        if layer_id >= LAYER_COUNT {
            return Vec::new();
        }
        std::mem::take(&mut layers[layer_id])
    }

    pub fn get_terrain_height(&self, x: f64, z: f64) -> f64 {
        get_terrain_height(x, z, &self.cfg)
    }

    pub fn get_mesh_terrain_height(&self, x: f64, z: f64) -> f64 {
        if self.cfg.infinite_world {
            return get_terrain_height(x, z, &self.cfg);
        }
        self.heightfield
            .as_ref()
            .map_or_else(|| get_terrain_height(x, z, &self.cfg), |hf| hf.sample_mesh_height(x, z))
    }

    pub fn get_entity_ground_height(&self, x: f64, z: f64) -> f64 {
        if self.cfg.infinite_world {
            return ChunkCache::sample_entity_ground(x, z, &self.cfg);
        }
        self.heightfield.as_ref().map_or_else(
            || ChunkCache::sample_entity_ground(x, z, &self.cfg),
            |hf| hf.sample_entity_ground(x, z, &self.cfg),
        )
    }

    pub fn sample_biome_id(&self, x: f64, z: f64) -> u8 {
        biome::sample_biome(x, z, self.cfg.world_seed).id as u8
    }

    pub fn is_under_water(&self, x: f64, z: f64) -> bool {
        biome::is_under_water(x, z, self.cfg.world_seed, self.cfg.water_level)
    }

    pub fn heightfield_segs(&self) -> u32 {
        self.heightfield.as_ref().map_or(0, |hf| hf.segs as u32)
    }

    /// Xuất bản đồ độ cao 129x129 (66 KB) để GPU Compute Shader chạy Horizon Occlusion ẩn vật thể sau núi.
    pub fn copy_heightfield(&self) -> Vec<f32> {
        self.heightfield.as_ref().map_or_else(Vec::new, |hf| hf.heights.clone())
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
        let (rx, ry, rz) = if self.cfg.infinite_world {
            let (rx, rz, ry) =
                self.chunk_cache.resolve_collision_3d(x, z, radius, step_height, &self.cfg);
            (rx, ry, rz)
        } else if let (Some(hf), Some(props)) = (&self.heightfield, &self.props) {
            let base_ground = hf.sample_entity_ground(x, z, &self.cfg);
            let (rx, rz, rock_y) = props.resolve_collision_3d(
                x, z, radius, step_height, base_ground, self.cfg.island_limit,
            );
            let final_ground = hf.sample_entity_ground(rx, rz, &self.cfg);
            (rx, final_ground.max(rock_y), rz)
        } else {
            (x, get_terrain_height(x, z, &self.cfg), z)
        };
        if out_xyz.len() >= 3 {
            out_xyz[0] = rx;
            out_xyz[1] = ry;
            out_xyz[2] = rz;
        }
    }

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
        let (rx, ry, rz, pitch, roll) = if self.cfg.infinite_world {
            let (rx, rz, ry) =
                self.chunk_cache.resolve_collision_3d(x, z, radius, step_height, &self.cfg);
            let (pitch, roll) = self.chunk_cache.compute_surface_tilt(
                rx, rz, rot, half_len, half_width, step_height, &self.cfg,
            );
            (rx, ry, rz, pitch, roll)
        } else if let (Some(hf), Some(props)) = (&self.heightfield, &self.props) {
            let base_ground = hf.sample_entity_ground(x, z, &self.cfg);
            let (rx, rz, rock_y) = props.resolve_collision_3d(
                x, z, radius, step_height, base_ground, self.cfg.island_limit,
            );
            let final_ground = hf.sample_entity_ground(rx, rz, &self.cfg);
            let ry = final_ground.max(rock_y);
            let (pitch, roll) = props.compute_surface_tilt(
                rx, rz, rot, half_len, half_width, step_height, hf, &self.cfg,
            );
            (rx, ry, rz, pitch, roll)
        } else {
            (x, get_terrain_height(x, z, &self.cfg), z, 0.0, 0.0)
        };
        if out_pose.len() >= 5 {
            out_pose[0] = rx;
            out_pose[1] = ry;
            out_pose[2] = rz;
            out_pose[3] = pitch as f64;
            out_pose[4] = roll as f64;
        }
    }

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
        let (pitch, roll) = if self.cfg.infinite_world {
            self.chunk_cache.compute_surface_tilt(
                x, z, rot, half_len, half_width, step_height, &self.cfg,
            )
        } else if let (Some(hf), Some(props)) = (&self.heightfield, &self.props) {
            props.compute_surface_tilt(
                x, z, rot, half_len, half_width, step_height, hf, &self.cfg,
            )
        } else {
            (0.0, 0.0)
        };
        if out_tilt.len() >= 2 {
            out_tilt[0] = pitch;
            out_tilt[1] = roll;
        }
    }

    /// Tính sẵn lưới độ sâu mặt nước `(segs+1)x(segs+1)` trong 1 lần gọi WASM (thay 289 lần gọi lẻ).
    pub fn build_terrain_water_depths(&self, chunk_x: i32, chunk_z: i32, segs: usize) -> Vec<f32> {
        let s = segs.max(1);
        let chunk_size = if self.cfg.chunk_size > 0.0 { self.cfg.chunk_size } else { 64.0 };
        let step = chunk_size / (s as f64);
        let origin_x = (chunk_x as f64) * chunk_size;
        let origin_z = (chunk_z as f64) * chunk_size;
        let wl = self.cfg.water_level;
        let mut out = Vec::with_capacity((s + 1) * (s + 1));
        for iz in 0..=s {
            let wz = origin_z + (iz as f64) * step;
            for ix in 0..=s {
                let wx = origin_x + (ix as f64) * step;
                let h = if self.cfg.infinite_world {
                    get_terrain_height(wx, wz, &self.cfg)
                } else if let Some(hf) = &self.heightfield {
                    hf.sample_mesh_height(wx, wz)
                } else {
                    get_terrain_height(wx, wz, &self.cfg)
                };
                out.push((wl - h) as f32);
            }
        }
        out
    }

    /// Quét tối đa `max_points` điểm nước gần nhất cho hiệu ứng đánh hơi [Q] trong 1 lần gọi WASM.
    pub fn find_nearest_water_points(&self, px: f64, pz: f64, max_points: usize) -> Vec<f32> {
        const RADII: [f64; 6] = [18.0, 36.0, 56.0, 82.0, 112.0, 148.0];
        const ANGLES: usize = 16;
        const MIN_SEP_SQ: f64 = 28.0 * 28.0;

        let cap = max_points.max(1);
        let mut points: Vec<(f64, f64)> = Vec::with_capacity(cap);
        for (r_idx, &r) in RADII.iter().enumerate() {
            let angle_offset = ((r_idx % 2) as f64) * (std::f64::consts::PI / (ANGLES as f64));
            for a in 0..ANGLES {
                let ang = ((a as f64) / (ANGLES as f64)) * std::f64::consts::TAU + angle_offset;
                let wx = px + ang.cos() * r;
                let wz = pz + ang.sin() * r;
                if !self.is_under_water(wx, wz) {
                    continue;
                }
                let too_close = points.iter().any(|&(ex, ez)| {
                    let dx = wx - ex;
                    let dz = wz - ez;
                    dx * dx + dz * dz < MIN_SEP_SQ
                });
                if too_close {
                    continue;
                }
                points.push((wx, wz));
                if points.len() >= cap {
                    let mut out = Vec::with_capacity(points.len() * 2);
                    for (x, z) in points {
                        out.push(x as f32);
                        out.push(z as f32);
                    }
                    return out;
                }
            }
        }
        let mut out = Vec::with_capacity(points.len() * 2);
        for (x, z) in points {
            out.push(x as f32);
            out.push(z as f32);
        }
        out
    }

    /// Cuộn tròn toàn bộ 4.800 cụm cỏ trong 1 lần gọi WASM duy nhất (thay thế 9.600 lần gọi xuyên cầu JS<->WASM).
    #[allow(clippy::too_many_arguments)]
    pub fn wrap_grass_field(
        &self,
        cx: f64,
        cz: f64,
        origin_x: f64,
        origin_z: f64,
        field_span: f64,
        active_count: usize,
        force_all: bool,
        base_x: &[f32],
        base_z: &[f32],
        pos_scale: &mut [f32],
        meta: &mut [f32],
    ) -> bool {
        let count = active_count
            .min(base_x.len())
            .min(base_z.len())
            .min(pos_scale.len() / 4)
            .min(meta.len() / 3);
        let inv_span = 1.0 / field_span.max(1.0);
        let water_cut = self.cfg.water_level + 0.18;
        let island_lim = self.cfg.island_limit - 6.0;
        let infinite = self.cfg.infinite_world;
        let mut changed = false;

        for i in 0..count {
            let bx = base_x[i] as f64;
            let bz = base_z[i] as f64;
            let wx = bx + ((cx - bx) * inv_span).round() * field_span;
            let wz = bz + ((cz - bz) * inv_span).round() * field_span;
            let rx = (wx - origin_x) as f32;
            let rz = (wz - origin_z) as f32;
            let po = i * 4;

            if !force_all && pos_scale[po] == rx && pos_scale[po + 2] == rz {
                continue;
            }
            changed = true;
            pos_scale[po] = rx;
            pos_scale[po + 2] = rz;

            let under_water = if infinite {
                biome::is_under_water(wx, wz, self.cfg.world_seed, self.cfg.water_level)
            } else {
                wx.abs() > island_lim
                    || wz.abs() > island_lim
                    || is_inside_lake(wx, wz, &self.cfg)
            };
            if under_water {
                pos_scale[po + 1] = -20.0;
                meta[i * 3 + 2] = 0.0;
                continue;
            }
            if infinite {
                let b = biome::sample_biome(wx, wz, self.cfg.world_seed);
                if b.id == biome::BiomeId::Desert || b.weights[2] > 0.45 {
                    pos_scale[po + 1] = -20.0;
                    meta[i * 3 + 2] = 0.0;
                    continue;
                }
            }
            let wy = if infinite {
                get_terrain_height(wx, wz, &self.cfg)
            } else if let Some(hf) = &self.heightfield {
                hf.sample_mesh_height(wx, wz)
            } else {
                get_terrain_height(wx, wz, &self.cfg)
            };
            pos_scale[po + 1] = (wy as f32) - 0.04;
            meta[i * 3 + 2] = if (water_cut..=16.5).contains(&wy) { 1.0 } else { 0.0 };
        }
        changed
    }

    /// Dồn toàn bộ cụm cỏ hợp lệ (không nằm dưới nước/sa mạc/đỉnh đá) liên tiếp lên đầu mảng
    /// và trả về số lượng `visibleCount` thực tế để GPU chỉ vẽ đúng số cụm cỏ hiển thị.
    #[allow(clippy::too_many_arguments)]
    pub fn wrap_grass_field_compact(
        &self,
        cx: f64,
        cz: f64,
        origin_x: f64,
        origin_z: f64,
        field_span: f64,
        active_count: usize,
        base_x: &[f32],
        base_z: &[f32],
        pos_scale: &mut [f32],
        meta: &mut [f32],
    ) -> u32 {
        let count = active_count
            .min(base_x.len())
            .min(base_z.len())
            .min(pos_scale.len() / 4)
            .min(meta.len() / 3);
        let inv_span = 1.0 / field_span.max(1.0);
        let water_cut = self.cfg.water_level + 0.18;
        let island_lim = self.cfg.island_limit - 6.0;
        let infinite = self.cfg.infinite_world;
        let mut write_idx: usize = 0;

        for i in 0..count {
            let bx = base_x[i] as f64;
            let bz = base_z[i] as f64;
            let wx = bx + ((cx - bx) * inv_span).round() * field_span;
            let wz = bz + ((cz - bz) * inv_span).round() * field_span;

            let under_water = if infinite {
                biome::is_under_water(wx, wz, self.cfg.world_seed, self.cfg.water_level)
            } else {
                wx.abs() > island_lim
                    || wz.abs() > island_lim
                    || is_inside_lake(wx, wz, &self.cfg)
            };
            if under_water {
                continue;
            }
            if infinite {
                let b = biome::sample_biome(wx, wz, self.cfg.world_seed);
                if b.id == biome::BiomeId::Desert || b.weights[2] > 0.45 {
                    continue;
                }
            }
            let wy = if infinite {
                get_terrain_height(wx, wz, &self.cfg)
            } else if let Some(hf) = &self.heightfield {
                hf.sample_mesh_height(wx, wz)
            } else {
                get_terrain_height(wx, wz, &self.cfg)
            };
            if wy < water_cut || wy > 16.5 {
                continue;
            }

            let po = write_idx * 4;
            let mo = write_idx * 3;
            let hx = (wx * 10.0).round() as i64 as u64;
            let hz = (wz * 10.0).round() as i64 as u64;
            let h = noise::splitmix64(hx.wrapping_mul(0x9e37_79b9_7f4a_7c15) ^ hz.wrapping_mul(0xbf58_476d_1ce4_e5b9));
            pos_scale[po] = (wx - origin_x) as f32;
            pos_scale[po + 1] = (wy as f32) - 0.04;
            pos_scale[po + 2] = (wz - origin_z) as f32;
            meta[mo] = ((h & 0xffff) as f32 / 65535.0) * std::f32::consts::TAU;
            meta[mo + 1] = (((h >> 16) & 0xff) as f32) / 255.0;
            meta[mo + 2] = 1.0;
            write_idx += 1;
        }
        write_idx as u32
    }

    pub fn calc_growth_visual_scale(&self, growth: f32) -> f32 {
        0.12 + 1.45 * growth.clamp(0.25, 1.60)
    }

    pub fn layer_capacity(&self, layer_id: usize) -> u32 {
        self.props
            .as_ref()
            .and_then(|p| p.layers.get(layer_id))
            .map_or(0, |v| v.len() as u32)
    }

    /// Ghi toàn bộ ma trận 4x4 của 1 lớp vật thể cho GPU-Driven Compute Culling (không cấp phát Vec trung gian).
    pub fn write_all_layer_matrices(&self, layer_id: usize, dst: &Float32Array) -> u32 {
        let Some(items) = self.props.as_ref().and_then(|p| p.layers.get(layer_id)) else {
            return 0;
        };
        let count = items.len();
        if count == 0 || (dst.length() as usize) < count * 16 {
            return 0;
        }
        unsafe {
            for (i, item) in items.iter().enumerate() {
                let view = Float32Array::view(&item.matrix);
                dst.set(&view, (i * 16) as u32);
            }
        }
        count as u32
    }

    /// Ghi tâm & bán kính bao [x, y, z, cull_radius] của toàn bộ lớp vật thể cho GPU Compute Shader (không cấp phát Vec trung gian).
    pub fn write_all_layer_bounds(&self, layer_id: usize, dst: &Float32Array) -> u32 {
        let Some(items) = self.props.as_ref().and_then(|p| p.layers.get(layer_id)) else {
            return 0;
        };
        let count = items.len();
        if count == 0 || (dst.length() as usize) < count * 4 {
            return 0;
        }
        unsafe {
            for (i, item) in items.iter().enumerate() {
                let b = [item.x, item.y, item.z, item.cull_radius];
                let view = Float32Array::view(&b);
                dst.set(&view, (i * 4) as u32);
            }
        }
        count as u32
    }

    pub fn build_minimap_rgba(&self, px_size: usize) -> Vec<u8> {
        build_minimap_rgba(&self.cfg, px_size)
    }

    pub fn build_minimap_region_rgba(
        &self,
        center_x: f64,
        center_z: f64,
        span: f64,
        px_size: usize,
    ) -> Vec<u8> {
        build_minimap_region_rgba(&self.cfg, center_x, center_z, span, px_size)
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
        self.opt_mesh.as_mut().map(|m| std::mem::take(&mut m.positions)).unwrap_or_default()
    }

    pub fn take_opt_normals(&mut self) -> Vec<f32> {
        self.opt_mesh.as_mut().map(|m| std::mem::take(&mut m.normals)).unwrap_or_default()
    }

    pub fn take_opt_uvs(&mut self) -> Vec<f32> {
        self.opt_mesh.as_mut().map(|m| std::mem::take(&mut m.uvs)).unwrap_or_default()
    }

    pub fn take_opt_indices(&mut self) -> Vec<u32> {
        let out = self.opt_mesh.as_mut().map(|m| std::mem::take(&mut m.indices)).unwrap_or_default();
        self.opt_mesh = None;
        out
    }

    pub fn prop_chunk_grid(&self) -> u32 {
        PROP_CHUNK_GRID as u32
    }

    pub fn chunk_layer_count(&self, cx: usize, cz: usize, layer_id: usize) -> u32 {
        self.props
            .as_ref()
            .and_then(|p| p.chunk_layer_slice(cx, cz, layer_id))
            .map_or(0, |s| (s.len() / 16) as u32)
    }

    pub fn write_chunk_layer_matrices(
        &self,
        cx: usize,
        cz: usize,
        layer_id: usize,
        dst: &Float32Array,
    ) -> u32 {
        let Some(buf) = self.props.as_ref().and_then(|p| p.chunk_layer_slice(cx, cz, layer_id)) else {
            return 0;
        };
        let count = buf.len() / 16;
        if count > 0 && (dst.length() as usize) >= buf.len() {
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
        let Some(bounds) = self.props.as_ref().and_then(|p| p.chunk_layer_bounds(cx, cz, layer_id)) else {
            return false;
        };
        out_bounds[..6].copy_from_slice(&bounds);
        true
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_terrain_height_5_sync_points() {
        let eng = WorldEngine::new().expect("WorldEngine::new");
        let points = [
            (0.0, 0.0),
            (123.4, -567.8),
            (-4096.2, 8192.5),
            (50000.0, -50000.0),
            (64.0, 64.0),
        ];

        assert!((eng.get_terrain_height(0.0, 0.0) - 0.8).abs() < 1e-12);
        for (x, z) in points {
            let h = eng.get_terrain_height(x, z);
            let b = biome::sample_biome(x, z, eng.get_world_seed());
            let sum = b.weights[0] + b.weights[1] + b.weights[2] + b.weights[3];
            assert!(h.is_finite(), "height must be finite at ({x}, {z})");
            assert!((sum - 1.0).abs() < 1e-4, "weights sum={sum} at ({x}, {z})");
            println!(
                "RUST POINT ({:.1}, {:.1}) => height={:.15} biome={:?}",
                x, z, h, b.id
            );
        }
    }

    #[test]
    fn test_seed_override_infinite_chunks_and_lru() {
        let mut eng = WorldEngine::new_with_seed(123456789).expect("new_with_seed");
        assert_eq!(eng.get_world_seed(), 123456789);
        let h1 = eng.get_terrain_height(500.0, -300.0);
        eng.set_world_seed(20261130);
        assert_eq!(eng.get_world_seed(), 20261130);
        let h2 = eng.get_terrain_height(500.0, -300.0);
        assert!((h1 - h2).abs() > 1e-4);

        let min_h = eng.build_infinite_terrain_chunk(2, -3, 16, 2.0);
        assert!(min_h.is_finite());
        assert!(eng.has_chunk_local_coords());
        let pos = eng.take_terrain_positions();
        let weights = eng.take_terrain_biome_weights();
        let idx = eng.take_terrain_indices();
        let vert_count = pos.len() / 3;
        assert_eq!(weights.len(), vert_count * 4);
        assert!(!idx.is_empty());
        assert!(pos[0].abs() <= 1e-4 && pos[2].abs() <= 1e-4);

        let region = eng.build_minimap_region_rgba(1280.0, -2560.0, 1024.0, 64);
        assert_eq!(region.len(), 64 * 64 * 4);

        eng.build_chunk_props(2, -3);
        let mut total_mats = 0usize;
        for layer_id in 0..LAYER_COUNT {
            let mats = eng.take_chunk_layer_matrices(layer_id);
            assert_eq!(mats.len() % 16, 0);
            total_mats += mats.len() / 16;
        }
        assert!(total_mats > 0);

        let mut pose = [0.0f64; 5];
        for i in 0..160 {
            let wx = (i as f64) * 64.0 + 12.0;
            let wz = -(i as f64) * 64.0 - 8.0;
            eng.resolve_entity_pose_3d(wx, wz, 0.5, 1.1, 0.8, 2.2, 0.9, &mut pose);
            assert!(pose[1].is_finite());
        }
        eng.resolve_entity_pose_3d(50000.0, -50000.0, 0.0, 1.0, 0.8, 2.0, 0.8, &mut pose);
        assert!((pose[0] - 50000.0).abs() < 25.0);
        assert!((pose[2] + 50000.0).abs() < 25.0);

        let mut tree_checked = 0usize;
        let mut tree_verified = 0usize;
        let entity_r = 0.85f64;
        for cx in -3..=3 {
            for cz in -3..=3 {
                let out = chunk_props::generate_chunk_props(cx, cz, &eng.cfg, false);
                for obs in out.obstacles.iter().filter(|o| {
                    o.is_tree && !(o.radius <= 0.55 && o.radius < entity_r * 0.55)
                }) {
                    tree_checked += 1;
                    let min_dist = obs.radius + entity_r;
                    for k in 0..8 {
                        let ang = (k as f64) * std::f64::consts::FRAC_PI_4;
                        let (dz, dx) = ang.sin_cos();
                        let outside_x = obs.x + dx * (min_dist + 0.4);
                        let outside_z = obs.z + dz * (min_dist + 0.4);
                        eng.resolve_entity_pos_3d(outside_x, outside_z, entity_r, 1.15, &mut pose);
                        if (pose[0] - outside_x).hypot(pose[2] - outside_z) > 0.05 {
                            continue;
                        }
                        let into_x = obs.x + dx * (min_dist * 0.4);
                        let into_z = obs.z + dz * (min_dist * 0.4);
                        eng.resolve_entity_pos_3d(into_x, into_z, entity_r, 1.15, &mut pose);
                        let dist = (pose[0] - obs.x).hypot(pose[2] - obs.z);
                        assert!(
                            dist >= min_dist - 0.02,
                            "entity penetrated tree trunk at ({}, {}): dist={} < min={}",
                            obs.x,
                            obs.z,
                            dist,
                            min_dist
                        );
                        tree_verified += 1;
                        break;
                    }
                }
            }
        }
        assert!(tree_checked > 0 && tree_verified > 0);
    }

    #[test]
    fn test_resolve_entity_pos_3d_far_coords() {
        let eng = WorldEngine::new().expect("WorldEngine::new");
        let mut out = [0.0f64; 3];
        eng.resolve_entity_pos_3d(250.0, -400.0, 1.0, 0.8, &mut out);
        assert!((out[0] - 250.0).abs() < 25.0, "out_xyz[0]={}", out[0]);
        assert!((out[2] + 400.0).abs() < 25.0, "out_xyz[2]={}", out[2]);
        let ground = eng.get_entity_ground_height(out[0], out[2]);
        assert!(
            out[1].is_finite() && (out[1] - ground).abs() < 15.0 && out[1] >= ground - 1e-4,
            "out_xyz[1]={}, ground={}",
            out[1],
            ground
        );
    }
}