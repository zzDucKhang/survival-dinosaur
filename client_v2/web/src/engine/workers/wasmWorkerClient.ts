import {
  getLoadedWorldMathEngine,
  loadWorldMathEngine,
} from "../wasmBridge";
import {
  buildFallbackInfiniteChunk,
  buildFallbackMinimapRegionRgba,
} from "../wasmFallback";
import { generateBroadleafTreesForChunk } from "../world/broadleafTreeGen";

export interface SimplifiedBuffersResult {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
}

export interface BuildInfiniteChunkRequest {
  cx: number;
  cz: number;
  segs: number;
  skirtDepth: number;
  includeProps: boolean;
}

export interface InfiniteChunkBuildResult {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  biomeWeights: Float32Array;
  indices: Uint32Array;
  minHeight: number;
  waterDepths?: Float32Array;
  propLayers?: Float32Array[];
  isChunkLocal: boolean;
}

export interface ChunkPropsBuildResult {
  layers: Float32Array[];
  isChunkLocal: boolean;
}

interface WorkerResponse {
  id: number;
  ok: boolean;
  positions?: Float32Array;
  normals?: Float32Array;
  uvs?: Float32Array;
  colors?: Float32Array;
  biomeWeights?: Float32Array;
  indices?: Uint32Array;
  minHeight?: number;
  waterDepths?: Float32Array;
  propLayers?: Float32Array[];
  isChunkLocal?: boolean;
  rgba?: Uint8Array;
}

const LAYER_COUNT = 7;
const WORKER_POOL_SIZE =
  typeof navigator !== "undefined" && typeof navigator.hardwareConcurrency === "number"
    ? Math.min(4, Math.max(2, Math.floor(navigator.hardwareConcurrency / 2)))
    : 2;
const workers: Worker[] = [];
let rrIndex = 0;
let workerDisabled = false;
let nextId = 1;
let desiredWorldSeed: number | null = null;
const pending = new Map<number, (res: WorkerResponse | null) => void>();

function spawnWorker(syncInitialSeed = true): Worker | null {
  if (workerDisabled || typeof Worker === "undefined") return null;
  try {
    const w = new Worker(new URL("./wasmTaskWorker.ts", import.meta.url), {
      type: "module",
    });
    w.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const res = event.data;
      const resolver = pending.get(res.id);
      if (resolver) {
        pending.delete(res.id);
        resolver(res);
      }
    };
    w.onerror = () => {
      workerDisabled = true;
      for (const resolve of pending.values()) resolve(null);
      pending.clear();
      for (const item of workers) item.terminate();
      workers.length = 0;
    };
    if (syncInitialSeed && desiredWorldSeed !== null) {
      w.postMessage({ id: 0, type: "setSeed", worldSeed: desiredWorldSeed });
    }
    return w;
  } catch {
    workerDisabled = true;
    return null;
  }
}

function ensureWorker(syncInitialSeed = true): Worker | null {
  if (workerDisabled || typeof Worker === "undefined") return null;
  if (workers.length < WORKER_POOL_SIZE) {
    const w = spawnWorker(syncInitialSeed);
    if (w) {
      workers.push(w);
      return w;
    }
  }
  if (workers.length === 0) return null;
  const w = workers[rrIndex % workers.length];
  rrIndex = (rrIndex + 1) % workers.length;
  return w;
}

function sendTask(
  payload: Record<string, unknown>,
  transfers: Transferable[],
): Promise<WorkerResponse | null> {
  if (payload.type === "setSeed" && workers.length > 0) {
    const seed = payload.worldSeed;
    for (const w of workers) {
      try {
        w.postMessage({ id: 0, type: "setSeed", worldSeed: seed });
      } catch {
        // ignore
      }
    }
    return Promise.resolve({ id: 0, ok: true });
  }
  const w = ensureWorker(payload.type !== "setSeed");
  if (!w) return Promise.resolve(null);

  const id = nextId++;
  return new Promise((resolve) => {
    pending.set(id, resolve);
    try {
      w.postMessage({ ...payload, id }, transfers);
    } catch {
      pending.delete(id);
      resolve(null);
    }
  });
}

