import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import type { GraphicsQuality } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import { buildChunkPropsInWorker } from "../workers/wasmWorkerClient";
import { type ChunkLayerMount, ChunkPropPool } from "./chunkPropPool";
import {
  disposePreparedLayerAssets,
  type PreparedLayerAssets,
} from "./propLayerBuilder";
import { QUALITY_LOD_SETTINGS } from "./propLayerConfig";

interface InfinitePropChunkRecord {
  cx: number;
  cz: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  layers: Float32Array[];
  isChunkLocal: boolean;
  mounted: ChunkLayerMount[];
  mountedMask: number;
}

function setEntryLodVisible(
  entry: ChunkLayerMount,
  showNear: boolean,
  showFar: boolean,
): void {
  for (const n of entry.near) {
    if (n.mesh.visible !== showNear) n.mesh.visible = showNear;
  }
  for (const f of entry.far) {
    if (f.mesh.visible !== showFar) f.mesh.visible = showFar;
  }
  if (entry.impostor && entry.impostor.visible !== showFar) {
    entry.impostor.visible = showFar;
  }
}

/** Bộ stream & phân tầng LOD prop vô hạn theo từng chunk, dùng ChunkPropPool tái sử dụng VRAM. */
export class InfinitePropStreamer {
  private readonly pool: ChunkPropPool;
  private readonly chunkSize: number;
  private readonly loadedLayers = new Map<number, PreparedLayerAssets>();
  private readonly chunkRecords = new Map<string, InfinitePropChunkRecord>();
  private readonly inFlightChunks = new Set<string>();
  private readonly hasActiveTerrainChunk?: (cx: number, cz: number) => boolean;

  private epoch = 0;
  private disposed = false;
  private lastPcx = 0;
  private lastPcz = 0;
  private lastEvictRadius = 6;
  public dirty = true;

  constructor(
    scene: THREE.Scene,
    hasActiveTerrainChunk?: (cx: number, cz: number) => boolean,
  ) {
    this.pool = new ChunkPropPool(scene);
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
    for (const rec of this.chunkRecords.values()) {
      this.attachLayerToRecord(rec, layerId, assets, allowShadow);
    }
    this.dirty = true;
  }

  private attachLayerToRecord(
    rec: InfinitePropChunkRecord,
    layerId: number,
    assets: PreparedLayerAssets,
    allowShadow: boolean,
  ): void {
    const bit = 1 << layerId;
    if ((rec.mountedMask & bit) !== 0) return;
    rec.mountedMask |= bit;

    const matrices = rec.layers[layerId];
    if (!matrices || matrices.length < 16) return;
    const mount = this.pool.mountLayerOnChunk(
      layerId,
      assets,
      matrices,
      allowShadow,
      rec.cx,
      rec.cz,
      this.chunkSize,
      rec.isChunkLocal,
    );
    if (mount) rec.mounted.push(mount);
  }

  public ingestChunkProps(
    cx: number,
    cz: number,
    layers: Float32Array[],
    allowShadow: boolean,
    isChunkLocal: boolean,
  ): void {
    if (this.disposed) return;
    const key = `${cx},${cz}`;
    const prev = this.chunkRecords.get(key);
    if (prev) {
      for (const m of prev.mounted) this.pool.releaseChunkMount(m);
      this.chunkRecords.delete(key);
    }

    const minX = cx * this.chunkSize;
    const minZ = cz * this.chunkSize;
    const rec: InfinitePropChunkRecord = {
      cx,
      cz,
      minX,
      maxX: minX + this.chunkSize,
      minZ,
      maxZ: minZ + this.chunkSize,
      layers,
      isChunkLocal,
      mounted: [],
      mountedMask: 0,
    };
    this.chunkRecords.set(key, rec);

    for (const [layerId, assets] of this.loadedLayers) {
      this.attachLayerToRecord(rec, layerId, assets, allowShadow);
    }
    this.dirty = true;
  }

  public updateOriginOffset(): void {
    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    for (const rec of this.chunkRecords.values()) {
      const rx = rec.cx * this.chunkSize - ox;
      const rz = rec.cz * this.chunkSize - oz;
      for (const entry of rec.mounted) {
        for (const n of entry.near) {
          n.mesh.position.set(rx, 0, rz);
          n.mesh.updateMatrix();
        }
        for (const f of entry.far) {
          f.mesh.position.set(rx, 0, rz);
          f.mesh.updateMatrix();
        }
        if (entry.impostor) {
          entry.impostor.position.set(rx, 0, rz);
          entry.impostor.updateMatrix();
        }
      }
    }
  }

  public resetForSeed(): void {
    this.epoch++;
    this.inFlightChunks.clear();
    for (const rec of this.chunkRecords.values()) {
      for (const m of rec.mounted) this.pool.releaseChunkMount(m);
    }
    this.chunkRecords.clear();
    this.dirty = true;
  }

  public syncImpostorLighting(lightTint: THREE.Color): void {
    for (const assets of this.loadedLayers.values()) {
      assets.impostor?.lightTintUniform.value.copy(lightTint);
    }
  }

  public syncDitherCameraPos(camera: THREE.PerspectiveCamera): void {
    for (const assets of this.loadedLayers.values()) {
      assets.ditherUniforms?.uCamPos.value.copy(camera.position);
    }
  }

  public update(
    camera: THREE.PerspectiveCamera,
    focusPos: THREE.Vector3,
    quality: GraphicsQuality,
    effectiveFogEnd: number,
    qualityChanged: boolean,
  ): void {
    this.syncDitherCameraPos(camera);
    this.lastPcx = Math.floor(focusPos.x / this.chunkSize);
    this.lastPcz = Math.floor(focusPos.z / this.chunkSize);
    this.lastEvictRadius = this.getPropRadius(quality) + 2;
    this.evictAndFill(focusPos, quality);
    this.updateLod(camera, quality, effectiveFogEnd, qualityChanged);
  }

