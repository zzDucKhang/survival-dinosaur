import { create } from "zustand";

let lastHudSlowSyncMs = 0;
import { scheduleTerrainPrewarm } from "../features/map/mapRenderer";
import type {
  BloodTrail,
  ChatMessage,
  CombatEvent,
  FoodItem,
  LocalTelemetryMsg,
  MigrationZone,
  NestMaterialNode,
  PlayerData,
  PlayerNest,
  PlayerQuest,
  RosterEntry,
  WeatherType,
  WildNest,
  WorldEventState,
  WorldTrophy,
} from "../types";
import {
  bloodTrailsMutable,
  combatEventsQueue,
  foodsMutable,
  localEngineMutable,
  localTransformMutable,
  migrationZoneMutable,
  nestMaterialsMutable,
  nestsMutable,
  playersMutable,
  rosterMutable,
  syncGuardsMutable,
  wildNestsMutable,
  worldEventsMutable,
  worldTimeMutable,
  worldTrophiesMutable,
} from "./mutableCache";
import {
  createConnectionSlice,
  type ConnectionSlice,
} from "./slices/connectionSlice";
import { createVitalsSlice, type VitalsSlice } from "./slices/vitalsSlice";
import { createWorldSlice, type WorldSlice } from "./slices/worldSlice";
import { createUiSlice, type UiSlice } from "./slices/uiSlice";
import {
  createSettingsSlice,
  type SettingsSlice,
} from "./slices/settingsSlice";

interface SyncActions {
  applyLocalTelemetry: (msg: LocalTelemetryMsg) => void;
  syncFromServer: (payload: {
    players?: Record<string, PlayerData>;
    roster?: RosterEntry[];
    foods?: Record<string, FoodItem>;
    nests?: Record<string, PlayerNest>;
    nestMaterials?: Record<string, NestMaterialNode>;
    wildNests?: Record<string, WildNest>;
    worldTrophies?: Record<string, WorldTrophy>;
    bloodTrails?: BloodTrail[];
    events?: CombatEvent[];
    chats?: ChatMessage[];
    worldTime?: number;
    weather?: WeatherType;
    migrationZone?: MigrationZone;
    worldEvents?: WorldEventState;
    quests?: PlayerQuest[];
  }) => void;
}

export type GameStore = ConnectionSlice &
  VitalsSlice &
  WorldSlice &
  UiSlice &
  SettingsSlice &
  SyncActions;

