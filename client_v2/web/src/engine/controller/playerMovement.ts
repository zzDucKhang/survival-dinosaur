import * as THREE from "three";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import {
  localEngineMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { AnimState } from "../../types";
import { calcDinoBodyMetrics } from "../entities/dinoMaterials";
import type { DinoRig } from "../entities/dinoRig";
import { floatingOrigin } from "../floatingOrigin";
import type { IWorldMathEngine } from "../wasmBridge";
import { computeActionHint } from "./interactionHints";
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
  private readonly poseBuffer = new Float64Array(5); // [rx, ry, rz, pitch, roll]
  public readonly pos = new THREE.Vector3();
  public rot = 0;
  public stamina = 100;
  public growth = 0.45;
  public restBlend = 0;
  public crouchBlend = 0;
  public desiredAnim: AnimState = "idle";
  private sprintExhausted = false;
  private blockedAnimHold = 0;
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
    this.sprintExhausted = false;
    this.blockedAnimHold = 0;
    this.oneShotLeft = 0;
    this.lastRespawnSeq = 0;
    localTransformMutable.x = 0;
    localTransformMutable.y = y;
    localTransformMutable.z = 0;
    localTransformMutable.rot = 0;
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
      if (this.scentUiAccum >= 0.1 || localEngineMutable.scentRemaining === 0) {
        this.scentUiAccum = 0;
        const rounded = Math.round(localEngineMutable.scentRemaining * 10) / 10;
        if (st.scentRemaining !== rounded) {
          useGameStore.setState({ scentRemaining: rounded });
        }
      }
    }

    const spec = getDinoSpec(st.selectedModel);
    const me = st.myId ? playersMutable[st.myId] : undefined;
    if (me?.isDead) {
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
    const body = calcDinoBodyMetrics(spec.client.targetSize, this.growth);
    const totalMult = body.visualScale * st.dinoScaleMultiplier;

    // 2. Xử lý kỹ năng đặc trưng [V]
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
            this.poseBuffer,
          );
          this.pos.set(this.poseBuffer[0], this.poseBuffer[1], this.poseBuffer[2]);
        }
      }
    }

    // 3. Đồng bộ hồi sinh & húc văng từ Server Go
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

    // 4. Stamina & Di chuyển
    const blocked = localEngineMutable.inputBlockedByUi;
    const movingFwd = !blocked && !isResting && input.forward && !input.backward;
    const movingBack = !blocked && !isResting && input.backward && !input.forward;
    const turnLeft = !blocked && !isResting && input.left && !input.right;
    const turnRight = !blocked && !isResting && input.right && !input.left;
    const isTurning = turnLeft || turnRight;
    const isMoving = movingFwd || movingBack;

    if (this.stamina <= 0.5) {
      this.sprintExhausted = true;
    } else if (
      this.sprintExhausted &&
      (this.stamina >= 15 || (!input.sprint && this.stamina >= 6))
    ) {
      this.sprintExhausted = false;
    }

    const isSprinting =
      !blocked &&
      !isResting &&
      !isCrouching &&
      !hasBoneBreak &&
      input.sprint &&
      (movingFwd || isTurning) &&
      !this.sprintExhausted &&
      this.stamina > 0.5;

    const prevX = this.pos.x;
    const prevZ = this.pos.z;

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

    const targetX = this.pos.x;
    const targetZ = this.pos.z;
    const intendedStep = Math.hypot(targetX - prevX, targetZ - prevZ);

    // 5. Giải va chạm 3D + trượt tiếp tuyến + lấy góc nghiêng bám dốc 4 điểm chân
    this.math.resolve_entity_pose_3d(
      targetX,
      targetZ,
      this.rot,
      body.radius,
      body.stepHeight,
      body.halfLen,
      body.halfWidth,
      this.poseBuffer,
    );
    let rx = this.poseBuffer[0];
    let targetY = this.poseBuffer[1];
    let rz = this.poseBuffer[2];
    let targetPitch = this.poseBuffer[3];
    let targetRoll = this.poseBuffer[4];

    const fwdX = Math.sin(this.rot);
    const fwdZ = Math.cos(this.rot);
    if (movingFwd && intendedStep > 1e-4) {
      const actualDx = rx - prevX;
      const actualDz = rz - prevZ;
      const forwardAdvance = actualDx * fwdX + actualDz * fwdZ;
      if (forwardAdvance < intendedStep * 0.25) {
        const pushX = rx - targetX;
        const pushZ = rz - targetZ;
        const pushLen = Math.hypot(pushX, pushZ);
        if (pushLen > 1e-4) {
          let tx = -pushZ / pushLen;
          let tz = pushX / pushLen;
          if (tx * fwdX + tz * fwdZ < 0) {
            tx = -tx;
            tz = -tz;
          }
          const slideX = prevX + tx * intendedStep;
          const slideZ = prevZ + tz * intendedStep;
          this.math.resolve_entity_pose_3d(
            slideX,
            slideZ,
            this.rot,
            body.radius,
            body.stepHeight,
            body.halfLen,
            body.halfWidth,
            this.poseBuffer,
          );
          const slideStep = Math.hypot(
            this.poseBuffer[0] - prevX,
            this.poseBuffer[2] - prevZ,
          );
          if (slideStep > Math.hypot(actualDx, actualDz) + 1e-4) {
            rx = this.poseBuffer[0];
            targetY = this.poseBuffer[1];
            rz = this.poseBuffer[2];
            targetPitch = this.poseBuffer[3];
            targetRoll = this.poseBuffer[4];
          }
        }
      }
    }

    const finalStep = Math.hypot(rx - prevX, rz - prevZ);
    const isHeadOnStuck =
      (movingFwd || isTurning) &&
      intendedStep > 1e-4 &&
      finalStep < intendedStep * 0.15;
    if (isHeadOnStuck) {
      this.blockedAnimHold += dt;
    } else {
      this.blockedAnimHold = 0;
    }

    const nearWater = this.math.is_near_water(rx, rz);
    const regenRate = isResting ? 40 : nearWater ? 28 : 16;
    if (isSprinting && !isHeadOnStuck) {
      this.stamina = Math.max(0, this.stamina - dt * 8.0);
    } else if (!isSprinting) {
      this.stamina = Math.min(100, this.stamina + dt * regenRate);
    }

    const roundedStamina = Math.round(this.stamina);
    if (st.stamina !== roundedStamina) {
      useGameStore.setState({ stamina: roundedStamina });
    }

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
    this.restBlend += ((isResting ? 1 : 0) - this.restBlend) * Math.min(1, dt * 7);
    this.crouchBlend +=
      ((!isResting && isCrouching ? 1 : 0) - this.crouchBlend) * Math.min(1, dt * 9);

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
      const suppressRun = isHeadOnStuck && this.blockedAnimHold >= 0.12;
      this.desiredAnim = suppressRun
        ? finalStep > 1e-4
          ? "walk"
          : "idle"
        : isMoving || isTurning
          ? isSprinting
            ? "run"
            : "walk"
          : "idle";
      this.animSpeed =
        this.desiredAnim === "walk" || this.desiredAnim === "run"
          ? hasBoneBreak
            ? 0.52
            : isCrouching
              ? 0.65
              : movingBack
                ? 0.8
                : isSprinting
                  ? 1.25
                  : 1.0
          : 1.0;
    }

    rig.root.position.set(
      rx - floatingOrigin.originX,
      ry,
      rz - floatingOrigin.originZ,
    );
    rig.root.rotation.y = this.rot;
    const extraYaw = localEngineMutable.modelYawOffsets[spec.id.toLowerCase()] || 0;
    rig.setAnimation(this.desiredAnim, this.animSpeed);
    rig.updateVisual(
      dt,
      totalMult,
      this.restBlend,
      this.crouchBlend,
      extraYaw,
      targetPitch,
      targetRoll,
    );

    // 7. Gợi ý hành động (4Hz) + tự xóa Waypoint
    this.hintCheckAccum += dt;
    if (this.hintCheckAccum >= 0.25) {
      this.hintCheckAccum = 0;
      const nextHint = computeActionHint(
        rx,
        rz,
        spec.diet,
        nearWater,
        me?.thirst ?? 90,
        isResting,
        restUnlockLeft,
      );
      if (st.actionHint !== nextHint) {
        useGameStore.setState({ actionHint: nextHint });
      }
    }

    if (st.mapWaypoint) {
      const dx = rx - st.mapWaypoint.x;
      const dz = rz - st.mapWaypoint.z;
      if (dx * dx + dz * dz < 36) st.setMapWaypoint(null);
    }

    // 8. Đồng bộ Go Server ở 20Hz / heartbeat 4Hz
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