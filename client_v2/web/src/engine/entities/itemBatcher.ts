import * as THREE from "three";
import { bindShadowMaterial } from "../world/shadowCascades";

export const MAX_BATCH_BUSHES = 64;
export const MAX_BATCH_BERRIES = 64 * 4;
export const MAX_BATCH_MEATS = 64 * 2;
export const MAX_BATCH_BONES = 64;
export const MAX_BATCH_NESTS = 32;
export const MAX_BATCH_EGGS = 128;
export const MAX_BATCH_NMATS = 64;

const TOTAL_INSTANCES =
  MAX_BATCH_BUSHES +
  MAX_BATCH_BERRIES +
  MAX_BATCH_MEATS +
  MAX_BATCH_BONES +
  MAX_BATCH_NESTS +
  MAX_BATCH_EGGS +
  MAX_BATCH_NMATS;

const COLOR_BUSH = new THREE.Color(0x2f6b36);
const COLOR_BERRY = new THREE.Color(0xf43f5e);
const COLOR_MEAT = new THREE.Color(0xad1a1c);
const COLOR_BONE = new THREE.Color(0xebe3cf);
const COLOR_NEST = new THREE.Color(0x7c5832);
const COLOR_EGG = new THREE.Color(0xf5f0e1);
const COLOR_EGG_MUT = new THREE.Color(0x7dd3fc);
const COLOR_STICK = new THREE.Color(0x8b6f47);
const COLOR_STONE = new THREE.Color(0x78716c);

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
  private readonly nestSlots: number[] = [];
  private readonly eggSlots: number[] = [];
  private readonly nmatSlots: number[] = [];

  private activeBush = 0;
  private activeBerry = 0;
  private activeMeat = 0;
  private activeBone = 0;
  private activeNest = 0;
  private activeEgg = 0;
  private activeNmat = 0;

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
    const rawNest = new THREE.TorusGeometry(1.45, 0.28, 7, 14);
    rawNest.rotateX(Math.PI / 2);
    rawNest.scale(1, 0.45, 1);
    rawNest.translate(0, 0.12, 0);
    const nestGeom = prepareBatchedGeometry(rawNest);
    const rawEgg = new THREE.SphereGeometry(0.28, 8, 6);
    rawEgg.scale(1, 1.4, 1);
    rawEgg.translate(0, 0.35, 0);
    const eggGeom = prepareBatchedGeometry(rawEgg);
    const rawNmat = new THREE.DodecahedronGeometry(0.38, 0);
    rawNmat.scale(1.4, 0.55, 0.7);
    rawNmat.translate(0, 0.18, 0);
    const nmatGeom = prepareBatchedGeometry(rawNmat);
    this.sourceGeoms.push(bushGeom, berryGeom, meatGeom, boneGeom, nestGeom, eggGeom, nmatGeom);

    this.batched = new THREE.BatchedMesh(
      TOTAL_INSTANCES,
      8192,
      16384,
      this.material,
    );
    this.batched.castShadow = false;
    this.batched.receiveShadow = true;
    this.batched.frustumCulled = false;
    this.batched.perObjectFrustumCulled = false;
    this.batched.sortObjects = false;

    const bushGeoId = this.batched.addGeometry(bushGeom);
    const berryGeoId = this.batched.addGeometry(berryGeom);
    const meatGeoId = this.batched.addGeometry(meatGeom);
    const boneGeoId = this.batched.addGeometry(boneGeom);
    const nestGeoId = this.batched.addGeometry(nestGeom);
    const eggGeoId = this.batched.addGeometry(eggGeom);
    const nmatGeoId = this.batched.addGeometry(nmatGeom);

    this.allocatePool(bushGeoId, MAX_BATCH_BUSHES, COLOR_BUSH, this.bushSlots);
    this.allocatePool(berryGeoId, MAX_BATCH_BERRIES, COLOR_BERRY, this.berrySlots);
    this.allocatePool(meatGeoId, MAX_BATCH_MEATS, COLOR_MEAT, this.meatSlots);
    this.allocatePool(boneGeoId, MAX_BATCH_BONES, COLOR_BONE, this.boneSlots);
    this.allocatePool(nestGeoId, MAX_BATCH_NESTS, COLOR_NEST, this.nestSlots);
    this.allocatePool(eggGeoId, MAX_BATCH_EGGS, COLOR_EGG, this.eggSlots);
    this.allocatePool(nmatGeoId, MAX_BATCH_NMATS, COLOR_STICK, this.nmatSlots);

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

  public setNest(index: number, matrix: THREE.Matrix4): void {
    if (index < this.nestSlots.length) {
      this.batched.setMatrixAt(this.nestSlots[index], matrix);
    }
  }

  public setEgg(index: number, matrix: THREE.Matrix4, glowing = false): void {
    if (index < this.eggSlots.length) {
      this.batched.setMatrixAt(this.eggSlots[index], matrix);
      this.batched.setColorAt(this.eggSlots[index], glowing ? COLOR_EGG_MUT : COLOR_EGG);
    }
  }

  public setNestMat(index: number, matrix: THREE.Matrix4, isStone = false): void {
    if (index < this.nmatSlots.length) {
      this.batched.setMatrixAt(this.nmatSlots[index], matrix);
      this.batched.setColorAt(this.nmatSlots[index], isStone ? COLOR_STONE : COLOR_STICK);
    }
  }

  public commitCounts(
    bushCount: number,
    berryCount: number,
    meatCount: number,
    boneCount: number,
    nestCount = this.activeNest,
    eggCount = this.activeEgg,
    nmatCount = this.activeNmat,
  ): void {
    this.activeBush = this.syncPoolVisibility(this.bushSlots, this.activeBush, bushCount);
    this.activeBerry = this.syncPoolVisibility(this.berrySlots, this.activeBerry, berryCount);
    this.activeMeat = this.syncPoolVisibility(this.meatSlots, this.activeMeat, meatCount);
    this.activeBone = this.syncPoolVisibility(this.boneSlots, this.activeBone, boneCount);
    this.activeNest = this.syncPoolVisibility(this.nestSlots, this.activeNest, nestCount);
    this.activeEgg = this.syncPoolVisibility(this.eggSlots, this.activeEgg, eggCount);
    this.activeNmat = this.syncPoolVisibility(this.nmatSlots, this.activeNmat, nmatCount);
  }

  public commitNestCounts(nestCount: number, eggCount: number, nmatCount: number): void {
    this.activeNest = this.syncPoolVisibility(this.nestSlots, this.activeNest, nestCount);
    this.activeEgg = this.syncPoolVisibility(this.eggSlots, this.activeEgg, eggCount);
    this.activeNmat = this.syncPoolVisibility(this.nmatSlots, this.activeNmat, nmatCount);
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