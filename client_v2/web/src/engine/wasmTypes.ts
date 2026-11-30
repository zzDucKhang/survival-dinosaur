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