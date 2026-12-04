import * as THREE from "three";
import { bindShadowMaterial } from "../world/shadowCascades";

export const MAX_BATCH_BUSHES = 64;
export const MAX_BATCH_BERRIES = 64 * 4;
export const MAX_BATCH_MEATS = 64 * 2;
export const MAX_BATCH_BONES = 64;

const TOTAL_INSTANCES =
  MAX_BATCH_BUSHES + MAX_BATCH_BERRIES + MAX_BATCH_MEATS + MAX_BATCH_BONES;

const COLOR_BUSH = new THREE.Color(0x2f6b36);
const COLOR_BERRY = new THREE.Color(0xf43f5e);
const COLOR_MEAT = new THREE.Color(0xad1a1c);
const COLOR_BONE = new THREE.Color(0xebe3cf);

/** Chuẩn hóa hình học (chỉ giữ position + normal + index) để gộp chung an toàn vào BatchedMesh. */
function prepareBatchedGeometry(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const geom = src.clone();
  geom.deleteAttribute("uv");
  if (!geom.getAttribute("normal")) {
    geom.computeVertexNormals();
  }
  if (!geom.index) {
    const count = geom.getAttribute("position").count;
    const idx = new Uint16Array(count);
    for (let i = 0; i < count; i++) idx[i] = i;
    geom.setIndex(new THREE.BufferAttribute(idx, 1));
  }
  src.dispose();
  return geom;
}

/**
 * Gom 4 loại hình học vật phẩm khác nhau (Bụi fallback, Quả mọng, Miếng thịt, Xương)
 * vào 1 THREE.BatchedMesh duy nhất -> giảm từ 4 Draw Calls xuống 1 Draw Call.
 */
export class WorldItemBatcher {
  private readonly scene: THREE.Scene;
  private readonly material: THREE.MeshLambertMaterial;
  private readonly batched: THREE.BatchedMesh;
  private readonly sourceGeoms: THREE.BufferGeometry[] = [];

  private readonly bushSlots: number[] = [];
  private readonly berrySlots: number[] = [];
  private readonly meatSlots: number[] = [];
  private readonly boneSlots: number[] = [];

  private activeBush = 0;
  private activeBerry = 0;
  private activeMeat = 0;
  private activeBone = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.material = new THREE.MeshLambertMaterial({ color: 0xffffff });
    bindShadowMaterial(this.material);

    const rawBush = new THREE.DodecahedronGeometry(0.95, 0);
    rawBush.translate(0, 0.45, 0);
    const bushGeom = prepareBatchedGeometry(rawBush);
    const berryGeom = prepareBatchedGeometry(new THREE.SphereGeometry(0.18, 7, 6));
    const meatGeom = prepareBatchedGeometry(new THREE.SphereGeometry(0.78, 10, 8));
    const boneGeom = prepareBatchedGeometry(
      new THREE.CylinderGeometry(0.14, 0.14, 1.85, 8),
    );
    this.sourceGeoms.push(bushGeom, berryGeom, meatGeom, boneGeom);

    this.batched = new THREE.BatchedMesh(
      TOTAL_INSTANCES,
      1024,
      2048,
      this.material,
    );
    this.batched.frustumCulled = false;
    this.batched.perObjectFrustumCulled = false;
    this.batched.sortObjects = false;

    const bushGeoId = this.batched.addGeometry(bushGeom);
    const berryGeoId = this.batched.addGeometry(berryGeom);
    const meatGeoId = this.batched.addGeometry(meatGeom);
    const boneGeoId = this.batched.addGeometry(boneGeom);

    this.allocatePool(bushGeoId, MAX_BATCH_BUSHES, COLOR_BUSH, this.bushSlots);
    this.allocatePool(berryGeoId, MAX_BATCH_BERRIES, COLOR_BERRY, this.berrySlots);
    this.allocatePool(meatGeoId, MAX_BATCH_MEATS, COLOR_MEAT, this.meatSlots);
    this.allocatePool(boneGeoId, MAX_BATCH_BONES, COLOR_BONE, this.boneSlots);

    this.scene.add(this.batched);
  }

  private allocatePool(
    geoId: number,
    count: number,
    color: THREE.Color,
    outSlots: number[],
  ): void {
    for (let i = 0; i < count; i++) {
      const id = this.batched.addInstance(geoId);
      this.batched.setColorAt(id, color);
      this.batched.setVisibleAt(id, false);
      outSlots.push(id);
    }
  }

  public setBush(index: number, matrix: THREE.Matrix4): void {
    if (index < this.bushSlots.length) {
      this.batched.setMatrixAt(this.bushSlots[index], matrix);
    }
  }

  public setBerry(index: number, matrix: THREE.Matrix4): void {
    if (index < this.berrySlots.length) {
      this.batched.setMatrixAt(this.berrySlots[index], matrix);
    }
  }

  public setMeat(index: number, matrix: THREE.Matrix4): void {
    if (index < this.meatSlots.length) {
      this.batched.setMatrixAt(this.meatSlots[index], matrix);
    }
  }

  public setBone(index: number, matrix: THREE.Matrix4): void {
    if (index < this.boneSlots.length) {
      this.batched.setMatrixAt(this.boneSlots[index], matrix);
    }
  }

  public commitCounts(
    bushCount: number,
    berryCount: number,
    meatCount: number,
    boneCount: number,
  ): void {
    this.activeBush = this.syncPoolVisibility(this.bushSlots, this.activeBush, bushCount);
    this.activeBerry = this.syncPoolVisibility(this.berrySlots, this.activeBerry, berryCount);
    this.activeMeat = this.syncPoolVisibility(this.meatSlots, this.activeMeat, meatCount);
    this.activeBone = this.syncPoolVisibility(this.boneSlots, this.activeBone, boneCount);
  }

  private syncPoolVisibility(
    slots: number[],
    prevCount: number,
    nextCount: number,
  ): number {
    const clamped = Math.min(nextCount, slots.length);
    for (let i = prevCount; i < clamped; i++) {
      this.batched.setVisibleAt(slots[i], true);
    }
    for (let i = clamped; i < prevCount; i++) {
      this.batched.setVisibleAt(slots[i], false);
    }
    return clamped;
  }

  public dispose(): void {
    this.scene.remove(this.batched);
    this.batched.dispose();
    for (const g of this.sourceGeoms) g.dispose();
    this.sourceGeoms.length = 0;
    this.material.dispose();
  }
}