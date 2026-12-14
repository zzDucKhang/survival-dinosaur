import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { getDinoSpec } from "../../config/species";
import { formatMutationsKey } from "../../config/genetics";
import type { AnimState, GraphicsQuality } from "../../types";
import {
  ALL_DINO_STATES,
  clampOneShotDuration,
  findClipByName,
  isOneShotAnim,
  matchDinoClip,
} from "./dinoAnimMatcher";
import { DinoBoneRig } from "./dinoBoneRig";
import { DinoAssetCache } from "./dinoMaterials";
import { computeActionTimeScale, type StrideInput } from "./dinoStride";

export { DinoAssetCache } from "./dinoMaterials";
export type AnimVariant =
  | "default"
  | "back"
  | "left"
  | "right"
  | "turnLeft"
  | "turnRight"
  | "crouch"
  | "sniff"
  | "wounded";

export interface BonePoseParams {
  lookYaw: number;
  lookPitch: number;
  turnInput: number;
  isResting?: boolean;
  isDead?: boolean;
  isSwimming?: boolean;
  isFlying?: boolean;
  callType?: number;
  sniffBlend?: number;
  isLimping?: boolean;
  limpRoll?: number;
}

export class DinoRig {
  public readonly speciesId: string;
  public readonly root = new THREE.Group();
  private readonly cache: DinoAssetCache;
  private readonly slopePivot = new THREE.Group();
  private readonly holder = new THREE.Group();
  private readonly shadow: THREE.Mesh;

  private readonly hpGroup = new THREE.Group();
  private readonly hpFillMesh: THREE.Mesh;
  private readonly hpFillMat: THREE.MeshBasicMaterial;
  private readonly nametagHeight: number;

  private readonly targetSize: number;
  private readonly explicitYaw: number;
  private baseScale = 1;
  private baseOffsetY = 0;
  private smoothPitch = 0;
  private smoothRoll = 0;
  private disposed = false;
  private quality: GraphicsQuality;
  private readonly isBot: boolean;
  private isFarLod = false;
  private auxLodHidden = false;
  private mutationsKey = "";
  private skinId = "";
  private carryingKind = "";
  private glowtailMesh: THREE.Mesh | null = null;
  private carriedGroup: THREE.Group | null = null;
  private carriedSkull: THREE.Mesh | null = null;
  private carriedEgg: THREE.Mesh | null = null;
  private carriedMeat: THREE.Mesh | null = null;
  private readonly mouthTmp = new THREE.Vector3();
  private proxyGroup: THREE.Group | null = null;
  private proxyGeoms: THREE.BufferGeometry[] = [];
  private proxyMat: THREE.Material | null = null;
  private retryTimer: number | null = null;

  private readonly boundMeshes: Array<{
    mesh: THREE.Mesh;
    rawOrigMat: THREE.Material | THREE.Material[];
  }> = [];

  private mixer: THREE.AnimationMixer | null = null;
  private boneRig: DinoBoneRig | null = null;
  private actions = new Map<
    AnimState,
    { action: THREE.AnimationAction; speedMult: number }
  >();
  private variantActions = new Map<string, THREE.AnimationAction>();
  private restReverseAction: THREE.AnimationAction | null = null;
  private activeAction: THREE.AnimationAction | null = null;
  private activeAnim: AnimState | null = null;
  private activeVariant: AnimVariant = "default";
  private desiredAnim: AnimState = "idle";
  private desiredSpeed = 1;
  private desiredVariant: AnimVariant = "default";
  private desiredStride: StrideInput | null = null;
  private lookYaw = 0;
  private lookPitch = 0;
  private turnInput = 0;
  private boneResting = false;
  private boneDead = false;
  private boneSwimming = false;
  private boneFlying = false;
  private boneCallType = 1;
  private boneSniffBlend = 0;
  private boneLimping = false;
  private boneLimpRoll = 0;

