import type { AccountProfile, PlayerData, RosterEntry } from "./entity";
import type {
  BloodTrail,
  ChatMessage,
  CombatEvent,
  EggInvite,
  FoodItem,
  GraphicsQuality,
  MigrationZone,
  NestMaterialNode,
  PlayerNest,
  PlayerQuest,
  WeatherType,
  WildNest,
  WorldEventState,
  WorldTrophy,
} from "./world";

export interface ServerInboundMsg {
  type: "INIT" | "SYNC" | "PROFILE" | "PROFILE_STATE" | "SAFE_LOG_OK" | "EGG_INVITE";
  id?: string;
  worldSeed?: number;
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
  profile?: AccountProfile;
  eggInvite?: EggInvite;
  message?: string;
}

export interface LocalTelemetryMsg {
  type: "LOCAL_TELEMETRY";
  serverConnected: boolean;
  isJoined: boolean;
  myId: string | null;
  myName: string;
  myModel: string;
  x: number;
  y: number;
  z: number;
  rot: number;
  stamina: number;
  fps: number;
  nightVision: boolean;
  scentRemaining: number;
  quality: GraphicsQuality;
  brightness: number;
  dinoScale: number;
  actionHint: string | null;
  waypoint: [number, number] | null;
}

export type IpcInboundMessage = ServerInboundMsg | LocalTelemetryMsg;
