import { foodsMutable } from "../../store/mutableCache";
import type { DietType } from "../../types";

export function computeActionHint(
  rx: number,
  rz: number,
  diet: DietType,
  nearWater: boolean,
  thirst: number,
  isResting: boolean,
  restUnlockLeft: number,
): string | null {
  if (isResting) {
    return restUnlockLeft > 0
      ? `💤 Đang nghỉ ngơi (+20 HP/s) — Mở khóa đứng dậy sau ${restUnlockLeft.toFixed(1)}s`
      : "💤 Đang nghỉ ngơi (+20 HP/s) — Bấm [H] để đứng dậy";
  }

  if (nearWater && thirst < 99) {
    return "💧 Bấm [G] để Uống nước (+Khát & Cầm máu)";
  }

  const desiredFood = diet === "carnivore" ? "meat" : "plant";
  for (const id in foodsMutable) {
    const f = foodsMutable[id];
    if (
      f &&
      f.type === desiredFood &&
      f.amount > 0 &&
      (f.x - rx) ** 2 + (f.z - rz) ** 2 < 64
    ) {
      return desiredFood === "meat"
        ? "🥩 Bấm [G] để Ăn thịt (+Máu & +11% Trưởng thành)"
        : "🌿 Bấm [G] để Ăn bụi quả (+Máu & +11% Trưởng thành)";
    }
  }

  return null;
}