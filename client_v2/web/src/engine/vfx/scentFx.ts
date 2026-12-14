import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import {
  bloodTrailsMutable,
  foodsMutable,
  localEngineMutable,
  migrationZoneMutable,
  nestsMutable,
} from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { IWorldMathEngine } from "../wasmBridge";
import { floatingOrigin } from "../floatingOrigin";

const SCENT_DURATION = 6.5;
const MAX_BEACONS = 64;
const MAX_WATER_BEACONS = 3;
const WATER_SCAN_RADII = [18, 36, 60, 90, 125, 165];
const WATER_SCAN_ANGLES = 16;
const WATER_MIN_SEP_SQ = 35 * 35;

function createBeaconInstanced(
  geom: THREE.BufferGeometry,
  mat: THREE.Material,
  capacity = MAX_BEACONS,
): THREE.InstancedMesh {
  const inst = new THREE.InstancedMesh(geom, mat, capacity);
  inst.count = 0;
  inst.frustumCulled = false;
  inst.visible = false;
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return inst;
}

function commitRange(inst: THREE.InstancedMesh, count: number): void {
  inst.count = count;
  inst.visible = count > 0;
  if (count > 0) {
    inst.instanceMatrix.clearUpdateRanges();
    inst.instanceMatrix.addUpdateRange(0, count * 16);
    inst.instanceMatrix.needsUpdate = true;
  }
}

