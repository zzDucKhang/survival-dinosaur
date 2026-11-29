import {
  getTerrainHeight as getTerrainHeightTs,
  isInsideLake as isInsideLakeTs,
  WORLD_CONFIG,
} from "../config/world";

export interface IWorldMathEngine {
  readonly isWasm: boolean;
  build_terrain(): void;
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
  cull_props(
    playerX: number,
    playerZ: number,
    treeMax: number,
    rockMax: number,
    detailMax: number,
    densityLimit: number,
  ): void;
  write_layer_matrices(layerId: number, dst: Float32Array): number;
}

interface WasmModuleShape {
  default: () => Promise<unknown>;
  WorldEngine: new () => Omit<IWorldMathEngine, "isWasm">;
}

// Dùng import.meta.glob để Vite/tsc không báo lỗi nếu bạn chưa pull file .wasm từ GitHub Actions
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
      const rustEngine = new mod.WorldEngine();
      console.log("[Engine] Đã nạp lõi tính toán Rust WASM thành công.");
      return wrapRustEngine(rustEngine);
    } catch (err) {
      console.warn(
        "[Engine] Không thể nạp Rust WASM, chuyển sang fallback TS:",
        err,
      );
    }
  } else {
    console.warn(
      "[Engine] Chưa thấy src/wasm-pkg/dino_wasm_core.js (hãy git pull sau khi GitHub Actions build xong). Tạm dùng fallback TS.",
    );
  }
  return new FallbackTsWorldEngine();
}

function wrapRustEngine(
  inner: Omit<IWorldMathEngine, "isWasm">,
): IWorldMathEngine {
  return {
    isWasm: true,
    build_terrain: () => inner.build_terrain(),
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
    cull_props: (px, pz, tm, rm, dm, dl) =>
      inner.cull_props(px, pz, tm, rm, dm, dl),
    write_layer_matrices: (id, dst) => inner.write_layer_matrices(id, dst),
  };
}

// --- Bản dự phòng TS tối giản khớp công thức Rust (chỉ chạy khi chưa có file .wasm) ---
interface FallbackProp {
  x: number;
  z: number;
  tier: "rock" | "tree" | "detail";
  extraRadius: number;
  densityRank: number;
  matrix: Float32Array;
}

class FallbackTsWorldEngine implements IWorldMathEngine {
  public readonly isWasm = false;
  private rocks: Array<{ x: number; z: number; radius: number }> = [];
  private layers: FallbackProp[][] = [[], [], [], [], [], []];
  private culled: number[][] = [[], [], [], [], [], []];
  private positions = new Float32Array(0);
  private normals = new Float32Array(0);
  private uvs = new Float32Array(0);
  private colors = new Float32Array(0);
  private indices = new Uint32Array(0);

