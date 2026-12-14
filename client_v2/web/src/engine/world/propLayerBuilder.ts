import * as THREE from "three";
import {
  clamp,
  float,
  fwidth,
  max,
  mix,
  modelWorldMatrix,
  normalLocal,
  positionLocal,
  sin,
  smoothstep,
  texture,
  transformNormalToView,
  uniform,
  varying,
  vec3,
} from "three/tsl";
import { MeshLambertNodeMaterial } from "three/webgpu";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  cloneAsFloat32Geometry,
  disposeUnusedStandardMaps,
  getGeometryTriangleCount,
  simplifyGeometryCached,
} from "./meshSimplify";
import type { LayerConfig } from "./propLayerConfig";
import { bindShadowMaterial } from "./shadowCascades";
import {
  type BakedTreeImpostor,
  bakeTreeImpostor,
  type PropMaterialSource,
} from "./treeImpostorBaker";

export type PropRenderMaterial =
  | THREE.MeshLambertMaterial
  | MeshLambertNodeMaterial;

export interface PreparedSubMesh {
  nearGeom: THREE.BufferGeometry;
  farGeom: THREE.BufferGeometry | null;
  material: PropRenderMaterial;
  farMaterial: PropRenderMaterial | null;
  isFoliage: boolean;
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

const uFoliageNightLift = uniform(new THREE.Color(0, 0, 0));
const uFoliageTime = uniform(0);

/** Đồng bộ độ nâng sáng ban đêm & thời gian gió đung đưa tán lá. */
export function syncFoliageNightLift(
  dayFactor: number,
  nvStrength: number,
  timeSec?: number,
): void {
  if (timeSec !== undefined) {
    uFoliageTime.value = timeSec;
  }
  if (dayFactor >= 0.7 && nvStrength <= 0.01) {
    uFoliageNightLift.value.setRGB(0, 0, 0);
    return;
  }
  const nightT = Math.max(0, Math.min(1, (0.7 - dayFactor) / 0.55));
  const r = 0.14 * nightT + 0.08 * nvStrength;
  const g = 0.21 * nightT + 0.24 * nvStrength;
  const b = 0.28 * nightT + 0.16 * nvStrength;
  uFoliageNightLift.value.setRGB(r, g, b);
}

function createPropMaterial(
  color: THREE.Color,
  map: THREE.Texture | null,
  side: THREE.Side,
  alphaCutoff: number,
  useLeafMask: boolean,
  softFoliageShading: boolean,
  enableSway: boolean,
): PropRenderMaterial {
  if (!softFoliageShading) {
    const lambert = new THREE.MeshLambertMaterial({
      color: color.clone(),
      map,
      side,
    });
    if (useLeafMask && map) {
      lambert.alphaTest = alphaCutoff;
      lambert.transparent = false;
    }
    bindShadowMaterial(lambert);
    return lambert;
  }

  // Nâng pháp tuyến lá/bụi hướng lên trời + ánh tán xạ dịu mắt (chỉ đung đưa cỏ/bụi nhỏ, tắt lắc cây lớn)
  const mat = new MeshLambertNodeMaterial({
    color: color.clone(),
    map,
    side,
    alphaTest: useLeafMask && map ? alphaCutoff : 0,
    transparent: false,
    fog: true,
    toneMapped: true,
  });
  if (enableSway) {
    const worldPos = modelWorldMatrix.mul(vec3(0.0, 0.0, 0.0));
    const swayWeight = max(float(0.0), positionLocal.y.sub(0.55)).mul(0.025);
    const windPhase = uFoliageTime.mul(1.4).add(worldPos.x.mul(0.35)).add(worldPos.z.mul(0.28));
    const swayX = sin(windPhase).mul(swayWeight);
    const swayZ = sin(windPhase.mul(0.83).add(1.3)).mul(swayWeight).mul(0.65);
    mat.positionNode = positionLocal.add(vec3(swayX, float(0.0), swayZ));
  }

  const worldNormal = normalLocal.transformDirection(modelWorldMatrix);
  const foliageNormal = mix(worldNormal, vec3(0.0, 1.0, 0.0), float(0.68));
  mat.normalNode = transformNormalToView(varying(foliageNormal)).normalize();
  // Fake AO tiếp xúc đất (tối nhẹ gốc cây/bụi cỏ ở y = 0..1.4m) giúp tăng chiều sâu không cần GTAO
  const rootAo = smoothstep(0.0, 1.4, positionLocal.y).mul(0.28).add(0.72);
  const uTint = uniform(color.clone());
  if (map) {
    const texSample = texture(map);
    if (useLeafMask) {
      // Mipmap coverage boost: chống rụng/mất lá khi thu nhỏ mipmap ở tầm trung & xa
      mat.opacityNode = clamp(
        texSample.a.add(fwidth(texSample.a).mul(0.55)),
        0.0,
        1.0,
      );
    }
    const colorSample = texSample.rgb.mul(uTint.rgb);
    mat.colorNode = colorSample.mul(rootAo);
    mat.emissiveNode = colorSample.mul(uFoliageNightLift.rgb.add(vec3(0.015, 0.018, 0.01)));
  } else {
    mat.colorNode = uTint.rgb.mul(rootAo);
    mat.emissiveNode = uTint.rgb.mul(uFoliageNightLift.rgb.add(vec3(0.015, 0.018, 0.01)));
  }
  return mat;
}

export function disposePreparedLayerAssets(assets: PreparedLayerAssets): void {
  const mats = new Set<THREE.Material>();
  const maps = new Set<THREE.Texture>();
  const collectDispose = (mat: PropRenderMaterial | null | undefined) => {
    if (!mat || mats.has(mat)) return;
    mats.add(mat);
    if ("map" in mat && mat.map && !maps.has(mat.map)) {
      maps.add(mat.map);
      mat.map.dispose();
    }
    mat.dispose();
  };

  for (const item of assets.subMeshes) {
    item.nearGeom.dispose();
    item.farGeom?.dispose();
    collectDispose(item.material);
    collectDispose(item.farMaterial);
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
  // Giữ nguyên gốc X/Z = 0 cho spruce_tree.glb để thân cây chính khớp 100% tâm va chạm; vẫn căn đáy Y=0 nếu min.y > 0.001
  if (cfg.layerId === 2 && !anchorBox.isEmpty()) {
    if (anchorBox.min.y > 0.001) {
      offsetY = -anchorBox.min.y;
    }
  } else if (cfg.layerId !== 2 && !anchorBox.isEmpty()) {
    const refBox = hasTrunkBox ? trunkBox : anchorBox;
    offsetX = -(refBox.min.x + refBox.max.x) * 0.5;
    offsetZ = -(refBox.min.z + refBox.max.z) * 0.5;
    offsetY = -refBox.min.y;
  }

  const isRockLayer = cfg.layerId === 0 || cfg.layerId === 1;
  const isTreeLayer = cfg.layerId === 2 || cfg.layerId === 3 || cfg.layerId === 6;
  const subMeshes: PreparedSubMesh[] = [];

  for (let meshIdx = 0; meshIdx < keptMeshes.length; meshIdx++) {
    const obj = keptMeshes[meshIdx];
    const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    const std = srcMat as THREE.MeshStandardMaterial;
    const baseGeom = cloneAsFloat32Geometry(obj.geometry);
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
    if (map) {
      map.anisotropy = 4;
      map.minFilter = THREE.LinearMipmapLinearFilter;
      map.magFilter = THREE.LinearFilter;
      map.colorSpace = THREE.SRGBColorSpace;
    }
    const baseColor = std.color ? std.color.clone() : new THREE.Color(0xffffff);
    const side =
      (cfg.alphaMask && (std.alphaTest > 0 || std.transparent)) || isRockLayer
        ? THREE.DoubleSide
        : THREE.FrontSide;
    const useLeafMask = cfg.alphaMask && (std.alphaTest > 0 || std.transparent);
    const effectiveCutoff =
      useLeafMask && std.alphaTest > 0
        ? Math.max(0.18, Math.min(cfg.alphaCutoff, std.alphaTest))
        : cfg.alphaCutoff;

    const nearGeom = await simplifyGeometryCached(
      math,
      baseGeom,
      `${cfg.url}:${meshIdx}:${cfg.nearTargetTris}:v7`,
      cfg.nearTargetTris,
      useLeafMask,
    );

    let farGeom: THREE.BufferGeometry | null = null;
    if (!isDisposed() && !isTreeLayer && cfg.farTargetTris > 0) {
      const candidate = await simplifyGeometryCached(
        math,
        baseGeom,
        `${cfg.url}:${meshIdx}:${cfg.farTargetTris}:v7`,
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

    const softFoliageShading = !isRockLayer && (useLeafMask || cfg.layerId === 4 || cfg.layerId === 5);
    const enableSway = !isTreeLayer && (cfg.layerId === 4 || cfg.layerId === 5);
    const material = createPropMaterial(
      baseColor,
      map,
      side,
      effectiveCutoff,
      useLeafMask,
      softFoliageShading,
      enableSway,
    );
    const farMaterial: PropRenderMaterial | null =
      !isTreeLayer && farGeom ? material : null;

    if (isDisposed()) {
      nearGeom.dispose();
      farGeom?.dispose();
      material.dispose();
      map?.dispose();
      disposePreparedLayerAssets({
        subMeshes,
        impostor: null,
      });
      return { subMeshes: [], impostor: null };
    }

    subMeshes.push({ nearGeom, farGeom, material, farMaterial, isFoliage: useLeafMask });
  }

  let impostor: BakedTreeImpostor | null = null;
  if (isTreeLayer && subMeshes.length > 0 && !isDisposed()) {
    const parts = subMeshes.map((s) => ({
      geometry: s.nearGeom,
      material: s.material as unknown as PropMaterialSource,
    }));
    impostor = bakeTreeImpostor(renderer, parts);
  }

  return { subMeshes, impostor };
}
