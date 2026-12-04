import { WORLD_CONFIG } from "../config/world";
import type { BloodTrail, CombatEvent, FoodItem, PlayerData } from "../types";

export const playersMutable: Record<string, PlayerData> = {};
export const foodsMutable: Record<string, FoodItem> = {};
export const bloodTrailsMutable: BloodTrail[] = [];
export const localTransformMutable = { x: 0, y: 0, z: 0, rot: 0 };
export const worldTimeMutable = { value: 0.36 };
export const combatEventsQueue: Array<CombatEvent & { createdAt: number }> = [];

export const syncGuardsMutable = {
  leaveIgnoreUntil: 0,
  settingsIgnoreUntil: 0,
  waypointIgnoreUntil: 0,
};

/** Trạng thái nội bộ 60 FPS dùng chung giữa React HUD và bộ dựng hình 3D Three.js */
export const localEngineMutable = {
  worldSeed: WORLD_CONFIG.worldSeed ?? 20261130,
  inputBlockedByUi: false,
  scentRemaining: 0,
  foodsVersion: 0,
  bloodVersion: 0,
  modelYawOffsets: {} as Record<string, number>,
  pendingSpecialFromHud: false,
  lastDamagedAtMs: 0,
  pendingVfxEvents: [] as CombatEvent[],
};