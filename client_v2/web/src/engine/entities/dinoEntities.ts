import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getDinoSpec } from "../../config/species";
import { localEngineMutable, playersMutable } from "../../store/mutableCache";
import type { AnimState, GraphicsQuality } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import type { IWorldMathEngine } from "../wasmBridge";
import { calcDinoBodyMetrics, DinoAssetCache } from "./dinoMaterials";
import { DinoRig } from "./dinoRig";
import { computeStrideFrequency, type StrideInput } from "./dinoStride";
import { DinoVatManager } from "./dinoVatManager";

const VAT_ENTER_DIST_SQ = 68 * 68;
const VAT_EXIT_DIST_SQ = 60 * 60;
const INTERP_DELAY_MS = 105;
const MAX_EXTRAP_MS = 140;
const MAX_SNAPSHOTS = 6;

interface RemoteSnapshot {
  t: number;
  x: number;
  y: number;
  z: number;
  rot: number;
}

interface RemoteEntry {
  rig: DinoRig | null;
  speciesId: string;
  wasCulled: boolean;
  culledSince: number;
  usingVat: boolean;
  phaseOffset: number;
  vatPhase: number;
  x: number;
  y: number;
  z: number;
  rot: number;
  prevX: number;
  prevZ: number;
  prevRot: number;
  smoothSpeed: number;
  smoothTurnRate: number;
  snapshots: RemoteSnapshot[];
  lastSampleX: number;
  lastSampleZ: number;
  lastSampleRot: number;
  cachedGroundY: number;
  cachedPitch: number;
  cachedRoll: number;
  restBlend: number;
  crouchBlend: number;
  movedToDying: boolean;
  animAccum: number;
  dripAccum: number;
  dustAccum: number;
  lastHp: number;
  combatShowUntil: number;
}

interface DyingRigEntry {
  rig: DinoRig;
  elapsed: number;
  visualMult: number;
  extraYaw: number;
  pitch: number;
  roll: number;
  baseY: number;
}

