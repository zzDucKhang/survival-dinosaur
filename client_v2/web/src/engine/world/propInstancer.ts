import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { WORLD_CONFIG } from "../../config/world";
import type { GraphicsQuality } from "../../types";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import { GpuPropCuller } from "./gpuPropCuller";
import { InfinitePropStreamer } from "./infinitePropStreamer";
import { LegacyStaticPropGrid } from "./legacyPropGrid";
import {
  disposePreparedLayerAssets,
  type PreparedLayerAssets,
  prepareLayerSubMeshes,
} from "./propLayerBuilder";
import { type LayerConfig, PROP_LAYER_CONFIGS } from "./propLayerConfig";

export class PropInstancer {
  private readonly math: IWorldMathEngine;
  private readonly loader: GLTFLoader;
  private readonly renderer: GameRenderer;
  private readonly gpuCuller: GpuPropCuller | null = null;
  private readonly legacyGrid: LegacyStaticPropGrid | null = null;
  private readonly infiniteStreamer: InfinitePropStreamer | null = null;
  private readonly timers: number[] = [];

  private disposed = false;
  private layersStarted = false;
  private canLoadLayers = false;
  private dirty = true;
  private lastQuality: GraphicsQuality;
  private lastFogEnd = -9999;
  private readonly lastCamPos = new THREE.Vector3(99999, 0, 99999);
  private readonly lastFocusPos = new THREE.Vector3(99999, 0, 99999);
  private lastFocusCx = Number.NaN;
  private lastFocusCz = Number.NaN;
  private readonly chunkSize: number;

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
    renderer: GameRenderer,
    initialQuality: GraphicsQuality,
    hasActiveTerrainChunk?: (cx: number, cz: number) => boolean,
  ) {
    this.math = math;
    this.loader = loader;
    this.renderer = renderer;
    this.lastQuality = initialQuality;
    this.chunkSize = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : 64;

    const isWebGpu =
      (renderer as unknown as { backend?: { isWebGPUBackend?: boolean } })
        .backend?.isWebGPUBackend === true;

    if (WORLD_CONFIG.infiniteWorld) {
      this.infiniteStreamer = new InfinitePropStreamer(
        scene,
        hasActiveTerrainChunk,
        isWebGpu ? renderer : null,
        initialQuality,
        math,
      );
      if (isWebGpu) {
        console.log("[Props] Bật GPU StorageBuffer Slot-Ring Compute Culling cho InfiniteWorld (WebGPU).");
      }
      this.canLoadLayers = true;
      return;
    }

    if (isWebGpu && math.hasGpuExports) {
      this.gpuCuller = new GpuPropCuller(scene, math, renderer, initialQuality);
      console.log("[Props] Bật GPU-Driven Compute Culling + Terrain Horizon Occlusion (WebGPU).");
      this.canLoadLayers = true;
      return;
    }

    this.legacyGrid = new LegacyStaticPropGrid(scene, math);
    if (this.legacyGrid.hasCells) {
      this.canLoadLayers = true;
    }
  }

  public getPropRadius(quality: GraphicsQuality): number {
    return this.infiniteStreamer?.getPropRadius(quality) ?? 0;
  }

  public hasChunkProps(cx: number, cz: number): boolean {
    return this.infiniteStreamer?.hasChunkProps(cx, cz) ?? false;
  }

  public markDirty(): void {
    this.dirty = true;
  }

  public startLoadingLayers(): void {
    if (this.disposed || this.layersStarted || !this.canLoadLayers) return;
    this.layersStarted = true;
    void this.loadLayersSequentially();
  }

  private async loadLayersSequentially(): Promise<void> {
    for (const cfg of PROP_LAYER_CONFIGS) {
      if (this.disposed) return;
      await this.loadLayer(cfg);
      if (this.disposed) return;
      await new Promise<void>((resolve) => {
        const id = window.setTimeout(resolve, 150);
        this.timers.push(id);
      });
    }
  }

  private async loadLayer(cfg: LayerConfig): Promise<void> {
    if (!WORLD_CONFIG.infiniteWorld && this.math.layer_capacity(cfg.layerId) <= 0) {
      return;
    }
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

      if (this.infiniteStreamer) {
        this.infiniteStreamer.registerLayer(
          cfg.layerId,
          assets,
          this.lastQuality !== "low",
        );
        return;
      }

      if (this.gpuCuller) {
        if (!this.gpuCuller.mountLayer(cfg.layerId, assets)) {
          disposePreparedLayerAssets(assets);
        }
        return;
      }

      if (this.legacyGrid?.mountLayer(cfg, assets, this.lastQuality)) {
        this.dirty = true;
      }
    } catch (err) {
      disposePreparedLayerAssets(assets);
      console.warn(`[PropInstancer] Không tải được ${cfg.url}:`, err);
    }
  }

  public ingestChunkProps(
    cx: number,
    cz: number,
    layers: Float32Array[],
    isChunkLocal: boolean,
  ): void {
    this.infiniteStreamer?.ingestChunkProps(
      cx,
      cz,
      layers,
      this.lastQuality !== "low",
      isChunkLocal,
    );
  }

  public updateOriginOffset(): void {
    this.infiniteStreamer?.updateOriginOffset();
  }

  public resetForSeed(): void {
    this.infiniteStreamer?.resetForSeed();
    this.dirty = true;
  }

  public syncImpostorLighting(lightTint: THREE.Color): void {
    this.gpuCuller?.syncImpostorLighting(lightTint);
    this.legacyGrid?.syncImpostorLighting(lightTint);
    this.infiniteStreamer?.syncImpostorLighting(lightTint);
  }

  public update(
    camera: THREE.PerspectiveCamera,
    focusPos: THREE.Vector3,
    quality: GraphicsQuality,
    effectiveFogEnd: number,
  ): void {
    if (this.gpuCuller) {
      this.gpuCuller.update(camera, quality, effectiveFogEnd);
      return;
    }

    const qualityChanged = quality !== this.lastQuality;
    this.lastQuality = quality;
    if (this.infiniteStreamer) {
      this.infiniteStreamer.update(
        camera,
        focusPos,
        quality,
        effectiveFogEnd,
        qualityChanged,
      );
      return;
    }

    const pcx = Math.floor(focusPos.x / this.chunkSize);
    const pcz = Math.floor(focusPos.z / this.chunkSize);
    const chunkChanged = pcx !== this.lastFocusCx || pcz !== this.lastFocusCz;
    const fogChanged = Math.abs(effectiveFogEnd - this.lastFogEnd) > 10;
    const camMovedSq = camera.position.distanceToSquared(this.lastCamPos);
    const focusMovedSq = focusPos.distanceToSquared(this.lastFocusPos);
    if (
      !this.dirty &&
      !chunkChanged &&
      !qualityChanged &&
      !fogChanged &&
      camMovedSq <= 16 &&
      focusMovedSq <= 16
    ) {
      return;
    }

    this.dirty = false;
    this.lastFogEnd = effectiveFogEnd;
    this.lastCamPos.copy(camera.position);
    this.lastFocusPos.copy(focusPos);
    this.lastFocusCx = pcx;
    this.lastFocusCz = pcz;

    if (this.legacyGrid?.hasCells) {
      this.legacyGrid.updateLod(camera, quality, effectiveFogEnd, qualityChanged);
    }
  }

  public dispose(): void {
    this.disposed = true;
    for (const id of this.timers) window.clearTimeout(id);
    this.timers.length = 0;
    this.gpuCuller?.dispose();
    this.legacyGrid?.dispose();
    this.infiniteStreamer?.dispose();
  }
}
