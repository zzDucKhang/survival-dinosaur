import * as THREE from "three";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  disposeUnusedStandardMaps,
  getGeometryTriangleCount,
  simplifyGeometryCached,
} from "./meshSimplify";
import type { LayerConfig } from "./propLayerConfig";
import { bindShadowMaterial } from "./shadowCascades";
import { type BakedTreeImpostor, bakeTreeImpostor } from "./treeImpostorBaker";

export interface PreparedSubMesh {
  nearGeom: THREE.BufferGeometry;
  farGeom: THREE.BufferGeometry | null;
  material: THREE.MeshLambertMaterial;
}

export interface PreparedLayerAssets {
  subMeshes: PreparedSubMesh[];
  impostor: BakedTreeImpostor | null;
}

const EXCLUDED_KEYWORDS = [
  "human", "man", "person", "character", "figure", "scale", "ref", "dummy", "mannequin",
];

function isExcludedMesh(name: string): boolean {
  const low = name.toLowerCase();
  return EXCLUDED_KEYWORDS.some((k) => low.includes(k));
}

export function disposePreparedLayerAssets(assets: PreparedLayerAssets): void {
  const mats = new Set<THREE.Material>();
  for (const item of assets.subMeshes) {
    item.nearGeom.dispose();
    item.farGeom?.dispose();
    if (!mats.has(item.material)) {
      mats.add(item.material);
      item.material.map?.dispose();
      item.material.dispose();
    }
  }
  if (assets.impostor) {
    assets.impostor.material.dispose();
    assets.impostor.renderTarget.dispose();
    assets.impostor.baseQuad.dispose();
  }
}

export function createStaticChunkMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  count: number,
  matrices: Float32Array,
  box: THREE.Box3,
  sphere: THREE.Sphere,
  castShadow: boolean,
  receiveShadow: boolean,
): THREE.InstancedMesh {
  const inst = new THREE.InstancedMesh(geometry, material, count);
  (inst.instanceMatrix.array as Float32Array).set(matrices.subarray(0, count * 16));
  inst.count = count;
  inst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  inst.instanceMatrix.needsUpdate = true;
  inst.matrixAutoUpdate = false;
  inst.updateMatrix();
  inst.boundingBox = box.clone();
  inst.boundingSphere = sphere.clone();
  inst.frustumCulled = true;
  inst.castShadow = castShadow;
  inst.receiveShadow = receiveShadow;
  inst.visible = false;
  return inst;
}

export async function prepareLayerSubMeshes(
  gltfScene: THREE.Group,
  cfg: LayerConfig,
  math: IWorldMathEngine,
  renderer: GameRenderer,
  isDisposed: () => boolean,
): Promise<PreparedLayerAssets> {
  gltfScene.updateMatrixWorld(true);
  const keptMeshes: THREE.Mesh[] = [];
  gltfScene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
    if (isExcludedMesh(obj.name) || isExcludedMesh(obj.parent?.name || "")) return;
    const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (
      (srcMat instanceof THREE.MeshStandardMaterial && !srcMat.map) ||
      (cfg.maxSubMeshes && keptMeshes.length >= cfg.maxSubMeshes)
    ) {
      disposeUnusedStandardMaps(obj.material);
      obj.geometry.dispose();
      return;
    }
    keptMeshes.push(obj);
  });

  const anchorBox = new THREE.Box3();
  const trunkBox = new THREE.Box3();
  let hasTrunkBox = false;
  for (const obj of keptMeshes) {
    const box = new THREE.Box3().setFromObject(obj);
    anchorBox.union(box);
    if (cfg.layerId === 2 && obj.name.toLowerCase().includes("tree")) {
      trunkBox.union(box);
      hasTrunkBox = true;
    }
  }

  let offsetX = 0;
  let offsetY = 0;
  let offsetZ = 0;
  if (!anchorBox.isEmpty()) {
    const refBox = hasTrunkBox ? trunkBox : anchorBox;
    offsetX = -(refBox.min.x + refBox.max.x) * 0.5;
    offsetZ = -(refBox.min.z + refBox.max.z) * 0.5;
    offsetY = -refBox.min.y;
  }

  const isRockLayer = cfg.layerId === 0 || cfg.layerId === 1;
  const isTreeLayer = cfg.layerId === 2 || cfg.layerId === 3;
  const subMeshes: PreparedSubMesh[] = [];

  for (let meshIdx = 0; meshIdx < keptMeshes.length; meshIdx++) {
    const obj = keptMeshes[meshIdx];
    const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    const std = srcMat as THREE.MeshStandardMaterial;
    const baseGeom = obj.geometry.clone();
    baseGeom.applyMatrix4(obj.matrixWorld);
    if (offsetX !== 0 || offsetY !== 0 || offsetZ !== 0) {
      baseGeom.translate(offsetX, offsetY, offsetZ);
    }
    baseGeom.deleteAttribute("tangent");
    baseGeom.computeBoundingBox();

    if (isRockLayer && baseGeom.boundingBox) {
      const b = baseGeom.boundingBox;
      const halfX = Math.max(0.01, (b.max.x - b.min.x) * 0.5);
      const halfZ = Math.max(0.01, (b.max.z - b.min.z) * 0.5);
      const heightY = Math.max(0.01, b.max.y - b.min.y);
      baseGeom.scale(1 / halfX, 1 / heightY, 1 / halfZ);
      baseGeom.computeBoundingBox();
    }

    const map = std.map ?? null;
    if (map) map.anisotropy = 1;
    const useLeafMask = cfg.alphaMask && (std.alphaTest > 0 || std.transparent);
    const material = new THREE.MeshLambertMaterial({
      color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
      map,
      side: useLeafMask || isRockLayer ? THREE.DoubleSide : THREE.FrontSide,
    });
    if (useLeafMask && map) {
      material.alphaTest = cfg.alphaCutoff;
      material.transparent = false;
    }
    bindShadowMaterial(material);

    const nearGeom = await simplifyGeometryCached(
      math,
      baseGeom,
      `${cfg.url}:${meshIdx}:${cfg.nearTargetTris}:v3`,
      cfg.nearTargetTris,
      useLeafMask,
    );

    let farGeom: THREE.BufferGeometry | null = null;
    if (!isDisposed() && !isTreeLayer && cfg.farTargetTris > 0) {
      const candidate = await simplifyGeometryCached(
        math,
        baseGeom,
        `${cfg.url}:${meshIdx}:${cfg.farTargetTris}:v3`,
        cfg.farTargetTris,
        useLeafMask,
      );
      if (
        candidate !== nearGeom &&
        getGeometryTriangleCount(candidate) < getGeometryTriangleCount(nearGeom)
      ) {
        farGeom = candidate;
      } else if (candidate !== nearGeom && candidate !== baseGeom) {
        candidate.dispose();
      }
    }

    if (nearGeom !== baseGeom && farGeom !== baseGeom) baseGeom.dispose();
    disposeUnusedStandardMaps(obj.material);
    obj.geometry.dispose();

    if (isDisposed()) {
      nearGeom.dispose();
      farGeom?.dispose();
      material.map?.dispose();
      material.dispose();
      disposePreparedLayerAssets({ subMeshes, impostor: null });
      return { subMeshes: [], impostor: null };
    }

    subMeshes.push({ nearGeom, farGeom, material });
  }

  let impostor: BakedTreeImpostor | null = null;
  if (isTreeLayer && subMeshes.length > 0 && !isDisposed()) {
    impostor = bakeTreeImpostor(
      renderer,
      subMeshes.map((s) => ({ geometry: s.nearGeom, material: s.material })),
    );
  }

  return { subMeshes, impostor };
}