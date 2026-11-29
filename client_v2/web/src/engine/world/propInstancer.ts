import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import envManifest from "../../../../shared/env_manifest.json";
import type { GraphicsQuality } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";

interface LayerConfig {
  layerId: number;
  url: string;
  alphaMask: boolean;
  alphaCutoff: number;
  stageDelayMs: number;
  skipOnLow?: boolean;
  maxSubMeshes?: number;
}

interface QualityConfig {
  density: number;
  treeDist: number;
  rockDist: number;
  detailDist: number;
}

const QUALITY_SETTINGS: Record<GraphicsQuality, QualityConfig> = {
  low: { density: 0.55, treeDist: 115, rockDist: 105, detailDist: 0 },
  medium: { density: 0.8, treeDist: 165, rockDist: 150, detailDist: 50 },
  high: { density: 1.0, treeDist: 230, rockDist: 210, detailDist: 85 },
};

const EXCLUDED_KEYWORDS = [
  "human",
  "man",
  "person",
  "character",
  "figure",
  "scale",
  "ref",
  "dummy",
  "mannequin",
];

function isExcludedMesh(name: string): boolean {
  const low = name.toLowerCase();
  return EXCLUDED_KEYWORDS.some((k) => low.includes(k));
}

export class PropInstancer {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly loader: GLTFLoader;
  private disposed = false;
  private readonly timers: number[] = [];

  private readonly nearMeshes = new Map<number, THREE.InstancedMesh[]>();
  private readonly loadedLayerIds = new Set<number>();

  // Camera phụ có góc mở rộng hơn (+30° FOV) chỉ dùng để tính Frustum Culling cho 2 bên trái/phải
  private readonly cullCamera = new THREE.PerspectiveCamera(75, 1.8, 0.5, 480);
  private readonly frustum = new THREE.Frustum();
  private readonly projScreen = new THREE.Matrix4();
  private readonly frustumPlanes = new Float32Array(24);
  private readonly lastCamPos = new THREE.Vector3(99999, 0, 99999);
  private readonly lastCamDir = new THREE.Vector3();
  private readonly curCamDir = new THREE.Vector3();
  private lastQuality: GraphicsQuality | null = null;
  private dirty = true;

