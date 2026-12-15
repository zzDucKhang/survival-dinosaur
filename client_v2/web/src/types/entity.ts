export type DinoModelType = string;
export type DietType = "carnivore" | "herbivore";
export type AnimState =
  | "idle"
  | "walk"
  | "run"
  | "swim"
  | "bite"
  | "special"
  | "roar"
  | "tail"
  | "rest"
  | "eat"
  | "drink"
  | "hit"
  | "death";

export interface AnimClipsSpec {
  idle?: string;
  walk?: string;
  walkBack?: string;
  walkLeft?: string;
  walkRight?: string;
  turnLeft?: string;
  turnRight?: string;
  crouchWalk?: string;
  crouchRun?: string;
  run?: string;
  runLeft?: string;
  runRight?: string;
  swim?: string;
  bite?: string;
  biteSpeed?: number;
  special?: string;
  tail?: string;
  roar?: string;
  sniff?: string;
  rest?: string;
  restReverseClip?: string;
  eat?: string;
  drink?: string;
  hit?: string;
  hurt?: string;
  wounded?: string;
  death?: string;
}

export interface SpecialSkillSpec {
  name: string;
  desc: string;
  cooldown: number;
  damage: number;
  rangeBonus: number;
  is360: boolean;
  isBreath?: boolean;
  breathRange?: number;
  breathConeDeg?: number;
  breathWidth?: number;
  bleedSec: number;
  boneBreakSec: number;
  knockback: number;
  dashDist: number;
  anim: string;
}

export interface ClientDinoParams {
  targetSize: number;
  rotationOffset: number;
  nametagHeight: number;
  camDistance: number;
  camHeight: number;
  lookAtY: number;
  turnSpeed: number;
  walkSpeed: number;
  sprintSpeed: number;
  backSpeed: number;
  strideMult?: number;
}

export interface DinoSpec {
  id: DinoModelType;
  name: string;
  species: string;
  diet: DietType;
  fileName: string;
  tintColor?: string;
  badge: string;
  icon: string;
  description: string;
  isMythic?: boolean;
  canFly?: boolean;
  unlockCostDna?: number;
  mythicElement?: string;
  waterSpeedMult?: number;
  baseMaxHp: number;
  biteDamage: number;
  bleedSec: number;
  tailMult?: number;
  maxStamina?: number;
  special: SpecialSkillSpec;
  client: ClientDinoParams;
  animClips?: AnimClipsSpec;
}

export interface TraitSlot {
  key: string;
  name: string;
  tier: number;
  value: number;
}

export interface DualModChoice {
  id: string;
  name: string;
  buffDesc: string;
  debuffDesc: string;
}

export interface DinoSlotSnapshot {
  slotIndex: number;
  model: string;
  name: string;
  skinId?: string;
  level?: number;
  xpPct?: number;
  agePct: number;
  generation: number;
  mutations?: string[];
  traits?: TraitSlot[];
  dualMods?: string[];
  hp: number;
  hunger: number;
  thirst: number;
  kills: number;
  updatedAt: number;
}

export interface AccountProfile {
  accountKey: string;
  genePoints: number;
  unlockedSkins: string[];
  maxSlots: number;
  slots: DinoSlotSnapshot[];
}

export interface RosterEntry {
  id: string;
  name: string;
  model: DinoModelType;
  diet?: DietType;
  growth: number;
  hp: number;
  maxHp: number;
  kills?: number;
  isResting?: boolean;
  packId?: string;
}

export interface PlayerData {
  id: string;
  name: string;
  model?: DinoModelType;
  diet?: DietType;
  x: number;
  y?: number;
  z: number;
  rot: number;
  anim: string;
  hp?: number;
  maxHp?: number;
  hunger?: number;
  thirst?: number;
  growth?: number;
  bleed?: number;
  boneBreak?: number;
  specialCd?: number;
  kills?: number;
  killStreak?: number;
  bountyDna?: number;
  isStealthed?: boolean;
  ambushReady?: boolean;
  ambushCd?: number;
  relicBuffLeft?: number;
  isResting?: boolean;
  restUnlockLeft?: number;
  combatTimerLeft?: number;
  regenRate?: number;
  isCrouching?: boolean;
  canFly?: boolean;
  isFlying?: boolean;
  packId?: string;
  packInviteFrom?: string;
  packInviteName?: string;
  respawnSeq?: number;
  lastKilledBy?: string;
  isDead?: boolean;
  isAi?: boolean;
  aiState?: string;
  level?: number;
  xpPct?: number;
  agePct?: number;
  generation?: number;
  mutations?: string[];
  traits?: TraitSlot[];
  dualMods?: string[];
  pendingDualChoices?: DualModChoice[];
  genePoints?: number;
  safeLogProgress?: number;
  holdingBuildMat?: boolean;
  carryingKind?: string;
  skinId?: string;
}