export class ScentFxManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;

  private readonly pulseRing: THREE.Mesh;
  private readonly waterGroup = new THREE.Group();
  private readonly oasisMesh: THREE.Mesh;
  private readonly highlandMesh: THREE.Mesh;
  private readonly ringGeom = new THREE.RingGeometry(0.92, 1.0, 48);
  private readonly ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  private readonly waterGeom = new THREE.CylinderGeometry(1.2, 1.2, 48, 12);
  private readonly waterMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  private readonly foodGeom = new THREE.CylinderGeometry(0.55, 0.55, 32, 10);
  private readonly meatMat = new THREE.MeshBasicMaterial({
    color: 0xf04545,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  private readonly plantMat = new THREE.MeshBasicMaterial({
    color: 0x4ade80,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  private readonly bloodGeom = new THREE.CylinderGeometry(0.25, 0.25, 6.8, 8);
  private readonly bloodMat = new THREE.MeshBasicMaterial({
    color: 0xf02e2e,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  private readonly nestMat = new THREE.MeshBasicMaterial({
    color: 0xfb923c,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  private readonly migMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  private readonly migrationMesh: THREE.Mesh;

  private readonly meatInst: THREE.InstancedMesh;
  private readonly plantInst: THREE.InstancedMesh;
  private readonly bloodInst: THREE.InstancedMesh;
  private readonly nestInst: THREE.InstancedMesh;
  private readonly infiniteWaterInst: THREE.InstancedMesh;
  private readonly infiniteWaterPoints: Array<{ x: number; z: number }> = [];
  private readonly foodGroundY = new Map<string, number>();
  private readonly bloodGroundY = new Map<string, number>();
  private readonly mat4 = new THREE.Matrix4();

  private wasActive = false;
  private lastFoodsVer = -1;
  private lastBloodVer = -1;
  private lastNestsVer = -1;
  private lastWaterScanX = 99999;
  private lastWaterScanZ = 99999;
  private waterOriginDirty = true;

  constructor(scene: THREE.Scene, math: IWorldMathEngine) {
    this.scene = scene;
    this.math = math;

    this.pulseRing = new THREE.Mesh(this.ringGeom, this.ringMat);
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.pulseRing.visible = false;
    this.scene.add(this.pulseRing);

    this.oasisMesh = new THREE.Mesh(this.waterGeom, this.waterMat);
    this.highlandMesh = new THREE.Mesh(this.waterGeom, this.waterMat);
    this.waterGroup.add(this.oasisMesh, this.highlandMesh);
    this.waterGroup.visible = false;
    this.scene.add(this.waterGroup);
    this.syncWaterGroupPositions();

    this.meatInst = createBeaconInstanced(this.foodGeom, this.meatMat);
    this.plantInst = createBeaconInstanced(this.foodGeom, this.plantMat);
    this.bloodInst = createBeaconInstanced(this.bloodGeom, this.bloodMat);
    this.nestInst = createBeaconInstanced(this.foodGeom, this.nestMat, 32);
    this.migrationMesh = new THREE.Mesh(this.waterGeom, this.migMat);
    this.migrationMesh.visible = false;
    this.infiniteWaterInst = createBeaconInstanced(
      this.waterGeom,
      this.waterMat,
      MAX_WATER_BEACONS,
    );
    this.scene.add(
      this.meatInst,
      this.plantInst,
      this.bloodInst,
      this.nestInst,
      this.migrationMesh,
      this.infiniteWaterInst,
    );
  }

  private syncWaterGroupPositions(): void {
    this.oasisMesh.position.set(
      WORLD_CONFIG.oasisX - floatingOrigin.originX,
      24,
      WORLD_CONFIG.oasisZ - floatingOrigin.originZ,
    );
    this.highlandMesh.position.set(
      WORLD_CONFIG.highlandLakeX - floatingOrigin.originX,
      24,
      WORLD_CONFIG.highlandLakeZ - floatingOrigin.originZ,
    );
  }

  public invalidateOrigin(): void {
    this.lastFoodsVer = -1;
    this.lastBloodVer = -1;
    this.lastNestsVer = -1;
    this.waterOriginDirty = true;
    this.syncWaterGroupPositions();
  }

  private scanInfiniteWater(px: number, pz: number): void {
    this.infiniteWaterPoints.length = 0;
    this.lastWaterScanX = px;
    this.lastWaterScanZ = pz;

    if (typeof this.math.find_nearest_water_points === "function") {
      const packed = this.math.find_nearest_water_points(px, pz, MAX_WATER_BEACONS);
      for (let i = 0; i + 1 < packed.length; i += 2) {
        this.infiniteWaterPoints.push({ x: packed[i], z: packed[i + 1] });
      }
      return;
    }

    for (let rIdx = 0; rIdx < WATER_SCAN_RADII.length; rIdx++) {
      const r = WATER_SCAN_RADII[rIdx];
      const angleOffset = (rIdx % 2) * (Math.PI / WATER_SCAN_ANGLES);
      for (let a = 0; a < WATER_SCAN_ANGLES; a++) {
        const ang = (a / WATER_SCAN_ANGLES) * Math.PI * 2 + angleOffset;
        const wx = px + Math.cos(ang) * r;
        const wz = pz + Math.sin(ang) * r;
        if (!this.math.is_under_water(wx, wz)) continue;

        let tooClose = false;
        for (const existing of this.infiniteWaterPoints) {
          const dx = wx - existing.x;
          const dz = wz - existing.z;
          if (dx * dx + dz * dz < WATER_MIN_SEP_SQ) {
            tooClose = true;
            break;
          }
        }
        if (tooClose) continue;

        this.infiniteWaterPoints.push({ x: wx, z: wz });
        if (this.infiniteWaterPoints.length >= MAX_WATER_BEACONS) return;
      }
    }
  }

  public update(
    _dt: number,
    playerPos: THREE.Vector3,
    scentRemaining: number,
  ): void {
    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    const active = scentRemaining > 0;
    this.pulseRing.visible = active;
    this.waterGroup.visible = active && !WORLD_CONFIG.infiniteWorld;

    if (!active) {
      if (this.wasActive) {
        this.meatInst.visible = false;
        this.plantInst.visible = false;
        this.bloodInst.visible = false;
        this.nestInst.visible = false;
        this.migrationMesh.visible = false;
        this.infiniteWaterInst.visible = false;
        this.wasActive = false;
      }
      return;
    }

    const progress = Math.max(
      0,
      Math.min(1, 1 - scentRemaining / SCENT_DURATION),
    );
    const radius = 3 + ((progress * 2.5) % 1) * 75;
    this.pulseRing.position.set(playerPos.x - ox, playerPos.y + 0.35, playerPos.z - oz);
    this.pulseRing.scale.set(radius, radius, 1);

    const justActivated = !this.wasActive;
    this.wasActive = true;

    if (WORLD_CONFIG.infiniteWorld) {
      const movedFar =
        Math.hypot(
          playerPos.x - this.lastWaterScanX,
          playerPos.z - this.lastWaterScanZ,
        ) > 24;
      if (justActivated || movedFar) {
        this.scanInfiniteWater(playerPos.x, playerPos.z);
        this.waterOriginDirty = true;
      }
      if (this.waterOriginDirty) {
        this.waterOriginDirty = false;
        for (let i = 0; i < this.infiniteWaterPoints.length; i++) {
          const p = this.infiniteWaterPoints[i];
          this.mat4.makeTranslation(p.x - ox, 24, p.z - oz);
          this.infiniteWaterInst.setMatrixAt(i, this.mat4);
        }
        commitRange(this.infiniteWaterInst, this.infiniteWaterPoints.length);
      } else if (justActivated) {
        this.infiniteWaterInst.visible = this.infiniteWaterInst.count > 0;
      }
    }

    if (localEngineMutable.foodsVersion !== this.lastFoodsVer) {
      this.lastFoodsVer = localEngineMutable.foodsVersion;
      for (const id of this.foodGroundY.keys()) {
        const f = foodsMutable[id];
        if (!f || f.amount <= 0) this.foodGroundY.delete(id);
      }

      let meatCount = 0;
      let plantCount = 0;
      for (const id in foodsMutable) {
        const f = foodsMutable[id];
        if (!f || f.amount <= 0) continue;

        let y = this.foodGroundY.get(id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(f.x, f.z);
          this.foodGroundY.set(id, y);
        }
        this.mat4.makeTranslation(f.x - ox, y + 16, f.z - oz);
        if (f.type === "meat") {
          if (meatCount < MAX_BEACONS) {
            this.meatInst.setMatrixAt(meatCount++, this.mat4);
          }
        } else if (plantCount < MAX_BEACONS) {
          this.plantInst.setMatrixAt(plantCount++, this.mat4);
        }
      }
      commitRange(this.meatInst, meatCount);
      commitRange(this.plantInst, plantCount);
    } else if (justActivated) {
      this.meatInst.visible = this.meatInst.count > 0;
      this.plantInst.visible = this.plantInst.count > 0;
    }

    if (localEngineMutable.bloodVersion !== this.lastBloodVer) {
      this.lastBloodVer = localEngineMutable.bloodVersion;
      if (this.bloodGroundY.size > MAX_BEACONS * 2) {
        this.bloodGroundY.clear();
      }

      let bloodCount = 0;
      for (
        let i = 0;
        i < bloodTrailsMutable.length && bloodCount < MAX_BEACONS;
        i++
      ) {
        const bt = bloodTrailsMutable[i];
        let y = this.bloodGroundY.get(bt.id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(bt.x, bt.z);
          this.bloodGroundY.set(bt.id, y);
        }
        this.mat4.makeTranslation(bt.x - ox, y + 3.4, bt.z - oz);
        this.bloodInst.setMatrixAt(bloodCount++, this.mat4);
      }
      commitRange(this.bloodInst, bloodCount);
    } else if (justActivated) {
      this.bloodInst.visible = this.bloodInst.count > 0;
    }

    if (localEngineMutable.nestsVersion !== this.lastNestsVer) {
      this.lastNestsVer = localEngineMutable.nestsVersion;
      const myId = useGameStore.getState().myId;
      let nestCount = 0;
      for (const id in nestsMutable) {
        if (nestCount >= 32) break;
        const n = nestsMutable[id];
        if (!n || n.ownerId === myId || !n.eggs || n.eggs.length === 0) continue;
        const y = this.math.get_mesh_terrain_height(n.x, n.z);
        this.mat4.makeTranslation(n.x - ox, y + 16, n.z - oz);
        this.nestInst.setMatrixAt(nestCount++, this.mat4);
      }
      commitRange(this.nestInst, nestCount);
    } else if (justActivated) {
      this.nestInst.visible = this.nestInst.count > 0;
    }

    const mz = migrationZoneMutable.value;
    if (mz && mz.active) {
      const dxM = mz.x - playerPos.x;
      const dzM = mz.z - playerPos.z;
      if (dxM * dxM + dzM * dzM <= 450 * 450) {
        this.migrationMesh.visible = true;
        this.migrationMesh.position.set(mz.x - ox, 24, mz.z - oz);
      } else {
        this.migrationMesh.visible = false;
      }
    } else {
      this.migrationMesh.visible = false;
    }
  }

  public sweepStaleCaches(): void {
    for (const id of this.foodGroundY.keys()) {
      if (!foodsMutable[id]) this.foodGroundY.delete(id);
    }
    if (this.bloodGroundY.size > 0) {
      const activeBlood = new Set<string>();
      for (const b of bloodTrailsMutable) activeBlood.add(b.id);
      for (const id of this.bloodGroundY.keys()) {
        if (!activeBlood.has(id)) this.bloodGroundY.delete(id);
      }
    }
  }

  public dispose(): void {
    this.scene.remove(
      this.pulseRing,
      this.waterGroup,
      this.meatInst,
      this.plantInst,
      this.bloodInst,
      this.nestInst,
      this.migrationMesh,
      this.infiniteWaterInst,
    );
    this.ringGeom.dispose();
    this.ringMat.dispose();
    this.waterGeom.dispose();
    this.waterMat.dispose();
    this.foodGeom.dispose();
    this.meatMat.dispose();
    this.plantMat.dispose();
    this.bloodGeom.dispose();
    this.bloodMat.dispose();
    this.nestMat.dispose();
    this.migMat.dispose();
  }
}
