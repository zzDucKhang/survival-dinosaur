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
