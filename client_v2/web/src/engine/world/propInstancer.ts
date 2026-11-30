import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { WORLD_CONFIG } from "../../config/world";
import type { GraphicsQuality } from "../../types";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  createStaticChunkMesh,
  disposePreparedLayerAssets,
  type PreparedLayerAssets,
  prepareLayerSubMeshes,
} from "./propLayerBuilder";
import {
  type LayerConfig,
  PROP_LAYER_CONFIGS,
  QUALITY_LOD_SETTINGS,
} from "./propLayerConfig";
import {
  type BakedTreeImpostor,
  createImpostorChunkMesh,
} from "./treeImpostorBaker";

interface ChunkLayerEntry {
  layerId: number;
  near: THREE.InstancedMesh[];
  far: THREE.Mesh[];
}

interface StaticChunkCell {
  cx: number;
  cz: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  layers: ChunkLayerEntry[];
}

const BOUNDS_PADDING_M = 8;

function setVisibility(list: THREE.Mesh[], visible: boolean): void {
  for (const m of list) {
    if (m.visible !== visible) m.visible = visible;
  }
}

export class PropInstancer {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly loader: GLTFLoader;
  private readonly renderer: GameRenderer;
  private readonly chunkCells: StaticChunkCell[] = [];
  private readonly impostors: BakedTreeImpostor[] = [];
  private readonly gridSize: number;
  private readonly timers: number[] = [];
  private readonly boundsBuf = new Float32Array(6);
  private disposed = false;
  private dirty = true;
  private lastQuality: GraphicsQuality;
  private lastFogEnd = -9999;
  private readonly lastCamPos = new THREE.Vector3(99999, 0, 99999);

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
    renderer: GameRenderer,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.math = math;
    this.loader = loader;
    this.renderer = renderer;
    this.lastQuality = initialQuality;
    this.gridSize = Math.max(0, math.prop_chunk_grid());
    if (this.gridSize > 0) {
      const limit = Math.max(1, WORLD_CONFIG.islandLimit);
      const span = (limit * 2) / this.gridSize;
      for (let cz = 0; cz < this.gridSize; cz++) {
        const minZ = cz * span - limit;
        for (let cx = 0; cx < this.gridSize; cx++) {
          const minX = cx * span - limit;
          this.chunkCells.push({
            cx,
            cz,
            minX,
            maxX: minX + span,
            minZ,
            maxZ: minZ + span,
            layers: [],
          });
        }
      }
      this.scheduleLayers();
    }
  }

  private scheduleLayers(): void {
    for (const cfg of PROP_LAYER_CONFIGS) {
      const id = window.setTimeout(() => {
        if (!this.disposed) void this.loadLayer(cfg);
      }, cfg.stageDelayMs);
      this.timers.push(id);
    }
  }

  private async loadLayer(cfg: LayerConfig): Promise<void> {
    if (this.math.layer_capacity(cfg.layerId) <= 0) return;
    let assets: PreparedLayerAssets = { subMeshes: [], impostor: null };
    try {
      const gltf = await this.loader.loadAsync(cfg.url);
      if (this.disposed) return;
      assets = await prepareLayerSubMeshes(
        gltf.scene,
        cfg,
        this.math,
        this.renderer,
        () => this.disposed,
      );
      if (this.disposed || assets.subMeshes.length === 0) {
        disposePreparedLayerAssets(assets);
        return;
      }

      const allowShadow = this.lastQuality !== "low";
      const isRock = cfg.layerId === 0 || cfg.layerId === 1;
      const isDetail = cfg.layerId >= 4;
      const castShadow = allowShadow && !isDetail;
      const receiveShadow = allowShadow && isRock;
      let mountedChunks = 0;

      for (const cell of this.chunkCells) {
        const count = this.math.chunk_layer_count(cell.cx, cell.cz, cfg.layerId);
        if (count <= 0) continue;
        const matrixBuf = new Float32Array(count * 16);
        const written = this.math.write_chunk_layer_matrices(
          cell.cx,
          cell.cz,
          cfg.layerId,
          matrixBuf,
        );
        if (written <= 0) continue;

        const chunkBox = new THREE.Box3();
        if (this.math.get_chunk_layer_bounds(cell.cx, cell.cz, cfg.layerId, this.boundsBuf)) {
          chunkBox.min.set(this.boundsBuf[0], this.boundsBuf[1], this.boundsBuf[2]);
          chunkBox.max.set(this.boundsBuf[3], this.boundsBuf[4], this.boundsBuf[5]);
        } else {
          chunkBox.min.set(cell.minX, -30, cell.minZ);
          chunkBox.max.set(cell.maxX, 60, cell.maxZ);
        }
        const chunkSphere = new THREE.Sphere();
        chunkBox.getBoundingSphere(chunkSphere);
        chunkSphere.radius += BOUNDS_PADDING_M;
        chunkBox.expandByScalar(BOUNDS_PADDING_M);

        const nears: THREE.InstancedMesh[] = [];
        const fars: THREE.Mesh[] = [];
        for (const sub of assets.subMeshes) {
          const nearInst = createStaticChunkMesh(
            sub.nearGeom,
            sub.material,
            written,
            matrixBuf,
            chunkBox,
            chunkSphere,
            castShadow,
            receiveShadow,
          );
          this.scene.add(nearInst);
          nears.push(nearInst);

          if (!assets.impostor && sub.farGeom) {
            const farInst = createStaticChunkMesh(
              sub.farGeom,
              sub.material,
              written,
              matrixBuf,
              chunkBox,
              chunkSphere,
              false,
              false,
            );
            this.scene.add(farInst);
            fars.push(farInst);
          }
        }

        if (assets.impostor) {
          const impMesh = createImpostorChunkMesh(
            assets.impostor,
            written,
            matrixBuf,
            chunkBox,
            chunkSphere,
          );
          this.scene.add(impMesh);
          fars.push(impMesh);
        }

        cell.layers.push({ layerId: cfg.layerId, near: nears, far: fars });
        mountedChunks++;
      }

      if (mountedChunks === 0) {
        disposePreparedLayerAssets(assets);
      } else {
        if (assets.impostor) this.impostors.push(assets.impostor);
        this.dirty = true;
      }
    } catch (err) {
      disposePreparedLayerAssets(assets);
      console.warn(`[PropInstancer] Không tải được ${cfg.url}:`, err);
    }
  }

  public syncImpostorLighting(lightTint: THREE.Color): void {
    for (const imp of this.impostors) {
      imp.lightTintUniform.value.copy(lightTint);
    }
  }

  public update(
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    effectiveFogEnd: number,
  ): void {
    if (this.chunkCells.length === 0) return;
    const qualityChanged = quality !== this.lastQuality;
    const fogChanged = Math.abs(effectiveFogEnd - this.lastFogEnd) > 10;
    const movedSq = camera.position.distanceToSquared(this.lastCamPos);
    if (!this.dirty && !qualityChanged && !fogChanged && movedSq <= 16) return;

    this.dirty = false;
    this.lastQuality = quality;
    this.lastFogEnd = effectiveFogEnd;
    this.lastCamPos.copy(camera.position);

    if (qualityChanged) {
      const allowShadow = quality !== "low";
      for (const cell of this.chunkCells) {
        for (const entry of cell.layers) {
          const isRock = entry.layerId === 0 || entry.layerId === 1;
          const isDetail = entry.layerId >= 4;
          for (const inst of entry.near) {
            inst.castShadow = allowShadow && !isDetail;
            inst.receiveShadow = allowShadow && isRock;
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
    const camX = camera.position.x;
    const camZ = camera.position.z;

    for (const cell of this.chunkCells) {
      const dx = camX < cell.minX ? cell.minX - camX : camX > cell.maxX ? camX - cell.maxX : 0;
      const dz = camZ < cell.minZ ? cell.minZ - camZ : camZ > cell.maxZ ? camZ - cell.maxZ : 0;
      const distToChunkEdge = Math.hypot(dx, dz);

      for (const entry of cell.layers) {
        const isRock = entry.layerId === 0 || entry.layerId === 1;
        const isDetail = entry.layerId >= 4;
        const nearDist = isDetail ? detailDist : isRock ? rockNear : treeNear;
        const farDist = isDetail ? detailDist : isRock ? rockFar : treeFar;
        if (distToChunkEdge > farDist) {
          setVisibility(entry.near, false);
          setVisibility(entry.far, false);
        } else if (distToChunkEdge <= nearDist || entry.far.length === 0) {
          setVisibility(entry.near, true);
          setVisibility(entry.far, false);
        } else {
          setVisibility(entry.near, false);
          setVisibility(entry.far, true);
        }
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    for (const id of this.timers) window.clearTimeout(id);
    this.timers.length = 0;

    const disposedGeoms = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedMaps = new Set<THREE.Texture>();
    for (const cell of this.chunkCells) {
      for (const entry of cell.layers) {
        for (const m of [...entry.near, ...entry.far]) {
          this.scene.remove(m);
          if (!disposedGeoms.has(m.geometry)) {
            disposedGeoms.add(m.geometry);
            m.geometry.dispose();
          }
          const mat = m.material as THREE.Material;
          if (!disposedMats.has(mat)) {
            disposedMats.add(mat);
            if (mat instanceof THREE.MeshLambertMaterial && mat.map && !disposedMaps.has(mat.map)) {
              disposedMaps.add(mat.map);
              mat.map.dispose();
            }
            mat.dispose();
          }
        }
      }
      cell.layers.length = 0;
    }
    for (const imp of this.impostors) {
      imp.renderTarget.dispose();
    }
    this.impostors.length = 0;
    this.chunkCells.length = 0;
  }
}