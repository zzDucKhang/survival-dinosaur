import { WORLD_CONFIG } from "../config/world";
import type {
  AnimState,
  BloodTrail,
  CombatEvent,
  FoodItem,
  MigrationZone,
  NestMaterialNode,
  PlayerData,
  PlayerNest,
  RosterEntry,
  WildNest,
  WorldEventState,
  WorldTrophy,
} from "../types";

export const playersMutable: Record<string, PlayerData> = {};
export const rosterMutable: { list: RosterEntry[] } = { list: [] };
export const foodsMutable: Record<string, FoodItem> = {};
export const nestsMutable: Record<string, PlayerNest> = {};
export const nestMaterialsMutable: Record<string, NestMaterialNode> = {};
export const wildNestsMutable: Record<string, WildNest> = {};
export const worldTrophiesMutable: Record<string, WorldTrophy> = {};
export const migrationZoneMutable: { value: MigrationZone | null } = { value: null };
export const worldEventsMutable: WorldEventState = { bloodMoonActive: false, bloodMoonLeft: 0 };
export const bloodTrailsMutable: BloodTrail[] = [];
export const localTransformMutable = { x: 0, y: 0, z: 0, rot: 0, isFlying: false };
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
  nestsVersion: 0,
  wildNestsVersion: 0,
  trophiesVersion: 0,
  bloodVersion: 0,
  modelYawOffsets: {} as Record<string, number>,
  playerRadius: 0.85,
  pendingSpecialFromHud: false,
  lastDamagedAtMs: 0,
  recentKillTargets: {} as Record<string, number>,
  pendingVfxEvents: [] as CombatEvent[],
  activeActionAnim: null as AnimState | null,
  activeActionRemaining: 0,
  cameraShakeIntensity: 0,
  cameraJolt: 0,
  cameraPunchX: 0,
  cameraPunchZ: 0,
  hitStopUntilMs: 0,
};