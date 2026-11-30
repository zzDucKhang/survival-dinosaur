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