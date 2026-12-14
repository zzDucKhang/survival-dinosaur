import { WORLD_CONFIG } from "../../config/world";
import { generateBroadleafTreesForChunk } from "../world/broadleafTreeGen";

interface RawWorkerRust {
  set_world_seed?: (seed: bigint | number) => void;
  get_world_seed?: () => bigint | number;
  get_terrain_height?: (x: number, z: number) => number;
  sample_biome_id?: (x: number, z: number) => number;
  build_infinite_terrain_chunk?: (
    cx: number,
    cz: number,
    segs: number,
    skirtDepth: number,
  ) => number;
  take_terrain_positions?: () => Float32Array;
  take_terrain_normals?: () => Float32Array;
  take_terrain_uvs?: () => Float32Array;
  take_terrain_colors?: () => Float32Array;
  take_terrain_biome_weights?: () => Float32Array;
  take_terrain_water_depths?: () => Float32Array;
  take_terrain_indices?: () => Uint32Array;
  terrain_positions_len?: () => number;
  copy_terrain_positions_to?: (dst: Float32Array) => number;
  terrain_normals_len?: () => number;
  copy_terrain_normals_to?: (dst: Float32Array) => number;
  terrain_uvs_len?: () => number;
  copy_terrain_uvs_to?: (dst: Float32Array) => number;
  terrain_colors_len?: () => number;
  copy_terrain_colors_to?: (dst: Float32Array) => number;
  terrain_biome_weights_len?: () => number;
  copy_terrain_biome_weights_to?: (dst: Float32Array) => number;
  terrain_water_depths_len?: () => number;
  copy_terrain_water_depths_to?: (dst: Float32Array) => number;
  terrain_indices_len?: () => number;
  copy_terrain_indices_to?: (dst: Uint32Array) => number;
  staged_chunk_layer_len?: (layerId: number) => number;
  write_chunk_layer_matrices_to?: (layerId: number, dst: Float32Array) => number;
  build_terrain_water_depths?: (cx: number, cz: number, segs: number) => Float32Array;
  build_chunk_props?: (cx: number, cz: number) => void;
  take_chunk_layer_matrices?: (layerId: number) => Float32Array;
  has_chunk_local_coords?: () => boolean;
  has_rust_broadleaf?: () => boolean;
  simplify_env_mesh?: (
    pos: Float32Array,
    norm: Float32Array,
    uv: Float32Array,
    idx: Uint32Array,
    targetTris: number,
    alphaMask: boolean,
  ) => number;
  take_opt_positions?: () => Float32Array;
  take_opt_normals?: () => Float32Array;
  take_opt_uvs?: () => Float32Array;
  take_opt_indices?: () => Uint32Array;
  build_minimap_rgba?: (pxSize: number) => Uint8Array;
  build_minimap_region_rgba?: (
    centerX: number,
    centerZ: number,
    span: number,
    pxSize: number,
  ) => Uint8Array;
}

interface WasmPkgShape {
  default: () => Promise<unknown>;
  WorldEngine: new () => RawWorkerRust;
}

type WorkerRequest =
  | { id: number; type: "setSeed"; worldSeed: number | string | bigint }
  | {
      id: number;
      type: "buildChunk";
      cx: number;
      cz: number;
      segs: number;
      skirtDepth: number;
      includeProps: boolean;
    }
  | { id: number; type: "buildProps"; cx: number; cz: number }
  | {
      id: number;
      type: "minimapRegion";
      centerX: number;
      centerZ: number;
      span: number;
      pxSize: number;
    }
  | {
      id: number;
      type: "simplify";
      positions: Float32Array;
      normals: Float32Array;
      uvs: Float32Array;
      indices: Uint32Array;
      targetTris: number;
      alphaMask: boolean;
    }
  | { id: number; type: "minimap"; pxSize: number }
  | { id: number; type: "recycleBuffers"; buffers: ArrayBuffer[] };

const recycledFloat32 = new Map<number, Float32Array[]>();
const MAX_RECYCLED_PER_LEN = 24;

function allocFloat32(len: number): Float32Array {
  if (len <= 0) return new Float32Array(0);
  const bucket = recycledFloat32.get(len);
  const reused = bucket?.pop();
  return reused ?? new Float32Array(len);
}

