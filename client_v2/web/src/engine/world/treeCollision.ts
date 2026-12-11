import { WORLD_CONFIG } from "../../config/world";
import { generateBroadleafTreesForChunk } from "./broadleafTreeGen";

const MAX_CACHED_CHUNKS = 128;

// Khớp 100% với SPRUCE_TRUNKS & PINE_TRUNKS trong chunk_props.rs / chunk_props.go
const SPRUCE_TRUNKS: ReadonlyArray<readonly [number, number, number]> = [
  [0.0, 0.0, 0.38],
  [-0.48, 3.145, 0.3],
  [0.0, 5.07, 0.17],
];

const PINE_TRUNKS: ReadonlyArray<readonly [number, number, number]> = [
  [-0.956, -0.014, 0.08],
  [0.044, -0.024, 0.08],
  [1.039, -0.024, 0.08],
];

function appendTrunksFromMatrices(
  out: number[],
  matrices: Float32Array,
  trunks: ReadonlyArray<readonly [number, number, number]>,
  originX: number,
  originZ: number,
): void {
  const count = Math.floor(matrices.length / 16);
  for (let i = 0; i < count; i++) {
    const o = i * 16;
    const scale = Math.hypot(matrices[o], matrices[o + 1], matrices[o + 2]);
    if (!(scale > 0.01)) continue;
    const ix = originX + matrices[o + 12];
    const iz = originZ + matrices[o + 14];
    const m0 = matrices[o];
    const m2 = matrices[o + 2];
    const m8 = matrices[o + 8];
    const m10 = matrices[o + 10];
    for (let t = 0; t < trunks.length; t++) {
      const [lx, lz, lr] = trunks[t];
      out.push(
        ix + lx * m0 + lz * m8,
        iz + lx * m2 + lz * m10,
        Math.max(0.22, lr * scale),
      );
    }
  }
}

/**
 * Bộ giải va chạm thân cây đa trụ (spruce + pine) đồng bộ 100% với ma trận render từ WASM & Go Server.
 */
export class ChunkTreeCollider {
  private readonly chunkSize: number;
  private readonly isChunkLocal: boolean;
  private readonly getSeed: () => number;
  private readonly buildProps: (cx: number, cz: number) => void;
  private readonly takeMatrices: (layerId: number) => Float32Array;
  private readonly cache = new Map<string, Float64Array>();
  private lastSeed = Number.NaN;

  constructor(
    getSeed: () => number,
    buildProps: (cx: number, cz: number) => void,
    takeMatrices: (layerId: number) => Float32Array,
    isChunkLocal: boolean,
  ) {
    this.chunkSize = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : 64;
    this.getSeed = getSeed;
    this.buildProps = buildProps;
    this.takeMatrices = takeMatrices;
    this.isChunkLocal = isChunkLocal;
  }

  private getChunkTrunks(cx: number, cz: number): Float64Array {
    const seed = this.getSeed();
    if (seed !== this.lastSeed) {
      this.cache.clear();
      this.lastSeed = seed;
    }

    const key = `${cx},${cz}`;
    const cached = this.cache.get(key);
    if (cached) {
      this.cache.delete(key);
      this.cache.set(key, cached);
      return cached;
    }

    this.buildProps(cx, cz);
    const spruceMats = this.takeMatrices(2);
    const pineMats = this.takeMatrices(3);
    const ox = this.isChunkLocal ? cx * this.chunkSize : 0;
    const oz = this.isChunkLocal ? cz * this.chunkSize : 0;

    const flat: number[] = [];
    if (spruceMats.length >= 16) {
      appendTrunksFromMatrices(flat, spruceMats, SPRUCE_TRUNKS, ox, oz);
    }
    if (pineMats.length >= 16) {
      appendTrunksFromMatrices(flat, pineMats, PINE_TRUNKS, ox, oz);
    }

    const arr = new Float64Array(flat);
    if (this.cache.size >= MAX_CACHED_CHUNKS) {
      const oldest = this.cache.keys().next().value;
      if (oldest !== undefined) this.cache.delete(oldest);
    }
    this.cache.set(key, arr);
    return arr;
  }

