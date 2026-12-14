import { getLoadedWorldMathEngine } from "../engine/wasmBridge";
import { setWorkerWorldSeed } from "../engine/workers/wasmWorkerClient";
import { scheduleTerrainPrewarm } from "../features/map/mapRenderer";
import type { GraphicsQuality, ServerInboundMsg } from "../types";
import { liveTuningMutable } from "../store/liveTuning";
import { localEngineMutable, localTransformMutable } from "../store/mutableCache";
import { useGameStore } from "../store/useGameStore";
import { soundEngine } from "./soundEngine";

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

        for (const ev of msg.events) {
          localEngineMutable.pendingVfxEvents.push(ev);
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
    this.sendGo("MOVE", {
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
      z: Math.round(z * 100) / 100,
      rotation: Math.round(rotation * 1000) / 1000,
      animState,
      isFlying,
    });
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