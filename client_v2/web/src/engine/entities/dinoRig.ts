import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { getDinoSpec } from "../../config/species";
import type { AnimState, GraphicsQuality } from "../../types";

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

const COMBAT_OR_ROAR_KEYWORDS = [
  "bite",
  "chomp",
  "attack",
  "roar",
  "bellow",
  "scream",
  "screech",
  "alert",
  "tail",
  "whip",
  "swipe",
  "horn",
  "headbutt",
  "butt",
  "strike",
  "stomp",
  "ultimatum",
];

const EXACT_CLIPS: Record<AnimState, string[]> = {
  idle: ["idle", "idle investigate", "idle2", "look forward"],
  walk: ["walk", "walk loop", "slowwalk", "walk slow loop"],
  run: ["run", "sprint loop", "run head loop"],
  bite: ["bite", "attack", "chase bite", "sideswipe"],
  roar: ["roar", "bellow", "alert_start", "attack2"],
  tail: ["attack_tail", "tailwhip", "bite 90 left", "sideswipe", "attack2"],
  rest: ["sleep", "rest", "idle", "idle investigate", "idle2"],
};

const KEYWORD_CLIPS: Record<AnimState, string[]> = {
  idle: ["idle", "stand", "wait", "breathe", "look forward", "rest"],
  walk: ["walk", "trot", "step", "move", "locomotion", "run", "sprint"],
  run: ["sprint", "run", "gallop", "chase", "walk"],
  bite: ["bite", "chomp", "horn", "headbutt", "strike", "attack", "eat"],
  roar: ["roar", "bellow", "screech", "call", "scream", "alert", "nosedirt"],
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

function isTailClip(name: string): boolean {
  return name.includes("tail") || name.includes("whip");
}

function isCombatOrRoarClip(name: string): boolean {
  return COMBAT_OR_ROAR_KEYWORDS.some((kw) => name.includes(kw));
}

function isTransitionClip(name: string): boolean {
  return (
    name.includes("stop") ||
    name.includes("start") ||
    name.includes(" out") ||
    name.includes("to ") ||
    name.includes("back")
  );
}

interface MatchedClip {
  clip: THREE.AnimationClip;
  speedMult: number;
}

function matchClip(
  state: AnimState,
  clips: THREE.AnimationClip[],
): MatchedClip | null {
  if (clips.length === 0) return null;
  const named = clips
    .map((clip) => ({ name: clip.name.toLowerCase(), clip }))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const exact of EXACT_CLIPS[state]) {
    const found = named.find((c) => c.name === exact);
    if (found) return { clip: found.clip, speedMult: 1.0 };
  }

  for (const kw of KEYWORD_CLIPS[state]) {
    const found = named.find((c) => {
      if (!c.name.includes(kw) || isExcludedName(c.name)) return false;
      // Không bao giờ chọn nhầm clip quật đuôi hoặc đòn cắn/gầm cho di chuyển/đứng yên
      if (state !== "tail" && isTailClip(c.name)) return false;
      if (
        (state === "walk" || state === "run") &&
        (isCombatOrRoarClip(c.name) || isTransitionClip(c.name))
      ) {
        return false;
      }
      if (
        (state === "idle" || state === "rest") &&
        (isCombatOrRoarClip(c.name) || isTransitionClip(c.name))
      ) {
        return false;
      }
      return true;
    });
    if (found) {
      // Nếu loài (như T-Rex Apex) thiếu clip 'walk' và phải mượn clip 'run'/'sprint', giảm tốc nhịp chân xuống 0.62x
      const speedMult =
        state === "walk" &&
        (found.name.includes("run") || found.name.includes("sprint"))
          ? 0.62
          : 1.0;
      return { clip: found.clip, speedMult };
    }
  }

  // Fallback an toàn cuối cùng: tuyệt đối không rơi nhầm về 'bite'/'attack' khi đang 'walk'/'idle'/'rest'
  const safe = named.find((c) => {
    if (isExcludedName(c.name)) return false;
    if (state !== "tail" && isTailClip(c.name)) return false;
    if (!isOneShot(state) && isCombatOrRoarClip(c.name)) return false;
    return true;
  });
  return { clip: safe ? safe.clip : clips[0], speedMult: 1.0 };
}

function toFarLambert(mat: THREE.Material): THREE.Material {
  if (!(mat instanceof THREE.MeshStandardMaterial)) return mat;
  return new THREE.MeshLambertMaterial({
    color: mat.color.clone(),
    map: mat.map,
    alphaTest: mat.alphaTest,
    transparent: mat.transparent,
    opacity: mat.opacity,
    side: mat.side,
    vertexColors: mat.vertexColors,
  });
}

