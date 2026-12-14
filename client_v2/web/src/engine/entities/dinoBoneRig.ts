import * as THREE from "three";
import { liveTuningMutable } from "../../store/liveTuning";

export interface BoneRigPoseInput {
  dt: number;
  slopePivot: THREE.Object3D;
  speciesId?: string;
  desiredAnim?: string;
  lookYaw: number;
  lookPitch: number;
  turnInput: number;
  isEatOrDrink: boolean;
  isDrink: boolean;
  isResting: boolean;
  isDead: boolean;
  isSwimming: boolean;
  isFlying?: boolean;
  isRoar: boolean;
  callType: number;
  sniffBlend: number;
  isLimping: boolean;
  restBlend: number;
  crouchBlend: number;
  hasRestReverseClip: boolean;
}

const _pivotWorldQ = new THREE.Quaternion();
const _parentWorldQ = new THREE.Quaternion();
const _parentWorldQInv = new THREE.Quaternion();
const _qDelta = new THREE.Quaternion();
const _worldPitchAxis = new THREE.Vector3();
const _worldYawAxis = new THREE.Vector3();
const _localAxis = new THREE.Vector3();

interface BoneEntry {
  bone: THREE.Bone;
  savedPrePose: THREE.Quaternion;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function makeBoneEntry(bone: THREE.Bone): BoneEntry {
  return { bone, savedPrePose: bone.quaternion.clone() };
}

function applyWorldAxisDelta(
  bone: THREE.Bone,
  worldAxis: THREE.Vector3,
  angleRad: number,
): void {
  if (Math.abs(angleRad) < 1e-4) return;
  _localAxis.copy(worldAxis);
  if (bone.parent) {
    bone.parent.getWorldQuaternion(_parentWorldQ);
    _parentWorldQInv.copy(_parentWorldQ).invert();
    _localAxis.applyQuaternion(_parentWorldQInv).normalize();
  }
  _qDelta.setFromAxisAngle(_localAxis, angleRad);
  bone.quaternion.premultiply(_qDelta);
}

/**
 * Bộ điều khiển xương giải phẫu (Hybrid Rig):
 * Xoay xương dựa trên hệ trục chuẩn hiện tại của `slopePivot` (+X cúi/ngẩng, +Y quay/vẩy),
 * khôi phục pose trước khi AnimationMixer chạy để tránh tích lũy góc xoay trên các xương không có track.
 */
export class DinoBoneRig {
  private readonly spines: BoneEntry[] = [];
  private readonly necks: BoneEntry[] = [];
  private head: BoneEntry | null = null;
  private jaw: BoneEntry | null = null;
  private readonly tails: BoneEntry[] = [];
  private readonly allBones: BoneEntry[] = [];
  private hasPostPose = false;

  private smoothLookYaw = 0;
  private smoothLookPitch = 0;
  private smoothTurn = 0;
  private smoothEat = 0;
  private smoothSwim = 0;
  private eatPhase = 0;
  private sniffPhase = 0;
  private roarPhase = 0;
  private limpPhase = 0;
  private swimPhase = 0;
  private breathPhase = 0;
  private hitBlend = 0;
  private flightPhase = 0;
  private smoothFlightPitch = 0;
  private smoothFlightBob = 0;

  constructor(clonedRoot: THREE.Object3D, _slopePivot: THREE.Object3D) {
    const seen = new Set<string>();
    clonedRoot.traverse((obj) => {
      if (!(obj instanceof THREE.Bone)) return;
      const raw = obj.name;
      const lower = raw.toLowerCase();
      if (lower.endsWith("_0") && seen.has(lower.slice(0, -2))) return;
      seen.add(lower);

      if (/^(?:bip0*1[_ -]|jt_|e)?spine/i.test(raw)) {
        const entry = makeBoneEntry(obj);
        this.spines.push(entry);
        this.allBones.push(entry);
      } else if (
        /^(?:bip0*1[_ -]|jt_|e)?neck/i.test(raw) &&
        !lower.includes("muscle")
      ) {
        const entry = makeBoneEntry(obj);
        this.necks.push(entry);
        this.allBones.push(entry);
      } else if (!this.head && /^(?:bip0*1[_ -]|jt_|e)?head/i.test(raw)) {
        const entry = makeBoneEntry(obj);
        this.head = entry;
        this.allBones.push(entry);
      } else if (
        !this.jaw &&
        (/^(?:jt_|e|bn_)?jaw/i.test(raw) ||
          /^bn_mouth/i.test(raw) ||
          lower.includes("mouthpoint")) &&
        !lower.includes("end")
      ) {
        const entry = makeBoneEntry(obj);
        this.jaw = entry;
        this.allBones.push(entry);
      } else if (
        (/^(?:jt_|e|bn_|bip01_)?tail/i.test(raw) || lower.startsWith("bn_tail")) &&
        !lower.includes("ponytail") &&
        !lower.includes("nub")
      ) {
        const entry = makeBoneEntry(obj);
        this.tails.push(entry);
        this.allBones.push(entry);
      }
    });
  }