  public resolve(
    xIn: number,
    zIn: number,
    entityRadius: number,
    outXZ: Float64Array,
  ): boolean {
    let x = xIn;
    let z = zIn;
    let pushedAny = false;
    const cx = Math.floor(x / this.chunkSize);
    const cz = Math.floor(z / this.chunkSize);

    for (let pass = 0; pass < 3; pass++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const trunks = this.getChunkTrunks(cx + dx, cz + dz);
          for (let i = 0; i < trunks.length; i += 3) {
            const tr = trunks[i + 2];
            if (tr <= 0.55 && tr < entityRadius * 0.55) continue;
            const odx = x - trunks[i];
            const odz = z - trunks[i + 1];
            const minDist = tr + entityRadius;
            const distSq = odx * odx + odz * odz;
            if (distSq < minDist * minDist) {
              pushedAny = true;
              if (distSq < 1e-6) {
                x += minDist;
              } else {
                const dist = Math.sqrt(distSq);
                const push = minDist - dist;
                x += (odx / dist) * push;
                z += (odz / dist) * push;
              }
            }
          }
        }
      }
    }

    outXZ[0] = x;
    outXZ[1] = z;
    return pushedAny;
  }
}

export class BroadleafTreeCollider {
  private readonly chunkSize: number;
  private readonly getSeed: () => number;
  private readonly getTerrainHeight: (x: number, z: number) => number;
  private readonly sampleBiomeId: (x: number, z: number) => number;
  private readonly cache = new Map<string, Float64Array>();
  private lastSeed = Number.NaN;

  constructor(
    getSeed: () => number,
    getTerrainHeight: (x: number, z: number) => number,
    sampleBiomeId: (x: number, z: number) => number,
  ) {
    this.chunkSize = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : 64;
    this.getSeed = getSeed;
    this.getTerrainHeight = getTerrainHeight;
    this.sampleBiomeId = sampleBiomeId;
  }

  private getChunkTrunks(cx: number, cz: number): Float64Array {
    const seed = this.getSeed();
    if (seed !== this.lastSeed) {
      this.cache.clear();
      this.lastSeed = seed;
    }

    const key = `${cx},${cz}`;
    const cached = this.cache.get(key);
    if (cached) {
      this.cache.delete(key);
      this.cache.set(key, cached);
      return cached;
    }

    const { trunks } = generateBroadleafTreesForChunk(
      cx,
      cz,
      seed,
      true,
      this.getTerrainHeight,
      this.sampleBiomeId,
    );
    if (this.cache.size >= MAX_CACHED_CHUNKS) {
      const oldest = this.cache.keys().next().value;
      if (oldest !== undefined) this.cache.delete(oldest);
    }
    this.cache.set(key, trunks);
    return trunks;
  }

  public resolve(
    xIn: number,
    zIn: number,
    entityRadius: number,
    outXZ: Float64Array,
  ): boolean {
    let x = xIn;
    let z = zIn;
    let pushedAny = false;
    const cx = Math.floor(x / this.chunkSize);
    const cz = Math.floor(z / this.chunkSize);

    for (let pass = 0; pass < 2; pass++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const trunks = this.getChunkTrunks(cx + dx, cz + dz);
          for (let i = 0; i < trunks.length; i += 3) {
            const tr = trunks[i + 2];
            if (tr <= 0.55 && tr < entityRadius * 0.55) continue;
            const odx = x - trunks[i];
            const odz = z - trunks[i + 1];
            const minDist = tr + entityRadius;
            const distSq = odx * odx + odz * odz;
            if (distSq < minDist * minDist) {
              pushedAny = true;
              if (distSq < 1e-6) {
                x += minDist;
              } else {
                const dist = Math.sqrt(distSq);
                const push = minDist - dist;
                x += (odx / dist) * push;
                z += (odz / dist) * push;
              }
            }
          }
        }
      }
    }

    outXZ[0] = x;
    outXZ[1] = z;
    return pushedAny;
  }
}
