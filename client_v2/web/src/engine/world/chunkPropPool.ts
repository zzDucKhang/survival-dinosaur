import * as THREE from "three";
import { floatingOrigin } from "../floatingOrigin";
import type { PreparedLayerAssets } from "./propLayerBuilder";
import type { BakedTreeImpostor } from "./treeImpostorBaker";

export const MAX_INSTANCES_PER_CHUNK = 96;
const BOUNDS_PADDING_M = 12;
const TREE_BOUNDS_PADDING_XZ_M = 26;

export type PropLodKind = "near" | "far" | "impostor";

const _tempPoint = new THREE.Vector3();

function poolKey(
  layerId: number,
  subMeshIdx: number,
  lodKind: PropLodKind,
): string {
  return `${layerId}:${subMeshIdx}:${lodKind}`;
}

function pushToFreeList<T>(map: Map<string, T[]>, key: string, item: T): void {
  let list = map.get(key);
  if (!list) {
    list = [];
    map.set(key, list);
  }
  list.push(item);
}

function computeLocalBoundsFromMatrices(
  matrices: Float32Array,
  count: number,
  box: THREE.Box3,
  sphere: THREE.Sphere,
  extraTopY = 0,
  paddingXZ = BOUNDS_PADDING_M,
): void {
  box.makeEmpty();
  for (let i = 0; i < count; i++) {
    const o = i * 16;
    _tempPoint.set(matrices[o + 12], matrices[o + 13], matrices[o + 14]);
    box.expandByPoint(_tempPoint);
  }
  box.min.x -= paddingXZ;
  box.max.x += paddingXZ;
  box.min.z -= paddingXZ;
  box.max.z += paddingXZ;
  box.min.y -= BOUNDS_PADDING_M;
  box.max.y += BOUNDS_PADDING_M + extraTopY;
  box.getBoundingSphere(sphere);
}

function computeLocalBoundsFromPositions(
  posScale: Float32Array,
  count: number,
  box: THREE.Box3,
  sphere: THREE.Sphere,
  extraTopY = 0,
  paddingXZ = BOUNDS_PADDING_M,
): void {
  box.makeEmpty();
  for (let i = 0; i < count; i++) {
    const p = i * 4;
    _tempPoint.set(posScale[p], posScale[p + 1], posScale[p + 2]);
    box.expandByPoint(_tempPoint);
  }
  box.min.x -= paddingXZ;
  box.max.x += paddingXZ;
  box.min.z -= paddingXZ;
  box.max.z += paddingXZ;
  box.min.y -= BOUNDS_PADDING_M;
  box.max.y += BOUNDS_PADDING_M + extraTopY;
  box.getBoundingSphere(sphere);
}

function writeImpostorAttributes(
  geom: THREE.InstancedBufferGeometry,
  matrices: Float32Array,
  count: number,
  offsetX: number,
  offsetZ: number,
): Float32Array {
  const posAttr = geom.getAttribute("aInstPosScale") as THREE.InstancedBufferAttribute;
  const fwdAttr = geom.getAttribute("aInstFwdScaleY") as THREE.InstancedBufferAttribute;
  const posArr = posAttr.array as Float32Array;
  const fwdArr = fwdAttr.array as Float32Array;

  for (let i = 0; i < count; i++) {
    const o = i * 16;
    const sx = Math.hypot(matrices[o], matrices[o + 1], matrices[o + 2]) || 1;
    const sy = Math.hypot(matrices[o + 4], matrices[o + 5], matrices[o + 6]) || 1;
    const fx = matrices[o + 8];
    const fz = matrices[o + 10];
    const fLen = Math.hypot(fx, fz) || 1;

    const p4 = i * 4;
    posArr[p4] = matrices[o + 12] - offsetX;
    posArr[p4 + 1] = matrices[o + 13];
    posArr[p4 + 2] = matrices[o + 14] - offsetZ;
    posArr[p4 + 3] = sx;

    const f3 = i * 3;
    fwdArr[f3] = fx / fLen;
    fwdArr[f3 + 1] = fz / fLen;
    fwdArr[f3 + 2] = sy;
  }

  posAttr.clearUpdateRanges();
  posAttr.addUpdateRange(0, count * 4);
  posAttr.needsUpdate = true;

  fwdAttr.clearUpdateRanges();
  fwdAttr.addUpdateRange(0, count * 3);
  fwdAttr.needsUpdate = true;
  geom.instanceCount = count;
  return posArr;
}

