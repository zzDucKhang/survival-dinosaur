import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import { floatingOrigin } from "../floatingOrigin";
import type { IWorldMathEngine } from "../wasmBridge";
import type { ActiveChunkMeta } from "./terrainChunks";
import {
  createInfiniteWaterMaterial,
  createTslWaterMaterial,
  createWaterDiscGeometry,
  type WaterMaterialBundle,
} from "./waterMaterial";

const WATER_SEGS = 16;
const WATER_ROW = WATER_SEGS + 1;
const WATER_VERTS = WATER_ROW * WATER_ROW;

interface WaterChunkSlot {
  cx: number;
  cz: number;
  mesh: THREE.Mesh;
  depthAttr: THREE.BufferAttribute;
}

interface SharedChunkBuffers {
  posAttr: THREE.BufferAttribute;
  uvAttr: THREE.BufferAttribute;
  indexAttr: THREE.BufferAttribute;
  box: THREE.Box3;
  sphere: THREE.Sphere;
}

function buildSharedWaterBuffers(chunkSize: number): SharedChunkBuffers {
  const positions = new Float32Array(WATER_VERTS * 3);
  const uvs = new Float32Array(WATER_VERTS * 2);
  const step = chunkSize / WATER_SEGS;

  let vi = 0;
  for (let iz = 0; iz <= WATER_SEGS; iz++) {
    const z = iz * step;
    const v = iz / WATER_SEGS;
    for (let ix = 0; ix <= WATER_SEGS; ix++) {
      const x = ix * step;
      const u = ix / WATER_SEGS;
      positions[vi * 3] = x;
      positions[vi * 3 + 1] = 0;
      positions[vi * 3 + 2] = z;
      uvs[vi * 2] = u;
      uvs[vi * 2 + 1] = v;
      vi++;
    }
  }

  const indices = new Uint16Array(WATER_SEGS * WATER_SEGS * 6);
  let idx = 0;
  for (let lz = 0; lz < WATER_SEGS; lz++) {
    for (let lx = 0; lx < WATER_SEGS; lx++) {
      const a = lz * WATER_ROW + lx;
      const b = (lz + 1) * WATER_ROW + lx;
      const c = (lz + 1) * WATER_ROW + lx + 1;
      const d = lz * WATER_ROW + lx + 1;
      indices[idx++] = a;
      indices[idx++] = b;
      indices[idx++] = d;
      indices[idx++] = b;
      indices[idx++] = c;
      indices[idx++] = d;
    }
  }

  const box = new THREE.Box3(
    new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(chunkSize, 1, chunkSize),
  );
  const sphere = new THREE.Sphere();
  box.getBoundingSphere(sphere);

  return {
    posAttr: new THREE.BufferAttribute(positions, 3),
    uvAttr: new THREE.BufferAttribute(uvs, 2),
    indexAttr: new THREE.BufferAttribute(indices, 1),
    box,
    sphere,
  };
}

export class WaterSystem {
  private readonly group = new THREE.Group();
  private readonly math: IWorldMathEngine | null;
  private readonly bundle: WaterMaterialBundle;
  private readonly chunkSize: number;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly lakes: Array<{ mesh: THREE.Mesh; x: number; z: number }> = [];

  private readonly sharedChunk: SharedChunkBuffers | null = null;
  private readonly activeChunks = new Map<string, WaterChunkSlot>();
  private readonly freePool: WaterChunkSlot[] = [];
  private readonly neededKeys = new Set<string>();
  private lastTerrainVersion = -1;

