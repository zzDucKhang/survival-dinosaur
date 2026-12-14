import * as THREE from "three";
import type { AnimState } from "../../types";
import type { DinoAssetCache } from "./dinoMaterials";
import {
  type BakedSpeciesVat,
  createVatBakeSession,
  stepVatBakeSession,
  type VatBakeSession,
} from "./dinoVatBaker";

const MAX_VAT_PER_SPECIES = 128;

interface SpeciesVatPool {
  status: "loading" | "ready" | "unsupported";
  baked: BakedSpeciesVat | null;
  meshes: THREE.Mesh[];
  geoms: THREE.InstancedBufferGeometry[];
  poseData: Float32Array;
  animData: Float32Array;
  poseAttr: THREE.InstancedBufferAttribute | null;
  animAttr: THREE.InstancedBufferAttribute | null;
  count: number;
}

function animToClipIndex(anim: AnimState): number {
  if (anim === "walk") return 1;
  if (anim === "run") return 2;
  return 0;
}

function animToSpeed(anim: AnimState): number {
  if (anim === "run") return 1.15;
  if (anim === "walk") return 0.85;
  return 0.45;
}

/**
 * Quản lý render đàn khủng long ở xa (> 68m) bằng Vertex Animation Textures (VAT):
 * - Mỗi loài chỉ tốn đúng 1-2 Draw Calls bất kể có 10 hay 64 con.
 * - Tốn 0% CPU cập nhật xương AnimationMixer.
 */
export class DinoVatManager {
  private readonly scene: THREE.Scene;
  private readonly cache: DinoAssetCache;
  private readonly pools = new Map<string, SpeciesVatPool>();
  private readonly bakeQueue: Array<{
    key: string;
    pool: SpeciesVatPool;
    gltf: Awaited<ReturnType<DinoAssetCache["loadSpecies"]>>;
    session: VatBakeSession | null;
  }> = [];
  private bakeScheduled = false;
  private bakeTimerId: number | null = null;
  private bakeIdleId: number | null = null;
  private disposed = false;

  constructor(scene: THREE.Scene, cache: DinoAssetCache) {
    this.scene = scene;
    this.cache = cache;
  }

  public isReady(speciesId: string, activeBotCount = 0): boolean {
    if (activeBotCount < 6) {
      return false;
    }
    const key = speciesId.toLowerCase();
    const pool = this.pools.get(key);
    if (!pool) {
      this.requestSpecies(key);
      return false;
    }
    return pool.status === "ready";
  }

  private requestSpecies(key: string): void {
    const pool: SpeciesVatPool = {
      status: "loading",
      baked: null,
      meshes: [],
      geoms: [],
      poseData: new Float32Array(MAX_VAT_PER_SPECIES * 4),
      animData: new Float32Array(MAX_VAT_PER_SPECIES * 4),
      poseAttr: null,
      animAttr: null,
      count: 0,
    };
    this.pools.set(key, pool);

    void this.cache
      .loadSpecies(key)
      .then((gltf) => {
        if (this.disposed) return;
        let maxVerts = 0;
        gltf.scene.traverse((obj) => {
          if (obj instanceof THREE.SkinnedMesh && obj.geometry) {
            const pos = obj.geometry.getAttribute("position");
            if (pos && pos.count > maxVerts) maxVerts = pos.count;
          }
        });
        if (maxVerts === 0 || maxVerts > 32768) {
          pool.status = "unsupported";
          return;
        }
        this.bakeQueue.push({ key, pool, gltf, session: null });
        this.scheduleNextBake();
      })
      .catch(() => {
        pool.status = "unsupported";
      });
  }

  private scheduleNextBake(): void {
    if (this.disposed || this.bakeScheduled || this.bakeQueue.length === 0) {
      return;
    }
    this.bakeScheduled = true;

    const run = () => {
      this.bakeScheduled = false;
      this.bakeTimerId = null;
      this.bakeIdleId = null;
      if (this.disposed) return;
      const item = this.bakeQueue[0];
      if (item) {
        if (!item.session) {
          item.session = createVatBakeSession(item.key, item.gltf);
        }
        if (!item.session) {
          this.bakeQueue.shift();
          item.pool.status = "unsupported";
        } else {
          const baked = stepVatBakeSession(item.session);
          if (baked) {
            this.bakeQueue.shift();
            this.finalizeSpeciesBake(item.pool, baked);
          }
        }
      }
      if (this.bakeQueue.length > 0) {
        this.scheduleNextBake();
      }
    };

    if (
      typeof window !== "undefined" &&
      typeof window.requestIdleCallback === "function"
    ) {
      this.bakeIdleId = window.requestIdleCallback(run, { timeout: 120 });
    } else {
      this.bakeTimerId = window.setTimeout(run, 0);
    }
  }

