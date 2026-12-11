import {
  getTerrainHeight as getTerrainHeightTs,
  isInsideLake as isInsideLakeTs,
  WORLD_CONFIG,
} from "../config/world";
import type { IWorldMathEngine } from "./wasmTypes";

export class FallbackTsWorldEngine implements IWorldMathEngine {
  public readonly isWasm = false;
  public readonly hasMeshOpt = false;
  public readonly hasMinimap = false;
  public readonly hasStaticChunks = false;
  public readonly hasPoseTilt = false;
  public readonly hasGrassWrap = false;
  public readonly hasGpuExports = false;
  public readonly hasInfiniteWorld = false;
  public readonly hasChunkLocalCoords = true;
  public readonly hasMinimapRegion = true;
  private worldSeed = WORLD_CONFIG.worldSeed ?? 20261130;
  private positions = new Float32Array(0);
  private normals = new Float32Array(0);
  private uvs = new Float32Array(0);
  private colors = new Float32Array(0);
  private biomeWeights = new Float32Array(0);
  private minHeight = 0;
  private indices = new Uint32Array(0);

  public set_world_seed(seed: number): void {
    this.worldSeed = seed;
  }

  public get_world_seed(): number {
    return this.worldSeed;
  }

  public sample_biome_id(_x: number, _z: number): number {
    return 0;
  }

  public is_under_water(x: number, z: number): boolean {
    return this.is_inside_lake(x, z);
  }

  public get_terrain_height(x: number, z: number): number {
    return getTerrainHeightTs(x, z);
  }

  public get_mesh_terrain_height(x: number, z: number): number {
    if (WORLD_CONFIG.infiniteWorld) {
      return getTerrainHeightTs(x, z);
    }
    const cfg = WORLD_CONFIG;
    const segs = Math.max(1, cfg.terrainSegments);
    const half = cfg.terrainSize * 0.5;
    const cell = cfg.terrainSize / segs;
    const gx = Math.max(0, Math.min(segs - 0.0001, (x + half) / cell));
    const gz = Math.max(0, Math.min(segs - 0.0001, (z + half) / cell));
    const ix = Math.floor(gx);
    const iz = Math.floor(gz);
    const u = gx - ix;
    const v = gz - iz;
    const x0 = ix * cell - half;
    const x1 = x0 + cell;
    const z0 = iz * cell - half;
    const z1 = z0 + cell;
    const hd = getTerrainHeightTs(x1, z0);
    const hb = getTerrainHeightTs(x0, z1);
    if (u + v <= 1) {
      const ha = getTerrainHeightTs(x0, z0);
      return ha + u * (hd - ha) + v * (hb - ha);
    }
    const hc = getTerrainHeightTs(x1, z1);
    return hc + (1 - u) * (hb - hc) + (1 - v) * (hd - hc);
  }

  public heightfield_segs(): number { return 0; }
  public copy_heightfield(): Float32Array { return new Float32Array(0); }

  public is_inside_lake(x: number, z: number): boolean {
    return isInsideLakeTs(x, z);
  }

  public is_near_water(x: number, z: number): boolean {
    const cfg = WORLD_CONFIG;
    const r1 = cfg.oasisRadius + 6;
    if ((x - cfg.oasisX) ** 2 + (z - cfg.oasisZ) ** 2 <= r1 * r1) return true;
    const r2 = cfg.highlandLakeRadius + 6;
    return (x - cfg.highlandLakeX) ** 2 + (z - cfg.highlandLakeZ) ** 2 <= r2 * r2;
  }

  public get_entity_ground_height(x: number, z: number): number {
    const gy = this.get_mesh_terrain_height(x, z);
    return this.is_inside_lake(x, z) ? Math.max(WORLD_CONFIG.waterLevel - 0.85, gy) : gy;
  }

  public resolve_player_pos(x: number, z: number, _r: number, outXyz: Float64Array): void {
    const lim = WORLD_CONFIG.infiniteWorld ? 1_000_000 : WORLD_CONFIG.islandLimit;
    const rx = Math.max(-lim, Math.min(lim, x));
    const rz = Math.max(-lim, Math.min(lim, z));
    outXyz[0] = rx;
    outXyz[1] = this.get_entity_ground_height(rx, rz);
    outXyz[2] = rz;
  }

  public resolve_entity_pos_3d(
    x: number,
    z: number,
    radius: number,
    _stepHeight: number,
    outXyz: Float64Array,
  ): void {
    this.resolve_player_pos(x, z, radius, outXyz);
  }

  public resolve_entity_pose_3d(
    x: number,
    z: number,
    rot: number,
    radius: number,
    stepHeight: number,
    halfLen: number,
    halfWidth: number,
    outPose: Float64Array,
  ): void {
    this.resolve_player_pos(x, z, radius, outPose);
    const tilt = new Float32Array(2);
    this.sample_surface_tilt(outPose[0], outPose[2], rot, halfLen, halfWidth, stepHeight, tilt);
    outPose[3] = tilt[0];
    outPose[4] = tilt[1];
  }

