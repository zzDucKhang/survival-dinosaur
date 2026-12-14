import * as THREE from "three";
import { floatingOrigin } from "../floatingOrigin";
import type { PreparedLayerAssets } from "./propLayerBuilder";
import type { BakedTreeImpostor } from "./treeImpostorBaker";

const INITIAL_BATCH_CAP = 512;
const TREE_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [0.86, 0.96, 0.78], // Xanh rêu tươi
  [0.74, 0.88, 0.72], // Xanh thông đậm
  [0.98, 0.95, 0.74], // Xanh vàng nắng
  [0.82, 0.92, 0.82], // Xanh lá tự nhiên
];

function hashTreeCoord(wx: number, wz: number): [number, number, number] {
  const ix = Math.round(wx * 2) | 0;
  const iz = Math.round(wz * 2) | 0;
  let h = Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  const h0 = ((h & 0xff) / 255);
  const h1 = (((h >>> 8) & 0xff) / 255);
  const h2 = (h >>> 16) & 3;
  return [h0, h1, h2];
}

interface InstancedBatch {
  layerId: number;
  subMeshIdx: number;
  lodKind: "near" | "far";
  isFoliage: boolean;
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
    useInstanceColor: boolean,
  ): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(geometry, material, capacity);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (useInstanceColor) {
      const colorAttr = new THREE.InstancedBufferAttribute(
        new Float32Array(capacity * 3),
        3,
      );
      colorAttr.setUsage(THREE.DynamicDrawUsage);
      mesh.instanceColor = colorAttr;
    }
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
    allowFoliageShadow = false,
  ): void {
    const prev = this.layers.get(layerId);
    if (prev) {
      this.disposeGroup(prev);
    }

    const isRock = layerId === 0 || layerId === 1;
    const isTree = layerId === 2 || layerId === 3 || layerId === 6;
    const isDetail = layerId === 4 || layerId === 5;
    const baseCastShadow = allowShadow && !isDetail;
    const receiveShadow = allowShadow && isRock;
    const renderOrder = isRock ? 1 : 3;

    const near: InstancedBatch[] = [];
    const far: InstancedBatch[] = [];

    for (let i = 0; i < assets.subMeshes.length; i++) {
      const sub = assets.subMeshes[i];
      const castShadow = baseCastShadow && (!sub.isFoliage || allowFoliageShadow);
      near.push({
        layerId,
        subMeshIdx: i,
        lodKind: "near",
        isFoliage: sub.isFoliage,
        geometry: sub.nearGeom,
        material: sub.material,
        mesh: this.createInstancedMesh(
          sub.nearGeom,
          sub.material,
          INITIAL_BATCH_CAP,
          castShadow,
          receiveShadow,
          renderOrder,
          isTree,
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
          isFoliage: sub.isFoliage,
          geometry: sub.farGeom,
          material: farMat,
          mesh: this.createInstancedMesh(
            sub.farGeom,
            farMat,
            INITIAL_BATCH_CAP,
            false,
            false,
            renderOrder,
            isTree,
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
      oldMesh.instanceColor !== null,
    );
    if (batch.count > 0) {
      const oldArr = oldMesh.instanceMatrix.array as Float32Array;
      const nextArr = nextMesh.instanceMatrix.array as Float32Array;
      nextArr.set(oldArr.subarray(0, batch.count * 16));
      if (oldMesh.instanceColor && nextMesh.instanceColor) {
        (nextMesh.instanceColor.array as Float32Array).set(
          (oldMesh.instanceColor.array as Float32Array).subarray(0, batch.count * 3),
        );
      }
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

    const isTree = layerId === 2 || layerId === 3 || layerId === 6;
    const worldX = matrices[o + 12] + offsetX + floatingOrigin.originX;
    const worldZ = matrices[o + 14] + offsetZ + floatingOrigin.originZ;
    let wMult = 1;
    let hMult = 1;
    let tint: readonly [number, number, number] | null = null;
    if (isTree) {
      const [h0, h1, h2] = hashTreeCoord(worldX, worldZ);
      wMult = 0.88 + h0 * 0.24;
      hMult = 0.88 + h1 * 0.24;
      tint = TREE_PALETTE[h2];
    }

    if (lodKind === "far" && group.impostor) {
      const imp = group.impostor;
      const start = imp.count;
      const needed = start + 1;
      this.ensureImpostorCapacity(imp, needed);
      const posArr = imp.posAttr.array as Float32Array;
      const fwdArr = imp.fwdAttr.array as Float32Array;

      const sx = (Math.hypot(matrices[o], matrices[o + 1], matrices[o + 2]) || 1) * wMult;
      const sy = (Math.hypot(matrices[o + 4], matrices[o + 5], matrices[o + 6]) || 1) * hMult;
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
      if (isTree) {
        dst[doff] *= wMult;
        dst[doff + 1] *= wMult;
        dst[doff + 2] *= wMult;
        dst[doff + 4] *= hMult;
        dst[doff + 5] *= hMult;
        dst[doff + 6] *= hMult;
        dst[doff + 8] *= wMult;
        dst[doff + 9] *= wMult;
        dst[doff + 10] *= wMult;
        if (tint && batch.mesh.instanceColor) {
          const cArr = batch.mesh.instanceColor.array as Float32Array;
          const c3 = start * 3;
          cArr[c3] = tint[0];
          cArr[c3 + 1] = tint[1];
          cArr[c3 + 2] = tint[2];
        }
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

  public commitBatches(
    allowShadow: boolean,
    qualityChanged: boolean,
    allowFoliageShadow = false,
  ): void {
    for (const group of this.layers.values()) {
      const isRock = group.layerId === 0 || group.layerId === 1;
      const isDetail = group.layerId === 4 || group.layerId === 5;

      for (const b of group.near) {
        if (qualityChanged) {
          b.mesh.castShadow = allowShadow && !isDetail && (!b.isFoliage || allowFoliageShadow);
          b.mesh.receiveShadow = allowShadow && isRock;
        }
        b.mesh.count = b.count;
        b.mesh.visible = b.count > 0;
        if (b.count > 0) {
          b.mesh.instanceMatrix.clearUpdateRanges();
          b.mesh.instanceMatrix.addUpdateRange(0, b.count * 16);
          b.mesh.instanceMatrix.needsUpdate = true;
          if (b.mesh.instanceColor) {
            b.mesh.instanceColor.clearUpdateRanges();
            b.mesh.instanceColor.addUpdateRange(0, b.count * 3);
            b.mesh.instanceColor.needsUpdate = true;
          }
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
