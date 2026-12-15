import * as THREE from "three";
import { getDinoSpec } from "../../config/species";
import { getPlayerModifiers } from "../../config/genetics";
import { WORLD_CONFIG } from "../../config/world";
import { ipcSocket } from "../../services/ipcSocket";
import { liveTuningMutable } from "../../store/liveTuning";
import {
  localEngineMutable,
  localTransformMutable,
  playersMutable,
  worldEventsMutable,
} from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { AnimState } from "../../types";
import { calcDinoBodyMetrics } from "../entities/dinoMaterials";
import type { AnimVariant, DinoRig } from "../entities/dinoRig";
import type { StrideInput } from "../entities/dinoStride";
import { floatingOrigin } from "../floatingOrigin";
import type { CombatFxManager } from "../vfx/combatFx";
import type { IWorldMathEngine } from "../wasmBridge";
import { computeActionHint } from "./interactionHints";
import type { PlayerInputController } from "./playerInput";

function parseAnim(name: string): AnimState {
  switch (name.toLowerCase()) {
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

export class PlayerMovementController {
  private readonly math: IWorldMathEngine;
  private readonly poseBuffer = new Float64Array(5); // [rx, ry, rz, pitch, roll]
  public readonly pos = new THREE.Vector3();
  public rot = 0;
  public stamina = 100;
  public oxygen = 100;
  public growth = 0.45;
  public isFlying = false;
  public verticalVel = 0;
  public restBlend = 0;
  public crouchBlend = 0;
  public desiredAnim: AnimState = "idle";
  private sprintExhausted = false;
  private blockedAnimHold = 0;
  private oneShotLeft = 0;
  private dashLeft = 0;
  private dashSpeed = 0;
  private deathHoldTimer = 0;
  private lastHandledHitMs = 0;
  private activeCallType = 1;
  private swimRippleAccum = 0;
  private dustAccum = 0;
  private bleedDripAccum = 0;
  private animSpeed = 1;
  private smoothSpeed = 0;
  private smoothBankRoll = 0;
  private lastRespawnSeq = 0;
  private lastAgePct = 15;
  private moveSyncAccum = 0;
  private idleHeartbeatAccum = 0;
  private hintCheckAccum = 0;
  private scentUiAccum = 0;
  private lastSentX = 0;
  private lastSentY = 0;
  private lastSentZ = 0;
  private lastSentRot = 0;
  private lastSentAnim: AnimState = "idle";
  private lastSentFlying = false;
  private flyTakeoffGrace = 0;

  constructor(math: IWorldMathEngine) {
    this.math = math;
    this.resetSpawn();
  }

  public resetSpawn(): void {
    const y = this.math.get_entity_ground_height(0, 0);
    this.pos.set(0, y, 0);
    this.rot = 0;
    this.stamina = 100;
    this.oxygen = 100;
    this.growth = 0.45;
    this.isFlying = false;
    this.verticalVel = 0;
    this.restBlend = 0;
    this.crouchBlend = 0;
    this.desiredAnim = "idle";
    this.sprintExhausted = false;
    this.blockedAnimHold = 0;
    this.oneShotLeft = 0;
    this.dashLeft = 0;
    this.dashSpeed = 0;
    this.deathHoldTimer = 0;
    this.lastHandledHitMs = 0;
    this.smoothSpeed = 0;
    this.smoothBankRoll = 0;
    this.lastRespawnSeq = 0;
    this.lastAgePct = 15;
    this.lastSentX = 0;
    this.lastSentY = y;
    this.lastSentZ = 0;
    this.lastSentFlying = false;
    this.flyTakeoffGrace = 0;
    localTransformMutable.x = 0;
    localTransformMutable.y = y;
    localTransformMutable.z = 0;
    localTransformMutable.rot = 0;
    localTransformMutable.isFlying = false;
  }

  public update(
    dt: number,
    nowMs: number,
    rig: DinoRig,
    input: PlayerInputController,
    lookYaw = 0,
    lookPitch = 0,
    combatFx?: CombatFxManager,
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
    const mods = getPlayerModifiers(me);
    rig.setMutations(me?.mutations);
    rig.setSkinId(me?.skinId);
    rig.setCarryingKind(me?.carryingKind);
    this.growth = Math.max(0.28, me?.growth ?? 0.43);
    const body = calcDinoBodyMetrics(spec.client.targetSize, this.growth);
    localEngineMutable.playerRadius = body.radius;
    const totalMult = body.visualScale * st.dinoScaleMultiplier;

    if (me?.isDead) {
      input.clearMovement();
      this.isFlying = false;
      this.verticalVel = 0;
      localTransformMutable.isFlying = false;
      this.dashLeft = 0;
      this.oneShotLeft = 0;
      localEngineMutable.activeActionAnim = null;
      localEngineMutable.activeActionRemaining = 0;
      this.deathHoldTimer += dt;
      if (this.deathHoldTimer < 1.8) {
        rig.root.visible = true;
        rig.setBonePoseInput({
          lookYaw: 0,
          lookPitch: 0,
          turnInput: 0,
          isDead: true,
        });
        rig.setAnimation("death", 1.0);
        rig.updateVisual(dt, totalMult, 0, 0, 0, 0, 0);
      } else {
        rig.root.visible = false;
      }
      return;
    }
    this.deathHoldTimer = 0;
    rig.root.visible = true;

    const isResting = Boolean(me?.isResting);
    const restUnlockLeft = me?.restUnlockLeft ?? 0;
    const isCrouching = Boolean(me?.isCrouching);
    const hasBoneBreak = (me?.boneBreak ?? 0) > 0;
    const specialCd = me?.specialCd ?? 0;
    const canFly = Boolean(spec.canFly || me?.canFly);

    if (this.flyTakeoffGrace > 0) {
      this.flyTakeoffGrace = Math.max(0, this.flyTakeoffGrace - dt);
    }
    input.updateFlightHold(canFly, this.isFlying);
    if (!canFly || isResting || this.stamina <= 1) {
      this.isFlying = false;
    } else if (input.consumeTakeoff() && !this.isFlying && this.stamina > 5) {
      this.isFlying = true;
      this.flyTakeoffGrace = 0.25;
      this.pos.y += 1.4;
      this.verticalVel = 7.5;
      if (isCrouching) {
        ipcSocket.sendCrouch(false);
      }
    }

    // 2. Xử lý kỹ năng đặc trưng [V] & phản ứng trúng đòn
    if (localEngineMutable.lastDamagedAtMs > this.lastHandledHitMs) {
      this.lastHandledHitMs = localEngineMutable.lastDamagedAtMs;
      localEngineMutable.cameraJolt = 0.22;
      if (!isResting && this.oneShotLeft <= 0) {
        this.desiredAnim = "hit";
        this.oneShotLeft = Math.min(0.6, rig.getStateDuration("hit", 0.35));
        this.animSpeed = 1;
      }
    }

    if (localEngineMutable.pendingSpecialFromHud && this.oneShotLeft <= 0) {
      localEngineMutable.pendingSpecialFromHud = false;
      if (!isResting && specialCd <= 0) {
        input.pendingOneShot = {
          anim: parseAnim(spec.special.anim),
        };
        ipcSocket.sendSpecial(true);
        if (spec.special.dashDist > 0) {
          this.dashLeft = 0.24;
          this.dashSpeed = spec.special.dashDist / 0.24;
        }
      }
    }

    // 3. Đồng bộ hồi sinh, nhận trứng/chuyển sinh & húc văng từ Server Go
    if (me) {
      const dist = Math.hypot(me.x - this.pos.x, me.z - this.pos.z);
      const recentlyHit = nowMs - localEngineMutable.lastDamagedAtMs < 500;
      const srvRespawn = me.respawnSeq ?? 0;
      const srvAge = me.agePct ?? this.lastAgePct;
      const ageDropped = srvAge < this.lastAgePct - 10;
      this.lastAgePct = srvAge;
      if (srvRespawn > this.lastRespawnSeq || dist > 14 || ageDropped) {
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
      (!isCrouching || this.isFlying) &&
      !hasBoneBreak &&
      input.sprint &&
      (movingFwd || isTurning) &&
      !this.sprintExhausted &&
      this.stamina > 0.5;

    const prevX = this.pos.x;
    const prevZ = this.pos.z;

    const isSwimming = !this.isFlying && this.pos.y < WORLD_CONFIG.waterLevel - 0.3;
    const swimMult = isSwimming ? 0.72 * (spec.waterSpeedMult ?? 1.0) : 1.0;

    if (!isResting && !blocked) {
      const boneMult = hasBoneBreak ? 0.45 : 1.0;
      const turnSpd = spec.client.turnSpeed * 1.25 * (hasBoneBreak ? 0.7 : 1.0);
      const turnDir = movingBack ? -1 : 1;
      if (turnLeft) this.rot += turnSpd * dt * turnDir;
      if (turnRight) this.rot -= turnSpd * dt * turnDir;

      const fx = Math.sin(this.rot);
      const fz = Math.cos(this.rot);
      let targetSpeed = 0;
      if (this.dashLeft > 0) {
        const dashDt = Math.min(dt, this.dashLeft);
        this.dashLeft = Math.max(0, this.dashLeft - dt);
        this.pos.x += fx * this.dashSpeed * dashDt;
        this.pos.z += fz * this.dashSpeed * dashDt;
        this.smoothSpeed = this.dashSpeed;
      } else {
        const agility = 1.15 - 0.14 * Math.min(1.25, this.growth);
        const crouchMult = !this.isFlying && isCrouching ? 0.55 : 1.0;
        const flySpeedMult = this.isFlying ? (isSprinting ? 1.45 : 1.15) : 1.0;
        const bmCarnivoreMult =
          worldEventsMutable.bloodMoonActive && spec.diet === "carnivore" ? 1.06 : 1.0;
        const relicMult = (me?.relicBuffLeft ?? 0) > 0 ? 1.2 : 1.0;
        const speedMult =
          liveTuningMutable.speedMult * mods.speedMult * bmCarnivoreMult * flySpeedMult * relicMult;
        if (movingFwd) {
          targetSpeed =
            (isSprinting ? spec.client.sprintSpeed : spec.client.walkSpeed) *
            agility *
            crouchMult *
            boneMult *
            swimMult *
            speedMult;
        } else if (movingBack) {
          targetSpeed =
            -spec.client.backSpeed * crouchMult * boneMult * swimMult * speedMult;
        } else if (isTurning) {
          targetSpeed =
            (isSprinting ? spec.client.sprintSpeed : spec.client.walkSpeed) *
            0.18 *
            crouchMult *
            boneMult *
            swimMult *
            speedMult;
        }
        const accelRate = this.isFlying
          ? Math.min(4.8, liveTuningMutable.accelSmooth * 0.65)
          : liveTuningMutable.accelSmooth;
        const accel = Math.min(1, dt * accelRate);
        this.smoothSpeed += (targetSpeed - this.smoothSpeed) * accel;
        if (Math.abs(this.smoothSpeed) > 0.01) {
          this.pos.x += fx * this.smoothSpeed * dt;
          this.pos.z += fz * this.smoothSpeed * dt;
        }
      }
    } else {
      this.dashLeft = 0;
      this.smoothSpeed = 0;
    }

    const targetX = this.pos.x;
    const targetZ = this.pos.z;
    const intendedStep = Math.hypot(targetX - prevX, targetZ - prevZ);

    // 5. Giải va chạm 3D (chỉ đẩy vật cản mặt đất khi chưa bay cao trên +4m)
    const rawGroundY = this.math.get_entity_ground_height(targetX, targetZ);
    const highAirborne = this.isFlying && this.pos.y > rawGroundY + 4.0;
    let rx = targetX;
    let targetY = rawGroundY;
    let rz = targetZ;
    let targetPitch = 0;
    let targetRoll = 0;

    if (!highAirborne) {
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
      rx = this.poseBuffer[0];
      targetY = this.poseBuffer[1];
      rz = this.poseBuffer[2];
      targetPitch = this.isFlying ? 0 : this.poseBuffer[3];
      targetRoll = this.isFlying ? 0 : this.poseBuffer[4];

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
              targetPitch = this.isFlying ? 0 : this.poseBuffer[3];
              targetRoll = this.isFlying ? 0 : this.poseBuffer[4];
            }
          }
        }
      }
    }

    const finalStep = Math.hypot(rx - prevX, rz - prevZ);
    const isHeadOnStuck =
      !highAirborne &&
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
    const staminaCapacityMult = 100 / Math.max(100, spec.maxStamina ?? 100);
    const relicStamMult = (me?.relicBuffLeft ?? 0) > 0 ? 0.65 : 1.0;
    if (this.isFlying) {
      const flyDrain = isSprinting ? 5.5 : 1.8;
      this.stamina = Math.max(
        0,
        this.stamina - dt * flyDrain * mods.staminaDrainMult * staminaCapacityMult * relicStamMult,
      );
      if (this.stamina <= 1) {
        this.isFlying = false;
      }
    } else if (isSprinting && !isHeadOnStuck) {
      this.stamina = Math.max(
        0,
        this.stamina - dt * 8.0 * mods.staminaDrainMult * staminaCapacityMult * relicStamMult,
      );
    } else if (!isSprinting) {
      this.stamina = Math.min(100, this.stamina + dt * regenRate);
    }

    const roundedStamina = Math.round(this.stamina);
    if (st.stamina !== roundedStamina) {
      useGameStore.setState({ stamina: roundedStamina });
    }

    let ry: number;
    if (this.isFlying) {
      const targetVVel = input.flyUpHeld ? 14.0 : input.flyDownHeld ? -15.0 : 0.0;
      this.verticalVel += (targetVVel - this.verticalVel) * Math.min(1, dt * 8);
      ry = this.pos.y + this.verticalVel * dt;
      if (ry > targetY + 55.0) {
        ry = targetY + 55.0;
        if (this.verticalVel > 0) this.verticalVel = 0;
      }
      if (
        (input.flyDownHeld && ry <= targetY + 0.35) ||
        (this.flyTakeoffGrace <= 0 && !input.flyUpHeld && ry <= targetY + 0.03)
      ) {
        ry = targetY;
        this.verticalVel = 0;
        this.isFlying = false;
      } else if (ry < targetY) {
        ry = targetY;
        if (this.verticalVel < 0) this.verticalVel = 0;
      }
    } else if (this.pos.y > targetY + 0.15) {
      // Rơi/lượn mượt xuống mặt đất khi hết thể lực trên không thay vì dịch chuyển tức thời
      this.verticalVel = Math.max(-28.0, this.verticalVel - 24.0 * dt);
      ry = this.pos.y + this.verticalVel * dt;
      if (ry <= targetY) {
        ry = targetY;
        this.verticalVel = 0;
      }
    } else {
      this.verticalVel = 0;
      ry =
        Math.abs(targetY - this.pos.y) > 4.0
          ? targetY
          : this.pos.y + (targetY - this.pos.y) * Math.min(1, dt * 16);
    }

    this.pos.set(rx, ry, rz);

    const isInWater = !this.isFlying && ry < WORLD_CONFIG.waterLevel - 0.15;
    if (isInWater) {
      const oxygenDrain = isSwimming ? (isSprinting ? 6.0 : 3.6) : 1.4;
      this.oxygen = Math.max(0, this.oxygen - dt * oxygenDrain);
      if (this.oxygen <= 0) {
        this.stamina = Math.max(0, this.stamina - dt * 12.0);
      }
    } else {
      this.oxygen = Math.min(100, this.oxygen + dt * 18.0);
    }
    const roundedOxygen = Math.round(this.oxygen);
    if (st.oxygen !== roundedOxygen || st.isInWater !== isInWater) {
      useGameStore.setState({ oxygen: roundedOxygen, isInWater });
    }

    localTransformMutable.x = rx;
    localTransformMutable.y = ry;
    localTransformMutable.z = rz;
    localTransformMutable.rot = this.rot;
    localTransformMutable.isFlying = this.isFlying;
    if (st.isFlying !== this.isFlying) {
      useGameStore.setState({ isFlying: this.isFlying });
    }

    // 6. Tư thế nghỉ/rón rén & Animation
    this.restBlend += ((isResting ? 1 : 0) - this.restBlend) * Math.min(1, dt * 7);
    this.crouchBlend +=
      ((!isResting && isCrouching ? 1 : 0) - this.crouchBlend) * Math.min(1, dt * 9);

    if (this.oneShotLeft <= 0 && input.pendingOneShot) {
      const shot = input.pendingOneShot;
      input.pendingOneShot = null;
      if (!isResting) {
        this.desiredAnim = shot.anim;
        this.activeCallType = shot.callType ?? 1;
        this.oneShotLeft = rig.getStateDuration(shot.anim, shot.duration ?? 0.65);
        this.animSpeed = shot.anim === "roar" && this.activeCallType === 4 ? 1.35 : 1;
      }
    }

    const sniffElapsed = (nowMs - input.sniffTriggeredAt) / 1000;
    const sniffBlend =
      input.sniffTriggeredAt > 0 && sniffElapsed >= 0 && sniffElapsed < 1.6
        ? Math.sin((sniffElapsed / 1.6) * Math.PI)
        : 0;
    const hpRatio = me ? (me.hp ?? 100) / Math.max(1, me.maxHp ?? 100) : 1;
    const isLimping = hasBoneBreak || hpRatio < 0.25;

    let animVariant: AnimVariant = "default";
    if (isResting) {
      this.oneShotLeft = 0;
      localEngineMutable.activeActionAnim = null;
      localEngineMutable.activeActionRemaining = 0;
      this.desiredAnim = "rest";
      this.animSpeed = 0.4;
    } else if (this.oneShotLeft > 0) {
      this.oneShotLeft = Math.max(0, this.oneShotLeft - dt);
      if (this.oneShotLeft > 0) {
        localEngineMutable.activeActionAnim = this.desiredAnim;
        localEngineMutable.activeActionRemaining = this.oneShotLeft;
      } else {
        localEngineMutable.activeActionAnim = null;
        localEngineMutable.activeActionRemaining = 0;
        input.flushQueuedAction();
      }
    } else {
      localEngineMutable.activeActionAnim = null;
      localEngineMutable.activeActionRemaining = 0;
      const suppressRun = isHeadOnStuck && this.blockedAnimHold >= 0.12;
      this.desiredAnim = this.isFlying
        ? spec.id === "tarisland_dragon"
          ? "run"
          : isSprinting
            ? "run"
            : isMoving || isTurning
              ? "walk"
              : "idle"
        : isSwimming
          ? "swim"
          : suppressRun
            ? finalStep > 1e-4
              ? "walk"
              : "idle"
            : isMoving || isTurning
              ? isSprinting
                ? "run"
                : "walk"
              : "idle";

      if (this.desiredAnim === "idle") {
        if (sniffBlend > 0.1 && spec.animClips?.sniff) {
          animVariant = "sniff";
        } else if (isLimping && spec.animClips?.wounded) {
          animVariant = "wounded";
        }
      } else if (this.desiredAnim === "walk") {
        if (movingBack) {
          animVariant = spec.animClips?.walkBack ? "back" : "default";
        } else if (isCrouching && spec.animClips?.crouchWalk) {
          animVariant = "crouch";
        } else if (!isMoving && turnLeft && spec.animClips?.turnLeft) {
          animVariant = "turnLeft";
        } else if (!isMoving && turnRight && spec.animClips?.turnRight) {
          animVariant = "turnRight";
        } else if (turnLeft && spec.animClips?.walkLeft) {
          animVariant = "left";
        } else if (turnRight && spec.animClips?.walkRight) {
          animVariant = "right";
        }
      } else if (this.desiredAnim === "run") {
        if (isCrouching && spec.animClips?.crouchRun) {
          animVariant = "crouch";
        } else if (turnLeft && spec.animClips?.runLeft) {
          animVariant = "left";
        } else if (turnRight && spec.animClips?.runRight) {
          animVariant = "right";
        }
      }

      let baseAnimSpeed =
        this.desiredAnim === "walk" || this.desiredAnim === "run" || this.desiredAnim === "swim"
          ? hasBoneBreak
            ? 0.52
            : movingBack && !spec.animClips?.walkBack
              ? -0.75
              : isCrouching
                ? 0.65
                : movingBack
                  ? 0.85
                  : isSprinting
                    ? 1.25
                    : this.desiredAnim === "swim"
                      ? isMoving
                        ? 0.95
                        : 0.45
                      : 1.0
          : 1.0;

      // Khớp tốc độ bước chân thực tế (strideSync) tránh trượt băng
      if ((this.desiredAnim === "walk" || this.desiredAnim === "run") && !hasBoneBreak) {
        const expectedSpeed = Math.max(
          1,
          isSprinting ? spec.client.sprintSpeed : spec.client.walkSpeed,
        );
        const actualSpeed = finalStep / Math.max(0.001, dt);
        const strideRatio = Math.max(0.45, Math.min(1.45, actualSpeed / expectedSpeed));
        baseAnimSpeed *= strideRatio * liveTuningMutable.strideAnimMult;
      }
      this.animSpeed = baseAnimSpeed;
    }

    if (
      combatFx &&
      !this.isFlying &&
      (isSprinting || this.dashLeft > 0 || (isSwimming && (isMoving || isTurning)))
    ) {
      combatFx.spawnFootDust(
        rx,
        isSwimming ? WORLD_CONFIG.waterLevel : ry,
        rz,
        isSwimming,
        Math.max(0.6, totalMult),
      );
    }

    if (isSwimming && (isMoving || isTurning)) {
      this.swimRippleAccum += dt;
      if (this.swimRippleAccum >= 0.45) {
        this.swimRippleAccum = 0;
        localEngineMutable.pendingVfxEvents.push({
          id: `ripple-${nowMs}`,
          attackerId: st.myId || "",
          targetId: st.myId || "",
          damage: 0,
          targetHp: 0,
          isKill: false,
          attackType: "ripple",
          x: rx,
          y: WORLD_CONFIG.waterLevel,
          z: rz,
        });
      }
    } else {
      this.swimRippleAccum = 0.25;
    }

    // Bụi dưới chân khi chạy nhanh / lướt / gãy xương di chuyển, và giọt máu khi chảy máu
    if (
      !this.isFlying &&
      !isSwimming &&
      (isSprinting || this.dashLeft > 0 || (hasBoneBreak && (isMoving || isTurning)))
    ) {
      this.dustAccum += dt;
      const dustInterval = this.dashLeft > 0 ? 0.08 : 0.22;
      if (this.dustAccum >= dustInterval) {
        this.dustAccum = 0;
        localEngineMutable.pendingVfxEvents.push({
          id: `dust-${nowMs}`,
          attackerId: st.myId || "",
          targetId: st.myId || "",
          damage: 0,
          targetHp: 0,
          isKill: false,
          attackType: "dust",
          x: rx,
          y: ry + 0.15,
          z: rz,
        });
      }
    }
    if ((me?.bleed ?? 0) > 0) {
      this.bleedDripAccum += dt;
      if (this.bleedDripAccum >= 0.45) {
        this.bleedDripAccum = 0;
        localEngineMutable.pendingVfxEvents.push({
          id: `drip-${nowMs}`,
          attackerId: st.myId || "",
          targetId: st.myId || "",
          damage: 0,
          targetHp: 0,
          isKill: false,
          attackType: "bleed_drip",
          x: rx,
          y: ry + body.stepHeight * 0.9,
          z: rz,
        });
      }
    }

    rig.root.position.set(
      rx - floatingOrigin.originX,
      ry,
      rz - floatingOrigin.originZ,
    );
    rig.root.rotation.y = this.rot;
    const extraYaw = localEngineMutable.modelYawOffsets[spec.id.toLowerCase()] || 0;
    const turnInput = (turnLeft ? 1 : 0) - (turnRight ? 1 : 0);
    const speedRatio = Math.min(
      1,
      Math.abs(this.smoothSpeed) / Math.max(1, spec.client.sprintSpeed),
    );
    const bankStrength = this.isFlying ? 0.42 : liveTuningMutable.turnBankStrength;
    const targetBank = -turnInput * Math.max(this.isFlying ? 0.35 : 0, speedRatio) * bankStrength;
    this.smoothBankRoll +=
      (targetBank - this.smoothBankRoll) * Math.min(1, dt * 8);
    const airPitch = this.isFlying
      ? input.flyDownHeld
        ? 0.24
        : input.flyUpHeld
          ? -0.22
          : 0
      : 0;
    const limpRoll =
      isLimping && (isMoving || isTurning) ? Math.sin(nowMs * 0.009) * 0.055 : 0;
    rig.setBonePoseInput({
      lookYaw,
      lookPitch,
      turnInput,
      isResting,
      isDead: false,
      isSwimming,
      isFlying: this.isFlying,
      callType: this.activeCallType,
      sniffBlend,
      isLimping,
      limpRoll,
    });
    const actualSpeed = finalStep / Math.max(0.001, dt);
    const turnRate = isTurning ? spec.client.turnSpeed * 1.25 * (hasBoneBreak ? 0.7 : 1.0) : 0;
    const strideInput: StrideInput = {
      speciesId: spec.id,
      anim: this.desiredAnim,
      actualSpeed,
      turnRate,
      visualMult: totalMult,
      isMoving,
      movingBack,
      isTurning,
      isSprinting,
      isCrouching,
      isLimping: hasBoneBreak,
      isFlying: this.isFlying,
      isSwimming,
    };
    rig.setAnimation(this.desiredAnim, this.animSpeed, animVariant, strideInput);
    const visualDt = nowMs < localEngineMutable.hitStopUntilMs ? dt * 0.08 : dt;
    rig.updateVisual(
      visualDt,
      totalMult,
      this.restBlend,
      this.crouchBlend,
      extraYaw,
      targetPitch + airPitch,
      targetRoll + this.smoothBankRoll,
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
        Math.abs(ry - this.lastSentY) > 0.015 ||
        Math.abs(rz - this.lastSentZ) > 0.015 ||
        Math.abs(this.rot - this.lastSentRot) > 0.005 ||
        this.desiredAnim !== this.lastSentAnim ||
        this.isFlying !== this.lastSentFlying;
      if (changed || this.idleHeartbeatAccum >= 0.25) {
        this.moveSyncAccum = 0;
        this.idleHeartbeatAccum = 0;
        this.lastSentX = rx;
        this.lastSentY = ry;
        this.lastSentZ = rz;
        this.lastSentRot = this.rot;
        this.lastSentAnim = this.desiredAnim;
        this.lastSentFlying = this.isFlying;
        ipcSocket.sendMove(rx, ry, rz, this.rot, this.desiredAnim, this.isFlying);
      }
    }
  }
}