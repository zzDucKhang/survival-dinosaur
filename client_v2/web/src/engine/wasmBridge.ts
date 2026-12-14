import { localEngineMutable } from "../store/mutableCache";
import { FallbackTsWorldEngine } from "./wasmFallback";
import type { IWorldMathEngine, RawRustEngine } from "./wasmTypes";
import { BroadleafTreeCollider, ChunkTreeCollider } from "./world/treeCollision";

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
      const wrapped = wrapRustEngine(rust);
      if (Number.isFinite(localEngineMutable.worldSeed)) {
        wrapped.set_world_seed(localEngineMutable.worldSeed);
      }
      return wrapped;
    } catch (err) {
      console.warn("[Engine] Lỗi nạp Rust WASM, chuyển sang fallback TS:", err);
    }
  }
  const fallback = new FallbackTsWorldEngine();
  if (Number.isFinite(localEngineMutable.worldSeed)) {
    fallback.set_world_seed(localEngineMutable.worldSeed);
  }
  return fallback;
}

function wrapRustEngine(inner: RawRustEngine): IWorldMathEngine {
  const hasChunks = typeof inner.build_terrain_chunk === "function";
  const hasMinimap = typeof inner.build_minimap_rgba === "function";
  const hasMeshOpt = typeof inner.simplify_env_mesh === "function";
  const hasStaticChunks = typeof inner.prop_chunk_grid === "function";
  const hasResolve3d = typeof inner.resolve_entity_pos_3d === "function";
  const hasPoseTilt = typeof inner.resolve_entity_pose_3d === "function";
  const hasGrassWrap =
    typeof inner.wrap_grass_field === "function" &&
    inner.wrap_grass_field.length >= 11;
  const hasGpuExports =
    typeof inner.copy_heightfield === "function" &&
    typeof inner.write_all_layer_matrices === "function" &&
    typeof inner.write_all_layer_bounds === "function";
  const hasInfiniteWorld =
    typeof inner.build_infinite_terrain_chunk === "function" &&
    typeof inner.set_world_seed === "function";
  const hasChunkLocalCoords =
    typeof inner.has_chunk_local_coords === "function" &&
    Boolean(inner.has_chunk_local_coords());
  const hasMinimapRegion =
    typeof inner.build_minimap_region_rgba === "function";
  const hasMultiTrunkCollision =
    typeof inner.has_multi_trunk_collision === "function" &&
    Boolean(inner.has_multi_trunk_collision());
  const treeCollider =
    !hasMultiTrunkCollision &&
    typeof inner.build_chunk_props === "function" &&
    typeof inner.take_chunk_layer_matrices === "function"
      ? new ChunkTreeCollider(
          () =>
            typeof inner.get_world_seed === "function"
              ? Number(inner.get_world_seed())
              : localEngineMutable.worldSeed,
          (cx, cz) => inner.build_chunk_props?.(cx, cz),
          (layerId) =>
            inner.take_chunk_layer_matrices?.(layerId) ?? new Float32Array(0),
          hasChunkLocalCoords,
        )
      : null;
  const broadleafCollider = new BroadleafTreeCollider(
    () =>
      typeof inner.get_world_seed === "function"
        ? Number(inner.get_world_seed())
        : localEngineMutable.worldSeed,
    (x, z) => inner.get_terrain_height(x, z),
    (x, z) => inner.sample_biome_id?.(x, z) ?? 0,
  );
  const hasRustBroadleaf =
    typeof (inner as unknown as { has_rust_broadleaf?: () => boolean }).has_rust_broadleaf ===
      "function" &&
    Boolean((inner as unknown as { has_rust_broadleaf: () => boolean }).has_rust_broadleaf());
  const treePushBuf = new Float64Array(2);

  const resolveWithTrees = (
    r: number,
    out: Float64Array,
    reResolve: (px: number, pz: number) => void,
  ) => {
    if (treeCollider && treeCollider.resolve(out[0], out[2], r, treePushBuf)) {
      reResolve(treePushBuf[0], treePushBuf[1]);
      if (treeCollider.resolve(out[0], out[2], r, treePushBuf)) {
        out[0] = treePushBuf[0];
        out[2] = treePushBuf[1];
        out[1] = Math.max(
          out[1],
          inner.get_entity_ground_height(out[0], out[2]),
        );
      }
    }
    if (!hasRustBroadleaf && broadleafCollider.resolve(out[0], out[2], r, treePushBuf)) {
      reResolve(treePushBuf[0], treePushBuf[1]);
      if (broadleafCollider.resolve(out[0], out[2], r, treePushBuf)) {
        out[0] = treePushBuf[0];
        out[2] = treePushBuf[1];
        out[1] = Math.max(
          out[1],
          inner.get_entity_ground_height(out[0], out[2]),
        );
      }
    }
  };

  return {
    isWasm: true,
    hasMeshOpt,
    hasMinimap,
    hasStaticChunks,
    hasPoseTilt,
    hasGrassWrap,
    hasGpuExports,
    hasInfiniteWorld,
    hasChunkLocalCoords,
    hasMinimapRegion,
    set_world_seed: (seed) => {
      if (typeof inner.set_world_seed === "function") {
        try {
          inner.set_world_seed(BigInt(Math.trunc(seed)));
        } catch {
          inner.set_world_seed(seed);
        }
      }
    },
    get_world_seed: () =>
      typeof inner.get_world_seed === "function"
        ? Number(inner.get_world_seed())
        : localEngineMutable.worldSeed,
    build_terrain: () => inner.build_terrain(),
    build_terrain_chunk: (cx, cz, grid) =>
      hasChunks && inner.build_terrain_chunk
        ? inner.build_terrain_chunk(cx, cz, grid)
        : inner.build_terrain(),
    build_infinite_terrain_chunk: (cx, cz, segs, skirtDepth) =>
      hasInfiniteWorld && inner.build_infinite_terrain_chunk
        ? inner.build_infinite_terrain_chunk(cx, cz, segs, skirtDepth)
        : 0,
    take_terrain_positions: () => inner.take_terrain_positions(),
    take_terrain_normals: () => inner.take_terrain_normals(),
    take_terrain_uvs: () => inner.take_terrain_uvs(),
    take_terrain_colors: () => inner.take_terrain_colors(),
    take_terrain_biome_weights: () =>
      inner.take_terrain_biome_weights?.() ?? new Float32Array(0),
    take_terrain_min_height: () => inner.take_terrain_min_height?.() ?? 0,
    take_terrain_indices: () => inner.take_terrain_indices(),
    build_chunk_props: (cx, cz) => {
      inner.build_chunk_props?.(cx, cz);
    },
    take_chunk_layer_matrices: (layerId) =>
      inner.take_chunk_layer_matrices?.(layerId) ?? new Float32Array(0),
    get_terrain_height: (x, z) => inner.get_terrain_height(x, z),
    get_mesh_terrain_height: (x, z) => inner.get_mesh_terrain_height(x, z),
    get_entity_ground_height: (x, z) => inner.get_entity_ground_height(x, z),
    sample_biome_id: (x, z) => inner.sample_biome_id?.(x, z) ?? 0,
    heightfield_segs: () => inner.heightfield_segs?.() ?? 0,
    copy_heightfield: () => inner.copy_heightfield?.() ?? new Float32Array(0),
    is_under_water: (x, z) =>
      typeof inner.is_under_water === "function"
        ? inner.is_under_water(x, z)
        : inner.is_inside_lake(x, z),
    is_inside_lake: (x, z) => inner.is_inside_lake(x, z),
    is_near_water: (x, z) => inner.is_near_water(x, z),
    find_nearest_water_points: (() => {
      const fn = (
        inner as unknown as {
          find_nearest_water_points?: (px: number, pz: number, maxPoints: number) => Float32Array;
        }
      ).find_nearest_water_points;
      return typeof fn === "function" ? (px, pz, maxPoints) => fn.call(inner, px, pz, maxPoints) : undefined;
    })(),
    resolve_player_pos: (x, z, r, out) => {
      inner.resolve_player_pos(x, z, r, out);
      resolveWithTrees(r, out, (px, pz) => inner.resolve_player_pos(px, pz, r, out));
    },
    resolve_entity_pos_3d: (x, z, r, stepH, out) => {
      if (hasResolve3d && inner.resolve_entity_pos_3d) {
        inner.resolve_entity_pos_3d(x, z, r, stepH, out);
        resolveWithTrees(r, out, (px, pz) =>
          inner.resolve_entity_pos_3d!(px, pz, r, stepH, out),
        );
      } else {
        inner.resolve_player_pos(x, z, r, out);
        resolveWithTrees(r, out, (px, pz) => inner.resolve_player_pos(px, pz, r, out));
      }
    },
    resolve_entity_pose_3d: (x, z, rot, r, stepH, halfL, halfW, out) => {
      if (hasPoseTilt && inner.resolve_entity_pose_3d) {
        inner.resolve_entity_pose_3d(x, z, rot, r, stepH, halfL, halfW, out);
        resolveWithTrees(r, out, (px, pz) =>
          inner.resolve_entity_pose_3d!(px, pz, rot, r, stepH, halfL, halfW, out),
        );
      } else {
        if (hasResolve3d && inner.resolve_entity_pos_3d) {
          inner.resolve_entity_pos_3d(x, z, r, stepH, out);
          resolveWithTrees(r, out, (px, pz) =>
            inner.resolve_entity_pos_3d!(px, pz, r, stepH, out),
          );
        } else {
          inner.resolve_player_pos(x, z, r, out);
          resolveWithTrees(r, out, (px, pz) => inner.resolve_player_pos(px, pz, r, out));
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
    wrap_grass_field: (cx, cz, originX, originZ, span, count, forceAll, bx, bz, posScale, meta) =>
      hasGrassWrap && inner.wrap_grass_field
        ? inner.wrap_grass_field(cx, cz, originX, originZ, span, count, forceAll, bx, bz, posScale, meta)
        : false,
    wrap_grass_field_compact: (() => {
      const fn = (
        inner as unknown as {
          wrap_grass_field_compact?: (
            cx: number,
            cz: number,
            originX: number,
            originZ: number,
            span: number,
            count: number,
            bx: Float32Array,
            bz: Float32Array,
            posScale: Float32Array,
            meta: Float32Array,
          ) => number;
        }
      ).wrap_grass_field_compact;
      return typeof fn === "function"
        ? (cx, cz, originX, originZ, span, count, bx, bz, posScale, meta) =>
            fn.call(inner, cx, cz, originX, originZ, span, count, bx, bz, posScale, meta)
        : undefined;
    })(),
    calc_growth_visual_scale: (g) => inner.calc_growth_visual_scale(g),
    layer_capacity: (id) => inner.layer_capacity(id),
    write_all_layer_matrices: (id, dst) =>
      hasGpuExports && inner.write_all_layer_matrices
        ? inner.write_all_layer_matrices(id, dst)
        : 0,
    write_all_layer_bounds: (id, dst) =>
      hasGpuExports && inner.write_all_layer_bounds
        ? inner.write_all_layer_bounds(id, dst)
        : 0,
    build_minimap_rgba: (pxSize) =>
      hasMinimap && inner.build_minimap_rgba ? inner.build_minimap_rgba(pxSize) : null,
    build_minimap_region_rgba: (centerX, centerZ, span, pxSize) =>
      hasMinimapRegion && inner.build_minimap_region_rgba
        ? inner.build_minimap_region_rgba(centerX, centerZ, span, pxSize)
        : null,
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