  private finalizeSpeciesBake(
    pool: SpeciesVatPool,
    baked: BakedSpeciesVat,
  ): void {
    if (this.disposed) {
      pool.status = "unsupported";
      return;
    }

    const poseAttr = new THREE.InstancedBufferAttribute(pool.poseData, 4);
    poseAttr.setUsage(THREE.DynamicDrawUsage);
    const animAttr = new THREE.InstancedBufferAttribute(pool.animData, 4);
    animAttr.setUsage(THREE.DynamicDrawUsage);

    for (const part of baked.parts) {
      const geom = new THREE.InstancedBufferGeometry();
      geom.index = part.baseGeom.index;
      geom.setAttribute("position", part.baseGeom.getAttribute("position"));
      const norm = part.baseGeom.getAttribute("normal");
      if (norm) geom.setAttribute("normal", norm);
      const uvAttr = part.baseGeom.getAttribute("uv");
      if (uvAttr) geom.setAttribute("uv", uvAttr);
      const uv1Attr = part.baseGeom.getAttribute("uv1");
      if (uv1Attr) geom.setAttribute("uv1", uv1Attr);
      geom.setAttribute("aVertIdx", part.baseGeom.getAttribute("aVertIdx"));
      geom.setAttribute("aVatPose", poseAttr);
      geom.setAttribute("aVatAnim", animAttr);
      geom.instanceCount = 0;

      const mesh = new THREE.Mesh(geom, part.material);
      mesh.visible = false;
      mesh.frustumCulled = false;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();

      this.scene.add(mesh);
      pool.geoms.push(geom);
      pool.meshes.push(mesh);
    }

    pool.baked = baked;
    pool.poseAttr = poseAttr;
    pool.animAttr = animAttr;
    pool.status = "ready";
  }

  public beginFrame(): void {
    for (const pool of this.pools.values()) {
      pool.count = 0;
    }
  }

  public pushInstance(
    speciesId: string,
    x: number,
    y: number,
    z: number,
    scale: number,
    rot: number,
    extraYaw: number,
    anim: AnimState,
    phaseOffset: number,
    animSpeed?: number,
  ): boolean {
    const pool = this.pools.get(speciesId.toLowerCase());
    if (!pool || pool.status !== "ready" || !pool.baked) return false;
    if (pool.count >= MAX_VAT_PER_SPECIES) return false;

    const idx = pool.count++;
    const o = idx * 4;
    pool.poseData[o] = x;
    pool.poseData[o + 1] = y;
    pool.poseData[o + 2] = z;
    pool.poseData[o + 3] = scale;

    pool.animData[o] = rot + pool.baked.explicitYaw + extraYaw;
    pool.animData[o + 1] = animToClipIndex(anim);
    pool.animData[o + 2] = phaseOffset;
    pool.animData[o + 3] =
      animSpeed !== undefined && Number.isFinite(animSpeed)
        ? animSpeed
        : animToSpeed(anim);
    return true;
  }

  public commit(timeSec: number): void {
    for (const pool of this.pools.values()) {
      if (pool.status !== "ready" || !pool.baked) continue;
      const count = pool.count;
      pool.baked.uTime.value = timeSec;

      for (let i = 0; i < pool.meshes.length; i++) {
        pool.meshes[i].visible = count > 0;
        pool.geoms[i].instanceCount = count;
      }

      if (count > 0 && pool.poseAttr && pool.animAttr) {
        pool.poseAttr.clearUpdateRanges();
        pool.poseAttr.addUpdateRange(0, count * 4);
        pool.poseAttr.needsUpdate = true;

        pool.animAttr.clearUpdateRanges();
        pool.animAttr.addUpdateRange(0, count * 4);
        pool.animAttr.needsUpdate = true;
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.bakeQueue.length = 0;
    this.bakeScheduled = false;
    if (
      this.bakeIdleId !== null &&
      typeof window !== "undefined" &&
      typeof window.cancelIdleCallback === "function"
    ) {
      window.cancelIdleCallback(this.bakeIdleId);
      this.bakeIdleId = null;
    }
    if (this.bakeTimerId !== null) {
      window.clearTimeout(this.bakeTimerId);
      this.bakeTimerId = null;
    }
    for (const pool of this.pools.values()) {
      for (const m of pool.meshes) this.scene.remove(m);
      for (const g of pool.geoms) g.dispose();
      if (pool.baked) {
        for (const p of pool.baked.parts) {
          p.baseGeom.dispose();
          p.material.dispose();
          p.vatTexture.dispose();
        }
      }
    }
    this.pools.clear();
  }
}