async function getMathWithSyncedSeed() {
  const math = getLoadedWorldMathEngine() ?? (await loadWorldMathEngine());
  if (desiredWorldSeed !== null && math.get_world_seed() !== desiredWorldSeed) {
    math.set_world_seed(desiredWorldSeed);
  }
  return math;
}

function collectMainThreadProps(
  math: {
    build_chunk_props: (cx: number, cz: number) => void;
    take_chunk_layer_matrices: (id: number) => Float32Array;
    get_world_seed: () => number;
    hasChunkLocalCoords: boolean;
    get_terrain_height: (x: number, z: number) => number;
    sample_biome_id: (x: number, z: number) => number;
  },
  cx: number,
  cz: number,
): Float32Array[] {
  math.build_chunk_props(cx, cz);
  const layers: Float32Array[] = [];
  for (let i = 0; i < 6; i++) {
    layers.push(math.take_chunk_layer_matrices(i));
  }
  layers.push(
    generateBroadleafTreesForChunk(
      cx,
      cz,
      math.get_world_seed(),
      math.hasChunkLocalCoords,
      math.get_terrain_height,
      math.sample_biome_id,
    ).matrices,
  );
  return layers;
}

/** Tái chế ArrayBuffer địa hình đã upload lên GPU về Worker Pool (Ping-Pong Transferables). */
export function recycleChunkBuffers(data: InfiniteChunkBuildResult): void {
  if (workers.length === 0) return;
  const views: ArrayBufferView[] = [
    data.positions,
    data.normals,
    data.uvs,
    data.colors,
    data.biomeWeights,
    data.indices,
  ];
  const seen = new Set<ArrayBuffer>();
  const buffers: ArrayBuffer[] = [];
  for (const v of views) {
    const b = v.buffer;
    if (v.byteLength > 0 && b instanceof ArrayBuffer && !seen.has(b)) {
      seen.add(b);
      buffers.push(b);
    }
  }
  if (buffers.length === 0) return;
  const w = workers[rrIndex % workers.length];
  rrIndex = (rrIndex + 1) % workers.length;
  try {
    w.postMessage({ id: 0, type: "recycleBuffers", buffers }, buffers);
  } catch {
    // ignore
  }
}

/** Đồng bộ worldSeed cho Web Worker (tự lưu để áp lại nếu Worker khởi tạo sau). */
export async function setWorkerWorldSeed(seed: number): Promise<boolean> {
  if (!Number.isFinite(seed)) return false;
  desiredWorldSeed = seed;
  const res = await sendTask({ type: "setSeed", worldSeed: seed }, []);
  return Boolean(res?.ok);
}

/** Sinh địa hình + props 1 chunk vô hạn trong Web Worker (Zero-Copy Transferables), tự fallback về Main Thread. */
export async function buildInfiniteChunkInWorker(
  req: BuildInfiniteChunkRequest,
): Promise<InfiniteChunkBuildResult | null> {
  const res = await sendTask(
    {
      type: "buildChunk",
      cx: req.cx,
      cz: req.cz,
      segs: req.segs,
      skirtDepth: req.skirtDepth,
      includeProps: req.includeProps,
    },
    [],
  );

  if (
    res &&
    res.ok &&
    res.positions &&
    res.indices &&
    res.positions.length > 0 &&
    res.indices.length > 0
  ) {
    return {
      positions: res.positions,
      normals: res.normals ?? new Float32Array(0),
      uvs: res.uvs ?? new Float32Array(0),
      colors: res.colors ?? new Float32Array(0),
      biomeWeights: res.biomeWeights ?? new Float32Array(0),
      indices: res.indices,
      minHeight: res.minHeight ?? 0,
      waterDepths: res.waterDepths,
      propLayers: res.propLayers,
      isChunkLocal: Boolean(res.isChunkLocal),
    };
  }

  const math = await getMathWithSyncedSeed();
  if (math.hasInfiniteWorld) {
    const minHeight = math.build_infinite_terrain_chunk(
      req.cx,
      req.cz,
      req.segs,
      req.skirtDepth,
    );
    const positions = math.take_terrain_positions();
    const normals = math.take_terrain_normals();
    const uvs = math.take_terrain_uvs();
    const colors = math.take_terrain_colors();
    const biomeWeights = math.take_terrain_biome_weights();
    const indices = math.take_terrain_indices();

    if (positions.length > 0 && indices.length > 0) {
      const propLayers = req.includeProps
        ? collectMainThreadProps(math, req.cx, req.cz)
        : undefined;
      return {
        positions,
        normals,
        uvs,
        colors,
        biomeWeights,
        indices,
        minHeight,
        propLayers,
        isChunkLocal: math.hasChunkLocalCoords,
      };
    }
  }

  const fb = buildFallbackInfiniteChunk(req.cx, req.cz, req.segs, req.skirtDepth);
  return {
    ...fb,
    propLayers: req.includeProps
      ? Array.from({ length: LAYER_COUNT }, () => new Float32Array(0))
      : undefined,
  };
}

