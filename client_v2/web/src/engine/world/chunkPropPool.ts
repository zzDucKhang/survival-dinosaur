import * as THREE from "three";
import type { PreparedLayerAssets } from "./propLayerBuilder";
import type { BakedTreeImpostor } from "./treeImpostorBaker";

const INITIAL_BATCH_CAP = 512;

interface InstancedBatch {
  layerId: number;
  subMeshIdx: number;
  lodKind: "near" | "far";
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  mesh: THREE.InstancedMesh;
  capacity: number;
  count: number;
}

interface ImpostorBatch {
  layerId: number;
  impostor: BakedTreeImpostor;
  mesh: THREE.Mesh;
  geom: THREE.InstancedBufferGeometry;
  posAttr: THREE.InstancedBufferAttribute;
  fwdAttr: THREE.InstancedBufferAttribute;
  capacity: number;
  count: number;
}

interface LayerBatchGroup {
  layerId: number;
  near: InstancedBatch[];
  far: InstancedBatch[];
  impostor: ImpostorBatch | null;
}

/**
 * Pool batch toàn cục theo từng (layerId, subMeshIdx, lodKind) cho Infinite Props:
 * - Gom toàn bộ cây/đá đang nhìn thấy về đúng 1 Draw Call mỗi submesh/LOD.
 * - Tự mở rộng dung lượng khi số instance vượt capacity hiện tại.
 */
