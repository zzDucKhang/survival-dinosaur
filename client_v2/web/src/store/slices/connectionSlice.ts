import type { StateCreator } from "zustand";
import type { AccountProfile, DinoModelType } from "../../types";
import {
  bloodTrailsMutable,
  combatEventsQueue,
  foodsMutable,
  localEngineMutable,
  migrationZoneMutable,
  nestMaterialsMutable,
  nestsMutable,
  playersMutable,
  syncGuardsMutable,
  wildNestsMutable,
  worldEventsMutable,
  worldTrophiesMutable,
} from "../mutableCache";
import type { GameStore } from "../useGameStore";

export interface ConnectionSlice {
  ipcConnected: boolean;
  serverConnected: boolean;
  isJoined: boolean;
  myId: string | null;
  myName: string;
  accountKey: string;
  selectedSlot: number;
  selectedSkin: string;
  selectedModel: DinoModelType;
  profile: AccountProfile | null;
  profileNotice: string | null;
  fps: number;
  setIpcConnected: (connected: boolean) => void;
  setMyId: (id: string) => void;
  setMyName: (name: string) => void;
  setAccountKey: (key: string) => void;
  setSelectedSlot: (slot: number) => void;
  setSelectedSkin: (skinId: string) => void;
  setSelectedModel: (model: DinoModelType) => void;
  setProfile: (profile: AccountProfile | null) => void;
  setProfileNotice: (msg: string | null) => void;
  setJoined: (joined: boolean) => void;
}

export const createConnectionSlice: StateCreator<
  GameStore,
  [],
  [],
  ConnectionSlice
> = (set) => ({
  ipcConnected: false,
  serverConnected: false,
  isJoined: false,
  myId: null,
  myName: "Apex Predator",
  accountKey: "Apex Predator",
  selectedSlot: 0,
  selectedSkin: "",
  selectedModel: "trex",
  profile: null,
  profileNotice: null,
  fps: 60,
  setIpcConnected: (connected) =>
    set({ ipcConnected: connected, serverConnected: connected }),
  setMyId: (id) => set({ myId: id }),
  setMyName: (name) => set({ myName: name }),
  setAccountKey: (accountKey) => set({ accountKey }),
  setSelectedSlot: (selectedSlot) => set({ selectedSlot }),
  setSelectedSkin: (selectedSkin) => set({ selectedSkin }),
  setSelectedModel: (model) => set({ selectedModel: model }),
  setProfile: (profile) => set({ profile }),
  setProfileNotice: (profileNotice) => set({ profileNotice }),
  setJoined: (joined) => {
    if (joined) {
      syncGuardsMutable.leaveIgnoreUntil = 0;
      localEngineMutable.inputBlockedByUi = false;
      set({ isJoined: true, deathInfo: null });
      return;
    }
    syncGuardsMutable.leaveIgnoreUntil = performance.now() + 450;
    localEngineMutable.inputBlockedByUi = false;
    localEngineMutable.scentRemaining = 0;
    localEngineMutable.pendingVfxEvents.length = 0;
    for (const k in playersMutable) delete playersMutable[k];
    for (const k in foodsMutable) delete foodsMutable[k];
    for (const k in nestsMutable) delete nestsMutable[k];
    for (const k in nestMaterialsMutable) delete nestMaterialsMutable[k];
    for (const k in wildNestsMutable) delete wildNestsMutable[k];
    for (const k in worldTrophiesMutable) delete worldTrophiesMutable[k];
    migrationZoneMutable.value = null;
    worldEventsMutable.bloodMoonActive = false;
    worldEventsMutable.bloodMoonLeft = 0;
    worldEventsMutable.bossId = undefined;
    bloodTrailsMutable.length = 0;
    combatEventsQueue.length = 0;
    localEngineMutable.foodsVersion++;
    localEngineMutable.nestsVersion++;
    localEngineMutable.wildNestsVersion++;
    localEngineMutable.trophiesVersion++;
    localEngineMutable.bloodVersion++;
    set({
      isJoined: false,
      myId: null,
      respawnSeq: 0,
      stamina: 100,
      health: 100,
      maxHealth: 100,
      hunger: 90,
      thirst: 90,
      growth: 0.43,
      agePct: 15,
      generation: 1,
      mutations: [],
      traits: [],
      dualMods: [],
      pendingDualChoices: [],
      safeLogProgress: 0,
      holdingBuildMat: false,
      nestsVersion: 0,
      eggInvite: null,
      isNestPanelOpen: false,
      migrationZone: null,
      worldEvents: null,
      quests: [],
      kills: 0,
      bleed: 0,
      playerIds: [],
      foodIds: [],
      bloodTrailsVersion: 0,
      actionHint: null,
      isResting: false,
      restUnlockLeft: 0,
      combatTimerLeft: 0,
      regenRate: 0,
      isCrouching: false,
      boneBreak: 0,
      specialCd: 0,
      packId: "",
      packInviteFrom: "",
      packInviteName: "",
      deathInfo: null,
      showLeaderboard: false,
      isMapOpen: false,
      isSettingsOpen: false,
      mapWaypoint: null,
      scentRemaining: 0,
    });
  },
});