function allocUint32(len: number): Uint32Array {
  if (len <= 0) return new Uint32Array(0);
  const bucket = recycledFloat32.get(len);
  const reused = bucket?.pop();
  if (reused && reused.buffer.byteLength === len * 4) {
    return new Uint32Array(reused.buffer);
  }
  return new Uint32Array(len);
}

const WASM_LAYER_COUNT = 6;
const WATER_SEGS = 16;
const WATER_ROW = WATER_SEGS + 1;
const WATER_VERTS = WATER_ROW * WATER_ROW;
const wasmLoaders = import.meta.glob("../../wasm-pkg/dino_wasm_core.js");
let enginePromise: Promise<RawWorkerRust | null> | null = null;
let pendingWorldSeed: number | string | bigint | null = null;

function applySeedToEngine(
  eng: RawWorkerRust,
  seed: number | string | bigint,
): boolean {
  if (typeof eng.set_world_seed !== "function") return false;
  try {
    const big =
      typeof seed === "bigint"
        ? seed
        : typeof seed === "string"
          ? BigInt(seed)
          : BigInt(Math.trunc(seed));
    eng.set_world_seed(big);
    return true;
  } catch {
    try {
      eng.set_world_seed(Number(seed));
      return true;
    } catch {
      return false;
    }
  }
}

function collectTransfers(arrays: ArrayBufferView[]): Transferable[] {
  const seen = new Set<ArrayBuffer>();
  const out: Transferable[] = [];
  for (const view of arrays) {
    const buf = view.buffer;
    if (view.byteLength > 0 && buf instanceof ArrayBuffer && !seen.has(buf)) {
      seen.add(buf);
      out.push(buf);
    }
  }
  return out;
}

function takeChunkProps(
  eng: RawWorkerRust,
  cx: number,
  cz: number,
  isChunkLocal: boolean,
): Float32Array[] {
  if (!eng.build_chunk_props || !eng.take_chunk_layer_matrices) return [];
  eng.build_chunk_props(cx, cz);
  const hasRustBroadleaf =
    typeof eng.has_rust_broadleaf === "function" && eng.has_rust_broadleaf();
  const layers: Float32Array[] = [];
  const count = hasRustBroadleaf ? WASM_LAYER_COUNT + 1 : WASM_LAYER_COUNT;
  const useZeroCopy =
    typeof eng.staged_chunk_layer_len === "function" &&
    typeof eng.write_chunk_layer_matrices_to === "function";
  for (let i = 0; i < count; i++) {
    if (useZeroCopy) {
      const len = eng.staged_chunk_layer_len!(i);
      const arr = new Float32Array(len);
      if (len > 0) {
        eng.write_chunk_layer_matrices_to!(i, arr);
      }
      layers.push(arr);
    } else {
      layers.push(eng.take_chunk_layer_matrices(i));
    }
  }
  if (!hasRustBroadleaf) {
    const seedNum =
      typeof eng.get_world_seed === "function"
        ? Number(eng.get_world_seed())
        : Number(pendingWorldSeed ?? WORLD_CONFIG.worldSeed ?? 20261130);
    const getH = (x: number, z: number) => eng.get_terrain_height?.(x, z) ?? 0;
    const getB = (x: number, z: number) => eng.sample_biome_id?.(x, z) ?? 0;
    layers.push(generateBroadleafTreesForChunk(cx, cz, seedNum, isChunkLocal, getH, getB).matrices);
  }
  return layers;
}

