import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { getDinoSpec } from "../../config/species";
import type { AnimState } from "../../types";

const EXCLUDED_ANIM_KEYWORDS = [
  "human",
  "death",
  "die",
  "dead",
  "fall",
  "wounded",
  "hit",
  "stun",
  "shake",
  "sneeze",
  "climb",
];

const EXACT_CLIPS: Record<AnimState, string[]> = {
  idle: ["idle", "idle2", "idle investigate"],
  walk: ["walk", "walk loop", "slowwalk", "walk slow loop"],
  run: ["run", "sprint loop", "run head loop"],
  bite: ["bite", "attack", "chase bite", "sideswipe"],
  roar: ["roar", "bellow", "attack2"],
  tail: ["attack_tail", "tailwhip", "bite 90 left", "attack3"],
  rest: ["sleep", "rest", "idle", "idle2"],
};

const KEYWORD_CLIPS: Record<AnimState, string[]> = {
  idle: ["idle", "stand", "wait", "breathe", "look forward", "rest"],
  walk: ["walk", "trot", "step", "move", "locomotion"],
  run: ["sprint", "run", "gallop", "chase", "walk"],
  bite: ["bite", "attack", "horn", "headbutt", "chomp", "strike", "eat"],
  roar: ["roar", "bellow", "screech", "call", "scream", "alert"],
  tail: ["tail", "whip", "swipe", "stomp", "attack2", "attack"],
  rest: ["sleep", "rest", "sit", "lie", "crouch", "idle", "stand"],
};

const ALL_STATES: AnimState[] = [
  "idle",
  "walk",
  "run",
  "bite",
  "roar",
  "tail",
  "rest",
];

function isOneShot(state: AnimState): boolean {
  return state === "bite" || state === "roar" || state === "tail";
}

function isExcludedName(name: string): boolean {
  return EXCLUDED_ANIM_KEYWORDS.some((bad) => name.includes(bad));
}

function matchClip(
  state: AnimState,
  clips: THREE.AnimationClip[],
): THREE.AnimationClip | null {
  if (clips.length === 0) return null;
  const named = clips
    .map((clip) => ({ name: clip.name.toLowerCase(), clip }))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const exact of EXACT_CLIPS[state]) {
    const found = named.find((c) => c.name === exact);
    if (found) return found.clip;
  }

  for (const kw of KEYWORD_CLIPS[state]) {
    const found = named.find((c) => {
      if (!c.name.includes(kw) || isExcludedName(c.name)) return false;
      if (
        (state === "walk" || state === "run") &&
        (c.name.includes("stop") ||
          c.name.includes("back") ||
          c.name.includes("bite") ||
          c.name.includes("butt"))
      ) {
        return false;
      }
      if (
        (state === "idle" || state === "rest") &&
        (c.name.includes("attack") || c.name.includes("alert"))
      ) {
        return false;
      }
      return true;
    });
    if (found) return found.clip;
  }

  const safe = named.find((c) => !isExcludedName(c.name));
  if (safe) return safe.clip;
  return state === "walk" || state === "run"
    ? clips[1] || clips[0]
    : clips[0];
}

export class DinoAssetCache {
  private readonly loader: GLTFLoader;
  private readonly cache = new Map<string, Promise<GLTF>>();
  public readonly shadowGeom: THREE.CircleGeometry;
  public readonly shadowMat: THREE.MeshBasicMaterial;

  constructor(loader: GLTFLoader) {
    this.loader = loader;
    this.shadowGeom = new THREE.CircleGeometry(1.35, 20);
    this.shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
  }

  public loadSpecies(speciesId: string): Promise<GLTF> {
    const key = speciesId.toLowerCase();
    let promise = this.cache.get(key);
    if (!promise) {
      const spec = getDinoSpec(key);
      promise = this.loader.loadAsync(`/models/dino/${spec.fileName}`);
      this.cache.set(key, promise);
    }
    return promise;
  }

  public dispose(): void {
    this.shadowGeom.dispose();
    this.shadowMat.dispose();
  }
}

export class DinoRig {
  public readonly speciesId: string;
  public readonly root = new THREE.Group();
  private readonly slopePivot = new THREE.Group();
  private readonly holder = new THREE.Group();
  private readonly shadow: THREE.Mesh;

  private readonly targetSize: number;
  private readonly explicitYaw: number;
  private baseScale = 1;
  private baseOffsetY = 0;
  private disposed = false;

  private mixer: THREE.AnimationMixer | null = null;
  private actions = new Map<AnimState, THREE.AnimationAction>();
  private activeAnim: AnimState | null = null;
  private desiredAnim: AnimState = "idle";
  private desiredSpeed = 1;

  constructor(speciesId: string, cache: DinoAssetCache) {
    const spec = getDinoSpec(speciesId);
    this.speciesId = spec.id.toLowerCase();
    this.targetSize = spec.client.targetSize;
    this.explicitYaw = spec.client.rotationOffset;

    this.shadow = new THREE.Mesh(cache.shadowGeom, cache.shadowMat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = 0.06;

    this.holder.visible = false;
    this.slopePivot.add(this.holder, this.shadow);
    this.root.add(this.slopePivot);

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
    cloned.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        obj.frustumCulled = false;
      }
    });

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
      for (const st of ALL_STATES) {
        const clip = matchClip(st, gltf.animations);
        if (!clip) continue;
        const action = this.mixer.clipAction(clip);
        if (isOneShot(st)) {
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
        } else {
          action.setLoop(THREE.LoopRepeat, Infinity);
        }
        this.actions.set(st, action);
      }
      this.applyAnimation(this.desiredAnim, this.desiredSpeed, true);
    }
  }

  public setAnimation(state: AnimState, speed = 1): void {
    this.desiredAnim = state;
    this.desiredSpeed = speed;
    this.applyAnimation(state, speed, false);
  }

  private applyAnimation(state: AnimState, speed: number, force: boolean): void {
    if (!this.mixer) return;
    const nextAction = this.actions.get(state);
    if (!nextAction) return;

    if (force || this.activeAnim !== state) {
      const prev = this.activeAnim ? this.actions.get(this.activeAnim) : null;
      this.activeAnim = state;
      nextAction.reset();
      nextAction.timeScale = speed;
      nextAction.play();
      if (prev && prev !== nextAction) {
        prev.crossFadeTo(nextAction, 0.14, false);
      }
    } else if (Math.abs(nextAction.timeScale - speed) > 0.01) {
      nextAction.timeScale = speed;
    }
  }

  public updateVisual(
    dt: number,
    visualMult: number,
    restBlend: number,
    crouchBlend: number,
    userExtraYaw: number,
  ): void {
    this.slopePivot.rotation.x = crouchBlend * 0.09 + restBlend * 0.05;

    const scaleYMult = 1 - restBlend * 0.24 - crouchBlend * 0.12;
    const dropY = (restBlend * 0.36 + crouchBlend * 0.16) * visualMult;
    const s = this.baseScale * visualMult;
    this.holder.scale.set(s, s * scaleYMult, s);
    this.holder.position.y =
      this.baseOffsetY * visualMult * scaleYMult - dropY;
    this.holder.rotation.y = this.explicitYaw + userExtraYaw;

    const sh = visualMult * (1 + restBlend * 0.18);
    this.shadow.scale.set(sh, sh, 1);

    if (this.mixer && this.root.visible) {
      this.mixer.update(dt);
    }
  }

  public dispose(parent: THREE.Object3D): void {
    this.disposed = true;
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.actions.clear();
    parent.remove(this.root);
  }
}