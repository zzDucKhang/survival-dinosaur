import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { localEngineMutable, playersMutable } from "../../store/mutableCache";
import type { AnimState } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
import { DinoAssetCache, DinoRig } from "./dinoRig";

interface RemoteEntry {
  rig: DinoRig;
  speciesId: string;
  wasCulled: boolean;
  x: number;
  z: number;
  rot: number;
  restBlend: number;
  crouchBlend: number;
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

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
  ) {
    this.scene = scene;
    this.math = math;
    this.cache = new DinoAssetCache(loader);
  }

  public ensureLocalRig(isJoined: boolean, modelId: string): DinoRig | null {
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
      this.localRig = new DinoRig(clean, this.cache);
      this.localSpecies = clean;
      this.scene.add(this.localRig.root);
    }
    return this.localRig;
  }

  public syncRemotes(
    dt: number,
    myId: string | null,
    myPackId: string,
    playerPos: THREE.Vector3,
    dinoScaleMultiplier: number,
  ): void {
    // 1. Gỡ các entity đã rời phòng hoặc đổi loài
    for (const [id, entry] of this.remotes) {
      const p = playersMutable[id];
      const nextSpecies = (p?.model || "trex").toLowerCase();
      if (!p || id === myId || entry.speciesId !== nextSpecies) {
        entry.rig.dispose(this.scene);
        this.remotes.delete(id);
      }
    }

    // 2. Spawn các Bot AI & Người chơi mới
    for (const id in playersMutable) {
      if (id === myId || this.remotes.has(id)) continue;
      const p = playersMutable[id];
      if (!p) continue;
      const speciesId = (p.model || "trex").toLowerCase();
      const rig = new DinoRig(speciesId, this.cache);
      const y = this.math.get_entity_ground_height(p.x, p.z);
      rig.root.position.set(p.x, y, p.z);
      rig.root.rotation.y = p.rot;
      this.scene.add(rig.root);

      this.remotes.set(id, {
        rig,
        speciesId,
        wasCulled: false,
        x: p.x,
        z: p.z,
        rot: p.rot,
        restBlend: 0,
        crouchBlend: 0,
      });
    }

    // 3. Nội suy chuyển động + Distance Culling (150m thường / 280m đồng đội)
    const posLerp = Math.min(1, dt * 12);
    const rotLerp = Math.min(1, dt * 10);

    for (const [id, entry] of this.remotes) {
      const p = playersMutable[id];
      if (!p) continue;

      const dx = p.x - playerPos.x;
      const dz = p.z - playerPos.z;
      const isPackmate = Boolean(
        !p.isAi && myPackId && p.packId === myPackId,
      );
      const cullDist = isPackmate ? 280 : 150;

      if (dx * dx + dz * dz > cullDist * cullDist) {
        entry.rig.root.visible = false;
        entry.wasCulled = true;
        continue;
      }

      entry.rig.root.visible = true;
      if (entry.wasCulled) {
        entry.wasCulled = false;
        entry.x = p.x;
        entry.z = p.z;
        entry.rot = p.rot;
      } else {
        entry.x += (p.x - entry.x) * posLerp;
        entry.z += (p.z - entry.z) * posLerp;
        entry.rot = lerpAngle(entry.rot, p.rot, rotLerp);
      }

      const ny = this.math.get_entity_ground_height(entry.x, entry.z);
      entry.rig.root.position.set(entry.x, ny, entry.z);
      entry.rig.root.rotation.y = entry.rot;

      const growth = p.growth && p.growth > 0 ? p.growth : 0.9;
      const visualMult =
        this.math.calc_growth_visual_scale(growth) * dinoScaleMultiplier;

      entry.restBlend +=
        ((p.isResting ? 1 : 0) - entry.restBlend) * Math.min(1, dt * 7);
      entry.crouchBlend +=
        ((!p.isResting && p.isCrouching ? 1 : 0) - entry.crouchBlend) *
        Math.min(1, dt * 9);

      const extraYaw =
        localEngineMutable.modelYawOffsets[entry.speciesId] || 0;
      const anim: AnimState = p.isResting ? "rest" : parseAnimState(p.anim);
      entry.rig.setAnimation(anim, p.isResting ? 0.4 : 1.0);
      entry.rig.updateVisual(
        dt,
        visualMult,
        entry.restBlend,
        entry.crouchBlend,
        extraYaw,
      );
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