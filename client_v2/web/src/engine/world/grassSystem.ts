import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import { playersMutable } from "../../store/mutableCache";
import type { GraphicsQuality, WeatherType } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import type { IWorldMathEngine } from "../wasmBridge";
import type { CloudShadowUniforms } from "./cloudShadows";
import {
  createFarGrassMaterial,
  createFarGrassTuftGeometry,
  createGrassTuftGeometry,
  createInteractiveGrassMaterial,
  type FarGrassMaterialBundle,
  type GrassMaterialBundle,
  MAX_GRASS_TRAMPLERS,
} from "./grassMaterial";

const INNER_SPAN = 64;
const INNER_HALF_SPAN = INNER_SPAN * 0.5;
const MAX_INNER_TUFTS = 4200;

const INNER_COUNTS: Record<GraphicsQuality, number> = {
  low: 900,
  medium: 1800,
  high: 2800,
};

const OUTER_CONFIGS: Record<GraphicsQuality, { span: number; count: number }> = {
  low: { span: 100, count: 1000 },
  medium: { span: 140, count: 1900 },
  high: { span: 180, count: 3200 },
};
const MAX_OUTER_TUFTS = 4400;

const R2_A1 = 0.7548776662466927;
const R2_A2 = 0.5698402909980532;

interface GrassRingBuffers {
  readonly baseX: Float32Array;
  readonly baseZ: Float32Array;
  readonly worldX: Float64Array | null;
  readonly worldY: Float32Array | null;
  readonly worldZ: Float64Array | null;
  readonly posScale: Float32Array;
  readonly meta: Float32Array;
  readonly posAttr: THREE.InstancedBufferAttribute;
  readonly metaAttr: THREE.InstancedBufferAttribute;
  readonly geom: THREE.InstancedBufferGeometry;
  readonly mesh: THREE.Mesh;
  visibleCount: number;
  lastWrapX: number;
  lastWrapZ: number;
}

function createGrassRing(
  scene: THREE.Scene,
  baseTuft: THREE.BufferGeometry,
  material: THREE.Material,
  maxTufts: number,
  initialCount: number,
  initialSpan: number,
  scaleBase: number,
  scaleVar: number,
  hasWasmWrap: boolean,
): GrassRingBuffers {
  const baseX = new Float32Array(maxTufts);
  const baseZ = new Float32Array(maxTufts);
  const worldX = hasWasmWrap ? null : new Float64Array(maxTufts);
  const worldY = hasWasmWrap ? null : new Float32Array(maxTufts);
  const worldZ = hasWasmWrap ? null : new Float64Array(maxTufts);
  const posScale = new Float32Array(maxTufts * 4);
  const meta = new Float32Array(maxTufts * 3);

  for (let i = 0; i < maxTufts; i++) {
    const u = (0.5 + i * R2_A1) % 1;
    const v = (0.5 + i * R2_A2) % 1;
    baseX[i] = (u - 0.5) * initialSpan;
    baseZ[i] = (v - 0.5) * initialSpan;

    const scale = scaleBase + ((i * 37) % 100) * scaleVar;
    if (worldX && worldY && worldZ) {
      worldX[i] = Number.NaN;
      worldY[i] = 0;
      worldZ[i] = Number.NaN;
    }

    posScale[i * 4] = Number.NaN;
    posScale[i * 4 + 1] = 0;
    posScale[i * 4 + 2] = Number.NaN;
    posScale[i * 4 + 3] = scale;

    meta[i * 3] = (i * 2.3999632) % (Math.PI * 2);
    meta[i * 3 + 1] = ((i * 73) % 100) / 100;
    meta[i * 3 + 2] = 0;
  }

  const geom = new THREE.InstancedBufferGeometry();
  geom.index = baseTuft.index;
  geom.setAttribute("position", baseTuft.getAttribute("position"));
  geom.setAttribute("uv", baseTuft.getAttribute("uv"));
  geom.instanceCount = initialCount;

  const posAttr = new THREE.InstancedBufferAttribute(posScale, 4);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  const metaAttr = new THREE.InstancedBufferAttribute(meta, 3);
  metaAttr.setUsage(THREE.DynamicDrawUsage);
  geom.setAttribute("aGrassPos", posAttr);
  geom.setAttribute("aGrassMeta", metaAttr);

  const mesh = new THREE.Mesh(geom, material);
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  mesh.renderOrder = 4;
  scene.add(mesh);

  return {
    baseX,
    baseZ,
    worldX,
    worldY,
    worldZ,
    posScale,
    meta,
    posAttr,
    metaAttr,
    geom,
    mesh,
    visibleCount: initialCount,
    lastWrapX: Number.NaN,
    lastWrapZ: Number.NaN,
  };
}