  constructor(
    speciesId: string,
    cache: DinoAssetCache,
    initialQuality: GraphicsQuality = "low",
    priorityLoad = false,
    isBot = false,
  ) {
    this.cache = cache;
    this.quality = initialQuality;
    this.isBot = isBot;
    const spec = getDinoSpec(speciesId);
    this.speciesId = spec.id.toLowerCase();
    this.targetSize = spec.client.targetSize;
    this.explicitYaw = spec.client.rotationOffset;
    this.nametagHeight = spec.client.nametagHeight || 3.2;

    this.shadow = new THREE.Mesh(cache.shadowGeom, cache.shadowMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.06;

    const hpBg = new THREE.Mesh(cache.hpBgGeom, cache.hpBgMat);
    hpBg.renderOrder = 20;
    this.hpFillMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.hpFillMesh = new THREE.Mesh(cache.hpFillGeom, this.hpFillMat);
    this.hpFillMesh.position.z = 0.01;
    this.hpFillMesh.renderOrder = 21;
    this.hpGroup.add(hpBg, this.hpFillMesh);
    this.hpGroup.visible = false;

    this.buildProxyMesh(spec.diet);
    this.slopePivot.add(this.holder, this.shadow);
    this.root.add(this.slopePivot, this.hpGroup);

    this.loadModel(priorityLoad, priorityLoad);
  }

  private loadModel(priorityLoad: boolean, canRetry: boolean): void {
    void this.cache
      .loadSpecies(this.speciesId, priorityLoad)
      .then((gltf) => {
        if (!this.disposed) this.attachModel(gltf);
      })
      .catch((err) => {
        console.warn(`[DinoRig] Lỗi tải model ${this.speciesId}:`, err);
        if (!this.disposed && canRetry && this.retryTimer === null) {
          this.retryTimer = window.setTimeout(() => {
            this.retryTimer = null;
            if (!this.disposed) {
              this.loadModel(true, false);
            }
          }, 1000);
        }
      });
  }

  private buildProxyMesh(diet: string): void {
    const sz = Math.max(1.4, this.targetSize);
    const bodyLen = sz * 0.55;
    const bodyH = sz * 0.24;
    const bodyW = sz * 0.22;

    const mat = new THREE.MeshLambertMaterial({
      color: diet === "carnivore" ? 0x8b2626 : 0x4d7c3f,
    });
    const group = new THREE.Group();

    const bodyGeom = new THREE.BoxGeometry(bodyW, bodyH, bodyLen);
    const body = new THREE.Mesh(bodyGeom, mat);
    body.position.set(0, sz * 0.34, 0);

    const headGeom = new THREE.BoxGeometry(bodyW * 0.72, bodyH * 0.72, bodyLen * 0.38);
    const head = new THREE.Mesh(headGeom, mat);
    head.position.set(0, sz * 0.44, bodyLen * 0.62);

    const tailGeom = new THREE.BoxGeometry(bodyW * 0.42, bodyH * 0.44, bodyLen * 0.65);
    const tail = new THREE.Mesh(tailGeom, mat);
    tail.position.set(0, sz * 0.32, -bodyLen * 0.68);

    const legGeom = new THREE.BoxGeometry(bodyW * 0.34, sz * 0.3, bodyW * 0.36);
    const legL = new THREE.Mesh(legGeom, mat);
    legL.position.set(-bodyW * 0.36, sz * 0.15, 0);
    const legR = new THREE.Mesh(legGeom, mat);
    legR.position.set(bodyW * 0.36, sz * 0.15, 0);

    group.add(body, head, tail, legL, legR);
    this.holder.add(group);
    this.holder.visible = true;
    this.proxyGroup = group;
    this.proxyGeoms = [bodyGeom, headGeom, tailGeom, legGeom];
    this.proxyMat = mat;
  }

  private clearProxyMesh(): void {
    if (this.proxyGroup) {
      this.holder.remove(this.proxyGroup);
      this.proxyGroup = null;
    }
    for (const g of this.proxyGeoms) g.dispose();
    this.proxyGeoms.length = 0;
    this.proxyMat?.dispose();
    this.proxyMat = null;
  }

  private attachModel(gltf: GLTF): void {
    this.clearProxyMesh();
    const spec = getDinoSpec(this.speciesId);
    const cloned = cloneSkinned(gltf.scene);
    this.boundMeshes.length = 0;
    cloned.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.frustumCulled = false;
        this.boundMeshes.push({
          mesh: obj,
          rawOrigMat: obj.material,
        });
      }
    });
    this.applyMeshAppearance();

    this.holder.rotation.y = this.explicitYaw;
    cloned.updateMatrixWorld(true);
    let box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    let maxDim = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(maxDim) || maxDim <= 0.05) {
      box = this.computeFallbackBounds(cloned);
      box.getSize(size);
      maxDim = Math.max(size.x, size.y, size.z);
    }
    if (Number.isFinite(maxDim) && maxDim > 0.05) {
      this.baseScale = Math.max(0.005, Math.min(50, this.targetSize / maxDim));
      this.baseOffsetY = Number.isFinite(box.min.y)
        ? -box.min.y * this.baseScale
        : 0;
    }

    this.holder.add(cloned);
    this.holder.visible = true;
    this.slopePivot.updateMatrixWorld(true);
    this.boneRig = new DinoBoneRig(cloned, this.slopePivot);

    if (gltf.animations.length > 0) {
      this.mixer = new THREE.AnimationMixer(cloned);
      for (const st of ALL_DINO_STATES) {
        const matched = matchDinoClip(st, gltf.animations, spec);
        if (!matched) continue;
        const action = this.mixer.clipAction(matched.clip);
        this.actions.set(st, { action, speedMult: matched.speedMult });
      }
      const clipMap = spec.animClips;
      const variantKeys = [
        "walkBack",
        "walkLeft",
        "walkRight",
        "turnLeft",
        "turnRight",
        "crouchWalk",
        "crouchRun",
        "runLeft",
        "runRight",
        "sniff",
        "wounded",
      ] as const;
      for (const vk of variantKeys) {
        const clip = findClipByName(clipMap?.[vk], gltf.animations);
        if (clip) this.variantActions.set(vk, this.mixer.clipAction(clip));
      }
      const revClip = findClipByName(clipMap?.restReverseClip, gltf.animations);
      if (revClip) {
        this.restReverseAction = this.mixer.clipAction(revClip);
      }
      this.applyAnimation(
        this.desiredAnim,
        this.desiredSpeed,
        this.desiredVariant,
        true,
      );
    }
  }

  /** Tính bounding box dự phòng trực tiếp từ các mesh con khi Box3.setFromObject trả về kết quả rỗng/lỗi trên mesh nén Meshopt/quantized. */
  private computeFallbackBounds(root: THREE.Object3D): THREE.Box3 {
    const fallback = new THREE.Box3();
    const meshBox = new THREE.Box3();
    const v = new THREE.Vector3();
    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
      const geom = obj.geometry;
      if (!geom.boundingBox) {
        geom.computeBoundingBox();
      }
      if (geom.boundingBox && !geom.boundingBox.isEmpty()) {
        meshBox.copy(geom.boundingBox).applyMatrix4(obj.matrixWorld);
        fallback.union(meshBox);
        return;
      }
      const pos = geom.getAttribute("position");
      if (!pos) return;
      for (let i = 0; i < pos.count; i++) {
        v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(obj.matrixWorld);
        fallback.expandByPoint(v);
      }
    });
    return fallback;
  }

  public setQuality(quality: GraphicsQuality): void {
    if (this.quality === quality) return;
    this.quality = quality;
    this.applyMeshAppearance();
  }

  public setDistanceLod(isFar: boolean): void {
    if (this.isFarLod === isFar) return;
    this.isFarLod = isFar;
    this.applyMeshAppearance();
  }

  public setMutations(mutations?: string[]): void {
    const next = formatMutationsKey(mutations);
    if (this.mutationsKey === next) return;
    this.mutationsKey = next;
    const hasGlowtail = next.includes("glowtail");
    if (hasGlowtail && !this.glowtailMesh) {
      this.glowtailMesh = new THREE.Mesh(this.cache.glowtailGeom, this.cache.glowtailMat);
      this.slopePivot.add(this.glowtailMesh);
    }
    if (this.glowtailMesh) {
      this.glowtailMesh.visible = hasGlowtail && !this.auxLodHidden;
    }
    this.applyMeshAppearance();
  }

  public setAuxLodHidden(hidden: boolean): void {
    if (this.auxLodHidden === hidden) return;
    this.auxLodHidden = hidden;
    if (this.glowtailMesh) {
      this.glowtailMesh.visible = !hidden && this.mutationsKey.includes("glowtail");
    }
    if (this.carriedGroup) {
      this.carriedGroup.visible = !hidden && Boolean(this.carryingKind);
    }
  }

  public setSkinId(skinId?: string): void {
    const next = skinId || "";
    if (this.skinId === next) return;
    this.skinId = next;
    this.applyMeshAppearance();
  }

  public setCarryingKind(kind?: string): void {
    const next = kind || "";
    if (this.carryingKind === next) return;
    this.carryingKind = next;
    if (!next) {
      if (this.carriedGroup) this.carriedGroup.visible = false;
      return;
    }
    if (!this.carriedGroup) {
      this.carriedGroup = new THREE.Group();
      this.carriedSkull = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.28, 0),
        new THREE.MeshLambertMaterial({ color: 0xf5f0e1 }),
      );
      this.carriedEgg = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 8, 6),
        new THREE.MeshLambertMaterial({ color: 0xfde047 }),
      );
      this.carriedEgg.scale.set(1, 1.35, 1);
      this.carriedMeat = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.22, 0.28),
        new THREE.MeshLambertMaterial({ color: 0x991b1b }),
      );
      this.carriedGroup.add(this.carriedSkull, this.carriedEgg, this.carriedMeat);
      this.root.add(this.carriedGroup);
    }
    this.carriedGroup.visible = !this.auxLodHidden;
    if (this.carriedSkull) this.carriedSkull.visible = next === "skull";
    if (this.carriedEgg) this.carriedEgg.visible = next === "stolen_egg";
    if (this.carriedMeat) this.carriedMeat.visible = next === "meat_chunk";
  }

  private applyMeshAppearance(): void {
    const castShadows = !this.isFarLod;
    const receiveShadows = !this.isFarLod && this.quality !== "low";
    const spec = getDinoSpec(this.speciesId);
    for (const entry of this.boundMeshes) {
      entry.mesh.castShadow = castShadows;
      entry.mesh.receiveShadow = receiveShadows;
      if (this.isFarLod && !this.mutationsKey && !this.skinId) {
        entry.mesh.material = this.cache.getFarMaterial(
          entry.rawOrigMat,
          spec.tintColor,
          this.speciesId,
        );
      } else {
        entry.mesh.material = this.cache.getSpeciesMaterial(
          this.speciesId,
          entry.rawOrigMat,
          this.quality,
          this.isBot,
          this.mutationsKey,
          this.skinId,
        );
      }
    }
  }

  public getStateDuration(state: AnimState, fallback = 0.65): number {
    const entry = this.actions.get(state);
    if (!entry) return fallback;
    const raw = entry.action.getClip().duration / Math.max(0.1, Math.abs(entry.speedMult));
    return clampOneShotDuration(state, raw).duration;
  }

  public setBonePoseInput(
    lookYawOrParams: number | BonePoseParams,
    lookPitch = 0,
    turnInput = 0,
  ): void {
    if (typeof lookYawOrParams === "number") {
      this.lookYaw = lookYawOrParams;
      this.lookPitch = lookPitch;
      this.turnInput = turnInput;
      return;
    }
    this.lookYaw = lookYawOrParams.lookYaw;
    this.lookPitch = lookYawOrParams.lookPitch;
    this.turnInput = lookYawOrParams.turnInput;
    this.boneResting = Boolean(lookYawOrParams.isResting);
    this.boneDead = Boolean(lookYawOrParams.isDead);
    this.boneSwimming = Boolean(lookYawOrParams.isSwimming);
    this.boneFlying = Boolean(lookYawOrParams.isFlying);
    this.boneCallType = lookYawOrParams.callType ?? 1;
    this.boneSniffBlend = lookYawOrParams.sniffBlend ?? 0;
    this.boneLimping = Boolean(lookYawOrParams.isLimping);
    this.boneLimpRoll = lookYawOrParams.limpRoll ?? 0;
  }

  public getMouthWorldPosition(out: THREE.Vector3): THREE.Vector3 {
    if (this.boneRig) {
      return this.boneRig.getMouthWorldPosition(out, this.root);
    }
    this.root.getWorldPosition(out);
    out.y += 1.4;
    return out;
  }

  public setAnimation(
    state: AnimState,
    speed = 1,
    variant: AnimVariant = "default",
    stride: StrideInput | null = null,
  ): void {
    this.desiredAnim = state;
    this.desiredSpeed = speed;
    this.desiredVariant = variant;
    this.desiredStride = stride;
    this.applyAnimation(state, speed, variant, false);
  }

  private resolveAction(
    state: AnimState,
    speed: number,
    variant: AnimVariant,
  ): { action: THREE.AnimationAction; finalSpeed: number; isReverseRest: boolean } | null {
    if (state === "rest" && this.restReverseAction) {
      return { action: this.restReverseAction, finalSpeed: -1.2, isReverseRest: true };
    }
    if (state === "idle" && (variant === "sniff" || variant === "wounded")) {
      const va = this.variantActions.get(variant);
      if (va) return { action: va, finalSpeed: speed, isReverseRest: false };
    }
    const isLocomotion = state === "walk" || state === "run" || state === "swim";
    const stride = this.desiredStride;
    if (state === "walk" && variant !== "default") {
      const key =
        variant === "back"
          ? "walkBack"
          : variant === "crouch"
            ? "crouchWalk"
            : variant === "turnLeft"
              ? "turnLeft"
              : variant === "turnRight"
                ? "turnRight"
                : variant === "left"
                  ? "walkLeft"
                  : variant === "right"
                    ? "walkRight"
                    : "";
      const va = key ? this.variantActions.get(key) : undefined;
      if (va) {
        const finalSpeed = stride
          ? computeActionTimeScale(stride, va.getClip().duration, 1.0, variant)
          : Math.abs(speed);
        return { action: va, finalSpeed, isReverseRest: false };
      }
    }
    if (state === "run" && variant !== "default") {
      const key =
        variant === "crouch"
          ? "crouchRun"
          : variant === "left"
            ? "runLeft"
            : variant === "right"
              ? "runRight"
              : "";
      const va = key ? this.variantActions.get(key) : undefined;
      if (va) {
        const finalSpeed = stride
          ? computeActionTimeScale(stride, va.getClip().duration, 1.0, variant)
          : speed;
        return { action: va, finalSpeed, isReverseRest: false };
      }
    }
    const effectiveState =
      this.speciesId === "tarisland_dragon" &&
      this.boneFlying &&
      (state === "idle" || state === "walk")
        ? "run"
        : state;
    const entry = this.actions.get(effectiveState);
    if (!entry) return null;

    if (isLocomotion && stride) {
      const finalSpeed = computeActionTimeScale(
        stride,
        entry.action.getClip().duration,
        entry.speedMult,
        variant,
      );
      return {
        action: entry.action,
        finalSpeed,
        isReverseRest: false,
      };
    }

    let wyvernWingSpeed = 1.0;
    if (isLocomotion && this.speciesId === "mega_wyvern") {
      if (this.boneFlying) {
        wyvernWingSpeed =
          state === "run" ? 1.85 : state === "walk" ? 1.35 : 1.0;
      } else {
        wyvernWingSpeed =
          state === "run" ? 1.55 : state === "walk" ? 1.1 : 0.75;
      }
    } else if (isLocomotion && this.speciesId === "tarisland_dragon" && this.boneFlying) {
      wyvernWingSpeed = state === "run" ? 1.45 : state === "walk" ? 1.15 : 0.95;
    }
    const baseSpeed = speed * entry.speedMult * wyvernWingSpeed;
    const clampMult = isOneShotAnim(effectiveState)
      ? clampOneShotDuration(effectiveState, entry.action.getClip().duration / Math.max(0.1, Math.abs(entry.speedMult))).speedMult
      : 1.0;
    return {
      action: entry.action,
      finalSpeed: baseSpeed * clampMult,
      isReverseRest: false,
    };
  }

  private applyAnimation(
    state: AnimState,
    speed: number,
    variant: AnimVariant,
    force: boolean,
  ): void {
    if (!this.mixer) return;
    const resolved = this.resolveAction(state, speed, variant);
    if (!resolved) return;
    const { action: nextAction, finalSpeed, isReverseRest } = resolved;

    if (force || this.activeAnim !== state || this.activeVariant !== variant) {
      const prev = this.activeAction;
      this.activeAnim = state;
      this.activeVariant = variant;
      this.activeAction = nextAction;

      const oneShot = isOneShotAnim(state) || isReverseRest;
      if (oneShot) {
        nextAction.setLoop(THREE.LoopOnce, 1);
        nextAction.clampWhenFinished = true;
      } else {
        nextAction.setLoop(THREE.LoopRepeat, Infinity);
        nextAction.clampWhenFinished = false;
      }

      if (prev === nextAction && !oneShot && !force) {
        nextAction.paused = false;
        nextAction.enabled = true;
        nextAction.setEffectiveWeight(1);
        nextAction.timeScale = finalSpeed;
        if (!nextAction.isRunning()) nextAction.play();
        return;
      }

      if (isReverseRest) {
        nextAction.reset();
        nextAction.time = nextAction.getClip().duration;
      } else if (oneShot || force) {
        nextAction.reset();
      } else if (prev && prev !== nextAction) {
        const prevDur = prev.getClip().duration;
        const nextDur = nextAction.getClip().duration;
        if (prevDur > 0 && nextDur > 0) {
          nextAction.time = (prev.time / prevDur) * nextDur;
        }
      }

      nextAction.paused = false;
      nextAction.enabled = true;
      nextAction.setEffectiveWeight(1);
      nextAction.timeScale = finalSpeed;
      nextAction.play();
      if (prev && prev !== nextAction) {
        prev.crossFadeTo(nextAction, 0.16, true);
      }
    } else {
      const oneShot = isOneShotAnim(state) || isReverseRest;
      if (!oneShot && (nextAction.paused || !nextAction.isRunning())) {
        nextAction.paused = false;
        nextAction.enabled = true;
        nextAction.setEffectiveWeight(1);
        nextAction.play();
      }
      if (Math.abs(nextAction.timeScale - finalSpeed) > 0.01) {
        nextAction.timeScale = finalSpeed;
      }
    }
  }

  public updateHealthBar(
    visible: boolean,
    hpRatio: number,
    visualMult: number,
    camera: THREE.Camera,
  ): void {
    this.hpGroup.visible = visible;
    if (!visible) return;
    const r = Math.max(0, Math.min(1, hpRatio));
    this.hpGroup.position.set(0, this.nametagHeight * visualMult + 0.85, 0);
    this.hpGroup.quaternion.copy(camera.quaternion);
    this.hpGroup.rotateY(-this.root.rotation.y);
    this.hpFillMesh.scale.x = Math.max(0.001, r);
    this.hpFillMesh.position.x = -(1 - r) * 1.24;
    this.hpFillMat.color.setHex(r > 0.5 ? 0x22c55e : r > 0.25 ? 0xfacc15 : 0xef4444);
  }

  public updateVisual(
    dt: number,
    visualMult: number,
    restBlend: number,
    crouchBlend: number,
    userExtraYaw: number,
    targetPitch = 0,
    targetRoll = 0,
    updateBones = true,
  ): void {
    const tiltLerp = dt > 0 ? Math.min(1, dt * 10) : 0.25;
    this.smoothPitch += (targetPitch - this.smoothPitch) * tiltLerp;
    this.smoothRoll += (targetRoll - this.smoothRoll) * tiltLerp;

    this.slopePivot.rotation.x =
      this.smoothPitch + crouchBlend * 0.09 + restBlend * 0.05;
    this.slopePivot.rotation.z = this.smoothRoll + this.boneLimpRoll;

    const dropY =
      (this.restReverseAction ? 0 : restBlend * 0.36 + crouchBlend * 0.14) *
      visualMult;
    const s = this.baseScale * visualMult;
    this.holder.scale.set(s, s, s);
    this.holder.position.y = this.baseOffsetY * visualMult - dropY;
    this.holder.rotation.y = this.explicitYaw + userExtraYaw;

    const sh = visualMult * (1 + restBlend * 0.18);
    this.shadow.scale.set(sh, sh, 1);

    if (dt > 0 && this.mixer && this.root.visible) {
      this.boneRig?.restorePreMixer();
      this.mixer.update(dt);
      if (updateBones) {
        this.boneRig?.applyPostMixer({
          dt,
          slopePivot: this.slopePivot,
          speciesId: this.speciesId,
          desiredAnim: this.desiredAnim,
          lookYaw: this.lookYaw,
          lookPitch: this.lookPitch,
          turnInput: this.turnInput,
          isEatOrDrink: this.desiredAnim === "eat" || this.desiredAnim === "drink",
          isDrink: this.desiredAnim === "drink",
          isResting: this.boneResting || this.desiredAnim === "rest",
          isDead: this.boneDead || this.desiredAnim === "death",
          isSwimming: this.boneSwimming || this.desiredAnim === "swim",
          isFlying: this.boneFlying,
          isRoar: this.desiredAnim === "roar",
          callType: this.boneCallType,
          sniffBlend: this.boneSniffBlend,
          isLimping: this.boneLimping,
          restBlend,
          crouchBlend,
          hasRestReverseClip: this.restReverseAction !== null,
        });
      }
    }

    if (this.glowtailMesh && this.glowtailMesh.visible) {
      const yaw = this.explicitYaw + userExtraYaw;
      this.glowtailMesh.position.set(
        -Math.sin(yaw) * 1.15 * visualMult,
        0.52 * visualMult,
        -Math.cos(yaw) * 1.15 * visualMult,
      );
      this.glowtailMesh.scale.setScalar(Math.max(0.45, visualMult * 0.65));
    }

    if (this.carriedGroup && this.carriedGroup.visible && this.root.visible) {
      if (this.boneRig) {
        this.boneRig.getMouthWorldPosition(this.mouthTmp, this.holder);
        this.root.worldToLocal(this.mouthTmp);
        this.carriedGroup.position.copy(this.mouthTmp);
      } else {
        this.carriedGroup.position.set(0, 1.4 * visualMult, 0.8 * visualMult);
      }
      this.carriedGroup.scale.setScalar(Math.max(0.65, visualMult * 0.85));
      this.carriedGroup.rotation.y = this.explicitYaw + userExtraYaw;
    }
  }

  public dispose(parent: THREE.Object3D): void {
    this.disposed = true;
    if (this.retryTimer !== null) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    this.clearProxyMesh();
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.boneRig = null;
    this.actions.clear();
    this.variantActions.clear();
    this.restReverseAction = null;
    this.activeAction = null;
    this.boundMeshes.length = 0;
    this.hpFillMat.dispose();
    if (this.glowtailMesh) {
      this.slopePivot.remove(this.glowtailMesh);
      this.glowtailMesh = null;
    }
    if (this.carriedGroup) {
      this.carriedSkull?.geometry.dispose();
      (this.carriedSkull?.material as THREE.Material | undefined)?.dispose();
      this.carriedEgg?.geometry.dispose();
      (this.carriedEgg?.material as THREE.Material | undefined)?.dispose();
      this.carriedMeat?.geometry.dispose();
      (this.carriedMeat?.material as THREE.Material | undefined)?.dispose();
      this.carriedGroup = null;
    }
    parent.remove(this.root);
  }
}