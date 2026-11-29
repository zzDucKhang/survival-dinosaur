import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import { bloodTrailsMutable, foodsMutable } from "../../store/mutableCache";
import type { IWorldMathEngine } from "../wasmBridge";

const SCENT_DURATION = 6.5;

export class ScentFxManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;

  private readonly pulseRing: THREE.Mesh;
  private readonly waterGroup = new THREE.Group();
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

  private readonly foodBeacons = new Map<string, THREE.Mesh>();
  private readonly bloodBeacons = new Map<string, THREE.Mesh>();
  private wasActive = false;
  private refreshTimer = 0;

  constructor(scene: THREE.Scene, math: IWorldMathEngine) {
    this.scene = scene;
    this.math = math;

    this.pulseRing = new THREE.Mesh(this.ringGeom, this.ringMat);
    this.pulseRing.rotation.x = -Math.PI / 2;
    this.pulseRing.visible = false;
    this.scene.add(this.pulseRing);

    const oasis = new THREE.Mesh(this.waterGeom, this.waterMat);
    oasis.position.set(WORLD_CONFIG.oasisX, 24, WORLD_CONFIG.oasisZ);
    const highland = new THREE.Mesh(this.waterGeom, this.waterMat);
    highland.position.set(
      WORLD_CONFIG.highlandLakeX,
      24,
      WORLD_CONFIG.highlandLakeZ,
    );
    this.waterGroup.add(oasis, highland);
    this.waterGroup.visible = false;
    this.scene.add(this.waterGroup);
  }

  public update(
    dt: number,
    playerPos: THREE.Vector3,
    scentRemaining: number,
  ): void {
    const active = scentRemaining > 0;
    this.pulseRing.visible = active;
    this.waterGroup.visible = active;

    if (active) {
      const progress = Math.max(
        0,
        Math.min(1, 1 - scentRemaining / SCENT_DURATION),
      );
      const radius = 3 + ((progress * 2.5) % 1) * 75;
      this.pulseRing.position.set(playerPos.x, playerPos.y + 0.35, playerPos.z);
      this.pulseRing.scale.set(radius, radius, 1);
    }

    if (!active) {
      if (this.wasActive) {
        for (const m of this.foodBeacons.values()) m.visible = false;
        for (const m of this.bloodBeacons.values()) m.visible = false;
        this.wasActive = false;
        this.refreshTimer = 0;
      }
      return;
    }

    this.refreshTimer -= dt;
    if (this.wasActive && this.refreshTimer > 0) return;

    const justActivated = !this.wasActive;
    this.wasActive = true;
    this.refreshTimer = 0.5;

    if (justActivated) {
      for (const m of this.foodBeacons.values()) m.visible = true;
      for (const m of this.bloodBeacons.values()) m.visible = true;
    }

    // 1. Cột mùi thức ăn
    for (const [id, mesh] of this.foodBeacons) {
      const f = foodsMutable[id];
      if (!f || f.amount <= 0) {
        this.scene.remove(mesh);
        this.foodBeacons.delete(id);
      }
    }
    for (const id in foodsMutable) {
      const f = foodsMutable[id];
      if (!f || f.amount <= 0) continue;
      let mesh = this.foodBeacons.get(id);
      if (!mesh) {
        const y = this.math.get_mesh_terrain_height(f.x, f.z);
        mesh = new THREE.Mesh(
          this.foodGeom,
          f.type === "meat" ? this.meatMat : this.plantMat,
        );
        mesh.position.set(f.x, y + 16, f.z);
        this.scene.add(mesh);
        this.foodBeacons.set(id, mesh);
      }
      mesh.visible = true;
    }

    // 2. Cột mùi vệt máu
    const activeBlood = new Set<string>();
    for (let i = 0; i < bloodTrailsMutable.length; i++) {
      const bt = bloodTrailsMutable[i];
      activeBlood.add(bt.id);
      let mesh = this.bloodBeacons.get(bt.id);
      if (!mesh) {
        const y = this.math.get_mesh_terrain_height(bt.x, bt.z);
        mesh = new THREE.Mesh(this.bloodGeom, this.bloodMat);
        mesh.position.set(bt.x, y + 3.4, bt.z);
        this.scene.add(mesh);
        this.bloodBeacons.set(bt.id, mesh);
      }
      mesh.visible = true;
    }
    for (const [id, mesh] of this.bloodBeacons) {
      if (!activeBlood.has(id)) {
        this.scene.remove(mesh);
        this.bloodBeacons.delete(id);
      }
    }
  }

  public dispose(): void {
    this.scene.remove(this.pulseRing, this.waterGroup);
    for (const m of this.foodBeacons.values()) this.scene.remove(m);
    for (const m of this.bloodBeacons.values()) this.scene.remove(m);
    this.foodBeacons.clear();
    this.bloodBeacons.clear();
    this.ringGeom.dispose();
    this.ringMat.dispose();
    this.waterGeom.dispose();
    this.waterMat.dispose();
    this.foodGeom.dispose();
    this.meatMat.dispose();
    this.plantMat.dispose();
    this.bloodGeom.dispose();
    this.bloodMat.dispose();
  }
}