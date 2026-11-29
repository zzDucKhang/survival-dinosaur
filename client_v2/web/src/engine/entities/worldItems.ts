import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import envManifest from "../../../../shared/env_manifest.json";
import { bloodTrailsMutable, foodsMutable } from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";

const BERRY_OFFSETS = [
  new THREE.Vector3(0.32, 0.72, 0.18),
  new THREE.Vector3(-0.28, 0.68, 0.25),
  new THREE.Vector3(0.08, 0.85, -0.24),
  new THREE.Vector3(-0.18, 0.62, -0.32),
];

export class WorldItemsManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;

  // Shared geometries & materials (zero VRAM leak)
  private readonly meatGeom = new THREE.SphereGeometry(0.78, 12, 10);
  private readonly meatMat = new THREE.MeshStandardMaterial({
    color: 0xad1a1c,
    roughness: 0.55,
  });
  private readonly boneGeom = new THREE.CylinderGeometry(0.14, 0.14, 1.85, 8);
  private readonly boneMat = new THREE.MeshStandardMaterial({
    color: 0xebe3cf,
    roughness: 0.78,
  });
  private readonly berryGeom = new THREE.SphereGeometry(0.18, 8, 8);
  private readonly berryMat = new THREE.MeshStandardMaterial({
    color: 0xeb3847,
    emissive: 0x470a0d,
    roughness: 0.32,
  });
  private readonly bushFallbackGeom = new THREE.DodecahedronGeometry(0.95, 0);
  private readonly bushFallbackMat = new THREE.MeshStandardMaterial({
    color: 0x2f6b36,
    roughness: 0.9,
  });
  private readonly bloodGeom = new THREE.CircleGeometry(0.72, 14);
  private readonly bloodMat = new THREE.MeshBasicMaterial({
    color: 0x991414,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });

  // Waypoint beacon
  private readonly wpRoot = new THREE.Group();
  private readonly wpRing: THREE.Mesh;
  private readonly wpPillarGeom = new THREE.CylinderGeometry(0.65, 0.65, 84, 12);
  private readonly wpPillarMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  private readonly wpRingGeom = new THREE.RingGeometry(2.1, 2.9, 28);
  private readonly wpRingMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  private fernTemplate: THREE.Object3D | null = null;
  private readonly foodMap = new Map<
    string,
    { obj: THREE.Group; x: number; z: number }
  >();
  private readonly bloodMap = new Map<
    string,
    { mesh: THREE.Mesh; x: number; z: number }
  >();

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
  ) {
    this.scene = scene;
    this.math = math;

    // Cột sáng Waypoint (tạo sẵn 1 lần, chỉ bật/tắt visible)
    const pillar = new THREE.Mesh(this.wpPillarGeom, this.wpPillarMat);
    pillar.position.y = 42;
    this.wpRing = new THREE.Mesh(this.wpRingGeom, this.wpRingMat);
    this.wpRing.rotation.x = -Math.PI / 2;
    this.wpRing.position.y = 0.45;
    this.wpRoot.add(pillar, this.wpRing);
    this.wpRoot.visible = false;
    this.scene.add(this.wpRoot);

    void loader
      .loadAsync(`/${envManifest.fern}`)
      .then((gltf) => {
        gltf.scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
            if (obj.material.map) {
              obj.material.alphaTest = 0.44;
              obj.material.transparent = false;
              obj.material.side = THREE.DoubleSide;
            }
            obj.material.roughness = 0.9;
          }
        });
        this.fernTemplate = gltf.scene;
      })
      .catch(() => {
        // Dùng khối bụi cây fallback nếu thiếu model fern
      });
  }

  private createMeatCarcass(): THREE.Group {
    const group = new THREE.Group();
    const main = new THREE.Mesh(this.meatGeom, this.meatMat);
    main.position.set(0, 0.35, 0);
    main.scale.set(1.25, 0.65, 0.95);

    const side = new THREE.Mesh(this.meatGeom, this.meatMat);
    side.position.set(0.55, 0.24, 0.28);
    side.scale.set(0.75, 0.5, 0.65);

    const bone = new THREE.Mesh(this.boneGeom, this.boneMat);
    bone.position.set(-0.15, 0.42, 0);
    bone.rotation.set(0.3, 0.4, Math.PI / 2);

    group.add(main, side, bone);
    return group;
  }

  private createBerryBush(): THREE.Group {
    const group = new THREE.Group();
    if (this.fernTemplate) {
      const fern = this.fernTemplate.clone();
      fern.position.y = -0.05;
      fern.scale.setScalar(2.1);
      group.add(fern);
    } else {
      const fallback = new THREE.Mesh(
        this.bushFallbackGeom,
        this.bushFallbackMat,
      );
      fallback.position.y = 0.45;
      group.add(fallback);
    }

    for (const off of BERRY_OFFSETS) {
      const b = new THREE.Mesh(this.berryGeom, this.berryMat);
      b.position.copy(off);
      group.add(b);
    }
    return group;
  }

  public update(
    dt: number,
    playerPos: THREE.Vector3,
    effectiveFogEnd: number,
    waypoint: MapWaypoint | null,
  ): void {
    const cullSq = Math.pow(Math.min(190, effectiveFogEnd + 18), 2);

    // 1. Đồng bộ thức ăn (thịt & bụi quả)
    for (const [id, item] of this.foodMap) {
      const f = foodsMutable[id];
      if (!f || f.amount <= 0) {
        this.scene.remove(item.obj);
        this.foodMap.delete(id);
      }
    }
    for (const id in foodsMutable) {
      const f = foodsMutable[id];
      if (!f || f.amount <= 0) continue;
      const ratio = Math.max(0.25, f.amount / Math.max(1, f.maxAmount));
      let entry = this.foodMap.get(id);
      if (!entry) {
        const obj =
          f.type === "meat"
            ? this.createMeatCarcass()
            : this.createBerryBush();
        const y = this.math.get_mesh_terrain_height(f.x, f.z);
        obj.position.set(f.x, y, f.z);
        this.scene.add(obj);
        entry = { obj, x: f.x, z: f.z };
        this.foodMap.set(id, entry);
      }
      entry.obj.scale.setScalar(ratio);
      const dx = entry.x - playerPos.x;
      const dz = entry.z - playerPos.z;
      entry.obj.visible = dx * dx + dz * dz <= cullSq;
    }

    // 2. Đồng bộ vệt máu dưới đất
    const activeBlood = new Set<string>();
    for (let i = 0; i < bloodTrailsMutable.length; i++) {
      const bt = bloodTrailsMutable[i];
      activeBlood.add(bt.id);
      let entry = this.bloodMap.get(bt.id);
      if (!entry) {
        const mesh = new THREE.Mesh(this.bloodGeom, this.bloodMat);
        const y = this.math.get_mesh_terrain_height(bt.x, bt.z) + 0.08;
        mesh.position.set(bt.x, y, bt.z);
        mesh.rotation.x = -Math.PI / 2;
        this.scene.add(mesh);
        entry = { mesh, x: bt.x, z: bt.z };
        this.bloodMap.set(bt.id, entry);
      }
      const dx = entry.x - playerPos.x;
      const dz = entry.z - playerPos.z;
      entry.mesh.visible = dx * dx + dz * dz <= cullSq;
    }
    for (const [id, entry] of this.bloodMap) {
      if (!activeBlood.has(id)) {
        this.scene.remove(entry.mesh);
        this.bloodMap.delete(id);
      }
    }

    // 3. Cột sáng điểm ghim bản đồ (Waypoint)
    if (waypoint) {
      const y = this.math.get_mesh_terrain_height(waypoint.x, waypoint.z);
      this.wpRoot.position.set(waypoint.x, y, waypoint.z);
      this.wpRoot.visible = true;
      this.wpRing.rotation.z += dt * 1.8;
    } else {
      this.wpRoot.visible = false;
    }
  }

  public dispose(): void {
    for (const item of this.foodMap.values()) this.scene.remove(item.obj);
    for (const item of this.bloodMap.values()) this.scene.remove(item.mesh);
    this.foodMap.clear();
    this.bloodMap.clear();
    this.scene.remove(this.wpRoot);
    this.meatGeom.dispose();
    this.meatMat.dispose();
    this.boneGeom.dispose();
    this.boneMat.dispose();
    this.berryGeom.dispose();
    this.berryMat.dispose();
    this.bushFallbackGeom.dispose();
    this.bushFallbackMat.dispose();
    this.bloodGeom.dispose();
    this.bloodMat.dispose();
    this.wpPillarGeom.dispose();
    this.wpPillarMat.dispose();
    this.wpRingGeom.dispose();
    this.wpRingMat.dispose();
  }
}