function buildFarMaterial(
  origMat: THREE.Material | THREE.Material[],
): THREE.Material | THREE.Material[] {
  return Array.isArray(origMat)
    ? origMat.map(toFarLambert)
    : toFarLambert(origMat);
}

function disposeFarMaterial(
  farMat: THREE.Material | THREE.Material[] | null,
  origMat: THREE.Material | THREE.Material[],
): void {
  if (!farMat) return;
  const farList = Array.isArray(farMat) ? farMat : [farMat];
  const origList = Array.isArray(origMat) ? origMat : [origMat];
  for (let i = 0; i < farList.length; i++) {
    if (farList[i] !== origList[i]) {
      farList[i].dispose();
    }
  }
}

export class DinoAssetCache {
  private readonly loader: GLTFLoader;
  private readonly cache = new Map<string, Promise<GLTF>>();

  public readonly shadowGeom: THREE.CircleGeometry;
  public readonly shadowMat: THREE.MeshBasicMaterial;
  public readonly hpBgGeom: THREE.PlaneGeometry;
  public readonly hpBgMat: THREE.MeshBasicMaterial;
  public readonly hpFillGeom: THREE.PlaneGeometry;

  constructor(loader: GLTFLoader) {
    this.loader = loader;
    this.shadowGeom = new THREE.CircleGeometry(1.35, 20);
    this.shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    this.hpBgGeom = new THREE.PlaneGeometry(2.6, 0.28);
    this.hpBgMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.hpFillGeom = new THREE.PlaneGeometry(2.48, 0.18);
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
    this.hpBgGeom.dispose();
    this.hpBgMat.dispose();
    this.hpFillGeom.dispose();
  }
}

export class DinoRig {
  public readonly speciesId: string;
  public readonly root = new THREE.Group();
  private readonly slopePivot = new THREE.Group();
  private readonly holder = new THREE.Group();
  private readonly shadow: THREE.Mesh;

  // Thanh máu 3D trên đầu (ẩn mặc định, chỉ hiện khi đang đánh nhau)
  private readonly hpGroup = new THREE.Group();
  private readonly hpFillMesh: THREE.Mesh;
  private readonly hpFillMat: THREE.MeshBasicMaterial;
  private readonly nametagHeight: number;

  private readonly targetSize: number;
  private readonly explicitYaw: number;
  private baseScale = 1;
  private baseOffsetY = 0;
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
      for (const st of ALL_STATES) {
        const matched = matchClip(st, gltf.animations);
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
        if (!entry.farMat) {
          entry.farMat = buildFarMaterial(entry.origMat);
        }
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
      const prevEntry = this.activeAnim ? this.actions.get(this.activeAnim) : null;
      const prev = prevEntry?.action ?? null;
      this.activeAnim = state;

      if (isOneShot(state)) {
        nextAction.setLoop(THREE.LoopOnce, 1);
        nextAction.clampWhenFinished = true;
      } else {
        nextAction.setLoop(THREE.LoopRepeat, Infinity);
        nextAction.clampWhenFinished = false;
      }

      if (prev === nextAction && !isOneShot(state) && !force) {
        // Dùng chung clip (vd: walk <-> run trên T-Rex Apex): chỉ chỉnh tốc độ, không giật về frame 0
        nextAction.timeScale = finalSpeed;
        if (!nextAction.isRunning()) nextAction.play();
        return;
      }

      nextAction.reset();
      nextAction.timeScale = finalSpeed;
      nextAction.play();
      if (prev && prev !== nextAction) {
        prev.crossFadeTo(nextAction, 0.14, false);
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
    // Bù góc xoay Y của root để thanh máu luôn quay thẳng mặt về camera
    this.hpGroup.rotateY(-this.root.rotation.y);

    this.hpFillMesh.scale.x = Math.max(0.001, r);
    this.hpFillMesh.position.x = -(1 - r) * 1.24;
    if (r > 0.5) {
      this.hpFillMat.color.setHex(0x22c55e);
    } else if (r > 0.25) {
      this.hpFillMat.color.setHex(0xfacc15);
    } else {
      this.hpFillMat.color.setHex(0xef4444);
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

    if (dt > 0 && this.mixer && this.root.visible) {
      this.mixer.update(dt);
    }
  }

  public dispose(parent: THREE.Object3D): void {
    this.disposed = true;
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.actions.clear();
    for (const entry of this.boundMeshes) {
      disposeFarMaterial(entry.farMat, entry.origMat);
      entry.farMat = null;
    }
    this.boundMeshes.length = 0;
    this.hpFillMat.dispose();
    parent.remove(this.root);
  }
}