  private readonly configs: LayerConfig[] = [
    { layerId: 0, url: `/${envManifest.rockMossSet}`, alphaMask: false, alphaCutoff: 0, stageDelayMs: 30, maxSubMeshes: 1 },
    { layerId: 1, url: `/${envManifest.rockPittedMossy}`, alphaMask: false, alphaCutoff: 0, stageDelayMs: 90, maxSubMeshes: 1 },
    { layerId: 2, url: `/${envManifest.spruceTree}`, alphaMask: true, alphaCutoff: 0.45, stageDelayMs: 180 },
    { layerId: 3, url: `/${envManifest.pineSapling}`, alphaMask: true, alphaCutoff: 0.45, stageDelayMs: 300 },
    { layerId: 4, url: `/${envManifest.fern}`, alphaMask: true, alphaCutoff: 0.46, stageDelayMs: 600, skipOnLow: true },
    { layerId: 5, url: `/${envManifest.weed}`, alphaMask: true, alphaCutoff: 0.46, stageDelayMs: 800, skipOnLow: true },
  ];

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.math = math;
    this.loader = loader;
    this.scheduleLayers(initialQuality);
  }

  private scheduleLayers(quality: GraphicsQuality): void {
    for (const cfg of this.configs) {
      if (this.loadedLayerIds.has(cfg.layerId)) continue;
      if (cfg.skipOnLow && quality === "low") continue;
      this.loadedLayerIds.add(cfg.layerId);
      const id = window.setTimeout(() => {
        if (!this.disposed) void this.loadLayer(cfg);
      }, cfg.stageDelayMs);
      this.timers.push(id);
    }
  }

  private async loadLayer(cfg: LayerConfig): Promise<void> {
    const cap = this.math.layer_capacity(cfg.layerId);
    if (cap <= 0) return;

    try {
      const gltf = await this.loader.loadAsync(cfg.url);
      if (this.disposed) return;
      gltf.scene.updateMatrixWorld(true);

      const meshes: THREE.InstancedMesh[] = [];
      let subCount = 0;

      gltf.scene.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
        if (isExcludedMesh(obj.name) || isExcludedMesh(obj.parent?.name || "")) return;
        if (cfg.maxSubMeshes && subCount >= cfg.maxSubMeshes) return;

        const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        // Bỏ qua hình người màu xám không có texture lẫn trong spruce_tree.glb
        if (cfg.layerId === 2 && srcMat instanceof THREE.MeshStandardMaterial && !srcMat.map) {
          return;
        }

        const geom = obj.geometry.clone();
        geom.applyMatrix4(obj.matrixWorld);
        geom.deleteAttribute("tangent");

        const std = srcMat as THREE.MeshStandardMaterial;
        const map = std.map ?? null;
        if (map) map.anisotropy = 1;

        const mat = new THREE.MeshLambertMaterial({
          color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
          map,
          side: cfg.alphaMask ? THREE.DoubleSide : THREE.FrontSide,
        });
        if (cfg.alphaMask && map) {
          mat.alphaTest = cfg.alphaCutoff;
          mat.transparent = false;
        }

        const inst = new THREE.InstancedMesh(geom, mat, cap);
        inst.count = 0;
        inst.castShadow = false;
        inst.receiveShadow = false;
        inst.frustumCulled = false;
        inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.scene.add(inst);
        meshes.push(inst);
        subCount++;
      });

      if (meshes.length > 0) {
        this.nearMeshes.set(cfg.layerId, meshes);
        this.dirty = true;
      }
    } catch (err) {
      console.warn(`[PropInstancer] Không tải được ${cfg.url}:`, err);
    }
  }

  public update(
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    effectiveFogEnd: number,
  ): void {
    if (quality !== "low" && this.loadedLayerIds.size < this.configs.length) {
      this.scheduleLayers(quality);
    }

    camera.getWorldDirection(this.curCamDir);
    const movedSq = camera.position.distanceToSquared(this.lastCamPos);
    const dotDir = this.curCamDir.dot(this.lastCamDir);
    const qualityChanged = quality !== this.lastQuality;

    if (!this.dirty && movedSq < 0.25 && dotDir > 0.999 && !qualityChanged) {
      return;
    }

    this.dirty = false;
    this.lastCamPos.copy(camera.position);
    this.lastCamDir.copy(this.curCamDir);
    this.lastQuality = quality;

    // Mở rộng góc nhìn Frustum (+30° FOV, aspect rộng 1.25x, lùi tâm 12m) để 2 bên trái/phải luôn render đủ
    this.cullCamera.fov = camera.fov + 30;
    this.cullCamera.aspect = camera.aspect * 1.25;
    this.cullCamera.near = 0.5;
    this.cullCamera.far = camera.far;
    this.cullCamera.updateProjectionMatrix();

    this.cullCamera.position
      .copy(camera.position)
      .addScaledVector(this.curCamDir, -12);
    this.cullCamera.quaternion.copy(camera.quaternion);
    this.cullCamera.updateMatrixWorld(true);

    this.projScreen.multiplyMatrices(
      this.cullCamera.projectionMatrix,
      this.cullCamera.matrixWorldInverse,
    );
    this.frustum.setFromProjectionMatrix(this.projScreen);

    for (let i = 0; i < 6; i++) {
      const p = this.frustum.planes[i];
      const b = i * 4;
      this.frustumPlanes[b] = p.normal.x;
      this.frustumPlanes[b + 1] = p.normal.y;
      this.frustumPlanes[b + 2] = p.normal.z;
      this.frustumPlanes[b + 3] = p.constant;
    }

    const qs = QUALITY_SETTINGS[quality];
    const fogCap = Math.max(70, effectiveFogEnd + 22);
    const treeDist = Math.min(qs.treeDist, fogCap);
    const rockDist = Math.min(qs.rockDist, fogCap);
    const detailDist =
      qs.detailDist > 0 ? Math.min(qs.detailDist, fogCap * 0.8) : 0;

    // Đặt near = far để 100% cây & đá trong góc nhìn đều dùng model .glb thật (không còn hình chóp giả)
    this.math.cull_props_frustum(
      camera.position.x,
      camera.position.z,
      this.frustumPlanes,
      treeDist,
      treeDist,
      rockDist,
      rockDist,
      detailDist,
      qs.density,
    );

    for (const [layerId, meshes] of this.nearMeshes) {
      for (const inst of meshes) {
        inst.count = this.math.write_layer_near_matrices(
          layerId,
          inst.instanceMatrix.array as Float32Array,
        );
        inst.instanceMatrix.needsUpdate = true;
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    for (const id of this.timers) window.clearTimeout(id);
    this.timers.length = 0;
    for (const list of this.nearMeshes.values()) {
      for (const m of list) {
        this.scene.remove(m);
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
    }
    this.nearMeshes.clear();
  }
}