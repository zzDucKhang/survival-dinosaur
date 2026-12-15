export type GraphicsQuality = "low" | "medium" | "high";
export type WeatherType = "clear" | "fog" | "rain" | "storm";

export interface WorldConfig {
  worldSeed: number;
  chunkSize: number;
  infiniteWorld: boolean;
  oasisX: number;
  oasisZ: number;
  oasisRadius: number;
  highlandLakeX: number;
  highlandLakeZ: number;
  highlandLakeRadius: number;
  islandLimit: number;
  waterLevel: number;
  terrainSize: number;
  terrainSegments: number;
  rockCount: number;
  initialPlantCount: number;
}

export interface FoodItem {
  id: string;
  type: "meat" | "plant";
  x: number;
  z: number;
  amount: number;
  maxAmount: number;
}

export interface BloodTrail {
  id: string;
  x: number;
  z: number;
}

export interface CombatEvent {
  id: string;
  attackerId: string;
  targetId: string;
  damage: number;
  targetHp: number;
  isKill: boolean;
  attackType: string;
  x: number;
  y: number;
  z: number;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  ts: number;
  isSystem?: boolean;
}

export interface MapWaypoint {
  x: number;
  z: number;
}

export interface DeathInfo {
  killedBy: string;
  diedAt: number;
}

export interface NestEgg {
  id: string;
  species: string;
  generation: number;
  mutations?: string[];
  traits?: Array<{ key: string; name: string; tier: number; value: number }>;
  incubatePct: number;
  isReady: boolean;
  claimedBy?: string;
}

export interface PlayerNest {
  id: string;
  ownerId: string;
  ownerName: string;
  species: string;
  diet: string;
  x: number;
  y: number;
  z: number;
  buildPct: number;
  hp: number;
  maxHp: number;
  foodStock: number;
  catalystBuff: number;
  eggs: NestEgg[];
  createdAt: number;
}

export interface NestMaterialNode {
  id: string;
  kind: "stick" | "stone";
  x: number;
  z: number;
}

export interface EggInvite {
  nestId: string;
  eggId: string;
  ownerName: string;
  species: string;
  generation: number;
  mutations?: string[];
  traits?: Array<{ key: string; name: string; tier: number; value: number }>;
}

export interface WildNest {
  id: string;
  biomeId: number;
  species: string;
  tier: number;
  x: number;
  y: number;
  z: number;
  hp: number;
  maxHp: number;
  eggCount: number;
  rewardDna: number;
}

export interface WorldTrophy {
  id: string;
  kind: "skull" | "stolen_egg" | "meat_chunk";
  label: string;
  valueDna: number;
  growthBonus: number;
  x: number;
  y: number;
  z: number;
  carrierId?: string;
  expiresAt: number;
}

export interface MigrationZone {
  active: boolean;
  biomeId: number;
  biomeName: string;
  x: number;
  z: number;
  radius: number;
  timeLeftSec: number;
}

export interface WorldEventState {
  bloodMoonActive: boolean;
  bloodMoonLeft: number;
  bossId?: string;
  bossName?: string;
  bossX?: number;
  bossZ?: number;
  bossHp?: number;
  bossMaxHp?: number;
  relicActive?: boolean;
  relicX?: number;
  relicZ?: number;
  relicLeft?: number;
  relicBiome?: string;
}

export interface PlayerQuest {
  id: string;
  kind: string;
  title: string;
  target: number;
  progress: number;
  rewardDna: number;
  rewardAge: number;
  completed: boolean;
}