  private evictAndFill(focusPos: THREE.Vector3, quality: GraphicsQuality): void {
    const pcx = Math.floor(focusPos.x / this.chunkSize);
    const pcz = Math.floor(focusPos.z / this.chunkSize);
    const propRadius = this.getPropRadius(quality);
    const evictRadius = propRadius + 2;

    for (const [key, rec] of this.chunkRecords) {
      const dist = Math.max(Math.abs(rec.cx - pcx), Math.abs(rec.cz - pcz));
      if (dist > evictRadius) {
        for (const m of rec.mounted) this.pool.releaseChunkMount(m);
        this.chunkRecords.delete(key);
      }
    }

    if (!this.hasActiveTerrainChunk) return;
    for (let dz = -propRadius; dz <= propRadius; dz++) {
      for (let dx = -propRadius; dx <= propRadius; dx++) {
        const cx = pcx + dx;
        const cz = pcz + dz;
        const key = `${cx},${cz}`;
        if (this.chunkRecords.has(key) || this.inFlightChunks.has(key)) continue;
        if (!this.hasActiveTerrainChunk(cx, cz)) continue;

        const taskEpoch = this.epoch;
        this.inFlightChunks.add(key);
        void buildChunkPropsInWorker(cx, cz).then((res) => {
          if (this.disposed || taskEpoch !== this.epoch) return;
          this.inFlightChunks.delete(key);
          if (!res) return;
          const dist = Math.max(Math.abs(cx - this.lastPcx), Math.abs(cz - this.lastPcz));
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
  }

  private updateLod(
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    effectiveFogEnd: number,
    qualityChanged: boolean,
  ): void {
    if (qualityChanged) {
      const allowShadow = quality !== "low";
      for (const rec of this.chunkRecords.values()) {
        for (const entry of rec.mounted) {
          const isRock = entry.layerId === 0 || entry.layerId === 1;
          const isDetail = entry.layerId >= 4;
          for (const n of entry.near) {
            n.mesh.castShadow = allowShadow && !isDetail;
            n.mesh.receiveShadow = allowShadow && isRock;
          }
        }
      }
    }

    const qs = QUALITY_LOD_SETTINGS[quality];
    const fogCap = Math.max(70, effectiveFogEnd + 22);
    const treeFar = Math.min(qs.treeFar, fogCap);
    const rockFar = Math.min(qs.rockFar, fogCap);
    const treeNear = Math.min(qs.treeNear, treeFar);
    const rockNear = Math.min(qs.rockNear, rockFar);
    const detailDist = qs.detailDist > 0 ? Math.min(qs.detailDist, fogCap * 0.8) : 0;

    for (const [layerId, assets] of this.loadedLayers) {
      const du = assets.ditherUniforms;
      if (!du) continue;
      if (layerId === 0 || layerId === 1) {
        du.uNearFadeStart.value = Math.max(0, rockNear - 14);
        du.uNearFadeEnd.value = rockNear;
        du.uFarFadeStart.value = Math.max(0, rockFar - 18);
        du.uFarFadeEnd.value = rockFar;
      } else if (layerId === 2 || layerId === 3) {
        du.uNearFadeStart.value = Math.max(0, treeNear - 14);
        du.uNearFadeEnd.value = treeNear;
        du.uFarFadeStart.value = Math.max(0, treeFar - 20);
        du.uFarFadeEnd.value = treeFar;
      } else {
        du.uNearFadeStart.value = Math.max(0, detailDist - 14);
        du.uNearFadeEnd.value = detailDist;
        du.uFarFadeStart.value = Math.max(0, detailDist - 18);
        du.uFarFadeEnd.value = detailDist;
      }
    }

    const camX = camera.position.x + floatingOrigin.originX;
    const camZ = camera.position.z + floatingOrigin.originZ;

    for (const rec of this.chunkRecords.values()) {
      const dx = camX < rec.minX ? rec.minX - camX : camX > rec.maxX ? camX - rec.maxX : 0;
      const dz = camZ < rec.minZ ? rec.minZ - camZ : camZ > rec.maxZ ? camZ - rec.maxZ : 0;
      const minDist = Math.hypot(dx, dz);
      const farDx = Math.max(Math.abs(camX - rec.minX), Math.abs(camX - rec.maxX));
      const farDz = Math.max(Math.abs(camZ - rec.minZ), Math.abs(camZ - rec.maxZ));
      const maxDist = Math.hypot(farDx, farDz);

      for (const entry of rec.mounted) {
        const isRock = entry.layerId === 0 || entry.layerId === 1;
        const isDetail = entry.layerId >= 4;
        const nearDist = isDetail ? detailDist : isRock ? rockNear : treeNear;
        const farDist = isDetail ? detailDist : isRock ? rockFar : treeFar;
        const hasFar = entry.far.length > 0 || entry.impostor !== null;

        if (minDist > farDist + 16) {
          setEntryLodVisible(entry, false, false);
        } else if (!hasFar) {
          setEntryLodVisible(entry, true, false);
        } else {
          // Vùng giao thoa [nearDist - 16, nearDist + 16] bật song song để Bayer dither hòa mượt
          const showNear = minDist <= nearDist + 16;
          const showFar = maxDist >= nearDist - 16;
          setEntryLodVisible(entry, showNear, showFar);
        }
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.epoch++;
    this.pool.dispose();
    for (const assets of this.loadedLayers.values()) {
      disposePreparedLayerAssets(assets);
    }
    this.loadedLayers.clear();
    this.chunkRecords.clear();
    this.inFlightChunks.clear();
  }
}
