import type { StateCreator } from "zustand";
import type {
  DeathInfo,
  DualModChoice,
  EggInvite,
  MigrationZone,
  PlayerQuest,
  TraitSlot,
  WorldEventState,
} from "../../types";
import type { GameStore } from "../useGameStore";

export interface VitalsSlice {
  stamina: number;
  oxygen: number;
  isInWater: boolean;
  health: number;
  maxHealth: number;
  hunger: number;
  thirst: number;
  growth: number;
  level: number;
  xpPct: number;
  agePct: number;
  generation: number;
  mutations: string[];
  traits: TraitSlot[];
  dualMods: string[];
  pendingDualChoices: DualModChoice[];
  genePoints: number;
  safeLogProgress: number;
  holdingBuildMat: boolean;
  nestsVersion: number;
  eggInvite: EggInvite | null;
  isNestPanelOpen: boolean;
  migrationZone: MigrationZone | null;
  worldEvents: WorldEventState | null;
  quests: PlayerQuest[];
  bleed: number;
  boneBreak: number;
  specialCd: number;
  kills: number;
  isResting: boolean;
  restUnlockLeft: number;
  combatTimerLeft: number;
  regenRate: number;
  isCrouching: boolean;
  isFlying: boolean;
  packId: string;
  packInviteFrom: string;
  packInviteName: string;
  respawnSeq: number;
  deathInfo: DeathInfo | null;
  lastDamagedAt: number;
  actionHint: string | null;

  dismissDeathOverlay: () => void;
  setEggInvite: (invite: EggInvite | null) => void;
  setNestPanelOpen: (open: boolean) => void;
}

export const createVitalsSlice: StateCreator<GameStore, [], [], VitalsSlice> = (
  set,
) => ({
  stamina: 100,
  oxygen: 100,
  isInWater: false,
  health: 100,
  maxHealth: 100,
  hunger: 90,
  thirst: 90,
  growth: 0.4,
  level: 1,
  xpPct: 0,
  agePct: 10,
  generation: 1,
  mutations: [],
  traits: [],
  dualMods: [],
  pendingDualChoices: [],
  genePoints: 0,
  safeLogProgress: 0,
  holdingBuildMat: false,
  nestsVersion: 0,
  eggInvite: null,
  isNestPanelOpen: false,
  migrationZone: null,
  worldEvents: null,
  quests: [],
  bleed: 0,
  boneBreak: 0,
  specialCd: 0,
  kills: 0,
  isResting: false,
  restUnlockLeft: 0,
  combatTimerLeft: 0,
  regenRate: 0,
  isCrouching: false,
  isFlying: false,
  packId: "",
  packInviteFrom: "",
  packInviteName: "",
  respawnSeq: 0,
  deathInfo: null,
  lastDamagedAt: 0,
  actionHint: null,

  dismissDeathOverlay: () => set({ deathInfo: null }),
  setEggInvite: (eggInvite) => set({ eggInvite }),
  setNestPanelOpen: (isNestPanelOpen) => set({ isNestPanelOpen }),
});
