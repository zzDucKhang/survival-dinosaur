import { getLoadedWorldMathEngine } from "../engine/wasmBridge";
import { setWorkerWorldSeed } from "../engine/workers/wasmWorkerClient";
import { scheduleTerrainPrewarm } from "../features/map/mapRenderer";
import type { DietType, GraphicsQuality, PlayerData, ServerInboundMsg } from "../types";
import { liveTuningMutable } from "../store/liveTuning";
import { localEngineMutable, localTransformMutable } from "../store/mutableCache";
import { useGameStore } from "../store/useGameStore";
import { soundEngine } from "./soundEngine";

const BIN_OPCODE_MOVE = 0x01;
const BIN_OPCODE_SYNC = 0x02;
const BIN_ANIM_LIST = [
  "idle",
  "walk",
  "run",
  "bite",
  "special",
  "roar",
  "tail",
  "rest",
  "eat",
  "drink",
  "hit",
  "death",
  "swim",
] as const;
const BIN_ANIM_TO_ID: Record<string, number> = Object.fromEntries(
  BIN_ANIM_LIST.map((a, i) => [a, i]),
);
const BIN_WEATHER_LIST = ["clear", "rain", "fog", "storm"] as const;
const BIN_DIET_LIST = ["herbivore", "carnivore"] as const;
const BIN_CARRY_LIST = ["", "meat", "egg", "skull"] as const;
const TWO_PI = Math.PI * 2;

interface ShortEntityMeta {
  id: string;
  name: string;
  model: string;
  diet: DietType;
  skinId: string;
  mutations?: string[];
}

function resolveWebSocketUrl(): string {
  const envWs = import.meta.env.VITE_WS_URL?.trim();
  if (typeof window === "undefined") {
    return envWs || "/ws";
  }

  const params = new URLSearchParams(window.location.search);
  const queryWs = (params.get("ws") || params.get("server") || "").trim();
  if (queryWs) {
    return queryWs;
  }
  if (envWs) {
    return envWs;
  }

  const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
  if (window.location.port === "5173") {
    return `${wsProto}//${window.location.hostname}:8080/ws`;
  }
  return `${wsProto}//${window.location.host}/ws`;
}

class DirectGameSocket {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectTimer: number | null = null;
  private reconnectAttempt = 0;
  private intentionalClose = false;
  private lastLocalSpecialAt = 0;
  private readonly shortIdMeta = new Map<number, ShortEntityMeta>();
  private readonly activeShortIds = new Set<number>();
  private readonly moveBuf = new ArrayBuffer(26);
  private readonly moveView = new DataView(this.moveBuf);
  private readonly textDecoder = new TextDecoder();
  private cachedSelfMeta: PlayerData | null = null;

  constructor() {
    this.url = resolveWebSocketUrl();
  }

  public getUrl(): string {
    return this.url;
  }

  public markLocalSpecialAudio(): void {
    this.lastLocalSpecialAt = performance.now();
  }

  public reconnectNow(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.reconnectAttempt = 0;
    this.connect();
  }

  public connect(): void {
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }
    this.intentionalClose = false;
    let ws: WebSocket;
    try {
      ws = new WebSocket(this.url);
      ws.binaryType = "arraybuffer";
    } catch (err) {
      console.error("[WS] Cannot create WebSocket:", err);
      this.scheduleReconnect();
      return;
    }

