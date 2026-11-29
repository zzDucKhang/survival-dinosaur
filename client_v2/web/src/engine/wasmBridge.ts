import { FallbackTsWorldEngine } from "./wasmFallback";

export interface IWorldMathEngine {
  readonly isWasm: boolean;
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
  resolve_player_pos(
    x: number,
    z: number,
    radius: number,
    outXyz: Float64Array,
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
}

type RawRustEngine = Omit<IWorldMathEngine, "isWasm"> & {
  cull_props?: (
    px: number,
    pz: number,
    tm: number,
    rm: number,
    dm: number,
    dl: number,
  ) => void;
  write_layer_matrices?: (layerId: number, dst: Float32Array) => number;
};

interface WasmModuleShape {
  default: () => Promise<unknown>;
  WorldEngine: new () => RawRustEngine;
}

const wasmLoaders = import.meta.glob("../wasm-pkg/dino_wasm_core.js");
let cachedPromise: Promise<IWorldMathEngine> | null = null;

export function loadWorldMathEngine(): Promise<IWorldMathEngine> {
  if (!cachedPromise) {
    cachedPromise = initEngine();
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
      console.log("[Engine] Đã nạp lõi tính toán Rust WASM thành công.");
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

  return {
    isWasm: true,
    build_terrain: () => inner.build_terrain(),
    build_terrain_chunk: (cx, cz, grid) =>
      hasChunks ? inner.build_terrain_chunk(cx, cz, grid) : inner.build_terrain(),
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
    calc_growth_visual_scale: (g) => inner.calc_growth_visual_scale(g),
    layer_capacity: (id) => inner.layer_capacity(id),
    cull_props_frustum: (cx, cz, planes, tn, tf, rn, rf, dm, dl) => {
      if (hasFrustum) {
        inner.cull_props_frustum(cx, cz, planes, tn, tf, rn, rf, dm, dl);
      } else {
        inner.cull_props?.(cx, cz, tf, rf, dm, dl);
      }
    },
    write_layer_near_matrices: (id, dst) =>
      hasFrustum
        ? inner.write_layer_near_matrices(id, dst)
        : (inner.write_layer_matrices?.(id, dst) ?? 0),
    write_layer_far_matrices: (id, dst) =>
      hasFrustum ? inner.write_layer_far_matrices(id, dst) : 0,
  };
}