import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import envManifest from "../../../../shared/env_manifest.json";
import {
  bloodTrailsMutable,
  foodsMutable,
  localEngineMutable,
  nestMaterialsMutable,
  nestsMutable,
  wildNestsMutable,
  worldEventsMutable,
  worldTrophiesMutable,
} from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  cloneAsFloat32Geometry,
  disposeUnusedStandardMaps,
  simplifyGeometryCached,
} from "../world/meshSimplify";
import { bindShadowMaterial } from "../world/shadowCascades";
import {
  MAX_BATCH_BUSHES,
  MAX_BATCH_BONES,
  MAX_BATCH_EGGS,
  MAX_BATCH_NESTS,
  MAX_BATCH_NMATS,
  WorldItemBatcher,
} from "./itemBatcher";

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
  private readonly batcher: WorldItemBatcher;
  private readonly bushInsts: THREE.InstancedMesh[] = [];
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

  private readonly relicRoot = new THREE.Group();
  private readonly relicCrystal: THREE.Mesh;
  private readonly relicBeamGeom = new THREE.CylinderGeometry(0.45, 0.9, 64, 12);
  private readonly relicBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  private readonly relicCrystalGeom = new THREE.OctahedronGeometry(1.15, 0);
  private readonly relicCrystalMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    wireframe: false,
  });
  private relicLastX = Number.NaN;
  private relicLastZ = Number.NaN;
  private relicGroundY = 0;

  private disposed = false;
  private lastRenderedFoodsVer = -1;
  private lastRenderedNestsVer = -1;
  private lastRenderedWildNestsVer = -1;
  private lastRenderedTrophiesVer = -1;
  private lastBloodVer = -1;
  private lastOriginHash = "";
  private lastCullX = 99999;
  private lastCullZ = 99999;
  private lastHasFern = false;
  private readonly nestGroundY = new Map<string, number>();
  private readonly nmatGroundY = new Map<string, number>();
  private readonly wildNestGroundY = new Map<string, number>();
  private readonly trophyGroundY = new Map<string, { x: number; z: number; y: number }>();

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
  ) {
    this.scene = scene;
    this.math = math;
    this.batcher = new WorldItemBatcher(scene);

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
    scene.add(this.bloodInst);

    const pillar = new THREE.Mesh(this.wpPillarGeom, this.wpPillarMat);
    pillar.position.y = 42;
    this.wpRing = new THREE.Mesh(this.wpRingGeom, this.wpRingMat);
    this.wpRing.rotation.x = -Math.PI / 2;
    this.wpRing.position.y = 0.45;
    this.wpRoot.add(pillar, this.wpRing);
    this.wpRoot.visible = false;
    this.scene.add(this.wpRoot);

    const relicBeam = new THREE.Mesh(this.relicBeamGeom, this.relicBeamMat);
    relicBeam.position.y = 32;
    this.relicCrystal = new THREE.Mesh(this.relicCrystalGeom, this.relicCrystalMat);
    this.relicCrystal.position.y = 1.65;
    this.relicRoot.add(relicBeam, this.relicCrystal);
    this.relicRoot.visible = false;
    this.scene.add(this.relicRoot);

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
        const srcMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
        const std = srcMat as THREE.MeshStandardMaterial;

        const baseGeom = cloneAsFloat32Geometry(obj.geometry);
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
          `${envManifest.fern}:food:${i}:1500:v6`,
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

        const inst = new THREE.InstancedMesh(optGeom, mat, MAX_BATCH_BUSHES);
        inst.count = 0;
        inst.frustumCulled = false;
        inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.scene.add(inst);
        this.bushInsts.push(inst);

        disposeUnusedStandardMaps(obj.material);
        obj.geometry.dispose();
      }
    } catch {
      // Dùng bụi fallback trong BatchedMesh nếu thiếu model fern
    }
  }

  public invalidateOrigin(): void {
    this.lastRenderedFoodsVer = -1;
    this.lastRenderedNestsVer = -1;
    this.lastRenderedWildNestsVer = -1;
    this.lastRenderedTrophiesVer = -1;
    this.lastBloodVer = -1;
    this.lastOriginHash = "";
    this.wpLastX = Number.NaN;
    this.wpLastZ = Number.NaN;
  }

  public update(
    dt: number,
    playerPos: THREE.Vector3,
    effectiveFogEnd: number,
    waypoint: MapWaypoint | null,
  ): void {
    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    const cullSq = Math.pow(Math.min(190, effectiveFogEnd + 18), 2);
    const hasFern = this.bushInsts.length > 0;
    const dummy = this.dummy;
    const dxCull = playerPos.x - this.lastCullX;
    const dzCull = playerPos.z - this.lastCullZ;
    const movedFar = dxCull * dxCull + dzCull * dzCull > 144;

    const originHash = `${ox}:${oz}`;
    const originChanged = originHash !== this.lastOriginHash;
    if (originChanged) {
      this.lastOriginHash = originHash;
    }

    const foodsDirty =
      localEngineMutable.foodsVersion !== this.lastRenderedFoodsVer ||
      originChanged ||
      movedFar ||
      hasFern !== this.lastHasFern;
    const nestsDirty =
      localEngineMutable.nestsVersion !== this.lastRenderedNestsVer ||
      localEngineMutable.wildNestsVersion !== this.lastRenderedWildNestsVer ||
      localEngineMutable.trophiesVersion !== this.lastRenderedTrophiesVer ||
      originChanged ||
      movedFar;
    const bloodDirty =
      localEngineMutable.bloodVersion !== this.lastBloodVer || originChanged || movedFar;

    if (foodsDirty) {
      this.lastRenderedFoodsVer = localEngineMutable.foodsVersion;
      this.lastHasFern = hasFern;

      for (const id of this.foodGroundY.keys()) {
        const f = foodsMutable[id];
        if (!f || f.amount <= 0) this.foodGroundY.delete(id);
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

        const rx = f.x - ox;
        const rz = f.z - oz;
        if (f.type === "plant") {
          if (bushCount >= MAX_BATCH_BUSHES) continue;
          dummy.position.set(rx, y, rz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(ratio);
          dummy.updateMatrix();
          if (hasFern) {
            for (const inst of this.bushInsts) {
              inst.setMatrixAt(bushCount, dummy.matrix);
            }
          } else {
            this.batcher.setBush(bushCount, dummy.matrix);
          }
          bushCount++;

          for (let b = 0; b < BERRY_OFFSETS.length; b++) {
            const off = BERRY_OFFSETS[b];
            dummy.position.set(
              rx + off.x * ratio,
              y + off.y * ratio,
              rz + off.z * ratio,
            );
            dummy.rotation.set(0, 0, 0);
            dummy.scale.setScalar(ratio);
            dummy.updateMatrix();
            this.batcher.setBerry(berryCount++, dummy.matrix);
          }
        } else {
          if (boneCount >= MAX_BATCH_BONES) continue;
          dummy.position.set(rx, y + 0.35 * ratio, rz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1.25 * ratio, 0.65 * ratio, 0.95 * ratio);
          dummy.updateMatrix();
          this.batcher.setMeat(meatCount++, dummy.matrix);

          dummy.position.set(
            rx + 0.55 * ratio,
            y + 0.24 * ratio,
            rz + 0.28 * ratio,
          );
          dummy.scale.set(0.75 * ratio, 0.5 * ratio, 0.65 * ratio);
          dummy.updateMatrix();
          this.batcher.setMeat(meatCount++, dummy.matrix);

          dummy.position.set(rx - 0.15 * ratio, y + 0.42 * ratio, rz);
          dummy.rotation.set(0.3, 0.4, Math.PI / 2);
          dummy.scale.setScalar(ratio);
          dummy.updateMatrix();
          this.batcher.setBone(boneCount++, dummy.matrix);
        }
      }

      if (hasFern) {
        for (const inst of this.bushInsts) {
          commitInstancedMatrices(inst, bushCount);
        }
        this.batcher.commitCounts(0, berryCount, meatCount, boneCount);
      } else {
        this.batcher.commitCounts(bushCount, berryCount, meatCount, boneCount);
      }
    }

    if (nestsDirty) {
      this.lastRenderedNestsVer = localEngineMutable.nestsVersion;
      this.lastRenderedWildNestsVer = localEngineMutable.wildNestsVersion;
      this.lastRenderedTrophiesVer = localEngineMutable.trophiesVersion;

      for (const key of this.nestGroundY.keys()) {
        if (!nestsMutable[key]) this.nestGroundY.delete(key);
      }
      for (const key of this.nmatGroundY.keys()) {
        if (!nestMaterialsMutable[key]) this.nmatGroundY.delete(key);
      }
      for (const key of this.wildNestGroundY.keys()) {
        if (!wildNestsMutable[key]) this.wildNestGroundY.delete(key);
      }
      for (const key of this.trophyGroundY.keys()) {
        if (!worldTrophiesMutable[key]) this.trophyGroundY.delete(key);
      }

      let nestCount = 0;
      let eggCount = 0;
      let nmatCount = 0;

      for (const id in nestsMutable) {
        if (nestCount >= MAX_BATCH_NESTS) break;
        const n = nestsMutable[id];
        if (!n) continue;
        const dx = n.x - playerPos.x;
        const dz = n.z - playerPos.z;
        if (dx * dx + dz * dz > cullSq) continue;

        let y = this.nestGroundY.get(id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(n.x, n.z);
          this.nestGroundY.set(id, y);
        }
        const rx = n.x - ox;
        const rz = n.z - oz;
        const s = 0.45 + 0.55 * Math.min(1, n.buildPct / 100);
        dummy.position.set(rx, y, rz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        this.batcher.setNest(nestCount++, dummy.matrix);

        if (n.eggs) {
          for (let i = 0; i < n.eggs.length && eggCount < MAX_BATCH_EGGS; i++) {
            const egg = n.eggs[i];
            const ang = (i / Math.max(1, n.eggs.length)) * Math.PI * 2;
            dummy.position.set(rx + Math.cos(ang) * 0.45, y + 0.05, rz + Math.sin(ang) * 0.45);
            dummy.rotation.set(0.12, ang, 0);
            dummy.scale.setScalar(0.85 + 0.15 * (egg.incubatePct / 100));
            dummy.updateMatrix();
            this.batcher.setEgg(eggCount++, dummy.matrix, Boolean(egg.isReady && egg.mutations && egg.mutations.length > 0));
          }
        }
      }

      for (const id in nestMaterialsMutable) {
        if (nmatCount >= MAX_BATCH_NMATS) break;
        const m = nestMaterialsMutable[id];
        if (!m) continue;
        const dx = m.x - playerPos.x;
        const dz = m.z - playerPos.z;
        if (dx * dx + dz * dz > cullSq) continue;

        let y = this.nmatGroundY.get(id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(m.x, m.z);
          this.nmatGroundY.set(id, y);
        }
        dummy.position.set(m.x - ox, y, m.z - oz);
        dummy.rotation.set(0, (m.x + m.z) * 0.5, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        this.batcher.setNestMat(nmatCount++, dummy.matrix, m.kind === "stone");
      }

      for (const id in wildNestsMutable) {
        if (nestCount >= MAX_BATCH_NESTS) break;
        const wn = wildNestsMutable[id];
        if (!wn) continue;
        const dx = wn.x - playerPos.x;
        const dz = wn.z - playerPos.z;
        if (dx * dx + dz * dz > cullSq) continue;

        let y = this.wildNestGroundY.get(id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(wn.x, wn.z);
          this.wildNestGroundY.set(id, y);
        }
        const rx = wn.x - ox;
        const rz = wn.z - oz;
        dummy.position.set(rx, y, rz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1.15 + wn.tier * 0.15);
        dummy.updateMatrix();
        this.batcher.setNest(nestCount++, dummy.matrix);

        for (let i = 0; i < wn.eggCount && eggCount < MAX_BATCH_EGGS; i++) {
          const ang = (i / Math.max(1, wn.eggCount)) * Math.PI * 2;
          dummy.position.set(rx + Math.cos(ang) * 0.55, y + 0.06, rz + Math.sin(ang) * 0.55);
          dummy.rotation.set(0.1, ang, 0);
          dummy.scale.setScalar(1.05);
          dummy.updateMatrix();
          this.batcher.setEgg(eggCount++, dummy.matrix, wn.tier >= 3);
        }
      }

      for (const id in worldTrophiesMutable) {
        if (nmatCount >= MAX_BATCH_NMATS) break;
        const t = worldTrophiesMutable[id];
        if (!t || t.carrierId) continue;
        const dx = t.x - playerPos.x;
        const dz = t.z - playerPos.z;
        if (dx * dx + dz * dz > cullSq) continue;

        const cachedTrophy = this.trophyGroundY.get(id);
        let y: number;
        if (
          cachedTrophy &&
          Math.abs(cachedTrophy.x - t.x) < 0.05 &&
          Math.abs(cachedTrophy.z - t.z) < 0.05
        ) {
          y = cachedTrophy.y;
        } else {
          y = this.math.get_mesh_terrain_height(t.x, t.z);
          this.trophyGroundY.set(id, { x: t.x, z: t.z, y });
        }
        if (t.kind === "stolen_egg" && eggCount < MAX_BATCH_EGGS) {
          dummy.position.set(t.x - ox, y, t.z - oz);
          dummy.rotation.set(0.15, 0, 0);
          dummy.scale.setScalar(1.15);
          dummy.updateMatrix();
          this.batcher.setEgg(eggCount++, dummy.matrix, true);
        } else {
          dummy.position.set(t.x - ox, y + 0.1, t.z - oz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(1.45);
          dummy.updateMatrix();
          this.batcher.setNestMat(nmatCount++, dummy.matrix, t.kind === "skull");
        }
      }

      this.batcher.commitNestCounts(nestCount, eggCount, nmatCount);
    }

    if (bloodDirty) {
      this.lastBloodVer = localEngineMutable.bloodVersion;
      let bloodCount = 0;
      if (this.bloodGroundY.size > MAX_BLOOD * 2) this.bloodGroundY.clear();
      for (let i = 0; i < bloodTrailsMutable.length && bloodCount < MAX_BLOOD; i++) {
        const bt = bloodTrailsMutable[i];
        const dx = bt.x - playerPos.x;
        const dz = bt.z - playerPos.z;
        if (dx * dx + dz * dz > cullSq) continue;
        let y = this.bloodGroundY.get(bt.id);
        if (y === undefined) {
          y = this.math.get_mesh_terrain_height(bt.x, bt.z) + 0.08;
          this.bloodGroundY.set(bt.id, y);
        }
        dummy.position.set(bt.x - ox, y, bt.z - oz);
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
        this.wpGroundY = this.math.get_mesh_terrain_height(waypoint.x, waypoint.z);
        this.wpRoot.position.set(waypoint.x - ox, this.wpGroundY, waypoint.z - oz);
      }
      this.wpRoot.visible = true;
      this.wpRing.rotation.z += dt * 1.8;
    } else {
      this.wpRoot.visible = false;
    }

    if (
      worldEventsMutable.relicActive &&
      worldEventsMutable.relicX !== undefined &&
      worldEventsMutable.relicZ !== undefined
    ) {
      const rx = worldEventsMutable.relicX;
      const rz = worldEventsMutable.relicZ;
      if (rx !== this.relicLastX || rz !== this.relicLastZ) {
        this.relicLastX = rx;
        this.relicLastZ = rz;
        this.relicGroundY = this.math.get_mesh_terrain_height(rx, rz);
      }
      this.relicRoot.position.set(rx - ox, this.relicGroundY, rz - oz);
      this.relicRoot.visible = true;
      this.relicCrystal.rotation.y += dt * 2.2;
      this.relicCrystal.position.y = 1.65 + Math.sin(performance.now() * 0.004) * 0.35;
    } else {
      this.relicRoot.visible = false;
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
    for (const id of this.nestGroundY.keys()) {
      if (!nestsMutable[id]) this.nestGroundY.delete(id);
    }
    for (const id of this.nmatGroundY.keys()) {
      if (!nestMaterialsMutable[id]) this.nmatGroundY.delete(id);
    }
    for (const id of this.wildNestGroundY.keys()) {
      if (!wildNestsMutable[id]) this.wildNestGroundY.delete(id);
    }
    for (const id of this.trophyGroundY.keys()) {
      if (!worldTrophiesMutable[id]) this.trophyGroundY.delete(id);
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.batcher.dispose();

    const disposedMaps = new Set<THREE.Texture>();
    for (const m of this.bushInsts) {
      this.scene.remove(m);
      m.geometry.dispose();
      const mat = m.material as THREE.Material;
      if (mat instanceof THREE.MeshLambertMaterial && mat.map && !disposedMaps.has(mat.map)) {
        disposedMaps.add(mat.map);
        mat.map.dispose();
      }
      mat.dispose();
    }
    this.bushInsts.length = 0;

    this.scene.remove(this.bloodInst, this.wpRoot, this.relicRoot);
    this.bloodInst.geometry.dispose();
    (this.bloodInst.material as THREE.Material).dispose();
    this.wpPillarGeom.dispose();
    this.wpPillarMat.dispose();
    this.wpRingGeom.dispose();
    this.wpRingMat.dispose();
    this.relicBeamGeom.dispose();
    this.relicBeamMat.dispose();
    this.relicCrystalGeom.dispose();
    this.relicCrystalMat.dispose();
  }
}