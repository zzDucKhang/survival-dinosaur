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