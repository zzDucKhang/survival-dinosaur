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
  private positions = new Float32Array(0);
  private normals = new Float32Array(0);
  private uvs = new Float32Array(0);
  private colors = new Float32Array(0);
  private indices = new Uint32Array(0);

  public get_terrain_height(x: number, z: number): number {
    return getTerrainHeightTs(x, z);
  }

  public get_mesh_terrain_height(x: number, z: number): number {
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
    const lim = WORLD_CONFIG.islandLimit;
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

  public calc_growth_visual_scale(growth: number): number {
    return 0.17 + 1.15 * Math.max(0.3, Math.min(1.35, growth));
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

  public take_terrain_positions(): Float32Array { return this.positions; }
  public take_terrain_normals(): Float32Array { return this.normals; }
  public take_terrain_uvs(): Float32Array { return this.uvs; }
  public take_terrain_colors(): Float32Array { return this.colors; }
  public take_terrain_indices(): Uint32Array { return this.indices; }
  public layer_capacity(): number { return 0; }
  public cull_props_frustum(): void {}
  public write_layer_near_matrices(): number { return 0; }
  public write_layer_far_matrices(): number { return 0; }
  public build_minimap_rgba(): Uint8Array | null { return null; }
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