export interface ChunkLayerMount {
  layerId: number;
  near: Array<{ subMeshIdx: number; mesh: THREE.InstancedMesh }>;
  far: Array<{ subMeshIdx: number; mesh: THREE.InstancedMesh }>;
  impostor: THREE.Mesh | null;
}

/**
 * Pool free-list cho toàn bộ prop chunk-local `(0..chunkSize)` và vị trí mesh trong Render Space.
 */
export class ChunkPropPool {
  private readonly scene: THREE.Scene;
  private readonly freeInstanced = new Map<string, THREE.InstancedMesh[]>();
  private readonly freeImpostors = new Map<string, THREE.Mesh[]>();
  private readonly allInstanced = new Set<THREE.InstancedMesh>();
  private readonly allImpostors = new Set<THREE.Mesh>();

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  public acquireInstanced(
    layerId: number,
    subMeshIdx: number,
    lodKind: "near" | "far",
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    matrices: Float32Array,
    rawCount: number,
    castShadow: boolean,
    receiveShadow: boolean,
    cx: number,
    cz: number,
    chunkSize: number,
    isChunkLocal: boolean,
  ): THREE.InstancedMesh {
    const count = Math.min(rawCount, MAX_INSTANCES_PER_CHUNK);
    const key = poolKey(layerId, subMeshIdx, lodKind);
    let mesh = this.freeInstanced.get(key)?.pop();

    if (!mesh) {
      mesh = new THREE.InstancedMesh(geometry, material, MAX_INSTANCES_PER_CHUNK);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = true;
      mesh.matrixAutoUpdate = false;
      mesh.visible = false;
      this.scene.add(mesh);
      this.allInstanced.add(mesh);
    }

    const dst = mesh.instanceMatrix.array as Float32Array;
    dst.set(matrices.subarray(0, count * 16));
    if (!isChunkLocal) {
      const offsetX = cx * chunkSize;
      const offsetZ = cz * chunkSize;
      for (let i = 0; i < count; i++) {
        const o = i * 16;
        dst[o + 12] -= offsetX;
        dst[o + 14] -= offsetZ;
      }
    }
    mesh.instanceMatrix.clearUpdateRanges();
    mesh.instanceMatrix.addUpdateRange(0, count * 16);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.count = count;
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;

    mesh.position.set(
      cx * chunkSize - floatingOrigin.originX,
      0,
      cz * chunkSize - floatingOrigin.originZ,
    );
    mesh.updateMatrix();

    const isTreeLayer = layerId === 2 || layerId === 3;
    if (!mesh.boundingBox) mesh.boundingBox = new THREE.Box3();
    if (!mesh.boundingSphere) mesh.boundingSphere = new THREE.Sphere();
    computeLocalBoundsFromMatrices(
      dst,
      count,
      mesh.boundingBox,
      mesh.boundingSphere,
      isTreeLayer ? 12 : 0,
      isTreeLayer ? TREE_BOUNDS_PADDING_XZ_M : BOUNDS_PADDING_M,
    );
    return mesh;
  }

  public acquireImpostor(
    layerId: number,
    impostor: BakedTreeImpostor,
    matrices: Float32Array,
    rawCount: number,
    cx: number,
    cz: number,
    chunkSize: number,
    isChunkLocal: boolean,
  ): THREE.Mesh {
    const count = Math.min(rawCount, MAX_INSTANCES_PER_CHUNK);
    const key = poolKey(layerId, 0, "impostor");
    let mesh = this.freeImpostors.get(key)?.pop();

    if (!mesh) {
      const geom = new THREE.InstancedBufferGeometry();
      geom.index = impostor.baseQuad.index;
      geom.setAttribute("position", impostor.baseQuad.getAttribute("position"));
      geom.setAttribute("uv", impostor.baseQuad.getAttribute("uv"));

      const posAttr = new THREE.InstancedBufferAttribute(
        new Float32Array(MAX_INSTANCES_PER_CHUNK * 4),
        4,
      );
      posAttr.setUsage(THREE.DynamicDrawUsage);
      const fwdAttr = new THREE.InstancedBufferAttribute(
        new Float32Array(MAX_INSTANCES_PER_CHUNK * 3),
        3,
      );
      fwdAttr.setUsage(THREE.DynamicDrawUsage);
      geom.setAttribute("aInstPosScale", posAttr);
      geom.setAttribute("aInstFwdScaleY", fwdAttr);
      geom.instanceCount = 0;

      mesh = new THREE.Mesh(geom, impostor.material);
      mesh.frustumCulled = true;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.matrixAutoUpdate = false;
      mesh.visible = false;
      this.scene.add(mesh);
      this.allImpostors.add(mesh);
    }

    const offsetX = isChunkLocal ? 0 : cx * chunkSize;
    const offsetZ = isChunkLocal ? 0 : cz * chunkSize;
    const geom = mesh.geometry as THREE.InstancedBufferGeometry;
    const posArr = writeImpostorAttributes(geom, matrices, count, offsetX, offsetZ);

    mesh.position.set(
      cx * chunkSize - floatingOrigin.originX,
      0,
      cz * chunkSize - floatingOrigin.originZ,
    );
    mesh.updateMatrix();

    const isTreeLayer = layerId === 2 || layerId === 3;
    if (!geom.boundingBox) geom.boundingBox = new THREE.Box3();
    if (!geom.boundingSphere) geom.boundingSphere = new THREE.Sphere();
    computeLocalBoundsFromPositions(
      posArr,
      count,
      geom.boundingBox,
      geom.boundingSphere,
      12,
      isTreeLayer ? TREE_BOUNDS_PADDING_XZ_M : BOUNDS_PADDING_M,
    );
    return mesh;
  }

