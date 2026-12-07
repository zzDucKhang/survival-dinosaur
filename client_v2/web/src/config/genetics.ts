import type { PlayerData } from "../types";

export interface ClientGeneticModifiers {
  speedMult: number;
  staminaDrainMult: number;
  nightVisionBonus: number;
}

export function getPlayerModifiers(player?: PlayerData): ClientGeneticModifiers {
  let speedMult = 1.0;
  let staminaDrainMult = 1.0;
  let nightVisionBonus = 0;

  if (!player) {
    return { speedMult, staminaDrainMult, nightVisionBonus };
  }

  const gen = player.generation ?? 1;
  if (gen > 1) {
    const steps = Math.min(5, gen) - 1;
    staminaDrainMult -= steps * 0.03;
    speedMult += steps * 0.02;
  }

  if (player.traits) {
    for (const t of player.traits) {
      if (t.key === "wind_step") speedMult += t.value;
      if (t.key === "deep_lung") staminaDrainMult -= t.value;
    }
  }

  if (player.dualMods) {
    for (const id of player.dualMods) {
      if (id === "night_stalker") {
        nightVisionBonus += 0.4;
        speedMult += 0.08;
      } else if (id === "agile_frame") {
        speedMult += 0.12;
        staminaDrainMult -= 0.15;
      } else if (id === "ancient_armor") {
        speedMult -= 0.1;
      } else if (id === "silent_thief") {
        staminaDrainMult -= 0.25;
      }
    }
  }

  if (player.carryingKind) {
    speedMult *= 0.92;
  }

  return {
    speedMult: Math.max(0.6, speedMult),
    staminaDrainMult: Math.max(0.4, staminaDrainMult),
    nightVisionBonus,
  };
}

export function formatMutationsKey(mutations?: string[]): string {
  if (!mutations || mutations.length === 0) return "";
  return [...mutations].sort().join(",");
}

export const MUTATION_LABELS: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  albino: { label: "Bạch Tạng", bg: "rgba(248, 250, 252, 0.2)", color: "#f8fafc" },
  melanistic: { label: "Hắc Hóa", bg: "rgba(30, 41, 59, 0.85)", color: "#94a3b8" },
  glimmer: { label: "Ánh Kim", bg: "rgba(234, 179, 8, 0.22)", color: "#fde047" },
  glowtail: { label: "Đuôi Phát Quang", bg: "rgba(56, 189, 248, 0.22)", color: "#7dd3fc" },
  bloodmoon: { label: "Trăng Máu", bg: "rgba(220, 38, 38, 0.28)", color: "#fca5a5" },
};

export const DUAL_MOD_LABELS: Record<string, string> = {
  frenzy: "Cuồng Nộ",
  night_stalker: "Thợ Săn Đêm",
  agile_frame: "Khung Xương Nhẹ",
  ancient_armor: "Giáp Cổ Đại",
  silent_thief: "Kẻ Trộm Lặng Lẽ",
};