let lastQuestsSig = "";
let lastMigrationSig = "";
let lastWorldEventsSig = "";

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export const useGameStore = create<GameStore>()((...a) => {
  const [set, get] = a;
  return {
    ...createConnectionSlice(...a),
    ...createVitalsSlice(...a),
    ...createWorldSlice(...a),
    ...createUiSlice(...a),
    ...createSettingsSlice(...a),

    applyLocalTelemetry: (msg) => {
      localTransformMutable.x = msg.x;
      localTransformMutable.y = msg.y;
      localTransformMutable.z = msg.z;
      localTransformMutable.rot = msg.rot;

      const now = performance.now();
      const s = get();
      const patch: Partial<GameStore> = {};

      if (msg.serverConnected !== s.serverConnected)
        patch.serverConnected = msg.serverConnected;

      if (now >= syncGuardsMutable.leaveIgnoreUntil) {
        if (msg.isJoined !== s.isJoined) {
          patch.isJoined = msg.isJoined;
          if (msg.isJoined) {
            scheduleTerrainPrewarm();
          }
        }
        if (msg.myId && msg.myId !== s.myId) {
          patch.myId = msg.myId;
        } else if (!msg.isJoined && msg.myId === null && s.myId !== null) {
          patch.myId = null;
        }
      }

      if (msg.myName && msg.myName !== s.myName) patch.myName = msg.myName;
      if (msg.myModel && msg.myModel !== s.selectedModel)
        patch.selectedModel = msg.myModel;
      if (Math.round(msg.stamina) !== s.stamina)
        patch.stamina = Math.round(msg.stamina);
      if (msg.fps !== s.fps) patch.fps = msg.fps;
      if (msg.actionHint !== s.actionHint) patch.actionHint = msg.actionHint;

      if (now >= syncGuardsMutable.settingsIgnoreUntil) {
        if (msg.nightVision !== s.nightVision)
          patch.nightVision = msg.nightVision;
        if (msg.quality !== s.graphicsQuality)
          patch.graphicsQuality = msg.quality;
        if (Math.abs(msg.brightness - s.brightness) > 0.01)
          patch.brightness = msg.brightness;
        if (Math.abs(msg.dinoScale - s.dinoScaleMultiplier) > 0.01) {
          patch.dinoScaleMultiplier = msg.dinoScale;
        }
      }

      if (msg.scentRemaining !== s.scentRemaining)
        patch.scentRemaining = msg.scentRemaining;

      if (now >= syncGuardsMutable.waypointIgnoreUntil) {
        const wp = msg.waypoint
          ? { x: msg.waypoint[0], z: msg.waypoint[1] }
          : null;
        if (
          (wp === null && s.mapWaypoint !== null) ||
          (wp !== null &&
            (s.mapWaypoint?.x !== wp.x || s.mapWaypoint?.z !== wp.z))
        ) {
          patch.mapWaypoint = wp;
        }
      }

      if (Object.keys(patch).length > 0) {
        set(patch);
      }
    },

    syncFromServer: ({
      players,
      roster,
      foods,
      nests,
      nestMaterials,
      wildNests,
      worldTrophies,
      bloodTrails,
      events,
      chats,
      worldTime,
      weather,
      migrationZone,
      worldEvents,
      quests,
    }) => {
      if (typeof worldTime === "number") {
        worldTimeMutable.value = worldTime;
      }

      const state = get();
      const patch: Partial<GameStore> = {};

      if (weather && weather !== state.weather) {
        patch.weather = weather;
      }

      if (roster) {
        rosterMutable.list = roster;
        patch.rosterVersion = state.rosterVersion + 1;
      }

      if (players) {
        let playerKeysChanged = false;
        for (const key in playersMutable) {
          if (!(key in players)) {
            delete playersMutable[key];
            playerKeysChanged = true;
          }
        }
        for (const id in players) {
          const prev = playersMutable[id];
          const next = players[id];
          if (prev) {
            if (!next.name) next.name = prev.name;
            if (!next.model) next.model = prev.model;
            if (!next.diet) next.diet = prev.diet;
            if (!next.skinId && prev.skinId) next.skinId = prev.skinId;
            if (!next.mutations && prev.mutations) next.mutations = prev.mutations;
          } else {
            playerKeysChanged = true;
          }
          playersMutable[id] = next;
        }

        const myId = state.myId;
        if (myId && players[myId]) {
          const me = players[myId];
          const nextHp = typeof me.hp === "number" ? me.hp : state.health;
          const nextMaxHp =
            typeof me.maxHp === "number" ? me.maxHp : state.maxHealth;
          const nextHunger =
            typeof me.hunger === "number"
              ? Math.round(me.hunger)
              : state.hunger;
          const nextThirst =
            typeof me.thirst === "number"
              ? Math.round(me.thirst)
              : state.thirst;
          const nextGrowth =
            typeof me.growth === "number"
              ? Math.round(me.growth * 100) / 100
              : state.growth;
          const nextAgePct =
            typeof me.agePct === "number"
              ? Math.round(me.agePct * 10) / 10
              : state.agePct;
          const nextLevel =
            typeof me.level === "number" && me.level >= 1
              ? me.level
              : state.level;
          const nextXpPct =
            typeof me.xpPct === "number"
              ? Math.round(me.xpPct * 100) / 100
              : state.xpPct;
          const nextGen =
            typeof me.generation === "number" && me.generation > 0
              ? me.generation
              : state.generation;
          const nextGenePoints =
            typeof me.genePoints === "number"
              ? me.genePoints
              : state.genePoints;
          const nextSafeLog =
            typeof me.safeLogProgress === "number"
              ? Math.round(me.safeLogProgress * 10) / 10
              : 0;
          const nextMutations = me.mutations ?? [];
          const nextTraits = me.traits ?? [];
          const nextDualMods = me.dualMods ?? [];
          const nextPendingChoices = me.pendingDualChoices ?? [];
          const nextBleed =
            typeof me.bleed === "number" ? Math.ceil(me.bleed) : state.bleed;
          const nextBoneBreak =
            typeof me.boneBreak === "number"
              ? Math.ceil(me.boneBreak)
              : state.boneBreak;
          const nextSpecialCd =
            typeof me.specialCd === "number"
              ? Math.max(0, Math.round(me.specialCd * 10) / 10)
              : 0;
          const nextKills =
            typeof me.kills === "number" ? me.kills : state.kills;
          const nextResting = Boolean(me.isResting);
          const nextRestUnlock =
            typeof me.restUnlockLeft === "number"
              ? Math.max(0, Math.round(me.restUnlockLeft * 10) / 10)
              : 0;
          const nextCombatTimer =
            typeof me.combatTimerLeft === "number"
              ? Math.max(0, Math.ceil(me.combatTimerLeft))
              : 0;
          const nextRegenRate =
            typeof me.regenRate === "number" ? me.regenRate : 0;
          const nextCrouching = Boolean(me.isCrouching);
          const nextPackId = me.packId || "";
          const nextInviteFrom = me.packInviteFrom || "";
          const nextInviteName = me.packInviteName || "";
          const nextRespawnSeq =
            typeof me.respawnSeq === "number"
              ? me.respawnSeq
              : state.respawnSeq;

          const nowMs = performance.now();
          const allowSlowHud = nowMs - lastHudSlowSyncMs >= 200;

          if (nextHp !== state.health) patch.health = nextHp;
          if (nextMaxHp !== state.maxHealth) patch.maxHealth = nextMaxHp;
          const nextHoldingMat = Boolean(me.holdingBuildMat);
          if (nextHoldingMat !== state.holdingBuildMat) {
            patch.holdingBuildMat = nextHoldingMat;
          }
          if (allowSlowHud) {
            lastHudSlowSyncMs = nowMs;
            if (nextHunger !== state.hunger) patch.hunger = nextHunger;
            if (nextThirst !== state.thirst) patch.thirst = nextThirst;
            if (nextGrowth !== state.growth) patch.growth = nextGrowth;
            if (nextLevel !== state.level) patch.level = nextLevel;
            if (nextXpPct !== state.xpPct) patch.xpPct = nextXpPct;
            if (nextAgePct !== state.agePct) patch.agePct = nextAgePct;
            if (nextGen !== state.generation) patch.generation = nextGen;
            if (nextGenePoints !== state.genePoints) patch.genePoints = nextGenePoints;
            if (nextSafeLog !== state.safeLogProgress) patch.safeLogProgress = nextSafeLog;
            if (nextRegenRate !== state.regenRate) patch.regenRate = nextRegenRate;
          }
          if (!arraysEqual(nextMutations, state.mutations)) patch.mutations = nextMutations;
          if (!arraysEqual(nextDualMods, state.dualMods)) patch.dualMods = nextDualMods;
          if (JSON.stringify(nextTraits) !== JSON.stringify(state.traits)) patch.traits = nextTraits;
          if (JSON.stringify(nextPendingChoices) !== JSON.stringify(state.pendingDualChoices)) {
            patch.pendingDualChoices = nextPendingChoices;
          }
          if (nextBleed !== state.bleed) patch.bleed = nextBleed;
          if (nextBoneBreak !== state.boneBreak)
            patch.boneBreak = nextBoneBreak;
          if (nextSpecialCd !== state.specialCd)
            patch.specialCd = nextSpecialCd;
          if (nextKills !== state.kills) patch.kills = nextKills;
          if (nextResting !== state.isResting) patch.isResting = nextResting;
          if (nextRestUnlock !== state.restUnlockLeft)
            patch.restUnlockLeft = nextRestUnlock;
          if (nextCombatTimer !== state.combatTimerLeft)
            patch.combatTimerLeft = nextCombatTimer;
          if (nextCrouching !== state.isCrouching)
            patch.isCrouching = nextCrouching;
          if (nextPackId !== state.packId) patch.packId = nextPackId;
          if (nextInviteFrom !== state.packInviteFrom)
            patch.packInviteFrom = nextInviteFrom;
          if (nextInviteName !== state.packInviteName)
            patch.packInviteName = nextInviteName;
          if (nextRespawnSeq > state.respawnSeq) {
            patch.respawnSeq = nextRespawnSeq;
            if (me.isDead) {
              patch.deathInfo = {
                killedBy: me.lastKilledBy || "Thiên nhiên khắc nghiệt",
                diedAt: performance.now(),
              };
            } else if (state.deathInfo !== null) {
              patch.deathInfo = null;
            }
          } else if (!me.isDead && state.deathInfo !== null) {
            patch.deathInfo = null;
          }
        }

        if (playerKeysChanged) {
          patch.playerIds = Object.keys(playersMutable);
        }
      }

      if (foods) {
        let foodKeysChanged = false;
        for (const key in foodsMutable) {
          if (!(key in foods)) {
            delete foodsMutable[key];
            foodKeysChanged = true;
          }
        }
        for (const id in foods) {
          if (!(id in foodsMutable)) {
            foodKeysChanged = true;
          }
          foodsMutable[id] = foods[id];
        }
        localEngineMutable.foodsVersion++;
        if (foodKeysChanged) {
          patch.foodIds = Object.keys(foodsMutable);
        }
      }

      if (nests || nestMaterials || wildNests || worldTrophies) {
        if (nests || nestMaterials) {
          if (nests) {
            for (const k in nestsMutable) {
              if (!(k in nests)) delete nestsMutable[k];
            }
            for (const id in nests) {
              nestsMutable[id] = nests[id];
            }
          }
          if (nestMaterials) {
            for (const k in nestMaterialsMutable) {
              if (!(k in nestMaterials)) delete nestMaterialsMutable[k];
            }
            for (const id in nestMaterials) {
              nestMaterialsMutable[id] = nestMaterials[id];
            }
          }
          localEngineMutable.nestsVersion++;
        }
        if (wildNests) {
          for (const k in wildNestsMutable) {
            if (!(k in wildNests)) delete wildNestsMutable[k];
          }
          for (const id in wildNests) {
            wildNestsMutable[id] = wildNests[id];
          }
          localEngineMutable.wildNestsVersion++;
        }
        if (worldTrophies) {
          for (const k in worldTrophiesMutable) {
            if (!(k in worldTrophies)) delete worldTrophiesMutable[k];
          }
          for (const id in worldTrophies) {
            worldTrophiesMutable[id] = worldTrophies[id];
          }
          localEngineMutable.trophiesVersion++;
        }
        patch.nestsVersion = state.nestsVersion + 1;
      }

      if (bloodTrails) {
        bloodTrailsMutable.length = 0;
        for (let i = 0; i < bloodTrails.length; i++) {
          bloodTrailsMutable.push(bloodTrails[i]);
        }
        localEngineMutable.bloodVersion++;
        patch.bloodTrailsVersion = state.bloodTrailsVersion + 1;
      }

      if (events && events.length > 0) {
        const now = performance.now();
        for (const evt of events) {
          combatEventsQueue.push({ ...evt, createdAt: now });
          if (
            state.myId &&
            evt.targetId === state.myId &&
            evt.attackType !== "heal" &&
            evt.attackType !== "roar"
          ) {
            patch.lastDamagedAt = now;
          }
        }
        if (combatEventsQueue.length > 45) {
          combatEventsQueue.splice(0, combatEventsQueue.length - 45);
        }
      }

      if (chats && chats.length > 0) {
        patch.chatMessages = [...state.chatMessages, ...chats].slice(-30);
      }

      if (migrationZone) {
        migrationZoneMutable.value = migrationZone;
        const mSig = `${migrationZone.active}:${migrationZone.x}:${migrationZone.z}:${Math.floor(migrationZone.timeLeftSec)}`;
        if (mSig !== lastMigrationSig) {
          lastMigrationSig = mSig;
          patch.migrationZone = migrationZone;
        }
      }

      if (worldEvents) {
        Object.assign(worldEventsMutable, worldEvents);
        const weSig = `${worldEvents.bloodMoonActive}:${worldEvents.bossId ?? ""}:${worldEvents.bossHp ?? 0}`;
        if (weSig !== lastWorldEventsSig) {
          lastWorldEventsSig = weSig;
          patch.worldEvents = worldEvents;
        }
      }

      if (quests) {
        const qSig = quests.map((q) => `${q.id}:${q.progress}:${q.completed}`).join("|");
        if (qSig !== lastQuestsSig) {
          lastQuestsSig = qSig;
          patch.quests = quests;
        }
      }

      if (Object.keys(patch).length > 0) {
        set(patch);
      }
    },
  };
});
