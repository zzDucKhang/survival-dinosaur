import * as THREE from "three";
import type { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import envManifest from "../../../../shared/env_manifest.json";
import { WORLD_CONFIG } from "../../config/world";
import type { GraphicsQuality } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  buildInfiniteChunkInWorker,
  recycleChunkBuffers,
  type InfiniteChunkBuildResult,
} from "../workers/wasmWorkerClient";
import type { CloudShadowUniforms } from "./cloudShadows";
import { bindShadowMaterial } from "./shadowCascades";
import { TerrainChunkPool } from "./terrainChunkPool";
import {
  createTslTerrainMaterial,
  type TerrainMaterialBundle,
} from "./terrainMaterial";

const LEGACY_CHUNK_GRID = 4;
const MAX_CONCURRENT_WORKERS = 4;
const MAX_MOUNTS_PER_FRAME = 4;

export interface ActiveChunkMeta {
  cx: number;
  cz: number;
  segs: number;
  minHeight: number;
  waterDepths?: Float32Array;
}

export interface TerrainChunkCallbacks {
  shouldIncludeProps?: (cx: number, cz: number, chebDist: number) => boolean;
  onChunkPropsReady?: (
    cx: number,
    cz: number,
    layers: Float32Array[],
    isChunkLocal: boolean,
  ) => void;
  onChunkMounted?: (cx: number, cz: number) => void;
}

interface ActiveChunkEntry {
  cx: number;
  cz: number;
  segs: number;
  minHeight: number;
  waterDepths?: Float32Array;
  mesh: THREE.Mesh;
}

interface QueuedChunkReq {
  key: string;
  cx: number;
  cz: number;
  segs: number;
  skirtDepth: number;
  distSq: number;
  chebDist: number;
}

interface ReadyChunkItem {
  key: string;
  cx: number;
  cz: number;
  segs: number;
  epoch: number;
  data: InfiniteChunkBuildResult;
}

function anisoForQuality(quality: GraphicsQuality): number {
  return quality === "high" ? 4 : quality === "medium" ? 2 : 1;
}

function radiusForQuality(quality: GraphicsQuality): number {
  return quality === "high" ? 8 : quality === "medium" ? 6 : 4;
}

function lodForDistance(dist: number): { segs: number; skirtDepth: number } {
  if (dist <= 2) return { segs: 16, skirtDepth: 2.5 };
  if (dist <= 4) return { segs: 8, skirtDepth: 4.5 };
  return { segs: 4, skirtDepth: 9.0 };
}

function chunkKey(cx: number, cz: number): string {
  return `${cx},${cz}`;
}

function inFlightKey(cx: number, cz: number, segs: number, epoch: number): string {
  return `${cx},${cz}:${segs}:${epoch}`;
}

export class TerrainChunkSystem {
  private readonly group = new THREE.Group();
  private readonly tslMaterial: TerrainMaterialBundle | null = null;
  private readonly material: THREE.Material;
  private readonly pool: TerrainChunkPool;
  private readonly chunkSize: number;
  private readonly callbacks?: TerrainChunkCallbacks;

  private texture: THREE.Texture | null = null;
  private currentQuality: GraphicsQuality;
  private disposed = false;

  private epoch = 0;
  private lastPcx = Number.NaN;
  private lastPcz = Number.NaN;
  private lastRadius = -1;
  private needsRefresh = true;
  public activeVersion = 0;