  public restorePreMixer(): void {
    if (!this.hasPostPose) return;
    this.hasPostPose = false;
    for (const entry of this.allBones) {
      entry.bone.quaternion.copy(entry.savedPrePose);
    }
  }

  public get hasBones(): boolean {
    return (
      this.spines.length > 0 ||
      this.necks.length > 0 ||
      this.head !== null ||
      this.tails.length > 0
    );
  }

  public applyPostMixer(input: BoneRigPoseInput): void {
    if (!this.hasBones) return;
    const dt = Math.max(0, input.dt);
    const lerpFast = dt > 0 ? Math.min(1, dt * 10) : 0.25;
    const lerpMed = dt > 0 ? Math.min(1, dt * 7) : 0.2;

    const lockHead = input.isResting || input.isDead;
    const headLook = liveTuningMutable.headLookStrength;
    const targetYaw = lockHead ? 0 : clamp(input.lookYaw * headLook, -0.75, 0.75);
    const targetPitch = lockHead ? 0 : clamp(input.lookPitch * headLook, -0.45, 0.45);
    const targetTurn = lockHead ? 0 : clamp(input.turnInput, -1, 1);

    this.smoothLookYaw += (targetYaw - this.smoothLookYaw) * lerpFast;
    this.smoothLookPitch += (targetPitch - this.smoothLookPitch) * lerpFast;
    this.smoothTurn += (targetTurn - this.smoothTurn) * lerpMed;

    const twoPi = Math.PI * 2;
    const eatTarget = !lockHead && input.isEatOrDrink ? 1 : 0;
    this.smoothEat += (eatTarget - this.smoothEat) * lerpFast;
    this.eatPhase = this.smoothEat > 0.02
      ? (this.eatPhase + dt * (input.isDrink ? 5.2 : 8.5)) % twoPi
      : 0;

    this.smoothSwim += ((input.isSwimming && !lockHead ? 1 : 0) - this.smoothSwim) * lerpMed;
    this.swimPhase = this.smoothSwim > 0.02 ? (this.swimPhase + dt * 4.2) % twoPi : 0;
    this.breathPhase = (this.breathPhase + dt * (input.isResting ? 1.8 : 2.6)) % twoPi;
    const hitTarget = input.desiredAnim === "hit" && !lockHead ? 1 : 0;
    this.hitBlend += (hitTarget - this.hitBlend) * (hitTarget > 0 ? Math.min(1, dt * 18) : lerpFast);
    this.sniffPhase = input.sniffBlend > 0.02 && !lockHead ? (this.sniffPhase + dt * 5.0) % twoPi : 0;
    this.roarPhase = input.isRoar && !lockHead ? (this.roarPhase + dt * 4.5) % twoPi : 0;
    this.limpPhase = input.isLimping && !lockHead ? (this.limpPhase + dt * 5.5) % twoPi : 0;

    if (input.speciesId === "mega_wyvern" || input.speciesId === "tarisland_dragon") {
      const isRun = input.desiredAnim === "run";
      const isWalk = input.desiredAnim === "walk";
      const isFly = Boolean(input.isFlying);
      const targetPitch = lockHead
        ? 0
        : isFly
          ? isRun
            ? -0.22
            : isWalk
              ? -0.14
              : -0.04
          : isRun
            ? -0.16
            : isWalk
              ? -0.08
              : 0;
      this.flightPhase = (this.flightPhase + dt * (isRun ? 9.5 : isWalk ? 6.5 : 4.2)) % twoPi;
      const bobAmp = lockHead ? 0 : isFly ? (isRun ? 0.16 : isWalk ? 0.11 : 0.07) : 0.02;
      const pitchAmp = lockHead ? 0 : isFly ? (isRun ? 0.04 : 0.025) : 0.01;
      const targetBob = Math.sin(this.flightPhase) * bobAmp;
      this.smoothFlightPitch += (targetPitch - this.smoothFlightPitch) * lerpMed;
      this.smoothFlightBob += (targetBob - this.smoothFlightBob) * lerpMed;
      input.slopePivot.rotation.x +=
        this.smoothFlightPitch + Math.cos(this.flightPhase) * pitchAmp;
      input.slopePivot.position.y = this.smoothFlightBob;
    } else if (this.smoothFlightBob !== 0) {
      this.smoothFlightBob = 0;
      input.slopePivot.position.y = 0;
    }

    const restPitch = input.hasRestReverseClip ? 0 : input.restBlend * 0.28;
    const crouchPitch = input.crouchBlend * 0.22;
    const eatPitch = this.smoothEat * 0.62;
    const swimNeckPitch = -this.smoothSwim * 0.34;
    const swimSwayYaw = this.smoothSwim > 0.02 ? Math.sin(this.swimPhase) * 0.14 * this.smoothSwim : 0;
    const hitPitch = -this.hitBlend * 0.28;
    const hitYaw = this.hitBlend * 0.18;
    const breathPitch =
      !input.isDead && (input.desiredAnim === "idle" || input.isResting)
        ? Math.sin(this.breathPhase) * (input.isResting ? 0.025 : 0.015)
        : 0;
    const sniffPitch = -input.sniffBlend * 0.18;
    const sniffYaw = input.sniffBlend > 0.02 ? Math.sin(this.sniffPhase) * 0.32 * input.sniffBlend : 0;
    const limpPitch = input.isLimping ? 0.12 + Math.sin(this.limpPhase) * 0.05 : 0;

    let callPitch = 0;
    if (input.isRoar && !lockHead) {
      if (input.callType === 1) callPitch = -0.26;
      else if (input.callType === 2) callPitch = Math.sin(this.roarPhase * 2) * 0.14;
      else if (input.callType === 3) callPitch = 0.24;
      else if (input.callType === 4) callPitch = -0.14 + Math.sin(this.roarPhase * 3) * 0.1;
    }

    for (const entry of this.allBones) {
      entry.savedPrePose.copy(entry.bone.quaternion);
    }
    this.hasPostPose = true;

    input.slopePivot.updateMatrixWorld(true);
    input.slopePivot.getWorldQuaternion(_pivotWorldQ);
    _worldPitchAxis.set(1, 0, 0).applyQuaternion(_pivotWorldQ).normalize();
    _worldYawAxis.set(0, 1, 0).applyQuaternion(_pivotWorldQ).normalize();

    const spinePitch = this.smoothEat * 0.26 + crouchPitch * 0.35 + breathPitch + hitPitch * 0.25;
    if (Math.abs(spinePitch) > 0.002 && this.spines.length > 0) {
      const perSpine = spinePitch / this.spines.length;
      for (const s of this.spines) {
        applyWorldAxisDelta(s.bone, _worldPitchAxis, perSpine);
        s.bone.updateMatrix();
        if (s.bone.parent) {
          s.bone.matrixWorld.multiplyMatrices(s.bone.parent.matrixWorld, s.bone.matrix);
        }
      }
    }

    const neckYawTotal =
      this.smoothLookYaw * 0.55 + this.smoothTurn * 0.28 + sniffYaw * 0.4 + hitYaw * 0.5;
    const neckPitchTotal =
      this.smoothLookPitch * 0.45 +
      eatPitch +
      restPitch +
      crouchPitch * 0.65 +
      swimNeckPitch +
      sniffPitch * 0.5 +
      limpPitch +
      hitPitch * 0.5 +
      callPitch * 0.55;
    if (this.necks.length > 0 && (Math.abs(neckYawTotal) >= 1e-4 || Math.abs(neckPitchTotal) >= 1e-4)) {
      const yawEach = neckYawTotal / this.necks.length;
      const pitchEach = neckPitchTotal / this.necks.length;
      for (const n of this.necks) {
        applyWorldAxisDelta(n.bone, _worldYawAxis, yawEach);
        applyWorldAxisDelta(n.bone, _worldPitchAxis, pitchEach);
        n.bone.updateMatrix();
        if (n.bone.parent) {
          n.bone.matrixWorld.multiplyMatrices(n.bone.parent.matrixWorld, n.bone.matrix);
        }
      }
    }

    if (this.head) {
      const headYaw =
        this.smoothLookYaw * 0.45 + this.smoothTurn * 0.18 + sniffYaw * 0.6 + hitYaw * 0.5;
      const headPitch =
        this.smoothLookPitch * 0.55 +
        this.smoothEat * (0.24 + Math.sin(this.eatPhase) * 0.12) +
        (input.hasRestReverseClip ? 0 : input.restBlend * 0.18) +
        swimNeckPitch * 0.35 +
        sniffPitch * 0.5 +
        hitPitch * 0.45 +
        callPitch * 0.45;
      applyWorldAxisDelta(this.head.bone, _worldYawAxis, headYaw);
      applyWorldAxisDelta(this.head.bone, _worldPitchAxis, headPitch);
    }

    if (this.jaw && this.smoothEat > 0.02) {
      const jawOpen =
        this.smoothEat * (0.22 + 0.18 * (0.5 + 0.5 * Math.sin(this.eatPhase)));
      applyWorldAxisDelta(this.jaw.bone, _worldPitchAxis, jawOpen);
    }

    const tailMult = liveTuningMutable.tailSwayStrength;
    const tailTurnYaw = -this.smoothTurn * 0.52 * tailMult + swimSwayYaw * 1.4;
    if (this.tails.length > 0 && Math.abs(tailTurnYaw) > 0.005) {
      const count = Math.min(this.tails.length, 6);
      const denom = (count * (count + 1)) / 2;
      for (let i = 0; i < count; i++) {
        const weight = (i + 1) / denom;
        applyWorldAxisDelta(this.tails[i].bone, _worldYawAxis, tailTurnYaw * weight * 1.4);
      }
    }
  }

  public getMouthWorldPosition(out: THREE.Vector3, fallbackRoot: THREE.Object3D): THREE.Vector3 {
    const target = this.jaw?.bone ?? this.head?.bone;
    if (target) {
      return target.getWorldPosition(out);
    }
    fallbackRoot.getWorldPosition(out);
    out.y += 1.4;
    return out;
  }
}
