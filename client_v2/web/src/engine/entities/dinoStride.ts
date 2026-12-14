import { getDinoSpec } from "../../config/species";
import { liveTuningMutable } from "../../store/liveTuning";
import type { AnimState } from "../../types";

export interface StrideInput {
  speciesId: string;
  anim: AnimState;
  actualSpeed: number;
  turnRate: number;
  visualMult: number;
  isMoving: boolean;
  movingBack: boolean;
  isTurning: boolean;
  isSprinting: boolean;
  isCrouching: boolean;
  isLimping: boolean;
  isFlying: boolean;
  isSwimming: boolean;
}

export interface StrideFrequencyResult {
  frequencyHz: number;
  isWingAnim: boolean;
  sign: 1 | -1;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Tính tần số chu kỳ bước chân (Hz) và chiều phát hoạt ảnh thống nhất cho mọi loài khủng long
 * dựa trên tốc độ di chuyển thực tế (m/s), kích thước cơ thể (targetSize * visualMult) và dáng đi.
 */
export function computeStrideFrequency(input: StrideInput): StrideFrequencyResult {
  const spec = getDinoSpec(input.speciesId);
  const id = spec.id.toLowerCase();
  const speed = Math.max(0, Number.isFinite(input.actualSpeed) ? input.actualSpeed : 0);
  const turnRate = Math.max(0, Number.isFinite(input.turnRate) ? input.turnRate : 0);

  // Các loài bay / vỗ cánh dùng nhịp cánh khí động học thay vì bước chân mặt đất
  if (
    id === "mega_wyvern" ||
    (id === "tarisland_dragon" && (input.isFlying || input.anim === "run"))
  ) {
    const u = clamp(speed / Math.max(1, spec.client.sprintSpeed), 0, 1.2);
    const wingRate =
      id === "mega_wyvern"
        ? input.isFlying
          ? 1.0 + 0.75 * u
          : 0.75 + 0.75 * u
        : 0.95 + 0.5 * u;
    return { frequencyHz: wingRate, isWingAnim: true, sign: 1 };
  }

  const bodyLen = Math.max(3.0, spec.client.targetSize) * Math.max(0.25, input.visualMult);
  const speciesMult = spec.client.strideMult ?? 1.0;
  const reverseNoClip =
    input.movingBack && input.anim === "walk" && !spec.animClips?.walkBack;
  const sign: 1 | -1 = reverseNoClip ? -1 : 1;

  let gaitFactor = 1.0;
  if (input.anim === "swim" || input.isSwimming) {
    gaitFactor = 1.25;
  } else if (input.anim === "run") {
    gaitFactor = input.isCrouching ? 1.0 : 1.4;
  } else if (input.movingBack) {
    gaitFactor = 0.78;
  } else if (input.isCrouching) {
    gaitFactor = 0.72;
  }
  if (input.isLimping && !input.isSwimming && !input.isFlying) {
    gaitFactor *= 0.78;
  }

  const stridePerCycle = Math.max(0.6, gaitFactor * bodyLen * speciesMult);

  if (input.anim === "swim" || input.isSwimming) {
    const freq =
      speed > 0.15 ? clamp(speed / stridePerCycle, 0.55, 1.35) : 0.45;
    return { frequencyHz: freq, isWingAnim: false, sign: 1 };
  }

  // Xoay tại chỗ khi không có clip turnLeft/turnRight: quy đổi vận tốc góc thành cung bước chân
  const turningInPlace = input.isTurning && !input.isMoving;
  const effectiveSpeed = turningInPlace
    ? Math.max(speed, turnRate * 0.22 * bodyLen)
    : speed;

  if (
    (input.anim === "walk" || input.anim === "run") &&
    !input.isTurning &&
    effectiveSpeed < 0.08
  ) {
    return { frequencyHz: 0.45, isWingAnim: false, sign };
  }

  const rawFreq = effectiveSpeed / stridePerCycle;
  let minHz = 0.45;
  let maxHz = 2.25;
  if (input.isLimping) {
    minHz = 0.35;
    maxHz = 1.45;
  } else if (turningInPlace) {
    minHz = 0.55;
    maxHz = 1.5;
  } else if (input.anim === "run") {
    minHz = 0.65;
    maxHz = 2.5;
  }

  return {
    frequencyHz: clamp(rawFreq, minHz, maxHz),
    isWingAnim: false,
    sign,
  };
}

/**
 * Quy đổi tần số chu kỳ mong muốn (Hz) sang `AnimationAction.timeScale` dựa theo
 * thời lượng thực tế (`clipDuration`) của animation clip đang phát trên `DinoRig`.
 */
export function computeActionTimeScale(
  input: StrideInput,
  clipDuration: number,
  entrySpeedMult: number,
  variant: string,
): number {
  const safeDur =
    Number.isFinite(clipDuration) && clipDuration > 0.05
      ? clipDuration / Math.max(0.1, Math.abs(entrySpeedMult))
      : 1.0;

  if (variant === "turnLeft" || variant === "turnRight") {
    const turnRate = Math.max(0.1, Number.isFinite(input.turnRate) ? input.turnRate : 1.5);
    const scale = clamp((turnRate * safeDur) / (Math.PI / 2), 0.55, 1.85);
    return scale * liveTuningMutable.strideAnimMult;
  }

  const { frequencyHz, isWingAnim, sign } = computeStrideFrequency(input);
  if (isWingAnim) {
    return frequencyHz * Math.sign(entrySpeedMult || 1);
  }

  let minScale = 0.35;
  let maxScale = 2.2;
  if (input.isLimping) {
    minScale = 0.35;
    maxScale = 1.25;
  } else if (input.anim === "run") {
    minScale = 0.5;
    maxScale = 2.4;
  }

  const rawScale = clamp(frequencyHz * safeDur, minScale, maxScale);
  return sign * rawScale * liveTuningMutable.strideAnimMult;
}