  private readonly activeChunks = new Map<string, ActiveChunkEntry>();
  private readonly inFlight = new Set<string>();
  private readonly pendingQueue: QueuedChunkReq[] = [];
  private readonly readyQueue: ReadyChunkItem[] = [];
  private readonly legacyGeoms: THREE.BufferGeometry[] = [];

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    ktx2Loader: KTX2Loader,
    initialQuality: GraphicsQuality,
    callbacks?: TerrainChunkCallbacks,
    cloudUniforms?: CloudShadowUniforms,
  ) {
    this.currentQuality = initialQuality;
    this.callbacks = callbacks;
    this.chunkSize = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : 64;
    if (WORLD_CONFIG.infiniteWorld) {
      this.tslMaterial = createTslTerrainMaterial(cloudUniforms);
      this.material = this.tslMaterial.material;
    } else {
      this.material = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        vertexColors: true,
      });
    }
    bindShadowMaterial(this.material);
    this.pool = new TerrainChunkPool(this.group, this.material);

    if (!WORLD_CONFIG.infiniteWorld) {
      this.buildLegacyIsland(math);
    }

    scene.add(this.group);
    void this.loadGroundTexture(ktx2Loader);
  }

  private buildLegacyIsland(math: IWorldMathEngine): void {
    for (let cz = 0; cz < LEGACY_CHUNK_GRID; cz++) {
      for (let cx = 0; cx < LEGACY_CHUNK_GRID; cx++) {
        math.build_terrain_chunk(cx, cz, LEGACY_CHUNK_GRID);
        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.BufferAttribute(math.take_terrain_positions(), 3));
        geom.setAttribute("normal", new THREE.BufferAttribute(math.take_terrain_normals(), 3));
        geom.setAttribute("uv", new THREE.BufferAttribute(math.take_terrain_uvs(), 2));
        geom.setAttribute("color", new THREE.BufferAttribute(math.take_terrain_colors(), 3));
        geom.setIndex(new THREE.BufferAttribute(math.take_terrain_indices(), 1));
        geom.computeBoundingSphere();
        geom.computeBoundingBox();

        const mesh = new THREE.Mesh(geom, this.material);
        mesh.receiveShadow = true;
        mesh.castShadow = false;
        mesh.frustumCulled = true;
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        this.group.add(mesh);
        this.legacyGeoms.push(geom);
      }
    }
  }

  private async loadGroundTexture(ktx2Loader: KTX2Loader): Promise<void> {
    let loaded: THREE.Texture | null = null;
    if (envManifest.groundDiffuseKtx2) {
      try {
        loaded = await ktx2Loader.loadAsync(`/${envManifest.groundDiffuseKtx2}`);
      } catch {
        // Fallback sang ảnh .jpg gốc
      }
    }
    if (!loaded && !this.disposed) {
      try {
        const texLoader = new THREE.TextureLoader();
        loaded = await texLoader.loadAsync(`/${envManifest.groundDiffuse}`);
        loaded.colorSpace = THREE.SRGBColorSpace;
      } catch (err) {
        console.warn("[Terrain] Không tải được texture mặt đất:", err);
        return;
      }
    }
    if (!loaded) return;
    if (this.disposed) {
      loaded.dispose();
      return;
    }

    loaded.wrapS = THREE.RepeatWrapping;
    loaded.wrapT = THREE.RepeatWrapping;
    const rep = WORLD_CONFIG.infiniteWorld ? 5 : 88;
    loaded.repeat.set(rep, rep);
    loaded.anisotropy = anisoForQuality(this.currentQuality);
    this.texture = loaded;
    if (this.tslMaterial) {
      this.tslMaterial.setTexture(loaded);
    } else if (this.material instanceof THREE.MeshLambertMaterial) {
      this.material.map = loaded;
      this.material.needsUpdate = true;
    }
  }

  public setQuality(quality: GraphicsQuality): void {
    if (this.currentQuality === quality) return;
    this.currentQuality = quality;
    if (this.texture) {
      this.texture.anisotropy = anisoForQuality(quality);
      this.texture.needsUpdate = true;
    }
    this.needsRefresh = true;
  }

  public setWeatherWetness(wetness: number): void {
    this.tslMaterial?.setWetness(wetness);
  }

  public resetForSeed(): void {
    this.epoch++;
    this.pendingQueue.length = 0;
    this.readyQueue.length = 0;
    this.inFlight.clear();
    for (const entry of this.activeChunks.values()) {
      this.pool.release(entry.mesh, entry.segs);
    }
    this.activeChunks.clear();
    this.activeVersion++;
    this.needsRefresh = true;
  }

  public getActiveChunkMeta(): ActiveChunkMeta[] {
    const out: ActiveChunkMeta[] = [];
    for (const entry of this.activeChunks.values()) {
      out.push({
        cx: entry.cx,
        cz: entry.cz,
        segs: entry.segs,
        minHeight: entry.minHeight,
        waterDepths: entry.waterDepths,
      });
    }
    return out;
  }

  public getChunkMinHeight(cx: number, cz: number): number | undefined {
    return this.activeChunks.get(chunkKey(cx, cz))?.minHeight;
  }

  public hasActiveChunk(cx: number, cz: number): boolean {
    return this.activeChunks.has(chunkKey(cx, cz));
  }

  public updateOriginOffset(): void {
    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    for (const entry of this.activeChunks.values()) {
      entry.mesh.position.set(
        entry.cx * this.chunkSize - ox,
        0,
        entry.cz * this.chunkSize - oz,
      );
      entry.mesh.updateMatrix();
    }
  }

  public update(
    focusPos: THREE.Vector3,
    quality: GraphicsQuality,
    csmMaxFar = 195,
  ): void {
    this.setQuality(quality);
    if (!WORLD_CONFIG.infiniteWorld || this.disposed) return;

    const pcx = Math.floor(focusPos.x / this.chunkSize);
    const pcz = Math.floor(focusPos.z / this.chunkSize);
    const radius = radiusForQuality(quality);

    if (
      this.needsRefresh ||
      pcx !== this.lastPcx ||
      pcz !== this.lastPcz ||
      radius !== this.lastRadius
    ) {
      this.lastPcx = pcx;
      this.lastPcz = pcz;
      this.lastRadius = radius;
      this.needsRefresh = false;
      this.scheduleRingAround(pcx, pcz, radius);
    }

    this.dispatchWorkerTasks();
    this.mountReadyChunks(pcx, pcz, radius);

    const shadowCutoff = csmMaxFar + this.chunkSize;
    for (const entry of this.activeChunks.values()) {
      const cxW = (entry.cx + 0.5) * this.chunkSize;
      const czW = (entry.cz + 0.5) * this.chunkSize;
      const wantShadow =
        Math.hypot(cxW - focusPos.x, czW - focusPos.z) <= shadowCutoff;
      if (entry.mesh.receiveShadow !== wantShadow) {
        entry.mesh.receiveShadow = wantShadow;
      }
    }
  }

  private scheduleRingAround(pcx: number, pcz: number, radius: number): void {
    for (const [key, entry] of this.activeChunks) {
      const dist = Math.max(Math.abs(entry.cx - pcx), Math.abs(entry.cz - pcz));
      if (dist > radius) {
        this.pool.release(entry.mesh, entry.segs);
        this.activeChunks.delete(key);
        this.activeVersion++;
      }
    }

    const readyLookup = new Map<string, number>();
    for (const item of this.readyQueue) {
      readyLookup.set(item.key, item.segs);
    }

    this.pendingQueue.length = 0;
    for (let dz = -radius; dz <= radius; dz++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const chebDist = Math.max(Math.abs(dx), Math.abs(dz));
        const { segs, skirtDepth } = lodForDistance(chebDist);
        const cx = pcx + dx;
        const cz = pcz + dz;
        const key = chunkKey(cx, cz);

        if (this.activeChunks.get(key)?.segs === segs) continue;
        if (this.inFlight.has(inFlightKey(cx, cz, segs, this.epoch))) continue;
        if (readyLookup.get(key) === segs) continue;

        this.pendingQueue.push({
          key,
          cx,
          cz,
          segs,
          skirtDepth,
          distSq: dx * dx + dz * dz,
          chebDist,
        });
      }
    }

    this.pendingQueue.sort((a, b) => a.distSq - b.distSq);
  }

  private dispatchWorkerTasks(): void {
    while (
      this.inFlight.size < MAX_CONCURRENT_WORKERS &&
      this.pendingQueue.length > 0
    ) {
      const req = this.pendingQueue.shift()!;
      const taskEpoch = this.epoch;
      const flightKey = inFlightKey(req.cx, req.cz, req.segs, taskEpoch);
      const includeProps =
        this.callbacks?.shouldIncludeProps?.(req.cx, req.cz, req.chebDist) ??
        true;

      this.inFlight.add(flightKey);
      void buildInfiniteChunkInWorker({
        cx: req.cx,
        cz: req.cz,
        segs: req.segs,
        skirtDepth: req.skirtDepth,
        includeProps,
      }).then((data) => {
        if (this.disposed || taskEpoch !== this.epoch) return;
        this.inFlight.delete(flightKey);
        if (!data) return;

        const curDist = Math.max(
          Math.abs(req.cx - this.lastPcx),
          Math.abs(req.cz - this.lastPcz),
        );
        if (curDist > this.lastRadius) return;
        if (lodForDistance(curDist).segs !== req.segs) return;

        this.readyQueue.push({
          key: req.key,
          cx: req.cx,
          cz: req.cz,
          segs: req.segs,
          epoch: taskEpoch,
          data,
        });
      });
    }
  }

  private mountReadyChunks(pcx: number, pcz: number, radius: number): void {
    let mounted = 0;
    while (mounted < MAX_MOUNTS_PER_FRAME && this.readyQueue.length > 0) {
      const item = this.readyQueue.shift()!;
      if (item.epoch !== this.epoch) continue;

      const curDist = Math.max(
        Math.abs(item.cx - pcx),
        Math.abs(item.cz - pcz),
      );
      if (curDist > radius || lodForDistance(curDist).segs !== item.segs) {
        continue;
      }

      const prev = this.activeChunks.get(item.key);
      if (prev) {
        this.pool.release(prev.mesh, prev.segs);
      }

      const mesh = this.pool.acquire(
        item.segs,
        item.data,
        item.cx,
        item.cz,
        this.chunkSize,
      );
      recycleChunkBuffers(item.data);
      this.activeChunks.set(item.key, {
        cx: item.cx,
        cz: item.cz,
        segs: item.segs,
        minHeight: item.data.minHeight,
        waterDepths: item.data.waterDepths,
        mesh,
      });
      this.activeVersion++;

      if (item.data.propLayers && this.callbacks?.onChunkPropsReady) {
        this.callbacks.onChunkPropsReady(
          item.cx,
          item.cz,
          item.data.propLayers,
          item.data.isChunkLocal,
        );
      } else {
        this.callbacks?.onChunkMounted?.(item.cx, item.cz);
      }
      mounted++;
    }
  }

  public dispose(scene: THREE.Scene): void {
    this.disposed = true;
    this.epoch++;
    this.pendingQueue.length = 0;
    this.readyQueue.length = 0;
    this.inFlight.clear();
    this.activeChunks.clear();
    scene.remove(this.group);
    this.pool.dispose();
    for (const g of this.legacyGeoms) g.dispose();
    this.legacyGeoms.length = 0;
    if (this.tslMaterial) {
      this.tslMaterial.dispose();
    } else {
      this.material.dispose();
    }
    this.texture?.dispose();
    this.texture = null;
  }
}