  constructor(scene: THREE.Scene, math: IWorldMathEngine | null = null) {
    this.math = math;
    this.chunkSize = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : 64;

    if (WORLD_CONFIG.infiniteWorld) {
      this.bundle = createInfiniteWaterMaterial(floatingOrigin.uOriginOffset);
      this.sharedChunk = buildSharedWaterBuffers(this.chunkSize);
    } else {
      this.bundle = createTslWaterMaterial();
      const w = WORLD_CONFIG;
      const specs = [
        { x: w.oasisX, z: w.oasisZ, r: w.oasisRadius + 6.2 },
        { x: w.highlandLakeX, z: w.highlandLakeZ, r: w.highlandLakeRadius + 7.2 },
      ];

      for (const sp of specs) {
        const geom = createWaterDiscGeometry(sp.r, 40, 8);
        this.geometries.push(geom);

        const mesh = new THREE.Mesh(geom, this.bundle.material);
        mesh.position.set(
          sp.x - floatingOrigin.originX,
          w.waterLevel,
          sp.z - floatingOrigin.originZ,
        );
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        mesh.renderOrder = 5;
        this.group.add(mesh);
        this.lakes.push({ mesh, x: sp.x, z: sp.z });
      }
    }

    scene.add(this.group);
  }

  private acquireWaterChunk(
    cx: number,
    cz: number,
    precomputedDepths?: Float32Array,
  ): WaterChunkSlot | null {
    if (!this.sharedChunk) return null;
    if ((!precomputedDepths || precomputedDepths.length !== WATER_VERTS) && !this.math) {
      return null;
    }
    let slot = this.freePool.pop();
    if (!slot) {
      const geom = new THREE.BufferGeometry();
      geom.setAttribute("position", this.sharedChunk.posAttr);
      geom.setAttribute("uv", this.sharedChunk.uvAttr);
      geom.setIndex(this.sharedChunk.indexAttr);
      const depthAttr = new THREE.BufferAttribute(
        new Float32Array(WATER_VERTS),
        1,
      );
      depthAttr.setUsage(THREE.DynamicDrawUsage);
      geom.setAttribute("aWaterDepth", depthAttr);
      geom.boundingBox = this.sharedChunk.box.clone();
      geom.boundingSphere = this.sharedChunk.sphere.clone();
      this.geometries.push(geom);

      const mesh = new THREE.Mesh(geom, this.bundle.material);
      mesh.frustumCulled = true;
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = 5;
      mesh.visible = false;
      this.group.add(mesh);
      slot = { cx, cz, mesh, depthAttr };
    }

    slot.cx = cx;
    slot.cz = cz;
    const depths = slot.depthAttr.array as Float32Array;
    const originX = cx * this.chunkSize;
    const originZ = cz * this.chunkSize;
    const wl = WORLD_CONFIG.waterLevel;

    if (precomputedDepths && precomputedDepths.length === WATER_VERTS) {
      depths.set(precomputedDepths);
    } else if (this.math) {
      const step = this.chunkSize / WATER_SEGS;
      let vi = 0;
      for (let iz = 0; iz <= WATER_SEGS; iz++) {
        const wz = originZ + iz * step;
        for (let ix = 0; ix <= WATER_SEGS; ix++) {
          const wx = originX + ix * step;
          depths[vi++] = wl - this.math.get_terrain_height(wx, wz);
        }
      }
    }
    slot.depthAttr.needsUpdate = true;

    slot.mesh.position.set(
      originX - floatingOrigin.originX,
      wl,
      originZ - floatingOrigin.originZ,
    );
    slot.mesh.updateMatrix();
    slot.mesh.visible = true;
    return slot;
  }

  private syncWaterChunks(terrainChunks: ActiveChunkMeta[]): void {
    const threshold = WORLD_CONFIG.waterLevel + 0.15;
    this.neededKeys.clear();

    for (let i = 0; i < terrainChunks.length; i++) {
      const meta = terrainChunks[i];
      if (meta.minHeight >= threshold) continue;
      this.neededKeys.add(`${meta.cx},${meta.cz}`);
    }

    for (const [key, slot] of this.activeChunks) {
      if (!this.neededKeys.has(key)) {
        slot.mesh.visible = false;
        this.freePool.push(slot);
        this.activeChunks.delete(key);
      }
    }

    for (let i = 0; i < terrainChunks.length; i++) {
      const meta = terrainChunks[i];
      if (meta.minHeight >= threshold) continue;
      const key = `${meta.cx},${meta.cz}`;
      if (this.activeChunks.has(key)) continue;
      const slot = this.acquireWaterChunk(meta.cx, meta.cz, meta.waterDepths);
      if (slot) this.activeChunks.set(key, slot);
    }
  }