/** Sinh riêng 6 lớp prop matrices của 1 chunk khi chunk bước vào bán kính prop từ rìa ngoài. */
export async function buildChunkPropsInWorker(
  cx: number,
  cz: number,
): Promise<ChunkPropsBuildResult | null> {
  const res = await sendTask({ type: "buildProps", cx, cz }, []);
  if (res && res.ok && Array.isArray(res.propLayers)) {
    return {
      layers: res.propLayers,
      isChunkLocal: Boolean(res.isChunkLocal),
    };
  }

  const math = await getMathWithSyncedSeed();
  if (!math.hasInfiniteWorld) return null;
  return {
    layers: collectMainThreadProps(math, cx, cz),
    isChunkLocal: math.hasChunkLocalCoords,
  };
}

/** Rút gọn lưới .glb trong Web Worker (Zero-Copy Transferables -> 0ms chặn Main Thread). */
export async function simplifyMeshInWorker(
  positions: Float32Array,
  normals: Float32Array,
  uvs: Float32Array,
  indices: Uint32Array,
  targetTris: number,
  alphaMask: boolean,
): Promise<SimplifiedBuffersResult | null> {
  const res = await sendTask(
    {
      type: "simplify",
      positions,
      normals,
      uvs,
      indices,
      targetTris,
      alphaMask,
    },
    [positions.buffer, normals.buffer, uvs.buffer, indices.buffer],
  );

  if (
    !res ||
    !res.ok ||
    !res.positions ||
    !res.indices ||
    res.positions.length === 0 ||
    res.indices.length === 0
  ) {
    return null;
  }

  return {
    positions: res.positions,
    normals: res.normals ?? new Float32Array(0),
    uvs: res.uvs ?? new Float32Array(0),
    indices: res.indices,
  };
}

/** Dựng bản đồ toàn đảo RGBA 600×600 trong Web Worker ngoài Main Thread. */
export async function buildMinimapInWorker(
  pxSize: number,
): Promise<Uint8Array | null> {
  const res = await sendTask({ type: "minimap", pxSize }, []);
  if (!res || !res.ok || !res.rgba || res.rgba.length === 0) {
    return null;
  }
  return res.rgba;
}

/** Dựng ảnh RGBA bản đồ vùng vô hạn `span × span` quanh `(centerX, centerZ)` trong Web Worker. */
export async function buildMinimapRegionInWorker(
  centerX: number,
  centerZ: number,
  span: number,
  pxSize: number,
): Promise<Uint8Array | null> {
  const res = await sendTask(
    { type: "minimapRegion", centerX, centerZ, span, pxSize },
    [],
  );
  if (res && res.ok && res.rgba && res.rgba.length > 0) {
    return res.rgba;
  }
  const math = await getMathWithSyncedSeed();
  const wasmRgba = math.build_minimap_region_rgba(centerX, centerZ, span, pxSize);
  if (wasmRgba && wasmRgba.length > 0) {
    return wasmRgba;
  }
  return buildFallbackMinimapRegionRgba(centerX, centerZ, span, pxSize);
}
