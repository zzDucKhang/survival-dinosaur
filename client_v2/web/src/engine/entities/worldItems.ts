import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import envManifest from "../../../../shared/env_manifest.json";
import {
  bloodTrailsMutable,
  foodsMutable,
  localEngineMutable,
} from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  disposeUnusedStandardMaps,
  simplifyGeometryCached,
} from "../world/meshSimplify";
import { bindShadowMaterial } from "../world/shadowCascades";

const MAX_BUSHES = 64;
const MAX_MEATS = 64;
const MAX_BLOOD = 64;

const BERRY_OFFSETS = [
  new THREE.Vector3(0.32, 0.72, 0.18),
  new THREE.Vector3(-0.28, 0.68, 0.25),
  new THREE.Vector3(0.08, 0.85, -0.24),
  new THREE.Vector3(-0.18, 0.62, -0.32),
];

function commitInstancedMatrices(inst: THREE.InstancedMesh, count: number): void {
  inst.count = count;
  if (count > 0) {
    inst.instanceMatrix.clearUpdateRanges();
    inst.instanceMatrix.addUpdateRange(0, count * 16);
    inst.instanceMatrix.needsUpdate = true;
  }
}

export class WorldItemsManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly bushInsts: THREE.InstancedMesh[] = [];
  private readonly bushFallbackInst: THREE.InstancedMesh;
  private readonly berryInst: THREE.InstancedMesh;
  private readonly meatInst: THREE.InstancedMesh;
  private readonly boneInst: THREE.InstancedMesh;
  private readonly bloodInst: THREE.InstancedMesh;
  private readonly foodGroundY = new Map<string, number>();
  private readonly bloodGroundY = new Map<string, number>();
  private readonly dummy = new THREE.Object3D();
  private wpLastX = Number.NaN;
  private wpLastZ = Number.NaN;
  private wpGroundY = 0;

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

  private disposed = false;
  private lastFoodsVer = -1;
  private lastBloodVer = -1;
  private lastCullX = 99999;
  private lastCullZ = 99999;
  private lastHasFern = false;

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
  ) {
    this.scene = scene;
    this.math = math;

    const bushFallbackGeom = new THREE.DodecahedronGeometry(0.95, 0);
    bushFallbackGeom.translate(0, 0.45, 0);
    const bushFallbackMat = new THREE.MeshLambertMaterial({ color: 0x2f6b36 });
    this.bushFallbackInst = new THREE.InstancedMesh(
      bushFallbackGeom,
      bushFallbackMat,
      MAX_BUSHES,
    );
    this.bushFallbackInst.count = 0;
    this.bushFallbackInst.frustumCulled = false;
    this.bushFallbackInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const berryGeom = new THREE.SphereGeometry(0.18, 7, 6);
    const berryMat = new THREE.MeshLambertMaterial({
      color: 0xeb3847,
      emissive: 0x470a0d,
    });
    this.berryInst = new THREE.InstancedMesh(
      berryGeom,
      berryMat,
      MAX_BUSHES * BERRY_OFFSETS.length,
    );
    this.berryInst.count = 0;
    this.berryInst.frustumCulled = false;
    this.berryInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const meatGeom = new THREE.SphereGeometry(0.78, 10, 8);
    const meatMat = new THREE.MeshLambertMaterial({ color: 0xad1a1c });
    this.meatInst = new THREE.InstancedMesh(meatGeom, meatMat, MAX_MEATS * 2);
    this.meatInst.count = 0;
    this.meatInst.frustumCulled = false;
    this.meatInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const boneGeom = new THREE.CylinderGeometry(0.14, 0.14, 1.85, 8);
    const boneMat = new THREE.MeshLambertMaterial({ color: 0xebe3cf });
    this.boneInst = new THREE.InstancedMesh(boneGeom, boneMat, MAX_MEATS);
    this.boneInst.count = 0;
    this.boneInst.frustumCulled = false;
    this.boneInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    bindShadowMaterial([bushFallbackMat, berryMat, meatMat, boneMat]);

    const bloodGeom = new THREE.CircleGeometry(0.72, 12);
    bloodGeom.rotateX(-Math.PI / 2);
    const bloodMat = new THREE.MeshBasicMaterial({
      color: 0x991414,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
    });
    this.bloodInst = new THREE.InstancedMesh(bloodGeom, bloodMat, MAX_BLOOD);
    this.bloodInst.count = 0;
    this.bloodInst.frustumCulled = false;
    this.bloodInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    scene.add(
      this.bushFallbackInst,
      this.berryInst,
      this.meatInst,
      this.boneInst,
      this.bloodInst,
    );

    const pillar = new THREE.Mesh(this.wpPillarGeom, this.wpPillarMat);
    pillar.position.y = 42;
    this.wpRing = new THREE.Mesh(this.wpRingGeom, this.wpRingMat);
    this.wpRing.rotation.x = -Math.PI / 2;
    this.wpRing.position.y = 0.45;
    this.wpRoot.add(pillar, this.wpRing);
    this.wpRoot.visible = false;
    this.scene.add(this.wpRoot);

    void this.loadFernModel(loader);
  }

  private async loadFernModel(loader: GLTFLoader): Promise<void> {
    try {
      const gltf = await loader.loadAsync(`/${envManifest.fern}`);
      if (this.disposed) return;
      gltf.scene.updateMatrixWorld(true);

      const meshes: THREE.Mesh[] = [];
      gltf.scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.geometry) {
          meshes.push(obj);
        }
      });

      for (let i = 0; i < meshes.length; i++) {
        const obj = meshes[i];
        const srcMat = Array.isArray(obj.material)
          ? obj.material[0]
          : obj.material;
        const std = srcMat as THREE.MeshStandardMaterial;

        const baseGeom = obj.geometry.clone();
        baseGeom.applyMatrix4(obj.matrixWorld);
        baseGeom.computeBoundingBox();
        if (baseGeom.boundingBox) {
          const b = baseGeom.boundingBox;
          baseGeom.translate(
            -(b.min.x + b.max.x) * 0.5,
            -b.min.y,
            -(b.min.z + b.max.z) * 0.5,
          );
        }
        baseGeom.deleteAttribute("tangent");
        baseGeom.scale(2.1, 2.1, 2.1);
        baseGeom.translate(0, -0.08, 0);

        const optGeom = await simplifyGeometryCached(
          this.math,
          baseGeom,
          `${envManifest.fern}:food:${i}:1500:v3`,
          1500,
          true,
        );
        if (optGeom !== baseGeom) baseGeom.dispose();

        if (this.disposed) {
          optGeom.dispose();
          disposeUnusedStandardMaps(obj.material);
          obj.geometry.dispose();
          return;
        }

        const map = std.map ?? null;
        if (map) map.anisotropy = 1;
        const mat = new THREE.MeshLambertMaterial({
          color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
          map,
          side: THREE.DoubleSide,
        });
        if (map) {
          mat.alphaTest = 0.42;
          mat.transparent = false;
        }
        bindShadowMaterial(mat);

        const inst = new THREE.InstancedMesh(optGeom, mat, MAX_BUSHES);
        inst.count = 0;
        inst.frustumCulled = false;
        inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.scene.add(inst);
        this.bushInsts.push(inst);

        disposeUnusedStandardMaps(obj.material);
        obj.geometry.dispose();
      }

      if (this.bushInsts.length > 0) {
        this.bushFallbackInst.visible = false;
      }
    } catch {
      // Dùng khối bụi cây fallback nếu thiếu model fern
    }
  }

  public update(
    dt: number,
    playerPos: THREE.Vector3,
    effectiveFogEnd: number,
    waypoint: MapWaypoint | null,
  ): void {
    const cullSq = Math.pow(Math.min(190, effectiveFogEnd + 18), 2);
    const hasFern = this.bushInsts.length > 0;
    const dummy = this.dummy;
    const dxCull = playerPos.x - this.lastCullX;
    const dzCull = playerPos.z - this.lastCullZ;
    const movedFar = dxCull * dxCull + dzCull * dzCull > 144;

    const foodsDirty =
      localEngineMutable.foodsVersion !== this.lastFoodsVer ||
      movedFar ||
      hasFern !== this.lastHasFern;
    const bloodDirty =
      localEngineMutable.bloodVersion !== this.lastBloodVer || movedFar;

    if (foodsDirty) {
      this.lastFoodsVer = localEngineMutable.foodsVersion;
      this.lastHasFern = hasFern;

      for (const id of this.foodGroundY.keys()) {
        const f = foodsMutable[id];
        if (!f || f.amount <= 0) {
          this.foodGroundY.delete(id);
        }
      }

      let bushCount = 0;
      let berryCount = 0;
      let meatCount = 0;
      let boneCount = 0;

      for (const id in foodsMutable) {
        const f = foodsMutable[id];
        if (!f || f.amount <= 0) continue;
        const dx = f.x - playerPos.x;
        const dz = f.z - playerPos.z;
        if (dx * dx + dz * dz > cullSq) continue;

        let y = this.foodGroundY.get(id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(f.x, f.z);
          this.foodGroundY.set(id, y);
        }
        const ratio = Math.max(0.25, f.amount / Math.max(1, f.maxAmount));

        if (f.type === "plant") {
          if (bushCount >= MAX_BUSHES) continue;
          dummy.position.set(f.x, y, f.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(ratio);
          dummy.updateMatrix();
          if (hasFern) {
            for (const inst of this.bushInsts) {
              inst.setMatrixAt(bushCount, dummy.matrix);
            }
          } else {
            this.bushFallbackInst.setMatrixAt(bushCount, dummy.matrix);
          }
          bushCount++;

          for (let b = 0; b < BERRY_OFFSETS.length; b++) {
            const off = BERRY_OFFSETS[b];
            dummy.position.set(
              f.x + off.x * ratio,
              y + off.y * ratio,
              f.z + off.z * ratio,
            );
            dummy.rotation.set(0, 0, 0);
            dummy.scale.setScalar(ratio);
            dummy.updateMatrix();
            this.berryInst.setMatrixAt(berryCount++, dummy.matrix);
          }
        } else {
          if (boneCount >= MAX_MEATS) continue;
          dummy.position.set(f.x, y + 0.35 * ratio, f.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1.25 * ratio, 0.65 * ratio, 0.95 * ratio);
          dummy.updateMatrix();
          this.meatInst.setMatrixAt(meatCount++, dummy.matrix);

          dummy.position.set(
            f.x + 0.55 * ratio,
            y + 0.24 * ratio,
            f.z + 0.28 * ratio,
          );
          dummy.scale.set(0.75 * ratio, 0.5 * ratio, 0.65 * ratio);
          dummy.updateMatrix();
          this.meatInst.setMatrixAt(meatCount++, dummy.matrix);

          dummy.position.set(f.x - 0.15 * ratio, y + 0.42 * ratio, f.z);
          dummy.rotation.set(0.3, 0.4, Math.PI / 2);
          dummy.scale.setScalar(ratio);
          dummy.updateMatrix();
          this.boneInst.setMatrixAt(boneCount++, dummy.matrix);
        }
      }

      if (hasFern) {
        for (const inst of this.bushInsts) {
          commitInstancedMatrices(inst, bushCount);
        }
        this.bushFallbackInst.count = 0;
      } else {
        commitInstancedMatrices(this.bushFallbackInst, bushCount);
      }
      commitInstancedMatrices(this.berryInst, berryCount);
      commitInstancedMatrices(this.meatInst, meatCount);
      commitInstancedMatrices(this.boneInst, boneCount);
    }

    if (bloodDirty) {
      this.lastBloodVer = localEngineMutable.bloodVersion;
      let bloodCount = 0;
      if (this.bloodGroundY.size > MAX_BLOOD * 2) {
        this.bloodGroundY.clear();
      }
      for (
        let i = 0;
        i < bloodTrailsMutable.length && bloodCount < MAX_BLOOD;
        i++
      ) {
        const bt = bloodTrailsMutable[i];
        const dx = bt.x - playerPos.x;
        const dz = bt.z - playerPos.z;
        if (dx * dx + dz * dz > cullSq) continue;
        let y = this.bloodGroundY.get(bt.id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(bt.x, bt.z) + 0.08;
          this.bloodGroundY.set(bt.id, y);
        }
        dummy.position.set(bt.x, y, bt.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        this.bloodInst.setMatrixAt(bloodCount++, dummy.matrix);
      }
      commitInstancedMatrices(this.bloodInst, bloodCount);
    }

    if (movedFar) {
      this.lastCullX = playerPos.x;
      this.lastCullZ = playerPos.z;
    }

    if (waypoint) {
      if (waypoint.x !== this.wpLastX || waypoint.z !== this.wpLastZ) {
        this.wpLastX = waypoint.x;
        this.wpLastZ = waypoint.z;
        this.wpGroundY = this.math.get_mesh_terrain_height(
          waypoint.x,
          waypoint.z,
        );
        this.wpRoot.position.set(waypoint.x, this.wpGroundY, waypoint.z);
      }
      this.wpRoot.visible = true;
      this.wpRing.rotation.z += dt * 1.8;
    } else {
      this.wpRoot.visible = false;
    }
  }

  public dispose(): void {
    this.disposed = true;
    const allInst: THREE.InstancedMesh[] = [
      this.bushFallbackInst,
      this.berryInst,
      this.meatInst,
      this.boneInst,
      this.bloodInst,
      ...this.bushInsts,
    ];
    for (const m of allInst) {
      this.scene.remove(m);
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.bushInsts.length = 0;
    this.scene.remove(this.wpRoot);
    this.wpPillarGeom.dispose();
    this.wpPillarMat.dispose();
    this.wpRingGeom.dispose();
    this.wpRingMat.dispose();
  }
}