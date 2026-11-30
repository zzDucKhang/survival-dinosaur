import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getDinoSpec } from "../../config/species";
import { localEngineMutable, playersMutable } from "../../store/mutableCache";
import type { AnimState, GraphicsQuality } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
import { calcDinoBodyMetrics, DinoAssetCache } from "./dinoMaterials";
import { DinoRig } from "./dinoRig";

interface RemoteEntry {
  rig: DinoRig;
  speciesId: string;
  wasCulled: boolean;
  x: number;
  y: number;
  z: number;
  rot: number;
  restBlend: number;
  crouchBlend: number;
  animAccum: number;
  lastHp: number;
  combatShowUntil: number;
}

function parseAnimState(raw?: string): AnimState {
  switch ((raw || "").toLowerCase()) {
    case "walk":
      return "walk";
    case "run":
      return "run";
    case "bite":
      return "bite";
    case "roar":
      return "roar";
    case "tail":
      return "tail";
    case "rest":
      return "rest";
    default:
      return "idle";
  }
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = (b - a) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export class DinoEntityManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly cache: DinoAssetCache;
  private localRig: DinoRig | null = null;
  private localSpecies = "";
  private readonly remotes = new Map<string, RemoteEntry>();
  private readonly frustum = new THREE.Frustum();
  private readonly projScreenMat = new THREE.Matrix4();
  private readonly testSphere = new THREE.Sphere(new THREE.Vector3(), 6);
  private readonly tiltBuffer = new Float32Array(2);

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
  ) {
    this.scene = scene;
    this.math = math;
    this.cache = new DinoAssetCache(loader);
  }

  public ensureLocalRig(
    isJoined: boolean,
    modelId: string,
    quality: GraphicsQuality,
  ): DinoRig | null {
    if (!isJoined) {
      if (this.localRig) {
        this.localRig.dispose(this.scene);
        this.localRig = null;
        this.localSpecies = "";
      }
      return null;
    }
    const clean = modelId.toLowerCase();
    if (!this.localRig || this.localSpecies !== clean) {
      this.localRig?.dispose(this.scene);
      this.localRig = new DinoRig(clean, this.cache, quality);
      this.localSpecies = clean;
      this.scene.add(this.localRig.root);
    } else {
      this.localRig.setQuality(quality);
    }
    this.localRig.setDistanceLod(false);
    return this.localRig;
  }

  public syncRemotes(
    dt: number,
    myId: string | null,
    myPackId: string,
    playerPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    dinoScaleMultiplier: number,
  ): void {
    const now = performance.now();

    for (const [id, entry] of this.remotes) {
      const p = playersMutable[id];
      const nextSpecies = (p?.model || "trex").toLowerCase();
      if (!p || id === myId || entry.speciesId !== nextSpecies) {
        entry.rig.dispose(this.scene);
        this.remotes.delete(id);
      }
    }

    const baseCull = quality === "low" ? 95 : quality === "medium" ? 125 : 155;
    const spawnDistSq = (baseCull + 25) * (baseCull + 25);

    for (const id in playersMutable) {
      if (id === myId || this.remotes.has(id)) continue;
      const p = playersMutable[id];
      if (!p) continue;
      const dx = p.x - playerPos.x;
      const dz = p.z - playerPos.z;
      const isPackmate = Boolean(!p.isAi && myPackId && p.packId === myPackId);
      if (!isPackmate && dx * dx + dz * dz > spawnDistSq) continue;

      const speciesId = (p.model || "trex").toLowerCase();
      const rig = new DinoRig(speciesId, this.cache, quality);
      const groundY = this.math.get_entity_ground_height(p.x, p.z);
      const startY =
        typeof p.y === "number" && Number.isFinite(p.y)
          ? Math.max(groundY, p.y)
          : groundY;
      rig.root.position.set(p.x, startY, p.z);
      rig.root.rotation.y = p.rot;
      this.scene.add(rig.root);

      this.remotes.set(id, {
        rig,
        speciesId,
        wasCulled: false,
        x: p.x,
        y: startY,
        z: p.z,
        rot: p.rot,
        restBlend: 0,
        crouchBlend: 0,
        animAccum: 0,
        lastHp: p.hp ?? p.maxHp ?? 100,
        combatShowUntil: 0,
      });
    }

    camera.updateMatrixWorld();
    this.projScreenMat.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    this.frustum.setFromProjectionMatrix(this.projScreenMat);

    const posLerp = Math.min(1, dt * 12);
    const yLerp = Math.min(1, dt * 14);
    const rotLerp = Math.min(1, dt * 10);

    for (const [id, entry] of this.remotes) {
      const p = playersMutable[id];
      if (!p) continue;

      const curHp = p.hp ?? entry.lastHp;
      const maxHp = Math.max(1, p.maxHp ?? 100);
      if (curHp < entry.lastHp) entry.combatShowUntil = now + 6000;
      entry.lastHp = curHp;
      if (p.aiState === "ATTACK" || p.anim === "bite" || p.anim === "tail") {
        entry.combatShowUntil = Math.max(entry.combatShowUntil, now + 6000);
      }

      const dx = p.x - playerPos.x;
      const dz = p.z - playerPos.z;
      const distSq = dx * dx + dz * dz;
      const isPackmate = Boolean(!p.isAi && myPackId && p.packId === myPackId);
      const cullDist = isPackmate ? 220 : baseCull;

      if (distSq > cullDist * cullDist || p.isDead) {
        entry.rig.root.visible = false;
        entry.wasCulled = true;
        continue;
      }

      if (entry.wasCulled) {
        entry.wasCulled = false;
        entry.x = p.x;
        entry.z = p.z;
        entry.rot = p.rot;
        const gy = this.math.get_entity_ground_height(entry.x, entry.z);
        entry.y =
          typeof p.y === "number" && Number.isFinite(p.y)
            ? Math.max(gy, p.y)
            : gy;
      } else {
        entry.x += (p.x - entry.x) * posLerp;
        entry.z += (p.z - entry.z) * posLerp;
        entry.rot = lerpAngle(entry.rot, p.rot, rotLerp);
        const gy = this.math.get_entity_ground_height(entry.x, entry.z);
        const targetY =
          typeof p.y === "number" && Number.isFinite(p.y)
            ? Math.max(gy, p.y)
            : gy;
        entry.y =
          Math.abs(targetY - entry.y) > 5.0
            ? targetY
            : entry.y + (targetY - entry.y) * yLerp;
      }

      entry.rig.root.position.set(entry.x, entry.y, entry.z);
      entry.rig.root.rotation.y = entry.rot;

      this.testSphere.center.set(entry.x, entry.y + 2.5, entry.z);
      this.testSphere.radius = 7.5;
      if (!this.frustum.intersectsSphere(this.testSphere)) {
        entry.rig.root.visible = false;
        continue;
      }

      entry.rig.root.visible = true;
      entry.rig.setQuality(quality);
      entry.rig.setDistanceLod(distSq > 45 * 45);

      const growth = p.growth && p.growth > 0 ? p.growth : 0.9;
      const spec = getDinoSpec(entry.speciesId);
      const body = calcDinoBodyMetrics(spec.client.targetSize, growth);
      const visualMult = body.visualScale * dinoScaleMultiplier;

      entry.restBlend += ((p.isResting ? 1 : 0) - entry.restBlend) * Math.min(1, dt * 7);
      entry.crouchBlend +=
        ((!p.isResting && p.isCrouching ? 1 : 0) - entry.crouchBlend) * Math.min(1, dt * 9);

      let pitch = 0;
      let roll = 0;
      if (distSq <= 55 * 55) {
        this.math.sample_surface_tilt(
          entry.x,
          entry.z,
          entry.rot,
          body.halfLen,
          body.halfWidth,
          body.stepHeight,
          this.tiltBuffer,
        );
        pitch = this.tiltBuffer[0];
        roll = this.tiltBuffer[1];
      }

      const extraYaw = localEngineMutable.modelYawOffsets[entry.speciesId] || 0;
      const anim: AnimState = p.isResting ? "rest" : parseAnimState(p.anim);
      entry.rig.setAnimation(anim, p.isResting ? 0.4 : 1.0);

      let animDt = dt;
      if (distSq > 45 * 45) {
        const stepInterval = distSq > 95 * 95 ? 0.1 : 0.066;
        entry.animAccum += dt;
        if (entry.animAccum < stepInterval) {
          animDt = 0;
        } else {
          animDt = entry.animAccum;
          entry.animAccum = 0;
        }
      } else {
        entry.animAccum = 0;
      }

      entry.rig.updateVisual(
        animDt,
        visualMult,
        entry.restBlend,
        entry.crouchBlend,
        extraYaw,
        pitch,
        roll,
      );

      const showHp = now < entry.combatShowUntil && curHp > 0;
      entry.rig.updateHealthBar(showHp, curHp / maxHp, visualMult, camera);
    }
  }

  public dispose(): void {
    this.localRig?.dispose(this.scene);
    this.localRig = null;
    for (const entry of this.remotes.values()) {
      entry.rig.dispose(this.scene);
    }
    this.remotes.clear();
    this.cache.dispose();
  }
}