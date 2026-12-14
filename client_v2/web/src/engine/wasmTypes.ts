export interface IWorldMathEngine {
  readonly isWasm: boolean;
  readonly hasMeshOpt: boolean;
  readonly hasMinimap: boolean;
  readonly hasStaticChunks: boolean;
  readonly hasPoseTilt: boolean;
  readonly hasGrassWrap: boolean;
  readonly hasGpuExports: boolean;
  readonly hasInfiniteWorld: boolean;
  readonly hasChunkLocalCoords: boolean;
  readonly hasMinimapRegion: boolean;
  set_world_seed(seed: number): void;
  get_world_seed(): number;
  build_terrain(): void;
  build_terrain_chunk(cx: number, cz: number, gridSize: number): void;
  build_infinite_terrain_chunk(
    cx: number,
    cz: number,
    segs: number,
    skirtDepth: number,
  ): number;
  take_terrain_positions(): Float32Array;
  take_terrain_normals(): Float32Array;
  take_terrain_uvs(): Float32Array;
  take_terrain_colors(): Float32Array;
  take_terrain_biome_weights(): Float32Array;
  take_terrain_min_height(): number;
  take_terrain_indices(): Uint32Array;
  build_chunk_props(cx: number, cz: number): void;
  take_chunk_layer_matrices(layerId: number): Float32Array;
  get_terrain_height(x: number, z: number): number;
  get_mesh_terrain_height(x: number, z: number): number;
  get_entity_ground_height(x: number, z: number): number;
  sample_biome_id(x: number, z: number): number;
  heightfield_segs(): number;
  copy_heightfield(): Float32Array;
  is_under_water(x: number, z: number): boolean;
  is_inside_lake(x: number, z: number): boolean;
  is_near_water(x: number, z: number): boolean;
  find_nearest_water_points?(px: number, pz: number, maxPoints: number): Float32Array;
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
  wrap_grass_field(
    cx: number,
    cz: number,
    originX: number,
    originZ: number,
    fieldSpan: number,
    activeCount: number,
    forceAll: boolean,
    baseX: Float32Array,
    baseZ: Float32Array,
    posScale: Float32Array,
    meta: Float32Array,
  ): boolean;
  wrap_grass_field_compact?(
    cx: number,
    cz: number,
    originX: number,
    originZ: number,
    fieldSpan: number,
    activeCount: number,
    baseX: Float32Array,
    baseZ: Float32Array,
    posScale: Float32Array,
    meta: Float32Array,
  ): number;
  calc_growth_visual_scale(growth: number): number;
  layer_capacity(layerId: number): number;
  write_all_layer_matrices(layerId: number, dst: Float32Array): number;
  write_all_layer_bounds(layerId: number, dst: Float32Array): number;
  build_minimap_rgba(pxSize: number): Uint8Array | null;
  build_minimap_region_rgba(
    centerX: number,
    centerZ: number,
    span: number,
    pxSize: number,
  ): Uint8Array | null;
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

export type RawRustEngine = Partial<
  Omit<IWorldMathEngine, "set_world_seed" | "get_world_seed">
> & {
  set_world_seed?: (seed: bigint | number) => void;
  get_world_seed?: () => bigint | number;
  has_chunk_local_coords?: () => boolean;
  has_multi_trunk_collision?: () => boolean;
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
};