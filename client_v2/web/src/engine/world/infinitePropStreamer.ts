import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import { localEngineMutable } from "../../store/mutableCache";
import type { GraphicsQuality } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import { buildChunkPropsInWorker } from "../workers/wasmWorkerClient";
import type { GameRenderer } from "../rendererFactory";
import { ChunkPropPool } from "./chunkPropPool";
import { InfiniteGpuPropPool } from "./gpuInfinitePropPool";
import {
  disposePreparedLayerAssets,
  type PreparedLayerAssets,
} from "./propLayerBuilder";
import { QUALITY_LOD_SETTINGS } from "./propLayerConfig";

const MAX_CONCURRENT_PROP_WORKERS = 3;
const FRUSTUM_PAD_M = 36;

interface InfinitePropChunkRecord {
  cx: number;
  cz: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  layers: Float32Array[];
  isChunkLocal: boolean;
}

/**
 * Bộ stream & phân tầng LOD prop vô hạn theo từng chunk,
 * gom toàn bộ chunk đang hiển thị về Global Per-Layer Instancing qua ChunkPropPool.
 */
export class InfinitePropStreamer {
  private readonly pool: ChunkPropPool | null = null;
  private readonly gpuPool: InfiniteGpuPropPool | null = null;
  private readonly chunkSize: number;
  private readonly loadedLayers = new Map<number, PreparedLayerAssets>();
  private readonly chunkRecords = new Map<string, InfinitePropChunkRecord>();
  private readonly inFlightChunks = new Set<string>();
  private readonly missingQueue: Array<{ cx: number; cz: number; distSq: number }> = [];
  private readonly hasActiveTerrainChunk?: (cx: number, cz: number) => boolean;

  private readonly frustum = new THREE.Frustum();
  private readonly projScreenMat = new THREE.Matrix4();
  private readonly testBox = new THREE.Box3();
  private readonly camDirBuf = new THREE.Vector3();
  private readonly lastCamPos = new THREE.Vector3(99999, 0, 99999);
  private readonly lastCamDir = new THREE.Vector3(0, 0, 1);
  private readonly knockedTrees = new Map<
    string,
    { ax: number; az: number; progress: number; age: number }
  >();
  private readonly knockMatBuf = new Float32Array(16);
  private readonly tmpMatA = new THREE.Matrix4();
  private readonly tmpMatB = new THREE.Matrix4();
  private readonly tmpAxis = new THREE.Vector3();
  private lastKnockMs = 0;
  private lastKnockScanX = 99999;
  private lastKnockScanZ = 99999;

  private epoch = 0;
  private disposed = false;
  private originDirty = true;
  private lastPcx = 0;
  private lastPcz = 0;
  private lastEvictRadius = 6;
  private lastFogEnd = -9999;
  private lastRebuildMs = 0;
  public dirty = true;

  constructor(
    scene: THREE.Scene,
    hasActiveTerrainChunk?: (cx: number, cz: number) => boolean,
    webGpuRenderer?: GameRenderer | null,
    initialQuality: GraphicsQuality = "low",
    math?: import("../wasmBridge").IWorldMathEngine | null,
  ) {
    if (webGpuRenderer) {
      this.gpuPool = new InfiniteGpuPropPool(scene, webGpuRenderer, initialQuality, math ?? null);
    } else {
      this.pool = new ChunkPropPool(scene);
    }
    this.chunkSize = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : 64;
    this.hasActiveTerrainChunk = hasActiveTerrainChunk;
  }

  public hasChunkProps(cx: number, cz: number): boolean {
    return this.chunkRecords.has(`${cx},${cz}`);
  }

  public getPropRadius(quality: GraphicsQuality): number {
    const qs = QUALITY_LOD_SETTINGS[quality];
    return Math.ceil(Math.max(qs.treeFar, qs.rockFar) / this.chunkSize);
  }