  public sample_surface_tilt(
    x: number,
    z: number,
    rot: number,
    halfLen: number,
    halfWidth: number,
    _stepHeight: number,
    outTilt: Float32Array,
  ): void {
    const len = Math.max(0.5, halfLen);
    const wid = Math.max(0.35, halfWidth);
    const s = Math.sin(rot);
    const c = Math.cos(rot);
    const hf = this.get_entity_ground_height(x + s * len, z + c * len);
    const hb = this.get_entity_ground_height(x - s * len, z - c * len);
    const hl = this.get_entity_ground_height(x + c * wid, z - s * wid);
    const hr = this.get_entity_ground_height(x - c * wid, z + s * wid);
    outTilt[0] = Math.max(-0.42, Math.min(0.42, -Math.atan2(hf - hb, 2 * len)));
    outTilt[1] = Math.max(-0.28, Math.min(0.28, Math.atan2(hl - hr, 2 * wid)));
  }

  public wrap_grass_field(): boolean { return false; }

  public calc_growth_visual_scale(growth: number): number {
    return 0.12 + 1.45 * Math.max(0.25, Math.min(1.6, growth));
  }

  public build_terrain(): void {
    this.build_terrain_chunk(0, 0, 1);
  }

  public build_terrain_chunk(cx: number, cz: number, gridSize: number): void {
    const cfg = WORLD_CONFIG;
    const grid = Math.max(1, gridSize);
    const totalSegs = Math.max(grid, cfg.terrainSegments);
    const ixStart = Math.floor((cx * totalSegs) / grid);
    const ixEnd = Math.floor(((cx + 1) * totalSegs) / grid);
    const izStart = Math.floor((cz * totalSegs) / grid);
    const izEnd = Math.floor(((cz + 1) * totalSegs) / grid);
    const sx = Math.max(1, ixEnd - ixStart);
    const sz = Math.max(1, izEnd - izStart);
    const vx = sx + 1;
    const total = vx * (sz + 1);
    const half = cfg.terrainSize * 0.5;
    const step = cfg.terrainSize / totalSegs;
    const eps = step * 0.5;
    this.positions = new Float32Array(total * 3);
    this.normals = new Float32Array(total * 3);
    this.uvs = new Float32Array(total * 2);
    this.colors = new Float32Array(total * 3);
    this.indices = new Uint32Array(sx * sz * 6);
    let p = 0;
    let uIdx = 0;
    for (let iz = izStart; iz <= izEnd; iz++) {
      const z = iz * step - half;
      const v = iz / totalSegs;
      for (let ix = ixStart; ix <= ixEnd; ix++) {
        const x = ix * step - half;
        const u = ix / totalSegs;
        this.positions[p] = x;
        this.positions[p + 1] = getTerrainHeightTs(x, z);
        this.positions[p + 2] = z;
        const nx = getTerrainHeightTs(x - eps, z) - getTerrainHeightTs(x + eps, z);
        const ny = 2 * eps;
        const nz = getTerrainHeightTs(x, z - eps) - getTerrainHeightTs(x, z + eps);
        const inv = 1 / Math.max(1e-6, Math.hypot(nx, ny, nz));
        this.normals[p] = nx * inv;
        this.normals[p + 1] = ny * inv;
        this.normals[p + 2] = nz * inv;
        this.colors[p] = 0.48;
        this.colors[p + 1] = 0.62;
        this.colors[p + 2] = 0.42;
        this.uvs[uIdx++] = u;
        this.uvs[uIdx++] = v;
        p += 3;
      }
    }
    let idx = 0;
    for (let lz = 0; lz < sz; lz++) {
      for (let lx = 0; lx < sx; lx++) {
        const a = lz * vx + lx;
        const b = (lz + 1) * vx + lx;
        const c = (lz + 1) * vx + lx + 1;
        const d = lz * vx + lx + 1;
        this.indices[idx++] = a;
        this.indices[idx++] = b;
        this.indices[idx++] = d;
        this.indices[idx++] = b;
        this.indices[idx++] = c;
        this.indices[idx++] = d;
      }
    }
  }

  public build_infinite_terrain_chunk(
    cx: number,
    cz: number,
    segs: number,
    skirtDepth: number,
  ): number {
    const out = buildFallbackInfiniteChunk(cx, cz, segs, skirtDepth);
    this.positions = out.positions;
    this.normals = out.normals;
    this.uvs = out.uvs;
    this.colors = out.colors;
    this.biomeWeights = out.biomeWeights;
    this.indices = out.indices;
    this.minHeight = out.minHeight;
    return out.minHeight;
  }