export class ChunkPropPool {
  private readonly scene: THREE.Scene;
  private readonly layers = new Map<number, LayerBatchGroup>();

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  private createInstancedMesh(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    capacity: number,
    castShadow: boolean,
    receiveShadow: boolean,
    renderOrder: number,
  ): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(geometry, material, capacity);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    mesh.position.set(0, 0, 0);
    mesh.updateMatrix();
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.renderOrder = renderOrder;
    mesh.count = 0;
    mesh.visible = false;
    this.scene.add(mesh);
    return mesh;
  }

  private createImpostorMesh(
    impostor: BakedTreeImpostor,
    capacity: number,
  ): Omit<ImpostorBatch, "layerId" | "impostor" | "count"> {
    const geom = new THREE.InstancedBufferGeometry();
    geom.index = impostor.baseQuad.index;
    geom.setAttribute("position", impostor.baseQuad.getAttribute("position"));
    geom.setAttribute("uv", impostor.baseQuad.getAttribute("uv"));

    const posAttr = new THREE.InstancedBufferAttribute(
      new Float32Array(capacity * 4),
      4,
    );
    posAttr.setUsage(THREE.DynamicDrawUsage);
    const fwdAttr = new THREE.InstancedBufferAttribute(
      new Float32Array(capacity * 3),
      3,
    );
    fwdAttr.setUsage(THREE.DynamicDrawUsage);
    geom.setAttribute("aInstPosScale", posAttr);
    geom.setAttribute("aInstFwdScaleY", fwdAttr);
    geom.instanceCount = 0;

    const mesh = new THREE.Mesh(geom, impostor.material);
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.matrixAutoUpdate = false;
    mesh.position.set(0, 0, 0);
    mesh.updateMatrix();
    mesh.renderOrder = 3;
    mesh.visible = false;
    this.scene.add(mesh);
    return { mesh, geom, posAttr, fwdAttr, capacity };
  }

  public registerLayer(
    layerId: number,
    assets: PreparedLayerAssets,
    allowShadow: boolean,
  ): void {
    const prev = this.layers.get(layerId);
    if (prev) {
      this.disposeGroup(prev);
    }

    const isRock = layerId === 0 || layerId === 1;
    const isDetail = layerId === 4 || layerId === 5;
    const castShadow = allowShadow && !isDetail;
    const receiveShadow = allowShadow && isRock;
    const renderOrder = isRock ? 1 : 3;

    const near: InstancedBatch[] = [];
    const far: InstancedBatch[] = [];

    for (let i = 0; i < assets.subMeshes.length; i++) {
      const sub = assets.subMeshes[i];
      near.push({
        layerId,
        subMeshIdx: i,
        lodKind: "near",
        geometry: sub.nearGeom,
        material: sub.material,
        mesh: this.createInstancedMesh(
          sub.nearGeom,
          sub.material,
          INITIAL_BATCH_CAP,
          castShadow,
          receiveShadow,
          renderOrder,
        ),
        capacity: INITIAL_BATCH_CAP,
        count: 0,
      });

      if (!assets.impostor && sub.farGeom) {
        const farMat = sub.farMaterial ?? sub.material;
        far.push({
          layerId,
          subMeshIdx: i,
          lodKind: "far",
          geometry: sub.farGeom,
          material: farMat,
          mesh: this.createInstancedMesh(
            sub.farGeom,
            farMat,
            INITIAL_BATCH_CAP,
            false,
            false,
            renderOrder,
          ),
          capacity: INITIAL_BATCH_CAP,
          count: 0,
        });
      }
    }

    const impostor: ImpostorBatch | null = assets.impostor
      ? {
          layerId,
          impostor: assets.impostor,
          count: 0,
          ...this.createImpostorMesh(assets.impostor, INITIAL_BATCH_CAP),
        }
      : null;

    this.layers.set(layerId, { layerId, near, far, impostor });
  }

  private ensureInstancedCapacity(batch: InstancedBatch, needed: number): void {
    if (needed <= batch.capacity) return;
    const nextCap = Math.max(needed, batch.capacity * 2);
    const oldMesh = batch.mesh;
    const nextMesh = this.createInstancedMesh(
      batch.geometry,
      batch.material,
      nextCap,
      oldMesh.castShadow,
      oldMesh.receiveShadow,
      oldMesh.renderOrder,
    );
    if (batch.count > 0) {
      const oldArr = oldMesh.instanceMatrix.array as Float32Array;
      const nextArr = nextMesh.instanceMatrix.array as Float32Array;
      nextArr.set(oldArr.subarray(0, batch.count * 16));
    }
    this.scene.remove(oldMesh);
    oldMesh.dispose();
    batch.mesh = nextMesh;
    batch.capacity = nextCap;
  }

  private ensureImpostorCapacity(batch: ImpostorBatch, needed: number): void {
    if (needed <= batch.capacity) return;
    const nextCap = Math.max(needed, batch.capacity * 2);
    const oldMesh = batch.mesh;
    const oldGeom = batch.geom;
    const oldPos = batch.posAttr;
    const oldFwd = batch.fwdAttr;

    const created = this.createImpostorMesh(batch.impostor, nextCap);
    if (batch.count > 0) {
      (created.posAttr.array as Float32Array).set(
        (oldPos.array as Float32Array).subarray(0, batch.count * 4),
      );
      (created.fwdAttr.array as Float32Array).set(
        (oldFwd.array as Float32Array).subarray(0, batch.count * 3),
      );
    }

    this.scene.remove(oldMesh);
    oldPos.dispose?.();
    oldFwd.dispose?.();
    oldGeom.dispose();

    batch.mesh = created.mesh;
    batch.geom = created.geom;
    batch.posAttr = created.posAttr;
    batch.fwdAttr = created.fwdAttr;
    batch.capacity = created.capacity;
  }

  public beginBatch(): void {
    for (const group of this.layers.values()) {
      for (const b of group.near) b.count = 0;
      for (const b of group.far) b.count = 0;
      if (group.impostor) group.impostor.count = 0;
    }
  }

  public hasFarLod(layerId: number): boolean {
    const group = this.layers.get(layerId);
    return Boolean(group && (group.far.length > 0 || group.impostor !== null));
  }

  public pushSingleInstance(
    layerId: number,
    lodKind: "near" | "far",
    matrices: Float32Array,
    srcIndex: number,
    offsetX: number,
    offsetZ: number,
  ): void {
    const group = this.layers.get(layerId);
    if (!group) return;
    const o = srcIndex * 16;

    if (lodKind === "far" && group.impostor) {
      const imp = group.impostor;
      const start = imp.count;
      const needed = start + 1;
      this.ensureImpostorCapacity(imp, needed);
      const posArr = imp.posAttr.array as Float32Array;
      const fwdArr = imp.fwdAttr.array as Float32Array;

      const sx = Math.hypot(matrices[o], matrices[o + 1], matrices[o + 2]) || 1;
      const sy = Math.hypot(matrices[o + 4], matrices[o + 5], matrices[o + 6]) || 1;
      const fx = matrices[o + 8];
      const fz = matrices[o + 10];
      const fLen = Math.hypot(fx, fz) || 1;

      const p4 = start * 4;
      posArr[p4] = matrices[o + 12] + offsetX;
      posArr[p4 + 1] = matrices[o + 13];
      posArr[p4 + 2] = matrices[o + 14] + offsetZ;
      posArr[p4 + 3] = sx;

      const f3 = start * 3;
      fwdArr[f3] = fx / fLen;
      fwdArr[f3 + 1] = fz / fLen;
      fwdArr[f3 + 2] = sy;
      imp.count = needed;
      return;
    }

    const targets = lodKind === "near" ? group.near : group.far;
    for (const batch of targets) {
      const start = batch.count;
      const needed = start + 1;
      this.ensureInstancedCapacity(batch, needed);
      const dst = batch.mesh.instanceMatrix.array as Float32Array;
      const doff = start * 16;
      for (let k = 0; k < 16; k++) {
        dst[doff + k] = matrices[o + k];
      }
      dst[doff + 12] += offsetX;
      dst[doff + 14] += offsetZ;
      batch.count = needed;
    }
  }

  public pushChunkLayer(
    layerId: number,
    lodKind: "near" | "far",
    matrices: Float32Array,
    instCount: number,
    offsetX: number,
    offsetZ: number,
  ): void {
    const group = this.layers.get(layerId);
    if (!group || instCount <= 0) return;

    if (lodKind === "far" && group.impostor) {
      const imp = group.impostor;
      const start = imp.count;
      const needed = start + instCount;
      this.ensureImpostorCapacity(imp, needed);
      const posArr = imp.posAttr.array as Float32Array;
      const fwdArr = imp.fwdAttr.array as Float32Array;

      for (let i = 0; i < instCount; i++) {
        const o = i * 16;
        const sx = Math.hypot(matrices[o], matrices[o + 1], matrices[o + 2]) || 1;
        const sy = Math.hypot(matrices[o + 4], matrices[o + 5], matrices[o + 6]) || 1;
        const fx = matrices[o + 8];
        const fz = matrices[o + 10];
        const fLen = Math.hypot(fx, fz) || 1;

        const p4 = (start + i) * 4;
        posArr[p4] = matrices[o + 12] + offsetX;
        posArr[p4 + 1] = matrices[o + 13];
        posArr[p4 + 2] = matrices[o + 14] + offsetZ;
        posArr[p4 + 3] = sx;

        const f3 = (start + i) * 3;
        fwdArr[f3] = fx / fLen;
        fwdArr[f3 + 1] = fz / fLen;
        fwdArr[f3 + 2] = sy;
      }
      imp.count = needed;
      return;
    }

    const targets = lodKind === "near" ? group.near : group.far;
    for (const batch of targets) {
      const start = batch.count;
      const needed = start + instCount;
      this.ensureInstancedCapacity(batch, needed);
      const dst = batch.mesh.instanceMatrix.array as Float32Array;
      dst.set(matrices.subarray(0, instCount * 16), start * 16);
      for (let i = 0; i < instCount; i++) {
        const o = (start + i) * 16;
        dst[o + 12] += offsetX;
        dst[o + 14] += offsetZ;
      }
      batch.count = needed;
    }
  }

  public commitBatches(allowShadow: boolean, qualityChanged: boolean): void {
    for (const group of this.layers.values()) {
      const isRock = group.layerId === 0 || group.layerId === 1;
      const isDetail = group.layerId === 4 || group.layerId === 5;

      for (const b of group.near) {
        if (qualityChanged) {
          b.mesh.castShadow = allowShadow && !isDetail;
          b.mesh.receiveShadow = allowShadow && isRock;
        }
        b.mesh.count = b.count;
        b.mesh.visible = b.count > 0;
        if (b.count > 0) {
          b.mesh.instanceMatrix.clearUpdateRanges();
          b.mesh.instanceMatrix.addUpdateRange(0, b.count * 16);
          b.mesh.instanceMatrix.needsUpdate = true;
        }
      }

      for (const b of group.far) {
        b.mesh.count = b.count;
        b.mesh.visible = b.count > 0;
        if (b.count > 0) {
          b.mesh.instanceMatrix.clearUpdateRanges();
          b.mesh.instanceMatrix.addUpdateRange(0, b.count * 16);
          b.mesh.instanceMatrix.needsUpdate = true;
        }
      }

      if (group.impostor) {
        const imp = group.impostor;
        imp.geom.instanceCount = imp.count;
        imp.mesh.visible = imp.count > 0;
        if (imp.count > 0) {
          imp.posAttr.clearUpdateRanges();
          imp.posAttr.addUpdateRange(0, imp.count * 4);
          imp.posAttr.needsUpdate = true;
          imp.fwdAttr.clearUpdateRanges();
          imp.fwdAttr.addUpdateRange(0, imp.count * 3);
          imp.fwdAttr.needsUpdate = true;
        }
      }
    }
  }

  private disposeGroup(group: LayerBatchGroup): void {
    for (const b of group.near) {
      this.scene.remove(b.mesh);
      b.mesh.dispose();
    }
    for (const b of group.far) {
      this.scene.remove(b.mesh);
      b.mesh.dispose();
    }
    if (group.impostor) {
      this.scene.remove(group.impostor.mesh);
      group.impostor.posAttr.dispose?.();
      group.impostor.fwdAttr.dispose?.();
      group.impostor.geom.dispose();
    }
  }

  public dispose(): void {
    for (const group of this.layers.values()) {
      this.disposeGroup(group);
    }
    this.layers.clear();
  }
}