  public registerLayer(
    layerId: number,
    assets: PreparedLayerAssets,
    allowShadow: boolean,
  ): void {
    this.loadedLayers.set(layerId, assets);
    if (this.gpuPool) {
      this.gpuPool.registerLayer(layerId, assets, allowShadow);
      for (const [key, rec] of this.chunkRecords) {
        this.gpuPool.uploadChunk(key, rec.minX, rec.minZ, rec.isChunkLocal, rec.layers);
      }
    } else {
      this.pool?.registerLayer(layerId, assets, allowShadow);
    }
    this.dirty = true;
  }

  public ingestChunkProps(
    cx: number,
    cz: number,
    layers: Float32Array[],
    _allowShadow: boolean,
    isChunkLocal: boolean,
  ): void {
    if (this.disposed) return;
    const key = `${cx},${cz}`;
    const minX = cx * this.chunkSize;
    const minZ = cz * this.chunkSize;
    this.chunkRecords.set(key, {
      cx,
      cz,
      minX,
      maxX: minX + this.chunkSize,
      minZ,
      maxZ: minZ + this.chunkSize,
      layers,
      isChunkLocal,
    });
    this.gpuPool?.uploadChunk(key, minX, minZ, isChunkLocal, layers);
    this.dirty = true;
  }

  public updateOriginOffset(): void {
    this.originDirty = true;
    this.dirty = true;
  }

  public resetForSeed(): void {
    this.epoch++;
    this.inFlightChunks.clear();
    this.chunkRecords.clear();
    this.knockedTrees.clear();
    if (this.gpuPool) {
      this.gpuPool.clearAllChunks();
    } else if (this.pool) {
      this.pool.beginBatch();
      this.pool.commitBatches(true, false);
    }
    this.dirty = true;
  }

  public syncImpostorLighting(lightTint: THREE.Color): void {
    for (const assets of this.loadedLayers.values()) {
      assets.impostor?.lightTintUniform.value.copy(lightTint);
    }
    this.gpuPool?.syncImpostorLighting(lightTint);
  }

  public update(
    camera: THREE.PerspectiveCamera,
    focusPos: THREE.Vector3,
    quality: GraphicsQuality,
    effectiveFogEnd: number,
    qualityChanged: boolean,
  ): void {
    this.lastPcx = Math.floor(focusPos.x / this.chunkSize);
    this.lastPcz = Math.floor(focusPos.z / this.chunkSize);
    this.lastEvictRadius = this.getPropRadius(quality) + 2;
    this.evictAndFill(focusPos, quality);
    this.updateKnockedTrees(focusPos);

    if (this.gpuPool) {
      if (this.originDirty) {
        this.originDirty = false;
        this.gpuPool.clearAllChunks();
        for (const [key, rec] of this.chunkRecords) {
          this.gpuPool.uploadChunk(key, rec.minX, rec.minZ, rec.isChunkLocal, rec.layers);
        }
      }
      this.dirty = false;
      this.gpuPool.update(camera, quality, effectiveFogEnd);
      return;
    }

    camera.getWorldDirection(this.camDirBuf);
    const forceRebuild = this.dirty || this.originDirty || qualityChanged;
    const camMovedSq = camera.position.distanceToSquared(this.lastCamPos);
    const camRotated = this.camDirBuf.dot(this.lastCamDir) < 0.994;
    const fogChanged = Math.abs(effectiveFogEnd - this.lastFogEnd) > 10;

    if (
      !forceRebuild &&
      !fogChanged &&
      camMovedSq <= 16 &&
      !camRotated
    ) {
      return;
    }

    const nowMs = performance.now();
    if (!forceRebuild && nowMs - this.lastRebuildMs < 85) {
      return;
    }
    this.lastRebuildMs = nowMs;

    this.dirty = false;
    this.originDirty = false;
    this.lastFogEnd = effectiveFogEnd;
    this.lastCamPos.copy(camera.position);
    this.lastCamDir.copy(this.camDirBuf);

    this.rebuildGlobalBatches(camera, quality, effectiveFogEnd, qualityChanged);
  }

