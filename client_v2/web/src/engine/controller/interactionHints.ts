import { getDinoSpec } from "../../config/species";
import {
  foodsMutable,
  localTransformMutable,
  nestMaterialsMutable,
  nestsMutable,
  playersMutable,
  wildNestsMutable,
  worldEventsMutable,
  worldTrophiesMutable,
} from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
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
      ? `💤 Đang nghỉ ngơi (+15 HP/s) — Mở khóa đứng dậy sau ${restUnlockLeft.toFixed(1)}s`
      : "💤 Đang nghỉ ngơi (+15 HP/s) — Bấm [H] để đứng dậy";
  }

  const st = useGameStore.getState();
  const myId = st.myId;
  const me = myId ? playersMutable[myId] : undefined;
  if (me?.carryingKind) {
    return me.carryingKind === "meat_chunk"
      ? "🥩 Mang Thịt về Tổ để dự trữ cho Con Non! ([X] để thả)"
      : "👑 Mang về Tổ của bạn để đổi Điểm Gen! ([X] để thả)";
  }

  if (
    worldEventsMutable.relicActive &&
    worldEventsMutable.relicX !== undefined &&
    worldEventsMutable.relicZ !== undefined &&
    (worldEventsMutable.relicX - rx) ** 2 + (worldEventsMutable.relicZ - rz) ** 2 < 25
  ) {
    return "☄️ Bấm [G] để Thu thập Thiên Thạch Cổ Đại (+60 DNA, +12% Tuổi)";
  }

  for (const id in worldTrophiesMutable) {
    const t = worldTrophiesMutable[id];
    if (t && !t.carrierId && (t.x - rx) ** 2 + (t.z - rz) ** 2 < 49) {
      return "🦴 Bấm [X] để Ngậm Chiến lợi phẩm";
    }
  }

  for (const id in wildNestsMutable) {
    const wn = wildNestsMutable[id];
    if (wn && wn.eggCount > 0 && (wn.x - rx) ** 2 + (wn.z - rz) ** 2 < 49) {
      return "🥚 Bấm [X] để Lén Trộm Trứng";
    }
  }

  if (st.holdingBuildMat) {
    for (const id in nestsMutable) {
      const n = nestsMutable[id];
      if (n && n.ownerId === myId && n.buildPct < 100 && (n.x - rx) ** 2 + (n.z - rz) ** 2 < 64) {
        return `🪺 Bấm [G] để Đắp Tổ (${Math.round(n.buildPct)}% → ${Math.min(100, Math.round(n.buildPct + 20))}%)`;
      }
    }
    return "🪵 Đang cầm vật liệu — Mang về Tổ bấm [G] để đắp";
  }

  for (const id in nestMaterialsMutable) {
    const m = nestMaterialsMutable[id];
    if (m && (m.x - rx) ** 2 + (m.z - rz) ** 2 < 36) {
      return "🪵 Bấm [G] để Nhặt vật liệu đắp Tổ";
    }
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

  const canFly = Boolean(getDinoSpec(st.selectedModel).canFly || me?.canFly);
  if (canFly) {
    return localTransformMutable.isFlying
      ? "🦅 Đang bay • Giữ [Space] Lên | Giữ [C] Xuống & Hạ cánh"
      : "🦅 Giữ [Space] Cất cánh";
  }

  return null;
}