  constructor() {
    this.buildProps();
  }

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
    return (
      (x - cfg.highlandLakeX) ** 2 + (z - cfg.highlandLakeZ) ** 2 <= r2 * r2
    );
  }

  public get_entity_ground_height(x: number, z: number): number {
    const gy = this.get_mesh_terrain_height(x, z);
    return this.is_inside_lake(x, z)
      ? Math.max(WORLD_CONFIG.waterLevel - 0.85, gy)
      : gy;
  }

  public resolve_player_pos(
    x: number,
    z: number,
    radius: number,
    outXyz: Float64Array,
  ): void {
    let rx = x;
    let rz = z;
    for (let i = 0; i < this.rocks.length; i++) {
      const rk = this.rocks[i];
      const dx = rx - rk.x;
      const dz = rz - rk.z;
      const minD = rk.radius + radius;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD) {
        if (dSq < 1e-6) {
          rx += minD;
        } else {
          const d = Math.sqrt(dSq);
          const push = minD - d;
          rx += (dx / d) * push;
          rz += (dz / d) * push;
        }
      }
    }
    const lim = WORLD_CONFIG.islandLimit;
    rx = Math.max(-lim, Math.min(lim, rx));
    rz = Math.max(-lim, Math.min(lim, rz));
    outXyz[0] = rx;
    outXyz[1] = this.get_entity_ground_height(rx, rz);
    outXyz[2] = rz;
  }

  public calc_growth_visual_scale(growth: number): number {
    const g = Math.max(0.3, Math.min(1.35, growth));
    return 0.17 + 1.15 * g;
  }

  public build_terrain(): void {
    const cfg = WORLD_CONFIG;
    const segs = Math.max(8, cfg.terrainSegments);
    const half = cfg.terrainSize * 0.5;
    const step = cfg.terrainSize / segs;
    const row = segs + 1;
    const total = row * row;
    this.positions = new Float32Array(total * 3);
    this.normals = new Float32Array(total * 3);
    this.uvs = new Float32Array(total * 2);
    this.colors = new Float32Array(total * 3);
    this.indices = new Uint32Array(segs * segs * 6);
    const eps = step * 0.5;
    let pIdx = 0;
    let uIdx = 0;
    for (let iz = 0; iz <= segs; iz++) {
      const z = iz * step - half;
      const v = iz / segs;
      for (let ix = 0; ix <= segs; ix++) {
        const x = ix * step - half;
        const u = ix / segs;
        const y = getTerrainHeightTs(x, z);
        this.positions[pIdx] = x;
        this.positions[pIdx + 1] = y;
        this.positions[pIdx + 2] = z;
        const hl = getTerrainHeightTs(x - eps, z);
        const hr = getTerrainHeightTs(x + eps, z);
        const hd = getTerrainHeightTs(x, z - eps);
        const hu = getTerrainHeightTs(x, z + eps);
        const nx = hl - hr;
        const ny = 2 * eps;
        const nz = hd - hu;
        const inv = 1 / Math.max(1e-6, Math.hypot(nx, ny, nz));
        this.normals[pIdx] = nx * inv;
        this.normals[pIdx + 1] = ny * inv;
        this.normals[pIdx + 2] = nz * inv;
        const c = sampleBiomeColor(x, y, z, ny * inv);
        this.colors[pIdx] = c[0];
        this.colors[pIdx + 1] = c[1];
        this.colors[pIdx + 2] = c[2];
        this.uvs[uIdx] = u;
        this.uvs[uIdx + 1] = v;
        pIdx += 3;
        uIdx += 2;
      }
    }
    let idx = 0;
    for (let iz = 0; iz < segs; iz++) {
      for (let ix = 0; ix < segs; ix++) {
        const a = iz * row + ix;
        const b = (iz + 1) * row + ix;
        const c = (iz + 1) * row + ix + 1;
        const d = iz * row + ix + 1;
        this.indices[idx++] = a;
        this.indices[idx++] = b;
        this.indices[idx++] = d;
        this.indices[idx++] = b;
        this.indices[idx++] = c;
        this.indices[idx++] = d;
      }
    }
  }

  public take_terrain_positions(): Float32Array {
    return this.positions;
  }
  public take_terrain_normals(): Float32Array {
    return this.normals;
  }
  public take_terrain_uvs(): Float32Array {
    return this.uvs;
  }
  public take_terrain_colors(): Float32Array {
    return this.colors;
  }
  public take_terrain_indices(): Uint32Array {
    return this.indices;
  }

  public layer_capacity(layerId: number): number {
    return this.layers[layerId]?.length ?? 0;
  }

  public cull_props(
    px: number,
    pz: number,
    treeMax: number,
    rockMax: number,
    detailMax: number,
    densityLimit: number,
  ): void {
    for (let l = 0; l < 6; l++) {
      const dst = this.culled[l];
      dst.length = 0;
      const src = this.layers[l];
      for (let i = 0; i < src.length; i++) {
        const it = src[i];
        if (it.tier !== "rock" && it.densityRank > densityLimit) continue;
        const maxD =
          (it.tier === "tree"
            ? treeMax
            : it.tier === "rock"
              ? rockMax
              : detailMax) + it.extraRadius;
        const dx = it.x - px;
        const dz = it.z - pz;
        if (dx * dx + dz * dz <= maxD * maxD) {
          for (let m = 0; m < 16; m++) dst.push(it.matrix[m]);
        }
      }
    }
  }

  public write_layer_matrices(layerId: number, dst: Float32Array): number {
    const buf = this.culled[layerId];
    if (!buf || buf.length === 0) return 0;
    dst.set(buf, 0);
    return buf.length / 16;
  }

  private buildProps(): void {
    const cfg = WORLD_CONFIG;
    const count = Math.max(1, cfg.rockCount);
    for (let i = 0; i < count; i++) {
      const angle = i * 2.3999632 + (i % 5) * 0.11;
      const dist = 30 + ((i * 19.37) % 360);
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (Math.hypot(x - cfg.oasisX, z - cfg.oasisZ) < cfg.oasisRadius + 10)
        continue;
      if (
        Math.hypot(x - cfg.highlandLakeX, z - cfg.highlandLakeZ) <
        cfg.highlandLakeRadius + 10
      )
        continue;
      if (getTerrainHeightTs(x, z) > 24) continue;
      const sx = 1.6 + (i % 4) * 1.35;
      const sy = 1.6 + (i % 5) * 1.15;
      const sz = 1.6 + (i % 3) * 1.45;
      const radius = Math.max(sx, sz) * 1.15;
      const rockIdx = this.rocks.length;
      this.rocks.push({ x, z, radius });
      const gy = this.get_mesh_terrain_height(x, z);
      this.layers[rockIdx % 3 === 0 ? 1 : 0].push({
        x,
        z,
        tier: "rock",
        extraRadius: radius,
        densityRank: 0,
        matrix: composeMat4(
          x,
          gy - 0.35,
          z,
          i * 0.9,
          0,
          0,
          sx * 0.72,
          sy * 0.62,
          sz * 0.72,
        ),
      });
    }

    const specs = [
      { l: 2, n: 135, minD: 34, span: 355, step: 27.3, ph: 0, maxY: 23, bs: 1.05, ss: 0.16, sm: 5, sink: 0.25, tier: "tree" as const },
      { l: 3, n: 95, minD: 28, span: 345, step: 23.7, ph: 0.85, maxY: 22, bs: 1.45, ss: 0.28, sm: 4, sink: 0.14, tier: "tree" as const },
      { l: 4, n: 180, minD: 16, span: 335, step: 17.9, ph: 0.55, maxY: 18, bs: 1.35, ss: 0.32, sm: 4, sink: 0.05, tier: "detail" as const },
      { l: 5, n: 190, minD: 10, span: 330, step: 13.4, ph: 2.1, maxY: 16, bs: 1.15, ss: 0.25, sm: 5, sink: 0.04, tier: "detail" as const },
    ];
    for (const sp of specs) {
      for (let i = 0; i < sp.n; i++) {
        const angle = i * 2.3999632 + sp.ph + (i % 7) * 0.13;
        const dist = sp.minD + ((i * sp.step) % sp.span);
        const x = Math.cos(angle) * dist;
        const z = Math.sin(angle) * dist;
        if (this.is_near_water(x, z)) continue;
        const y = this.get_mesh_terrain_height(x, z);
        if (y < -14 || y > sp.maxY) continue;
        const s = sp.bs + (i % sp.sm) * sp.ss;
        this.layers[sp.l].push({
          x,
          z,
          tier: sp.tier,
          extraRadius: sp.tier === "tree" ? 8 : 2,
          densityRank: ((i * 37) % 100) / 100,
          matrix: composeMat4(
            x,
            y - sp.sink,
            z,
            i * 1.43,
            ((i % 5) - 2) * 0.015,
            ((i % 3) - 1) * 0.015,
            s,
            s,
            s,
          ),
        });
      }
    }
  }
}

