import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import { playersMutable } from "../../store/mutableCache";
import type { GraphicsQuality, WeatherType } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import type { IWorldMathEngine } from "../wasmBridge";
import type { CloudShadowUniforms } from "./cloudShadows";
import {
  createGrassTuftGeometry,
  createInteractiveGrassMaterial,
  type GrassMaterialBundle,
  MAX_GRASS_TRAMPLERS,
} from "./grassMaterial";

const FIELD_SPAN = 64;
const HALF_SPAN = FIELD_SPAN * 0.5;
const MAX_TUFTS = 4800;

const QUALITY_COUNTS: Record<GraphicsQuality, number> = {
  low: 1600,
  medium: 3000,
  high: MAX_TUFTS,
};

const R2_A1 = 0.7548776662466927;
const R2_A2 = 0.5698402909980532;

export class InteractiveGrassSystem {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly bundle: GrassMaterialBundle;
  private readonly geom: THREE.InstancedBufferGeometry;
  private readonly mesh: THREE.Mesh;

  private readonly baseX = new Float32Array(MAX_TUFTS);
  private readonly baseZ = new Float32Array(MAX_TUFTS);
  private readonly worldX: Float64Array | null;
  private readonly worldY: Float32Array | null;
  private readonly worldZ: Float64Array | null;
  private readonly posScale = new Float32Array(MAX_TUFTS * 4);
  private readonly meta = new Float32Array(MAX_TUFTS * 3);
  private readonly posAttr: THREE.InstancedBufferAttribute;
  private readonly metaAttr: THREE.InstancedBufferAttribute;

