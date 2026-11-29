mod foliage;
mod terrain;

use foliage::{CullTier, WorldProps, LAYER_COUNT};
use js_sys::Float32Array;
use terrain::{
    build_terrain_mesh, get_entity_ground_height, get_mesh_terrain_height, get_terrain_height,
    is_inside_lake, is_near_water, TerrainMeshBuffers, WorldConfig,
};
use wasm_bindgen::prelude::*;

const EMBED_WORLD: &str = include_str!("../../shared/world_config.json");

#[wasm_bindgen]
pub struct WorldEngine {
    cfg: WorldConfig,
    props: WorldProps,
    terrain_mesh: Option<TerrainMeshBuffers>,
    culled_matrices: [Vec<f32>; LAYER_COUNT],
}

#[wasm_bindgen]
impl WorldEngine {
    #[wasm_bindgen(constructor)]
    pub fn new() -> Result<WorldEngine, JsValue> {
        let cfg: WorldConfig = serde_json::from_str(EMBED_WORLD)
            .map_err(|e| JsValue::from_str(&format!("Invalid world_config.json: {e}")))?;
        let props = WorldProps::build(&cfg);
        let culled_matrices =
            std::array::from_fn(|i| Vec::with_capacity(props.layers[i].len() * 16));

        Ok(Self {
            cfg,
            props,
            terrain_mesh: None,
            culled_matrices,
        })
    }

    pub fn build_terrain(&mut self) {
        self.terrain_mesh = Some(build_terrain_mesh(&self.cfg));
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
        get_mesh_terrain_height(x, z, &self.cfg)
    }

    pub fn get_entity_ground_height(&self, x: f64, z: f64) -> f64 {
        get_entity_ground_height(x, z, &self.cfg)
    }

    pub fn is_inside_lake(&self, x: f64, z: f64) -> bool {
        is_inside_lake(x, z, &self.cfg)
    }

    pub fn is_near_water(&self, x: f64, z: f64) -> bool {
        is_near_water(x, z, &self.cfg)
    }

    pub fn resolve_player_pos(&self, x: f64, z: f64, radius: f64, out_xyz: &mut [f64]) {
        let (rx, rz) = self.props.resolve_collision(x, z, radius, self.cfg.island_limit);
        let ry = get_entity_ground_height(rx, rz, &self.cfg);
        if out_xyz.len() >= 3 {
            out_xyz[0] = rx;
            out_xyz[1] = ry;
            out_xyz[2] = rz;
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
        for layer_idx in 0..LAYER_COUNT {
            let out = &mut self.culled_matrices[layer_idx];
            out.clear();
            for item in &self.props.layers[layer_idx] {
                let within_density = match item.tier {
                    CullTier::Tree | CullTier::Detail => item.density_rank <= density_limit,
                    CullTier::Rock => true,
                };
                if !within_density {
                    continue;
                }
                let max_d = match item.tier {
                    CullTier::Tree => tree_max,
                    CullTier::Rock => rock_max,
                    CullTier::Detail => detail_max,
                } + item.extra_radius;

                let dx = item.x - player_x;
                let dz = item.z - player_z;
                if dx * dx + dz * dz <= max_d * max_d {
                    out.extend_from_slice(&item.matrix);
                }
            }
        }
    }

    pub fn write_layer_matrices(&self, layer_id: usize, dst: &Float32Array) -> u32 {
        let Some(buf) = self.culled_matrices.get(layer_id) else {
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
}