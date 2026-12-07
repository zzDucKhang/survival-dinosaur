import * as THREE from "three";
import { liveTuningMutable } from "../../store/liveTuning";

export interface BoneRigPoseInput {
  dt: number;
  slopePivot: THREE.Object3D;
  lookYaw: number;
  lookPitch: number;
  turnInput: number;
  isEatOrDrink: boolean;
  isDrink: boolean;
  isResting: boolean;
  isDead: boolean;
  isSwimming: boolean;
  isRoar: boolean;
  callType: number;
  sniffBlend: number;
  isLimping: boolean;
  restBlend: number;
  crouchBlend: number;
  hasRestReverseClip: boolean;
}

const _pivotWorldQ = new THREE.Quaternion();
const _pivotWorldQInv = new THREE.Quaternion();
const _parentWorldQ = new THREE.Quaternion();
const _qParentInPivot = new THREE.Quaternion();
const _qParentInPivotInv = new THREE.Quaternion();
const _qDelta = new THREE.Quaternion();

interface BoneAxisEntry {
  bone: THREE.Bone;
  localPitchAxis: THREE.Vector3;
  localYawAxis: THREE.Vector3;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function buildBoneAxisEntry(
  bone: THREE.Bone,
  pivotWorldQInv: THREE.Quaternion,
): BoneAxisEntry {
  const localPitchAxis = new THREE.Vector3(1, 0, 0);
  const localYawAxis = new THREE.Vector3(0, 1, 0);
  if (bone.parent) {
    bone.parent.getWorldQuaternion(_parentWorldQ);
    _qParentInPivot.copy(pivotWorldQInv).multiply(_parentWorldQ);
    _qParentInPivotInv.copy(_qParentInPivot).invert();
    localPitchAxis.applyQuaternion(_qParentInPivotInv).normalize();
    localYawAxis.applyQuaternion(_qParentInPivotInv).normalize();
  }
  return { bone, localPitchAxis, localYawAxis };
}

function applyPrecomputedDelta(
  bone: THREE.Bone,
  localAxis: THREE.Vector3,
  angleRad: number,
): void {
  if (Math.abs(angleRad) < 1e-4) return;
  _qDelta.setFromAxisAngle(localAxis, angleRad);
  bone.quaternion.premultiply(_qDelta);
}

/**
 * Bộ điều khiển xương giải phẫu (Hybrid Rig):
 * Xoay xương dựa trên hệ trục chuẩn của `slopePivot` (+X cúi/ngẩng, +Y quay/vẩy),
 * tính trước trục biến đổi 1 lần duy nhất trong constructor để không gọi updateMatrixWorld mỗi frame.
 */
export class DinoBoneRig {
  private readonly spines: BoneAxisEntry[] = [];
  private readonly necks: BoneAxisEntry[] = [];
  private head: BoneAxisEntry | null = null;
  private jaw: BoneAxisEntry | null = null;
  private readonly tails: BoneAxisEntry[] = [];

  private smoothLookYaw = 0;
  private smoothLookPitch = 0;
  private smoothTurn = 0;
  private smoothEat = 0;
  private smoothSwim = 0;
  private eatPhase = 0;
  private sniffPhase = 0;
  private roarPhase = 0;
  private limpPhase = 0;

