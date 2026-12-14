/* tslint:disable */
/* eslint-disable */

export class WorldEngine {
    free(): void;
    [Symbol.dispose](): void;
    build_chunk_props(cx: number, cz: number): void;
    /**
     * Sinh lưới địa hình 1 chunk vô hạn `(cx, cz)` kèm trọng số 4 kênh biome & skirt. Trả về `min_height`.
     */
    build_infinite_terrain_chunk(cx: number, cz: number, segs: number, skirt_depth: number): number;
    build_minimap_region_rgba(center_x: number, center_z: number, span: number, px_size: number): Uint8Array;
    build_minimap_rgba(px_size: number): Uint8Array;
    build_terrain_chunk(cx: number, cz: number, grid_size: number): void;
    build_terrain(): void;
    /**
     * Tính sẵn lưới độ sâu mặt nước `(segs+1)x(segs+1)` trong 1 lần gọi WASM (thay 289 lần gọi lẻ).
     */
    build_terrain_water_depths(chunk_x: number, chunk_z: number, segs: number): Float32Array;
    calc_growth_visual_scale(growth: number): number;
    chunk_layer_count(cx: number, cz: number, layer_id: number): number;
    /**
     * Xuất bản đồ độ cao 129x129 (66 KB) để GPU Compute Shader chạy Horizon Occlusion ẩn vật thể sau núi.
     */
    copy_heightfield(): Float32Array;
    copy_terrain_biome_weights_to(dst: Float32Array): number;
    copy_terrain_colors_to(dst: Float32Array): number;
    copy_terrain_indices_to(dst: Uint32Array): number;
    copy_terrain_normals_to(dst: Float32Array): number;
    copy_terrain_positions_to(dst: Float32Array): number;
    copy_terrain_uvs_to(dst: Float32Array): number;
    copy_terrain_water_depths_to(dst: Float32Array): number;
    /**
     * Quét tối đa `max_points` điểm nước gần nhất cho hiệu ứng đánh hơi [Q] trong 1 lần gọi WASM.
     */
    find_nearest_water_points(px: number, pz: number, max_points: number): Float32Array;
    get_chunk_layer_bounds(cx: number, cz: number, layer_id: number, out_bounds: Float32Array): boolean;
    get_entity_ground_height(x: number, z: number): number;
    get_mesh_terrain_height(x: number, z: number): number;
    get_terrain_height(x: number, z: number): number;
    get_world_seed(): bigint;
    has_chunk_local_coords(): boolean;
    has_multi_trunk_collision(): boolean;
    has_rust_broadleaf(): boolean;
    heightfield_segs(): number;
    is_inside_lake(x: number, z: number): boolean;
    is_near_water(x: number, z: number): boolean;
    is_under_water(x: number, z: number): boolean;
    layer_capacity(layer_id: number): number;
    constructor();
    static new_with_seed(seed: bigint): WorldEngine;
    prop_chunk_grid(): number;
    resolve_entity_pos_3d(x: number, z: number, radius: number, step_height: number, out_xyz: Float64Array): void;
    resolve_entity_pose_3d(x: number, z: number, rot: number, radius: number, step_height: number, half_len: number, half_width: number, out_pose: Float64Array): void;
    resolve_player_pos(x: number, z: number, radius: number, out_xyz: Float64Array): void;
    sample_biome_id(x: number, z: number): number;
    sample_surface_tilt(x: number, z: number, rot: number, half_len: number, half_width: number, step_height: number, out_tilt: Float32Array): void;
    set_world_seed(seed: bigint): void;
    simplify_env_mesh(positions: Float32Array | number[], normals: Float32Array | number[], uvs: Float32Array | number[], indices: Uint32Array | number[], target_tris: number, alpha_mask: boolean): number;
    staged_chunk_layer_len(layer_id: number): number;
    take_chunk_layer_matrices(layer_id: number): Float32Array;
    take_opt_indices(): Uint32Array;
    take_opt_normals(): Float32Array;
    take_opt_positions(): Float32Array;
    take_opt_uvs(): Float32Array;
    take_terrain_biome_weights(): Float32Array;
    take_terrain_colors(): Float32Array;
    take_terrain_indices(): Uint32Array;
    take_terrain_min_height(): number;
    take_terrain_normals(): Float32Array;
    take_terrain_positions(): Float32Array;
    take_terrain_uvs(): Float32Array;
    take_terrain_water_depths(): Float32Array;
    terrain_biome_weights_len(): number;
    terrain_colors_len(): number;
    terrain_indices_len(): number;
    terrain_normals_len(): number;
    terrain_positions_len(): number;
    terrain_uvs_len(): number;
    terrain_water_depths_len(): number;
    /**
     * Dồn toàn bộ cụm cỏ hợp lệ (không nằm dưới nước/sa mạc/đỉnh đá) liên tiếp lên đầu mảng
     * và trả về số lượng `visibleCount` thực tế để GPU chỉ vẽ đúng số cụm cỏ hiển thị.
     */
    wrap_grass_field_compact(cx: number, cz: number, origin_x: number, origin_z: number, field_span: number, active_count: number, base_x: Float32Array | number[], base_z: Float32Array | number[], pos_scale: Float32Array, meta: Float32Array): number;
    /**
     * Cuộn tròn toàn bộ 4.800 cụm cỏ trong 1 lần gọi WASM duy nhất (thay thế 9.600 lần gọi xuyên cầu JS<->WASM).
     */
    wrap_grass_field(cx: number, cz: number, origin_x: number, origin_z: number, field_span: number, active_count: number, force_all: boolean, base_x: Float32Array | number[], base_z: Float32Array | number[], pos_scale: Float32Array, meta: Float32Array): boolean;
    /**
     * Ghi tâm & bán kính bao [x, y, z, cull_radius] của toàn bộ lớp vật thể cho GPU Compute Shader (không cấp phát Vec trung gian).
     */
    write_all_layer_bounds(layer_id: number, dst: Float32Array): number;
    /**
     * Ghi toàn bộ ma trận 4x4 của 1 lớp vật thể cho GPU-Driven Compute Culling (không cấp phát Vec trung gian).
     */
    write_all_layer_matrices(layer_id: number, dst: Float32Array): number;
    write_chunk_layer_matrices(cx: number, cz: number, layer_id: number, dst: Float32Array): number;
    write_chunk_layer_matrices_to(layer_id: number, dst: Float32Array): number;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_worldengine_free: (a: number, b: number) => void;
    readonly worldengine_build_chunk_props: (a: number, b: number, c: number) => void;
    readonly worldengine_build_infinite_terrain_chunk: (a: number, b: number, c: number, d: number, e: number) => number;
    readonly worldengine_build_minimap_region_rgba: (a: number, b: number, c: number, d: number, e: number) => [number, number];
    readonly worldengine_build_minimap_rgba: (a: number, b: number) => [number, number];
    readonly worldengine_build_terrain: (a: number) => void;
    readonly worldengine_build_terrain_chunk: (a: number, b: number, c: number, d: number) => void;
    readonly worldengine_build_terrain_water_depths: (a: number, b: number, c: number, d: number) => [number, number];
    readonly worldengine_calc_growth_visual_scale: (a: number, b: number) => number;
    readonly worldengine_chunk_layer_count: (a: number, b: number, c: number, d: number) => number;
    readonly worldengine_copy_heightfield: (a: number) => [number, number];
    readonly worldengine_copy_terrain_biome_weights_to: (a: number, b: any) => number;
    readonly worldengine_copy_terrain_colors_to: (a: number, b: any) => number;
    readonly worldengine_copy_terrain_indices_to: (a: number, b: any) => number;
    readonly worldengine_copy_terrain_normals_to: (a: number, b: any) => number;
    readonly worldengine_copy_terrain_positions_to: (a: number, b: any) => number;
    readonly worldengine_copy_terrain_uvs_to: (a: number, b: any) => number;
    readonly worldengine_copy_terrain_water_depths_to: (a: number, b: any) => number;
    readonly worldengine_find_nearest_water_points: (a: number, b: number, c: number, d: number) => [number, number];
    readonly worldengine_get_chunk_layer_bounds: (a: number, b: number, c: number, d: number, e: number, f: number, g: any) => number;
    readonly worldengine_get_entity_ground_height: (a: number, b: number, c: number) => number;
    readonly worldengine_get_mesh_terrain_height: (a: number, b: number, c: number) => number;
    readonly worldengine_get_terrain_height: (a: number, b: number, c: number) => number;
    readonly worldengine_get_world_seed: (a: number) => bigint;
    readonly worldengine_has_chunk_local_coords: (a: number) => number;
    readonly worldengine_has_multi_trunk_collision: (a: number) => number;
    readonly worldengine_has_rust_broadleaf: (a: number) => number;
    readonly worldengine_heightfield_segs: (a: number) => number;
    readonly worldengine_is_inside_lake: (a: number, b: number, c: number) => number;
    readonly worldengine_is_near_water: (a: number, b: number, c: number) => number;
    readonly worldengine_is_under_water: (a: number, b: number, c: number) => number;
    readonly worldengine_layer_capacity: (a: number, b: number) => number;
    readonly worldengine_new: () => [number, number, number];
    readonly worldengine_new_with_seed: (a: bigint) => [number, number, number];
    readonly worldengine_prop_chunk_grid: (a: number) => number;
    readonly worldengine_resolve_entity_pos_3d: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: any) => void;
    readonly worldengine_resolve_entity_pose_3d: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: any) => void;
    readonly worldengine_resolve_player_pos: (a: number, b: number, c: number, d: number, e: number, f: number, g: any) => void;
    readonly worldengine_sample_biome_id: (a: number, b: number, c: number) => number;
    readonly worldengine_sample_surface_tilt: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: any) => void;
    readonly worldengine_set_world_seed: (a: number, b: bigint) => void;
    readonly worldengine_simplify_env_mesh: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number) => number;
    readonly worldengine_staged_chunk_layer_len: (a: number, b: number) => number;
    readonly worldengine_take_chunk_layer_matrices: (a: number, b: number) => [number, number];
    readonly worldengine_take_opt_indices: (a: number) => [number, number];
    readonly worldengine_take_opt_normals: (a: number) => [number, number];
    readonly worldengine_take_opt_positions: (a: number) => [number, number];
    readonly worldengine_take_opt_uvs: (a: number) => [number, number];
    readonly worldengine_take_terrain_biome_weights: (a: number) => [number, number];
    readonly worldengine_take_terrain_colors: (a: number) => [number, number];
    readonly worldengine_take_terrain_indices: (a: number) => [number, number];
    readonly worldengine_take_terrain_min_height: (a: number) => number;
    readonly worldengine_take_terrain_normals: (a: number) => [number, number];
    readonly worldengine_take_terrain_positions: (a: number) => [number, number];
    readonly worldengine_take_terrain_uvs: (a: number) => [number, number];
    readonly worldengine_take_terrain_water_depths: (a: number) => [number, number];
    readonly worldengine_terrain_biome_weights_len: (a: number) => number;
    readonly worldengine_terrain_colors_len: (a: number) => number;
    readonly worldengine_terrain_indices_len: (a: number) => number;
    readonly worldengine_terrain_normals_len: (a: number) => number;
    readonly worldengine_terrain_positions_len: (a: number) => number;
    readonly worldengine_terrain_uvs_len: (a: number) => number;
    readonly worldengine_terrain_water_depths_len: (a: number) => number;
    readonly worldengine_wrap_grass_field: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: number, o: any, p: number, q: number, r: any) => number;
    readonly worldengine_wrap_grass_field_compact: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number, i: number, j: number, k: number, l: number, m: number, n: any, o: number, p: number, q: any) => number;
    readonly worldengine_write_all_layer_bounds: (a: number, b: number, c: any) => number;
    readonly worldengine_write_all_layer_matrices: (a: number, b: number, c: any) => number;
    readonly worldengine_write_chunk_layer_matrices: (a: number, b: number, c: number, d: number, e: any) => number;
    readonly worldengine_write_chunk_layer_matrices_to: (a: number, b: number, c: any) => number;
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
