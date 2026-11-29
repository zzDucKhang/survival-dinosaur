import * as THREE from "three";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import {
  foodsMutable,
  localEngineMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { AnimState } from "../../types";
import type { DinoRig } from "../entities/dinoRig";
import type { IWorldMathEngine } from "../wasmBridge";
import type { PlayerInputController } from "./playerInput";

function parseAnim(name: string): AnimState {
  switch (name.toLowerCase()) {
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

export class PlayerMovementController {
  private readonly math: IWorldMathEngine;
  private readonly posBuffer = new Float64Array(3);
  public readonly pos = new THREE.Vector3();
  public rot = 0;
  public stamina = 100;
  public growth = 0.45;
  public restBlend = 0;
  public crouchBlend = 0;
  public desiredAnim: AnimState = "idle";
  private oneShotLeft = 0;
  private animSpeed = 1;
  private lastRespawnSeq = 0;
  private moveSyncAccum = 0;
  private idleHeartbeatAccum = 0;
  private hintCheckAccum = 0;
  private scentUiAccum = 0;
  private lastSentX = 0;
  private lastSentZ = 0;
  private lastSentRot = 0;
  private lastSentAnim: AnimState = "idle";

  constructor(math: IWorldMathEngine) {
    this.math = math;
    this.resetSpawn();
  }

  public resetSpawn(): void {
    const y = this.math.get_entity_ground_height(0, 0);
    this.pos.set(0, y, 0);
    this.rot = 0;
    this.stamina = 100;
    this.growth = 0.45;
    this.restBlend = 0;
    this.crouchBlend = 0;
    this.desiredAnim = "idle";
    this.oneShotLeft = 0;
    this.lastRespawnSeq = 0;
    localTransformMutable.x = 0;
    localTransformMutable.y = y;
    localTransformMutable.z = 0;
    localTransformMutable.rot = 0;
  }

  /** Tính bán kính & chiều cao bước qua đá khớp 100% với domain.CalcEntityBody trên Go Server. */
  private calcBodyMetrics(
    targetSize: number,
    growth: number,
  ): { radius: number; stepHeight: number; visualScale: number } {
    const visualScale = this.math.calc_growth_visual_scale(growth);
    const sizeFactor = Math.max(
      0.72,
      Math.min(1.25, (targetSize > 0 ? targetSize : 4.2) / 4.2),
    );
    return {
      visualScale,
      radius: 0.85 * visualScale * sizeFactor,
      stepHeight: 1.15 * visualScale * sizeFactor,
    };
  }

  public update(
    dt: number,
    nowMs: number,
    rig: DinoRig,
    input: PlayerInputController,
  ): void {
    const st = useGameStore.getState();

    // 1. Giảm thời gian đánh hơi [Q]
    if (localEngineMutable.scentRemaining > 0) {
      localEngineMutable.scentRemaining = Math.max(
        0,
        localEngineMutable.scentRemaining - dt,
      );
      this.scentUiAccum += dt;
      if (
        this.scentUiAccum >= 0.1 ||
        localEngineMutable.scentRemaining === 0
      ) {
        this.scentUiAccum = 0;
        const rounded = Math.round(localEngineMutable.scentRemaining * 10) / 10;
        if (st.scentRemaining !== rounded) {
          useGameStore.setState({ scentRemaining: rounded });
        }
      }
    }

    const spec = getDinoSpec(st.selectedModel);
    const me = st.myId ? playersMutable[st.myId] : undefined;
    const isDead = Boolean(me?.isDead);
    if (isDead) {
      input.clearMovement();
      rig.root.visible = false;
      return;
    }
    rig.root.visible = true;

    const isResting = Boolean(me?.isResting);
    const restUnlockLeft = me?.restUnlockLeft ?? 0;
    const isCrouching = Boolean(me?.isCrouching);
    const hasBoneBreak = (me?.boneBreak ?? 0) > 0;
    const specialCd = me?.specialCd ?? 0;

    this.growth = Math.max(0.3, me?.growth ?? 0.45);
    const body = this.calcBodyMetrics(spec.client.targetSize, this.growth);
    const totalMult = body.visualScale * st.dinoScaleMultiplier;

    // 2. Xử lý kỹ năng đặc trưng [V] (từ bàn phím hoặc nút ActionBar HUD)
    if (localEngineMutable.pendingSpecialFromHud) {
      localEngineMutable.pendingSpecialFromHud = false;
      if (!isResting && specialCd <= 0) {
        input.pendingOneShot = {
          anim: parseAnim(spec.special.anim),
          duration: 0.65,
        };
        ipcSocket.sendSpecial(true);
        if (spec.special.dashDist > 0) {
          const nx = this.pos.x + Math.sin(this.rot) * spec.special.dashDist;
          const nz = this.pos.z + Math.cos(this.rot) * spec.special.dashDist;
          this.math.resolve_entity_pos_3d(
            nx,
            nz,
            body.radius,
            body.stepHeight,
            this.posBuffer,
          );
          this.pos.set(this.posBuffer[0], this.posBuffer[1], this.posBuffer[2]);
        }
      }
    }

    // 3. Đồng bộ hồi sinh & hiệu ứng húc văng từ Server Go
    if (me) {
      const dist = Math.hypot(me.x - this.pos.x, me.z - this.pos.z);
      const recentlyHit = nowMs - localEngineMutable.lastDamagedAtMs < 500;
      const srvRespawn = me.respawnSeq ?? 0;
      if (srvRespawn > this.lastRespawnSeq || dist > 26) {
        this.lastRespawnSeq = srvRespawn;
        const gy =
          typeof me.y === "number" && Number.isFinite(me.y)
            ? me.y
            : this.math.get_entity_ground_height(me.x, me.z);
        this.pos.set(me.x, gy, me.z);
      } else if (recentlyHit && dist > 4.2) {
        const t = Math.min(1, dt * 14);
        this.pos.x += (me.x - this.pos.x) * t;
        this.pos.z += (me.z - this.pos.z) * t;
      }
    }

    // 4. Stamina & Di chuyển WASD
    const blocked = localEngineMutable.inputBlockedByUi;
    const movingFwd = !blocked && !isResting && input.forward && !input.backward;
    const movingBack = !blocked && !isResting && input.backward && !input.forward;
    const turnLeft = !blocked && !isResting && input.left && !input.right;
    const turnRight = !blocked && !isResting && input.right && !input.left;
    const isTurning = turnLeft || turnRight;
    const isMoving = movingFwd || movingBack;
    const isSprinting =
      !blocked &&
      !isResting &&
      !isCrouching &&
      !hasBoneBreak &&
      input.sprint &&
      (movingFwd || isTurning) &&
      this.stamina > 5;

    const nearWater = this.math.is_near_water(this.pos.x, this.pos.z);
    const regenRate = isResting ? 40 : nearWater ? 28 : 16;
    if (isSprinting) {
      this.stamina = Math.max(0, this.stamina - dt * 8.0);
    } else {
      this.stamina = Math.min(100, this.stamina + dt * regenRate);
    }
    const roundedStamina = Math.round(this.stamina);
    if (st.stamina !== roundedStamina) {
      useGameStore.setState({ stamina: roundedStamina });
    }

    if (!isResting && !blocked) {
      const boneMult = hasBoneBreak ? 0.45 : 1.0;
      const turnSpd = spec.client.turnSpeed * 1.25 * (hasBoneBreak ? 0.7 : 1.0);
      const turnDir = movingBack ? -1 : 1;
      if (turnLeft) this.rot += turnSpd * dt * turnDir;
      if (turnRight) this.rot -= turnSpd * dt * turnDir;

      const fx = Math.sin(this.rot);
      const fz = Math.cos(this.rot);
      const agility = 1.15 - 0.14 * Math.min(1.25, this.growth);
      const crouchMult = isCrouching ? 0.55 : 1.0;
      if (movingFwd) {
        const spd =
          (isSprinting ? spec.client.sprintSpeed : spec.client.walkSpeed) *
          agility *
          crouchMult *
          boneMult;
        this.pos.x += fx * spd * dt;
        this.pos.z += fz * spd * dt;
      } else if (movingBack) {
        const spd = spec.client.backSpeed * crouchMult * boneMult;
        this.pos.x -= fx * spd * dt;
        this.pos.z -= fz * spd * dt;
      } else if (isTurning) {
        const spd =
          (isSprinting ? spec.client.sprintSpeed : spec.client.walkSpeed) *
          0.65 *
          crouchMult *
          boneMult;
        this.pos.x += fx * spd * dt;
        this.pos.z += fz * spd * dt;
      }
    }

    // 5. Giải va chạm 3D (bước lên đỉnh đá thấp, chặn sát mép đá cao & thân cây) qua Rust WASM
    this.math.resolve_entity_pos_3d(
      this.pos.x,
      this.pos.z,
      body.radius,
      body.stepHeight,
      this.posBuffer,
    );
    const rx = this.posBuffer[0];
    const targetY = this.posBuffer[1];
    const rz = this.posBuffer[2];
    const ry =
      Math.abs(targetY - this.pos.y) > 4.0
        ? targetY
        : this.pos.y + (targetY - this.pos.y) * Math.min(1, dt * 16);

    this.pos.set(rx, ry, rz);
    localTransformMutable.x = rx;
    localTransformMutable.y = ry;
    localTransformMutable.z = rz;
    localTransformMutable.rot = this.rot;

    // 6. Tư thế nghỉ/rón rén & Animation
    this.restBlend +=
      ((isResting ? 1 : 0) - this.restBlend) * Math.min(1, dt * 7);
    this.crouchBlend +=
      ((!isResting && isCrouching ? 1 : 0) - this.crouchBlend) *
      Math.min(1, dt * 9);

    if (input.pendingOneShot) {
      const shot = input.pendingOneShot;
      input.pendingOneShot = null;
      if (!isResting) {
        this.desiredAnim = shot.anim;
        this.oneShotLeft = shot.duration;
        this.animSpeed = 1;
      }
    }

    if (isResting) {
      this.oneShotLeft = 0;
      this.desiredAnim = "rest";
      this.animSpeed = 0.4;
    } else if (this.oneShotLeft > 0) {
      this.oneShotLeft = Math.max(0, this.oneShotLeft - dt);
    } else {
      this.desiredAnim =
        isMoving || isTurning ? (isSprinting ? "run" : "walk") : "idle";
      if (this.desiredAnim === "walk" || this.desiredAnim === "run") {
        this.animSpeed = hasBoneBreak
          ? 0.52
          : isCrouching
            ? 0.65
            : movingBack
              ? 0.8
              : isSprinting
                ? 1.25
                : 1.0;
      } else {
        this.animSpeed = 1.0;
      }
    }

    rig.root.position.set(rx, ry, rz);
    rig.root.rotation.y = this.rot;
    const extraYaw =
      localEngineMutable.modelYawOffsets[spec.id.toLowerCase()] || 0;
    rig.setAnimation(this.desiredAnim, this.animSpeed);
    rig.updateVisual(dt, totalMult, this.restBlend, this.crouchBlend, extraYaw);

    // 7. Gợi ý hành động (4Hz) đẩy sang HUD
    this.hintCheckAccum += dt;
    if (this.hintCheckAccum >= 0.25) {
      this.hintCheckAccum = 0;
      let nextHint: string | null = null;
      if (isResting) {
        nextHint =
          restUnlockLeft > 0
            ? `💤 Đang nghỉ ngơi (+20 HP/s) — Mở khóa đứng dậy sau ${restUnlockLeft.toFixed(1)}s`
            : "💤 Đang nghỉ ngơi (+20 HP/s) — Bấm [H] để đứng dậy";
      } else if (nearWater && (me?.thirst ?? 90) < 99) {
        nextHint = "💧 Bấm [G] để Uống nước (+Khát & Cầm máu)";
      } else {
        const desiredFood = spec.diet === "carnivore" ? "meat" : "plant";
        let nearFood = false;
        for (const id in foodsMutable) {
          const f = foodsMutable[id];
          if (
            f &&
            f.type === desiredFood &&
            f.amount > 0 &&
            Math.hypot(f.x - rx, f.z - rz) < 8
          ) {
            nearFood = true;
            break;
          }
        }
        if (nearFood) {
          nextHint =
            desiredFood === "meat"
              ? "🥩 Bấm [G] để Ăn thịt (+Máu & +11% Trưởng thành)"
              : "🌿 Bấm [G] để Ăn bụi quả (+Máu & +11% Trưởng thành)";
        }
      }
      if (st.actionHint !== nextHint) {
        useGameStore.setState({ actionHint: nextHint });
      }
    }

    // 8. Tự xóa Waypoint khi đã tới gần (< 6m)
    if (st.mapWaypoint) {
      const dx = rx - st.mapWaypoint.x;
      const dz = rz - st.mapWaypoint.z;
      if (dx * dx + dz * dz < 36) {
        st.setMapWaypoint(null);
      }
    }

    // 9. Đồng bộ vị trí lên Go Server (:8080) ở 20Hz hoặc heartbeat 4Hz
    this.moveSyncAccum += dt;
    this.idleHeartbeatAccum += dt;
    if (!isResting && this.moveSyncAccum >= 0.05) {
      const changed =
        Math.abs(rx - this.lastSentX) > 0.015 ||
        Math.abs(rz - this.lastSentZ) > 0.015 ||
        Math.abs(this.rot - this.lastSentRot) > 0.005 ||
        this.desiredAnim !== this.lastSentAnim;
      if (changed || this.idleHeartbeatAccum >= 0.25) {
        this.moveSyncAccum = 0;
        this.idleHeartbeatAccum = 0;
        this.lastSentX = rx;
        this.lastSentZ = rz;
        this.lastSentRot = this.rot;
        this.lastSentAnim = this.desiredAnim;
        ipcSocket.sendMove(rx, ry, rz, this.rot, this.desiredAnim);
      }
    }
  }
}