  constructor(clonedRoot: THREE.Object3D, slopePivot: THREE.Object3D) {
    slopePivot.getWorldQuaternion(_pivotWorldQ);
    _pivotWorldQInv.copy(_pivotWorldQ).invert();

    const seen = new Set<string>();
    clonedRoot.traverse((obj) => {
      if (!(obj instanceof THREE.Bone)) return;
      const raw = obj.name;
      const lower = raw.toLowerCase();
      if (lower.endsWith("_0") && seen.has(lower.slice(0, -2))) return;
      seen.add(lower);

      if (/^(?:bip01_|jt_|e)?spine/i.test(raw)) {
        this.spines.push(buildBoneAxisEntry(obj, _pivotWorldQInv));
      } else if (
        /^(?:bip01_|jt_|e)?neck/i.test(raw) &&
        !lower.includes("muscle")
      ) {
        this.necks.push(buildBoneAxisEntry(obj, _pivotWorldQInv));
      } else if (!this.head && /^(?:bip01_|jt_|e)?head/i.test(raw)) {
        this.head = buildBoneAxisEntry(obj, _pivotWorldQInv);
      } else if (
        !this.jaw &&
        (/^(?:jt_|e|bn_)?jaw/i.test(raw) || /^bn_mouth/i.test(raw)) &&
        !lower.includes("end")
      ) {
        this.jaw = buildBoneAxisEntry(obj, _pivotWorldQInv);
      } else if (
        (/^(?:jt_|e|bn_|bip01_)?tail/i.test(raw) || lower.startsWith("bn_tail")) &&
        !lower.includes("ponytail") &&
        !lower.includes("nub")
      ) {
        this.tails.push(buildBoneAxisEntry(obj, _pivotWorldQInv));
      }
    });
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

    const eatTarget = !lockHead && input.isEatOrDrink ? 1 : 0;
    this.smoothEat += (eatTarget - this.smoothEat) * lerpFast;
    this.eatPhase = this.smoothEat > 0.02
      ? this.eatPhase + dt * (input.isDrink ? 5.2 : 8.5)
      : 0;

    this.smoothSwim += ((input.isSwimming && !lockHead ? 1 : 0) - this.smoothSwim) * lerpMed;
    this.sniffPhase = input.sniffBlend > 0.02 && !lockHead ? this.sniffPhase + dt * 5.0 : 0;
    this.roarPhase = input.isRoar && !lockHead ? this.roarPhase + dt * 4.5 : 0;
    this.limpPhase = input.isLimping && !lockHead ? this.limpPhase + dt * 5.5 : 0;

    const restPitch = input.hasRestReverseClip ? 0 : input.restBlend * 0.28;
    const crouchPitch = input.crouchBlend * 0.22;
    const eatPitch = this.smoothEat * 0.62;
    const swimNeckPitch = -this.smoothSwim * 0.34;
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

    const spinePitch = this.smoothEat * 0.26 + crouchPitch * 0.35;
    if (spinePitch > 0.002 && this.spines.length > 0) {
      const perSpine = spinePitch / this.spines.length;
      for (const s of this.spines) {
        applyPrecomputedDelta(s.bone, s.localPitchAxis, perSpine);
      }
    }

    const neckYawTotal = this.smoothLookYaw * 0.55 + this.smoothTurn * 0.28 + sniffYaw * 0.4;
    const neckPitchTotal =
      this.smoothLookPitch * 0.45 +
      eatPitch +
      restPitch +
      crouchPitch * 0.65 +
      swimNeckPitch +
      sniffPitch * 0.5 +
      limpPitch +
      callPitch * 0.55;
    if (this.necks.length > 0) {
      const yawEach = neckYawTotal / this.necks.length;
      const pitchEach = neckPitchTotal / this.necks.length;
      for (const n of this.necks) {
        applyPrecomputedDelta(n.bone, n.localYawAxis, yawEach);
        applyPrecomputedDelta(n.bone, n.localPitchAxis, pitchEach);
      }
    }

    if (this.head) {
      const headYaw = this.smoothLookYaw * 0.45 + this.smoothTurn * 0.18 + sniffYaw * 0.6;
      const headPitch =
        this.smoothLookPitch * 0.55 +
        this.smoothEat * (0.24 + Math.sin(this.eatPhase) * 0.12) +
        (input.hasRestReverseClip ? 0 : input.restBlend * 0.18) +
        swimNeckPitch * 0.35 +
        sniffPitch * 0.5 +
        callPitch * 0.45;
      applyPrecomputedDelta(this.head.bone, this.head.localYawAxis, headYaw);
      applyPrecomputedDelta(this.head.bone, this.head.localPitchAxis, headPitch);
    }

    if (this.jaw && this.smoothEat > 0.02) {
      const jawOpen =
        this.smoothEat * (0.22 + 0.18 * (0.5 + 0.5 * Math.sin(this.eatPhase)));
      applyPrecomputedDelta(this.jaw.bone, this.jaw.localPitchAxis, jawOpen);
    }

    const tailMult = liveTuningMutable.tailSwayStrength;
    if (this.tails.length > 0 && Math.abs(this.smoothTurn) > 0.005 && tailMult > 0.01) {
      const count = Math.min(this.tails.length, 6);
      const totalTailYaw = -this.smoothTurn * 0.52 * tailMult;
      const denom = (count * (count + 1)) / 2;
      for (let i = 0; i < count; i++) {
        const weight = (i + 1) / denom;
        applyPrecomputedDelta(this.tails[i].bone, this.tails[i].localYawAxis, totalTailYaw * weight * 1.4);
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
