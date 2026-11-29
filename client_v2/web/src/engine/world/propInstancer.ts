import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import envManifest from "../../../../shared/env_manifest.json";
import type { GraphicsQuality } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  disposeUnusedStandardMaps,
  simplifyGeometryWithWasm,
} from "./meshSimplify";

interface LayerConfig {
  layerId: number;
  url: string;
  alphaMask: boolean;
  alphaCutoff: number;
  stageDelayMs: number;
  nearTargetTris: number;
  farTargetTris: number;
  skipOnLow?: boolean;
  maxSubMeshes?: number;
}

interface QualityConfig {
  density: number;
  treeNear: number;
  treeFar: number;
  rockNear: number;
  rockFar: number;
  detailDist: number;
}

const QUALITY_SETTINGS: Record<GraphicsQuality, QualityConfig> = {
  low: {
    density: 1.0,
    treeNear: 105,
    treeFar: 250,
    rockNear: 90,
    rockFar: 225,
    detailDist: 105,
  },
  medium: {
    density: 1.0,
    treeNear: 155,
    treeFar: 330,
    rockNear: 125,
    rockFar: 280,
    detailDist: 150,
  },
  high: {
    density: 1.0,
    treeNear: 220,
    treeFar: 420,
    rockNear: 175,
    rockFar: 360,
    detailDist: 210,
  },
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

function writeAndCopyMatrices(
  meshes: THREE.InstancedMesh[],
  writer: (dst: Float32Array) => number,
): void {
  if (meshes.length === 0) return;
  const firstArr = meshes[0].instanceMatrix.array as Float32Array;
  const count = writer(firstArr);
  meshes[0].count = count;
  meshes[0].instanceMatrix.needsUpdate = true;

  if (count > 0 && meshes.length > 1) {
    const slice = firstArr.subarray(0, count * 16);
    for (let i = 1; i < meshes.length; i++) {
      const m = meshes[i];
      (m.instanceMatrix.array as Float32Array).set(slice);
      m.count = count;
      m.instanceMatrix.needsUpdate = true;
    }
  } else {
    for (let i = 1; i < meshes.length; i++) {
      meshes[i].count = count;
    }
  }
}

export class PropInstancer {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly loader: GLTFLoader;
  private disposed = false;
  private readonly timers: number[] = [];

  private readonly nearMeshes = new Map<number, THREE.InstancedMesh[]>();
  private readonly farMeshes = new Map<number, THREE.InstancedMesh[]>();
  private readonly loadedLayerIds = new Set<number>();

  // Camera phụ có góc mở rộng hơn (+30° FOV) chỉ dùng để tính Frustum Culling cho 2 bên trái/phải
  private readonly cullCamera = new THREE.PerspectiveCamera(75, 1.8, 0.5, 480);
  private readonly frustum = new THREE.Frustum();
  private readonly projScreen = new THREE.Matrix4();
  private readonly frustumPlanes = new Float32Array(24);
  private readonly lastCamPos = new THREE.Vector3(99999, 0, 99999);
  private readonly lastCamDir = new THREE.Vector3();
  private readonly curCamDir = new THREE.Vector3();
  private lastCullMs = 0;
  private lastQuality: GraphicsQuality | null = null;
  private dirty = true;

  private readonly configs: LayerConfig[] = [
    {
      layerId: 0,
      url: `/${envManifest.rockMossSet}`,
      alphaMask: false,
      alphaCutoff: 0,
      stageDelayMs: 30,
      nearTargetTris: 7000,
      farTargetTris: 1600,
      maxSubMeshes: 1,
    },
    {
      layerId: 1,
      url: `/${envManifest.rockPittedMossy}`,
      alphaMask: false,
      alphaCutoff: 0,
      stageDelayMs: 90,
      nearTargetTris: 6500,
      farTargetTris: 1500,
      maxSubMeshes: 1,
    },
    {
      layerId: 2,
      url: `/${envManifest.spruceTree}`,
      alphaMask: true,
      alphaCutoff: 0.15,
      stageDelayMs: 180,
      nearTargetTris: 15000,
      farTargetTris: 4800,
    },
    {
      layerId: 3,
      url: `/${envManifest.pineSapling}`,
      alphaMask: true,
      alphaCutoff: 0.15,
      stageDelayMs: 300,
      nearTargetTris: 22000,
      farTargetTris: 5800,
    },
    {
      layerId: 4,
      url: `/${envManifest.fern}`,
      alphaMask: true,
      alphaCutoff: 0.15,
      stageDelayMs: 450,
      nearTargetTris: 7000,
      farTargetTris: 0,
    },
    {
      layerId: 5,
      url: `/${envManifest.weed}`,
      alphaMask: true,
      alphaCutoff: 0.15,
      stageDelayMs: 600,
      nearTargetTris: 8500,
      farTargetTris: 0,
    },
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
    this.lastQuality = initialQuality;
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

      const nears: THREE.InstancedMesh[] = [];
      const fars: THREE.InstancedMesh[] = [];
      let subCount = 0;
      const isDetailLayer = cfg.layerId >= 4;
      const castShadow = !isDetailLayer;
      const receiveShadow = this.lastQuality !== "low";

      // Tính tâm gốc (X, Z) và đáy (Y) để đưa mọi cây/thực vật về đúng gốc (0, 0, 0), tránh mọc lệch tâm lơ lửng trên trời
      const keptMeshes: THREE.Mesh[] = [];
      const anchorBox = new THREE.Box3();
      const trunkBox = new THREE.Box3();
      let hasTrunkBox = false;

      gltf.scene.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
        if (isExcludedMesh(obj.name) || isExcludedMesh(obj.parent?.name || "")) return;
        const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        if (srcMat instanceof THREE.MeshStandardMaterial && !srcMat.map) {
          disposeUnusedStandardMaps(obj.material);
          obj.geometry.dispose();
          return;
        }
        keptMeshes.push(obj);
        const box = new THREE.Box3().setFromObject(obj);
        anchorBox.union(box);
        if (cfg.layerId === 2 && obj.name.toLowerCase().includes("tree")) {
          trunkBox.copy(box);
          hasTrunkBox = true;
        }
      });

      let offsetX = 0;
      let offsetY = 0;
      let offsetZ = 0;
      const isRockLayer = cfg.layerId === 0 || cfg.layerId === 1;
      if (!anchorBox.isEmpty()) {
        const refBox = hasTrunkBox ? trunkBox : anchorBox;
        offsetX = -(refBox.min.x + refBox.max.x) * 0.5;
        offsetZ = -(refBox.min.z + refBox.max.z) * 0.5;
        offsetY = -refBox.min.y;
      }

      for (const obj of keptMeshes) {
        if (cfg.maxSubMeshes && subCount >= cfg.maxSubMeshes) break;

        const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        const baseGeom = obj.geometry.clone();
        baseGeom.applyMatrix4(obj.matrixWorld);
        if (offsetX !== 0 || offsetY !== 0 || offsetZ !== 0) {
          baseGeom.translate(offsetX, offsetY, offsetZ);
        }
        baseGeom.deleteAttribute("tangent");

        const std = srcMat as THREE.MeshStandardMaterial;
        const map = std.map ?? null;
        if (map) map.anisotropy = 1;
        const useLeafMask =
          cfg.alphaMask && (std.alphaTest > 0 || std.transparent);

        const mat = new THREE.MeshLambertMaterial({
          color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
          map,
          side: useLeafMask || isRockLayer ? THREE.DoubleSide : THREE.FrontSide,
        });
        if (useLeafMask && map) {
          mat.alphaTest = cfg.alphaCutoff;
          mat.transparent = false;
        }

        const nearGeom = simplifyGeometryWithWasm(
          this.math,
          baseGeom,
          cfg.nearTargetTris,
          useLeafMask,
        );
        const nearInst = new THREE.InstancedMesh(nearGeom, mat, cap);
        nearInst.count = 0;
        nearInst.castShadow = castShadow;
        nearInst.receiveShadow = receiveShadow && isRockLayer;
        nearInst.frustumCulled = false;
        nearInst.matrixAutoUpdate = false;
        nearInst.updateMatrix();
        nearInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.scene.add(nearInst);
        nears.push(nearInst);

        if (this.math.hasMeshOpt && cfg.farTargetTris > 0) {
          const farGeom = simplifyGeometryWithWasm(
            this.math,
            baseGeom,
            cfg.farTargetTris,
            useLeafMask,
          );
          if (farGeom !== nearGeom) {
            const farInst = new THREE.InstancedMesh(farGeom, mat, cap);
            farInst.count = 0;
            farInst.castShadow = false;
            farInst.receiveShadow = false;
            farInst.frustumCulled = false;
            farInst.matrixAutoUpdate = false;
            farInst.updateMatrix();
            farInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            this.scene.add(farInst);
            fars.push(farInst);
          }
        }

        if (nearGeom !== baseGeom) {
          baseGeom.dispose();
        }
        disposeUnusedStandardMaps(obj.material);
        obj.geometry.dispose();
        subCount++;
      }

      if (nears.length > 0) {
        this.nearMeshes.set(cfg.layerId, nears);
        if (fars.length > 0) {
          this.farMeshes.set(cfg.layerId, fars);
        }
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

    const qualityChanged = quality !== this.lastQuality;
    if (qualityChanged) {
      const receiveShadow = quality !== "low";
      for (const [layerId, meshes] of this.nearMeshes) {
        const isRock = layerId === 0 || layerId === 1;
        const isDetail = layerId >= 4;
        for (const inst of meshes) {
          inst.castShadow = !isDetail;
          inst.receiveShadow = receiveShadow && isRock;
        }
      }
    }

    camera.getWorldDirection(this.curCamDir);
    const movedSq = camera.position.distanceToSquared(this.lastCamPos);
    const dotDir = this.curCamDir.dot(this.lastCamDir);
    const now = performance.now();

    const snapped = movedSq > 16 || dotDir < 0.92;
    const movedEnough = movedSq >= 1.2 || dotDir < 0.995;
    if (!this.dirty && !qualityChanged && !snapped) {
      if (!movedEnough || now - this.lastCullMs < 55) {
        return;
      }
    }

    this.dirty = false;
    this.lastCullMs = now;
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
    const treeFar = Math.min(qs.treeFar, fogCap);
    const rockFar = Math.min(qs.rockFar, fogCap);
    const treeNear = this.math.hasMeshOpt ? Math.min(qs.treeNear, treeFar) : treeFar;
    const rockNear = this.math.hasMeshOpt ? Math.min(qs.rockNear, rockFar) : rockFar;
    const detailDist =
      qs.detailDist > 0 ? Math.min(qs.detailDist, fogCap * 0.8) : 0;

    this.math.cull_props_frustum(
      camera.position.x,
      camera.position.z,
      this.frustumPlanes,
      treeNear,
      treeFar,
      rockNear,
      rockFar,
      detailDist,
      qs.density,
    );

    for (const [layerId, meshes] of this.nearMeshes) {
      const fars = this.farMeshes.get(layerId);
      const useSeparateFar = Boolean(fars && fars.length > 0 && this.math.hasMeshOpt);
      if (useSeparateFar && fars) {
        writeAndCopyMatrices(meshes, (dst) =>
          this.math.write_layer_near_matrices(layerId, dst),
        );
        writeAndCopyMatrices(fars, (dst) =>
          this.math.write_layer_far_matrices(layerId, dst),
        );
      } else {
        writeAndCopyMatrices(meshes, (dst) =>
          this.math.write_layer_near_matrices(layerId, dst),
        );
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    for (const id of this.timers) window.clearTimeout(id);
    this.timers.length = 0;

    const disposedMats = new Set<THREE.Material>();
    for (const map of [this.nearMeshes, this.farMeshes]) {
      for (const list of map.values()) {
        for (const m of list) {
          this.scene.remove(m);
          m.geometry.dispose();
          const mat = m.material as THREE.Material;
          if (!disposedMats.has(mat)) {
            disposedMats.add(mat);
            mat.dispose();
          }
        }
      }
      map.clear();
    }
  }
}
