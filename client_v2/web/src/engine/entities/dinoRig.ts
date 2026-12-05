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
  private proxyGroup: THREE.Group | null = null;
  private proxyGeoms: THREE.BufferGeometry[] = [];
  private proxyMat: THREE.Material | null = null;
  private retryTimer: number | null = null;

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
    priorityLoad = false,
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
    if (this.retryTimer !== null) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    this.clearProxyMesh();
    this.mixer?.stopAllAction();
    this.mixer = null;
    this.actions.clear();
    this.boundMeshes.length = 0;
    this.hpFillMat.dispose();
    parent.remove(this.root);
  }
}