  public take_terrain_positions(): Float32Array { return this.positions; }
  public take_terrain_normals(): Float32Array { return this.normals; }
  public take_terrain_uvs(): Float32Array { return this.uvs; }
  public take_terrain_colors(): Float32Array { return this.colors; }
  public take_terrain_biome_weights(): Float32Array { return this.biomeWeights; }
  public take_terrain_min_height(): number { return this.minHeight; }
  public take_terrain_indices(): Uint32Array { return this.indices; }
  public build_chunk_props(_cx: number, _cz: number): void {}
  public take_chunk_layer_matrices(_layerId: number): Float32Array { return new Float32Array(0); }
  public layer_capacity(): number { return 0; }
  public write_all_layer_matrices(): number { return 0; }
  public write_all_layer_bounds(): number { return 0; }
  public build_minimap_rgba(): Uint8Array | null { return null; }
  public build_minimap_region_rgba(
    centerX: number,
    centerZ: number,
    span: number,
    pxSize: number,
  ): Uint8Array | null {
    return buildFallbackMinimapRegionRgba(centerX, centerZ, span, pxSize);
  }
  public simplify_env_mesh(): number { return 0; }
  public take_opt_positions(): Float32Array { return new Float32Array(0); }
  public take_opt_normals(): Float32Array { return new Float32Array(0); }
  public take_opt_uvs(): Float32Array { return new Float32Array(0); }
  public take_opt_indices(): Uint32Array { return new Uint32Array(0); }
  public prop_chunk_grid(): number { return 0; }
  public chunk_layer_count(): number { return 0; }
  public write_chunk_layer_matrices(): number { return 0; }
  public get_chunk_layer_bounds(): boolean { return false; }
}

export interface FallbackChunkBuffers {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  biomeWeights: Float32Array;
  indices: Uint32Array;
  minHeight: number;
  isChunkLocal: boolean;
}

/** Tạo lưới chunk địa hình dự phòng trên TypeScript theo tọa độ chunk-local (0..chunkSize). */
export function buildFallbackInfiniteChunk(
  cx: number,
  cz: number,
  segsIn: number,
  skirtDepth: number,
): FallbackChunkBuffers {
  const segs = Math.max(1, Math.floor(segsIn));
  const chunkSize = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : 64;
  const originX = cx * chunkSize;
  const originZ = cz * chunkSize;
  const step = chunkSize / segs;
  const eps = Math.min(1, step) * 0.5;
  const vertsRow = segs + 1;
  const mainVerts = vertsRow * vertsRow;
  const hasSkirt = skirtDepth > 0;
  const totalVerts = mainVerts + (hasSkirt ? vertsRow * 4 : 0);

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = new Float32Array(totalVerts * 3);
  const biomeWeights = new Float32Array(totalVerts * 4);
  const indexCount = (segs * segs * 2 + (hasSkirt ? segs * 4 * 2 : 0)) * 3;
  const indices = new Uint32Array(indexCount);

  let minHeight = Number.POSITIVE_INFINITY;
  let vi = 0;
  for (let iz = 0; iz <= segs; iz++) {
    const localZ = iz * step;
    const z = originZ + localZ;
    const v = iz / segs;
    for (let ix = 0; ix <= segs; ix++) {
      const localX = ix * step;
      const x = originX + localX;
      const u = ix / segs;
      const y = getTerrainHeightTs(x, z);
      if (y < minHeight) minHeight = y;

      const p3 = vi * 3;
      const p2 = vi * 2;
      const p4 = vi * 4;
      positions[p3] = localX;
      positions[p3 + 1] = y;
      positions[p3 + 2] = localZ;
      uvs[p2] = u;
      uvs[p2 + 1] = v;

      const nx = getTerrainHeightTs(x - eps, z) - getTerrainHeightTs(x + eps, z);
      const ny = 2 * eps;
      const nz = getTerrainHeightTs(x, z - eps) - getTerrainHeightTs(x, z + eps);
      const inv = 1 / Math.max(1e-6, Math.hypot(nx, ny, nz));
      normals[p3] = nx * inv;
      normals[p3 + 1] = ny * inv;
      normals[p3 + 2] = nz * inv;

      colors[p3] = y < WORLD_CONFIG.waterLevel ? 0.34 : y > 22 ? 0.78 : 0.44;
      colors[p3 + 1] = y < WORLD_CONFIG.waterLevel ? 0.42 : y > 22 ? 0.82 : 0.62;
      colors[p3 + 2] = y < WORLD_CONFIG.waterLevel ? 0.32 : y > 22 ? 0.86 : 0.38;
      biomeWeights[p4] = 1;
      vi++;
    }
  }

  let idx = 0;
  for (let lz = 0; lz < segs; lz++) {
    for (let lx = 0; lx < segs; lx++) {
      const a = lz * vertsRow + lx;
      const b = (lz + 1) * vertsRow + lx;
      const c = (lz + 1) * vertsRow + lx + 1;
      const d = lz * vertsRow + lx + 1;
      indices[idx++] = a;
      indices[idx++] = b;
      indices[idx++] = d;
      indices[idx++] = b;
      indices[idx++] = c;
      indices[idx++] = d;
    }
  }

  if (hasSkirt) {
    const pushStrip = (
      srcAt: (i: number) => number,
      flip: boolean,
    ) => {
      const start = vi;
      for (let i = 0; i <= segs; i++) {
        const s = srcAt(i);
        const sp3 = s * 3;
        const sp2 = s * 2;
        const sp4 = s * 4;
        const dp3 = vi * 3;
        const dp2 = vi * 2;
        const dp4 = vi * 4;
        positions[dp3] = positions[sp3];
        positions[dp3 + 1] = positions[sp3 + 1] - skirtDepth;
        positions[dp3 + 2] = positions[sp3 + 2];
        normals[dp3] = normals[sp3];
        normals[dp3 + 1] = normals[sp3 + 1];
        normals[dp3 + 2] = normals[sp3 + 2];
        uvs[dp2] = uvs[sp2];
        uvs[dp2 + 1] = uvs[sp2 + 1];
        colors[dp3] = colors[sp3];
        colors[dp3 + 1] = colors[sp3 + 1];
        colors[dp3 + 2] = colors[sp3 + 2];
        biomeWeights[dp4] = biomeWeights[sp4];
        biomeWeights[dp4 + 1] = biomeWeights[sp4 + 1];
        biomeWeights[dp4 + 2] = biomeWeights[sp4 + 2];
        biomeWeights[dp4 + 3] = biomeWeights[sp4 + 3];
        vi++;
      }
      for (let i = 0; i < segs; i++) {
        const v0 = srcAt(i);
        const v1 = srcAt(i + 1);
        const s0 = start + i;
        const s1 = start + i + 1;
        if (flip) {
          indices[idx++] = v0;
          indices[idx++] = s0;
          indices[idx++] = v1;
          indices[idx++] = v1;
          indices[idx++] = s0;
          indices[idx++] = s1;
        } else {
          indices[idx++] = v0;
          indices[idx++] = v1;
          indices[idx++] = s0;
          indices[idx++] = v1;
          indices[idx++] = s1;
          indices[idx++] = s0;
        }
      }
    };
    pushStrip((ix) => ix, false);
    pushStrip((ix) => segs * vertsRow + ix, true);
    pushStrip((iz) => iz * vertsRow, true);
    pushStrip((iz) => iz * vertsRow + segs, false);
  }

  return {
    positions,
    normals,
    uvs,
    colors,
    biomeWeights,
    indices,
    minHeight: Number.isFinite(minHeight) ? minHeight : 0,
    isChunkLocal: true,
  };
}