    this.ws = ws;

    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.reconnectAttempt = 0;
      console.log("[WS] Connected directly to Go server:", this.url);
      const st = useGameStore.getState();
      st.setIpcConnected(true);
      this.setUiFocus(false);
      this.sendTuning({
        botVsBot: liveTuningMutable.botVsBot,
        botAggroScale: liveTuningMutable.botAggroScale,
        botFleeHpRatio: liveTuningMutable.botFleeHpRatio,
        botSeparation: liveTuningMutable.botSeparation,
      });
      // Tự động rejoin nếu bị rớt mạng trong lúc đang chơi
      if (st.isJoined) {
        this.join(st.myName, st.selectedModel, st.accountKey || st.myName, st.selectedSlot, st.selectedSkin);
      } else {
        this.requestProfile(st.accountKey || st.myName);
      }
    };

    ws.onmessage = (event) => {
      if (this.ws !== ws) return;
      if (event.data instanceof ArrayBuffer) {
        this.handleBinaryMessage(event.data);
        return;
      }
      const raw = typeof event.data === "string" ? event.data : "";
      if (!raw) return;
      try {
        const msg = JSON.parse(raw) as ServerInboundMsg;
        this.handleMessage(msg);
      } catch {
        // Bỏ qua gói tin hỏng
      }
    };

    ws.onerror = (err) => {
      if (this.ws !== ws) return;
      console.warn("[WS] WebSocket error:", err);
    };

    ws.onclose = (ev) => {
      if (this.ws !== ws) return;
      console.warn("[WS] Disconnected:", ev.code, ev.reason);
      useGameStore.getState().setIpcConnected(false);
      this.ws = null;
      if (!this.intentionalClose) {
        this.scheduleReconnect();
      }
    };
  }

  private readShortString(
    bytes: Uint8Array,
    offset: number,
  ): [string, number] {
    if (offset >= bytes.length) return ["", offset];
    const len = bytes[offset];
    const start = offset + 1;
    const end = Math.min(bytes.length, start + len);
    return [this.textDecoder.decode(bytes.subarray(start, end)), end];
  }

  private handleBinaryMessage(buf: ArrayBuffer): void {
    if (buf.byteLength < 9) return;
    const view = new DataView(buf);
    if (view.getUint8(0) !== BIN_OPCODE_SYNC) return;

    const flags = view.getUint8(1);
    const worldTime = view.getFloat32(2, true);
    const weather = BIN_WEATHER_LIST[view.getUint8(6)] ?? "clear";
    const entityCount = view.getUint16(7, true);
    let offset = 9;
    const bytes = new Uint8Array(buf);

    let selfShortId = 0;
    let selfVitals: Partial<PlayerData> | null = null;
    if ((flags & 0x04) !== 0) {
      if (offset + 58 > buf.byteLength) return;
      selfShortId = view.getUint32(offset, true);
      const carryId = view.getUint8(offset + 56);
      const selfFlags = view.getUint8(offset + 57);
      selfVitals = {
        hunger: view.getFloat32(offset + 4, true),
        thirst: view.getFloat32(offset + 8, true),
        xpPct: view.getFloat32(offset + 12, true),
        agePct: view.getFloat32(offset + 16, true),
        bleed: view.getFloat32(offset + 20, true),
        boneBreak: view.getFloat32(offset + 24, true),
        specialCd: view.getFloat32(offset + 28, true),
        restUnlockLeft: view.getFloat32(offset + 32, true),
        combatTimerLeft: view.getFloat32(offset + 36, true),
        safeLogProgress: view.getFloat32(offset + 40, true),
        genePoints: view.getInt32(offset + 44, true),
        kills: view.getUint16(offset + 48, true),
        level: view.getUint16(offset + 50, true),
        generation: view.getUint16(offset + 52, true),
        regenRate: view.getInt16(offset + 54, true),
        carryingKind: BIN_CARRY_LIST[carryId] ?? "",
        canFly: (selfFlags & 0x01) !== 0,
      };
      offset += 58;
    }

    if ((flags & 0x02) !== 0) {
      if (offset + 2 > buf.byteLength) return;
      const metaCount = view.getUint16(offset, true);
      offset += 2;
      for (let i = 0; i < metaCount; i++) {
        if (offset + 4 > buf.byteLength) return;
        const shortId = view.getUint32(offset, true);
        offset += 4;
        let id: string;
        let name: string;
        let model: string;
        let skinId: string;
        let mutStr: string;
        [id, offset] = this.readShortString(bytes, offset);
        [name, offset] = this.readShortString(bytes, offset);
        [model, offset] = this.readShortString(bytes, offset);
        const dietId = offset < bytes.length ? bytes[offset++] : 0;
        [skinId, offset] = this.readShortString(bytes, offset);
        [mutStr, offset] = this.readShortString(bytes, offset);
        this.shortIdMeta.set(shortId, {
          id,
          name,
          model,
          diet: BIN_DIET_LIST[dietId] ?? "herbivore",
          skinId,
          mutations: mutStr ? mutStr.split(",") : undefined,
        });
      }
    }

    const players: Record<string, PlayerData> = {};
    this.activeShortIds.clear();
    for (let i = 0; i < entityCount; i++) {
      if (offset + 26 > buf.byteLength) break;
      const shortId = view.getUint32(offset, true);
      this.activeShortIds.add(shortId);
      const x = view.getFloat32(offset + 4, true);
      const y = view.getFloat32(offset + 8, true);
      const z = view.getFloat32(offset + 12, true);
      const qRot = view.getUint16(offset + 16, true);
      const hp = view.getUint16(offset + 18, true);
      const maxHp = view.getUint16(offset + 20, true);
      const growth = view.getUint16(offset + 22, true) / 1000;
      const animId = view.getUint8(offset + 24);
      const ef = view.getUint8(offset + 25);
      offset += 26;

      const meta = this.shortIdMeta.get(shortId);
      if (!meta) continue;
      const dto: PlayerData = {
        id: meta.id,
        name: meta.name,
        model: meta.model,
        diet: meta.diet,
        skinId: meta.skinId,
        mutations: meta.mutations,
        x,
        y,
        z,
        rot: (qRot / 65535) * TWO_PI,
        hp,
        maxHp,
        growth,
        anim: BIN_ANIM_LIST[animId] ?? "idle",
        isAi: (ef & (1 << 0)) !== 0,
        isDead: (ef & (1 << 1)) !== 0,
        isFlying: (ef & (1 << 2)) !== 0,
        isResting: (ef & (1 << 3)) !== 0,
        isCrouching: (ef & (1 << 4)) !== 0,
        holdingBuildMat: (ef & (1 << 5)) !== 0,
        isStealthed: (ef & (1 << 7)) !== 0,
      };
      if (selfVitals && shortId === selfShortId) {
        if (this.cachedSelfMeta && this.cachedSelfMeta.id === meta.id) {
          Object.assign(dto, this.cachedSelfMeta, dto, selfVitals);
        } else {
          Object.assign(dto, selfVitals);
        }
      }
      players[meta.id] = dto;
    }

    if (this.shortIdMeta.size > this.activeShortIds.size + 32) {
      for (const sid of this.shortIdMeta.keys()) {
        if (!this.activeShortIds.has(sid)) {
          this.shortIdMeta.delete(sid);
        }
      }
    }

    let msg: ServerInboundMsg = {
      type: "SYNC",
      players,
      worldTime,
      weather,
    };

    if ((flags & 0x01) !== 0 && offset + 4 <= buf.byteLength) {
      const jsonLen = view.getUint32(offset, true);
      offset += 4;
      if (jsonLen > 0 && offset + jsonLen <= buf.byteLength) {
        try {
          const aux = JSON.parse(
            this.textDecoder.decode(bytes.subarray(offset, offset + jsonLen)),
          ) as ServerInboundMsg;
          if (aux.players) {
            const myId = useGameStore.getState().myId;
            for (const [id, dto] of Object.entries(aux.players)) {
              players[id] = dto;
              if (myId && id === myId) {
                this.cachedSelfMeta = dto;
              }
            }
          }
          msg = {
            ...aux,
            type: "SYNC",
            players,
            worldTime,
            weather,
          };
        } catch {
          // Bỏ qua phần aux hỏng
        }
      }
    }

    this.handleMessage(msg);
  }

  private handleMessage(msg: ServerInboundMsg): void {
    const store = useGameStore.getState();

    if (msg.type === "INIT") {
      if (msg.id) {
        store.setMyId(msg.id);
      }
      if (msg.profile) {
        store.setProfile(msg.profile);
      }
      if (typeof msg.worldSeed === "number" && Number.isFinite(msg.worldSeed)) {
        localEngineMutable.worldSeed = msg.worldSeed;
        getLoadedWorldMathEngine()?.set_world_seed(msg.worldSeed);
        void setWorkerWorldSeed(msg.worldSeed);
      }
      store.setJoined(true);
      scheduleTerrainPrewarm();
      store.syncFromServer({
        players: msg.players,
        roster: msg.roster,
        foods: msg.foods,
        nests: msg.nests,
        nestMaterials: msg.nestMaterials,
        wildNests: msg.wildNests,
        worldTrophies: msg.worldTrophies,
        bloodTrails: msg.bloodTrails,
        worldTime: msg.worldTime,
        weather: msg.weather,
        migrationZone: msg.migrationZone,
        worldEvents: msg.worldEvents,
        quests: msg.quests,
      });
      return;
    }

    if (msg.type === "EGG_INVITE" && msg.eggInvite) {
      store.setEggInvite(msg.eggInvite);
      return;
    }

    if (msg.type === "PROFILE" || msg.type === "PROFILE_STATE") {
      if (msg.profile) {
        store.setProfile(msg.profile);
      }
      store.setProfileNotice(msg.message ?? null);
      return;
    }

    if (msg.type === "SAFE_LOG_OK") {
      if (msg.profile) {
        store.setProfile(msg.profile);
      }
      store.setSettingsOpen(false);
      store.setJoined(false);
      return;
    }

    if (msg.type === "SYNC") {
      if (msg.events && msg.events.length > 0) {
        let playedBite = false;
        let playedSpecial = false;
        const now = performance.now();

        const isHidden = typeof document !== "undefined" && document.hidden;
        for (const ev of msg.events) {
          if (
            !isHidden ||
            (ev.attackType !== "dust" &&
              ev.attackType !== "eat" &&
              ev.attackType !== "drink" &&
              ev.attackType !== "heal")
          ) {
            if (localEngineMutable.pendingVfxEvents.length < 64) {
              localEngineMutable.pendingVfxEvents.push(ev);
            }
          }
          if (ev.isKill && ev.targetId) {
            localEngineMutable.recentKillTargets[ev.targetId] = now;
          }
          const isDamageEvt =
            ev.attackType !== "heal" &&
            ev.attackType !== "roar" &&
            ev.attackType !== "eat" &&
            ev.attackType !== "drink";
          if (store.myId && ev.targetId === store.myId && isDamageEvt) {
            localEngineMutable.lastDamagedAtMs = now;
            localEngineMutable.cameraShakeIntensity +=
              ev.attackType === "bonebreak" || ev.attackType === "special"
                ? 0.85
                : 0.55;
            const pdx = localTransformMutable.x - ev.x;
            const pdz = localTransformMutable.z - ev.z;
            const plen = Math.hypot(pdx, pdz) || 1;
            const punch = 0.22 * liveTuningMutable.cameraPunch;
            localEngineMutable.cameraPunchX = (pdx / plen) * punch;
            localEngineMutable.cameraPunchZ = (pdz / plen) * punch;
          } else if (store.myId && ev.attackerId === store.myId && isDamageEvt) {
            localEngineMutable.cameraShakeIntensity +=
              ev.attackType === "special" || ev.attackType === "bonebreak"
                ? 0.5
                : 0.25;
            if (liveTuningMutable.hitStopMs > 0) {
              localEngineMutable.hitStopUntilMs = now + liveTuningMutable.hitStopMs;
            }
            const pdx = ev.x - localTransformMutable.x;
            const pdz = ev.z - localTransformMutable.z;
            const plen = Math.hypot(pdx, pdz) || 1;
            const punch = 0.24 * liveTuningMutable.cameraPunch;
            localEngineMutable.cameraPunchX = (pdx / plen) * punch;
            localEngineMutable.cameraPunchZ = (pdz / plen) * punch;
            localEngineMutable.cameraJolt = Math.max(
              localEngineMutable.cameraJolt,
              0.14 * liveTuningMutable.cameraPunch,
            );
          } else if (
            ev.attackType === "roar" ||
            ev.attackType === "special" ||
            ev.attackType === "bonebreak"
          ) {
            const dShake = Math.hypot(
              ev.x - localTransformMutable.x,
              ev.z - localTransformMutable.z,
            );
            if (dShake <= 28) {
              localEngineMutable.cameraShakeIntensity +=
                0.15 + (1 - dShake / 28) * 0.3;
            }
          }

          if (ev.attackType === "roar") {
            const dist = Math.hypot(
              ev.x - localTransformMutable.x,
              ev.z - localTransformMutable.z,
            );
            if (dist <= 220) {
              const vol =
                dist <= 25 ? 1.0 : Math.max(0.12, 1.0 - (dist - 25) / 195);
              soundEngine.playRoar(ev.damage, store.growth, vol);
            }
          } else if (ev.attackerId === store.myId) {
            if (
              !playedSpecial &&
              (ev.attackType === "special" || ev.attackType === "bonebreak")
            ) {
              playedSpecial = true;
              if (now - this.lastLocalSpecialAt > 250) {
                soundEngine.playSpecial();
              }
            } else if (
              !playedBite &&
              (ev.attackType === "bite" || ev.attackType === "tail")
            ) {
              playedBite = true;
              soundEngine.playBite();
            }
          }
        }
        if (localEngineMutable.pendingVfxEvents.length > 60) {
          localEngineMutable.pendingVfxEvents.splice(
            0,
            localEngineMutable.pendingVfxEvents.length - 60,
          );
        }
      }

      store.syncFromServer({
        players: msg.players,
        roster: msg.roster,
        foods: msg.foods,
        nests: msg.nests,
        nestMaterials: msg.nestMaterials,
        wildNests: msg.wildNests,
        worldTrophies: msg.worldTrophies,
        bloodTrails: msg.bloodTrails,
        events: msg.events,
        chats: msg.chats,
        worldTime: msg.worldTime,
        weather: msg.weather,
        migrationZone: msg.migrationZone,
        worldEvents: msg.worldEvents,
        quests: msg.quests,
      });
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null) return;
    const delays = [500, 1000, 1500, 2000];
    const delay = delays[Math.min(this.reconnectAttempt, delays.length - 1)];
    this.reconnectAttempt++;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private sendGo(type: string, payload: Record<string, unknown> = {}): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    }
  }

  // --- Các lệnh gửi trực tiếp lên Go Server (:8080) ---
  public join(name: string, model: string, accountKey = "", slotIndex = 0, skinId = ""): void {
    this.sendGo("JOIN", { name, model, accountKey: accountKey || name, slotIndex, skinId });
  }

  public requestProfile(accountKey: string): void {
    this.sendGo("PROFILE_REQ", { accountKey });
  }

  public sendReincarnate(): void {
    this.sendGo("REINCARNATE", {});
  }

  public sendChooseDualMod(modId: string): void {
    this.sendGo("CHOOSE_DUAL_MOD", { modId });
  }

  public sendSafeLog(): void {
    this.sendGo("SAFE_LOG", {});
  }

  public sendBuyGeneShop(accountKey: string, itemType: "slot" | "skin", itemId = ""): void {
    this.sendGo("BUY_GENE_SHOP", { accountKey, itemType, itemId });
  }

  public sendNestCreate(): void {
    this.sendGo("NEST_CREATE", {});
  }

  public sendNestLayEgg(): void {
    this.sendGo("NEST_LAY_EGG", {});
  }

  public sendNestApplyCatalyst(): void {
    this.sendGo("NEST_APPLY_CATALYST", {});
  }

  public sendNestSwitchHeir(eggId: string): void {
    this.sendGo("NEST_SWITCH_HEIR", { eggId });
  }

  public sendNestStoreEgg(eggId: string): void {
    this.sendGo("NEST_STORE_EGG", { eggId });
  }

  public sendNestInviteEgg(eggId: string): void {
    this.sendGo("NEST_INVITE_EGG", { eggId });
  }

  public sendNestAcceptEgg(nestId: string, eggId: string): void {
    this.sendGo("NEST_ACCEPT_EGG", { nestId, eggId });
  }

  public sendCarryToggle(): void {
    this.sendGo("CARRY_TOGGLE", {});
  }

  public sendTuning(payload: {
    botVsBot: boolean;
    botAggroScale: number;
    botFleeHpRatio: number;
    botSeparation: number;
  }): void {
    this.sendGo("TUNING", payload);
  }

  public leave(): void {
    this.sendGo("LEAVE", {});
  }

  public sendRespawn(): void {
    this.sendGo("RESPAWN", {});
  }

  public sendMove(
    x: number,
    y: number,
    z: number,
    rotation: number,
    animState: string,
    isFlying = false,
  ): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.moveView.setUint8(0, BIN_OPCODE_MOVE);
    this.moveView.setFloat32(1, x, true);
    this.moveView.setFloat32(5, y, true);
    this.moveView.setFloat32(9, z, true);
    this.moveView.setFloat32(13, rotation, true);
    this.moveView.setUint8(17, BIN_ANIM_TO_ID[animState] ?? 0);
    this.moveView.setUint8(18, isFlying ? 1 : 0);
    this.ws.send(this.moveBuf);
  }

  public sendAttack(attackType: "bite" | "tail"): void {
    this.sendGo("ATTACK", { attackType });
  }

  public sendSpecial(from3DController = false): void {
    if (!from3DController) {
      localEngineMutable.pendingSpecialFromHud = true;
      return;
    }
    this.sendGo("SPECIAL", {});
  }

  public sendInteract(): void {
    this.sendGo("INTERACT", {});
  }

  public sendChat(text: string): void {
    this.sendGo("CHAT", { text });
  }

  public sendToggleRest(): void {
    this.sendGo("REST", {});
  }

  public sendCrouch(crouching: boolean): void {
    this.sendGo("CROUCH", { crouching });
  }

  public sendRoar(callType: number): void {
    this.sendGo("ROAR", { callType });
  }

  public sendPackInvite(targetId: string): void {
    this.sendGo("PACK_INVITE", { targetId });
  }

  public sendPackAccept(): void {
    this.sendGo("PACK_ACCEPT", {});
  }

  public sendPackLeave(): void {
    this.sendGo("PACK_LEAVE", {});
  }

  // --- Các lệnh cài đặt cục bộ cho bộ 3D trên trình duyệt (0ms, không cần IPC) ---
  public setQuality(_quality: GraphicsQuality): void {
    // Zustand store đã cập nhật trực tiếp
  }

  public setBrightness(_value: number): void {
    // Zustand store đã cập nhật trực tiếp
  }

  public setDinoScale(_value: number): void {
    // Zustand store đã cập nhật trực tiếp
  }

  public rotateModel90(): void {
    const model = useGameStore.getState().selectedModel.toLowerCase();
    const cur = localEngineMutable.modelYawOffsets[model] || 0;
    localEngineMutable.modelYawOffsets[model] =
      (cur + Math.PI / 2) % (Math.PI * 2);
  }

  public toggleNightVision(): void {
    // Zustand store đã cập nhật trực tiếp
  }

  public triggerScent(): void {
    localEngineMutable.scentRemaining = 6.5;
    useGameStore.setState({ scentRemaining: 6.5 });
    soundEngine.playScent();
  }

  public setWaypoint(_x: number, _z: number): void {
    // Zustand store đã cập nhật trực tiếp
  }

  public clearWaypoint(): void {
    // Zustand store đã cập nhật trực tiếp
  }

  public setUiFocus(blocked: boolean): void {
    localEngineMutable.inputBlockedByUi = blocked;
  }

  public disconnect(): void {
    this.intentionalClose = true;
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      const old = this.ws;
      this.ws = null;
      old.onopen = null;
      old.onmessage = null;
      old.onerror = null;
      old.onclose = null;
      if (
        old.readyState === WebSocket.OPEN ||
        old.readyState === WebSocket.CONNECTING
      ) {
        old.close();
      }
    }
  }
}

export const ipcSocket = new DirectGameSocket();