function composeMat4(
  tx: number,
  ty: number,
  tz: number,
  yaw: number,
  pitch: number,
  roll: number,
  sx: number,
  sy: number,
  sz: number,
): Float32Array {
  const sy0 = Math.sin(yaw);
  const cy0 = Math.cos(yaw);
  const sx0 = Math.sin(pitch);
  const cx0 = Math.cos(pitch);
  const sz0 = Math.sin(roll);
  const cz0 = Math.cos(roll);
  return new Float32Array([
    (cy0 * cz0 + sy0 * sx0 * sz0) * sx,
    cx0 * sz0 * sx,
    (-sy0 * cz0 + cy0 * sx0 * sz0) * sx,
    0,
    (-cy0 * sz0 + sy0 * sx0 * cz0) * sy,
    cx0 * cz0 * sy,
    (sy0 * sz0 + cy0 * sx0 * cz0) * sy,
    0,
    sy0 * cx0 * sz,
    -sx0 * sz,
    cy0 * cx0 * sz,
    0,
    tx,
    ty,
    tz,
    1,
  ]);
}

function sampleBiomeColor(
  x: number,
  y: number,
  z: number,
  normalY: number,
): [number, number, number] {
  const cfg = WORLD_CONFIG;
  const variation =
    (Math.sin(x * 0.045) * Math.cos(z * 0.045) +
      Math.cos(x * 0.019 + z * 0.023) * 0.5) *
    0.045;
  let base: [number, number, number];
  if (y < -0.55) base = [0.36, 0.44, 0.34];
  else if (y < 0.65)
    base = lerpRgb([0.76, 0.68, 0.49], [0.54, 0.69, 0.44], (y + 0.55) / 1.2);
  else if (y < 9)
    base = lerpRgb([0.52, 0.68, 0.43], [0.39, 0.57, 0.38], (y - 0.65) / 8.35);
  else if (y < 18)
    base = lerpRgb([0.39, 0.57, 0.38], [0.5, 0.53, 0.55], (y - 9) / 9);
  else if (y < 29)
    base = lerpRgb([0.5, 0.53, 0.55], [0.7, 0.74, 0.78], (y - 18) / 11);
  else base = [0.8, 0.84, 0.88];

  const d1 = Math.hypot(x - cfg.oasisX, z - cfg.oasisZ) - cfg.oasisRadius;
  const d2 =
    Math.hypot(x - cfg.highlandLakeX, z - cfg.highlandLakeZ) -
    cfg.highlandLakeRadius;
  const shoreDist = Math.min(d1, d2);
  if (shoreDist > -4 && shoreDist < 10) {
    const w = Math.max(0, Math.min(1, 1 - Math.abs(shoreDist - 1.5) / 8.5));
    base = lerpRgb(base, [0.8, 0.72, 0.52], w * 0.72);
  }
  const cliff = Math.max(0, Math.min(1, (0.92 - normalY) / 0.24));
  if (cliff > 0.01) base = lerpRgb(base, [0.46, 0.48, 0.51], cliff * 0.85);
  return [
    Math.max(0.06, Math.min(1, base[0] + variation)),
    Math.max(0.06, Math.min(1, base[1] + variation)),
    Math.max(0.06, Math.min(1, base[2] + variation)),
  ];
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  const c = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * c,
    a[1] + (b[1] - a[1]) * c,
    a[2] + (b[2] - a[2]) * c,
  ];
}