/** Dựng ảnh RGBA vùng bản đồ dự phòng trên TS khi WASM chưa có `build_minimap_region_rgba`. */
export function buildFallbackMinimapRegionRgba(
  centerX: number,
  centerZ: number,
  span: number,
  pxSize: number,
): Uint8Array {
  const size = Math.max(64, Math.min(1024, Math.round(pxSize)));
  const safeSpan = Number.isFinite(span) && span > 1 ? span : 1024;
  const out = new Uint8Array(size * size * 4);
  const half = size * 0.5;
  const invScale = safeSpan / size;
  const waterLevel = WORLD_CONFIG.waterLevel;

  for (let py = 0; py < size; py++) {
    const wz = centerZ + (py + 0.5 - half) * invScale;
    for (let px = 0; px < size; px++) {
      const wx = centerX + (px + 0.5 - half) * invScale;
      const h = getTerrainHeightTs(wx, wz);
      let r = 61;
      let g = 107;
      let b = 60;
      if (h < waterLevel - 0.05) {
        r = 14;
        g = 140;
        b = 215;
      } else if (h < 0.4) {
        r = 128;
        g = 114;
        b = 82;
      } else if (h < 7.5) {
        r = 56;
        g = 100;
        b = 58;
      } else if (h < 16.5) {
        r = 44;
        g = 82;
        b = 50;
      } else if (h < 28.0) {
        r = 88;
        g = 96;
        b = 108;
      } else {
        r = 142;
        g = 152;
        b = 166;
      }
      const modVal = ((h % 8) + 8) % 8;
      if (modVal < 0.35 && h >= waterLevel - 0.05) {
        r = Math.max(0, r - 18);
        g = Math.max(0, g - 18);
        b = Math.max(0, b - 18);
      }
      const idx = (py * size + px) * 4;
      out[idx] = r;
      out[idx + 1] = g;
      out[idx + 2] = b;
      out[idx + 3] = 255;
    }
  }
  return out;
}