function updateRingBaseSpan(
  ring: GrassRingBuffers,
  span: number,
  count: number,
): void {
  for (let i = 0; i < count; i++) {
    const u = (0.5 + i * R2_A1) % 1;
    const v = (0.5 + i * R2_A2) % 1;
    ring.baseX[i] = (u - 0.5) * span;
    ring.baseZ[i] = (v - 0.5) * span;
  }
}

export class InteractiveGrassSystem {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly bundle: GrassMaterialBundle;
  private readonly farBundle: FarGrassMaterialBundle;
  private readonly innerRing: GrassRingBuffers;
  private readonly outerRing: GrassRingBuffers;

  private lastWrapX = 99999;
  private lastWrapZ = 99999;
  private lastOuterWrapX = 99999;
  private lastOuterWrapZ = 99999;
  private lastQuality: GraphicsQuality | null = null;
  private forceInvalidate = false;
  private readonly camDirBuf = new THREE.Vector3();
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
    this.farBundle = createFarGrassMaterial(cloudUniforms);

    const innerTuft = createGrassTuftGeometry();
    this.innerRing = createGrassRing(
      scene,
      innerTuft,
      this.bundle.material,
      MAX_INNER_TUFTS,
      INNER_COUNTS.low,
      INNER_SPAN,
      0.58,
      0.0052,
      math.hasGrassWrap,
    );

