import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { getDinoSpec } from "../../config/species";
import type { AnimState, GraphicsQuality } from "../../types";
import { bindShadowMaterial } from "../world/shadowCascades";
import {
  ALL_DINO_STATES,
  isOneShotAnim,
  matchDinoClip,
} from "./dinoAnimMatcher";
import { DinoAssetCache } from "./dinoMaterials";

export { DinoAssetCache } from "./dinoMaterials";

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
  private isFarLod = false;

  private readonly boundMeshes: Array<{
    mesh: THREE.Mesh;
    origMat: THREE.Material | THREE.Material[];
    farMat: THREE.Material | THREE.Material[] | null;
  }> = [];

  private mixer: THREE.AnimationMixer | null = null;
  private actions = new Map<
    AnimState,
    { action: THREE.AnimationAction; speedMult: number }
  >();
  private activeAnim: AnimState | null = null;
  private desiredAnim: AnimState = "idle";
  private desiredSpeed = 1;

  constructor(
    speciesId: string,
    cache: DinoAssetCache,
    initialQuality: GraphicsQuality = "low",
  ) {
    this.cache = cache;
    this.quality = initialQuality;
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

    this.holder.visible = false;
    this.slopePivot.add(this.holder, this.shadow);
    this.root.add(this.slopePivot, this.hpGroup);

    void cache
      .loadSpecies(this.speciesId)
      .then((gltf) => {
        if (!this.disposed) this.attachModel(gltf);
      })
      .catch((err) => {
        console.warn(`[DinoRig] Lỗi tải model ${this.speciesId}:`, err);
      });
  }

  private attachModel(gltf: GLTF): void {
    const cloned = cloneSkinned(gltf.scene);
    this.boundMeshes.length = 0;
    cloned.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        bindShadowMaterial(obj.material);
        obj.frustumCulled = false;
        this.boundMeshes.push({ mesh: obj, origMat: obj.material, farMat: null });
      }
    });
    this.applyMeshAppearance();

    cloned.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(cloned);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    if (Number.isFinite(maxDim) && maxDim > 0.05) {
      this.baseScale = Math.max(0.005, Math.min(50, this.targetSize / maxDim));
      this.baseOffsetY = Number.isFinite(box.min.y)
        ? -box.min.y * this.baseScale
        : 0;
    }

    this.holder.add(cloned);
    this.holder.visible = true;

    if (gltf.animations.length > 0) {
      this.mixer = new THREE.AnimationMixer(cloned);
      for (const st of ALL_DINO_STATES) {
        const matched = matchDinoClip(st, gltf.animations);
        if (!matched) continue;
        const action = this.mixer.clipAction(matched.clip);
        this.actions.set(st, { action, speedMult: matched.speedMult });
      }
      this.applyAnimation(this.desiredAnim, this.desiredSpeed, true);
    }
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

  private applyMeshAppearance(): void {
    const castShadows = !this.isFarLod;
    const receiveShadows = !this.isFarLod && this.quality !== "low";
    for (const entry of this.boundMeshes) {
      entry.mesh.castShadow = castShadows;
      entry.mesh.receiveShadow = receiveShadows;
      if (this.isFarLod) {
        if (!entry.farMat) entry.farMat = this.cache.getFarMaterial(entry.origMat);
        entry.mesh.material = entry.farMat;
      } else {
        entry.mesh.material = entry.origMat;
      }
    }
  }

  public setAnimation(state: AnimState, speed = 1): void {
    this.desiredAnim = state;
    this.desiredSpeed = speed;
    this.applyAnimation(state, speed, false);
  }

  private applyAnimation(state: AnimState, speed: number, force: boolean): void {
    if (!this.mixer) return;
    const entry = this.actions.get(state);
    if (!entry) return;
    const nextAction = entry.action;
    const finalSpeed = speed * entry.speedMult;

    if (force || this.activeAnim !== state) {
      const prev = this.activeAnim ? this.actions.get(this.activeAnim)?.action ?? null : null;
      this.activeAnim = state;
      const oneShot = isOneShotAnim(state);
      if (oneShot) {
        nextAction.setLoop(THREE.LoopOnce, 1);
        nextAction.clampWhenFinished = true;
      } else {
        nextAction.setLoop(THREE.LoopRepeat, Infinity);
        nextAction.clampWhenFinished = false;
      }
      if (prev === nextAction && !oneShot && !force) {
        nextAction.timeScale = finalSpeed;
        if (!nextAction.isRunning()) nextAction.play();
        return;
      }
      if (oneShot || force) {
        nextAction.reset();
      } else if (prev && prev !== nextAction) {
        const prevDur = prev.getClip().duration;
        const nextDur = nextAction.getClip().duration;
        if (prevDur > 0 && nextDur > 0) {
          nextAction.time = (prev.time / prevDur) * nextDur;
        }
      }
      nextAction.enabled = true;
      nextAction.setEffectiveWeight(1);
      nextAction.timeScale = finalSpeed;
      nextAction.play();
      if (prev && prev !== nextAction) {
        prev.crossFadeTo(nextAction, 0.16, true);
      }
    } else if (Math.abs(nextAction.timeScale - finalSpeed) > 0.01) {
      nextAction.timeScale = finalSpeed;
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
  ): void {
    const tiltLerp = dt > 0 ? Math.min(1, dt * 10) : 0.25;
    this.smoothPitch += (targetPitch - this.smoothPitch) * tiltLerp;
    this.smoothRoll += (targetRoll - this.smoothRoll) * tiltLerp;

    this.slopePivot.rotation.x =
      this.smoothPitch + crouchBlend * 0.09 + restBlend * 0.05;
    this.slopePivot.rotation.z = this.smoothRoll;

    const scaleYMult = 1 - restBlend * 0.24 - crouchBlend * 0.12;
    const dropY = (restBlend * 0.36 + crouchBlend * 0.16) * visualMult;
    const s = this.baseScale * visualMult;
    this.holder.scale.set(s, s * scaleYMult, s);
    this.holder.position.y = this.baseOffsetY * visualMult * scaleYMult - dropY;
    this.holder.rotation.y = this.explicitYaw + userExtraYaw;

    const sh = visualMult * (1 + restBlend * 0.18);
    this.shadow.scale.set(sh, sh, 1);

    if (dt > 0 && this.mixer && this.root.visible) {
      this.mixer.update(dt);
    }
  }

  public dispose(parent: THREE.Object3D): void {
    this.disposed = true;
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.actions.clear();
    this.boundMeshes.length = 0;
    this.hpFillMat.dispose();
    parent.remove(this.root);
  }
}