  private updateKnockedTrees(focusPos: THREE.Vector3): void {
    const nowMs = performance.now();
    const dt =
      this.lastKnockMs > 0
        ? Math.min(0.1, Math.max(0.001, (nowMs - this.lastKnockMs) / 1000))
        : 0.016;
    this.lastKnockMs = nowMs;

    for (const [k, st] of this.knockedTrees) {
      st.age += dt;
      if (st.progress < 1) {
        st.progress = Math.min(1, st.progress + dt * 2.5);
        this.dirty = true;
      }
      if (st.age >= 28) {
        this.knockedTrees.delete(k);
        this.dirty = true;
      }
    }

    const playerRadius = localEngineMutable.playerRadius;
    if (playerRadius <= 0.1) return;

    const px = focusPos.x;
    const pz = focusPos.z;
    const moveDx = px - this.lastKnockScanX;
    const moveDz = pz - this.lastKnockScanZ;
    if (moveDx * moveDx + moveDz * moveDz < 0.09) return;
    this.lastKnockScanX = px;
    this.lastKnockScanZ = pz;

    const pcx = Math.floor(px / this.chunkSize);
    const pcz = Math.floor(pz / this.chunkSize);

    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const rec = this.chunkRecords.get(`${pcx + dx},${pcz + dz}`);
        if (!rec) continue;
        if (
          px < rec.minX - 5 ||
          px > rec.maxX + 5 ||
          pz < rec.minZ - 5 ||
          pz > rec.maxZ + 5
        ) {
          continue;
        }
        const baseX = rec.isChunkLocal ? rec.minX : 0;
        const baseZ = rec.isChunkLocal ? rec.minZ : 0;
        for (const layerId of [2, 3, 6] as const) {
          const mats = rec.layers[layerId];
          if (!mats || mats.length < 16) continue;
          const count = Math.floor(mats.length / 16);
          for (let i = 0; i < count; i++) {
            const o = i * 16;
            const tx = mats[o + 12] + baseX;
            const tz = mats[o + 14] + baseZ;
            const ddx = tx - px;
            const ddz = tz - pz;
            if (Math.abs(ddx) > 4 || Math.abs(ddz) > 4) continue;
            const scale = Math.hypot(mats[o], mats[o + 1], mats[o + 2]);
            const trunkR =
              layerId === 2
                ? scale * 0.38
                : layerId === 3
                  ? Math.max(0.22, scale * 0.08)
                  : Math.max(0.28, scale * 0.095);
            if (trunkR > 0.55 || trunkR >= playerRadius * 0.55) continue;
            const hitR = playerRadius + trunkR + 0.35;
            const distSq = ddx * ddx + ddz * ddz;
            if (distSq > hitR * hitR) continue;
            const key = `${layerId}:${rec.cx},${rec.cz}:${i}`;
            if (this.knockedTrees.has(key)) continue;
            const len = Math.sqrt(distSq);
            const dirX = len > 1e-4 ? ddx / len : 0;
            const dirZ = len > 1e-4 ? ddz / len : 1;
            // Trục quay ngang vuông góc với hướng đổ (+Y cross dir = (dirZ, 0, -dirX))
            this.knockedTrees.set(key, {
              ax: dirZ,
              az: -dirX,
              progress: 0.02,
              age: 0,
            });
            this.dirty = true;
          }
        }
      }
    }
  }

  private evictAndFill(focusPos: THREE.Vector3, quality: GraphicsQuality): void {
    const pcx = Math.floor(focusPos.x / this.chunkSize);
    const pcz = Math.floor(focusPos.z / this.chunkSize);
    const propRadius = this.getPropRadius(quality);
    const evictRadius = propRadius + 2;

    for (const [key, rec] of this.chunkRecords) {
      const dist = Math.max(Math.abs(rec.cx - pcx), Math.abs(rec.cz - pcz));
      if (dist > evictRadius) {
        this.chunkRecords.delete(key);
        this.gpuPool?.releaseChunk(key);
        this.dirty = true;
      }
    }

    if (!this.hasActiveTerrainChunk) return;
    if (this.inFlightChunks.size >= MAX_CONCURRENT_PROP_WORKERS) return;

    this.missingQueue.length = 0;
    for (let dz = -propRadius; dz <= propRadius; dz++) {
      for (let dx = -propRadius; dx <= propRadius; dx++) {
        const cx = pcx + dx;
        const cz = pcz + dz;
        const key = `${cx},${cz}`;
        if (this.chunkRecords.has(key) || this.inFlightChunks.has(key)) continue;
        if (!this.hasActiveTerrainChunk(cx, cz)) continue;
        this.missingQueue.push({ cx, cz, distSq: dx * dx + dz * dz });
      }
    }

    if (this.missingQueue.length === 0) return;
    this.missingQueue.sort((a, b) => a.distSq - b.distSq);

    for (let i = 0; i < this.missingQueue.length; i++) {
      if (this.inFlightChunks.size >= MAX_CONCURRENT_PROP_WORKERS) break;
      const { cx, cz } = this.missingQueue[i];
      const key = `${cx},${cz}`;
      const taskEpoch = this.epoch;
      this.inFlightChunks.add(key);

      void buildChunkPropsInWorker(cx, cz).then((res) => {
        if (this.disposed || taskEpoch !== this.epoch) return;
        this.inFlightChunks.delete(key);
        if (!res) return;
        const dist = Math.max(
          Math.abs(cx - this.lastPcx),
          Math.abs(cz - this.lastPcz),
        );
        if (dist > this.lastEvictRadius) return;
        this.ingestChunkProps(
          cx,
          cz,
          res.layers,
          quality !== "low",
          res.isChunkLocal,
        );
      });
    }
  }

  private rebuildGlobalBatches(
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    effectiveFogEnd: number,
    qualityChanged: boolean,
  ): void {
    camera.updateMatrixWorld();
    this.projScreenMat.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    this.frustum.setFromProjectionMatrix(this.projScreenMat);

    const qs = QUALITY_LOD_SETTINGS[quality];
    const fogCap = Math.max(90, effectiveFogEnd + 45);
    const treeFar = Math.min(qs.treeFar, fogCap);
    const rockFar = Math.min(qs.rockFar, fogCap);
    const treeNear = Math.min(qs.treeNear, treeFar);
    const rockNear = Math.min(qs.rockNear, rockFar);
    const detailDist =
      qs.detailDist > 0 ? Math.min(qs.detailDist, fogCap * 0.8) : 0;

    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    const camRx = camera.position.x;
    const camRz = camera.position.z;
    const planes = this.frustum.planes;
    const p0 = planes[0];
    const p1 = planes[1];
    const p2 = planes[2];
    const p3 = planes[3];
    const p4 = planes[4];
    const p5 = planes[5];

    if (!this.pool) return;
    this.pool.beginBatch();

    for (const rec of this.chunkRecords.values()) {
      this.testBox.min.set(
        rec.minX - ox - FRUSTUM_PAD_M,
        -60,
        rec.minZ - oz - FRUSTUM_PAD_M,
      );
      this.testBox.max.set(
        rec.maxX - ox + FRUSTUM_PAD_M,
        120,
        rec.maxZ - oz + FRUSTUM_PAD_M,
      );
      if (!this.frustum.intersectsBox(this.testBox)) continue;

      const offsetX = (rec.isChunkLocal ? rec.minX : 0) - ox;
      const offsetZ = (rec.isChunkLocal ? rec.minZ : 0) - oz;

      for (const layerId of this.loadedLayers.keys()) {
        const matrices = rec.layers[layerId];
        if (!matrices || matrices.length < 16) continue;
        const count = Math.floor(matrices.length / 16);

        const isRock = layerId === 0 || layerId === 1;
        const isTree = layerId === 2 || layerId === 3 || layerId === 6;
        const isDetail = layerId === 4 || layerId === 5;
        const nearDist = isDetail ? detailDist : isRock ? rockNear : treeNear;
        const farDist = isDetail ? detailDist : isRock ? rockFar : treeFar;
        const nearDistSq = nearDist * nearDist;
        const farDistSq = farDist * farDist;
        const hasFar = this.pool.hasFarLod(layerId);
        const margin = isTree ? 24 : isRock ? 7 : 4;

        for (let i = 0; i < count; i++) {
          const o = i * 16;
          const rx = matrices[o + 12] + offsetX;
          const ry = matrices[o + 13];
          const rz = matrices[o + 14] + offsetZ;
          const testY = isTree ? ry + 6 : ry;

          if (
            p0.normal.x * rx + p0.normal.y * testY + p0.normal.z * rz + p0.constant < -margin ||
            p1.normal.x * rx + p1.normal.y * testY + p1.normal.z * rz + p1.constant < -margin ||
            p2.normal.x * rx + p2.normal.y * testY + p2.normal.z * rz + p2.constant < -margin ||
            p3.normal.x * rx + p3.normal.y * testY + p3.normal.z * rz + p3.constant < -margin ||
            p4.normal.x * rx + p4.normal.y * testY + p4.normal.z * rz + p4.constant < -margin ||
            p5.normal.x * rx + p5.normal.y * testY + p5.normal.z * rz + p5.constant < -margin
          ) {
            continue;
          }

          const dxInst = rx - camRx;
          const dzInst = rz - camRz;
          const dSq = dxInst * dxInst + dzInst * dzInst;
          if (dSq > farDistSq) continue;

          const lodKind = dSq <= nearDistSq || !hasFar ? "near" : "far";
          const knocked = isTree
            ? this.knockedTrees.get(`${layerId}:${rec.cx},${rec.cz}:${i}`)
            : undefined;
          if (knocked) {
            const ease = 1 - (1 - knocked.progress) * (1 - knocked.progress);
            const angle = ease * 1.44;
            this.tmpMatA.fromArray(matrices, o);
            const tx = this.tmpMatA.elements[12];
            const ty = this.tmpMatA.elements[13];
            const tz = this.tmpMatA.elements[14];
            this.tmpMatA.elements[12] = 0;
            this.tmpMatA.elements[13] = 0;
            this.tmpMatA.elements[14] = 0;
            this.tmpAxis.set(knocked.ax, 0, knocked.az).normalize();
            this.tmpMatB.makeRotationAxis(this.tmpAxis, angle);
            this.tmpMatA.premultiply(this.tmpMatB);
            this.tmpMatA.elements[12] = tx;
            this.tmpMatA.elements[13] = ty;
            this.tmpMatA.elements[14] = tz;
            this.tmpMatA.toArray(this.knockMatBuf, 0);
            this.pool.pushSingleInstance(
              layerId,
              lodKind,
              this.knockMatBuf,
              0,
              offsetX,
              offsetZ,
            );
          } else {
            this.pool.pushSingleInstance(
              layerId,
              lodKind,
              matrices,
              i,
              offsetX,
              offsetZ,
            );
          }
        }
      }
    }

    this.pool.commitBatches(quality !== "low", qualityChanged, quality === "high");
  }

  public dispose(): void {
    this.disposed = true;
    this.epoch++;
    this.pool?.dispose();
    this.gpuPool?.dispose();
    for (const assets of this.loadedLayers.values()) {
      disposePreparedLayerAssets(assets);
    }
    this.loadedLayers.clear();
    this.chunkRecords.clear();
    this.inFlightChunks.clear();
  }
}
