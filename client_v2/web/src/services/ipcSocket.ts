import { getLoadedWorldMathEngine } from "../engine/wasmBridge";
import { setWorkerWorldSeed } from "../engine/workers/wasmWorkerClient";
import { scheduleTerrainPrewarm } from "../features/map/mapRenderer";
import type { GraphicsQuality, ServerInboundMsg } from "../types";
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
      // Tự động rejoin nếu bị rớt mạng trong lúc đang chơi
      if (st.isJoined) {
        this.join(st.myName, st.selectedModel);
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
      if (typeof msg.worldSeed === "number" && Number.isFinite(msg.worldSeed)) {
        localEngineMutable.worldSeed = msg.worldSeed;
        getLoadedWorldMathEngine()?.set_world_seed(msg.worldSeed);
        void setWorkerWorldSeed(msg.worldSeed);
      }
      store.setJoined(true);
      scheduleTerrainPrewarm();
      store.syncFromServer({
        players: msg.players,
        foods: msg.foods,
        bloodTrails: msg.bloodTrails,
        worldTime: msg.worldTime,
        weather: msg.weather,
      });
      return;
    }

    if (msg.type === "SYNC") {
      if (msg.events && msg.events.length > 0) {
        let playedBite = false;
        let playedSpecial = false;
        const now = performance.now();

        for (const ev of msg.events) {
          localEngineMutable.pendingVfxEvents.push(ev);
          if (
            store.myId &&
            ev.targetId === store.myId &&
            ev.attackType !== "heal" &&
            ev.attackType !== "roar"
          ) {
            localEngineMutable.lastDamagedAtMs = now;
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
        foods: msg.foods,
        bloodTrails: msg.bloodTrails,
        events: msg.events,
        chats: msg.chats,
        worldTime: msg.worldTime,
        weather: msg.weather,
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
  public join(name: string, model: string): void {
    this.sendGo("JOIN", { name, model });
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
  ): void {
    this.sendGo("MOVE", {
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
      z: Math.round(z * 100) / 100,
      rotation: Math.round(rotation * 1000) / 1000,
      animState,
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