  public resetForSeed(): void {
    for (const slot of this.activeChunks.values()) {
      slot.mesh.visible = false;
      this.freePool.push(slot);
    }
    this.activeChunks.clear();
    this.lastTerrainVersion = -1;
  }

  public updateOriginOffset(): void {
    const y = WORLD_CONFIG.waterLevel;
    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    for (const lake of this.lakes) {
      lake.mesh.position.set(lake.x - ox, y, lake.z - oz);
      lake.mesh.updateMatrix();
    }
    for (const slot of this.activeChunks.values()) {
      slot.mesh.position.set(slot.cx * this.chunkSize - ox, y, slot.cz * this.chunkSize - oz);
      slot.mesh.updateMatrix();
    }
  }

  public update(
    elapsed: number,
    day: number,
    storm: number,
    nvStrength: number,
    skyColor: THREE.Color,
    sunColor: THREE.Color,
    sunDir: THREE.Vector3,
    terrainChunks?: ActiveChunkMeta[],
    terrainVersion?: number,
    effectiveFogEnd?: number,
    focusPos?: THREE.Vector3,
  ): void {
    if (WORLD_CONFIG.infiniteWorld && terrainChunks) {
      if (terrainVersion === undefined || terrainVersion !== this.lastTerrainVersion) {
        if (terrainVersion !== undefined) {
          this.lastTerrainVersion = terrainVersion;
        }
        this.syncWaterChunks(terrainChunks);
      }
      if (focusPos && effectiveFogEnd !== undefined) {
        const fogCullDist = effectiveFogEnd + 40;
        const half = this.chunkSize * 0.5;
        for (const slot of this.activeChunks.values()) {
          const cxW = slot.cx * this.chunkSize + half;
          const czW = slot.cz * this.chunkSize + half;
          const visible = Math.hypot(cxW - focusPos.x, czW - focusPos.z) <= fogCullDist;
          if (slot.mesh.visible !== visible) {
            slot.mesh.visible = visible;
          }
        }
      }
    }

    const b = this.bundle;
    b.uTime.value = elapsed;
    b.uStorm.value = storm;
    b.uDayFactor.value = day;
    b.uSkyColor.value.copy(skyColor);
    b.uSunColor.value.copy(sunColor);
    b.uSunDir.value.copy(sunDir);

    const stormDim = 1 - storm * 0.42;
    let dR = 0.015 + (0.03 * stormDim - 0.015) * day;
    let dG = 0.06 + (0.26 * stormDim - 0.06) * day;
    let dB = 0.13 + (0.4 * stormDim - 0.13) * day;

    let sR = 0.03 + (0.08 * stormDim - 0.03) * day;
    let sG = 0.12 + (0.5 * stormDim - 0.12) * day;
    let sB = 0.2 + (0.6 * stormDim - 0.2) * day;

    if (nvStrength > 0.01) {
      const nv = nvStrength * 0.55;
      dR = dR * (1 - nv) + 0.04 * nv;
      dG = dG * (1 - nv) + 0.34 * nv;
      dB = dB * (1 - nv) + 0.24 * nv;
      sR = sR * (1 - nv) + 0.1 * nv;
      sG = sG * (1 - nv) + 0.58 * nv;
      sB = sB * (1 - nv) + 0.42 * nv;
    }

    b.uDeepColor.value.setRGB(dR, dG, dB);
    b.uShallowColor.value.setRGB(sR, sG, sB);
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.group);
    this.activeChunks.clear();
    this.freePool.length = 0;
    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;
    this.bundle.material.dispose();
  }
}