function getWorkerEngine(): Promise<RawWorkerRust | null> {
  if (!enginePromise) {
    enginePromise = (async () => {
      const loader = wasmLoaders["../../wasm-pkg/dino_wasm_core.js"];
      if (!loader) return null;
      try {
        const mod = (await loader()) as WasmPkgShape;
        await mod.default();
        const eng = new mod.WorldEngine();
        if (pendingWorldSeed !== null) {
          applySeedToEngine(eng, pendingWorldSeed);
        }
        return eng;
      } catch {
        return null;
      }
    })();
  }
  return enginePromise;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  if (req.type === "recycleBuffers") {
    for (const buf of req.buffers) {
      if (!(buf instanceof ArrayBuffer) || buf.byteLength === 0 || (buf.byteLength & 3) !== 0) {
        continue;
      }
      const len = buf.byteLength >>> 2;
      let bucket = recycledFloat32.get(len);
      if (!bucket) {
        bucket = [];
        recycledFloat32.set(len, bucket);
      }
      if (bucket.length < MAX_RECYCLED_PER_LEN) {
        bucket.push(new Float32Array(buf));
      }
    }
    return;
  }
  if (req.type === "setSeed") {
    pendingWorldSeed = req.worldSeed;
  }

  const eng = await getWorkerEngine();
  if (!eng) {
    self.postMessage({ id: req.id, ok: false });
    return;
  }

  try {
    if (req.type === "setSeed") {
      const ok = applySeedToEngine(eng, req.worldSeed);
      self.postMessage({ id: req.id, ok });
      return;
    }

    if (req.type === "buildChunk") {
      if (
        !eng.build_infinite_terrain_chunk ||
        !eng.take_terrain_positions ||
        !eng.take_terrain_normals ||
        !eng.take_terrain_uvs ||
        !eng.take_terrain_colors ||
        !eng.take_terrain_indices
      ) {
        self.postMessage({ id: req.id, ok: false });
        return;
      }
      const minHeight = eng.build_infinite_terrain_chunk(
        req.cx,
        req.cz,
        req.segs,
        req.skirtDepth,
      );
      const useZeroCopyTerrain =
        typeof eng.terrain_positions_len === "function" &&
        typeof eng.copy_terrain_positions_to === "function" &&
        typeof eng.terrain_normals_len === "function" &&
        typeof eng.copy_terrain_normals_to === "function" &&
        typeof eng.terrain_uvs_len === "function" &&
        typeof eng.copy_terrain_uvs_to === "function" &&
        typeof eng.terrain_colors_len === "function" &&
        typeof eng.copy_terrain_colors_to === "function" &&
        typeof eng.terrain_indices_len === "function" &&
        typeof eng.copy_terrain_indices_to === "function";

      let positions: Float32Array;
      let normals: Float32Array;
      let uvs: Float32Array;
      let colors: Float32Array;
      let biomeWeights: Float32Array;
      let waterDepths: Float32Array | undefined;
      let indices: Uint32Array;

      if (useZeroCopyTerrain) {
        const pLen = eng.terrain_positions_len!();
        positions = allocFloat32(pLen);
        if (pLen > 0) eng.copy_terrain_positions_to!(positions);

        const nLen = eng.terrain_normals_len!();
        normals = allocFloat32(nLen);
        if (nLen > 0) eng.copy_terrain_normals_to!(normals);

        const uLen = eng.terrain_uvs_len!();
        uvs = allocFloat32(uLen);
        if (uLen > 0) eng.copy_terrain_uvs_to!(uvs);

        const cLen = eng.terrain_colors_len!();
        colors = allocFloat32(cLen);
        if (cLen > 0) eng.copy_terrain_colors_to!(colors);

        const bwLen = eng.terrain_biome_weights_len?.() ?? 0;
        biomeWeights = allocFloat32(bwLen);
        if (bwLen > 0) eng.copy_terrain_biome_weights_to?.(biomeWeights);

        if (minHeight < WORLD_CONFIG.waterLevel + 0.15) {
          const wdLen = eng.terrain_water_depths_len?.() ?? 0;
          if (wdLen === WATER_VERTS && eng.copy_terrain_water_depths_to) {
            waterDepths = new Float32Array(wdLen);
            eng.copy_terrain_water_depths_to(waterDepths);
          } else if (typeof eng.build_terrain_water_depths === "function") {
            waterDepths = eng.build_terrain_water_depths(req.cx, req.cz, WATER_SEGS);
          }
        }

        const iLen = eng.terrain_indices_len!();
        indices = allocUint32(iLen);
        if (iLen > 0) eng.copy_terrain_indices_to!(indices);
      } else {
        positions = eng.take_terrain_positions();
        normals = eng.take_terrain_normals();
        uvs = eng.take_terrain_uvs();
        colors = eng.take_terrain_colors();
        biomeWeights =
          eng.take_terrain_biome_weights?.() ?? new Float32Array(0);
        if (minHeight < WORLD_CONFIG.waterLevel + 0.15) {
          if (typeof eng.take_terrain_water_depths === "function") {
            const taken = eng.take_terrain_water_depths();
            if (taken.length === WATER_VERTS) {
              waterDepths = taken;
            }
          }
          if (!waterDepths) {
            if (typeof eng.build_terrain_water_depths === "function") {
              waterDepths = eng.build_terrain_water_depths(req.cx, req.cz, WATER_SEGS);
            } else if (typeof eng.get_terrain_height === "function") {
              waterDepths = new Float32Array(WATER_VERTS);
              const chunkSize = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : 64;
              const step = chunkSize / WATER_SEGS;
              const originX = req.cx * chunkSize;
              const originZ = req.cz * chunkSize;
              const wl = WORLD_CONFIG.waterLevel;
              let vi = 0;
              for (let iz = 0; iz <= WATER_SEGS; iz++) {
                const wz = originZ + iz * step;
                for (let ix = 0; ix <= WATER_SEGS; ix++) {
                  const wx = originX + ix * step;
                  waterDepths[vi++] = wl - eng.get_terrain_height(wx, wz);
                }
              }
            }
          }
        }
        indices = eng.take_terrain_indices();
      }

      if (positions.length === 0 || indices.length === 0) {
        self.postMessage({ id: req.id, ok: false });
        return;
      }

      const isChunkLocal =
        typeof eng.has_chunk_local_coords === "function" &&
        Boolean(eng.has_chunk_local_coords());
      const propLayers = req.includeProps
        ? takeChunkProps(eng, req.cx, req.cz, isChunkLocal)
        : undefined;
      const transfers = collectTransfers([
        positions,
        normals,
        uvs,
        colors,
        biomeWeights,
        indices,
        ...(waterDepths ? [waterDepths] : []),
        ...(propLayers ?? []),
      ]);
      self.postMessage(
        {
          id: req.id,
          ok: true,
          positions,
          normals,
          uvs,
          colors,
          biomeWeights,
          indices,
          minHeight,
          waterDepths,
          propLayers,
          isChunkLocal,
        },
        { transfer: transfers },
      );
      return;
    }

    if (req.type === "buildProps") {
      if (!eng.build_chunk_props || !eng.take_chunk_layer_matrices) {
        self.postMessage({ id: req.id, ok: false });
        return;
      }
      const isChunkLocal =
        typeof eng.has_chunk_local_coords === "function" &&
        Boolean(eng.has_chunk_local_coords());
      const propLayers = takeChunkProps(eng, req.cx, req.cz, isChunkLocal);
      const transfers = collectTransfers(propLayers);
      self.postMessage(
        { id: req.id, ok: true, propLayers, isChunkLocal },
        { transfer: transfers },
      );
      return;
    }

    if (req.type === "minimapRegion") {
      const rgba = eng.build_minimap_region_rgba?.(
        req.centerX,
        req.centerZ,
        req.span,
        req.pxSize,
      );
      if (!rgba || rgba.length === 0) {
        self.postMessage({ id: req.id, ok: false });
        return;
      }
      self.postMessage(
        { id: req.id, ok: true, rgba },
        { transfer: [rgba.buffer] },
      );
      return;
    }

    if (req.type === "simplify") {
      if (!eng.simplify_env_mesh) {
        self.postMessage({ id: req.id, ok: false });
        return;
      }
      const outTris = eng.simplify_env_mesh(
        req.positions,
        req.normals,
        req.uvs,
        req.indices,
        req.targetTris,
        req.alphaMask,
      );
      if (outTris <= 0) {
        self.postMessage({ id: req.id, ok: false });
        return;
      }
      const positions = eng.take_opt_positions?.() ?? new Float32Array(0);
      const normals = eng.take_opt_normals?.() ?? new Float32Array(0);
      const uvs = eng.take_opt_uvs?.() ?? new Float32Array(0);
      const indices = eng.take_opt_indices?.() ?? new Uint32Array(0);
      const transfers = collectTransfers([positions, normals, uvs, indices]);
      self.postMessage(
        { id: req.id, ok: true, positions, normals, uvs, indices },
        { transfer: transfers },
      );
      return;
    }

    if (req.type === "minimap") {
      const rgba = eng.build_minimap_rgba?.(req.pxSize);
      if (!rgba || rgba.length === 0) {
        self.postMessage({ id: req.id, ok: false });
        return;
      }
      self.postMessage(
        { id: req.id, ok: true, rgba },
        { transfer: [rgba.buffer] },
      );
    }
  } catch {
    self.postMessage({ id: req.id, ok: false });
  }
};
