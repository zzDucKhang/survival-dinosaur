import { WORLD_CONFIG } from "../../config/world";

const MASK_64 = 0xffffffffffffffffn;
const INV_TWO_POW_53 = 1.0 / 9007199254740992.0;
const CHUNK_SUB_GRID = 8;
const BROADLEAF_SCALES = [3.2, 4.6, 6.2, 8.2] as const;

function splitMix64(zIn: bigint): bigint {
  let z = zIn & MASK_64;
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK_64;
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK_64;
  return (z ^ (z >> 31n)) & MASK_64;
}

function hash2D(ix: number, iz: number, seed: bigint): bigint {
  let h = (seed ^ 0x9e3779b97f4a7c15n) & MASK_64;
  h = splitMix64(h ^ ((BigInt.asUintN(64, BigInt(Math.trunc(ix))) * 0x9e3779b97f4a7c15n) & MASK_64));
  h = splitMix64(h ^ ((BigInt.asUintN(64, BigInt(Math.trunc(iz))) * 0xc2b2ae3d27d4eb4fn) & MASK_64));
  return splitMix64(h);
}

function hashToFloat01(h: bigint): number {
  return Number((h >> 11n) & 0x1fffffffffffffn) * INV_TWO_POW_53;
}

function biomeBaseAndBroadleafProb(biomeId: number): [number, number] {
  switch (biomeId) {
    case 1: // PineForest
      return [0.07 + 0.16 + 0.12, 0.05];
    case 2: // Swamp
      return [0.03 + 0.04 + 0.06, 0.035];
    case 3: // Desert
      return [0.17 + 0.0 + 0.008, 0.0];
    case 4: // Highlands
      return [0.21 + 0.05 + 0.03, 0.025];
    default: // Plains
      return [0.05 + 0.03 + 0.02, 0.06];
  }
}

export interface BroadleafChunkOutput {
  matrices: Float32Array;
  trunks: Float64Array; // [x, z, radius, ...]
}

export function generateBroadleafTreesForChunk(
  cx: number,
  cz: number,
  worldSeedNum: number,
  isChunkLocal: boolean,
  getTerrainHeight: (x: number, z: number) => number,
  sampleBiomeId: (x: number, z: number) => number,
): BroadleafChunkOutput {
  const chunkSize = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : 64;
  const waterLevel = WORLD_CONFIG.waterLevel;
  const cellSize = chunkSize / CHUNK_SUB_GRID;
  const originX = cx * chunkSize;
  const originZ = cz * chunkSize;
  const seed = BigInt.asUintN(64, BigInt(Math.trunc(worldSeedNum || 20261130)));
  const chunkSeed = hash2D(cx, cz, seed);

  const mats: number[] = [];
  const trunks: number[] = [];

  for (let gz = 0; gz < CHUNK_SUB_GRID; gz++) {
    for (let gx = 0; gx < CHUNK_SUB_GRID; gx++) {
      const cellSeed = hash2D(gx, gz, chunkSeed);
      const jx = hashToFloat01(splitMix64(cellSeed ^ 0x1111111111111111n));
      const jz = hashToFloat01(splitMix64(cellSeed ^ 0x2222222222222222n));
      const x = originX + (gx + 0.12 + jx * 0.76) * cellSize;
      const z = originZ + (gz + 0.12 + jz * 0.76) * cellSize;
      if (x * x + z * z < 16 * 16) continue;

      const biomeId = sampleBiomeId(x, z);
      const [usedProb, broadleafProb] = biomeBaseAndBroadleafProb(biomeId);
      if (broadleafProb <= 0) continue;

      const roleRoll = hashToFloat01(splitMix64(cellSeed ^ 0x3333333333333333n));
      if (roleRoll < usedProb || roleRoll >= usedProb + broadleafProb) continue;

      const r1 = splitMix64(cellSeed ^ 0x4444444444444444n);
      const r2 = splitMix64(cellSeed ^ 0x5555555555555555n);
      const r3 = splitMix64(cellSeed ^ 0x6666666666666666n);
      const r4 = splitMix64(cellSeed ^ 0x7777777777777777n);

      const scale = BROADLEAF_SCALES[Number(r1 % 4n)];
      const isSwamp = biomeId === 2;
      const minClearance = isSwamp ? waterLevel + 0.1 : waterLevel + 0.28;
      const maxY = biomeId === 4 ? 17.5 : 22.0;

      const h0 = getTerrainHeight(x, z);
      const h1 = getTerrainHeight(x - 1.2, z);
      const h2 = getTerrainHeight(x + 1.2, z);
      const h3 = getTerrainHeight(x, z - 1.2);
      const h4 = getTerrainHeight(x, z + 1.2);
      const hMin = Math.min(h0, h1, h2, h3, h4);
      const hMax = Math.max(h0, h1, h2, h3, h4);
      if (hMin < minClearance || h0 > maxY || hMax - hMin > 1.45) continue;

      const yaw = hashToFloat01(r2) * Math.PI * 2;
      const pitch = (Number(r3 % 5n) - 2) * 0.01;
      const roll = (Number(r4 % 3n) - 1) * 0.01;

      const sY = Math.sin(yaw);
      const cY = Math.cos(yaw);
      const sX = Math.sin(pitch);
      const cX = Math.cos(pitch);
      const sZ = Math.sin(roll);
      const cZ = Math.cos(roll);

      // Column-major Y * X * Z * scale matrix matching Three.js Matrix4
      mats.push(
        (cY * cZ + sY * sX * sZ) * scale,
        (cX * sZ) * scale,
        (-sY * cZ + cY * sX * sZ) * scale,
        0,
        (-cY * sZ + sY * sX * cZ) * scale,
        (cX * cZ) * scale,
        (sY * sZ + cY * sX * cZ) * scale,
        0,
        (sY * cX) * scale,
        -sX * scale,
        (cY * cX) * scale,
        0,
        x - (isChunkLocal ? originX : 0),
        hMin - 0.08,
        z - (isChunkLocal ? originZ : 0),
        1,
      );

      trunks.push(x, z, Math.max(0.28, 0.095 * scale));
    }
  }

  return {
    matrices: new Float32Array(mats),
    trunks: new Float64Array(trunks),
  };
}