  private lastWrapX = 99999;
  private lastWrapZ = 99999;
  private lastQuality: GraphicsQuality | null = null;
  private forceInvalidate = false;
  private readonly nearestPool: Array<{
    x: number;
    y: number;
    z: number;
    r: number;
    distSq: number;
  }> = [];

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    cloudUniforms?: CloudShadowUniforms,
  ) {
    this.scene = scene;
    this.math = math;
    this.bundle = createInteractiveGrassMaterial(cloudUniforms);
    if (math.hasGrassWrap) {
      this.worldX = null;
      this.worldY = null;
      this.worldZ = null;
    } else {
      this.worldX = new Float64Array(MAX_TUFTS);
      this.worldY = new Float32Array(MAX_TUFTS);
      this.worldZ = new Float64Array(MAX_TUFTS);
    }

    const baseTuft = createGrassTuftGeometry();
    this.geom = new THREE.InstancedBufferGeometry();
    this.geom.index = baseTuft.index;
    this.geom.setAttribute("position", baseTuft.getAttribute("position"));
    this.geom.setAttribute("uv", baseTuft.getAttribute("uv"));
    this.geom.instanceCount = QUALITY_COUNTS.low;

    for (let i = 0; i < MAX_TUFTS; i++) {
      const u = (0.5 + i * R2_A1) % 1;
      const v = (0.5 + i * R2_A2) % 1;
      this.baseX[i] = (u - 0.5) * FIELD_SPAN;
      this.baseZ[i] = (v - 0.5) * FIELD_SPAN;

      const scale = 0.58 + ((i * 37) % 100) * 0.0052;
      if (this.worldX && this.worldY && this.worldZ) {
        this.worldX[i] = Number.NaN;
        this.worldY[i] = 0;
        this.worldZ[i] = Number.NaN;
      }

      this.posScale[i * 4] = Number.NaN;
      this.posScale[i * 4 + 1] = 0;
      this.posScale[i * 4 + 2] = Number.NaN;
      this.posScale[i * 4 + 3] = scale;

      this.meta[i * 3] = (i * 2.3999632) % (Math.PI * 2);
      this.meta[i * 3 + 1] = ((i * 73) % 100) / 100;
      this.meta[i * 3 + 2] = 0;
    }

    this.posAttr = new THREE.InstancedBufferAttribute(this.posScale, 4);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    this.metaAttr = new THREE.InstancedBufferAttribute(this.meta, 3);
    this.metaAttr.setUsage(THREE.DynamicDrawUsage);
    this.geom.setAttribute("aGrassPos", this.posAttr);
    this.geom.setAttribute("aGrassMeta", this.metaAttr);

    this.mesh = new THREE.Mesh(this.geom, this.bundle.material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.updateMatrix();
    this.scene.add(this.mesh);
  }

  private syncRenderBuffer(activeCount: number): void {
    if (this.worldX && this.worldY && this.worldZ) {
      const ox = floatingOrigin.originX;
      const oz = floatingOrigin.originZ;
      for (let i = 0; i < activeCount; i++) {
        const o = i * 4;
        this.posScale[o] = this.worldX[i] - ox;
        this.posScale[o + 1] = this.worldY[i];
        this.posScale[o + 2] = this.worldZ[i] - oz;
      }
    }
    this.posAttr.clearUpdateRanges();
    this.posAttr.addUpdateRange(0, activeCount * 4);
    this.posAttr.needsUpdate = true;
  }

  private wrapFieldAround(
    cx: number,
    cz: number,
    activeCount: number,
    forceAll: boolean,
  ): void {
    let changed = false;

    if (this.math.hasGrassWrap) {
      changed = this.math.wrap_grass_field(
        cx,
        cz,
        floatingOrigin.originX,
        floatingOrigin.originZ,
        FIELD_SPAN,
        activeCount,
        forceAll,
        this.baseX,
        this.baseZ,
        this.posScale,
        this.meta,
      );
      if (changed) {
        this.posAttr.clearUpdateRanges();
        this.posAttr.addUpdateRange(0, activeCount * 4);
        this.posAttr.needsUpdate = true;
        this.metaAttr.clearUpdateRanges();
        this.metaAttr.addUpdateRange(0, activeCount * 3);
        this.metaAttr.needsUpdate = true;
      }
      return;
    }

    const wxArr = this.worldX!;
    const wyArr = this.worldY!;
    const wzArr = this.worldZ!;
    const infinite = WORLD_CONFIG.infiniteWorld;
    const waterCut = WORLD_CONFIG.waterLevel + 0.18;
    const islandLim = WORLD_CONFIG.islandLimit - 6;
    for (let i = 0; i < activeCount; i++) {
      const bx = this.baseX[i];
      const bz = this.baseZ[i];
      const wx = bx + Math.round((cx - bx) / FIELD_SPAN) * FIELD_SPAN;
      const wz = bz + Math.round((cz - bz) / FIELD_SPAN) * FIELD_SPAN;
      if (!forceAll && wxArr[i] === wx && wzArr[i] === wz) {
        continue;
      }
      changed = true;
      wxArr[i] = wx;
      wzArr[i] = wz;
      const outOfIsland =
        !infinite && (Math.abs(wx) > islandLim || Math.abs(wz) > islandLim);
      const underWater = infinite
        ? this.math.is_under_water(wx, wz)
        : this.math.is_inside_lake(wx, wz);
      if (outOfIsland || underWater) {
        wyArr[i] = -20;
        this.meta[i * 3 + 2] = 0;
        continue;
      }
      if (infinite && this.math.sample_biome_id(wx, wz) === 3) {
        wyArr[i] = -20;
        this.meta[i * 3 + 2] = 0;
        continue;
      }
      const wy = this.math.get_mesh_terrain_height(wx, wz);
      wyArr[i] = wy - 0.04;
      this.meta[i * 3 + 2] = wy >= waterCut && wy <= 16.5 ? 1 : 0;
    }

    if (changed) {
      this.syncRenderBuffer(activeCount);
      this.metaAttr.clearUpdateRanges();
      this.metaAttr.addUpdateRange(0, activeCount * 3);
      this.metaAttr.needsUpdate = true;
    }
  }

  private syncTramplers(focusPos: THREE.Vector3): void {
    const slots = this.bundle.uTramplers;
    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    const focusGround = this.math.get_mesh_terrain_height(focusPos.x, focusPos.z);
    const focusOnGround = Math.abs(focusPos.y - focusGround) < 4.5;

    let slotIdx = 0;
    if (focusOnGround) {
      slots[0].value.set(focusPos.x - ox, focusPos.y, focusPos.z - oz, 1.85);
      slotIdx = 1;
    }

    const pool = this.nearestPool;
    pool.length = 0;
    const maxDistSq = (HALF_SPAN + 4) * (HALF_SPAN + 4);

    for (const id in playersMutable) {
      const p = playersMutable[id];
      if (!p || p.isDead) continue;
      const dx = p.x - focusPos.x;
      const dz = p.z - focusPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq > maxDistSq) continue;
      if (focusOnGround && dSq < 0.85) {
        slots[0].value.w = 1.05 + (p.growth ?? 0.6) * 1.15;
        continue;
      }
      pool.push({
        x: p.x,
        y: p.y ?? focusPos.y,
        z: p.z,
        r: 1.0 + (p.growth ?? 0.85) * 1.15,
        distSq: dSq,
      });
    }

    if (pool.length > 1) pool.sort((a, b) => a.distSq - b.distSq);
    for (let i = 0; i < pool.length && slotIdx < MAX_GRASS_TRAMPLERS; i++) {
      const d = pool[i];
      slots[slotIdx++].value.set(d.x - ox, d.y, d.z - oz, d.r);
    }
    while (slotIdx < MAX_GRASS_TRAMPLERS) {
      slots[slotIdx++].value.set(0, -999, 0, 0.001);
    }
  }

  public invalidate(): void {
    this.forceInvalidate = true;
    this.lastWrapX = 99999;
    this.lastWrapZ = 99999;
  }

  public invalidateOrigin(): void {
    if (this.math.hasGrassWrap) {
      this.forceInvalidate = true;
    } else if (this.lastQuality) {
      this.syncRenderBuffer(QUALITY_COUNTS[this.lastQuality]);
    } else {
      this.forceInvalidate = true;
    }
  }

  public update(
    elapsed: number,
    focusPos: THREE.Vector3,
    weather: WeatherType,
    quality: GraphicsQuality,
    lightTint: THREE.Color,
  ): void {
    const activeCount = QUALITY_COUNTS[quality];
    const qualityChanged = quality !== this.lastQuality;
    if (qualityChanged) {
      this.lastQuality = quality;
      this.geom.instanceCount = activeCount;
    }

    const dx = focusPos.x - this.lastWrapX;
    const dz = focusPos.z - this.lastWrapZ;
    const forceAll = this.forceInvalidate || qualityChanged;
    if (forceAll || dx * dx + dz * dz > 2.25) {
      this.forceInvalidate = false;
      this.lastWrapX = focusPos.x;
      this.lastWrapZ = focusPos.z;
      this.wrapFieldAround(focusPos.x, focusPos.z, activeCount, forceAll);
    }

    const isStorm = weather === "storm";
    const isRain = weather === "rain";
    this.bundle.uTime.value = elapsed;
    this.bundle.uWindStrength.value = isStorm ? 0.56 : isRain ? 0.36 : 0.22;
    this.bundle.uWindSpeed.value = isStorm ? 4.4 : isRain ? 3.0 : 2.0;
    this.bundle.uFocusPos.value.set(
      focusPos.x - floatingOrigin.originX,
      focusPos.y,
      focusPos.z - floatingOrigin.originZ,
    );
    this.bundle.uLightTint.value.copy(lightTint);

    this.syncTramplers(focusPos);
  }

  public dispose(): void {
    this.scene.remove(this.mesh);
    this.geom.dispose();
    this.bundle.material.dispose();
  }
}