    const outerTuft = createFarGrassTuftGeometry();
    this.outerRing = createGrassRing(
      scene,
      outerTuft,
      this.farBundle.material,
      MAX_OUTER_TUFTS,
      OUTER_CONFIGS.low.count,
      OUTER_CONFIGS.low.span,
      0.68,
      0.0055,
      math.hasGrassWrap,
    );
  }

  private syncRenderBuffer(ring: GrassRingBuffers, activeCount: number): void {
    if (ring.worldX && ring.worldY && ring.worldZ) {
      const ox = floatingOrigin.originX;
      const oz = floatingOrigin.originZ;
      for (let i = 0; i < activeCount; i++) {
        const o = i * 4;
        ring.posScale[o] = ring.worldX[i] - ox;
        ring.posScale[o + 1] = ring.worldY[i];
        ring.posScale[o + 2] = ring.worldZ[i] - oz;
      }
    }
    ring.geom.instanceCount = activeCount;
    ring.mesh.visible = activeCount > 0;
    if (activeCount > 0) {
      ring.posAttr.clearUpdateRanges();
      ring.posAttr.addUpdateRange(0, activeCount * 4);
      ring.posAttr.needsUpdate = true;
    }
  }

  private wrapRingAround(
    ring: GrassRingBuffers,
    cx: number,
    cz: number,
    fieldSpan: number,
    activeCount: number,
    forceAll: boolean,
  ): void {
    if (typeof this.math.wrap_grass_field_compact === "function") {
      const movedSq =
        Number.isFinite(ring.lastWrapX) && Number.isFinite(ring.lastWrapZ)
          ? (cx - ring.lastWrapX) ** 2 + (cz - ring.lastWrapZ) ** 2
          : Infinity;
      if (!forceAll && movedSq < 0.35 * 0.35) {
        return;
      }
      ring.lastWrapX = cx;
      ring.lastWrapZ = cz;
      const visibleCount = this.math.wrap_grass_field_compact(
        cx,
        cz,
        floatingOrigin.originX,
        floatingOrigin.originZ,
        fieldSpan,
        activeCount,
        ring.baseX,
        ring.baseZ,
        ring.posScale,
        ring.meta,
      );
      ring.visibleCount = visibleCount;
      ring.geom.instanceCount = visibleCount;
      ring.mesh.visible = visibleCount > 0;
      if (visibleCount > 0) {
        ring.posAttr.clearUpdateRanges();
        ring.posAttr.addUpdateRange(0, visibleCount * 4);
        ring.posAttr.needsUpdate = true;
        ring.metaAttr.clearUpdateRanges();
        ring.metaAttr.addUpdateRange(0, visibleCount * 3);
        ring.metaAttr.needsUpdate = true;
      }
      return;
    }

    let changed = false;

    if (this.math.hasGrassWrap) {
      changed = this.math.wrap_grass_field(
        cx,
        cz,
        floatingOrigin.originX,
        floatingOrigin.originZ,
        fieldSpan,
        activeCount,
        forceAll,
        ring.baseX,
        ring.baseZ,
        ring.posScale,
        ring.meta,
      );
      if (changed) {
        ring.visibleCount = activeCount;
        ring.geom.instanceCount = activeCount;
        ring.mesh.visible = activeCount > 0;
        ring.posAttr.clearUpdateRanges();
        ring.posAttr.addUpdateRange(0, activeCount * 4);
        ring.posAttr.needsUpdate = true;
        ring.metaAttr.clearUpdateRanges();
        ring.metaAttr.addUpdateRange(0, activeCount * 3);
        ring.metaAttr.needsUpdate = true;
      }
      return;
    }

    const movedSq =
      Number.isFinite(ring.lastWrapX) && Number.isFinite(ring.lastWrapZ)
        ? (cx - ring.lastWrapX) ** 2 + (cz - ring.lastWrapZ) ** 2
        : Infinity;
    if (!forceAll && movedSq < 0.35 * 0.35) {
      return;
    }
    ring.lastWrapX = cx;
    ring.lastWrapZ = cz;

    const wxArr = ring.worldX!;
    const wyArr = ring.worldY!;
    const wzArr = ring.worldZ!;
    const infinite = WORLD_CONFIG.infiniteWorld;
    const waterCut = WORLD_CONFIG.waterLevel + 0.18;
    const islandLim = WORLD_CONFIG.islandLimit - 6;
    let writeIdx = 0;
    for (let i = 0; i < activeCount; i++) {
      const bx = ring.baseX[i];
      const bz = ring.baseZ[i];
      const wx = bx + Math.round((cx - bx) / fieldSpan) * fieldSpan;
      const wz = bz + Math.round((cz - bz) / fieldSpan) * fieldSpan;
      const outOfIsland =
        !infinite && (Math.abs(wx) > islandLim || Math.abs(wz) > islandLim);
      const underWater = infinite
        ? this.math.is_under_water(wx, wz)
        : this.math.is_inside_lake(wx, wz);
      if (outOfIsland || underWater) {
        continue;
      }
      if (infinite && this.math.sample_biome_id(wx, wz) === 3) {
        continue;
      }
      const wy = this.math.get_mesh_terrain_height(wx, wz);
      if (wy < waterCut || wy > 16.5) {
        continue;
      }
      const hx = Math.round(wx * 10) | 0;
      const hz = Math.round(wz * 10) | 0;
      let h = (Math.imul(hx, 374761393) ^ Math.imul(hz, 668265263)) >>> 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
      wxArr[writeIdx] = wx;
      wyArr[writeIdx] = wy - 0.04;
      wzArr[writeIdx] = wz;
      ring.meta[writeIdx * 3] = ((h & 0xffff) / 65535) * Math.PI * 2;
      ring.meta[writeIdx * 3 + 1] = ((h >>> 16) & 0xff) / 255;
      ring.meta[writeIdx * 3 + 2] = 1;
      writeIdx++;
    }
    changed = true;
    ring.visibleCount = writeIdx;

    if (changed) {
      this.syncRenderBuffer(ring, writeIdx);
      if (writeIdx > 0) {
        ring.metaAttr.clearUpdateRanges();
        ring.metaAttr.addUpdateRange(0, writeIdx * 3);
        ring.metaAttr.needsUpdate = true;
      }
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
    const maxDistSq = (INNER_HALF_SPAN + 4) * (INNER_HALF_SPAN + 4);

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
    this.lastOuterWrapX = 99999;
    this.lastOuterWrapZ = 99999;
  }

  public invalidateOrigin(): void {
    if (this.math.hasGrassWrap) {
      this.forceInvalidate = true;
    } else if (this.lastQuality) {
      this.syncRenderBuffer(this.innerRing, this.innerRing.visibleCount);
      this.syncRenderBuffer(this.outerRing, this.outerRing.visibleCount);
    } else {
      this.forceInvalidate = true;
    }
  }

  public update(
    elapsed: number,
    focusPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    weather: WeatherType,
    quality: GraphicsQuality,
    lightTint: THREE.Color,
  ): void {
    const innerCount = INNER_COUNTS[quality];
    const outerCfg = OUTER_CONFIGS[quality];
    const outerHalfSpan = outerCfg.span * 0.5;
    const qualityChanged = quality !== this.lastQuality;
    if (qualityChanged) {
      this.lastQuality = quality;
      this.innerRing.geom.instanceCount = innerCount;
      updateRingBaseSpan(this.outerRing, outerCfg.span, outerCfg.count);
      this.outerRing.geom.instanceCount = outerCfg.count;
      this.farBundle.uOuterFadeStart.value = outerHalfSpan - 22;
      this.farBundle.uOuterFadeEnd.value = outerHalfSpan - 2;
    }

    const forceAll = this.forceInvalidate || qualityChanged;
    this.forceInvalidate = false;

    const dx = focusPos.x - this.lastWrapX;
    const dz = focusPos.z - this.lastWrapZ;
    if (forceAll || dx * dx + dz * dz > 2.25) {
      this.lastWrapX = focusPos.x;
      this.lastWrapZ = focusPos.z;
      this.wrapRingAround(
        this.innerRing,
        focusPos.x,
        focusPos.z,
        INNER_SPAN,
        innerCount,
        forceAll,
      );
    }

    camera.getWorldDirection(this.camDirBuf);
    let fwdX = this.camDirBuf.x;
    let fwdZ = this.camDirBuf.z;
    const fwdLen = Math.hypot(fwdX, fwdZ);
    if (fwdLen > 1e-4) {
      fwdX /= fwdLen;
      fwdZ /= fwdLen;
    } else {
      fwdX = 0;
      fwdZ = 1;
    }
    const bias = outerHalfSpan * 0.36;
    const outerCx = focusPos.x + fwdX * bias;
    const outerCz = focusPos.z + fwdZ * bias;
    const odx = outerCx - this.lastOuterWrapX;
    const odz = outerCz - this.lastOuterWrapZ;
    if (forceAll || odx * odx + odz * odz > 36) {
      this.lastOuterWrapX = outerCx;
      this.lastOuterWrapZ = outerCz;
      this.wrapRingAround(
        this.outerRing,
        outerCx,
        outerCz,
        outerCfg.span,
        outerCfg.count,
        forceAll,
      );
    }

    const isStorm = weather === "storm";
    const isRain = weather === "rain";
    const windStrength = isStorm ? 0.34 : isRain ? 0.22 : 0.13;
    const windSpeed = isStorm ? 2.4 : isRain ? 1.7 : 1.15;
    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    const focusRenderX = focusPos.x - ox;
    const focusRenderZ = focusPos.z - oz;

    this.bundle.uTime.value = elapsed;
    this.bundle.uWindStrength.value = windStrength;
    this.bundle.uWindSpeed.value = windSpeed;
    this.bundle.uFocusPos.value.set(focusRenderX, focusPos.y, focusRenderZ);
    this.bundle.uLightTint.value.copy(lightTint);

    this.farBundle.uTime.value = elapsed;
    this.farBundle.uWindStrength.value = windStrength;
    this.farBundle.uWindSpeed.value = windSpeed;
    this.farBundle.uFocusPos.value.set(focusRenderX, focusPos.y, focusRenderZ);
    this.farBundle.uOuterCenter.value.set(outerCx - ox, focusPos.y, outerCz - oz);
    this.farBundle.uLightTint.value.copy(lightTint);

    this.syncTramplers(focusPos);
  }

  public dispose(): void {
    for (const ring of [this.innerRing, this.outerRing]) {
      this.scene.remove(ring.mesh);
      ring.posAttr.dispose?.();
      ring.metaAttr.dispose?.();
      ring.geom.dispose();
    }
    this.bundle.material.dispose();
    this.farBundle.material.dispose();
  }
}