function parseAnimState(raw?: string): AnimState {
  switch ((raw || "").toLowerCase()) {
    case "walk":
      return "walk";
    case "run":
      return "run";
    case "swim":
      return "swim";
    case "bite":
      return "bite";
    case "special":
      return "special";
    case "roar":
      return "roar";
    case "tail":
      return "tail";
    case "rest":
      return "rest";
    case "eat":
      return "eat";
    case "drink":
      return "drink";
    case "hit":
      return "hit";
    case "death":
      return "death";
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

function hashPhase(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) {
    h = (h * 31 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(h % 1000) / 1000;
}

export class DinoEntityManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly cache: DinoAssetCache;
  private readonly vat: DinoVatManager;
  private localRig: DinoRig | null = null;
  private localSpecies = "";
  private readonly remotes = new Map<string, RemoteEntry>();
  private readonly dyingRigs: DyingRigEntry[] = [];
  private readonly frustum = new THREE.Frustum();
  private readonly projScreenMat = new THREE.Matrix4();
  private readonly testSphere = new THREE.Sphere(new THREE.Vector3(), 6);
  private readonly tiltBuffer = new Float32Array(2);
  private lastPruneMs = 0;

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
  ) {
    this.scene = scene;
    this.math = math;
    this.cache = new DinoAssetCache(loader);
    this.vat = new DinoVatManager(scene, this.cache);
  }

  public setRenderContext(
    renderer: Parameters<DinoAssetCache["setRenderContext"]>[0],
    camera: THREE.Camera,
  ): void {
    this.cache.setRenderContext(renderer, this.scene, camera);
  }

  public syncLiveTuning(quality: GraphicsQuality): void {
    this.cache.syncLiveTuning(quality);
  }

  public getEntityMouthPose(
    entityId: string,
    out: THREE.Vector3,
  ): { rot: number; isFlying: boolean } | null {
    const remote = this.remotes.get(entityId);
    if (remote?.rig && remote.rig.root.visible) {
      remote.rig.getMouthWorldPosition(out);
      return {
        rot: remote.rot,
        isFlying: Boolean(playersMutable[entityId]?.isFlying),
      };
    }
    if (this.localRig && this.localRig.root.visible && playersMutable[entityId]) {
      this.localRig.getMouthWorldPosition(out);
      return {
        rot: this.localRig.root.rotation.y,
        isFlying: Boolean(playersMutable[entityId]?.isFlying),
      };
    }
    return null;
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
      this.localRig = new DinoRig(clean, this.cache, quality, true);
      this.localSpecies = clean;
      this.scene.add(this.localRig.root);
    } else {
      this.localRig.setQuality(quality);
    }
    this.localRig.setDistanceLod(false);
    return this.localRig;
  }

  private ensureRemoteRig(
    entry: RemoteEntry,
    quality: GraphicsQuality,
  ): DinoRig {
    if (!entry.rig) {
      const rig = new DinoRig(entry.speciesId, this.cache, quality, false, true);
      rig.root.position.set(
        entry.x - floatingOrigin.originX,
        entry.y,
        entry.z - floatingOrigin.originZ,
      );
      rig.root.rotation.y = entry.rot;
      this.scene.add(rig.root);
      entry.rig = rig;
    }
    return entry.rig;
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
    this.vat.beginFrame();

    if (now - this.lastPruneMs > 2500) {
      this.lastPruneMs = now;
      const killMap = localEngineMutable.recentKillTargets;
      for (const k in killMap) {
        if (now - killMap[k] > 5000) {
          delete killMap[k];
        }
      }
    }

    for (let i = this.dyingRigs.length - 1; i >= 0; i--) {
      const d = this.dyingRigs[i];
      d.elapsed += dt;
      if (d.elapsed >= 2.0) {
        d.rig.dispose(this.scene);
        this.dyingRigs.splice(i, 1);
        continue;
      }
      if (d.elapsed > 1.6) {
        const sinkT = (d.elapsed - 1.6) / 0.4;
        d.rig.root.position.y = d.baseY - sinkT * 0.45 * d.visualMult;
      }
      d.rig.updateVisual(dt, d.visualMult, 0, 0, d.extraYaw, d.pitch, d.roll);
    }

    for (const [id, entry] of this.remotes) {
      const p = playersMutable[id];
      const nextSpecies = (p?.model || "trex").toLowerCase();
      if (!p || id === myId || entry.speciesId !== nextSpecies) {
        const killedRecently =
          !p && (localEngineMutable.recentKillTargets[id] ?? 0) > now - 3000;
        if (killedRecently && entry.rig && !entry.movedToDying) {
          this.enqueueDyingRig(entry, dinoScaleMultiplier);
        } else {
          entry.rig?.dispose(this.scene);
        }
        this.remotes.delete(id);
      }
    }

    const baseCull = quality === "low" ? 145 : quality === "medium" ? 195 : 250;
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
      const groundY = this.math.get_entity_ground_height(p.x, p.z);
      const startY =
        typeof p.y === "number" && Number.isFinite(p.y)
          ? Math.max(groundY, p.y)
          : groundY;

      this.remotes.set(id, {
        rig: null,
        speciesId,
        wasCulled: false,
        culledSince: 0,
        usingVat: false,
        phaseOffset: hashPhase(id),
        vatPhase: hashPhase(id),
        x: p.x,
        y: startY,
        z: p.z,
        rot: p.rot,
        prevX: p.x,
        prevZ: p.z,
        prevRot: p.rot,
        smoothSpeed: 0,
        smoothTurnRate: 0,
        snapshots: [{ t: now, x: p.x, y: startY, z: p.z, rot: p.rot }],
        lastSampleX: p.x,
        lastSampleZ: p.z,
        lastSampleRot: p.rot,
        cachedGroundY: groundY,
        cachedPitch: 0,
        cachedRoll: 0,
        restBlend: 0,
        crouchBlend: 0,
        movedToDying: false,
        animAccum: 0,
        dripAccum: 0,
        dustAccum: 0,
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

    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    const yLerp = Math.min(1, dt * 14);

    for (const [id, entry] of this.remotes) {
      const p = playersMutable[id];
      if (!p) continue;

      const curHp = p.hp ?? entry.lastHp;
      const maxHp = Math.max(1, p.maxHp ?? 100);
      if (curHp < entry.lastHp) {
        entry.combatShowUntil = now + 6000;
      }
      entry.lastHp = curHp;
      if (p.aiState === "ATTACK" || p.anim === "bite" || p.anim === "tail") {
        entry.combatShowUntil = Math.max(entry.combatShowUntil, now + 6000);
      }

      const dx = p.x - playerPos.x;
      const dz = p.z - playerPos.z;
      const distSq = dx * dx + dz * dz;
      const isPackmate = Boolean(!p.isAi && myPackId && p.packId === myPackId);
      const cullDist = isPackmate ? 220 : baseCull;

      if (distSq > cullDist * cullDist) {
        if (!entry.wasCulled) {
          entry.culledSince = now;
        } else if (entry.rig && now - entry.culledSince > 4000) {
          entry.rig.dispose(this.scene);
          entry.rig = null;
        }
        if (entry.rig) entry.rig.root.visible = false;
        entry.wasCulled = true;
        continue;
      }
      entry.culledSince = 0;

      if (p.isDead) {
        if (entry.rig && !entry.movedToDying) {
          entry.movedToDying = true;
          this.enqueueDyingRig(entry, dinoScaleMultiplier, p.growth);
        }
        continue;
      }
      entry.movedToDying = false;

      const snaps = entry.snapshots;
      const lastSnap = snaps[snaps.length - 1];
      const snapY =
        typeof p.y === "number" && Number.isFinite(p.y) ? p.y : entry.cachedGroundY;
      const wasCulled = entry.wasCulled;
      const dxSnap = lastSnap ? p.x - lastSnap.x : 0;
      const dzSnap = lastSnap ? p.z - lastSnap.z : 0;
      const teleported = !lastSnap || dxSnap * dxSnap + dzSnap * dzSnap > 22 * 22;

      if (wasCulled || teleported) {
        entry.wasCulled = false;
        snaps.length = 0;
        snaps.push({ t: now, x: p.x, y: snapY, z: p.z, rot: p.rot });
        entry.x = p.x;
        entry.z = p.z;
        entry.rot = p.rot;
        entry.prevX = p.x;
        entry.prevZ = p.z;
        entry.prevRot = p.rot;
        entry.smoothSpeed = 0;
        entry.smoothTurnRate = 0;
      } else {
        if (
          Math.abs(p.x - lastSnap.x) > 1e-4 ||
          Math.abs(p.z - lastSnap.z) > 1e-4 ||
          Math.abs(p.rot - lastSnap.rot) > 1e-4
        ) {
          if (now - lastSnap.t > 350) {
            lastSnap.t = now - 50;
          }
          if (typeof document !== "undefined" && document.hidden) {
            lastSnap.t = now;
            lastSnap.x = p.x;
            lastSnap.y = snapY;
            lastSnap.z = p.z;
            lastSnap.rot = p.rot;
          } else {
            snaps.push({ t: now, x: p.x, y: snapY, z: p.z, rot: p.rot });
            if (snaps.length > MAX_SNAPSHOTS) {
              snaps.shift();
            }
          }
        }

        const renderTime = now - INTERP_DELAY_MS;
        if (snaps.length === 1 || renderTime <= snaps[0].t) {
          entry.x = snaps[0].x;
          entry.z = snaps[0].z;
          entry.rot = snaps[0].rot;
        } else {
          const newest = snaps[snaps.length - 1];
          if (renderTime >= newest.t) {
            const prevSnap = snaps[snaps.length - 2];
            const spanMs = Math.max(1, newest.t - prevSnap.t);
            const extrapMs = Math.min(MAX_EXTRAP_MS, renderTime - newest.t);
            const vx = (newest.x - prevSnap.x) / spanMs;
            const vz = (newest.z - prevSnap.z) / spanMs;
            entry.x = newest.x + vx * extrapMs;
            entry.z = newest.z + vz * extrapMs;
            entry.rot = newest.rot;
          } else {
            for (let i = 0; i < snaps.length - 1; i++) {
              const s0 = snaps[i];
              const s1 = snaps[i + 1];
              if (renderTime >= s0.t && renderTime <= s1.t) {
                const span = Math.max(1, s1.t - s0.t);
                const alpha = (renderTime - s0.t) / span;
                entry.x = s0.x + (s1.x - s0.x) * alpha;
                entry.z = s0.z + (s1.z - s0.z) * alpha;
                entry.rot = lerpAngle(s0.rot, s1.rot, alpha);
                break;
              }
            }
          }
        }
      }

      const renderX = entry.x - ox;
      const renderZ = entry.z - oz;
      if (!wasCulled && !teleported) {
        this.testSphere.center.set(renderX, entry.y + 2.5, renderZ);
        this.testSphere.radius = 7.5;
        if (!this.frustum.intersectsSphere(this.testSphere)) {
          if (entry.rig) entry.rig.root.visible = false;
          continue;
        }
      }

      const dxMove = entry.x - entry.lastSampleX;
      const dzMove = entry.z - entry.lastSampleZ;
      const moved =
        wasCulled ||
        teleported ||
        dxMove * dxMove + dzMove * dzMove > 0.08 * 0.08;
      const rotated =
        wasCulled ||
        teleported ||
        Math.abs(entry.rot - entry.lastSampleRot) > 0.02;

      if (moved) {
        entry.cachedGroundY = this.math.get_entity_ground_height(entry.x, entry.z);
        if (distSq > 55 * 55) {
          entry.lastSampleX = entry.x;
          entry.lastSampleZ = entry.z;
        }
      }

      const targetY =
        typeof p.y === "number" && Number.isFinite(p.y)
          ? Math.max(entry.cachedGroundY, p.y)
          : entry.cachedGroundY;
      if (wasCulled || teleported) {
        entry.y = targetY;
      } else {
        entry.y =
          Math.abs(targetY - entry.y) > 5.0
            ? targetY
            : entry.y + (targetY - entry.y) * yLerp;
      }

      if (wasCulled || teleported) {
        this.testSphere.center.set(renderX, entry.y + 2.5, renderZ);
        this.testSphere.radius = 7.5;
        if (!this.frustum.intersectsSphere(this.testSphere)) {
          if (entry.rig) entry.rig.root.visible = false;
          continue;
        }
      }

      const growth = p.growth && p.growth > 0 ? p.growth : 0.9;
      const spec = getDinoSpec(entry.speciesId);
      const body = calcDinoBodyMetrics(spec.client.targetSize, growth);
      const visualMult = body.visualScale * dinoScaleMultiplier;
      const extraYaw = localEngineMutable.modelYawOffsets[entry.speciesId] || 0;
      const anim: AnimState = p.isResting ? "rest" : parseAnimState(p.anim);
      const hiddenStealth = Boolean(p.isStealthed) && !isPackmate && distSq > 36;
      const showHp = !hiddenStealth && now < entry.combatShowUntil && curHp > 0;

      if (dt > 1e-4 && !wasCulled && !teleported) {
        const vRaw = Math.hypot(entry.x - entry.prevX, entry.z - entry.prevZ) / dt;
        let dRot = (entry.rot - entry.prevRot) % (Math.PI * 2);
        if (dRot > Math.PI) dRot -= Math.PI * 2;
        if (dRot < -Math.PI) dRot += Math.PI * 2;
        const wRaw = Math.abs(dRot) / dt;
        entry.prevX = entry.x;
        entry.prevZ = entry.z;
        entry.prevRot = entry.rot;
        if (vRaw <= spec.client.sprintSpeed * 2.2) {
          const alpha = 1 - Math.exp(-dt / 0.125);
          entry.smoothSpeed += (vRaw - entry.smoothSpeed) * alpha;
          entry.smoothTurnRate += (wRaw - entry.smoothTurnRate) * alpha;
        }
      }
      const remoteSpeed = entry.smoothSpeed < 0.05 ? 0 : entry.smoothSpeed;
      const remoteTurnRate = entry.smoothTurnRate < 0.05 ? 0 : entry.smoothTurnRate;
      const remoteStride: StrideInput = {
        speciesId: entry.speciesId,
        anim,
        actualSpeed: remoteSpeed,
        turnRate: remoteTurnRate,
        visualMult,
        isMoving: remoteSpeed >= 0.08,
        movingBack: false,
        isTurning: remoteTurnRate >= 0.15,
        isSprinting: anim === "run",
        isCrouching: Boolean(p.isCrouching),
        isLimping: (p.boneBreak ?? 0) > 0,
        isFlying: Boolean(p.isFlying),
        isSwimming: anim === "swim",
      };
      const vatFreqHz = computeStrideFrequency(remoteStride).frequencyHz;
      const effectiveVatFreq = anim === "idle" ? 0.45 : vatFreqHz;
      entry.vatPhase = (entry.vatPhase + dt * effectiveVatFreq) % 1.0;

      // Vùng đệm trễ (hysteresis): vào VAT tại > 68m, thoát VAT tại < 60m
      const vatEligibleAnim = anim === "idle" || anim === "walk" || anim === "run";
      const hasCustomAppearance =
        Boolean(p.skinId) || Boolean(p.mutations && p.mutations.length > 0);
      const wantVat =
        !showHp &&
        !p.isResting &&
        !hasCustomAppearance &&
        vatEligibleAnim &&
        (entry.usingVat ? distSq > VAT_EXIT_DIST_SQ : distSq > VAT_ENTER_DIST_SQ);

      if (
        wantVat &&
        this.vat.isReady(entry.speciesId, this.remotes.size) &&
        this.vat.pushInstance(
          entry.speciesId,
          renderX,
          entry.y,
          renderZ,
          visualMult,
          entry.rot,
          extraYaw,
          anim,
          entry.vatPhase,
          0,
        )
      ) {
        entry.usingVat = true;
        if (entry.rig) entry.rig.root.visible = false;
        continue;
      }

      entry.usingVat = false;
      const rig = this.ensureRemoteRig(entry, quality);
      rig.root.position.set(renderX, entry.y, renderZ);
      rig.root.rotation.y = entry.rot;
      rig.root.visible = true;
      rig.setQuality(quality);
      rig.setMutations(p.mutations);
      rig.setSkinId(p.skinId);
      rig.setCarryingKind(p.carryingKind);
      rig.setAuxLodHidden(distSq > 42 * 42);
      rig.setDistanceLod(distSq > 45 * 45);

      entry.restBlend += ((p.isResting ? 1 : 0) - entry.restBlend) * Math.min(1, dt * 7);
      entry.crouchBlend +=
        ((!p.isResting && p.isCrouching ? 1 : 0) - entry.crouchBlend) * Math.min(1, dt * 9);

      let pitch = 0;
      let roll = 0;
      if (distSq <= 55 * 55) {
        if (moved || rotated) {
          this.math.sample_surface_tilt(
            entry.x,
            entry.z,
            entry.rot,
            body.halfLen,
            body.halfWidth,
            body.stepHeight,
            this.tiltBuffer,
          );
          entry.cachedPitch = this.tiltBuffer[0];
          entry.cachedRoll = this.tiltBuffer[1];
          entry.lastSampleX = entry.x;
          entry.lastSampleZ = entry.z;
          entry.lastSampleRot = entry.rot;
        }
        pitch = entry.cachedPitch;
        roll = entry.cachedRoll;
      }

      rig.setBonePoseInput({
        lookYaw: 0,
        lookPitch: 0,
        turnInput: 0,
        isResting: Boolean(p.isResting),
        isDead: false,
        isSwimming: anim === "swim",
        isFlying: Boolean(p.isFlying),
      });
      const remoteVariant =
        p.isCrouching && (anim === "walk" || anim === "run") ? "crouch" : "default";
      rig.setAnimation(anim, p.isResting ? 0.4 : 1.0, remoteVariant, remoteStride);
      entry.animAccum = 0;

      rig.updateVisual(
        dt,
        visualMult,
        entry.restBlend,
        entry.crouchBlend,
        extraYaw,
        pitch,
        roll,
        distSq < 26 * 26,
      );
      rig.updateHealthBar(showHp, curHp / maxHp, visualMult, camera);

      if (distSq < 55 * 55) {
        if ((p.bleed ?? 0) > 0) {
          entry.dripAccum += dt;
          if (entry.dripAccum >= 0.45) {
            entry.dripAccum = 0;
            localEngineMutable.pendingVfxEvents.push({
              id: `rdrip-${id}-${now}`,
              attackerId: id,
              targetId: id,
              damage: 0,
              targetHp: 0,
              isKill: false,
              attackType: "bleed_drip",
              x: entry.x,
              y: entry.y + body.stepHeight * 0.9,
              z: entry.z,
            });
          }
        }
        if ((p.boneBreak ?? 0) > 0 && (anim === "walk" || anim === "run")) {
          entry.dustAccum += dt;
          if (entry.dustAccum >= 0.35) {
            entry.dustAccum = 0;
            localEngineMutable.pendingVfxEvents.push({
              id: `rdust-${id}-${now}`,
              attackerId: id,
              targetId: id,
              damage: 0,
              targetHp: 0,
              isKill: false,
              attackType: "dust",
              x: entry.x,
              y: entry.y + 0.15,
              z: entry.z,
            });
          }
        }
      }
    }

    this.vat.commit(now * 0.001);
  }

  private enqueueDyingRig(
    entry: RemoteEntry,
    dinoScaleMultiplier: number,
    growthOverride?: number,
  ): void {
    const rig = entry.rig;
    if (!rig) return;
    entry.rig = null;
    const growth = growthOverride && growthOverride > 0 ? growthOverride : 0.9;
    const spec = getDinoSpec(entry.speciesId);
    const body = calcDinoBodyMetrics(spec.client.targetSize, growth);
    const visualMult = body.visualScale * dinoScaleMultiplier;
    const extraYaw = localEngineMutable.modelYawOffsets[entry.speciesId] || 0;
    rig.root.visible = true;
    rig.updateHealthBar(false, 0, visualMult, new THREE.PerspectiveCamera());
    rig.setBonePoseInput({
      lookYaw: 0,
      lookPitch: 0,
      turnInput: 0,
      isDead: true,
    });
    rig.setAnimation("death", 1.0);
    this.dyingRigs.push({
      rig,
      elapsed: 0,
      visualMult,
      extraYaw,
      pitch: entry.cachedPitch,
      roll: entry.cachedRoll,
      baseY: rig.root.position.y,
    });
  }

  public dispose(): void {
    this.localRig?.dispose(this.scene);
    this.localRig = null;
    for (const d of this.dyingRigs) {
      d.rig.dispose(this.scene);
    }
    this.dyingRigs.length = 0;
    for (const entry of this.remotes.values()) {
      entry.rig?.dispose(this.scene);
    }
    this.remotes.clear();
    this.vat.dispose();
    this.cache.dispose();
  }
}