  public mountLayerOnChunk(
    layerId: number,
    assets: PreparedLayerAssets,
    matrices: Float32Array,
    allowShadow: boolean,
    cx: number,
    cz: number,
    chunkSize: number,
    isChunkLocal: boolean,
  ): ChunkLayerMount | null {
    const rawCount = Math.floor(matrices.length / 16);
    if (rawCount <= 0 || assets.subMeshes.length === 0) return null;

    const isRock = layerId === 0 || layerId === 1;
    const isDetail = layerId >= 4;
    const castShadow = allowShadow && !isDetail;
    const receiveShadow = allowShadow && isRock;

    const near: Array<{ subMeshIdx: number; mesh: THREE.InstancedMesh }> = [];
    const far: Array<{ subMeshIdx: number; mesh: THREE.InstancedMesh }> = [];

    for (let i = 0; i < assets.subMeshes.length; i++) {
      const sub = assets.subMeshes[i];
      near.push({
        subMeshIdx: i,
        mesh: this.acquireInstanced(
          layerId, i, "near", sub.nearGeom, sub.material, matrices, rawCount,
          castShadow, receiveShadow, cx, cz, chunkSize, isChunkLocal,
        ),
      });
      if (!assets.impostor && sub.farGeom) {
        far.push({
          subMeshIdx: i,
          mesh: this.acquireInstanced(
            layerId, i, "far", sub.farGeom, sub.farMaterial ?? sub.material, matrices, rawCount,
            false, false, cx, cz, chunkSize, isChunkLocal,
          ),
        });
      }
    }

    const impostor = assets.impostor
      ? this.acquireImpostor(
          layerId, assets.impostor, matrices, rawCount, cx, cz, chunkSize, isChunkLocal,
        )
      : null;

    return { layerId, near, far, impostor };
  }

  private releaseInstancedGroup(
    layerId: number,
    lodKind: "near" | "far",
    items: Array<{ subMeshIdx: number; mesh: THREE.InstancedMesh }>,
  ): void {
    for (const item of items) {
      item.mesh.visible = false;
      item.mesh.count = 0;
      pushToFreeList(this.freeInstanced, poolKey(layerId, item.subMeshIdx, lodKind), item.mesh);
    }
  }

  public releaseChunkMount(mount: ChunkLayerMount): void {
    this.releaseInstancedGroup(mount.layerId, "near", mount.near);
    this.releaseInstancedGroup(mount.layerId, "far", mount.far);
    if (mount.impostor) {
      mount.impostor.visible = false;
      (mount.impostor.geometry as THREE.InstancedBufferGeometry).instanceCount = 0;
      pushToFreeList(this.freeImpostors, poolKey(mount.layerId, 0, "impostor"), mount.impostor);
    }
  }

  public dispose(): void {
    for (const mesh of this.allInstanced) {
      this.scene.remove(mesh);
      mesh.dispose();
    }
    for (const mesh of this.allImpostors) {
      this.scene.remove(mesh);
      const geom = mesh.geometry as THREE.InstancedBufferGeometry;
      (geom.getAttribute("aInstPosScale") as THREE.InstancedBufferAttribute | undefined)?.dispose?.();
      (geom.getAttribute("aInstFwdScaleY") as THREE.InstancedBufferAttribute | undefined)?.dispose?.();
      geom.dispose();
    }
    this.allInstanced.clear();
    this.allImpostors.clear();
    this.freeInstanced.clear();
    this.freeImpostors.clear();
  }
}
