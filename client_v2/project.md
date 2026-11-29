# Project Dump

**Root:** `C:\Programing\Game\KhungLong\client_v2`

**Generated:** 2026-11-29 19:25:46.332895

**Files:** 76 | **Total size:** 353,703 bytes

---

### File: `hud\index.html` | Size: 318 bytes | Ext: `.html` | Mod: 2026-11-27 00:11:55
```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dino Isle HUD (IPC)</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

### File: `hud\package.json` | Size: 510 bytes | Ext: `.json` | Mod: 2026-11-27 00:11:22
```json
{
  "name": "dino-isle-hud",
  "private": true,
  "version": "0.2.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "zustand": "^5.0.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.3.4",
    "typescript": "~5.6.2",
    "vite": "^6.0.1"
  }
}
```

### File: `hud\src\App.tsx` | Size: 4144 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:01:17
```tsx
import React, { useEffect } from "react";
import { ipcSocket } from "./services/ipcSocket";
import { useGameStore } from "./store/useGameStore";
import { LoginScreen } from "./features/login/LoginScreen";
import { TopStatusBar } from "./features/topbar/TopStatusBar";
import { ChatBox } from "./features/chat/ChatBox";
import { VitalsPanel } from "./features/vitals/VitalsPanel";
import { RadarMinimap } from "./features/radar/RadarMinimap";
import { CompanionBackdrop } from "./features/map/CompanionBackdrop";
import { WorldMapModal } from "./features/map/WorldMapModal";
import { LeaderboardModal } from "./features/leaderboard/LeaderboardModal";
import { SettingsModal } from "./features/settings/SettingsModal";
import { ControlsHelp } from "./features/overlays/ControlsHelp";
import { DamageOverlay } from "./features/overlays/DamageOverlay";
import { CombatFeed } from "./features/overlays/CombatFeed";
import { DeathOverlay } from "./features/overlays/DeathOverlay";
import { NightVisionOverlay } from "./features/overlays/NightVisionOverlay";
export const App: React.FC = () => {
  const isJoined = useGameStore((s) => s.isJoined);
  const isOverlayMode =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("overlay") === "1";
  useEffect(() => {
    ipcSocket.connect();
    return () => ipcSocket.disconnect();
  }, []);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const st = useGameStore.getState();
      if (
        !st.isJoined ||
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        st.isChatOpen
      )
        return;
      if (e.code === "Escape") {
        if (st.isMapOpen) st.setMapOpen(false);
        else if (st.isSettingsOpen) st.setSettingsOpen(false);
        else if (st.deathInfo) st.dismissDeathOverlay();
        return;
      }
      if (e.code === "KeyM" && !e.repeat && !st.isSettingsOpen) {
        e.preventDefault();
        st.toggleMapOpen();
        return;
      }
      if (e.code === "Tab") {
        e.preventDefault();
        st.setShowLeaderboard(true);
        return;
      }
      if (
        e.code === "Enter" &&
        !e.repeat &&
        !st.isMapOpen &&
        !st.isSettingsOpen
      ) {
        e.preventDefault();
        st.setChatOpen(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Tab") {
        useGameStore.getState().setShowLeaderboard(false);
      }
    };
    const onBlur = () => {
      useGameStore.getState().setShowLeaderboard(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        position: "relative",
        overflow: "hidden",
        background: isOverlayMode
          ? "transparent"
          : "radial-gradient(circle at 50% 40%, #0d2229 0%, #07131e 56%, #040912 100%)",
      }}
    >
      {!isJoined ? (
        <LoginScreen />
      ) : (
        <>
          {!isOverlayMode && <CompanionBackdrop />}
          <div
            style={{
              position: "fixed",
              inset: 0,
              pointerEvents: "none",
              color: "#fff",
              zIndex: 10,
            }}
          >
            <NightVisionOverlay />
            <DamageOverlay />
            <TopStatusBar />
            <ChatBox />
            <CombatFeed />
            <ControlsHelp />
            <VitalsPanel />
            <RadarMinimap />
            <WorldMapModal />
            <LeaderboardModal />
            <DeathOverlay />
            <SettingsModal />
          </div>
        </>
      )}
    </div>
  );
};
export default App;
```

### File: `hud\src\config\species.ts` | Size: 548 bytes | Ext: `.ts` | Mod: 2026-11-27 00:13:04
```typescript
import rawSpecies from "../../../shared/species.json";
import type { DinoSpec } from "../types";
const speciesList = rawSpecies as DinoSpec[];
export const DINOSAURS: Record<string, DinoSpec> = Object.fromEntries(
  speciesList.map((s) => [s.id.toLowerCase(), s]),
);
export const DINO_LIST: DinoSpec[] = speciesList;
export function getDinoSpec(modelId?: string): DinoSpec {
  if (modelId) {
    const found = DINOSAURS[modelId.toLowerCase()];
    if (found) return found;
  }
  return DINOSAURS["trex"] || speciesList[0];
}
```

### File: `hud\src\config\world.ts` | Size: 2145 bytes | Ext: `.ts` | Mod: 2026-11-27 00:13:13
```typescript
import rawWorld from "../../../shared/world_config.json";
import type { WorldConfig } from "../types";
export const WORLD_CONFIG: WorldConfig = rawWorld as WorldConfig;
function clamp(v: number, minV: number, maxV: number): number {
  return v < minV ? minV : v > maxV ? maxV : v;
}
export function getTerrainHeight(x: number, z: number): number {
  const cfg = WORLD_CONFIG;
  const distOrigin = Math.hypot(x, z);
  let hills =
    Math.sin(x * 0.011) * Math.cos(z * 0.011) * 11.0 +
    Math.sin(x * 0.024 + z * 0.017) * 4.5 +
    Math.cos(x * 0.0055 - z * 0.0065) * 9.0;
  const dPeak1 = Math.hypot(x - 210, z - 170);
  if (dPeak1 < 120) {
    const t = 1 - dPeak1 / 120;
    hills += t * t * 34;
  }
  const dPeak2 = Math.hypot(x + 220, z + 160);
  if (dPeak2 < 130) {
    const t = 1 - dPeak2 / 130;
    hills += t * t * 38;
  }
  const dValley = Math.hypot(x + 140, z - 20);
  if (dValley < 110) {
    const t = 1 - dValley / 110;
    hills -= t * t * 8;
  }
  const spawnWeight = clamp((distOrigin - 32) / 55, 0, 1);
  let h = 0.8 + hills * spawnWeight;
  const dOasis = Math.hypot(x - cfg.oasisX, z - cfg.oasisZ);
  if (dOasis < cfg.oasisRadius + 18) {
    let t = clamp((dOasis - cfg.oasisRadius) / 18, 0, 1);
    t = t * t * (3 - 2 * t);
    h = -2.2 * (1 - t) + h * t;
  }
  const dLake2 = Math.hypot(x - cfg.highlandLakeX, z - cfg.highlandLakeZ);
  if (dLake2 < cfg.highlandLakeRadius + 22) {
    let t = clamp((dLake2 - cfg.highlandLakeRadius) / 22, 0, 1);
    t = t * t * (3 - 2 * t);
    h = -2.2 * (1 - t) + h * t;
  }
  if (distOrigin > 370) {
    const angle = Math.atan2(z, x);
    const edgeT = (distOrigin - 370) / 140;
    const ridge =
      0.72 + 0.28 * Math.sin(angle * 7) + 0.14 * Math.cos(angle * 13);
    h += edgeT * edgeT * 62 * ridge;
  }
  return h;
}
export function isInsideLake(x: number, z: number): boolean {
  const cfg = WORLD_CONFIG;
  return (
    Math.hypot(x - cfg.oasisX, z - cfg.oasisZ) <= cfg.oasisRadius + 4 ||
    Math.hypot(x - cfg.highlandLakeX, z - cfg.highlandLakeZ) <=
      cfg.highlandLakeRadius + 5
  );
}
```

### File: `hud\src\features\chat\ChatBox.tsx` | Size: 4383 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:26:56
```tsx
import React, { useEffect, useRef, useState } from "react";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
export const ChatBox: React.FC = () => {
  const chatMessages = useGameStore((s) => s.chatMessages);
  const isChatVisible = useGameStore((s) => s.isChatVisible);
  const isChatOpen = useGameStore((s) => s.isChatOpen);
  const setChatOpen = useGameStore((s) => s.setChatOpen);
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isChatOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isChatOpen]);
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [chatMessages]);
  if (!isChatVisible) return null;
  const closeChat = () => {
    inputRef.current?.blur();
    setChatOpen(false);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed) {
      ipcSocket.sendChat(trimmed);
      setText("");
    }
    closeChat();
  };
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      closeChat();
    }
  };
  return (
    <div
      style={{
        position: "absolute",
        top: "64px",
        right: "16px",
        width: "min(300px, calc(100vw - 32px))",
        pointerEvents: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
      }}
    >
      <div
        ref={listRef}
        style={{
          maxHeight: "155px",
          overflowY: "auto",
          background: isChatOpen
            ? "rgba(15, 23, 42, 0.90)"
            : "rgba(15, 23, 42, 0.58)",
          borderRadius: "10px",
          padding: "8px 12px",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
          fontSize: "11.5px",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.35)",
        }}
      >
        {chatMessages.length === 0 ? (
          <div style={{ color: "#cbd5e1", fontSize: "11px" }}>
            💬 Nhấn <b>[Enter]</b> để chat cùng phòng LAN / Online.
          </div>
        ) : (
          chatMessages.map((m) => (
            <div
              key={m.id}
              style={{ lineHeight: 1.35, wordBreak: "break-word" }}
            >
              {m.isSystem ? (
                <span style={{ color: "#fde047", fontWeight: 600 }}>
                  {m.text}
                </span>
              ) : (
                <>
                  <span style={{ color: "#34d399", fontWeight: 700 }}>
                    {m.sender}:{" "}
                  </span>
                  <span style={{ color: "#f8fafc" }}>{m.text}</span>
                </>
              )}
            </div>
          ))
        )}
      </div>
      {isChatOpen ? (
        <form onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={closeChat}
            placeholder="Nhập tin nhắn (Enter gửi, Esc thoát)..."
            maxLength={140}
            style={{
              width: "100%",
              padding: "8px 10px",
              background: "rgba(15, 23, 42, 0.96)",
              border: "1px solid #10b981",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "12px",
              outline: "none",
            }}
          />
        </form>
      ) : (
        <button
          onClick={() => setChatOpen(true)}
          style={{
            alignSelf: "flex-end",
            background: "rgba(15, 23, 42, 0.78)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "7px",
            padding: "4px 10px",
            color: "#cbd5e1",
            fontSize: "10.5px",
            cursor: "pointer",
          }}
        >
          💬 Nhấn [Enter] để Chat
        </button>
      )}
    </div>
  );
};
```

### File: `hud\src\features\leaderboard\LeaderboardModal.tsx` | Size: 8636 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:20:00
```tsx
import React from "react";
import { createPortal } from "react-dom";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { playersMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
export const LeaderboardModal: React.FC = () => {
  const showLeaderboard = useGameStore((s) => s.showLeaderboard);
  const setShowLeaderboard = useGameStore((s) => s.setShowLeaderboard);
  const myId = useGameStore((s) => s.myId);
  const myPackId = useGameStore((s) => s.packId);
  const selectedModel = useGameStore((s) => s.selectedModel);
  const playerIds = useGameStore((s) => s.playerIds);
  if (!showLeaderboard || typeof document === "undefined") return null;
  const myDiet = getDinoSpec(selectedModel).diet;
  const list = playerIds
    .map((id) => playersMutable[id])
    .filter(Boolean)
    .sort((a, b) => {
      if (Boolean(a.isAi) !== Boolean(b.isAi)) return a.isAi ? 1 : -1;
      const killDiff = (b.kills || 0) - (a.kills || 0);
      if (killDiff !== 0) return killDiff;
      return (b.growth || 0) - (a.growth || 0);
    });
  return createPortal(
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => setShowLeaderboard(false)}
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(2, 6, 23, 0.58)",
        pointerEvents: "auto",
        zIndex: 900,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(650px, 94vw)",
          maxHeight: "76vh",
          overflowY: "auto",
          background: "var(--bg-panel-solid)",
          border: "1px solid var(--border-emerald)",
          borderRadius: "14px",
          padding: "16px 20px",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "12px",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          <span style={{ fontSize: "15px", fontWeight: 800, color: "#4ade80" }}>
            🏆 BẢNG SINH TỒN &amp; BẦY ĐÀN ({list.length})
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {myPackId && (
              <button
                onClick={() => ipcSocket.sendPackLeave()}
                style={{
                  background: "rgba(239, 68, 68, 0.22)",
                  border: "1px solid rgba(239, 68, 68, 0.55)",
                  color: "#fca5a5",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                🚪 Rời Bầy Đàn
              </button>
            )}
            <button
              onClick={() => setShowLeaderboard(false)}
              style={{
                background: "#1e293b",
                border: "1px solid rgba(255,255,255,0.16)",
                color: "#cbd5e1",
                padding: "4px 10px",
                borderRadius: "6px",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Đóng [Tab]
            </button>
          </div>
        </div>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "12px",
          }}
        >
          <thead>
            <tr
              style={{
                color: "#94a3b8",
                borderBottom: "1px solid rgba(255,255,255,0.12)",
              }}
            >
              <th style={{ textAlign: "left", padding: "6px 4px" }}>Tên</th>
              <th style={{ textAlign: "left", padding: "6px 4px" }}>Loài</th>
              <th style={{ textAlign: "right", padding: "6px 4px" }}>Lớn</th>
              <th style={{ textAlign: "right", padding: "6px 4px" }}>HP</th>
              <th style={{ textAlign: "right", padding: "6px 4px" }}>Hạ gục</th>
              <th style={{ textAlign: "right", padding: "6px 4px" }}>
                Bầy đàn
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => {
              const isMe = p.id === myId;
              const spec = getDinoSpec(p.model);
              const isSamePack = Boolean(
                !p.isAi && myPackId && p.packId === myPackId,
              );
              const canInvite =
                !isMe &&
                !p.isAi &&
                !isSamePack &&
                (p.diet || spec.diet) === myDiet;
              return (
                <tr
                  key={p.id}
                  style={{
                    background: isMe
                      ? "rgba(16, 185, 129, 0.16)"
                      : isSamePack
                        ? "rgba(56, 189, 248, 0.14)"
                        : "transparent",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <td
                    style={{
                      padding: "7px 4px",
                      fontWeight: isMe || isSamePack ? 800 : 600,
                      color: isMe
                        ? "#4ade80"
                        : isSamePack
                          ? "#7dd3fc"
                          : "#f8fafc",
                    }}
                  >
                    {p.isAi ? "🤖 " : isSamePack ? "🐾 " : "🦖 "}
                    {p.name}
                    {p.isResting ? " 💤" : ""}
                  </td>
                  <td style={{ padding: "7px 4px", color: "#cbd5e1" }}>
                    {spec.icon} {spec.name}
                  </td>
                  <td
                    style={{
                      padding: "7px 4px",
                      textAlign: "right",
                      color: "#fde047",
                      fontWeight: 700,
                    }}
                  >
                    {Math.round((p.growth || 0.45) * 100)}%
                  </td>
                  <td
                    style={{
                      padding: "7px 4px",
                      textAlign: "right",
                      color: "#fca5a5",
                    }}
                  >
                    {Math.round(p.hp || 0)}/{p.maxHp || 100}
                  </td>
                  <td
                    style={{
                      padding: "7px 4px",
                      textAlign: "right",
                      color: "#f87171",
                      fontWeight: 800,
                    }}
                  >
                    {p.kills || 0}
                  </td>
                  <td style={{ padding: "7px 4px", textAlign: "right" }}>
                    {isSamePack ? (
                      <span
                        style={{
                          color: "#38bdf8",
                          fontSize: "11px",
                          fontWeight: 800,
                        }}
                      >
                        Đồng đội
                      </span>
                    ) : canInvite ? (
                      <button
                        onClick={() => ipcSocket.sendPackInvite(p.id)}
                        style={{
                          background: "rgba(14, 165, 233, 0.25)",
                          border: "1px solid #38bdf8",
                          color: "#7dd3fc",
                          padding: "3px 8px",
                          borderRadius: "5px",
                          fontSize: "10.5px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        + Mời
                      </button>
                    ) : (
                      <span style={{ color: "#475569", fontSize: "11px" }}>
                        —
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>,
    document.body,
  );
};
```

### File: `hud\src\features\login\LoginScreen.tsx` | Size: 11775 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:05:13
```tsx
import React, { useState } from "react";
import { DINO_LIST } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
import type { DinoModelType } from "../../types";
export const LoginScreen: React.FC = () => {
  const ipcConnected = useGameStore((s) => s.ipcConnected);
  const serverConnected = useGameStore((s) => s.serverConnected);
  const myName = useGameStore((s) => s.myName);
  const selectedModel = useGameStore((s) => s.selectedModel);
  const setMyName = useGameStore((s) => s.setMyName);
  const setSelectedModel = useGameStore((s) => s.setSelectedModel);
  const [nameInput, setNameInput] = useState(myName || "Apex Predator");
  const [submitting, setSubmitting] = useState(false);
  const canJoin = ipcConnected && serverConnected;
  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipcConnected || submitting) return;
    const trimmed = nameInput.trim() || "Wild Raptor";
    setMyName(trimmed);
    setSubmitting(true);
    ipcSocket.join(trimmed, selectedModel);
    window.setTimeout(() => setSubmitting(false), 1500);
  };
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(circle at center, rgba(17,24,39,0.92) 0%, rgba(3,7,18,0.97) 100%)",
        color: "#f3f4f6",
        zIndex: 100,
        padding: "16px",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "740px",
          maxHeight: "94vh",
          display: "flex",
          flexDirection: "column",
          padding: "24px 26px",
          background: "var(--bg-panel-solid)",
          border: "1px solid var(--border-emerald)",
          borderRadius: "16px",
          boxShadow: "var(--shadow-modal)",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "36px", lineHeight: 1, marginBottom: "6px" }}>
          🦖
        </div>
        <h1
          style={{
            fontSize: "24px",
            fontWeight: 900,
            letterSpacing: "2px",
            textTransform: "uppercase",
            margin: "0 0 4px 0",
            background:
              "linear-gradient(135deg, #4ade80 0%, #10b981 50%, #059669 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Dino Isle Native
        </h1>
        <p
          style={{
            fontSize: "11px",
            color: "#9ca3af",
            margin: "0 0 12px 0",
            letterSpacing: "0.6px",
          }}
        >
          RUST BEVY 3D ENGINE + TYPESCRIPT HUD ({DINO_LIST.length} LOÀI SẴN
          SÀNG)
        </p>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "16px",
          }}
        >
          <StatusPill
            ok={ipcConnected}
            okText={`Bevy Engine (${ipcSocket.getUrl()}): Đã kết nối`}
            waitText={`Đang chờ dino-isle-native.exe (${ipcSocket.getUrl()})...`}
          />
          {!ipcConnected && (
            <button
              type="button"
              onClick={() => ipcSocket.reconnectNow()}
              style={{
                padding: "4px 10px",
                borderRadius: "9999px",
                border: "1px solid rgba(56, 189, 248, 0.5)",
                background: "rgba(14, 165, 233, 0.16)",
                color: "#7dd3fc",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              🔄 Kết nối lại
            </button>
          )}
          <StatusPill
            ok={serverConnected}
            okText="Server Go (:8080): Sẵn sàng"
            waitText="Server Go (:8080): Chưa kết nối"
          />
        </div>
        <form
          onSubmit={handleStartGame}
          style={{ display: "flex", flexDirection: "column", minHeight: 0 }}
        >
          <div style={{ textAlign: "left", marginBottom: "14px" }}>
            <label
              style={{
                display: "block",
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
                color: "#34d399",
                marginBottom: "8px",
                letterSpacing: "1px",
              }}
            >
              CHỌN LOÀI KHỦNG LONG
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(195px, 1fr))",
                gap: "10px",
                maxHeight: "260px",
                overflowY: "auto",
                paddingRight: "4px",
              }}
            >
              {DINO_LIST.map((dino) => {
                const isSelected =
                  selectedModel.toLowerCase() === dino.id.toLowerCase();
                const isHerb = dino.diet === "herbivore";
                return (
                  <div
                    key={dino.id}
                    onClick={() => setSelectedModel(dino.id as DinoModelType)}
                    style={{
                      background: isSelected
                        ? "rgba(16, 185, 129, 0.16)"
                        : "rgba(0, 0, 0, 0.42)",
                      border: isSelected
                        ? "2px solid #10b981"
                        : "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: "10px",
                      padding: "10px 12px",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "5px",
                      }}
                    >
                      <span style={{ fontSize: "20px" }}>{dino.icon}</span>
                      <span
                        style={{
                          fontSize: "9px",
                          fontWeight: 800,
                          padding: "2px 5px",
                          borderRadius: "4px",
                          background: isHerb
                            ? "rgba(34, 197, 94, 0.25)"
                            : "rgba(249, 115, 22, 0.25)",
                          color: isHerb ? "#86efac" : "#fdba74",
                        }}
                      >
                        {dino.badge}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: 700,
                        color: isSelected ? "#4ade80" : "#f3f4f6",
                        marginBottom: "3px",
                      }}
                    >
                      {dino.name}
                    </div>
                    <div
                      style={{
                        fontSize: "10px",
                        color: "#9ca3af",
                        lineHeight: 1.35,
                        marginBottom: "6px",
                      }}
                    >
                      {dino.description}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "9.5px",
                        fontWeight: 700,
                        color: "#cbd5e1",
                        borderTop: "1px solid rgba(255,255,255,0.08)",
                        paddingTop: "5px",
                      }}
                    >
                      <span style={{ color: "#fca5a5" }}>❤️ {dino.baseMaxHp}</span>
                      <span style={{ color: "#fdba74" }}>
                        ⚔️ {dino.biteDamage}
                      </span>
                      <span style={{ color: "#7dd3fc" }}>
                        ⚡ {dino.special.name}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ textAlign: "left", marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                fontSize: "11px",
                fontWeight: 600,
                textTransform: "uppercase",
                color: "#9ca3af",
                marginBottom: "6px",
                letterSpacing: "1px",
              }}
            >
              Tên Khủng Long (Player Name)
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Nhập tên khủng long..."
              maxLength={20}
              required
              style={{
                width: "100%",
                padding: "11px 14px",
                background: "rgba(0, 0, 0, 0.5)",
                border: "1px solid rgba(34, 197, 94, 0.4)",
                borderRadius: "8px",
                color: "#fff",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </div>
          <button
            type="submit"
            disabled={!ipcConnected || submitting}
            style={{
              width: "100%",
              padding: "13px 20px",
              background: canJoin
                ? "linear-gradient(135deg, #16a34a 0%, #15803d 100%)"
                : "rgba(51, 65, 85, 0.85)",
              border: "none",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
              cursor: ipcConnected ? "pointer" : "not-allowed",
              boxShadow: canJoin ? "0 4px 20px rgba(22, 163, 74, 0.4)" : "none",
            }}
          >
            {submitting
              ? "ĐANG VÀO ĐẢO..."
              : canJoin
                ? "VÀO SINH TỒN (ENTER THE ISLE)"
                : ipcConnected
                  ? "VÀO CHƠI OFFLINE (CHỜ SERVER :8080)"
                  : "HÃY MỞ DINO-ISLE-NATIVE.EXE TRƯỚC"}
          </button>
        </form>
      </div>
    </div>
  );
};
const StatusPill: React.FC<{
  ok: boolean;
  okText: string;
  waitText: string;
}> = ({ ok, okText, waitText }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "7px",
      padding: "4px 12px",
      background: "rgba(0, 0, 0, 0.42)",
      border: "1px solid rgba(255, 255, 255, 0.08)",
      borderRadius: "9999px",
      fontSize: "11.5px",
    }}
  >
    <span
      style={{
        width: "8px",
        height: "8px",
        borderRadius: "50%",
        background: ok ? "#22c55e" : "#eab308",
      }}
    />
    <span style={{ color: ok ? "#86efac" : "#fde047" }}>
      {ok ? okText : waitText}
    </span>
  </div>
);
```

### File: `hud\src\features\map\CompanionBackdrop.tsx` | Size: 6174 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:26:56
```tsx
import React, { useEffect, useRef, useState } from "react";
import { WORLD_CONFIG, getTerrainHeight } from "../../config/world";
import { localTransformMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import {
  getOrBuildTerrainCanvas,
  MAP_PX,
  mapToWorld,
  renderWorldMapFrame,
} from "./mapRenderer";
export const CompanionBackdrop: React.FC = () => {
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const mapWaypoint = useGameStore((s) => s.mapWaypoint);
  const setMapWaypoint = useGameStore((s) => s.setMapWaypoint);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [coords, setCoords] = useState({ x: 0, z: 0, alt: 1, lakeDist: 59 });
  const [hoverPos, setHoverPos] = useState<{ x: number; z: number } | null>(
    null,
  );
  useEffect(() => {
    const syncStats = () => {
      const x = Math.round(localTransformMutable.x);
      const z = Math.round(localTransformMutable.z);
      const alt = Math.round(getTerrainHeight(x, z));
      const d1 =
        Math.hypot(x - WORLD_CONFIG.oasisX, z - WORLD_CONFIG.oasisZ) -
        WORLD_CONFIG.oasisRadius;
      const d2 =
        Math.hypot(
          x - WORLD_CONFIG.highlandLakeX,
          z - WORLD_CONFIG.highlandLakeZ,
        ) - WORLD_CONFIG.highlandLakeRadius;
      const lakeDist = Math.max(0, Math.round(Math.min(d1, d2)));
      setCoords((prev) =>
        prev.x === x &&
        prev.z === z &&
        prev.alt === alt &&
        prev.lakeDist === lakeDist
          ? prev
          : { x, z, alt, lakeDist },
      );
    };
    syncStats();
    const timer = window.setInterval(syncStats, 350);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (isMapOpen) return;
    const bgCanvas = getOrBuildTerrainCanvas();
    const ctx = canvasRef.current?.getContext("2d") ?? null;
    if (!ctx) return;
    let animId = 0;
    let lastDraw = 0;
    const draw = (now: number) => {
      const st = useGameStore.getState();
      renderWorldMapFrame(
        ctx,
        bgCanvas,
        now,
        st.myId,
        st.packId,
        st.mapWaypoint,
      );
    };
    draw(performance.now());
    const loop = (now: number) => {
      if (now - lastDraw >= 100) {
        lastDraw = now;
        draw(now);
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isMapOpen]);
  const toWorldCoords = (
    e: React.MouseEvent<HTMLCanvasElement>,
  ): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = MAP_PX / Math.max(1, rect.width);
    const scaleY = MAP_PX / Math.max(1, rect.height);
    return mapToWorld(
      (e.clientX - rect.left) * scaleX,
      (e.clientY - rect.top) * scaleY,
    );
  };
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: "152px",
        paddingTop: "52px",
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <div
        className="hud-glass"
        style={{
          marginBottom: "8px",
          padding: "5px 14px",
          borderRadius: "999px",
          background: "rgba(11, 18, 32, 0.88)",
          border: "1px solid rgba(52, 211, 153, 0.34)",
          color: "#cbd5e1",
          fontSize: "11px",
          fontWeight: 600,
          letterSpacing: "0.2px",
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "10px",
          maxWidth: "92vw",
          pointerEvents: "auto",
        }}
      >
        <span>
          🗺️ Bản đồ trực tiếp • 3D chạy trên{" "}
          <b style={{ color: "#4ade80" }}>Dino Isle Native</b>
        </span>
        <span style={{ color: "#475569" }}>|</span>
        <span style={{ color: "#fde047", fontVariantNumeric: "tabular-nums" }}>
          {hoverPos
            ? `🎯 Con trỏ: X ${hoverPos.x}, Z ${hoverPos.z}`
            : `📍 X ${coords.x}, Z ${coords.z} (${coords.alt}m)`}
        </span>
        <span style={{ color: "#7dd3fc", fontVariantNumeric: "tabular-nums" }}>
          💧 Cách bờ hồ: {coords.lakeDist}m
        </span>
        {mapWaypoint && (
          <button
            type="button"
            onClick={() => setMapWaypoint(null)}
            style={{
              background: "rgba(239, 68, 68, 0.22)",
              border: "1px solid rgba(239, 68, 68, 0.5)",
              color: "#fca5a5",
              padding: "2px 8px",
              borderRadius: "999px",
              fontSize: "10px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ✕ Bỏ ghim
          </button>
        )}
      </div>
      <div
        style={{
          width: "min(560px, calc(100vh - 300px), 90vw)",
          height: "min(560px, calc(100vh - 300px), 90vw)",
          minWidth: "260px",
          minHeight: "260px",
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid rgba(52, 211, 153, 0.42)",
          boxShadow: "0 20px 56px rgba(0, 0, 0, 0.65)",
          pointerEvents: "auto",
        }}
        title="Click trái để đặt ghim dẫn đường • Click phải để xóa ghim"
      >
        <canvas
          ref={canvasRef}
          width={MAP_PX}
          height={MAP_PX}
          onClick={(e) => {
            const [wx, wz] = toWorldCoords(e);
            setMapWaypoint({ x: wx, z: wz });
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            setMapWaypoint(null);
          }}
          onMouseMove={(e) => {
            const [wx, wz] = toWorldCoords(e);
            setHoverPos({ x: wx, z: wz });
          }}
          onMouseLeave={() => setHoverPos(null)}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            cursor: "crosshair",
          }}
        />
      </div>
    </div>
  );
};
```

### File: `hud\src\features\map\mapRenderer.ts` | Size: 11626 bytes | Ext: `.ts` | Mod: 2026-11-27 23:26:56
```typescript
import {
  getTerrainHeight,
  isInsideLake,
  WORLD_CONFIG,
} from "../../config/world";
import {
  bloodTrailsMutable,
  foodsMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";
interface LabelRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}
const LANDMARK_BOXES: LabelRect[] = [];
function drawLabelPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  baselineY: number,
  color: string,
  font = "600 11px Inter, system-ui, sans-serif",
): LabelRect {
  ctx.font = font;
  ctx.textAlign = "center";
  const w = ctx.measureText(text).width + 10;
  const h = 16;
  const rx = Math.max(4, Math.min(MAP_PX - w - 4, cx - w / 2));
  const ry = Math.max(4, Math.min(MAP_PX - h - 4, baselineY - 12));
  ctx.fillStyle = "rgba(2, 6, 23, 0.74)";
  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, 4);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, rx + w / 2, ry + 12);
  return { x1: rx - 2, y1: ry - 2, x2: rx + w + 2, y2: ry + h + 2 };
}
function rectsOverlap(a: LabelRect, b: LabelRect): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}
export const MAP_PX = 600;
let cachedTerrainCanvas: HTMLCanvasElement | null = null;
let prewarmScheduled = false;
export function scheduleTerrainPrewarm(): void {
  if (cachedTerrainCanvas || prewarmScheduled || typeof window === "undefined") {
    return;
  }
  prewarmScheduled = true;
  const run = () => {
    getOrBuildTerrainCanvas();
  };
  const win = window as unknown as {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
  };
  if (typeof win.requestIdleCallback === "function") {
    win.requestIdleCallback(run, { timeout: 1500 });
  } else {
    window.setTimeout(run, 350);
  }
}
export function worldToMap(wx: number, wz: number): [number, number] {
  const half = MAP_PX / 2;
  const scale = half / WORLD_CONFIG.islandLimit;
  return [half + wx * scale, half + wz * scale];
}
export function mapToWorld(mx: number, my: number): [number, number] {
  const half = MAP_PX / 2;
  const limit = WORLD_CONFIG.islandLimit;
  const scale = limit / half;
  const wx = Math.max(-limit, Math.min(limit, (mx - half) * scale));
  const wz = Math.max(-limit, Math.min(limit, (my - half) * scale));
  return [Math.round(wx), Math.round(wz)];
}
export function getOrBuildTerrainCanvas(): HTMLCanvasElement {
  if (cachedTerrainCanvas) return cachedTerrainCanvas;
  const offscreen = document.createElement("canvas");
  offscreen.width = MAP_PX;
  offscreen.height = MAP_PX;
  const ctx = offscreen.getContext("2d");
  if (!ctx) return offscreen;
  const step = 2;
  const half = MAP_PX / 2;
  const limit = WORLD_CONFIG.islandLimit;
  const invScale = limit / half;
  const img = ctx.createImageData(MAP_PX, MAP_PX);
  const data = img.data;
  for (let py = 0; py < MAP_PX; py += step) {
    const wz = Math.round(
      Math.max(-limit, Math.min(limit, (py + 1 - half) * invScale)),
    );
    for (let px = 0; px < MAP_PX; px += step) {
      const wx = Math.round(
        Math.max(-limit, Math.min(limit, (px + 1 - half) * invScale)),
      );
      const h = getTerrainHeight(wx, wz);
      let r = 61;
      let g = 107;
      let b = 60;
      if (isInsideLake(wx, wz) && h < -0.25) {
        r = 14;
        g = 140;
        b = 215;
      } else if (h < -0.5) {
        r = 58;
        g = 76;
        b = 46;
      } else if (h < 0.4) {
        r = 128;
        g = 114;
        b = 82;
      } else if (h < 7.5) {
        r = 56;
        g = 100;
        b = 58;
      } else if (h < 16.5) {
        r = 44;
        g = 82;
        b = 50;
      } else if (h < 28.0) {
        r = 88;
        g = 96;
        b = 108;
      } else {
        r = 142;
        g = 152;
        b = 166;
      }
      const mod = ((h % 8) + 8) % 8;
      if (mod < 0.32) {
        r = Math.max(0, r - 18);
        g = Math.max(0, g - 18);
        b = Math.max(0, b - 18);
      }
      for (let dy = 0; dy < step && py + dy < MAP_PX; dy++) {
        for (let dx = 0; dx < step && px + dx < MAP_PX; dx++) {
          const idx = ((py + dy) * MAP_PX + (px + dx)) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  // Lưới tọa độ 6x6
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1;
  const gridStep = MAP_PX / 6;
  for (let i = 1; i < 6; i++) {
    const pos = i * gridStep;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, MAP_PX);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(MAP_PX, pos);
    ctx.stroke();
  }
  const drawLakeOutline = (lx: number, lz: number, radius: number) => {
    const [sx, sy] = worldToMap(lx, lz);
    const rPx = (radius / WORLD_CONFIG.islandLimit) * (MAP_PX / 2);
    ctx.fillStyle = "rgba(14, 165, 233, 0.58)";
    ctx.strokeStyle = "rgba(125, 211, 252, 0.92)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  drawLakeOutline(
    WORLD_CONFIG.oasisX,
    WORLD_CONFIG.oasisZ,
    WORLD_CONFIG.oasisRadius,
  );
  drawLakeOutline(
    WORLD_CONFIG.highlandLakeX,
    WORLD_CONFIG.highlandLakeZ,
    WORLD_CONFIG.highlandLakeRadius,
  );
  const landmarks = [
    {
      label: "💧 Hồ Oasis",
      x: WORLD_CONFIG.oasisX,
      z: WORLD_CONFIG.oasisZ - 42,
      color: "#7dd3fc",
    },
    {
      label: "💧 Hồ Cao Nguyên",
      x: WORLD_CONFIG.highlandLakeX,
      z: WORLD_CONFIG.highlandLakeZ - 48,
      color: "#7dd3fc",
    },
    { label: "🏔️ Núi Đá Đông Nam", x: 215, z: 175, color: "#e2e8f0" },
    { label: "🏔️ Đỉnh Tây Bắc", x: -220, z: -165, color: "#e2e8f0" },
    { label: "🌿 Thung Lũng", x: -165, z: -28, color: "#bbf7d0" },
    { label: "⭐ Trung Tâm", x: 0, z: 36, color: "#fef08a" },
  ];
  LANDMARK_BOXES.length = 0;
  for (const lm of landmarks) {
    const [lx, ly] = worldToMap(lm.x, lm.z);
    LANDMARK_BOXES.push(drawLabelPill(ctx, lm.label, lx, ly, lm.color));
  }
  // Kim chỉ hướng la bàn góc viền bản đồ
  ctx.font = "700 10px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
  ctx.textAlign = "center";
  ctx.fillText("BẮC (N)", MAP_PX / 2, 14);
  ctx.fillText("NAM (S)", MAP_PX / 2, MAP_PX - 6);
  cachedTerrainCanvas = offscreen;
  return offscreen;
}
export function renderWorldMapFrame(
  ctx: CanvasRenderingContext2D,
  bgCanvas: HTMLCanvasElement,
  now: number,
  myId: string | null,
  myPackId: string,
  waypoint: MapWaypoint | null,
): void {
  ctx.clearRect(0, 0, MAP_PX, MAP_PX);
  ctx.drawImage(bgCanvas, 0, 0);
  // 1. Vệt máu truy dấu
  for (let i = 0; i < bloodTrailsMutable.length; i++) {
    const bt = bloodTrailsMutable[i];
    const [bx, by] = worldToMap(bt.x, bt.z);
    ctx.fillStyle = "rgba(220, 38, 38, 0.72)";
    ctx.beginPath();
    ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // 2. Nguồn thức ăn
  for (const id in foodsMutable) {
    const f = foodsMutable[id];
    if (!f || f.amount <= 0) continue;
    const [fx, fy] = worldToMap(f.x, f.z);
    ctx.fillStyle = f.type === "meat" ? "#f43f5e" : "#86efac";
    if (f.type === "meat") {
      ctx.beginPath();
      ctx.moveTo(fx, fy - 5);
      ctx.lineTo(fx + 5, fy);
      ctx.lineTo(fx, fy + 5);
      ctx.lineTo(fx - 5, fy);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(fx - 3, fy - 3, 6, 6);
    }
  }
  // 3. Các sinh vật khác (ưu tiên đồng đội bầy đàn màu xanh dương, chống đè chữ)
  const labelCandidates: Array<{
    name: string;
    px: number;
    py: number;
    color: string;
    priority: number;
  }> = [];
  for (const id in playersMutable) {
    if (id === myId) continue;
    const p = playersMutable[id];
    if (!p) continue;
    const [px, py] = worldToMap(p.x, p.z);
    const isPackmate = Boolean(!p.isAi && myPackId && p.packId === myPackId);
    const isHunting = p.aiState === "CHASE" || p.aiState === "ATTACK";
    ctx.fillStyle = isPackmate
      ? "#38bdf8"
      : isHunting
        ? "#f97316"
        : p.diet === "herbivore"
          ? "#34d399"
          : p.isAi
            ? "#a78bfa"
            : "#ef4444";
    const radius = isPackmate
      ? 6.2
      : !p.isAi
        ? 6
        : p.growth && p.growth > 1.1
          ? 5.5
          : 4.2;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
    if (isPackmate) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    if (isPackmate || !p.isAi || (p.growth && p.growth >= 1.28)) {
      labelCandidates.push({
        name: p.name,
        px,
        py: py - 9,
        color: isPackmate ? "#7dd3fc" : !p.isAi ? "#fca5a5" : "#e9d5ff",
        priority: isPackmate ? 3 : !p.isAi ? 2 : 1,
      });
    }
  }
  labelCandidates.sort((a, b) => b.priority - a.priority);
  const drawnBoxes: LabelRect[] = [...LANDMARK_BOXES];
  ctx.font = "600 10.5px Inter, system-ui, sans-serif";
  for (const item of labelCandidates) {
    const w = ctx.measureText(item.name).width + 10;
    const box: LabelRect = {
      x1: item.px - w / 2 - 2,
      y1: item.py - 14,
      x2: item.px + w / 2 + 2,
      y2: item.py + 4,
    };
    if (drawnBoxes.some((b) => rectsOverlap(b, box))) continue;
    drawnBoxes.push(
      drawLabelPill(
        ctx,
        item.name,
        item.px,
        item.py,
        item.color,
        "600 10.5px Inter, system-ui, sans-serif",
      ),
    );
  }
  const [meX, meY] = worldToMap(
    localTransformMutable.x,
    localTransformMutable.z,
  );
  // 4. Đường dẫn & điểm ghim Waypoint
  if (waypoint) {
    const [wx, wy] = worldToMap(waypoint.x, waypoint.z);
    const distM = Math.round(
      Math.hypot(
        waypoint.x - localTransformMutable.x,
        waypoint.z - localTransformMutable.z,
      ),
    );
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = "rgba(250, 204, 21, 0.9)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(meX, meY);
    ctx.lineTo(wx, wy);
    ctx.stroke();
    ctx.restore();
    const pulse = 9 + Math.sin(now * 0.008) * 3.5;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(wx, wy, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(wx, wy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "bold 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef08a";
    ctx.fillText(`📍 ${distM}m`, wx, wy - 14);
  }
  // 5. Người chơi hiện tại
  const rot = localTransformMutable.rot;
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(meX, meY);
  ctx.lineTo(meX + Math.sin(rot) * 20, meY + Math.cos(rot) * 20);
  ctx.stroke();
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(meX, meY, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}
```

### File: `hud\src\features\map\WorldMapModal.tsx` | Size: 7918 bytes | Ext: `.tsx` | Mod: 2026-11-27 22:20:06
```tsx
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getTerrainHeight } from "../../config/world";
import { localTransformMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import {
  getOrBuildTerrainCanvas,
  MAP_PX,
  mapToWorld,
  renderWorldMapFrame,
} from "./mapRenderer";
export const WorldMapModal: React.FC = () => {
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const setMapOpen = useGameStore((s) => s.setMapOpen);
  const mapWaypoint = useGameStore((s) => s.mapWaypoint);
  const setMapWaypoint = useGameStore((s) => s.setMapWaypoint);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coordLabelRef = useRef<HTMLDivElement>(null);
  const [isRound, setIsRound] = useState(false);
  useEffect(() => {
    if (!isMapOpen) return;
    const bgCanvas = getOrBuildTerrainCanvas();
    const ctx = canvasRef.current?.getContext("2d") ?? null;
    if (!ctx) return;
    let animId = 0;
    let lastDraw = 0;
    const draw = (now: number) => {
      const st = useGameStore.getState();
      renderWorldMapFrame(
        ctx,
        bgCanvas,
        now,
        st.myId,
        st.packId,
        st.mapWaypoint,
      );
    };
    draw(performance.now());
    const loop = (now: number) => {
      if (now - lastDraw >= 50) {
        lastDraw = now;
        draw(now);
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isMapOpen]);
  if (!isMapOpen || typeof document === "undefined") return null;
  const getCoordsFromMouse = (
    e: React.MouseEvent<HTMLCanvasElement>,
  ): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = MAP_PX / Math.max(1, rect.width);
    const scaleY = MAP_PX / Math.max(1, rect.height);
    return mapToWorld(
      (e.clientX - rect.left) * scaleX,
      (e.clientY - rect.top) * scaleY,
    );
  };
  const handleMapClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const [wx, wz] = getCoordsFromMouse(e);
    setMapWaypoint({ x: wx, z: wz });
  };
  const handleMapContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setMapWaypoint(null);
  };
  const handleMapMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!coordLabelRef.current) return;
    const [wx, wz] = getCoordsFromMouse(e);
    const wy = Math.round(getTerrainHeight(wx, wz) * 10) / 10;
    coordLabelRef.current.textContent = `Con trỏ: X ${wx} | Z ${wz} | Cao ${wy}m`;
  };
  const handleMapMouseLeave = () => {
    if (!coordLabelRef.current) return;
    coordLabelRef.current.textContent = `Vị trí bạn: X ${Math.round(localTransformMutable.x)} | Z ${Math.round(localTransformMutable.z)}`;
  };
  return createPortal(
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => setMapOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2, 6, 23, 0.76)",
        backdropFilter: "blur(3px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        zIndex: 950,
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--bg-panel-solid)",
          border: "1px solid rgba(52, 211, 153, 0.5)",
          borderRadius: "18px",
          padding: "16px 20px",
          boxShadow: "var(--shadow-modal)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
          maxWidth: "94vw",
          maxHeight: "95vh",
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "15px",
                fontWeight: 900,
                color: "#4ade80",
                letterSpacing: "1px",
              }}
            >
              🗺️ BẢN ĐỒ TOÀN ĐẢO KHỦNG LONG (900m × 900m)
            </div>
            <div style={{ fontSize: "11px", color: "#94a3b8" }}>
              Click trái để <b>đặt ghim dẫn đường 📍</b> (đồng bộ cột sáng 3D
              trong Bevy) • Click phải xóa ghim
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              onClick={() => setIsRound((v) => !v)}
              style={{
                background: "#1e293b",
                border: "1px solid rgba(56, 189, 248, 0.45)",
                color: "#7dd3fc",
                padding: "5px 10px",
                borderRadius: "7px",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {isRound ? "⬜ Dạng Vuông" : "⭕ Dạng Tròn"}
            </button>
            {mapWaypoint && (
              <button
                onClick={() => setMapWaypoint(null)}
                style={{
                  background: "rgba(239, 68, 68, 0.2)",
                  border: "1px solid rgba(239, 68, 68, 0.5)",
                  color: "#fca5a5",
                  padding: "5px 10px",
                  borderRadius: "7px",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ✕ Xóa ghim
              </button>
            )}
            <button
              onClick={() => setMapOpen(false)}
              style={{
                background: "#dc2626",
                border: "none",
                color: "#fff",
                padding: "5px 12px",
                borderRadius: "7px",
                fontSize: "12px",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Đóng [M / Esc]
            </button>
          </div>
        </div>
        <div
          style={{
            width: "min(600px, 74vmin)",
            height: "min(600px, 74vmin)",
            position: "relative",
            borderRadius: isRound ? "50%" : "12px",
            overflow: "hidden",
            border: "2px solid rgba(52, 211, 153, 0.55)",
            boxShadow: "0 0 30px rgba(16, 185, 129, 0.25)",
            flexShrink: 0,
          }}
        >
          <canvas
            ref={canvasRef}
            width={MAP_PX}
            height={MAP_PX}
            onClick={handleMapClick}
            onContextMenu={handleMapContextMenu}
            onMouseMove={handleMapMouseMove}
            onMouseLeave={handleMapMouseLeave}
            style={{
              width: "100%",
              height: "100%",
              cursor: "crosshair",
              display: "block",
            }}
          />
        </div>
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "11px",
            color: "#cbd5e1",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <div>
            🟡 Bạn • 🩵 Bầy đàn • 🔴 Người chơi • 🟢 Ăn cỏ • 🟣 Ăn thịt AI • 🩸
            Vệt máu • ♦️ Thịt
          </div>
          <div ref={coordLabelRef} style={{ color: "#fde047", fontWeight: 700 }}>
            {`Vị trí bạn: X ${Math.round(localTransformMutable.x)} | Z ${Math.round(localTransformMutable.z)}`}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
```

### File: `hud\src\features\overlays\CombatFeed.tsx` | Size: 3920 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:26:57
```tsx
import React, { useEffect, useState } from "react";
import { combatEventsQueue, playersMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
interface FeedItem {
  id: string;
  text: string;
  color: string;
  bg: string;
  border: string;
}
export const CombatFeed: React.FC = () => {
  const myId = useGameStore((s) => s.myId);
  const [items, setItems] = useState<FeedItem[]>([]);
  useEffect(() => {
    const refresh = () => {
      const now = performance.now();
      const next: FeedItem[] = [];
      for (let i = combatEventsQueue.length - 1; i >= 0 && next.length < 4; i--) {
        const ev = combatEventsQueue[i];
        if (now - ev.createdAt > 4200) continue;
        if (ev.attackType === "roar") continue;
        const isMeAtk = Boolean(myId && ev.attackerId === myId);
        const isMeTarget = Boolean(myId && ev.targetId === myId);
        if (!isMeAtk && !isMeTarget && !ev.isKill) continue;
        const atkName = playersMutable[ev.attackerId]?.name || "Khủng long";
        const tgtName = playersMutable[ev.targetId]?.name || "Mục tiêu";
        if (ev.attackType === "heal" && isMeTarget) {
          next.push({
            id: ev.id,
            text: `💚 +${ev.damage} HP`,
            color: "#86efac",
            bg: "rgba(6, 78, 59, 0.78)",
            border: "rgba(52, 211, 153, 0.45)",
          });
        } else if (ev.attackType === "bleed" && isMeTarget) {
          next.push({
            id: ev.id,
            text: `🩸 Chảy máu -${ev.damage} HP`,
            color: "#fca5a5",
            bg: "rgba(127, 29, 29, 0.78)",
            border: "rgba(248, 113, 113, 0.45)",
          });
        } else if (ev.isKill) {
          next.push({
            id: ev.id,
            text: `💀 ${atkName} đã hạ gục ${tgtName}!`,
            color: "#fde047",
            bg: "rgba(120, 53, 15, 0.85)",
            border: "rgba(250, 204, 21, 0.55)",
          });
        } else if (isMeAtk) {
          const icon =
            ev.attackType === "bonebreak"
              ? "🦴"
              : ev.attackType === "special"
                ? "⚡"
                : "⚔️";
          next.push({
            id: ev.id,
            text: `${icon} Gây ${ev.damage} ST lên ${tgtName}`,
            color: "#fed7aa",
            bg: "rgba(124, 45, 18, 0.82)",
            border: "rgba(251, 146, 60, 0.5)",
          });
        } else if (isMeTarget) {
          next.push({
            id: ev.id,
            text: `💥 ${atkName} cắn -${ev.damage} HP`,
            color: "#fecaca",
            bg: "rgba(127, 29, 29, 0.84)",
            border: "rgba(239, 68, 68, 0.55)",
          });
        }
      }
      setItems((prev) => {
        if (
          prev.length === next.length &&
          prev.every((p, idx) => p.id === next[idx].id)
        ) {
          return prev;
        }
        return next;
      });
    };
    refresh();
    const timer = window.setInterval(refresh, 220);
    return () => window.clearInterval(timer);
  }, [myId]);
  if (items.length === 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        bottom: "22px",
        left: "16px",
        display: "flex",
        flexDirection: "column-reverse",
        gap: "6px",
        pointerEvents: "none",
        maxWidth: "clamp(170px, calc(50vw - 255px), 270px)",
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className="hud-glass"
          style={{
            background: item.bg,
            border: `1px solid ${item.border}`,
            color: item.color,
            padding: "5px 11px",
            borderRadius: "8px",
            fontSize: "11.5px",
            fontWeight: 700,
            boxShadow: "0 6px 18px rgba(0, 0, 0, 0.45)",
          }}
        >
          {item.text}
        </div>
      ))}
    </div>
  );
};
```

### File: `hud\src\features\overlays\ControlsHelp.tsx` | Size: 3096 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:23:13
```tsx
import React from "react";
import { useGameStore } from "../../store/useGameStore";
export const ControlsHelp: React.FC = () => {
  const showHelp = useGameStore((s) => s.showHelp);
  const toggleHelp = useGameStore((s) => s.toggleHelp);
  if (!showHelp) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: "60px",
        left: "16px",
        pointerEvents: "auto",
      }}
    >
      <div
        style={{
          background: "var(--bg-panel-solid)",
          border: "1px solid rgba(56, 189, 248, 0.35)",
          borderRadius: "12px",
          padding: "12px 16px",
          fontSize: "11.5px",
          color: "#cbd5e1",
          display: "flex",
          flexDirection: "column",
          gap: "5px",
          width: "355px",
          boxShadow: "var(--shadow-panel)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontWeight: 700,
            color: "#38bdf8",
            marginBottom: "2px",
          }}
        >
          <span>🎮 PHÍM ĐIỀU KHIỂN (THE ISLE NATIVE)</span>
          <span
            onClick={toggleHelp}
            style={{ cursor: "pointer", color: "#94a3b8" }}
          >
            ✕
          </span>
        </div>
        <div>
          • <b>W / A / S / D (↑ ← ↓ →):</b> Di chuyển &amp; Rẽ
        </div>
        <div>
          • <b>Giữ Shift / Phím C:</b> Chạy nhanh / Rón rén ẩn nấp
        </div>
        <div>
          • <b>Chuột Phải + Kéo / Lăn:</b> Xoay 360° ngắm trời &amp; Zoom
        </div>
        <div>
          • <b>Chuột Trái / Space / F / E:</b> Cắn / Quất đuôi (E)
        </div>
        <div>
          • <b>Phím V:</b> Kỹ năng đặc trưng loài (Nghiền xương / Húc văng /
          Quất gai / Vồ mồi)
        </div>
        <div>
          • <b>Phím 1 / 2 / 3 / 4 / R:</b> 4 kiểu gọi (Lãnh thổ / Thân thiện /
          Đe dọa / Kêu cứu)
        </div>
        <div>
          • <b>Phím G:</b> Uống nước tại hồ / Ăn thịt &amp; quả (+Lớn)
        </div>
        <div>
          • <b>Phím H / Nút HUD:</b> Nghỉ ngơi (+20 HP/s, khóa hành động, mở sau
          3s)
        </div>
        <div>
          • <b>Phím M / Bấm Radar:</b> Mở Bản đồ toàn đảo &amp; ghim dẫn đường
          📍
        </div>
        <div>
          • <b>Phím N / Q:</b> Tầm nhìn đêm / Đánh hơi thức ăn &amp; vệt máu
        </div>
        <div>
          • <b>Phím Tab / Nút 🏆:</b> Bảng sinh tồn &amp; Mời vào Bầy đàn
        </div>
        <div>
          • <b>Phím F3 (trên cửa sổ Bevy):</b> Ẩn / Hiện HUD thông số gốc
        </div>
        <div>
          • <b>Ngoài giao chiến 30s:</b> Tự động hồi +5 HP/giây
        </div>
      </div>
    </div>
  );
};
```

### File: `hud\src\features\overlays\DamageOverlay.tsx` | Size: 805 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:23:55
```tsx
import React, { useEffect, useState } from "react";
import { useGameStore } from "../../store/useGameStore";
export const DamageOverlay: React.FC = () => {
  const lastDamagedAt = useGameStore((s) => s.lastDamagedAt);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!lastDamagedAt) return;
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 380);
    return () => window.clearTimeout(timer);
  }, [lastDamagedAt]);
  if (!visible) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        boxShadow: "inset 0 0 95px 35px rgba(220, 38, 38, 0.55)",
        transition: "opacity 0.25s ease-out",
        zIndex: 60,
      }}
    />
  );
};
```

### File: `hud\src\features\overlays\DeathOverlay.tsx` | Size: 2461 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:24:05
```tsx
import React, { useEffect } from "react";
import { useGameStore } from "../../store/useGameStore";
export const DeathOverlay: React.FC = () => {
  const deathInfo = useGameStore((s) => s.deathInfo);
  const dismissDeathOverlay = useGameStore((s) => s.dismissDeathOverlay);
  useEffect(() => {
    if (!deathInfo) return;
    const timer = window.setTimeout(() => dismissDeathOverlay(), 5500);
    return () => window.clearTimeout(timer);
  }, [deathInfo, dismissDeathOverlay]);
  if (!deathInfo) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background:
          "radial-gradient(circle, rgba(127,29,29,0.45) 0%, rgba(2,6,23,0.82) 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        zIndex: 850,
      }}
    >
      <div
        style={{
          background: "var(--bg-panel-solid)",
          border: "1px solid rgba(239, 68, 68, 0.55)",
          borderRadius: "16px",
          padding: "28px 36px",
          textAlign: "center",
          maxWidth: "400px",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        <div style={{ fontSize: "42px", marginBottom: "8px" }}>💀</div>
        <h2
          style={{
            margin: "0 0 8px 0",
            color: "#f87171",
            fontSize: "22px",
            fontWeight: 900,
            letterSpacing: "1.5px",
          }}
        >
          BẠN ĐÃ BỊ HẠ GỤC!
        </h2>
        <p
          style={{ margin: "0 0 6px 0", color: "#e2e8f0", fontSize: "13.5px" }}
        >
          Nguyên nhân: <b style={{ color: "#fde047" }}>{deathInfo.killedBy}</b>
        </p>
        <p style={{ margin: "0 0 18px 0", color: "#94a3b8", fontSize: "12px" }}>
          Bạn đã được hồi sinh ở vị trí mới dưới dạng con non (45% trưởng
          thành).
        </p>
        <button
          onClick={dismissDeathOverlay}
          style={{
            padding: "10px 24px",
            borderRadius: "8px",
            border: "none",
            background: "linear-gradient(135deg, #16a34a, #15803d)",
            color: "#fff",
            fontWeight: 800,
            fontSize: "13px",
            cursor: "pointer",
          }}
        >
          Tiếp tục sinh tồn
        </button>
      </div>
    </div>
  );
};
```

### File: `hud\src\features\overlays\NightVisionOverlay.tsx` | Size: 2044 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:26:57
```tsx
import React, { useEffect, useState } from "react";
import { getDinoSpec } from "../../config/species";
import { worldTimeMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
export const NightVisionOverlay: React.FC = () => {
  const nightVision = useGameStore((s) => s.nightVision);
  const selectedModel = useGameStore((s) => s.selectedModel);
  const [isDaytime, setIsDaytime] = useState(false);
  useEffect(() => {
    if (!nightVision) return;
    const check = () => {
      const sunAngle = (worldTimeMutable.value - 0.25) * Math.PI * 2;
      setIsDaytime(Math.sin(sunAngle) > 0.15);
    };
    check();
    const timer = window.setInterval(check, 500);
    return () => window.clearInterval(timer);
  }, [nightVision]);
  if (!nightVision) return null;
  const dino = getDinoSpec(selectedModel);
  const nvRadius = dino.diet === "carnivore" ? 55 : 42;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        background: isDaytime
          ? "radial-gradient(circle, transparent 58%, rgba(6, 78, 59, 0.22) 100%)"
          : "radial-gradient(circle, rgba(16, 185, 129, 0.03) 36%, rgba(2, 18, 14, 0.52) 82%, rgba(0, 6, 5, 0.80) 100%)",
        boxShadow: "inset 0 0 90px rgba(6, 78, 59, 0.35)",
        zIndex: 45,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "64px",
          left: "50%",
          transform: "translateX(-50%)",
          background: "rgba(4, 38, 29, 0.86)",
          border: "1px solid #34d399",
          color: "#6ee7b7",
          padding: "5px 14px",
          borderRadius: "999px",
          fontSize: "11px",
          fontWeight: 800,
          letterSpacing: "0.8px",
          whiteSpace: "nowrap",
        }}
      >
        👁️ TẦM NHÌN BAN ĐÊM • RÕ TRONG BÁN KÍNH {nvRadius}m [N]
        {isDaytime ? " • (Đang ban ngày)" : ""}
      </div>
    </div>
  );
};
```

### File: `hud\src\features\radar\RadarMinimap.tsx` | Size: 7066 bytes | Ext: `.tsx` | Mod: 2026-11-27 22:20:06
```tsx
import React, { useEffect, useRef } from "react";
import { WORLD_CONFIG } from "../../config/world";
import {
  foodsMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
const RADAR_WORLD_RANGE = 240;
const RADAR_MAX_DIST_SQ = (RADAR_WORLD_RANGE + 18) * (RADAR_WORLD_RANGE + 18);
export const RadarMinimap: React.FC = () => {
  const setMapOpen = useGameStore((s) => s.setMapOpen);
  const mapWaypoint = useGameStore((s) => s.mapWaypoint);
  const radarCanvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = radarCanvasRef.current;
    const ctx = canvas?.getContext("2d") ?? null;
    if (!canvas || !ctx) return;
    let animId = 0;
    let lastDraw = 0;
    const renderRadar = (now: number) => {
      if (now - lastDraw >= 50) {
        lastDraw = now;
        const w = canvas.width;
        const h = canvas.height;
        const cx = w * 0.5;
        const cy = h * 0.5;
        const radarRadius = w * 0.48;
        const mapScale = radarRadius / RADAR_WORLD_RANGE;
        const meX = localTransformMutable.x;
        const meZ = localTransformMutable.z;
        const st = useGameStore.getState();
        const myId = st.myId;
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radarRadius, 0, Math.PI * 2);
        ctx.clip();
        ctx.strokeStyle = "rgba(52, 211, 153, 0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, w * 0.24, 0, Math.PI * 2);
        ctx.stroke();
        const drawLake = (lx: number, lz: number, r: number) => {
          const sx = cx + (lx - meX) * mapScale;
          const sz = cy + (lz - meZ) * mapScale;
          ctx.fillStyle = "rgba(14, 165, 233, 0.55)";
          ctx.beginPath();
          ctx.arc(sx, sz, Math.max(4, r * mapScale), 0, Math.PI * 2);
          ctx.fill();
        };
        drawLake(
          WORLD_CONFIG.oasisX,
          WORLD_CONFIG.oasisZ,
          WORLD_CONFIG.oasisRadius,
        );
        drawLake(
          WORLD_CONFIG.highlandLakeX,
          WORLD_CONFIG.highlandLakeZ,
          WORLD_CONFIG.highlandLakeRadius,
        );
        for (const id in foodsMutable) {
          const f = foodsMutable[id];
          if (!f || f.amount <= 0) continue;
          const dx = f.x - meX;
          const dz = f.z - meZ;
          if (dx * dx + dz * dz > RADAR_MAX_DIST_SQ) continue;
          ctx.fillStyle = f.type === "meat" ? "#f43f5e" : "#86efac";
          ctx.fillRect(cx + dx * mapScale - 2, cy + dz * mapScale - 2, 4, 4);
        }
        for (const id in playersMutable) {
          if (id === myId) continue;
          const p = playersMutable[id];
          if (!p) continue;
          const dx = p.x - meX;
          const dz = p.z - meZ;
          if (dx * dx + dz * dz > RADAR_MAX_DIST_SQ) continue;
          const px = cx + dx * mapScale;
          const pz = cy + dz * mapScale;
          const isPackmate = Boolean(
            !p.isAi && st.packId && p.packId === st.packId,
          );
          const isHunting = p.aiState === "CHASE" || p.aiState === "ATTACK";
          ctx.fillStyle = isPackmate
            ? "#38bdf8"
            : isHunting
              ? "#f97316"
              : p.diet === "herbivore"
                ? "#34d399"
                : p.isAi
                  ? "#818cf8"
                  : "#ef4444";
          const dotSize = isPackmate
            ? 4.6
            : p.growth && p.growth > 1.1
              ? 4.8
              : p.growth && p.growth < 0.55
                ? 2.6
                : 3.6;
          ctx.beginPath();
          ctx.arc(px, pz, dotSize, 0, Math.PI * 2);
          ctx.fill();
          if (isPackmate) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
        const wp = st.mapWaypoint;
        if (wp) {
          let dx = (wp.x - meX) * mapScale;
          let dz = (wp.z - meZ) * mapScale;
          const d = Math.hypot(dx, dz);
          if (d > radarRadius - 6) {
            dx = (dx / d) * (radarRadius - 6);
            dz = (dz / d) * (radarRadius - 6);
          }
          const wx = cx + dx;
          const wz = cy + dz;
          ctx.fillStyle = "#facc15";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(wx, wz - 5);
          ctx.lineTo(wx + 5, wz);
          ctx.lineTo(wx, wz + 5);
          ctx.lineTo(wx - 5, wz);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(
          cx + Math.sin(localTransformMutable.rot) * 12,
          cy + Math.cos(localTransformMutable.rot) * 12,
        );
        ctx.stroke();
        ctx.font = "bold 9px Inter, system-ui, sans-serif";
        ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
        ctx.textAlign = "center";
        ctx.fillText("N", cx, 11);
        ctx.restore();
      }
      animId = requestAnimationFrame(renderRadar);
    };
    animId = requestAnimationFrame(renderRadar);
    return () => cancelAnimationFrame(animId);
  }, []);
  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        setMapOpen(true);
      }}
      title="Bấm để mở Bản Đồ Toàn Đảo (Phím M)"
      style={{
        position: "absolute",
        bottom: "22px",
        right: "20px",
        background: "var(--bg-panel)",
        border: mapWaypoint
          ? "1px solid rgba(250, 204, 21, 0.55)"
          : "1px solid rgba(52, 211, 153, 0.35)",
        borderRadius: "12px",
        padding: "10px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "4px",
        pointerEvents: "auto",
        cursor: "pointer",
        boxShadow: "var(--shadow-panel)",
      }}
    >
      <div
        style={{
          fontSize: "10px",
          fontWeight: 800,
          color: "#34d399",
          letterSpacing: "0.8px",
        }}
      >
        🗺️ BẤM MỞ BẢN ĐỒ [M]
      </div>
      <div style={{ width: "136px", height: "136px", flexShrink: 0 }}>
        <canvas
          ref={radarCanvasRef}
          width={136}
          height={136}
          style={{
            width: "136px",
            height: "136px",
            borderRadius: "50%",
            background: "#090d16",
          }}
        />
      </div>
      <div
        style={{ fontSize: "9px", color: mapWaypoint ? "#fde047" : "#94a3b8" }}
      >
        {mapWaypoint
          ? `📍 Đang ghim (${Math.round(mapWaypoint.x)}, ${Math.round(mapWaypoint.z)})`
          : "🟡 Bạn • 🩵 Bầy • 🟢 Cỏ • 🟣 Thịt"}
      </div>
    </div>
  );
};
```

### File: `hud\src\features\settings\SettingsModal.tsx` | Size: 8503 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:20:26
```tsx
import React from "react";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
import type { GraphicsQuality } from "../../types";
const QUALITIES: Array<{ id: GraphicsQuality; label: string }> = [
  { id: "low", label: "Thấp (Max FPS)" },
  { id: "medium", label: "Trung bình" },
  { id: "high", label: "Cao" },
];
export const SettingsModal: React.FC = () => {
  const isSettingsOpen = useGameStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const brightness = useGameStore((s) => s.brightness);
  const setBrightness = useGameStore((s) => s.setBrightness);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const setSoundEnabled = useGameStore((s) => s.setSoundEnabled);
  const dinoScaleMultiplier = useGameStore((s) => s.dinoScaleMultiplier);
  const setDinoScaleMultiplier = useGameStore((s) => s.setDinoScaleMultiplier);
  const rotateModel90 = useGameStore((s) => s.rotateModel90);
  const setJoined = useGameStore((s) => s.setJoined);
  if (!isSettingsOpen) return null;
  const handleLeave = () => {
    setSettingsOpen(false);
    ipcSocket.leave();
    setJoined(false);
  };
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2, 6, 23, 0.58)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        zIndex: 800,
      }}
      onClick={() => setSettingsOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "385px",
          background: "var(--bg-panel-solid)",
          border: "1px solid var(--border-emerald)",
          borderRadius: "14px",
          padding: "20px 22px",
          boxShadow: "var(--shadow-modal)",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: "16px", fontWeight: 800, color: "#4ade80" }}>
            ⚙️ CÀI ĐẶT GAME (NATIVE)
          </span>
          <button
            onClick={() => setSettingsOpen(false)}
            style={{
              background: "transparent",
              border: "none",
              color: "#94a3b8",
              fontSize: "18px",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
              marginBottom: "6px",
            }}
          >
            <span style={{ color: "#cbd5e1", fontWeight: 600 }}>
              ☀️ Độ sáng màn hình
            </span>
            <span style={{ color: "#fde047", fontWeight: 700 }}>
              {Math.round(brightness * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.8}
            max={2.1}
            step={0.05}
            value={brightness}
            onChange={(e) => setBrightness(parseFloat(e.target.value))}
            style={{ width: "100%", accentColor: "#10b981", cursor: "pointer" }}
          />
        </div>
        <div>
          <div
            style={{
              fontSize: "12px",
              color: "#cbd5e1",
              fontWeight: 600,
              marginBottom: "6px",
            }}
          >
            🖥️ Chất lượng Đồ họa Bevy (Tối ưu FPS)
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "6px",
            }}
          >
            {QUALITIES.map((q) => {
              const active = graphicsQuality === q.id;
              return (
                <button
                  key={q.id}
                  onClick={() => setGraphicsQuality(q.id)}
                  style={{
                    padding: "7px 6px",
                    borderRadius: "7px",
                    fontSize: "11px",
                    fontWeight: 700,
                    cursor: "pointer",
                    border: active
                      ? "1px solid #10b981"
                      : "1px solid rgba(255,255,255,0.12)",
                    background: active ? "rgba(16, 185, 129, 0.25)" : "#1e293b",
                    color: active ? "#4ade80" : "#cbd5e1",
                  }}
                >
                  {q.label}
                </button>
              );
            })}
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "8px",
          }}
        >
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            style={{
              padding: "9px 10px",
              borderRadius: "8px",
              border: "1px solid rgba(255,255,255,0.14)",
              background: soundEnabled ? "rgba(16, 185, 129, 0.2)" : "#1e293b",
              color: soundEnabled ? "#4ade80" : "#94a3b8",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {soundEnabled ? "🔊 Âm thanh: BẬT" : "🔇 Âm thanh: TẮT"}
          </button>
          <button
            onClick={rotateModel90}
            style={{
              padding: "9px 10px",
              borderRadius: "8px",
              border: "1px solid #38bdf8",
              background: "rgba(56, 189, 248, 0.14)",
              color: "#38bdf8",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ↻ Xoay đầu 90° (T)
          </button>
        </div>
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "12px",
              marginBottom: "6px",
            }}
          >
            <span style={{ color: "#cbd5e1", fontWeight: 600 }}>
              📏 Hệ số Kích thước Thú ([ / ])
            </span>
            <span style={{ color: "#34d399", fontWeight: 700 }}>
              {dinoScaleMultiplier.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min={0.4}
            max={2.2}
            step={0.1}
            value={dinoScaleMultiplier}
            onChange={(e) => setDinoScaleMultiplier(parseFloat(e.target.value))}
            style={{ width: "100%", accentColor: "#10b981", cursor: "pointer" }}
          />
        </div>
        <hr
          style={{
            border: "none",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            margin: "2px 0",
          }}
        />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "8px",
          }}
        >
          <button
            onClick={() => setSettingsOpen(false)}
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "none",
              background: "#16a34a",
              color: "#fff",
              fontWeight: 700,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            Tiếp tục chơi
          </button>
          <button
            onClick={handleLeave}
            style={{
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid rgba(239, 68, 68, 0.5)",
              background: "rgba(239, 68, 68, 0.2)",
              color: "#fca5a5",
              fontWeight: 700,
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            🚪 Đổi Loài / Rời
          </button>
        </div>
      </div>
    </div>
  );
};
```

### File: `hud\src\features\topbar\TopStatusBar.tsx` | Size: 7871 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:26:57
```tsx
import React, { useEffect, useState } from "react";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { worldTimeMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { WeatherType } from "../../types";
const WEATHER_BADGE: Record<WeatherType, { label: string; color: string }> = {
  clear: { label: "🌤️ Quang", color: "#fde68a" },
  fog: { label: "🌫️ Sương mù", color: "#cbd5e1" },
  rain: { label: "🌧️ Mưa rào", color: "#7dd3fc" },
  storm: { label: "⛈️ Bão giông", color: "#c084fc" },
};
export const TopStatusBar: React.FC = () => {
  const selectedModel = useGameStore((s) => s.selectedModel);
  const playerCount = useGameStore((s) => s.playerIds.length);
  const kills = useGameStore((s) => s.kills);
  const weather = useGameStore((s) => s.weather);
  const fps = useGameStore((s) => s.fps);
  const ipcConnected = useGameStore((s) => s.ipcConnected);
  const serverConnected = useGameStore((s) => s.serverConnected);
  const isSettingsOpen = useGameStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const isChatVisible = useGameStore((s) => s.isChatVisible);
  const toggleChatVisible = useGameStore((s) => s.toggleChatVisible);
  const showHelp = useGameStore((s) => s.showHelp);
  const toggleHelp = useGameStore((s) => s.toggleHelp);
  const rotateModel90 = useGameStore((s) => s.rotateModel90);
  const nightVision = useGameStore((s) => s.nightVision);
  const toggleNightVision = useGameStore((s) => s.toggleNightVision);
  const scentRemaining = useGameStore((s) => s.scentRemaining);
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const toggleMapOpen = useGameStore((s) => s.toggleMapOpen);
  const showLeaderboard = useGameStore((s) => s.showLeaderboard);
  const setShowLeaderboard = useGameStore((s) => s.setShowLeaderboard);
  const [clockLabel, setClockLabel] = useState("☀️ 08:30");
  useEffect(() => {
    const syncClock = () => {
      const totalMins = Math.floor(worldTimeMutable.value * 24 * 60);
      const hh = Math.floor(totalMins / 60) % 24;
      const mm = totalMins % 60;
      const icon = hh >= 6 && hh < 18 ? "☀️" : "🌙";
      setClockLabel(
        `${icon} ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
      );
    };
    syncClock();
    const timer = window.setInterval(syncClock, 500);
    return () => window.clearInterval(timer);
  }, []);
  const dino = getDinoSpec(selectedModel);
  const weatherMeta = WEATHER_BADGE[weather] || WEATHER_BADGE.clear;
  const fpsColor = fps >= 55 ? "#4ade80" : fps >= 30 ? "#facc15" : "#f87171";
  const online = ipcConnected && serverConnected;
  const iconBtnStyle = (active: boolean): React.CSSProperties => ({
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    border: active ? "1px solid #34d399" : "1px solid rgba(255,255,255,0.16)",
    background: active
      ? "rgba(16, 185, 129, 0.30)"
      : "rgba(11, 18, 32, 0.80)",
    color: "#f8fafc",
    fontSize: "17px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: active
      ? "0 4px 16px rgba(16, 185, 129, 0.35)"
      : "0 4px 12px rgba(0,0,0,0.4)",
  });
  const handleBtn =
    (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.currentTarget.blur();
      fn();
    };
  return (
    <div
      style={{
        position: "absolute",
        top: "14px",
        left: "16px",
        maxWidth: "calc(100vw - 32px)",
        display: "flex",
        alignItems: "center",
        flexWrap: "nowrap",
        overflowX: "auto",
        gap: "8px",
        pointerEvents: "auto",
      }}
    >
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(() => setSettingsOpen(!isSettingsOpen))}
        title="Cài đặt & Đồ họa"
        style={iconBtnStyle(isSettingsOpen)}
      >
        ⚙️
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(toggleChatVisible)}
        title="Ẩn / Hiện khung Chat"
        style={iconBtnStyle(isChatVisible)}
      >
        💬
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(toggleHelp)}
        title="Bảng phím điều khiển"
        style={iconBtnStyle(showHelp)}
      >
        🎮
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(rotateModel90)}
        title="Xoay hướng đầu thú 90° (Phím T)"
        style={iconBtnStyle(false)}
      >
        ↻
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(toggleNightVision)}
        title="Tầm nhìn Ban Đêm (Phím N)"
        style={iconBtnStyle(nightVision)}
      >
        👁️
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(() => ipcSocket.triggerScent())}
        title="Đánh hơi thức ăn, nước & vệt máu (Phím Q)"
        style={iconBtnStyle(scentRemaining > 0)}
      >
        👃
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(toggleMapOpen)}
        title="Mở Bản Đồ Toàn Đảo (Phím M)"
        style={iconBtnStyle(isMapOpen)}
      >
        🗺️
      </button>
      <button
        className="hud-icon-btn hud-glass"
        onClick={handleBtn(() => setShowLeaderboard(!showLeaderboard))}
        title="Bảng Sinh Tồn & Bầy Đàn (Tab)"
        style={iconBtnStyle(showLeaderboard)}
      >
        🏆
      </button>
      <div
        className="hud-glass"
        style={{
          height: "38px",
          background: "rgba(11, 18, 32, 0.88)",
          border: "1px solid var(--border-subtle)",
          borderRadius: "10px",
          padding: "0 14px",
          display: "flex",
          alignItems: "center",
          gap: "11px",
          fontSize: "12px",
          fontWeight: 700,
          whiteSpace: "nowrap",
          flexShrink: 0,
          boxShadow: "0 6px 16px rgba(0,0,0,0.4)",
        }}
      >
        <span style={{ color: "#4ade80" }}>
          {dino.icon} {dino.species}
        </span>
        <span style={{ color: "#475569" }}>|</span>
        <span style={{ color: "#fde047" }}>{clockLabel}</span>
        <span style={{ color: weatherMeta.color }}>{weatherMeta.label}</span>
        {scentRemaining > 0 && (
          <span style={{ color: "#38bdf8" }}>
            👃 {scentRemaining.toFixed(1)}s
          </span>
        )}
        <span style={{ color: "#f87171" }}>💀 {kills}</span>
        <span
          style={{
            color: "#38bdf8",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          <span
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              background: online ? "#22c55e" : "#ef4444",
            }}
          />
          {playerCount}
        </span>
        <span
          style={{
            color: fpsColor,
            display: "inline-block",
            minWidth: "64px",
            textAlign: "right",
            fontFamily:
              'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {fps} FPS
        </span>
      </div>
    </div>
  );
};
```

### File: `hud\src\features\vitals\ActionBar.tsx` | Size: 5619 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:05:14
```tsx
import React from "react";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { soundEngine } from "../../services/soundEngine";
import { useGameStore } from "../../store/useGameStore";
export const ActionBar: React.FC = () => {
  const selectedModel = useGameStore((s) => s.selectedModel);
  const specialCd = useGameStore((s) => s.specialCd);
  const isResting = useGameStore((s) => s.isResting);
  const restUnlockLeft = useGameStore((s) => s.restUnlockLeft);
  const combatTimerLeft = useGameStore((s) => s.combatTimerLeft);
  const regenRate = useGameStore((s) => s.regenRate);
  const dino = getDinoSpec(selectedModel);
  const canExitRest = isResting && restUnlockLeft <= 0;
  const canUseSpecial = !isResting && specialCd <= 0;
  const maxCd = Math.max(1, dino.special.cooldown);
  const cdProgressPct =
    specialCd > 0 ? Math.min(100, (specialCd / maxCd) * 100) : 0;
  const handleRestClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    if (!isResting) {
      ipcSocket.sendToggleRest();
      soundEngine.playRest(true);
    } else if (canExitRest) {
      ipcSocket.sendToggleRest();
      soundEngine.playRest(false);
    }
  };
  const handleSpecialClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    if (!canUseSpecial) return;
    ipcSocket.markLocalSpecialAudio();
    ipcSocket.sendSpecial();
    soundEngine.playSpecial();
  };
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "8px",
        pointerEvents: "auto",
      }}
    >
      <button
        onClick={handleSpecialClick}
        disabled={!canUseSpecial}
        title={dino.special.desc}
        className="hud-icon-btn"
        style={{
          position: "relative",
          overflow: "hidden",
          background: canUseSpecial
            ? "linear-gradient(135deg, #d97706, #b45309)"
            : "rgba(15, 23, 42, 0.88)",
          border: canUseSpecial
            ? "1px solid #fbbf24"
            : "1px solid rgba(148, 163, 184, 0.3)",
          color: canUseSpecial ? "#fffbeb" : "#cbd5e1",
          padding: "6px 14px",
          borderRadius: "999px",
          fontSize: "12px",
          fontWeight: 800,
          cursor: canUseSpecial ? "pointer" : "not-allowed",
          boxShadow: canUseSpecial
            ? "0 4px 16px rgba(245, 158, 11, 0.45)"
            : "none",
        }}
      >
        {cdProgressPct > 0 && (
          <span
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: `${100 - cdProgressPct}%`,
              background: "rgba(245, 158, 11, 0.25)",
              transition: "width 0.15s linear",
            }}
          />
        )}
        <span style={{ position: "relative" }}>
          {specialCd > 0
            ? `⏳ ${dino.special.name} (${specialCd.toFixed(1)}s)`
            : `⚡ ${dino.special.name} [V]`}
        </span>
      </button>
      {!isResting ? (
        <button
          onClick={handleRestClick}
          className="hud-icon-btn"
          style={{
            background: "rgba(15, 23, 42, 0.88)",
            border: "1px solid #38bdf8",
            color: "#7dd3fc",
            padding: "6px 14px",
            borderRadius: "999px",
            fontSize: "12px",
            fontWeight: 800,
            cursor: "pointer",
            boxShadow: "0 4px 14px rgba(0,0,0,0.45)",
          }}
        >
          💤 Nghỉ ngơi (+20 HP/s) [H]
        </button>
      ) : (
        <button
          onClick={handleRestClick}
          disabled={!canExitRest}
          className="hud-icon-btn"
          style={{
            background: canExitRest
              ? "linear-gradient(135deg, #0284c7, #0369a1)"
              : "rgba(30, 41, 59, 0.92)",
            border: canExitRest
              ? "1px solid #38bdf8"
              : "1px solid rgba(148, 163, 184, 0.35)",
            color: canExitRest ? "#ffffff" : "#94a3b8",
            padding: "7px 18px",
            borderRadius: "999px",
            fontSize: "12.5px",
            fontWeight: 800,
            cursor: canExitRest ? "pointer" : "not-allowed",
            boxShadow: canExitRest
              ? "0 0 18px rgba(56, 189, 248, 0.55)"
              : "none",
          }}
        >
          {canExitRest
            ? "✅ HẾT NGHỈ NGƠI [H]"
            : `🔒 Hết nghỉ ngơi (mở sau ${restUnlockLeft.toFixed(1)}s)`}
        </button>
      )}
      {combatTimerLeft > 0 && !isResting && (
        <div
          style={{
            background: "rgba(127, 29, 29, 0.9)",
            border: "1px solid #f87171",
            color: "#fecaca",
            padding: "6px 12px",
            borderRadius: "999px",
            fontSize: "11.5px",
            fontWeight: 800,
          }}
        >
          ⚔️ Giao chiến ({combatTimerLeft}s nữa hồi +5 HP/s)
        </div>
      )}
      {regenRate > 0 && (
        <div
          style={{
            background:
              regenRate >= 20
                ? "rgba(2, 132, 199, 0.92)"
                : "rgba(22, 163, 74, 0.92)",
            color: "#ffffff",
            padding: "6px 12px",
            borderRadius: "999px",
            fontSize: "11.5px",
            fontWeight: 800,
            boxShadow: "0 4px 14px rgba(16, 185, 129, 0.35)",
          }}
        >
          💚 Hồi +{regenRate} HP/s
        </div>
      )}
    </div>
  );
};
```

### File: `hud\src\features\vitals\PackInviteToast.tsx` | Size: 1835 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:19:15
```tsx
import React from "react";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
export const PackInviteToast: React.FC = () => {
  const packInviteFrom = useGameStore((s) => s.packInviteFrom);
  const packInviteName = useGameStore((s) => s.packInviteName);
  if (!packInviteFrom) return null;
  return (
    <div
      style={{
        pointerEvents: "auto",
        background: "var(--bg-panel-solid)",
        border: "1px solid var(--accent-sky)",
        borderRadius: "10px",
        padding: "8px 14px",
        display: "flex",
        alignItems: "center",
        gap: "10px",
        fontSize: "12px",
        boxShadow: "0 8px 24px rgba(56, 189, 248, 0.35)",
      }}
    >
      <span>
        🐾 <b style={{ color: "#7dd3fc" }}>{packInviteName || "Người chơi"}</b>{" "}
        mời bạn vào Bầy Đàn!
      </span>
      <button
        onClick={(e) => {
          e.currentTarget.blur();
          ipcSocket.sendPackAccept();
        }}
        style={{
          background: "#16a34a",
          border: "none",
          color: "#fff",
          padding: "4px 10px",
          borderRadius: "6px",
          fontSize: "11px",
          fontWeight: 800,
          cursor: "pointer",
        }}
      >
        ✅ Đồng ý
      </button>
      <button
        onClick={(e) => {
          e.currentTarget.blur();
          ipcSocket.sendPackLeave();
        }}
        style={{
          background: "#334155",
          border: "none",
          color: "#cbd5e1",
          padding: "4px 9px",
          borderRadius: "6px",
          fontSize: "11px",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        ✕
      </button>
    </div>
  );
};
```

### File: `hud\src\features\vitals\VitalsPanel.tsx` | Size: 7528 bytes | Ext: `.tsx` | Mod: 2026-11-27 23:05:14
```tsx
import React from "react";
import { useGameStore } from "../../store/useGameStore";
import { ActionBar } from "./ActionBar";
import { PackInviteToast } from "./PackInviteToast";
export const VitalsPanel: React.FC = () => {
  const myName = useGameStore((s) => s.myName);
  const stamina = useGameStore((s) => s.stamina);
  const health = useGameStore((s) => s.health);
  const maxHealth = useGameStore((s) => s.maxHealth);
  const hunger = useGameStore((s) => s.hunger);
  const thirst = useGameStore((s) => s.thirst);
  const growth = useGameStore((s) => s.growth);
  const bleed = useGameStore((s) => s.bleed);
  const boneBreak = useGameStore((s) => s.boneBreak);
  const isResting = useGameStore((s) => s.isResting);
  const regenRate = useGameStore((s) => s.regenRate);
  const isCrouching = useGameStore((s) => s.isCrouching);
  const packId = useGameStore((s) => s.packId);
  const actionHint = useGameStore((s) => s.actionHint);
  const hpPercent = Math.max(
    0,
    Math.min(100, (health / Math.max(1, maxHealth)) * 100),
  );
  const isCritical = hpPercent < 25 || bleed > 0 || hunger < 18 || thirst < 18;
  const growthPct = Math.round(growth * 100);
  const stageLabel =
    growthPct >= 115
      ? "APEX TITAN"
      : growthPct >= 95
        ? "ADULT"
        : growthPct >= 65
          ? "SUB-ADULT"
          : "JUVENILE";
  return (
    <div
      style={{
        position: "absolute",
        bottom: "22px",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
        pointerEvents: "none",
      }}
    >
      <PackInviteToast />
      <ActionBar />
      {actionHint && (
        <div
          style={{
            background: isResting
              ? "rgba(2, 132, 199, 0.92)"
              : "rgba(16, 185, 129, 0.92)",
            color: isResting ? "#f8fafc" : "#030712",
            padding: "5px 14px",
            borderRadius: "999px",
            fontSize: "11.5px",
            fontWeight: 800,
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.45)",
          }}
        >
          {actionHint}
        </div>
      )}
      <div
        className={`hud-glass${isCritical ? " hud-critical-pulse" : ""}`}
        style={{
          width: "min(460px, 92vw)",
          background: "var(--bg-panel)",
          border:
            bleed > 0
              ? "1px solid #ef4444"
              : boneBreak > 0
                ? "1px solid #fb923c"
                : isResting
                  ? "1px solid #38bdf8"
                  : isCrouching
                    ? "1px solid #facc15"
                    : "1px solid rgba(255, 255, 255, 0.14)",
          borderRadius: "14px",
          padding: "13px 18px",
          boxShadow: "var(--shadow-panel)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px",
            gap: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{ fontWeight: 700, fontSize: "14px", color: "#f8fafc" }}
            >
              {myName}
            </span>
            {packId && (
              <StatusTag bg="#0369a1" color="#e0f2fe" text="🐾 BẦY ĐÀN" />
            )}
            {isResting && (
              <StatusTag bg="#0284c7" color="#fff" text="💤 KHÓA HÀNH ĐỘNG" />
            )}
            {isCrouching && !isResting && (
              <StatusTag bg="#ca8a04" color="#fff" text="🐾 ẨN NẤP [C]" />
            )}
            {boneBreak > 0 && (
              <StatusTag
                bg="#ea580c"
                color="#fff"
                text={`🦴 GÃY XƯƠNG ${boneBreak}s`}
              />
            )}
            {bleed > 0 && (
              <StatusTag
                bg="#dc2626"
                color="#fff"
                text={`🩸 CHẢY MÁU ${bleed}s`}
              />
            )}
          </div>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              color: "#fde047",
              whiteSpace: "nowrap",
            }}
          >
            🧬 {stageLabel} ({growthPct}%)
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
            marginBottom: "8px",
          }}
        >
          <VitalBar
            label={`❤️ MÁU${regenRate > 0 ? ` (+${regenRate}/s)` : ""}`}
            valueText={`${Math.round(health)}/${maxHealth}`}
            percent={hpPercent}
            color="#f87171"
            gradient={
              regenRate > 0
                ? "linear-gradient(90deg, #ef4444, #22c55e)"
                : "linear-gradient(90deg, #ef4444, #dc2626)"
            }
            height={7}
          />
          <VitalBar
            label="⚡ THỂ LỰC"
            valueText={`${Math.round(stamina)}%`}
            percent={stamina}
            color="#34d399"
            gradient="linear-gradient(90deg, #10b981, #059669)"
            height={7}
          />
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
          }}
        >
          <VitalBar
            label="🍖 ĐÓI"
            valueText={`${hunger}%`}
            percent={hunger}
            color="#fb923c"
            gradient="linear-gradient(90deg, #f97316, #ea580c)"
            height={6}
          />
          <VitalBar
            label="💧 KHÁT"
            valueText={`${thirst}%`}
            percent={thirst}
            color="#38bdf8"
            gradient="linear-gradient(90deg, #0ea5e9, #0284c7)"
            height={6}
          />
        </div>
      </div>
    </div>
  );
};
const StatusTag: React.FC<{ bg: string; color: string; text: string }> = ({
  bg,
  color,
  text,
}) => (
  <span
    style={{
      background: bg,
      color,
      fontSize: "10px",
      fontWeight: 800,
      padding: "2px 6px",
      borderRadius: "4px",
    }}
  >
    {text}
  </span>
);
const VitalBar: React.FC<{
  label: string;
  valueText: string;
  percent: number;
  color: string;
  gradient: string;
  height: number;
}> = ({ label, valueText, percent, color, gradient, height }) => (
  <div>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        fontSize: "10px",
        fontWeight: 700,
        color,
        marginBottom: "3px",
      }}
    >
      <span>{label}</span>
      <span>{valueText}</span>
    </div>
    <div
      style={{
        height: `${height}px`,
        background: "rgba(0,0,0,0.5)",
        borderRadius: "4px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${Math.max(0, Math.min(100, percent))}%`,
          height: "100%",
          background: gradient,
          transition: "width 0.14s ease-out",
        }}
      />
    </div>
  </div>
);
```

### File: `hud\src\main.tsx` | Size: 249 bytes | Ext: `.tsx` | Mod: 2026-11-27 00:24:43
```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/global.css";
import App from "./App";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

### File: `hud\src\services\ipcSocket.ts` | Size: 8231 bytes | Ext: `.ts` | Mod: 2026-11-27 23:26:57
```typescript
import type { GraphicsQuality, IpcInboundMessage } from "../types";
import { localTransformMutable } from "../store/mutableCache";
import { useGameStore } from "../store/useGameStore";
import { soundEngine } from "./soundEngine";
let smoothedFps = 60;
let lastFpsCommitAt = 0;
class NativeIpcSocket {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectTimer: number | null = null;
  private reconnectAttempt = 0;
  private intentionalClose = false;
  private lastLocalSpecialAt = 0;
  constructor() {
    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    this.url = params?.get("ipc") || "ws://127.0.0.1:9001";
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
      console.error("[IPC] Cannot create WebSocket:", err);
      this.scheduleReconnect();
      return;
    }
    this.ws = ws;
    ws.onopen = () => {
      if (this.ws !== ws) return;
      this.reconnectAttempt = 0;
      lastFpsCommitAt = 0;
      console.log("[IPC] Connected to", this.url);
      useGameStore.getState().setIpcConnected(true);
      this.setUiFocus(false);
    };
    ws.onmessage = (event) => {
      if (this.ws !== ws) return;
      const raw = typeof event.data === "string" ? event.data : "";
      if (!raw) return;
      if (!raw.includes("\n")) {
        try {
          const msg = JSON.parse(raw) as IpcInboundMessage;
          this.handleMessage(msg);
        } catch {
          // Bỏ qua gói tin hỏng
        }
        return;
      }
      for (const line of raw.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const msg = JSON.parse(trimmed) as IpcInboundMessage;
          this.handleMessage(msg);
        } catch {
          // Bỏ qua gói tin hỏng
        }
      }
    };
    ws.onerror = (err) => {
      if (this.ws !== ws) return;
      console.warn("[IPC] WebSocket error:", err);
    };
    ws.onclose = (ev) => {
      if (this.ws !== ws) return;
      console.warn("[IPC] Disconnected:", ev.code, ev.reason);
      smoothedFps = 60;
      lastFpsCommitAt = 0;
      useGameStore.getState().setIpcConnected(false);
      this.ws = null;
      if (!this.intentionalClose) {
        this.scheduleReconnect();
      }
    };
  }
  private handleMessage(msg: IpcInboundMessage): void {
    const store = useGameStore.getState();
    if (msg.type === "LOCAL_TELEMETRY") {
      const rawFps = Number(msg.fps) || 0;
      let nextFps = store.fps;
      if (rawFps > 0) {
        if (lastFpsCommitAt === 0) {
          smoothedFps = rawFps;
        } else {
          smoothedFps = smoothedFps * 0.85 + rawFps * 0.15;
        }
        const now = performance.now();
        if (lastFpsCommitAt === 0 || now - lastFpsCommitAt >= 500) {
          lastFpsCommitAt = now;
          nextFps = Math.round(smoothedFps);
        }
      }
      store.applyLocalTelemetry({ ...msg, fps: nextFps });
      return;
    }
    if (msg.type === "INIT") {
      if (msg.id) {
        store.setMyId(msg.id);
      }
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
    const delays = [500, 1000, 1500];
    const delay = delays[Math.min(this.reconnectAttempt, delays.length - 1)];
    this.reconnectAttempt++;
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }
  private sendUnit(type: string): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type }));
    }
  }
  private sendWithPayload(
    type: string,
    payload: Record<string, unknown>,
  ): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    }
  }
  public join(name: string, model: string): void {
    this.sendWithPayload("JOIN", { name, model });
  }
  public leave(): void {
    this.sendUnit("LEAVE");
  }
  public sendChat(text: string): void {
    this.sendWithPayload("CHAT", { text });
  }
  public sendToggleRest(): void {
    this.sendUnit("REST");
  }
  public sendSpecial(): void {
    this.sendUnit("SPECIAL");
  }
  public sendPackInvite(targetId: string): void {
    this.sendWithPayload("PACK_INVITE", { targetId });
  }
  public sendPackAccept(): void {
    this.sendUnit("PACK_ACCEPT");
  }
  public sendPackLeave(): void {
    this.sendUnit("PACK_LEAVE");
  }
  public setQuality(quality: GraphicsQuality): void {
    this.sendWithPayload("SET_QUALITY", { quality });
  }
  public setBrightness(value: number): void {
    this.sendWithPayload("SET_BRIGHTNESS", { value });
  }
  public setDinoScale(value: number): void {
    this.sendWithPayload("SET_DINO_SCALE", { value });
  }
  public rotateModel90(): void {
    this.sendUnit("ROTATE_MODEL_90");
  }
  public toggleNightVision(): void {
    this.sendUnit("TOGGLE_NIGHT_VISION");
  }
  public triggerScent(): void {
    this.sendUnit("TRIGGER_SCENT");
    soundEngine.playScent();
  }
  public setWaypoint(x: number, z: number): void {
    this.sendWithPayload("SET_WAYPOINT", { x, z });
  }
  public clearWaypoint(): void {
    this.sendUnit("CLEAR_WAYPOINT");
  }
  public setUiFocus(blocked: boolean): void {
    this.sendWithPayload("SET_UI_FOCUS", { blocked });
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
export const ipcSocket = new NativeIpcSocket();
```

### File: `hud\src\services\soundEngine.ts` | Size: 4564 bytes | Ext: `.ts` | Mod: 2026-11-27 22:20:07
```typescript
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }
  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }
  public playRoar(callType = 1, growth = 0.8, volume = 1.0): void {
    const ctx = this.getContext();
    if (!ctx || volume <= 0.02) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const sizePitch = Math.max(0.65, 1.45 - growth * 0.55);
    const peakGain = Math.max(0.01, Math.min(0.2, 0.18 * volume));
    if (callType === 2) {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(320 * sizePitch, now + 0.25);
      osc.frequency.exponentialRampToValueAtTime(190 * sizePitch, now + 0.55);
    } else if (callType === 3) {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(115 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(48 * sizePitch, now + 0.75);
    } else if (callType === 4) {
      osc.type = "sine";
      osc.frequency.setValueAtTime(420 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(260 * sizePitch, now + 0.45);
    } else {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(155 * sizePitch, now);
      osc.frequency.exponentialRampToValueAtTime(62 * sizePitch, now + 0.9);
    }
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.05);
  }
  public playBite(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.14);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }
  public playSpecial(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.34);
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }
  public playScent(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.35);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.42);
  }
  public playRest(entering: boolean): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(entering ? 240 : 180, now);
    osc.frequency.exponentialRampToValueAtTime(
      entering ? 120 : 300,
      now + 0.25,
    );
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}
export const soundEngine = new SoundEngine();
```

### File: `hud\src\store\mutableCache.ts` | Size: 680 bytes | Ext: `.ts` | Mod: 2026-11-27 22:14:49
```typescript
import type { BloodTrail, CombatEvent, FoodItem, PlayerData } from "../types";
export const playersMutable: Record<string, PlayerData> = {};
export const foodsMutable: Record<string, FoodItem> = {};
export const bloodTrailsMutable: BloodTrail[] = [];
export const localTransformMutable = { x: 0, y: 0, z: 0, rot: 0 };
export const worldTimeMutable = { value: 0.36 };
export const combatEventsQueue: Array<CombatEvent & { createdAt: number }> = [];
/** Ngăn các gói LOCAL_TELEMETRY cũ đang bay trên socket ghi đè ngược thao tác vừa bấm trên HUD. */
export const syncGuardsMutable = {
  leaveIgnoreUntil: 0,
  settingsIgnoreUntil: 0,
  waypointIgnoreUntil: 0,
};
```

### File: `hud\src\store\slices\connectionSlice.ts` | Size: 2452 bytes | Ext: `.ts` | Mod: 2026-11-27 23:26:57
```typescript
import type { StateCreator } from "zustand";
import type { DinoModelType } from "../../types";
import {
  bloodTrailsMutable,
  combatEventsQueue,
  foodsMutable,
  playersMutable,
  syncGuardsMutable,
} from "../mutableCache";
import type { GameStore } from "../useGameStore";
export interface ConnectionSlice {
  ipcConnected: boolean;
  serverConnected: boolean;
  isJoined: boolean;
  myId: string | null;
  myName: string;
  selectedModel: DinoModelType;
  fps: number;
  setIpcConnected: (connected: boolean) => void;
  setMyId: (id: string) => void;
  setMyName: (name: string) => void;
  setSelectedModel: (model: DinoModelType) => void;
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
  selectedModel: "trex",
  fps: 60,
  setIpcConnected: (connected) =>
    set(
      connected
        ? { ipcConnected: true }
        : { ipcConnected: false, serverConnected: false },
    ),
  setMyId: (id) => set({ myId: id }),
  setMyName: (name) => set({ myName: name }),
  setSelectedModel: (model) => set({ selectedModel: model }),
  setJoined: (joined) => {
    if (joined) {
      syncGuardsMutable.leaveIgnoreUntil = 0;
      set({ isJoined: true, deathInfo: null });
      return;
    }
    syncGuardsMutable.leaveIgnoreUntil = performance.now() + 450;
    for (const k in playersMutable) delete playersMutable[k];
    for (const k in foodsMutable) delete foodsMutable[k];
    bloodTrailsMutable.length = 0;
    combatEventsQueue.length = 0;
    set({
      isJoined: false,
      myId: null,
      respawnSeq: 0,
      stamina: 100,
      health: 100,
      maxHealth: 100,
      hunger: 90,
      thirst: 90,
      growth: 0.45,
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
    });
  },
});
```

### File: `hud\src\store\slices\settingsSlice.ts` | Size: 2093 bytes | Ext: `.ts` | Mod: 2026-11-27 23:05:14
```typescript
import type { StateCreator } from "zustand";
import type { GraphicsQuality } from "../../types";
import { ipcSocket } from "../../services/ipcSocket";
import { soundEngine } from "../../services/soundEngine";
import { syncGuardsMutable } from "../mutableCache";
import type { GameStore } from "../useGameStore";
export interface SettingsSlice {
  nightVision: boolean;
  brightness: number;
  graphicsQuality: GraphicsQuality;
  dinoScaleMultiplier: number;
  soundEnabled: boolean;
  toggleNightVision: () => void;
  setBrightness: (val: number) => void;
  setGraphicsQuality: (q: GraphicsQuality) => void;
  setDinoScaleMultiplier: (val: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
  rotateModel90: () => void;
}
export const createSettingsSlice: StateCreator<
  GameStore,
  [],
  [],
  SettingsSlice
> = (set, get) => ({
  nightVision: false,
  brightness: 1.25,
  graphicsQuality: "medium",
  dinoScaleMultiplier: 1.0,
  soundEnabled: true,
  toggleNightVision: () => {
    syncGuardsMutable.settingsIgnoreUntil = performance.now() + 400;
    set({ nightVision: !get().nightVision });
    ipcSocket.toggleNightVision();
  },
  setBrightness: (val) => {
    syncGuardsMutable.settingsIgnoreUntil = performance.now() + 400;
    const clamped = Math.round(Math.max(0.8, Math.min(2.2, val)) * 100) / 100;
    set({ brightness: clamped });
    ipcSocket.setBrightness(clamped);
  },
  setGraphicsQuality: (q) => {
    syncGuardsMutable.settingsIgnoreUntil = performance.now() + 400;
    set({ graphicsQuality: q });
    ipcSocket.setQuality(q);
  },
  setDinoScaleMultiplier: (val) => {
    syncGuardsMutable.settingsIgnoreUntil = performance.now() + 400;
    const clamped = Math.round(Math.max(0.3, Math.min(2.5, val)) * 10) / 10;
    set({ dinoScaleMultiplier: clamped });
    ipcSocket.setDinoScale(clamped);
  },
  setSoundEnabled: (enabled) => {
    soundEngine.setEnabled(enabled);
    set({ soundEnabled: enabled });
  },
  rotateModel90: () => {
    ipcSocket.rotateModel90();
  },
});
```

### File: `hud\src\store\slices\uiSlice.ts` | Size: 2737 bytes | Ext: `.ts` | Mod: 2026-11-27 00:17:05
```typescript
import type { StateCreator } from "zustand";
import { ipcSocket } from "../../services/ipcSocket";
import type { GameStore } from "../useGameStore";
export interface UiSlice {
  isSettingsOpen: boolean;
  isMapOpen: boolean;
  isChatVisible: boolean;
  isChatOpen: boolean;
  showHelp: boolean;
  showLeaderboard: boolean;
  setSettingsOpen: (open: boolean) => void;
  setMapOpen: (open: boolean) => void;
  toggleMapOpen: () => void;
  toggleChatVisible: () => void;
  setChatOpen: (open: boolean) => void;
  toggleHelp: () => void;
  setShowLeaderboard: (open: boolean) => void;
}
function syncFocus(next: {
  isSettingsOpen: boolean;
  isMapOpen: boolean;
  isChatOpen: boolean;
}): void {
  ipcSocket.setUiFocus(
    next.isSettingsOpen || next.isMapOpen || next.isChatOpen,
  );
}
export const createUiSlice: StateCreator<GameStore, [], [], UiSlice> = (
  set,
  get,
) => ({
  isSettingsOpen: false,
  isMapOpen: false,
  isChatVisible: true,
  isChatOpen: false,
  showHelp: false,
  showLeaderboard: false,
  setSettingsOpen: (open) => {
    const nextMap = open ? false : get().isMapOpen;
    set({ isSettingsOpen: open, isMapOpen: nextMap });
    syncFocus({
      isSettingsOpen: open,
      isMapOpen: nextMap,
      isChatOpen: get().isChatOpen,
    });
  },
  setMapOpen: (open) => {
    const nextSettings = open ? false : get().isSettingsOpen;
    set({ isMapOpen: open, isSettingsOpen: nextSettings });
    syncFocus({
      isSettingsOpen: nextSettings,
      isMapOpen: open,
      isChatOpen: get().isChatOpen,
    });
  },
  toggleMapOpen: () => {
    const nextMap = !get().isMapOpen;
    const nextSettings = nextMap ? false : get().isSettingsOpen;
    set({ isMapOpen: nextMap, isSettingsOpen: nextSettings });
    syncFocus({
      isSettingsOpen: nextSettings,
      isMapOpen: nextMap,
      isChatOpen: get().isChatOpen,
    });
  },
  toggleChatVisible: () => {
    const nextVisible = !get().isChatVisible;
    const nextOpen = nextVisible ? get().isChatOpen : false;
    set({ isChatVisible: nextVisible, isChatOpen: nextOpen });
    syncFocus({
      isSettingsOpen: get().isSettingsOpen,
      isMapOpen: get().isMapOpen,
      isChatOpen: nextOpen,
    });
  },
  setChatOpen: (open) => {
    set({ isChatOpen: open, isChatVisible: open ? true : get().isChatVisible });
    syncFocus({
      isSettingsOpen: get().isSettingsOpen,
      isMapOpen: get().isMapOpen,
      isChatOpen: open,
    });
  },
  toggleHelp: () => set((s) => ({ showHelp: !s.showHelp })),
  setShowLeaderboard: (open) => {
    if (get().showLeaderboard !== open) {
      set({ showLeaderboard: open });
    }
  },
});
```

### File: `hud\src\store\slices\vitalsSlice.ts` | Size: 1296 bytes | Ext: `.ts` | Mod: 2026-11-27 00:17:30
```typescript
import type { StateCreator } from "zustand";
import type { DeathInfo } from "../../types";
import type { GameStore } from "../useGameStore";
export interface VitalsSlice {
  stamina: number;
  health: number;
  maxHealth: number;
  hunger: number;
  thirst: number;
  growth: number;
  bleed: number;
  boneBreak: number;
  specialCd: number;
  kills: number;
  isResting: boolean;
  restUnlockLeft: number;
  combatTimerLeft: number;
  regenRate: number;
  isCrouching: boolean;
  packId: string;
  packInviteFrom: string;
  packInviteName: string;
  respawnSeq: number;
  deathInfo: DeathInfo | null;
  lastDamagedAt: number;
  actionHint: string | null;
  dismissDeathOverlay: () => void;
}
export const createVitalsSlice: StateCreator<GameStore, [], [], VitalsSlice> = (
  set,
) => ({
  stamina: 100,
  health: 100,
  maxHealth: 100,
  hunger: 90,
  thirst: 90,
  growth: 0.45,
  bleed: 0,
  boneBreak: 0,
  specialCd: 0,
  kills: 0,
  isResting: false,
  restUnlockLeft: 0,
  combatTimerLeft: 0,
  regenRate: 0,
  isCrouching: false,
  packId: "",
  packInviteFrom: "",
  packInviteName: "",
  respawnSeq: 0,
  deathInfo: null,
  lastDamagedAt: 0,
  actionHint: null,
  dismissDeathOverlay: () => set({ deathInfo: null }),
});
```

### File: `hud\src\store\slices\worldSlice.ts` | Size: 1069 bytes | Ext: `.ts` | Mod: 2026-11-27 22:14:54
```typescript
import type { StateCreator } from "zustand";
import type { ChatMessage, MapWaypoint, WeatherType } from "../../types";
import { ipcSocket } from "../../services/ipcSocket";
import { syncGuardsMutable } from "../mutableCache";
import type { GameStore } from "../useGameStore";
export interface WorldSlice {
  playerIds: string[];
  foodIds: string[];
  bloodTrailsVersion: number;
  weather: WeatherType;
  scentRemaining: number;
  mapWaypoint: MapWaypoint | null;
  chatMessages: ChatMessage[];
  setMapWaypoint: (wp: MapWaypoint | null) => void;
}
export const createWorldSlice: StateCreator<GameStore, [], [], WorldSlice> = (
  set,
) => ({
  playerIds: [],
  foodIds: [],
  bloodTrailsVersion: 0,
  weather: "clear",
  scentRemaining: 0,
  mapWaypoint: null,
  chatMessages: [],
  setMapWaypoint: (wp) => {
    syncGuardsMutable.waypointIgnoreUntil = performance.now() + 400;
    set({ mapWaypoint: wp });
    if (wp) {
      ipcSocket.setWaypoint(wp.x, wp.z);
    } else {
      ipcSocket.clearWaypoint();
    }
  },
});
```

### File: `hud\src\store\useGameStore.ts` | Size: 10082 bytes | Ext: `.ts` | Mod: 2026-11-27 22:20:08
```typescript
import { create } from "zustand";
import { scheduleTerrainPrewarm } from "../features/map/mapRenderer";
import type {
  BloodTrail,
  ChatMessage,
  CombatEvent,
  FoodItem,
  LocalTelemetryMsg,
  PlayerData,
  WeatherType,
} from "../types";
import {
  bloodTrailsMutable,
  combatEventsQueue,
  foodsMutable,
  localTransformMutable,
  playersMutable,
  syncGuardsMutable,
  worldTimeMutable,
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
    foods?: Record<string, FoodItem>;
    bloodTrails?: BloodTrail[];
    events?: CombatEvent[];
    chats?: ChatMessage[];
    worldTime?: number;
    weather?: WeatherType;
  }) => void;
}
export type GameStore = ConnectionSlice &
  VitalsSlice &
  WorldSlice &
  UiSlice &
  SettingsSlice &
  SyncActions;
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
      foods,
      bloodTrails,
      events,
      chats,
      worldTime,
      weather,
    }) => {
      if (typeof worldTime === "number") {
        worldTimeMutable.value = worldTime;
      }
      const state = get();
      const patch: Partial<GameStore> = {};
      if (weather && weather !== state.weather) {
        patch.weather = weather;
      }
      if (players) {
        for (const key in playersMutable) {
          if (!(key in players)) delete playersMutable[key];
        }
        const incomingIds: string[] = [];
        for (const id in players) {
          playersMutable[id] = players[id];
          incomingIds.push(id);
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
          if (nextHp !== state.health) patch.health = nextHp;
          if (nextMaxHp !== state.maxHealth) patch.maxHealth = nextMaxHp;
          if (nextHunger !== state.hunger) patch.hunger = nextHunger;
          if (nextThirst !== state.thirst) patch.thirst = nextThirst;
          if (nextGrowth !== state.growth) patch.growth = nextGrowth;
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
          if (nextRegenRate !== state.regenRate)
            patch.regenRate = nextRegenRate;
          if (nextCrouching !== state.isCrouching)
            patch.isCrouching = nextCrouching;
          if (nextPackId !== state.packId) patch.packId = nextPackId;
          if (nextInviteFrom !== state.packInviteFrom)
            patch.packInviteFrom = nextInviteFrom;
          if (nextInviteName !== state.packInviteName)
            patch.packInviteName = nextInviteName;
          if (nextRespawnSeq > state.respawnSeq) {
            patch.respawnSeq = nextRespawnSeq;
            patch.deathInfo = {
              killedBy: me.lastKilledBy || "Thiên nhiên khắc nghiệt",
              diedAt: performance.now(),
            };
          }
        }
        if (!arraysEqual(state.playerIds, incomingIds)) {
          patch.playerIds = incomingIds;
        }
      }
      if (foods) {
        for (const key in foodsMutable) {
          if (!(key in foods)) delete foodsMutable[key];
        }
        const incomingFoodIds: string[] = [];
        for (const id in foods) {
          foodsMutable[id] = foods[id];
          incomingFoodIds.push(id);
        }
        if (!arraysEqual(state.foodIds, incomingFoodIds)) {
          patch.foodIds = incomingFoodIds;
        }
      }
      if (bloodTrails) {
        bloodTrailsMutable.length = 0;
        for (let i = 0; i < bloodTrails.length; i++) {
          bloodTrailsMutable.push(bloodTrails[i]);
        }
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
      if (Object.keys(patch).length > 0) {
        set(patch);
      }
    },
  };
});
```

### File: `hud\src\styles\global.css` | Size: 1320 bytes | Ext: `.css` | Mod: 2026-11-27 23:26:57
```css
@import "./theme.css";
* {
  box-sizing: border-box;
}
html,
body,
#root {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: transparent;
  color: var(--text-primary);
  user-select: none;
  -webkit-user-select: none;
  font-family:
    Inter,
    system-ui,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    Roboto,
    sans-serif;
}
button,
input {
  font-family: inherit;
}
.hud-glass {
  background-image: linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0) 48%);
}
.hud-icon-btn {
  transition: transform 0.12s ease, border-color 0.15s ease, background 0.15s ease;
}
.hud-icon-btn:hover {
  transform: translateY(-1px);
  border-color: rgba(52, 211, 153, 0.7) !important;
}
.hud-icon-btn:active {
  transform: scale(0.95);
}
@keyframes pulseCritical {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.45), var(--shadow-panel);
  }
  50% {
    box-shadow: 0 0 18px 2px rgba(239, 68, 68, 0.65), var(--shadow-panel);
  }
}
.hud-critical-pulse {
  animation: pulseCritical 1.3s ease-in-out infinite;
}
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.4);
}
::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 999px;
}
```

### File: `hud\src\styles\theme.css` | Size: 799 bytes | Ext: `.css` | Mod: 2026-11-27 23:05:14
```css
:root {
  --bg-panel: rgba(11, 18, 32, 0.78);
  --bg-panel-solid: rgba(11, 18, 32, 0.94);
  --bg-glass: rgba(15, 23, 42, 0.68);
  --bg-dark: rgba(2, 6, 23, 0.74);
  --border-subtle: rgba(255, 255, 255, 0.14);
  --border-emerald: rgba(52, 211, 153, 0.45);
  --border-sky: rgba(56, 189, 248, 0.48);
  --accent-emerald: #10b981;
  --accent-emerald-bright: #4ade80;
  --accent-sky: #38bdf8;
  --accent-amber: #facc15;
  --accent-red: #ef4444;
  --accent-orange: #fb923c;
  --text-primary: #f8fafc;
  --text-secondary: #cbd5e1;
  --text-muted: #94a3b8;
  --shadow-panel: 0 10px 32px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.06);
  --shadow-modal: 0 28px 72px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
}
```

### File: `hud\src\types\entity.ts` | Size: 1414 bytes | Ext: `.ts` | Mod: 2026-11-27 00:12:27
```typescript
export type DinoModelType = string;
export type DietType = "carnivore" | "herbivore";
export type AnimState =
  | "idle"
  | "walk"
  | "run"
  | "bite"
  | "roar"
  | "tail"
  | "rest";
export interface SpecialSkillSpec {
  name: string;
  desc: string;
  cooldown: number;
  damage: number;
  rangeBonus: number;
  is360: boolean;
  bleedSec: number;
  boneBreakSec: number;
  knockback: number;
  dashDist: number;
  anim: string;
}
export interface DinoSpec {
  id: DinoModelType;
  name: string;
  species: string;
  diet: DietType;
  fileName: string;
  badge: string;
  icon: string;
  description: string;
  baseMaxHp: number;
  biteDamage: number;
  bleedSec: number;
  special: SpecialSkillSpec;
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
  isResting?: boolean;
  restUnlockLeft?: number;
  combatTimerLeft?: number;
  regenRate?: number;
  isCrouching?: boolean;
  packId?: string;
  packInviteFrom?: string;
  packInviteName?: string;
  respawnSeq?: number;
  lastKilledBy?: string;
  isAi?: boolean;
  aiState?: string;
}
```

### File: `hud\src\types\index.ts` | Size: 82 bytes | Ext: `.ts` | Mod: 2026-11-27 00:12:55
```typescript
export * from "./entity";
export * from "./world";
export * from "./protocol";
```

### File: `hud\src\types\protocol.ts` | Size: 1016 bytes | Ext: `.ts` | Mod: 2026-11-27 00:12:46
```typescript
import type { PlayerData } from "./entity";
import type {
  BloodTrail,
  ChatMessage,
  CombatEvent,
  FoodItem,
  GraphicsQuality,
  WeatherType,
} from "./world";
export interface ServerInboundMsg {
  type: "INIT" | "SYNC";
  id?: string;
  players?: Record<string, PlayerData>;
  foods?: Record<string, FoodItem>;
  bloodTrails?: BloodTrail[];
  events?: CombatEvent[];
  chats?: ChatMessage[];
  worldTime?: number;
  weather?: WeatherType;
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
```

### File: `hud\src\types\world.ts` | Size: 1165 bytes | Ext: `.ts` | Mod: 2026-11-27 00:12:36
```typescript
export type GraphicsQuality = "low" | "medium" | "high";
export type WeatherType = "clear" | "fog" | "rain" | "storm";
export interface WorldConfig {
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
```

### File: `hud\src\vite-env.d.ts` | Size: 39 bytes | Ext: `.ts` | Mod: 2026-11-27 00:26:57
```typescript
/// <reference types="vite/client" />
```

### File: `hud\tsconfig.json` | Size: 581 bytes | Ext: `.json` | Mod: 2026-11-27 00:11:32
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src", "../shared/*.json"]
}
```

### File: `hud\tsconfig.tsbuildinfo` | Size: 1325 bytes | Ext: `.tsbuildinfo` | Mod: 2026-11-27 23:25:55
```tsbuildinfo
{"root":["./src/app.tsx","./src/main.tsx","./src/vite-env.d.ts","./src/config/species.ts","./src/config/world.ts","./src/features/chat/chatbox.tsx","./src/features/leaderboard/leaderboardmodal.tsx","./src/features/login/loginscreen.tsx","./src/features/map/companionbackdrop.tsx","./src/features/map/worldmapmodal.tsx","./src/features/map/maprenderer.ts","./src/features/overlays/combatfeed.tsx","./src/features/overlays/controlshelp.tsx","./src/features/overlays/damageoverlay.tsx","./src/features/overlays/deathoverlay.tsx","./src/features/overlays/nightvisionoverlay.tsx","./src/features/radar/radarminimap.tsx","./src/features/settings/settingsmodal.tsx","./src/features/topbar/topstatusbar.tsx","./src/features/vitals/actionbar.tsx","./src/features/vitals/packinvitetoast.tsx","./src/features/vitals/vitalspanel.tsx","./src/services/ipcsocket.ts","./src/services/soundengine.ts","./src/store/mutablecache.ts","./src/store/usegamestore.ts","./src/store/slices/connectionslice.ts","./src/store/slices/settingsslice.ts","./src/store/slices/uislice.ts","./src/store/slices/vitalsslice.ts","./src/store/slices/worldslice.ts","./src/types/entity.ts","./src/types/index.ts","./src/types/protocol.ts","./src/types/world.ts","../shared/env_manifest.json","../shared/species.json","../shared/world_config.json"],"version":"5.6.3"}
```

### File: `hud\vite.config.ts` | Size: 242 bytes | Ext: `.ts` | Mod: 2026-11-27 00:30:39
```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    fs: {
      allow: [".."],
    },
  },
});
```

### File: `native\.cargo\config.toml` | Size: 17 bytes | Ext: `.toml` | Mod: 2026-11-26 23:32:42
```toml
[build]
jobs = 2
```

### File: `native\Cargo.toml` | Size: 816 bytes | Ext: `.toml` | Mod: 2026-11-27 00:29:23
```toml
[package]
name = "dino-isle-native"
version = "0.2.0"
edition = "2021"
[dependencies]
bevy = { version = "0.15", default-features = false, features = [
    "animation",
    "bevy_asset",
    "bevy_core_pipeline",
    "bevy_pbr",
    "bevy_render",
    "bevy_scene",
    "bevy_state",
    "bevy_winit",
    "bevy_gltf",
    "bevy_animation",
    "bevy_ui",
    "bevy_text",
    "default_font",
    "png",
    "jpeg",
    "webp",
    "tonemapping_luts",
    "multi_threaded",
] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
tungstenite = "0.24"
crossbeam-channel = "0.5"
[profile.dev]
opt-level = 1
debug = 0
incremental = false
[profile.dev.package."*"]
opt-level = 2
[profile.release]
opt-level = 3
lto = "thin"
codegen-units = 1
strip = "symbols"
```

### File: `native\src\core\config.rs` | Size: 4739 bytes | Ext: `.rs` | Mod: 2026-11-26 23:33:24
```rust
use bevy::prelude::*;
use serde::Deserialize;
use std::collections::HashMap;
use std::fs;
use std::path::Path;
const EMBED_SPECIES: &str = include_str!("../../../shared/species.json");
const EMBED_WORLD: &str = include_str!("../../../shared/world_config.json");
const EMBED_ENV: &str = include_str!("../../../shared/env_manifest.json");
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorldConfig {
    pub oasis_x: f64,
    pub oasis_z: f64,
    pub oasis_radius: f64,
    pub highland_lake_x: f64,
    pub highland_lake_z: f64,
    pub highland_lake_radius: f64,
    pub island_limit: f64,
    pub water_level: f64,
    pub terrain_size: f64,
    pub terrain_segments: usize,
    pub rock_count: usize,
    pub initial_plant_count: usize,
}
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct EnvManifest {
    pub spruce_tree: String,
    pub pine_sapling: String,
    pub fern: String,
    pub weed: String,
    pub rock_moss_set: String,
    pub rock_pitted_mossy: String,
    pub ground_diffuse: String,
    pub rock_diffuse: String,
}
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpecialClientInfo {
    pub name: String,
    pub cooldown: f32,
    pub dash_dist: f32,
    pub anim: String,
}
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ClientDinoParams {
    pub target_size: f32,
    pub rotation_offset: f32,
    pub nametag_height: f32,
    pub cam_distance: f32,
    pub cam_height: f32,
    pub look_at_y: f32,
    pub turn_speed: f32,
    pub walk_speed: f32,
    pub sprint_speed: f32,
    pub back_speed: f32,
}
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SpeciesConfig {
    pub id: String,
    pub name: String,
    pub diet: String,
    pub file_name: String,
    pub special: SpecialClientInfo,
    pub client: ClientDinoParams,
}
impl SpeciesConfig {
    pub fn asset_path(&self) -> String {
        format!("models/dino/{}#Scene0", self.file_name)
    }
    pub fn gltf_path(&self) -> String {
        format!("models/dino/{}", self.file_name)
    }
    pub fn is_carnivore(&self) -> bool {
        self.diet.eq_ignore_ascii_case("carnivore")
    }
}
#[derive(Resource, Clone)]
pub struct GameConfig {
    pub world: WorldConfig,
    pub env: EnvManifest,
    pub species: HashMap<String, SpeciesConfig>,
    pub default_species: SpeciesConfig,
    pub server_url: String,
    pub ipc_bind_addr: String,
}
impl GameConfig {
    pub fn load() -> Self {
        let world_raw = read_override("world_config.json").unwrap_or_else(|| EMBED_WORLD.to_string());
        let species_raw = read_override("species.json").unwrap_or_else(|| EMBED_SPECIES.to_string());
        let env_raw = read_override("env_manifest.json").unwrap_or_else(|| EMBED_ENV.to_string());
        let world: WorldConfig =
            serde_json::from_str(&world_raw).expect("Invalid world_config.json");
        let env: EnvManifest =
            serde_json::from_str(&env_raw).expect("Invalid env_manifest.json");
        let list: Vec<SpeciesConfig> =
            serde_json::from_str(&species_raw).expect("Invalid species.json");
        let mut species = HashMap::with_capacity(list.len());
        for s in list {
            species.insert(s.id.to_lowercase(), s);
        }
        let default_species = species
            .get("trex")
            .cloned()
            .or_else(|| species.values().next().cloned())
            .expect("species.json must contain at least 1 species");
        let server_url = std::env::var("DINO_SERVER_URL")
            .unwrap_or_else(|_| "ws://127.0.0.1:8080/ws".to_string());
        let ipc_bind_addr = std::env::var("DINO_IPC_ADDR")
            .unwrap_or_else(|_| "127.0.0.1:9001".to_string());
        Self {
            world,
            env,
            species,
            default_species,
            server_url,
            ipc_bind_addr,
        }
    }
    pub fn get_species(&self, id: &str) -> &SpeciesConfig {
        self.species
            .get(&id.to_lowercase())
            .unwrap_or(&self.default_species)
    }
}
fn read_override(file_name: &str) -> Option<String> {
    let candidates = [
        format!("../shared/{file_name}"),
        format!("client_v2/shared/{file_name}"),
        format!("shared/{file_name}"),
    ];
    for c in candidates {
        if Path::new(&c).is_file() {
            if let Ok(text) = fs::read_to_string(&c) {
                return Some(text);
            }
        }
    }
    None
}
```

### File: `native\src\core\math_terrain.rs` | Size: 7233 bytes | Ext: `.rs` | Mod: 2026-11-27 22:54:18
```rust
use super::config::WorldConfig;
use bevy::prelude::*;
#[derive(Debug, Clone)]
pub struct RockObstacle {
    pub x: f64,
    pub z: f64,
    pub scale: Vec3,
    pub rot: f32,
    pub radius: f64,
}
#[derive(Resource, Clone)]
pub struct WorldObstacles {
    pub rocks: Vec<RockObstacle>,
}
impl WorldObstacles {
    pub fn build(cfg: &WorldConfig) -> Self {
        let count = cfg.rock_count.max(1);
        let mut rocks = Vec::with_capacity(count);
        for i in 0..count {
            let fi = i as f64;
            let angle = fi * 2.3999632 + (i % 5) as f64 * 0.11;
            let dist = 30.0 + (fi * 19.37) % 360.0;
            let x = angle.cos() * dist;
            let z = angle.sin() * dist;
            if (x - cfg.oasis_x).hypot(z - cfg.oasis_z) < cfg.oasis_radius + 10.0 {
                continue;
            }
            if (x - cfg.highland_lake_x).hypot(z - cfg.highland_lake_z)
                < cfg.highland_lake_radius + 10.0
            {
                continue;
            }
            if get_terrain_height(x, z, cfg) > 24.0 {
                continue;
            }
            let sx = 1.6 + (i % 4) as f64 * 1.35;
            let sy = 1.6 + (i % 5) as f64 * 1.15;
            let sz = 1.6 + (i % 3) as f64 * 1.45;
            let radius = sx.max(sz) * 1.15;
            rocks.push(RockObstacle {
                x,
                z,
                scale: Vec3::new(sx as f32, sy as f32, sz as f32),
                rot: (i as f32) * 0.9,
                radius,
            });
        }
        Self { rocks }
    }
    pub fn resolve_collision(
        &self,
        mut x: f64,
        mut z: f64,
        entity_radius: f64,
        island_limit: f64,
    ) -> (f64, f64) {
        for rock in &self.rocks {
            let dx = x - rock.x;
            let dz = z - rock.z;
            let min_dist = rock.radius + entity_radius;
            let dist_sq = dx * dx + dz * dz;
            if dist_sq < min_dist * min_dist {
                if dist_sq < 0.000001 {
                    x += min_dist;
                } else {
                    let dist = dist_sq.sqrt();
                    let push = min_dist - dist;
                    x += (dx / dist) * push;
                    z += (dz / dist) * push;
                }
            }
        }
        x = x.clamp(-island_limit, island_limit);
        z = z.clamp(-island_limit, island_limit);
        (x, z)
    }
}
pub fn get_terrain_height(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
    let dist_origin = x.hypot(z);
    let mut hills = (x * 0.011).sin() * (z * 0.011).cos() * 11.0
        + (x * 0.024 + z * 0.017).sin() * 4.5
        + (x * 0.0055 - z * 0.0065).cos() * 9.0;
    let d_peak1 = (x - 210.0).hypot(z - 170.0);
    if d_peak1 < 120.0 {
        let t = 1.0 - d_peak1 / 120.0;
        hills += t * t * 34.0;
    }
    let d_peak2 = (x + 220.0).hypot(z + 160.0);
    if d_peak2 < 130.0 {
        let t = 1.0 - d_peak2 / 130.0;
        hills += t * t * 38.0;
    }
    let d_valley = (x + 140.0).hypot(z - 20.0);
    if d_valley < 110.0 {
        let t = 1.0 - d_valley / 110.0;
        hills -= t * t * 8.0;
    }
    let spawn_weight = ((dist_origin - 32.0) / 55.0).clamp(0.0, 1.0);
    let mut h = 0.8 + hills * spawn_weight;
    let d_oasis = (x - cfg.oasis_x).hypot(z - cfg.oasis_z);
    if d_oasis < cfg.oasis_radius + 18.0 {
        let mut t = ((d_oasis - cfg.oasis_radius) / 18.0).clamp(0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        h = -2.2 * (1.0 - t) + h * t;
    }
    let d_lake2 = (x - cfg.highland_lake_x).hypot(z - cfg.highland_lake_z);
    if d_lake2 < cfg.highland_lake_radius + 22.0 {
        let mut t = ((d_lake2 - cfg.highland_lake_radius) / 22.0).clamp(0.0, 1.0);
        t = t * t * (3.0 - 2.0 * t);
        h = -2.2 * (1.0 - t) + h * t;
    }
    if dist_origin > 370.0 {
        let angle = z.atan2(x);
        let edge_t = (dist_origin - 370.0) / 140.0;
        let ridge = 0.72 + 0.28 * (angle * 7.0).sin() + 0.14 * (angle * 13.0).cos();
        h += edge_t * edge_t * 62.0 * ridge;
    }
    h
}
/// Nội suy chính xác trên mặt tam giác của lưới địa hình để chân thú bám đất không lơ lửng.
pub fn get_mesh_terrain_height(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
    let segs = cfg.terrain_segments.max(1) as f64;
    let half = cfg.terrain_size * 0.5;
    let cell = cfg.terrain_size / segs;
    let gx = ((x + half) / cell).clamp(0.0, segs - 0.0001);
    let gz = ((z + half) / cell).clamp(0.0, segs - 0.0001);
    let ix = gx.floor();
    let iz = gz.floor();
    let u = gx - ix;
    let v = gz - iz;
    let x0 = ix * cell - half;
    let x1 = x0 + cell;
    let z0 = iz * cell - half;
    let z1 = z0 + cell;
    let h_d = get_terrain_height(x1, z0, cfg);
    let h_b = get_terrain_height(x0, z1, cfg);
    if u + v <= 1.0 {
        let h_a = get_terrain_height(x0, z0, cfg);
        h_a + u * (h_d - h_a) + v * (h_b - h_a)
    } else {
        let h_c = get_terrain_height(x1, z1, cfg);
        h_c + (1.0 - u) * (h_b - h_c) + (1.0 - v) * (h_d - h_c)
    }
}
pub fn is_inside_lake(x: f64, z: f64, cfg: &WorldConfig) -> bool {
    let r1 = cfg.oasis_radius + 4.0;
    let d1 = (x - cfg.oasis_x).powi(2) + (z - cfg.oasis_z).powi(2);
    if d1 <= r1 * r1 {
        return true;
    }
    let r2 = cfg.highland_lake_radius + 5.0;
    let d2 = (x - cfg.highland_lake_x).powi(2) + (z - cfg.highland_lake_z).powi(2);
    d2 <= r2 * r2
}
pub fn is_near_water(x: f64, z: f64, cfg: &WorldConfig) -> bool {
    let r1 = cfg.oasis_radius + 6.0;
    let d1 = (x - cfg.oasis_x).powi(2) + (z - cfg.oasis_z).powi(2);
    if d1 <= r1 * r1 {
        return true;
    }
    let r2 = cfg.highland_lake_radius + 6.0;
    let d2 = (x - cfg.highland_lake_x).powi(2) + (z - cfg.highland_lake_z).powi(2);
    d2 <= r2 * r2
}
pub fn get_entity_ground_height(x: f64, z: f64, cfg: &WorldConfig) -> f64 {
    let ground_y = get_mesh_terrain_height(x, z, cfg);
    if is_inside_lake(x, z, cfg) {
        ground_y.max(cfg.water_level - 0.85)
    } else {
        ground_y
    }
}
#[allow(dead_code)]
pub fn get_terrain_slope(
    x: f64,
    z: f64,
    yaw: f32,
    sample_dist: f64,
    cfg: &WorldConfig,
) -> (f32, f32) {
    let y = yaw as f64;
    let fx = y.sin();
    let fz = y.cos();
    let rx = y.cos();
    let rz = -y.sin();
    let h_front = get_entity_ground_height(x + fx * sample_dist, z + fz * sample_dist, cfg);
    let h_back = get_entity_ground_height(x - fx * sample_dist, z - fz * sample_dist, cfg);
    let h_right = get_entity_ground_height(x + rx * sample_dist, z + rz * sample_dist, cfg);
    let h_left = get_entity_ground_height(x - rx * sample_dist, z - rz * sample_dist, cfg);
    let pitch = (-(h_front - h_back).atan2(sample_dist * 2.0)).clamp(-0.38, 0.38) as f32;
    let roll = ((h_right - h_left).atan2(sample_dist * 2.0)).clamp(-0.32, 0.32) as f32;
    (pitch, roll)
}
pub fn calc_growth_visual_scale(growth: f32) -> f32 {
    let g = growth.clamp(0.3, 1.35);
    0.17 + 1.15 * g
}
```

### File: `native\src\core\mod.rs` | Size: 875 bytes | Ext: `.rs` | Mod: 2026-11-27 23:05:15
```rust
pub mod config;
pub mod math_terrain;
pub mod states;
use bevy::prelude::*;
use config::GameConfig;
use math_terrain::WorldObstacles;
use states::{AppState, GraphicsQuality, RuntimeSettings};
pub struct CorePlugin;
impl Plugin for CorePlugin {
    fn build(&self, app: &mut App) {
        let game_cfg = GameConfig::load();
        let obstacles = WorldObstacles::build(&game_cfg.world);
        app.init_state::<AppState>()
            .insert_resource(game_cfg)
            .insert_resource(obstacles)
            .insert_resource(RuntimeSettings {
                quality: GraphicsQuality::Medium, // Cân bằng đồ họa đẹp (đổ bóng + tán cây dày) ở 60+ FPS
                brightness: 1.25,
                dino_scale_multiplier: 1.0,
                night_vision: false,
                ..default()
            });
    }
}
```

### File: `native\src\core\states.rs` | Size: 1378 bytes | Ext: `.rs` | Mod: 2026-11-27 23:05:15
```rust
use bevy::prelude::*;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
#[derive(States, Default, Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum AppState {
    #[default]
    Lobby,
    InGame,
}
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "lowercase")]
pub enum GraphicsQuality {
    Low,
    #[default]
    Medium,
    High,
}
impl GraphicsQuality {
    pub fn foliage_density(self) -> f32 {
        match self {
            Self::Low => 0.55,
            Self::Medium => 0.85,
            Self::High => 1.20,
        }
    }
    pub fn tree_cull_dist(self) -> f32 {
        match self {
            Self::Low => 145.0,
            Self::Medium => 195.0,
            Self::High => 260.0,
        }
    }
    pub fn detail_cull_dist(self) -> f32 {
        match self {
            Self::Low => 55.0,
            Self::Medium => 82.0,
            Self::High => 115.0,
        }
    }
}
#[derive(Resource, Default, Clone)]
pub struct RuntimeSettings {
    pub quality: GraphicsQuality,
    pub brightness: f32,
    pub dino_scale_multiplier: f32,
    pub night_vision: bool,
    pub input_blocked_by_ui: bool,
    pub scent_remaining_sec: f32,
    pub map_waypoint: Option<Vec2>, // (x, z)
    pub model_yaw_offsets: HashMap<String, f32>,
}
```

### File: `native\src\entities\animation.rs` | Size: 11833 bytes | Ext: `.rs` | Mod: 2026-11-27 23:05:15
```rust
use super::components::{AnimState, DinoModelHolder, DinoVisual};
use crate::core::config::GameConfig;
use bevy::gltf::Gltf;
use bevy::prelude::*;
use bevy::render::primitives::Aabb;
use std::collections::HashMap;
use std::time::Duration;
pub struct SpeciesAnimRig {
    pub graph: Handle<AnimationGraph>,
    pub nodes: HashMap<AnimState, AnimationNodeIndex>,
}
#[derive(Resource, Default)]
pub struct DinoAnimationRegistry {
    pub gltf_handles: HashMap<String, Handle<Gltf>>,
    pub rigs: HashMap<String, SpeciesAnimRig>,
}
pub fn preload_species_gltfs(
    cfg: Res<GameConfig>,
    asset_server: Res<AssetServer>,
    mut registry: ResMut<DinoAnimationRegistry>,
) {
    for (id, spec) in &cfg.species {
        let handle: Handle<Gltf> = asset_server.load(spec.gltf_path());
        registry.gltf_handles.insert(id.clone(), handle);
    }
}
/// Dựng sẵn 1 AnimationGraph dùng chung cho mỗi loài ngay khi file .glb tải xong.
pub fn build_species_anim_graphs(
    gltf_assets: Res<Assets<Gltf>>,
    mut graphs: ResMut<Assets<AnimationGraph>>,
    mut registry: ResMut<DinoAnimationRegistry>,
) {
    let pending: Vec<(String, Handle<Gltf>)> = registry
        .gltf_handles
        .iter()
        .filter(|(id, _)| !registry.rigs.contains_key(*id))
        .map(|(id, h)| (id.clone(), h.clone()))
        .collect();
    for (species_id, handle) in pending {
        let Some(gltf) = gltf_assets.get(&handle) else {
            continue;
        };
        let mut graph = AnimationGraph::new();
        let mut nodes = HashMap::new();
        if !gltf.animations.is_empty() {
            let mut named: Vec<(String, Handle<AnimationClip>)> = gltf
                .named_animations
                .iter()
                .map(|(k, v)| (k.to_lowercase(), v.clone()))
                .collect();
            named.sort_by(|a, b| a.0.cmp(&b.0));
            let fallback_first = gltf.animations[0].clone();
            let fallback_second = gltf
                .animations
                .get(1)
                .cloned()
                .unwrap_or_else(|| fallback_first.clone());
            let all_states = [
                AnimState::Idle,
                AnimState::Walk,
                AnimState::Run,
                AnimState::Bite,
                AnimState::Roar,
                AnimState::Tail,
                AnimState::Rest,
            ];
            for st in all_states {
                let clip = match_clip_for_state(st, &named, &fallback_first, &fallback_second);
                let idx = graph.add_clip(clip, 1.0, graph.root);
                nodes.insert(st, idx);
            }
        }
        let graph_handle = graphs.add(graph);
        registry.rigs.insert(
            species_id,
            SpeciesAnimRig {
                graph: graph_handle,
                nodes,
            },
        );
    }
}
fn is_excluded_anim_name(name: &str) -> bool {
    const EXCLUDED: &[&str] = &[
        "human", "death", "die", "dead", "fall", "wounded", "hit", "stun", "shake", "sneeze",
        "climb",
    ];
    EXCLUDED.iter().any(|bad| name.contains(bad))
}
fn match_clip_for_state(
    state: AnimState,
    named: &[(String, Handle<AnimationClip>)],
    fallback_first: &Handle<AnimationClip>,
    fallback_second: &Handle<AnimationClip>,
) -> Handle<AnimationClip> {
    let exact_names: &[&str] = match state {
        AnimState::Idle => &["idle", "idle2", "idle investigate"],
        AnimState::Walk => &["walk", "walk loop", "slowwalk", "walk slow loop"],
        AnimState::Run => &["run", "sprint loop", "run head loop"],
        AnimState::Bite => &["bite", "attack", "chase bite", "sideswipe"],
        AnimState::Roar => &["roar", "bellow", "attack2"],
        AnimState::Tail => &["attack_tail", "tailwhip", "bite 90 left", "attack3"],
        AnimState::Rest => &["sleep", "rest", "idle", "idle2"],
    };
    for exact in exact_names {
        if let Some((_, clip)) = named.iter().find(|(n, _)| n == exact) {
            return clip.clone();
        }
    }
    let keywords: &[&str] = match state {
        AnimState::Idle => &["idle", "stand", "wait", "breathe", "look forward", "rest"],
        AnimState::Walk => &["walk", "trot", "step", "move", "locomotion"],
        AnimState::Run => &["sprint", "run", "gallop", "chase", "walk"],
        AnimState::Bite => &["bite", "attack", "horn", "headbutt", "chomp", "strike", "eat"],
        AnimState::Roar => &["roar", "bellow", "screech", "call", "scream", "alert"],
        AnimState::Tail => &["tail", "whip", "swipe", "stomp", "attack2", "attack"],
        AnimState::Rest => &["sleep", "rest", "sit", "lie", "crouch", "idle", "stand"],
    };
    // Ưu tiên tên hợp lệ không dính các clip tử vong/lắc/con người/stop
    for kw in keywords {
        if let Some((_, clip)) = named.iter().find(|(n, _)| {
            n.contains(kw)
                && !is_excluded_anim_name(n)
                && !matches!(state, AnimState::Walk | AnimState::Run if n.contains("stop") || n.contains("back") || n.contains("bite") || n.contains("butt"))
                && !matches!(state, AnimState::Idle | AnimState::Rest if n.contains("attack") || n.contains("alert"))
        }) {
            return clip.clone();
        }
    }
    if let Some((_, clip)) = named.iter().find(|(n, _)| !is_excluded_anim_name(n)) {
        return clip.clone();
    }
    match state {
        AnimState::Walk | AnimState::Run => fallback_second.clone(),
        _ => fallback_first.clone(),
    }
}
/// Gắn AnimationGraphHandle + AnimationTransitions vào AnimationPlayer con và chuyển clip mượt.
pub fn drive_dino_animations(
    mut commands: Commands,
    registry: Res<DinoAnimationRegistry>,
    children_q: Query<&Children>,
    dinos_q: Query<(&DinoVisual, Option<&Visibility>)>,
    mut holders_q: Query<(Entity, &mut DinoModelHolder)>,
    mut players_q: Query<(&mut AnimationPlayer, Option<&mut AnimationTransitions>)>,
) {
    // 1. Gắn rig vào các model vừa spawn xong SceneInstance
    for (holder_entity, mut holder) in &mut holders_q {
        if holder.anim_attached {
            continue;
        }
        let Some(rig) = registry.rigs.get(&holder.species_id) else {
            continue;
        };
        let mut found_player = None;
        for desc in children_q.iter_descendants(holder_entity) {
            if players_q.get(desc).is_ok() {
                found_player = Some(desc);
                break;
            }
        }
        if let Some(player_entity) = found_player {
            commands.entity(player_entity).insert((
                AnimationGraphHandle(rig.graph.clone()),
                AnimationTransitions::new(),
            ));
            holder.anim_player_entity = Some(player_entity);
            holder.anim_attached = true;
        }
    }
    // 2. Điều khiển chuyển clip theo DinoVisual.desired_anim (đóng băng tốc độ khi bị distance-cull)
    for (dino, vis_opt) in &dinos_q {
        let Ok((_, mut holder)) = holders_q.get_mut(dino.holder_entity) else {
            continue;
        };
        let Some(player_entity) = holder.anim_player_entity else {
            continue;
        };
        let Some(rig) = registry.rigs.get(&holder.species_id) else {
            continue;
        };
        let Some(&node_idx) = rig.nodes.get(&dino.desired_anim) else {
            continue;
        };
        let Ok((mut player, Some(mut transitions))) = players_q.get_mut(player_entity) else {
            continue;
        };
        let is_hidden = matches!(vis_opt, Some(Visibility::Hidden));
        if holder.active_anim != Some(dino.desired_anim) && !is_hidden {
            holder.active_anim = Some(dino.desired_anim);
            let active = transitions.play(&mut player, node_idx, Duration::from_millis(140));
            if dino.desired_anim.is_one_shot() {
                active.set_speed(dino.anim_speed);
            } else {
                active.repeat().set_speed(dino.anim_speed);
            }
        } else if let Some(active) = player.animation_mut(node_idx) {
            if is_hidden {
                if !active.is_paused() {
                    active.pause();
                }
            } else {
                if active.is_paused() {
                    active.resume();
                }
                if (active.speed() - dino.anim_speed).abs() > 0.001 {
                    active.set_speed(dino.anim_speed);
                }
            }
        }
    }
}
/// Tự động đo kích thước AABB thực tế của model GLB để chuẩn hóa đúng `target_size` và đặt chân chạm Y=0.
pub fn calibrate_dino_models(
    children_q: Query<&Children>,
    aabb_q: Query<(&GlobalTransform, &Aabb)>,
    mut holders_q: Query<(Entity, &GlobalTransform, &mut DinoModelHolder, &mut Visibility)>,
) {
    for (holder_entity, holder_gtf, mut holder, mut holder_vis) in &mut holders_q {
        if holder.calibrated {
            if *holder_vis != Visibility::Inherited {
                *holder_vis = Visibility::Inherited;
            }
            continue;
        }
        // Chờ SceneInstance tải xong và sinh entity con trước khi đếm frame
        if children_q.get(holder_entity).is_err() {
            continue;
        }
        holder.calibrate_frames = holder.calibrate_frames.saturating_add(1);
        if holder.calibrate_frames < 3 {
            continue;
        }
        let holder_inv = holder_gtf.affine().inverse();
        let mut min_pt = Vec3::splat(f32::INFINITY);
        let mut max_pt = Vec3::splat(f32::NEG_INFINITY);
        let mut mesh_count = 0usize;
        for desc in children_q.iter_descendants(holder_entity) {
            let Ok((child_gtf, aabb)) = aabb_q.get(desc) else {
                continue;
            };
            let rel = holder_inv * child_gtf.affine();
            let lo = Vec3::from(aabb.min());
            let hi = Vec3::from(aabb.max());
            let corners = [
                Vec3::new(lo.x, lo.y, lo.z),
                Vec3::new(hi.x, lo.y, lo.z),
                Vec3::new(lo.x, hi.y, lo.z),
                Vec3::new(hi.x, hi.y, lo.z),
                Vec3::new(lo.x, lo.y, hi.z),
                Vec3::new(hi.x, lo.y, hi.z),
                Vec3::new(lo.x, hi.y, hi.z),
                Vec3::new(hi.x, hi.y, hi.z),
            ];
            for c in corners {
                let p = rel.transform_point3(c);
                if p.is_finite() {
                    min_pt = min_pt.min(p);
                    max_pt = max_pt.max(p);
                }
            }
            mesh_count += 1;
        }
        if mesh_count == 0 {
            if holder.calibrate_frames >= 120 {
                holder.calibrated = true;
                *holder_vis = Visibility::Inherited;
            }
            continue;
        }
        let size = max_pt - min_pt;
        let max_dim = size.x.max(size.y).max(size.z);
        if max_dim.is_finite() && max_dim > 0.05 {
            let scale = (holder.target_size / max_dim).clamp(0.005, 50.0);
            holder.base_scale = scale;
            holder.base_offset_y = if min_pt.y.is_finite() {
                -min_pt.y * scale
            } else {
                0.0
            };
            holder.calibrated = true;
            *holder_vis = Visibility::Inherited;
        } else if holder.calibrate_frames >= 120 {
            holder.calibrated = true;
            *holder_vis = Visibility::Inherited;
        }
    }
}
```

### File: `native\src\entities\camera.rs` | Size: 5834 bytes | Ext: `.rs` | Mod: 2026-11-27 23:05:15
```rust
use super::components::{AnimState, DinoVisual, LocalInputState, LocalPlayer, OrbitCameraState};
use crate::core::config::GameConfig;
use crate::core::math_terrain::{calc_growth_visual_scale, get_mesh_terrain_height};
use crate::core::states::{AppState, RuntimeSettings};
use crate::network::sync::WorldNetState;
use bevy::core_pipeline::tonemapping::Tonemapping;
use bevy::input::mouse::{MouseMotion, MouseWheel};
use bevy::pbr::{DistanceFog, FogFalloff};
use bevy::prelude::*;
use bevy::render::camera::Exposure;
#[derive(Component)]
pub struct MainCamera;
pub fn spawn_main_camera(mut commands: Commands) {
    commands.spawn((
        Name::new("MainCamera"),
        MainCamera,
        Camera3d::default(),
        Msaa::Off,
        Tonemapping::AcesFitted,
        Projection::Perspective(PerspectiveProjection {
            far: 480.0,
            ..default()
        }),
        Exposure::default(),
        DistanceFog {
            color: Color::srgb(0.45, 0.61, 0.70),
            falloff: FogFalloff::Linear {
                start: 115.0,
                end: 420.0,
            },
            ..default()
        },
        Transform::from_xyz(0.0, 26.0, -45.0).looking_at(Vec3::new(0.0, 2.0, 0.0), Vec3::Y),
    ));
}
#[allow(clippy::too_many_arguments)]
pub fn update_orbit_camera(
    time: Res<Time>,
    app_state: Res<State<AppState>>,
    cfg: Res<GameConfig>,
    net: Res<WorldNetState>,
    settings: Res<RuntimeSettings>,
    input: Res<LocalInputState>,
    mut cam_state: ResMut<OrbitCameraState>,
    mut mouse_motion: EventReader<MouseMotion>,
    mut mouse_wheel: EventReader<MouseWheel>,
    local_q: Query<(&Transform, &DinoVisual), (With<LocalPlayer>, Without<MainCamera>)>,
    mut cam_q: Query<(&mut Transform, &mut Projection), (With<MainCamera>, Without<LocalPlayer>)>,
) {
    let dt = time.delta_secs().min(0.1);
    let Ok((mut cam_tf, mut proj)) = cam_q.get_single_mut() else {
        return;
    };
    // Chế độ Lobby: Camera xoay toàn cảnh quanh bãi cỏ trung tâm & hồ Oasis
    if *app_state.get() == AppState::Lobby {
        mouse_motion.clear();
        mouse_wheel.clear();
        cam_state.lobby_angle += dt * 0.08;
        let r = 68.0;
        let cx = cam_state.lobby_angle.cos() * r;
        let cz = cam_state.lobby_angle.sin() * r;
        let cy = get_mesh_terrain_height(cx as f64, cz as f64, &cfg.world) as f32 + 24.0;
        *cam_tf = Transform::from_xyz(cx, cy, cz).looking_at(Vec3::new(15.0, 2.0, -15.0), Vec3::Y);
        if let Projection::Perspective(ref mut persp) = *proj {
            persp.fov = std::f32::consts::FRAC_PI_4;
        }
        return;
    }
    if !settings.input_blocked_by_ui {
        if input.right_mouse_held {
            let mut delta = Vec2::ZERO;
            for ev in mouse_motion.read() {
                delta += ev.delta;
            }
            const SENS: f32 = 0.0055;
            cam_state.yaw -= delta.x * SENS;
            cam_state.pitch = (cam_state.pitch + delta.y * SENS).clamp(-1.35, 1.32);
        } else {
            mouse_motion.clear();
        }
        for wheel in mouse_wheel.read() {
            cam_state.zoom_dist = (cam_state.zoom_dist - wheel.y * 1.1).clamp(4.0, 34.0);
        }
    } else {
        mouse_motion.clear();
        mouse_wheel.clear();
    }
    let Ok((player_tf, visual)) = local_q.get_single() else {
        return;
    };
    // Tự căn camera về sau lưng khi chạy thẳng và không giữ chuột phải
    let moving_fwd = input.forward && !input.backward && !input.left && !input.right;
    if moving_fwd && !input.right_mouse_held {
        let mut diff = (net.local_rot - cam_state.yaw) % std::f32::consts::TAU;
        if diff > std::f32::consts::PI {
            diff -= std::f32::consts::TAU;
        }
        if diff < -std::f32::consts::PI {
            diff += std::f32::consts::TAU;
        }
        cam_state.yaw += diff * (dt * 1.8).min(1.0);
    }
    // FOV mở rộng nhẹ khi chạy nhanh (tạo cảm giác tốc độ mượt)
    let is_running = visual.desired_anim == AnimState::Run;
    let target_fov = if is_running {
        std::f32::consts::FRAC_PI_4 * 1.13
    } else {
        std::f32::consts::FRAC_PI_4
    };
    cam_state.current_fov += (target_fov - cam_state.current_fov) * (dt * 6.0).min(1.0);
    if let Projection::Perspective(ref mut persp) = *proj {
        if (persp.fov - cam_state.current_fov).abs() > 0.0005 {
            persp.fov = cam_state.current_fov;
        }
    }
    let spec = cfg.get_species(&net.my_model);
    let total_mult = calc_growth_visual_scale(visual.growth) * settings.dino_scale_multiplier;
    let raw_pivot_y =
        player_tf.translation.y + spec.client.look_at_y * total_mult * (1.0 - visual.rest_blend * 0.3) + 0.6;
    if (raw_pivot_y - cam_state.smooth_pivot_y).abs() > 8.0 {
        cam_state.smooth_pivot_y = raw_pivot_y;
    } else {
        cam_state.smooth_pivot_y += (raw_pivot_y - cam_state.smooth_pivot_y) * (dt * 14.0).min(1.0);
    }
    let pivot_y = cam_state.smooth_pivot_y;
    let dist = cam_state.zoom_dist * (0.70 + 0.35 * total_mult);
    let horiz = cam_state.pitch.cos() * dist;
    let cam_x = player_tf.translation.x - cam_state.yaw.sin() * horiz;
    let cam_z = player_tf.translation.z - cam_state.yaw.cos() * horiz;
    let desired_y = pivot_y + cam_state.pitch.sin() * dist;
    let min_y = get_mesh_terrain_height(cam_x as f64, cam_z as f64, &cfg.world) as f32 + 0.9;
    let actual_y = desired_y.max(min_y);
    let sky_tilt = (actual_y - desired_y).max(0.0);
    let target_pos = Vec3::new(cam_x, actual_y, cam_z);
    cam_tf.translation = cam_tf.translation.lerp(target_pos, (dt * 12.0).min(1.0));
    let look_at = Vec3::new(player_tf.translation.x, pivot_y + sky_tilt, player_tf.translation.z);
    cam_tf.look_at(look_at, Vec3::Y);
}
```

### File: `native\src\entities\components.rs` | Size: 3451 bytes | Ext: `.rs` | Mod: 2026-11-27 22:59:48
```rust
use bevy::prelude::*;
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Default)]
pub enum AnimState {
    #[default]
    Idle,
    Walk,
    Run,
    Bite,
    Roar,
    Tail,
    Rest,
}
impl AnimState {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Idle => "idle",
            Self::Walk => "walk",
            Self::Run => "run",
            Self::Bite => "bite",
            Self::Roar => "roar",
            Self::Tail => "tail",
            Self::Rest => "rest",
        }
    }
    pub fn from_str_name(s: &str) -> Self {
        match s.to_ascii_lowercase().as_str() {
            "walk" => Self::Walk,
            "run" => Self::Run,
            "bite" => Self::Bite,
            "roar" => Self::Roar,
            "tail" => Self::Tail,
            "rest" => Self::Rest,
            _ => Self::Idle,
        }
    }
    pub fn is_one_shot(self) -> bool {
        matches!(self, Self::Bite | Self::Roar | Self::Tail)
    }
}
/// Thành phần gốc gắn trên mọi thực thể khủng long (cả người chơi lẫn AI/Remote).
#[derive(Component)]
pub struct DinoVisual {
    pub species_id: String,
    pub growth: f32,
    pub rest_blend: f32,
    pub crouch_blend: f32,
    pub desired_anim: AnimState,
    pub one_shot_left: f32,
    pub anim_speed: f32,
    pub slope_entity: Entity,
    pub holder_entity: Entity,
    pub shadow_entity: Entity,
}
#[derive(Component)]
pub struct DinoSlopePivot;
#[derive(Component)]
pub struct DinoGroundShadow;
/// Node bọc trực tiếp `SceneRoot` của khủng long để chuẩn hóa kích thước, hướng đầu & AnimationPlayer.
#[derive(Component)]
pub struct DinoModelHolder {
    pub species_id: String,
    pub target_size: f32,
    pub explicit_yaw: f32,
    pub base_scale: f32,
    pub base_offset_y: f32,
    pub calibrated: bool,
    pub calibrate_frames: u8,
    pub anim_attached: bool,
    pub active_anim: Option<AnimState>,
    pub anim_player_entity: Option<Entity>,
}
#[derive(Component)]
pub struct LocalPlayer {
    pub move_sync_accum: f32,
    pub idle_heartbeat_accum: f32,
    pub hint_check_accum: f32,
    pub last_sent_x: f64,
    pub last_sent_z: f64,
    pub last_sent_rot: f32,
    pub last_sent_anim: AnimState,
}
#[derive(Component)]
pub struct RemotePlayer {
    pub network_id: String,
    pub was_culled: bool,
}
#[derive(Resource, Default)]
pub struct LocalInputState {
    pub forward: bool,
    pub backward: bool,
    pub left: bool,
    pub right: bool,
    pub sprint: bool,
    pub right_mouse_held: bool,
    pub pending_one_shot: Option<(AnimState, f32)>,
}
impl LocalInputState {
    pub fn clear_movement(&mut self) {
        self.forward = false;
        self.backward = false;
        self.left = false;
        self.right = false;
        self.sprint = false;
    }
}
#[derive(Resource)]
pub struct OrbitCameraState {
    pub yaw: f32,
    pub pitch: f32,
    pub zoom_dist: f32,
    pub lobby_angle: f32,
    pub smooth_pivot_y: f32,
    pub current_fov: f32,
}
impl Default for OrbitCameraState {
    fn default() -> Self {
        Self {
            yaw: 0.0,
            pitch: 0.28,
            zoom_dist: 10.5,
            lobby_angle: 0.0,
            smooth_pivot_y: 0.0,
            current_fov: std::f32::consts::FRAC_PI_4,
        }
    }
}
```

### File: `native\src\entities\mod.rs` | Size: 2349 bytes | Ext: `.rs` | Mod: 2026-11-27 22:20:08
```rust
pub mod animation;
pub mod camera;
pub mod components;
pub mod player_input;
pub mod player_movement;
pub mod remote_sync;
pub mod world_items;
use animation::{
    build_species_anim_graphs, calibrate_dino_models, drive_dino_animations,
    preload_species_gltfs, DinoAnimationRegistry,
};
use bevy::prelude::*;
use camera::{spawn_main_camera, update_orbit_camera};
use components::{LocalInputState, OrbitCameraState};
use player_input::{handle_lobby_quick_join, handle_player_input};
use player_movement::{
    despawn_local_player, init_dino_shared_assets, spawn_local_player, update_local_player_movement,
};
use remote_sync::{sync_remote_entities, RemoteEntityRegistry};
use world_items::{init_world_item_assets, sync_world_items, WorldItemRegistry};
use crate::core::states::AppState;
pub struct EntitiesPlugin;
impl Plugin for EntitiesPlugin {
    fn build(&self, app: &mut App) {
        app.init_resource::<DinoAnimationRegistry>()
            .init_resource::<LocalInputState>()
            .init_resource::<OrbitCameraState>()
            .init_resource::<RemoteEntityRegistry>()
            .init_resource::<WorldItemRegistry>()
            .add_systems(
                Startup,
                (
                    preload_species_gltfs,
                    spawn_main_camera,
                    init_dino_shared_assets,
                    init_world_item_assets,
                ),
            )
            .add_systems(OnEnter(AppState::InGame), spawn_local_player)
            .add_systems(OnExit(AppState::InGame), despawn_local_player)
            .add_systems(
                Update,
                handle_lobby_quick_join.run_if(in_state(AppState::Lobby)),
            )
            .add_systems(
                Update,
                (handle_player_input, update_local_player_movement)
                    .chain()
                    .run_if(in_state(AppState::InGame)),
            )
            .add_systems(
                Update,
                (
                    build_species_anim_graphs,
                    calibrate_dino_models,
                    drive_dino_animations,
                    sync_remote_entities,
                    sync_world_items,
                    update_orbit_camera,
                ),
            );
    }
}
```

### File: `native\src\entities\player_input.rs` | Size: 6565 bytes | Ext: `.rs` | Mod: 2026-11-27 22:20:08
```rust
use super::components::{AnimState, LocalInputState, LocalPlayer};
use crate::core::config::GameConfig;
use crate::core::math_terrain::get_entity_ground_height;
use crate::core::states::{AppState, RuntimeSettings};
use crate::network::bridge::NetworkBridge;
use crate::network::sync::{HudSpecialRequestEvent, WorldNetState};
use bevy::prelude::*;
use std::f32::consts::FRAC_PI_2;
/// Cho phép nhấn Enter khi chưa mở React HUD để vào chơi thử nhanh trên bản Native.
pub fn handle_lobby_quick_join(
    keys: Res<ButtonInput<KeyCode>>,
    bridge: Res<NetworkBridge>,
    mut net: ResMut<WorldNetState>,
    mut next_state: ResMut<NextState<AppState>>,
) {
    if keys.just_pressed(KeyCode::Enter) {
        net.my_id = None;
        net.last_respawn_seq = 0;
        net.telemetry_dirty = true;
        bridge.send_join(&net.my_name, &net.my_model);
        next_state.set(AppState::InGame);
    }
}
#[allow(clippy::too_many_arguments)]
pub fn handle_player_input(
    keys: Res<ButtonInput<KeyCode>>,
    mouse: Res<ButtonInput<MouseButton>>,
    cfg: Res<GameConfig>,
    bridge: Res<NetworkBridge>,
    mut net: ResMut<WorldNetState>,
    mut settings: ResMut<RuntimeSettings>,
    mut input: ResMut<LocalInputState>,
    mut special_evts: EventReader<HudSpecialRequestEvent>,
    mut local_tf_q: Query<&mut Transform, With<LocalPlayer>>,
) {
    input.right_mouse_held = mouse.pressed(MouseButton::Right);
    if settings.input_blocked_by_ui {
        input.clear_movement();
        special_evts.clear();
        return;
    }
    let me = net.local_player().cloned();
    let is_resting = me.as_ref().is_some_and(|p| p.is_resting);
    let rest_unlock_left = me.as_ref().map_or(0.0, |p| p.rest_unlock_left);
    let is_crouching = me.as_ref().is_some_and(|p| p.is_crouching);
    let special_cd = me.as_ref().map_or(0.0, |p| p.special_cd);
    // 1. Các phím tiện ích dùng được cả khi đang nghỉ ngơi
    if keys.just_pressed(KeyCode::KeyH) {
        if !is_resting {
            input.clear_movement();
            bridge.send_toggle_rest();
        } else if rest_unlock_left <= 0.0 {
            bridge.send_toggle_rest();
        }
    }
    if keys.just_pressed(KeyCode::KeyN) {
        settings.night_vision = !settings.night_vision;
        net.telemetry_dirty = true;
    }
    if keys.just_pressed(KeyCode::KeyT) {
        let key = net.my_model.to_lowercase();
        let cur = settings.model_yaw_offsets.get(&key).copied().unwrap_or(0.0);
        let next = (cur + FRAC_PI_2) % std::f32::consts::TAU;
        settings.model_yaw_offsets.insert(key, next);
    }
    if keys.just_pressed(KeyCode::BracketLeft) {
        settings.dino_scale_multiplier = (settings.dino_scale_multiplier - 0.1).clamp(0.3, 2.5);
        net.telemetry_dirty = true;
    }
    if keys.just_pressed(KeyCode::BracketRight) {
        settings.dino_scale_multiplier = (settings.dino_scale_multiplier + 0.1).clamp(0.3, 2.5);
        net.telemetry_dirty = true;
    }
    // 2. Khi đang nghỉ ngơi -> khóa toàn bộ di chuyển & chiến đấu
    if is_resting {
        input.clear_movement();
        special_evts.clear();
        return;
    }
    // 3. Di chuyển WASD / Phím mũi tên + Shift chạy nhanh
    input.forward = keys.pressed(KeyCode::KeyW) || keys.pressed(KeyCode::ArrowUp);
    input.backward = keys.pressed(KeyCode::KeyS) || keys.pressed(KeyCode::ArrowDown);
    input.left = keys.pressed(KeyCode::KeyA) || keys.pressed(KeyCode::ArrowLeft);
    input.right = keys.pressed(KeyCode::KeyD) || keys.pressed(KeyCode::ArrowRight);
    input.sprint = keys.pressed(KeyCode::ShiftLeft) || keys.pressed(KeyCode::ShiftRight);
    // 4. Tấn công cơ bản (Cắn: Space / F / Chuột trái | Quất đuôi: E)
    if keys.just_pressed(KeyCode::Space)
        || keys.just_pressed(KeyCode::KeyF)
        || mouse.just_pressed(MouseButton::Left)
    {
        input.pending_one_shot = Some((AnimState::Bite, 0.55));
        bridge.send_attack("bite");
    }
    if keys.just_pressed(KeyCode::KeyE) {
        input.pending_one_shot = Some((AnimState::Tail, 0.70));
        bridge.send_attack("tail");
    }
    // 5. Kỹ năng đặc trưng [V] (từ phím V hoặc nút HUD)
    let hud_special = special_evts.read().count() > 0;
    if (keys.just_pressed(KeyCode::KeyV) || hud_special) && special_cd <= 0.0 {
        let spec = cfg.get_species(&net.my_model);
        let anim = AnimState::from_str_name(&spec.special.anim);
        input.pending_one_shot = Some((anim, 0.65));
        bridge.send_special();
        // Lướt tiến tức thì cho các loài sát thủ nhanh (khớp dashDist từ species.json)
        if spec.special.dash_dist > 0.0 {
            if let Ok(mut tf) = local_tf_q.get_single_mut() {
                let fx = net.local_rot.sin();
                let fz = net.local_rot.cos();
                let limit = cfg.world.island_limit as f32;
                let nx = (tf.translation.x + fx * spec.special.dash_dist).clamp(-limit, limit);
                let nz = (tf.translation.z + fz * spec.special.dash_dist).clamp(-limit, limit);
                let ny = get_entity_ground_height(nx as f64, nz as f64, &cfg.world) as f32;
                tf.translation = Vec3::new(nx, ny, nz);
                net.local_pos = tf.translation;
            }
        }
    }
    // 6. Tương tác (Ăn/Uống [G]), Rón rén [C], Đánh hơi [Q], 4 kiểu gầm [R / 1-4]
    if keys.just_pressed(KeyCode::KeyG) {
        input.pending_one_shot = Some((AnimState::Bite, 0.50));
        bridge.send_interact();
    }
    if keys.just_pressed(KeyCode::KeyC) {
        bridge.send_crouch(!is_crouching);
    }
    if keys.just_pressed(KeyCode::KeyQ) {
        settings.scent_remaining_sec = 6.5;
        net.telemetry_dirty = true;
    }
    if keys.just_pressed(KeyCode::KeyR) || keys.just_pressed(KeyCode::Digit1) {
        input.pending_one_shot = Some((AnimState::Roar, 0.90));
        bridge.send_roar(1);
    } else if keys.just_pressed(KeyCode::Digit2) {
        input.pending_one_shot = Some((AnimState::Roar, 0.80));
        bridge.send_roar(2);
    } else if keys.just_pressed(KeyCode::Digit3) {
        input.pending_one_shot = Some((AnimState::Roar, 0.90));
        bridge.send_roar(3);
    } else if keys.just_pressed(KeyCode::Digit4) {
        input.pending_one_shot = Some((AnimState::Roar, 0.80));
        bridge.send_roar(4);
    }
}
```

### File: `native\src\entities\player_movement.rs` | Size: 16457 bytes | Ext: `.rs` | Mod: 2026-11-27 23:05:15
```rust
use super::components::{
    AnimState, DinoGroundShadow, DinoModelHolder, DinoSlopePivot, DinoVisual, LocalInputState,
    LocalPlayer, OrbitCameraState,
};
use crate::core::config::GameConfig;
use crate::core::math_terrain::{
    calc_growth_visual_scale, get_entity_ground_height, is_near_water, WorldObstacles,
};
use crate::core::states::RuntimeSettings;
use crate::network::bridge::NetworkBridge;
use crate::network::sync::WorldNetState;
use bevy::pbr::NotShadowCaster;
use bevy::prelude::*;
use std::f32::consts::FRAC_PI_2;
/// Mesh & Material bóng đất dùng chung cho toàn bộ khủng long (tránh rò rỉ VRAM & giữ batching).
#[derive(Resource)]
pub struct DinoSharedAssets {
    pub shadow_mesh: Handle<Mesh>,
    pub shadow_mat: Handle<StandardMaterial>,
}
pub fn init_dino_shared_assets(
    mut commands: Commands,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
) {
    commands.insert_resource(DinoSharedAssets {
        shadow_mesh: meshes.add(Circle::new(1.35)),
        shadow_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.0, 0.0, 0.0, 0.34),
            unlit: true,
            alpha_mode: AlphaMode::Blend,
            ..default()
        }),
    });
}
pub fn spawn_dino_rig(
    commands: &mut Commands,
    cfg: &GameConfig,
    asset_server: &AssetServer,
    shared_assets: &DinoSharedAssets,
    species_id: &str,
    spawn_pos: Vec3,
    yaw: f32,
    growth: f32,
) -> (Entity, DinoVisual) {
    let spec = cfg.get_species(species_id);
    let scene_handle: Handle<Scene> = asset_server.load(spec.asset_path());
    let holder_entity = commands
        .spawn((
            Name::new(format!("DinoHolder_{}", spec.id)),
            DinoModelHolder {
                species_id: spec.id.clone(),
                target_size: spec.client.target_size,
                explicit_yaw: spec.client.rotation_offset,
                base_scale: 1.0,
                base_offset_y: 0.0,
                calibrated: false,
                calibrate_frames: 0,
                anim_attached: false,
                active_anim: None,
                anim_player_entity: None,
            },
            SceneRoot(scene_handle),
            Transform::from_rotation(Quat::from_rotation_y(spec.client.rotation_offset)),
            Visibility::Hidden,
        ))
        .id();
    let shadow_entity = commands
        .spawn((
            Name::new("DinoShadow"),
            DinoGroundShadow,
            Mesh3d(shared_assets.shadow_mesh.clone()),
            MeshMaterial3d(shared_assets.shadow_mat.clone()),
            Transform::from_xyz(0.0, 0.06, 0.0).with_rotation(Quat::from_rotation_x(-FRAC_PI_2)),
            NotShadowCaster,
        ))
        .id();
    let slope_entity = commands
        .spawn((Name::new("DinoSlope"), DinoSlopePivot, Transform::IDENTITY))
        .add_children(&[holder_entity, shadow_entity])
        .id();
    let root_entity = commands
        .spawn((
            Name::new(format!("DinoRoot_{}", spec.id)),
            Transform::from_translation(spawn_pos).with_rotation(Quat::from_rotation_y(yaw)),
            Visibility::Visible,
        ))
        .add_child(slope_entity)
        .id();
    let visual = DinoVisual {
        species_id: spec.id.clone(),
        growth,
        rest_blend: 0.0,
        crouch_blend: 0.0,
        desired_anim: AnimState::Idle,
        one_shot_left: 0.0,
        anim_speed: 1.0,
        slope_entity,
        holder_entity,
        shadow_entity,
    };
    (root_entity, visual)
}
pub fn spawn_local_player(
    mut commands: Commands,
    cfg: Res<GameConfig>,
    asset_server: Res<AssetServer>,
    shared_assets: Res<DinoSharedAssets>,
    mut net: ResMut<WorldNetState>,
    mut cam_state: ResMut<OrbitCameraState>,
) {
    let spec = cfg.get_species(&net.my_model);
    let y = get_entity_ground_height(0.0, 0.0, &cfg.world) as f32;
    let spawn_pos = Vec3::new(0.0, y, 0.0);
    net.local_pos = spawn_pos;
    net.local_rot = 0.0;
    net.local_stamina = 100.0;
    cam_state.zoom_dist = spec.client.cam_distance;
    let (root, visual) = spawn_dino_rig(
        &mut commands,
        &cfg,
        &asset_server,
        &shared_assets,
        &net.my_model,
        spawn_pos,
        0.0,
        0.45,
    );
    commands.entity(root).insert((
        visual,
        LocalPlayer {
            move_sync_accum: 0.0,
            idle_heartbeat_accum: 0.0,
            hint_check_accum: 0.0,
            last_sent_x: 0.0,
            last_sent_z: 0.0,
            last_sent_rot: 0.0,
            last_sent_anim: AnimState::Idle,
        },
    ));
}
pub fn despawn_local_player(
    mut commands: Commands,
    q: Query<Entity, With<LocalPlayer>>,
) {
    for entity in &q {
        commands.entity(entity).despawn_recursive();
    }
}
#[allow(clippy::too_many_arguments)]
pub fn update_local_player_movement(
    time: Res<Time>,
    cfg: Res<GameConfig>,
    obstacles: Res<WorldObstacles>,
    bridge: Res<NetworkBridge>,
    mut net: ResMut<WorldNetState>,
    mut settings: ResMut<RuntimeSettings>,
    mut input: ResMut<LocalInputState>,
    mut player_q: Query<(&mut Transform, &mut DinoVisual, &mut LocalPlayer)>,
    mut slope_q: Query<&mut Transform, (With<DinoSlopePivot>, Without<LocalPlayer>, Without<DinoModelHolder>, Without<DinoGroundShadow>)>,
    mut holder_q: Query<(&mut Transform, &DinoModelHolder), (Without<LocalPlayer>, Without<DinoSlopePivot>, Without<DinoGroundShadow>)>,
    mut shadow_q: Query<&mut Transform, (With<DinoGroundShadow>, Without<LocalPlayer>, Without<DinoSlopePivot>, Without<DinoModelHolder>)>,
) {
    let dt = time.delta_secs().min(0.1);
    if settings.scent_remaining_sec > 0.0 {
        settings.scent_remaining_sec = (settings.scent_remaining_sec - dt).max(0.0);
    }
    let Ok((mut root_tf, mut visual, mut local)) = player_q.get_single_mut() else {
        return;
    };
    let spec = cfg.get_species(&net.my_model);
    let me = net.local_player().cloned();
    // 1. Đồng bộ hồi sinh & hiệu ứng húc văng từ server
    if let Some(ref srv) = me {
        let srv_xz = Vec2::new(srv.x as f32, srv.z as f32);
        let cur_xz = Vec2::new(root_tf.translation.x, root_tf.translation.z);
        let dist = srv_xz.distance(cur_xz);
        let recently_hit = (time.elapsed_secs() - net.last_damaged_elapsed) < 0.5;
        if srv.respawn_seq > net.last_respawn_seq || dist > 26.0 {
            net.last_respawn_seq = srv.respawn_seq;
            let gy = get_entity_ground_height(srv.x, srv.z, &cfg.world) as f32;
            root_tf.translation = Vec3::new(srv.x as f32, gy, srv.z as f32);
        } else if recently_hit && dist > 4.2 {
            let t = (dt * 14.0).min(1.0);
            root_tf.translation.x += (srv.x as f32 - root_tf.translation.x) * t;
            root_tf.translation.z += (srv.z as f32 - root_tf.translation.z) * t;
        }
    }
    let growth = me.as_ref().map_or(0.45, |p| p.growth.max(0.3) as f32);
    let is_resting = me.as_ref().is_some_and(|p| p.is_resting);
    let rest_unlock_left = me.as_ref().map_or(0.0, |p| p.rest_unlock_left);
    let is_crouching = me.as_ref().is_some_and(|p| p.is_crouching);
    let has_bone_break = me.as_ref().is_some_and(|p| p.bone_break > 0.0);
    visual.growth = growth;
    let total_mult = calc_growth_visual_scale(growth) * settings.dino_scale_multiplier;
    // 2. Tính thể lực (Stamina) & Di chuyển
    let moving_fwd = !is_resting && input.forward && !input.backward;
    let moving_back = !is_resting && input.backward && !input.forward;
    let turn_left = !is_resting && input.left && !input.right;
    let turn_right = !is_resting && input.right && !input.left;
    let is_turning = turn_left || turn_right;
    let is_moving = moving_fwd || moving_back;
    let is_sprinting = !is_resting
        && !is_crouching
        && !has_bone_break
        && input.sprint
        && (moving_fwd || is_turning)
        && net.local_stamina > 5.0;
    let near_water = is_near_water(
        root_tf.translation.x as f64,
        root_tf.translation.z as f64,
        &cfg.world,
    );
    let regen_rate = if is_resting {
        38.0
    } else if near_water {
        26.0
    } else {
        14.0
    };
    if is_sprinting {
        net.local_stamina = (net.local_stamina - dt * 20.0).max(0.0);
    } else {
        net.local_stamina = (net.local_stamina + dt * regen_rate).min(100.0);
    }
    if !is_resting {
        let bone_mult = if has_bone_break { 0.45 } else { 1.0 };
        let turn_speed = spec.client.turn_speed * if has_bone_break { 0.70 } else { 1.0 };
        let turn_dir = if moving_back { -1.0 } else { 1.0 };
        if turn_left {
            net.local_rot += turn_speed * dt * turn_dir;
        }
        if turn_right {
            net.local_rot -= turn_speed * dt * turn_dir;
        }
        let fx = net.local_rot.sin();
        let fz = net.local_rot.cos();
        let agility = 1.15 - 0.14 * growth.min(1.25);
        let crouch_mult = if is_crouching { 0.55 } else { 1.0 };
        if moving_fwd {
            let spd = if is_sprinting {
                spec.client.sprint_speed
            } else {
                spec.client.walk_speed
            } * agility
                * crouch_mult
                * bone_mult;
            root_tf.translation.x += fx * spd * dt;
            root_tf.translation.z += fz * spd * dt;
        } else if moving_back {
            let spd = spec.client.back_speed * crouch_mult * bone_mult;
            root_tf.translation.x -= fx * spd * dt;
            root_tf.translation.z -= fz * spd * dt;
        } else if is_turning {
            let spd = if is_sprinting {
                spec.client.sprint_speed
            } else {
                spec.client.walk_speed
            } * 0.65
                * crouch_mult
                * bone_mult;
            root_tf.translation.x += fx * spd * dt;
            root_tf.translation.z += fz * spd * dt;
        }
    }
    // 3. Va chạm 140 tảng đá + bám sát mặt địa hình
    let my_radius = (1.45 * total_mult) as f64;
    let (rx, rz) = obstacles.resolve_collision(
        root_tf.translation.x as f64,
        root_tf.translation.z as f64,
        my_radius,
        cfg.world.island_limit,
    );
    let ry = get_entity_ground_height(rx, rz, &cfg.world);
    root_tf.translation = Vec3::new(rx as f32, ry as f32, rz as f32);
    root_tf.rotation = Quat::from_rotation_y(net.local_rot);
    net.local_pos = root_tf.translation;
    // 4. Tư thế nằm nghỉ / rón rén (giữ thân thú thăng bằng ổn định khi di chuyển, không rung lắc địa hình)
    visual.rest_blend += ((if is_resting { 1.0 } else { 0.0 }) - visual.rest_blend) * (dt * 7.0).min(1.0);
    visual.crouch_blend += ((if !is_resting && is_crouching { 1.0 } else { 0.0 }) - visual.crouch_blend)
        * (dt * 9.0).min(1.0);
    if let Ok(mut slope_tf) = slope_q.get_mut(visual.slope_entity) {
        let target_rot = Quat::from_rotation_x(visual.crouch_blend * 0.09 + visual.rest_blend * 0.05);
        slope_tf.rotation = slope_tf.rotation.slerp(target_rot, (dt * 10.0).min(1.0));
    }
    let user_extra_yaw = settings
        .model_yaw_offsets
        .get(&spec.id.to_lowercase())
        .copied()
        .unwrap_or(0.0);
    let scale_y_mult = 1.0 - visual.rest_blend * 0.24 - visual.crouch_blend * 0.12;
    let drop_y = (visual.rest_blend * 0.36 + visual.crouch_blend * 0.16) * total_mult;
    if let Ok((mut h_tf, holder)) = holder_q.get_mut(visual.holder_entity) {
        let s = holder.base_scale * total_mult;
        h_tf.scale = Vec3::new(s, s * scale_y_mult, s);
        h_tf.translation.y = holder.base_offset_y * total_mult * scale_y_mult - drop_y;
        h_tf.rotation = Quat::from_rotation_y(holder.explicit_yaw + user_extra_yaw);
    }
    if let Ok(mut sh_tf) = shadow_q.get_mut(visual.shadow_entity) {
        let sh = total_mult * (1.0 + visual.rest_blend * 0.18);
        if (sh_tf.scale.x - sh).abs() > 0.002 {
            sh_tf.scale = Vec3::new(sh, sh, 1.0);
        }
    }
    // 5. Chọn Animation (One-shot > Rest > Locomotion > Idle)
    if let Some((one_shot, dur)) = input.pending_one_shot.take() {
        if !is_resting {
            visual.desired_anim = one_shot;
            visual.one_shot_left = dur;
            visual.anim_speed = 1.0;
        }
    }
    if is_resting {
        visual.one_shot_left = 0.0;
        visual.desired_anim = AnimState::Rest;
        visual.anim_speed = 0.4;
    } else if visual.one_shot_left > 0.0 {
        visual.one_shot_left = (visual.one_shot_left - dt).max(0.0);
    } else {
        visual.desired_anim = if is_moving || is_turning {
            if is_sprinting {
                AnimState::Run
            } else {
                AnimState::Walk
            }
        } else {
            AnimState::Idle
        };
        visual.anim_speed = match visual.desired_anim {
            AnimState::Walk | AnimState::Run => {
                if has_bone_break {
                    0.52
                } else if is_crouching {
                    0.65
                } else if moving_back {
                    0.80
                } else if is_sprinting {
                    1.25
                } else {
                    1.0
                }
            }
            _ => 1.0,
        };
    }
    // 6. Gợi ý hành động (4Hz) đẩy sang HUD
    local.hint_check_accum += dt;
    if local.hint_check_accum >= 0.25 {
        local.hint_check_accum = 0.0;
        let next_hint = if is_resting {
            if rest_unlock_left > 0.0 {
                Some(format!(
                    "💤 Đang nghỉ ngơi (+20 HP/s) — Mở khóa đứng dậy sau {:.1}s",
                    rest_unlock_left
                ))
            } else {
                Some("💤 Đang nghỉ ngơi (+20 HP/s) — Bấm [H] để đứng dậy".to_string())
            }
        } else if near_water && me.as_ref().map_or(true, |p| p.thirst < 99.0) {
            Some("💧 Bấm [G] để Uống nước (+Khát & Cầm máu)".to_string())
        } else {
            let desired_food = if spec.is_carnivore() { "meat" } else { "plant" };
            let near_food = net.foods.values().any(|f| {
                f.food_type == desired_food
                    && f.amount > 0
                    && ((f.x - rx).hypot(f.z - rz) < 8.0)
            });
            if near_food {
                if desired_food == "meat" {
                    Some("🥩 Bấm [G] để Ăn thịt (+Máu & +11% Trưởng thành)".to_string())
                } else {
                    Some("🌿 Bấm [G] để Ăn bụi quả (+Máu & +11% Trưởng thành)".to_string())
                }
            } else {
                None
            }
        };
        if net.action_hint != next_hint {
            net.action_hint = next_hint;
            net.telemetry_dirty = true;
        }
    }
    // 7. Tự gỡ điểm ghim bản đồ khi đã tới gần (< 6m)
    if let Some(wp) = settings.map_waypoint {
        let d_sq = Vec2::new(root_tf.translation.x, root_tf.translation.z).distance_squared(wp);
        if d_sq < 36.0 {
            settings.map_waypoint = None;
            net.telemetry_dirty = true;
        }
    }
    // 8. Đồng bộ vị trí lên Server Go: 20Hz khi thay đổi vị trí/góc/anim, 4Hz heartbeat khi đứng yên
    local.move_sync_accum += dt;
    local.idle_heartbeat_accum += dt;
    if !is_resting && local.move_sync_accum >= 0.05 {
        let pos_changed = (rx - local.last_sent_x).abs() > 0.015
            || (rz - local.last_sent_z).abs() > 0.015
            || (net.local_rot - local.last_sent_rot).abs() > 0.005
            || visual.desired_anim != local.last_sent_anim;
        if pos_changed || local.idle_heartbeat_accum >= 0.25 {
            local.move_sync_accum -= 0.05;
            if local.move_sync_accum > 0.05 {
                local.move_sync_accum = 0.0;
            }
            local.idle_heartbeat_accum = 0.0;
            local.last_sent_x = rx;
            local.last_sent_z = rz;
            local.last_sent_rot = net.local_rot;
            local.last_sent_anim = visual.desired_anim;
            bridge.send_move(
                rx,
                ry,
                rz,
                net.local_rot as f64,
                visual.desired_anim.as_str(),
            );
        }
    }
}
```

### File: `native\src\entities\remote_sync.rs` | Size: 7307 bytes | Ext: `.rs` | Mod: 2026-11-27 22:56:02
```rust
use super::components::{
    AnimState, DinoGroundShadow, DinoModelHolder, DinoSlopePivot, DinoVisual, LocalPlayer,
    RemotePlayer,
};
use super::player_movement::{spawn_dino_rig, DinoSharedAssets};
use crate::core::config::GameConfig;
use crate::core::math_terrain::{calc_growth_visual_scale, get_entity_ground_height};
use crate::core::states::RuntimeSettings;
use crate::network::sync::WorldNetState;
use bevy::prelude::*;
use std::collections::HashMap;
#[derive(Resource, Default)]
pub struct RemoteEntityRegistry {
    /// network_id -> (root_entity, species_id)
    pub entries: HashMap<String, (Entity, String)>,
}
#[allow(clippy::too_many_arguments)]
pub fn sync_remote_entities(
    mut commands: Commands,
    time: Res<Time>,
    cfg: Res<GameConfig>,
    mut net: ResMut<WorldNetState>,
    settings: Res<RuntimeSettings>,
    asset_server: Res<AssetServer>,
    shared_assets: Res<DinoSharedAssets>,
    mut registry: ResMut<RemoteEntityRegistry>,
    mut remote_q: Query<
        (&mut Transform, &mut Visibility, &mut DinoVisual, &mut RemotePlayer),
        (Without<LocalPlayer>, Without<DinoSlopePivot>, Without<DinoModelHolder>, Without<DinoGroundShadow>),
    >,
    mut slope_q: Query<
        &mut Transform,
        (With<DinoSlopePivot>, Without<RemotePlayer>, Without<LocalPlayer>, Without<DinoModelHolder>, Without<DinoGroundShadow>),
    >,
    mut holder_q: Query<
        (&mut Transform, &DinoModelHolder),
        (Without<RemotePlayer>, Without<LocalPlayer>, Without<DinoSlopePivot>, Without<DinoGroundShadow>),
    >,
    mut shadow_q: Query<
        &mut Transform,
        (With<DinoGroundShadow>, Without<RemotePlayer>, Without<LocalPlayer>, Without<DinoSlopePivot>, Without<DinoModelHolder>),
    >,
) {
    let dt = time.delta_secs().min(0.1);
    if net.players_dirty {
        net.players_dirty = false;
        let my_id = net.my_id.as_deref();
        // 1. Gỡ các entity đã rời phòng hoặc đổi loài
        let stale_ids: Vec<String> = registry
            .entries
            .iter()
            .filter(|(id, (_, model))| {
                if Some(id.as_str()) == my_id {
                    return true;
                }
                match net.players.get(*id) {
                    None => true,
                    Some(p) => !p.model.eq_ignore_ascii_case(model),
                }
            })
            .map(|(id, _)| id.clone())
            .collect();
        for id in stale_ids {
            if let Some((entity, _)) = registry.entries.remove(&id) {
                commands.entity(entity).despawn_recursive();
            }
        }
        // 2. Spawn các người chơi khác & AI Bot mới xuất hiện
        for (id, p) in &net.players {
            if Some(id.as_str()) == my_id || registry.entries.contains_key(id) {
                continue;
            }
            let y = get_entity_ground_height(p.x, p.z, &cfg.world) as f32;
            let growth = if p.growth > 0.0 { p.growth as f32 } else { 0.9 };
            let (root, visual) = spawn_dino_rig(
                &mut commands,
                &cfg,
                &asset_server,
                &shared_assets,
                &p.model,
                Vec3::new(p.x as f32, y, p.z as f32),
                p.rot as f32,
                growth,
            );
            commands.entity(root).insert((
                visual,
                RemotePlayer {
                    network_id: id.clone(),
                    was_culled: false,
                },
            ));
            registry.entries.insert(id.clone(), (root, p.model.clone()));
        }
    }
    // 3. Nội suy chuyển động + Distance Culling (> 150m, đồng đội > 280m)
    let my_pack = net.local_player().map(|p| p.pack_id.as_str()).unwrap_or("");
    let me_xz = Vec2::new(net.local_pos.x, net.local_pos.z);
    for (mut root_tf, mut vis, mut visual, mut remote) in &mut remote_q {
        let Some(p) = net.players.get(&remote.network_id) else {
            continue;
        };
        let target_xz = Vec2::new(p.x as f32, p.z as f32);
        let dist_sq = target_xz.distance_squared(me_xz);
        let is_packmate = !p.is_ai && !my_pack.is_empty() && p.pack_id == my_pack;
        let cull_dist = if is_packmate { 280.0 } else { 150.0 };
        if dist_sq > cull_dist * cull_dist {
            if *vis != Visibility::Hidden {
                *vis = Visibility::Hidden;
            }
            remote.was_culled = true;
            continue;
        }
        if *vis != Visibility::Visible {
            *vis = Visibility::Visible;
        }
        let (nx, nz) = if remote.was_culled {
            remote.was_culled = false;
            (p.x as f32, p.z as f32)
        } else {
            let t = (dt * 12.0).min(1.0);
            (
                root_tf.translation.x + (p.x as f32 - root_tf.translation.x) * t,
                root_tf.translation.z + (p.z as f32 - root_tf.translation.z) * t,
            )
        };
        let ny = get_entity_ground_height(nx as f64, nz as f64, &cfg.world) as f32;
        root_tf.translation = Vec3::new(nx, ny, nz);
        let target_rot = Quat::from_rotation_y(p.rot as f32);
        root_tf.rotation = root_tf.rotation.slerp(target_rot, (dt * 10.0).min(1.0));
        let growth = if p.growth > 0.0 { p.growth as f32 } else { 0.9 };
        visual.growth = growth;
        let visual_mult = calc_growth_visual_scale(growth) * settings.dino_scale_multiplier;
        visual.rest_blend +=
            ((if p.is_resting { 1.0 } else { 0.0 }) - visual.rest_blend) * (dt * 7.0).min(1.0);
        visual.crouch_blend += ((if !p.is_resting && p.is_crouching { 1.0 } else { 0.0 })
            - visual.crouch_blend)
            * (dt * 9.0).min(1.0);
        if dist_sq < 95.0 * 95.0 {
            if let Ok(mut slope_tf) = slope_q.get_mut(visual.slope_entity) {
                let target_slope =
                    Quat::from_rotation_x(visual.crouch_blend * 0.09 + visual.rest_blend * 0.05);
                slope_tf.rotation = slope_tf.rotation.slerp(target_slope, (dt * 10.0).min(1.0));
            }
        }
        let extra_yaw = settings
            .model_yaw_offsets
            .get(&visual.species_id.to_lowercase())
            .copied()
            .unwrap_or(0.0);
        let scale_y_mult = 1.0 - visual.rest_blend * 0.24 - visual.crouch_blend * 0.12;
        let drop_y = (visual.rest_blend * 0.36 + visual.crouch_blend * 0.16) * visual_mult;
        if let Ok((mut h_tf, holder)) = holder_q.get_mut(visual.holder_entity) {
            let s = holder.base_scale * visual_mult;
            h_tf.scale = Vec3::new(s, s * scale_y_mult, s);
            h_tf.translation.y = holder.base_offset_y * visual_mult * scale_y_mult - drop_y;
            h_tf.rotation = Quat::from_rotation_y(holder.explicit_yaw + extra_yaw);
        }
        if let Ok(mut sh_tf) = shadow_q.get_mut(visual.shadow_entity) {
            if (sh_tf.scale.x - visual_mult).abs() > 0.002 {
                sh_tf.scale = Vec3::new(visual_mult, visual_mult, 1.0);
            }
        }
        visual.desired_anim = if p.is_resting {
            AnimState::Rest
        } else {
            AnimState::from_str_name(&p.anim)
        };
        visual.anim_speed = if p.is_resting { 0.4 } else { 1.0 };
    }
}
```

### File: `native\src\entities\world_items.rs` | Size: 11875 bytes | Ext: `.rs` | Mod: 2026-11-27 23:05:16
```rust
use crate::core::config::GameConfig;
use crate::core::math_terrain::get_mesh_terrain_height;
use crate::core::states::RuntimeSettings;
use crate::network::sync::WorldNetState;
use crate::world::foliage::{CullTier, DistanceCulled};
use crate::world::material_fix::SceneMaterialPolicy;
use bevy::pbr::NotShadowCaster;
use bevy::prelude::*;
use std::collections::{HashMap, HashSet};
use std::f32::consts::FRAC_PI_2;
#[derive(Resource)]
pub struct WorldItemAssets {
    pub meat_mesh: Handle<Mesh>,
    pub meat_mat: Handle<StandardMaterial>,
    pub bone_mesh: Handle<Mesh>,
    pub bone_mat: Handle<StandardMaterial>,
    pub plant_fern_scene: Handle<Scene>,
    pub berry_mesh: Handle<Mesh>,
    pub berry_mat: Handle<StandardMaterial>,
    pub blood_mesh: Handle<Mesh>,
    pub blood_mat: Handle<StandardMaterial>,
    pub waypoint_pillar_mesh: Handle<Mesh>,
    pub waypoint_pillar_mat: Handle<StandardMaterial>,
    pub waypoint_ring_mesh: Handle<Mesh>,
    pub waypoint_ring_mat: Handle<StandardMaterial>,
}
#[derive(Resource, Default)]
pub struct WorldItemRegistry {
    pub foods: HashMap<String, Entity>,
    pub bloods: HashMap<String, Entity>,
    pub waypoint_root: Option<Entity>,
}
#[derive(Component)]
pub struct WaypointRing;
pub fn init_world_item_assets(
    mut commands: Commands,
    cfg: Res<GameConfig>,
    asset_server: Res<AssetServer>,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
) {
    commands.insert_resource(WorldItemAssets {
        meat_mesh: meshes.add(Sphere::new(0.78)),
        meat_mat: materials.add(StandardMaterial {
            base_color: Color::srgb(0.68, 0.10, 0.11),
            perceptual_roughness: 0.55,
            reflectance: 0.35,
            ..default()
        }),
        bone_mesh: meshes.add(Cylinder::new(0.14, 1.85)),
        bone_mat: materials.add(StandardMaterial {
            base_color: Color::srgb(0.92, 0.89, 0.81),
            perceptual_roughness: 0.78,
            ..default()
        }),
        plant_fern_scene: asset_server.load(format!("{}#Scene0", cfg.env.fern)),
        berry_mesh: meshes.add(Sphere::new(0.18)),
        berry_mat: materials.add(StandardMaterial {
            base_color: Color::srgb(0.92, 0.22, 0.28),
            emissive: LinearRgba::rgb(0.28, 0.04, 0.05),
            perceptual_roughness: 0.32,
            ..default()
        }),
        blood_mesh: meshes.add(Circle::new(0.72)),
        blood_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.60, 0.08, 0.08, 0.80),
            unlit: true,
            alpha_mode: AlphaMode::Blend,
            ..default()
        }),
        waypoint_pillar_mesh: meshes.add(Cylinder::new(0.65, 84.0)),
        waypoint_pillar_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.98, 0.80, 0.08, 0.34),
            emissive: LinearRgba::rgb(0.9, 0.7, 0.1),
            unlit: true,
            alpha_mode: AlphaMode::Blend,
            ..default()
        }),
        waypoint_ring_mesh: meshes.add(Annulus::new(2.1, 2.9)),
        waypoint_ring_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.99, 0.88, 0.28, 0.88),
            emissive: LinearRgba::rgb(1.0, 0.85, 0.2),
            unlit: true,
            alpha_mode: AlphaMode::Blend,
            double_sided: true,
            cull_mode: None,
            ..default()
        }),
    });
}
fn spawn_meat_carcass(
    commands: &mut Commands,
    assets: &WorldItemAssets,
    id: &str,
    x: f32,
    y: f32,
    z: f32,
    ratio: f32,
) -> Entity {
    let chunk_main = commands
        .spawn((
            Mesh3d(assets.meat_mesh.clone()),
            MeshMaterial3d(assets.meat_mat.clone()),
            Transform::from_xyz(0.0, 0.35, 0.0).with_scale(Vec3::new(1.25, 0.65, 0.95)),
            NotShadowCaster,
        ))
        .id();
    let chunk_side = commands
        .spawn((
            Mesh3d(assets.meat_mesh.clone()),
            MeshMaterial3d(assets.meat_mat.clone()),
            Transform::from_xyz(0.55, 0.24, 0.28).with_scale(Vec3::new(0.75, 0.50, 0.65)),
            NotShadowCaster,
        ))
        .id();
    let bone = commands
        .spawn((
            Mesh3d(assets.bone_mesh.clone()),
            MeshMaterial3d(assets.bone_mat.clone()),
            Transform::from_xyz(-0.15, 0.42, 0.0)
                .with_rotation(Quat::from_euler(EulerRot::XYZ, 0.3, 0.4, FRAC_PI_2)),
            NotShadowCaster,
        ))
        .id();
    commands
        .spawn((
            Name::new(format!("Food_{id}")),
            DistanceCulled {
                world_xz: Vec2::new(x, z),
                tier: CullTier::Item,
                extra_radius: 8.0,
                density_rank: 0.0,
            },
            Transform::from_xyz(x, y, z).with_scale(Vec3::splat(ratio)),
            Visibility::Visible,
        ))
        .add_children(&[chunk_main, chunk_side, bone])
        .id()
}
fn spawn_berry_bush(
    commands: &mut Commands,
    assets: &WorldItemAssets,
    id: &str,
    x: f32,
    y: f32,
    z: f32,
    ratio: f32,
) -> Entity {
    let fern = commands
        .spawn((
            SceneRoot(assets.plant_fern_scene.clone()),
            SceneMaterialPolicy::foliage_ground(),
            Transform::from_xyz(0.0, -0.05, 0.0).with_scale(Vec3::splat(2.1)),
        ))
        .id();
    let berry_offsets = [
        Vec3::new(0.32, 0.72, 0.18),
        Vec3::new(-0.28, 0.68, 0.25),
        Vec3::new(0.08, 0.85, -0.24),
        Vec3::new(-0.18, 0.62, -0.32),
    ];
    let mut children = Vec::with_capacity(5);
    children.push(fern);
    for off in berry_offsets {
        let b = commands
            .spawn((
                Mesh3d(assets.berry_mesh.clone()),
                MeshMaterial3d(assets.berry_mat.clone()),
                Transform::from_translation(off),
                NotShadowCaster,
            ))
            .id();
        children.push(b);
    }
    commands
        .spawn((
            Name::new(format!("Food_{id}")),
            DistanceCulled {
                world_xz: Vec2::new(x, z),
                tier: CullTier::Item,
                extra_radius: 8.0,
                density_rank: 0.0,
            },
            Transform::from_xyz(x, y, z).with_scale(Vec3::splat(ratio)),
            Visibility::Visible,
        ))
        .add_children(&children)
        .id()
}
#[allow(clippy::too_many_arguments)]
pub fn sync_world_items(
    mut commands: Commands,
    time: Res<Time>,
    cfg: Res<GameConfig>,
    mut net: ResMut<WorldNetState>,
    settings: Res<RuntimeSettings>,
    assets: Res<WorldItemAssets>,
    mut registry: ResMut<WorldItemRegistry>,
    mut tf_q: Query<&mut Transform, Without<WaypointRing>>,
    mut ring_q: Query<&mut Transform, With<WaypointRing>>,
) {
    // 1. Thức ăn (chỉ diff khi server vừa gửi foods mới)
    if net.foods_dirty {
        net.foods_dirty = false;
        let dead_foods: Vec<String> = registry
            .foods
            .keys()
            .filter(|id| !net.foods.contains_key(*id))
            .cloned()
            .collect();
        for id in dead_foods {
            if let Some(e) = registry.foods.remove(&id) {
                commands.entity(e).despawn_recursive();
            }
        }
        for (id, f) in &net.foods {
            let ratio = (f.amount as f32 / f.max_amount.max(1) as f32).max(0.25);
            if let Some(&entity) = registry.foods.get(id) {
                if let Ok(mut tf) = tf_q.get_mut(entity) {
                    if (tf.scale.x - ratio).abs() > 0.01 {
                        tf.scale = Vec3::splat(ratio);
                    }
                }
            } else {
                let y = get_mesh_terrain_height(f.x, f.z, &cfg.world) as f32;
                let entity = if f.food_type == "meat" {
                    spawn_meat_carcass(&mut commands, &assets, id, f.x as f32, y, f.z as f32, ratio)
                } else {
                    spawn_berry_bush(&mut commands, &assets, id, f.x as f32, y, f.z as f32, ratio)
                };
                registry.foods.insert(id.clone(), entity);
            }
        }
    }
    // 2. Vệt máu truy dấu dưới đất (chỉ diff khi có cập nhật từ server)
    if net.blood_dirty {
        net.blood_dirty = false;
        let active_blood: HashSet<&str> = net.blood_trails.iter().map(|b| b.id.as_str()).collect();
        let dead_blood: Vec<String> = registry
            .bloods
            .keys()
            .filter(|id| !active_blood.contains(id.as_str()))
            .cloned()
            .collect();
        for id in dead_blood {
            if let Some(e) = registry.bloods.remove(&id) {
                commands.entity(e).despawn_recursive();
            }
        }
        for bt in &net.blood_trails {
            if registry.bloods.contains_key(&bt.id) {
                continue;
            }
            let y = get_mesh_terrain_height(bt.x, bt.z, &cfg.world) as f32 + 0.08;
            let entity = commands
                .spawn((
                    Name::new("BloodDecal"),
                    Mesh3d(assets.blood_mesh.clone()),
                    MeshMaterial3d(assets.blood_mat.clone()),
                    DistanceCulled {
                        world_xz: Vec2::new(bt.x as f32, bt.z as f32),
                        tier: CullTier::Item,
                        extra_radius: 4.0,
                        density_rank: 0.0,
                    },
                    Transform::from_xyz(bt.x as f32, y, bt.z as f32)
                        .with_rotation(Quat::from_rotation_x(-FRAC_PI_2)),
                    NotShadowCaster,
                ))
                .id();
            registry.bloods.insert(bt.id.clone(), entity);
        }
    }
    // 3. Cột sáng điểm ghim Bản đồ toàn đảo (Waypoint)
    match settings.map_waypoint {
        Some(wp) => {
            let y = get_mesh_terrain_height(wp.x as f64, wp.y as f64, &cfg.world) as f32;
            if let Some(root) = registry.waypoint_root {
                if let Ok(mut tf) = tf_q.get_mut(root) {
                    if (tf.translation.x - wp.x).abs() > 0.05 || (tf.translation.z - wp.y).abs() > 0.05 {
                        tf.translation = Vec3::new(wp.x, y, wp.y);
                    }
                }
            } else {
                let pillar = commands
                    .spawn((
                        Mesh3d(assets.waypoint_pillar_mesh.clone()),
                        MeshMaterial3d(assets.waypoint_pillar_mat.clone()),
                        Transform::from_xyz(0.0, 42.0, 0.0),
                        NotShadowCaster,
                    ))
                    .id();
                let ring = commands
                    .spawn((
                        WaypointRing,
                        Mesh3d(assets.waypoint_ring_mesh.clone()),
                        MeshMaterial3d(assets.waypoint_ring_mat.clone()),
                        Transform::from_xyz(0.0, 0.45, 0.0)
                            .with_rotation(Quat::from_rotation_x(-FRAC_PI_2)),
                        NotShadowCaster,
                    ))
                    .id();
                let root = commands
                    .spawn((
                        Name::new("MapWaypointBeacon"),
                        Transform::from_xyz(wp.x, y, wp.y),
                        Visibility::Visible,
                    ))
                    .add_children(&[pillar, ring])
                    .id();
                registry.waypoint_root = Some(root);
            }
            for mut r_tf in &mut ring_q {
                r_tf.rotate_y(time.delta_secs() * 1.8);
            }
        }
        None => {
            if let Some(root) = registry.waypoint_root.take() {
                commands.entity(root).despawn_recursive();
            }
        }
    }
}
```

### File: `native\src\main.rs` | Size: 2170 bytes | Ext: `.rs` | Mod: 2026-11-27 22:53:21
```rust
mod core;
mod entities;
mod network;
mod ui_fallback;
mod vfx;
mod world;
use bevy::asset::AssetMetaCheck;
use bevy::diagnostic::FrameTimeDiagnosticsPlugin;
use bevy::pbr::DirectionalLightShadowMap;
use bevy::prelude::*;
use bevy::window::{PresentMode, WindowResolution};
use std::path::Path;
use core::CorePlugin;
use entities::EntitiesPlugin;
use network::NetworkPlugin;
use ui_fallback::UiFallbackPlugin;
use vfx::VfxPlugin;
use world::WorldPlugin;
fn resolve_assets_dir() -> String {
    if let Ok(custom) = std::env::var("DINO_ASSETS_DIR") {
        if Path::new(&custom).is_dir() {
            return custom;
        }
    }
    let candidates = [
        "client/public",
        "../../client/public",
        "../client/public",
        "public",
        "../../public",
        "../public",
    ];
    for c in candidates {
        if Path::new(c).is_dir() {
            return c.to_string();
        }
    }
    "../../client/public".to_string()
}
fn main() {
    let assets_dir = resolve_assets_dir();
    App::new()
        .insert_resource(ClearColor(Color::srgb(0.45, 0.61, 0.70)))
        .insert_resource(DirectionalLightShadowMap { size: 1024 })
        .add_plugins(
            DefaultPlugins
                .set(AssetPlugin {
                    file_path: assets_dir,
                    meta_check: AssetMetaCheck::Never,
                    ..default()
                })
                .set(WindowPlugin {
                    primary_window: Some(Window {
                        title: "Dino Isle — Native 3D Engine (Bevy 0.15)".to_string(),
                        resolution: WindowResolution::new(1280.0, 720.0),
                        present_mode: PresentMode::AutoVsync,
                        ..default()
                    }),
                    ..default()
                }),
        )
        .add_plugins((
            FrameTimeDiagnosticsPlugin::default(),
            CorePlugin,
            NetworkPlugin,
            WorldPlugin,
            EntitiesPlugin,
            VfxPlugin,
            UiFallbackPlugin,
        ))
        .run();
}
```

### File: `native\src\network\bridge.rs` | Size: 18428 bytes | Ext: `.rs` | Mod: 2026-11-27 22:20:09
```rust
use super::protocol::{build_outbound_json, HudCommand, LocalTelemetryMsg, ServerMessage};
use bevy::prelude::*;
use crossbeam_channel::{bounded, Receiver, Sender};
use std::io::ErrorKind;
use std::net::{TcpListener, TcpStream};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
use std::thread;
use std::time::{Duration, Instant};
use tungstenite::stream::MaybeTlsStream;
use tungstenite::{accept, connect, Error as WsError, Message, WebSocket};
#[derive(Debug)]
pub enum BridgeServerEvent {
    Connected,
    Disconnected,
    Message(ServerMessage),
}
#[derive(Debug)]
enum IpcOutbound {
    ServerRaw(String),
    Telemetry(String),
    ResetSession,
}
#[derive(Resource)]
pub struct NetworkBridge {
    to_server_tx: Sender<String>,
    pub from_server_rx: Receiver<BridgeServerEvent>,
    to_hud_tx: Sender<IpcOutbound>,
    pub from_hud_rx: Receiver<HudCommand>,
    hud_clients: Arc<AtomicUsize>,
}
impl NetworkBridge {
    pub fn start(server_url: String, ipc_bind_addr: String) -> Self {
        let (to_server_tx, to_server_rx) = bounded::<String>(256);
        let (from_server_tx, from_server_rx) = bounded::<BridgeServerEvent>(256);
        let (to_hud_tx, to_hud_rx) = bounded::<IpcOutbound>(512);
        let (from_hud_tx, from_hud_rx) = bounded::<HudCommand>(128);
        let hud_clients = Arc::new(AtomicUsize::new(0));
        let hud_forward_tx = to_hud_tx.clone();
        thread::Builder::new()
            .name("dino-go-ws".into())
            .spawn(move || {
                run_server_ws_loop(server_url, to_server_rx, from_server_tx, hud_forward_tx);
            })
            .expect("Failed to spawn Go WebSocket thread");
        let hud_clients_ipc = Arc::clone(&hud_clients);
        thread::Builder::new()
            .name("dino-ipc-ws".into())
            .spawn(move || {
                run_ipc_ws_loop(ipc_bind_addr, to_hud_rx, from_hud_tx, hud_clients_ipc);
            })
            .expect("Failed to spawn IPC WebSocket thread");
        Self {
            to_server_tx,
            from_server_rx,
            to_hud_tx,
            from_hud_rx,
            hud_clients,
        }
    }
    pub fn hud_client_count(&self) -> usize {
        self.hud_clients.load(Ordering::Relaxed)
    }
    pub fn reset_ipc_session(&self) {
        let _ = self.to_hud_tx.try_send(IpcOutbound::ResetSession);
    }
    pub fn send_raw_server(&self, json: String) {
        let _ = self.to_server_tx.try_send(json);
    }
    pub fn send_join(&self, name: &str, model: &str) {
        self.send_raw_server(build_outbound_json(
            "JOIN",
            serde_json::json!({ "name": name, "model": model }),
        ));
    }
    pub fn send_leave(&self) {
        self.send_raw_server(build_outbound_json("LEAVE", serde_json::json!({})));
    }
    pub fn send_move(&self, x: f64, y: f64, z: f64, rotation: f64, anim_state: &str) {
        self.send_raw_server(build_outbound_json(
            "MOVE",
            serde_json::json!({
                "x": (x * 100.0).round() / 100.0,
                "y": (y * 100.0).round() / 100.0,
                "z": (z * 100.0).round() / 100.0,
                "rotation": (rotation * 1000.0).round() / 1000.0,
                "animState": anim_state,
            }),
        ));
    }
    pub fn send_attack(&self, attack_type: &str) {
        self.send_raw_server(build_outbound_json(
            "ATTACK",
            serde_json::json!({ "attackType": attack_type }),
        ));
    }
    pub fn send_special(&self) {
        self.send_raw_server(build_outbound_json("SPECIAL", serde_json::json!({})));
    }
    pub fn send_interact(&self) {
        self.send_raw_server(build_outbound_json("INTERACT", serde_json::json!({})));
    }
    pub fn send_toggle_rest(&self) {
        self.send_raw_server(build_outbound_json("REST", serde_json::json!({})));
    }
    pub fn send_crouch(&self, crouching: bool) {
        self.send_raw_server(build_outbound_json(
            "CROUCH",
            serde_json::json!({ "crouching": crouching }),
        ));
    }
    pub fn send_roar(&self, call_type: i32) {
        self.send_raw_server(build_outbound_json(
            "ROAR",
            serde_json::json!({ "callType": call_type }),
        ));
    }
    pub fn send_chat(&self, text: &str) {
        self.send_raw_server(build_outbound_json("CHAT", serde_json::json!({ "text": text })));
    }
    pub fn send_pack_invite(&self, target_id: &str) {
        self.send_raw_server(build_outbound_json(
            "PACK_INVITE",
            serde_json::json!({ "targetId": target_id }),
        ));
    }
    pub fn send_pack_accept(&self) {
        self.send_raw_server(build_outbound_json("PACK_ACCEPT", serde_json::json!({})));
    }
    pub fn send_pack_leave(&self) {
        self.send_raw_server(build_outbound_json("PACK_LEAVE", serde_json::json!({})));
    }
    pub fn send_hud_telemetry(&self, msg: &LocalTelemetryMsg) {
        if let Ok(json) = serde_json::to_string(msg) {
            let _ = self.to_hud_tx.try_send(IpcOutbound::Telemetry(json));
        }
    }
}
fn run_server_ws_loop(
    server_url: String,
    to_server_rx: Receiver<String>,
    from_server_tx: Sender<BridgeServerEvent>,
    to_hud_tx: Sender<IpcOutbound>,
) {
    loop {
        match connect(&server_url) {
            Ok((mut ws, _)) => {
                if let MaybeTlsStream::Plain(stream) = ws.get_mut() {
                    let _ = stream.set_nonblocking(true);
                    let _ = stream.set_nodelay(true);
                }
                let _ = from_server_tx.try_send(BridgeServerEvent::Connected);
                info!("[Bridge] Connected to Go server: {}", server_url);
                let mut last_ping = Instant::now();
                loop {
                    let mut did_work = false;
                    let mut disconnected = false;
                    // Đẩy nốt frame còn kẹt trong write buffer (nếu lần trước gặp WouldBlock)
                    if let Err(err) = ws.flush() {
                        if !is_would_block(&err) {
                            warn!("[Bridge] Server flush error: {}", err);
                            break;
                        }
                    }
                    // 1. Gửi các gói tin chờ từ Bevy/HUD lên Go Server
                    while let Ok(raw) = to_server_rx.try_recv() {
                        did_work = true;
                        if let Err(err) = ws.send(Message::Text(raw.into())) {
                            if !is_would_block(&err) {
                                warn!("[Bridge] Server write error: {}", err);
                                disconnected = true;
                                break;
                            }
                        }
                    }
                    if disconnected {
                        break;
                    }
                    // 2. Đọc gói tin INIT / SYNC từ Go Server
                    loop {
                        match ws.read() {
                            Ok(Message::Text(txt)) => {
                                did_work = true;
                                let raw: &str = txt.as_ref();
                                let _ = to_hud_tx.try_send(IpcOutbound::ServerRaw(raw.to_string()));
                                if let Ok(parsed) = serde_json::from_str::<ServerMessage>(raw) {
                                    let _ = from_server_tx
                                        .try_send(BridgeServerEvent::Message(parsed));
                                }
                            }
                            Ok(Message::Ping(p)) => {
                                did_work = true;
                                if let Err(err) = ws.send(Message::Pong(p)) {
                                    if !is_would_block(&err) {
                                        disconnected = true;
                                        break;
                                    }
                                }
                            }
                            Ok(Message::Close(_)) => {
                                disconnected = true;
                                break;
                            }
                            Ok(_) => {}
                            Err(err) if is_would_block(&err) => break,
                            Err(err) => {
                                warn!("[Bridge] Server read error: {}", err);
                                disconnected = true;
                                break;
                            }
                        }
                    }
                    if disconnected {
                        break;
                    }
                    if last_ping.elapsed() >= Duration::from_secs(20) {
                        last_ping = Instant::now();
                        if let Err(err) = ws.send(Message::Ping(Vec::new().into())) {
                            if !is_would_block(&err) {
                                break;
                            }
                        }
                    }
                    if !did_work {
                        thread::sleep(Duration::from_millis(5));
                    }
                }
                let _ = from_server_tx.try_send(BridgeServerEvent::Disconnected);
                let _ = to_hud_tx.try_send(IpcOutbound::ResetSession);
                warn!("[Bridge] Disconnected from Go server, retrying in 2s...");
            }
            Err(_) => {
                // Xả các gói cũ tránh nghẽn queue khi server chưa mở
                while to_server_rx.try_recv().is_ok() {}
            }
        }
        thread::sleep(Duration::from_secs(2));
    }
}
fn bind_with_retry(bind_addr: &str) -> Option<TcpListener> {
    for attempt in 1..=10 {
        match TcpListener::bind(bind_addr) {
            Ok(l) => {
                let _ = l.set_nonblocking(true);
                return Some(l);
            }
            Err(e) => {
                error!(
                    "[IPC] Failed to bind {} (attempt {}/10): {}",
                    bind_addr, attempt, e
                );
                thread::sleep(Duration::from_secs(1));
            }
        }
    }
    None
}
fn accept_pending_clients(
    listener: &TcpListener,
    clients: &mut Vec<WebSocket<TcpStream>>,
    cached_init: &Option<String>,
    latest_telemetry: &Option<String>,
    hud_clients: &Arc<AtomicUsize>,
) -> bool {
    let mut accepted_any = false;
    loop {
        match listener.accept() {
            Ok((stream, addr)) => {
                accepted_any = true;
                // Windows: TcpStream kế thừa non-blocking từ TcpListener, cần bật blocking tạm thời để bắt tay WS.
                let _ = stream.set_nonblocking(false);
                let _ = stream.set_read_timeout(Some(Duration::from_millis(1000)));
                let _ = stream.set_write_timeout(Some(Duration::from_millis(1000)));
                let _ = stream.set_nodelay(true);
                match accept(stream) {
                    Ok(mut ws) => {
                        let _ = ws.get_mut().set_nonblocking(true);
                        let _ = ws.get_mut().set_read_timeout(None);
                        let _ = ws.get_mut().set_write_timeout(None);
                        let _ = ws.get_mut().set_nodelay(true);
                        if let Some(ref telemetry) = latest_telemetry {
                            if let Err(err) = ws.send(Message::Text(telemetry.clone().into())) {
                                if !is_would_block(&err) {
                                    warn!("[IPC] Initial telemetry send failed ({}): {}", addr, err);
                                    continue;
                                }
                            }
                        }
                        if let Some(ref init_raw) = cached_init {
                            if let Err(err) = ws.send(Message::Text(init_raw.clone().into())) {
                                if !is_would_block(&err) {
                                    warn!("[IPC] Initial INIT send failed ({}): {}", addr, err);
                                    continue;
                                }
                            }
                        }
                        clients.push(ws);
                        hud_clients.store(clients.len(), Ordering::Relaxed);
                        info!("[IPC] React HUD connected from {} (total={})", addr, clients.len());
                    }
                    Err(err) => {
                        warn!("[IPC] WebSocket handshake failed from {}: {}", addr, err);
                    }
                }
            }
            Err(ref e) if e.kind() == ErrorKind::WouldBlock => break,
            Err(err) => {
                warn!("[IPC] Accept error: {}", err);
                break;
            }
        }
    }
    accepted_any
}
fn broadcast_ipc_message(
    clients: &mut Vec<WebSocket<TcpStream>>,
    raw: String,
    hud_clients: &Arc<AtomicUsize>,
) {
    if clients.is_empty() {
        return;
    }
    let msg = Message::Text(raw.into());
    let before = clients.len();
    clients.retain_mut(|ws| match ws.send(msg.clone()) {
        Ok(()) => true,
        Err(err) if is_would_block(&err) => true,
        Err(_) => false,
    });
    if clients.len() != before {
        hud_clients.store(clients.len(), Ordering::Relaxed);
        info!("[IPC] React HUD disconnected (total={})", clients.len());
    }
}
fn run_ipc_ws_loop(
    bind_addr: String,
    to_hud_rx: Receiver<IpcOutbound>,
    from_hud_tx: Sender<HudCommand>,
    hud_clients: Arc<AtomicUsize>,
) {
    let Some(listener) = bind_with_retry(&bind_addr) else {
        error!("[IPC] Giving up binding {}", bind_addr);
        return;
    };
    info!("[IPC] HUD WebSocket server listening on ws://{}", bind_addr);
    // Nếu bind IPv4 loopback (127.0.0.1:PORT), thử lắng nghe thêm [::1]:PORT để hỗ trợ ?ipc=ws://localhost:PORT
    let ipv6_listener = bind_addr
        .strip_prefix("127.0.0.1:")
        .and_then(|port| TcpListener::bind(format!("[::1]:{port}")).ok())
        .inspect(|l| {
            let _ = l.set_nonblocking(true);
            info!("[IPC] Also listening on IPv6 loopback [::1]");
        });
    let mut clients: Vec<WebSocket<TcpStream>> = Vec::new();
    let mut cached_init: Option<String> = None;
    let mut latest_telemetry: Option<String> = None;
    loop {
        let mut did_work = false;
        // 1. Chấp nhận kết nối mới từ React HUD
        if accept_pending_clients(
            &listener,
            &mut clients,
            &cached_init,
            &latest_telemetry,
            &hud_clients,
        ) {
            did_work = true;
        }
        if let Some(ref l6) = ipv6_listener {
            if accept_pending_clients(
                l6,
                &mut clients,
                &cached_init,
                &latest_telemetry,
                &hud_clients,
            ) {
                did_work = true;
            }
        }
        // 2. Xả các frame đang chờ gửi trên socket non-blocking
        if !clients.is_empty() {
            let before = clients.len();
            clients.retain_mut(|ws| match ws.flush() {
                Ok(()) => true,
                Err(err) if is_would_block(&err) => true,
                Err(_) => false,
            });
            if clients.len() != before {
                hud_clients.store(clients.len(), Ordering::Relaxed);
                info!("[IPC] React HUD disconnected during flush (total={})", clients.len());
            }
        }
        // 3. Phát dữ liệu từ Rust/Server xuống toàn bộ HUD đang mở
        while let Ok(item) = to_hud_rx.try_recv() {
            did_work = true;
            match item {
                IpcOutbound::ServerRaw(raw) => {
                    if raw.starts_with("{\"type\":\"INIT\"") {
                        cached_init = Some(raw.clone());
                    }
                    broadcast_ipc_message(&mut clients, raw, &hud_clients);
                }
                IpcOutbound::Telemetry(json) => {
                    latest_telemetry = Some(json.clone());
                    broadcast_ipc_message(&mut clients, json, &hud_clients);
                }
                IpcOutbound::ResetSession => {
                    cached_init = None;
                }
            }
        }
        // 4. Đọc lệnh từ React HUD đẩy vào Bevy
        if !clients.is_empty() {
            let before = clients.len();
            clients.retain_mut(|ws| loop {
                match ws.read() {
                    Ok(Message::Text(txt)) => {
                        did_work = true;
                        let raw: &str = txt.as_ref();
                        match serde_json::from_str::<HudCommand>(raw) {
                            Ok(cmd) => {
                                let _ = from_hud_tx.try_send(cmd);
                            }
                            Err(err) => {
                                warn!("[IPC] Invalid HUD command ({}): {}", err, raw);
                            }
                        }
                    }
                    Ok(Message::Ping(p)) => {
                        did_work = true;
                        if let Err(err) = ws.send(Message::Pong(p)) {
                            if !is_would_block(&err) {
                                return false;
                            }
                        }
                    }
                    Ok(Message::Close(_)) => return false,
                    Ok(_) => {}
                    Err(err) if is_would_block(&err) => return true,
                    Err(_) => return false,
                }
            });
            if clients.len() != before {
                hud_clients.store(clients.len(), Ordering::Relaxed);
                info!("[IPC] React HUD closed (total={})", clients.len());
            }
        }
        if !did_work {
            thread::sleep(Duration::from_millis(5));
        }
    }
}
fn is_would_block(err: &WsError) -> bool {
    match err {
        WsError::Io(io_err) => matches!(
            io_err.kind(),
            ErrorKind::WouldBlock | ErrorKind::TimedOut | ErrorKind::Interrupted
        ),
        _ => false,
    }
}
```

### File: `native\src\network\mod.rs` | Size: 988 bytes | Ext: `.rs` | Mod: 2026-11-26 23:39:12
```rust
pub mod bridge;
pub mod protocol;
pub mod sync;
use crate::core::config::GameConfig;
use bevy::prelude::*;
use bridge::NetworkBridge;
use sync::{
    poll_hud_commands, poll_server_messages, push_telemetry_to_hud, CombatEventMsg,
    HudSpecialRequestEvent, WorldNetState,
};
pub struct NetworkPlugin;
impl Plugin for NetworkPlugin {
    fn build(&self, app: &mut App) {
        let cfg = app.world().resource::<GameConfig>().clone();
        let bridge = NetworkBridge::start(cfg.server_url, cfg.ipc_bind_addr);
        app.insert_resource(bridge)
            .init_resource::<WorldNetState>()
            .add_event::<CombatEventMsg>()
            .add_event::<HudSpecialRequestEvent>()
            .add_systems(
                Update,
                (
                    poll_server_messages,
                    poll_hud_commands,
                    push_telemetry_to_hud,
                )
                    .chain(),
            );
    }
}
```

### File: `native\src\network\protocol.rs` | Size: 5675 bytes | Ext: `.rs` | Mod: 2026-11-26 23:38:31
```rust
use crate::core::states::GraphicsQuality;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
#[derive(Debug, Clone, Deserialize, Serialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct PlayerDto {
    #[serde(default)]
    pub id: String,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub model: String,
    #[serde(default)]
    pub diet: String,
    #[serde(default)]
    pub x: f64,
    #[serde(default)]
    pub y: f64,
    #[serde(default)]
    pub z: f64,
    #[serde(default)]
    pub rot: f64,
    #[serde(default)]
    pub anim: String,
    #[serde(default)]
    pub hp: i32,
    #[serde(default)]
    pub max_hp: i32,
    #[serde(default)]
    pub hunger: f64,
    #[serde(default)]
    pub thirst: f64,
    #[serde(default)]
    pub growth: f64,
    #[serde(default)]
    pub bleed: f64,
    #[serde(default)]
    pub bone_break: f64,
    #[serde(default)]
    pub special_cd: f64,
    #[serde(default)]
    pub kills: i32,
    #[serde(default)]
    pub is_resting: bool,
    #[serde(default)]
    pub rest_unlock_left: f64,
    #[serde(default)]
    pub combat_timer_left: f64,
    #[serde(default)]
    pub regen_rate: i32,
    #[serde(default)]
    pub is_crouching: bool,
    #[serde(default)]
    pub pack_id: String,
    #[serde(default)]
    pub pack_invite_from: String,
    #[serde(default)]
    pub pack_invite_name: String,
    #[serde(default)]
    pub respawn_seq: i32,
    #[serde(default)]
    pub last_killed_by: String,
    #[serde(default)]
    pub is_ai: bool,
    #[serde(default)]
    pub ai_state: String,
}
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WorldFoodDto {
    pub id: String,
    #[serde(rename = "type")]
    pub food_type: String,
    pub x: f64,
    pub z: f64,
    pub amount: i32,
    pub max_amount: i32,
}
#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct BloodTrailDto {
    pub id: String,
    pub x: f64,
    pub z: f64,
}
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CombatEventDto {
    pub id: String,
    pub attacker_id: String,
    pub target_id: String,
    pub damage: i32,
    pub target_hp: i32,
    pub is_kill: bool,
    pub attack_type: String,
    pub x: f64,
    pub y: f64,
    pub z: f64,
}
#[derive(Debug, Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ChatMessageDto {
    pub id: String,
    pub sender: String,
    pub text: String,
    #[serde(default)]
    pub is_system: bool,
    #[serde(default)]
    pub ts: i64,
}
#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ServerMessage {
    #[serde(rename = "type")]
    pub msg_type: String,
    #[serde(default)]
    pub id: Option<String>,
    #[serde(default)]
    pub players: Option<HashMap<String, PlayerDto>>,
    #[serde(default)]
    pub foods: Option<HashMap<String, WorldFoodDto>>,
    #[serde(default)]
    pub blood_trails: Option<Vec<BloodTrailDto>>,
    #[serde(default)]
    pub events: Option<Vec<CombatEventDto>>,
    #[serde(default)]
    pub chats: Option<Vec<ChatMessageDto>>,
    #[serde(default)]
    pub world_time: Option<f64>,
    #[serde(default)]
    pub weather: Option<String>,
}
/// Lệnh từ React HUD gửi sang lõi Rust qua IPC ws://127.0.0.1:9001
#[derive(Debug, Clone, Deserialize)]
#[serde(tag = "type", content = "payload")]
pub enum HudCommand {
    #[serde(rename = "JOIN")]
    Join { name: String, model: String },
    #[serde(rename = "LEAVE")]
    Leave,
    #[serde(rename = "CHAT")]
    Chat { text: String },
    #[serde(rename = "REST")]
    Rest,
    #[serde(rename = "SPECIAL")]
    Special,
    #[serde(rename = "PACK_INVITE")]
    PackInvite {
        #[serde(rename = "targetId")]
        target_id: String,
    },
    #[serde(rename = "PACK_ACCEPT")]
    PackAccept,
    #[serde(rename = "PACK_LEAVE")]
    PackLeave,
    #[serde(rename = "SET_QUALITY")]
    SetQuality { quality: GraphicsQuality },
    #[serde(rename = "SET_BRIGHTNESS")]
    SetBrightness { value: f32 },
    #[serde(rename = "SET_DINO_SCALE")]
    SetDinoScale { value: f32 },
    #[serde(rename = "ROTATE_MODEL_90")]
    RotateModel90,
    #[serde(rename = "TOGGLE_NIGHT_VISION")]
    ToggleNightVision,
    #[serde(rename = "TRIGGER_SCENT")]
    TriggerScent,
    #[serde(rename = "SET_WAYPOINT")]
    SetWaypoint { x: f32, z: f32 },
    #[serde(rename = "CLEAR_WAYPOINT")]
    ClearWaypoint,
    #[serde(rename = "SET_UI_FOCUS")]
    SetUiFocus { blocked: bool },
}
/// Gói tin nội bộ Rust đẩy sang HUD (~15Hz) để vẽ Radar, Bản đồ, Stamina, FPS.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalTelemetryMsg {
    #[serde(rename = "type")]
    pub msg_type: &'static str,
    pub server_connected: bool,
    pub is_joined: bool,
    pub my_id: Option<String>,
    pub my_name: String,
    pub my_model: String,
    pub x: f32,
    pub y: f32,
    pub z: f32,
    pub rot: f32,
    pub stamina: f32,
    pub fps: u32,
    pub night_vision: bool,
    pub scent_remaining: f32,
    pub quality: GraphicsQuality,
    pub brightness: f32,
    pub dino_scale: f32,
    pub action_hint: Option<String>,
    pub waypoint: Option<[f32; 2]>,
}
pub fn build_outbound_json<T: Serialize>(msg_type: &str, payload: T) -> String {
    serde_json::json!({
        "type": msg_type,
        "payload": payload,
    })
    .to_string()
}
```

### File: `native\src\network\sync.rs` | Size: 10578 bytes | Ext: `.rs` | Mod: 2026-11-27 22:56:02
```rust
use super::bridge::{BridgeServerEvent, NetworkBridge};
use super::protocol::{
    BloodTrailDto, CombatEventDto, HudCommand, LocalTelemetryMsg, PlayerDto, WorldFoodDto,
};
use crate::core::states::{AppState, RuntimeSettings};
use crate::entities::components::LocalInputState;
use bevy::diagnostic::{DiagnosticsStore, FrameTimeDiagnosticsPlugin};
use bevy::prelude::*;
use std::collections::HashMap;
use std::f32::consts::FRAC_PI_2;
#[derive(Event, Debug, Clone)]
pub struct CombatEventMsg(pub CombatEventDto);
#[derive(Event, Debug, Default)]
pub struct HudSpecialRequestEvent;
#[derive(Resource)]
pub struct WorldNetState {
    pub server_connected: bool,
    pub my_id: Option<String>,
    pub my_name: String,
    pub my_model: String,
    pub players: HashMap<String, PlayerDto>,
    pub foods: HashMap<String, WorldFoodDto>,
    pub blood_trails: Vec<BloodTrailDto>,
    pub world_time: f32,
    pub weather: String,
    pub local_pos: Vec3,
    pub local_rot: f32,
    pub local_stamina: f32,
    pub action_hint: Option<String>,
    pub last_respawn_seq: i32,
    pub last_damaged_elapsed: f32,
    pub players_dirty: bool,
    pub foods_dirty: bool,
    pub blood_dirty: bool,
    pub telemetry_dirty: bool,
}
impl Default for WorldNetState {
    fn default() -> Self {
        Self {
            server_connected: false,
            my_id: None,
            my_name: "Apex Predator".to_string(),
            my_model: "trex".to_string(),
            players: HashMap::new(),
            foods: HashMap::new(),
            blood_trails: Vec::new(),
            world_time: 0.36,
            weather: "clear".to_string(),
            local_pos: Vec3::ZERO,
            local_rot: 0.0,
            local_stamina: 100.0,
            action_hint: None,
            last_respawn_seq: 0,
            last_damaged_elapsed: -10.0,
            players_dirty: false,
            foods_dirty: false,
            blood_dirty: false,
            telemetry_dirty: true,
        }
    }
}
impl WorldNetState {
    pub fn local_player(&self) -> Option<&PlayerDto> {
        self.my_id.as_ref().and_then(|id| self.players.get(id))
    }
}
pub fn poll_server_messages(
    time: Res<Time>,
    bridge: Res<NetworkBridge>,
    mut net: ResMut<WorldNetState>,
    app_state: Res<State<AppState>>,
    mut combat_writer: EventWriter<CombatEventMsg>,
) {
    while let Ok(evt) = bridge.from_server_rx.try_recv() {
        match evt {
            BridgeServerEvent::Connected => {
                net.server_connected = true;
                net.telemetry_dirty = true;
                if *app_state.get() == AppState::InGame {
                    net.last_respawn_seq = 0;
                    bridge.send_join(&net.my_name, &net.my_model);
                }
            }
            BridgeServerEvent::Disconnected => {
                net.server_connected = false;
                net.telemetry_dirty = true;
            }
            BridgeServerEvent::Message(msg) => {
                if msg.msg_type == "INIT" {
                    net.last_respawn_seq = 0;
                    if let Some(id) = msg.id {
                        net.my_id = Some(id);
                    }
                    net.players_dirty = true;
                    net.foods_dirty = true;
                    net.blood_dirty = true;
                    net.telemetry_dirty = true;
                }
                if let Some(t) = msg.world_time {
                    net.world_time = t as f32;
                }
                if let Some(w) = msg.weather {
                    if !w.is_empty() {
                        net.weather = w;
                    }
                }
                if let Some(players) = msg.players {
                    net.players = players;
                    net.players_dirty = true;
                }
                if let Some(foods) = msg.foods {
                    net.foods = foods;
                    net.foods_dirty = true;
                }
                if let Some(trails) = msg.blood_trails {
                    net.blood_trails = trails;
                    net.blood_dirty = true;
                }
                if let Some(events) = msg.events {
                    for ev in events {
                        if net.my_id.as_deref() == Some(ev.target_id.as_str())
                            && ev.attack_type != "heal"
                            && ev.attack_type != "roar"
                        {
                            net.last_damaged_elapsed = time.elapsed_secs();
                        }
                        combat_writer.send(CombatEventMsg(ev));
                    }
                }
            }
        }
    }
}
#[allow(clippy::too_many_arguments)]
pub fn poll_hud_commands(
    bridge: Res<NetworkBridge>,
    mut net: ResMut<WorldNetState>,
    mut settings: ResMut<RuntimeSettings>,
    mut input: ResMut<LocalInputState>,
    mut next_state: ResMut<NextState<AppState>>,
    mut special_writer: EventWriter<HudSpecialRequestEvent>,
) {
    while let Ok(cmd) = bridge.from_hud_rx.try_recv() {
        match cmd {
            HudCommand::Join { name, model } => {
                let clean_name = if name.trim().is_empty() {
                    "Wild Raptor".to_string()
                } else {
                    name.trim().to_string()
                };
                let clean_model = if model.trim().is_empty() {
                    "trex".to_string()
                } else {
                    model.trim().to_lowercase()
                };
                net.my_name = clean_name;
                net.my_model = clean_model;
                net.my_id = None;
                net.last_respawn_seq = 0;
                net.action_hint = None;
                net.players_dirty = true;
                net.telemetry_dirty = true;
                settings.input_blocked_by_ui = false;
                bridge.send_join(&net.my_name, &net.my_model);
                next_state.set(AppState::InGame);
            }
            HudCommand::Leave => {
                settings.input_blocked_by_ui = false;
                settings.map_waypoint = None;
                input.clear_movement();
                net.my_id = None;
                net.last_respawn_seq = 0;
                net.action_hint = None;
                net.players_dirty = true;
                net.telemetry_dirty = true;
                bridge.send_leave();
                bridge.reset_ipc_session();
                next_state.set(AppState::Lobby);
            }
            HudCommand::Chat { text } => bridge.send_chat(&text),
            HudCommand::Rest => bridge.send_toggle_rest(),
            HudCommand::Special => {
                special_writer.send(HudSpecialRequestEvent);
            }
            HudCommand::PackInvite { target_id } => bridge.send_pack_invite(&target_id),
            HudCommand::PackAccept => bridge.send_pack_accept(),
            HudCommand::PackLeave => bridge.send_pack_leave(),
            HudCommand::SetQuality { quality } => {
                settings.quality = quality;
                net.telemetry_dirty = true;
            }
            HudCommand::SetBrightness { value } => {
                settings.brightness = value.clamp(0.8, 2.2);
                net.telemetry_dirty = true;
            }
            HudCommand::SetDinoScale { value } => {
                settings.dino_scale_multiplier = value.clamp(0.3, 2.5);
                net.telemetry_dirty = true;
            }
            HudCommand::RotateModel90 => {
                let key = net.my_model.to_lowercase();
                let cur = settings.model_yaw_offsets.get(&key).copied().unwrap_or(0.0);
                let next = (cur + FRAC_PI_2) % std::f32::consts::TAU;
                settings.model_yaw_offsets.insert(key, next);
            }
            HudCommand::ToggleNightVision => {
                settings.night_vision = !settings.night_vision;
                net.telemetry_dirty = true;
            }
            HudCommand::TriggerScent => {
                settings.scent_remaining_sec = 6.5;
                net.telemetry_dirty = true;
            }
            HudCommand::SetWaypoint { x, z } => {
                settings.map_waypoint = Some(Vec2::new(x, z));
                net.telemetry_dirty = true;
            }
            HudCommand::ClearWaypoint => {
                settings.map_waypoint = None;
                net.telemetry_dirty = true;
            }
            HudCommand::SetUiFocus { blocked } => {
                settings.input_blocked_by_ui = blocked;
            }
        }
    }
}
#[allow(clippy::too_many_arguments)]
pub fn push_telemetry_to_hud(
    time: Res<Time>,
    diagnostics: Res<DiagnosticsStore>,
    bridge: Res<NetworkBridge>,
    mut net: ResMut<WorldNetState>,
    settings: Res<RuntimeSettings>,
    app_state: Res<State<AppState>>,
    mut accum: Local<f32>,
    mut prev_hud_count: Local<usize>,
) {
    let dt = time.delta_secs();
    let hud_count = bridge.hud_client_count();
    let just_connected_hud = hud_count > *prev_hud_count;
    *prev_hud_count = hud_count;
    // Khi không có HUD nào mở, giảm tần suất serialize xuống 2Hz để giữ cache mới nhất mà không tốn CPU
    let interval = if hud_count > 0 { 0.066 } else { 0.50 };
    *accum += dt;
    if !net.telemetry_dirty && !just_connected_hud && *accum < interval {
        return;
    }
    *accum = 0.0;
    net.telemetry_dirty = false;
    let fps = diagnostics
        .get(&FrameTimeDiagnosticsPlugin::FPS)
        .and_then(|d| d.smoothed())
        .unwrap_or(60.0)
        .round() as u32;
    let msg = LocalTelemetryMsg {
        msg_type: "LOCAL_TELEMETRY",
        server_connected: net.server_connected,
        is_joined: *app_state.get() == AppState::InGame,
        my_id: net.my_id.clone(),
        my_name: net.my_name.clone(),
        my_model: net.my_model.clone(),
        x: (net.local_pos.x * 100.0).round() / 100.0,
        y: (net.local_pos.y * 100.0).round() / 100.0,
        z: (net.local_pos.z * 100.0).round() / 100.0,
        rot: (net.local_rot * 1000.0).round() / 1000.0,
        stamina: net.local_stamina.round(),
        fps,
        night_vision: settings.night_vision,
        scent_remaining: (settings.scent_remaining_sec * 10.0).round() / 10.0,
        quality: settings.quality,
        brightness: settings.brightness,
        dino_scale: settings.dino_scale_multiplier,
        action_hint: net.action_hint.clone(),
        waypoint: settings.map_waypoint.map(|v| [v.x, v.y]),
    };
    bridge.send_hud_telemetry(&msg);
}
```

### File: `native\src\ui_fallback\debug_hud.rs` | Size: 4319 bytes | Ext: `.rs` | Mod: 2026-11-27 22:56:02
```rust
use crate::core::states::{AppState, RuntimeSettings};
use crate::network::bridge::NetworkBridge;
use crate::network::sync::WorldNetState;
use bevy::diagnostic::{DiagnosticsStore, FrameTimeDiagnosticsPlugin};
use bevy::prelude::*;
#[derive(Component)]
pub struct DebugHudRoot;
#[derive(Component)]
pub struct DebugHudText;
pub fn spawn_debug_hud(mut commands: Commands) {
    commands
        .spawn((
            Name::new("DebugHudRoot"),
            DebugHudRoot,
            Node {
                position_type: PositionType::Absolute,
                left: Val::Px(12.0),
                top: Val::Px(12.0),
                padding: UiRect::axes(Val::Px(12.0), Val::Px(8.0)),
                ..default()
            },
            BackgroundColor(Color::srgba(0.04, 0.08, 0.14, 0.78)),
            BorderRadius::all(Val::Px(8.0)),
        ))
        .with_children(|parent| {
            parent.spawn((
                DebugHudText,
                Text::new("DINO ISLE NATIVE - Initializing..."),
                TextFont {
                    font_size: 13.0,
                    ..default()
                },
                TextColor(Color::srgb(0.84, 0.96, 0.88)),
            ));
        });
}
#[allow(clippy::too_many_arguments)]
pub fn update_debug_hud(
    time: Res<Time>,
    diagnostics: Res<DiagnosticsStore>,
    keys: Res<ButtonInput<KeyCode>>,
    app_state: Res<State<AppState>>,
    bridge: Res<NetworkBridge>,
    net: Res<WorldNetState>,
    settings: Res<RuntimeSettings>,
    mut root_q: Query<&mut Visibility, With<DebugHudRoot>>,
    mut text_q: Query<&mut Text, With<DebugHudText>>,
    mut accum: Local<f32>,
) {
    if keys.just_pressed(KeyCode::F3) {
        if let Ok(mut vis) = root_q.get_single_mut() {
            *vis = if *vis == Visibility::Hidden {
                Visibility::Visible
            } else {
                Visibility::Hidden
            };
        }
    }
    let dt = time.delta_secs();
    *accum += dt;
    if *accum < 0.25 {
        return;
    }
    *accum = 0.0;
    let Ok(mut text) = text_q.get_single_mut() else {
        return;
    };
    let smooth_fps = diagnostics
        .get(&FrameTimeDiagnosticsPlugin::FPS)
        .and_then(|d| d.smoothed())
        .unwrap_or(60.0);
    let conn = if net.server_connected { "ONLINE" } else { "OFFLINE" };
    let hud_cnt = bridge.hud_client_count();
    let total_mins = (net.world_time * 24.0 * 60.0) as u32;
    let hh = (total_mins / 60) % 24;
    let mm = total_mins % 60;
    if *app_state.get() == AppState::Lobby {
        text.0 = format!(
            "DINO ISLE NATIVE | {:.0} FPS | Go :8080 [{}] | HUD :9001 [{}]\n\
             Trang thai: LOBBY | Gio {:02}:{:02} | Thoi tiet: {}\n\
             Nhan [Enter] de vao test nhanh (hoac mo React HUD :5173) | [F3] An/Hien",
            smooth_fps, conn, hud_cnt, hh, mm, net.weather
        );
        return;
    }
    let (hp, max_hp, hunger, thirst, growth, resting) = match net.local_player() {
        Some(p) => (
            p.hp,
            p.max_hp,
            p.hunger.round() as i32,
            p.thirst.round() as i32,
            (p.growth * 100.0).round() as i32,
            p.is_resting,
        ),
        None => (100, 100, 90, 90, 45, false),
    };
    let nv_tag = if settings.night_vision { " | NV: ON" } else { "" };
    let rest_tag = if resting { " | RESTING" } else { "" };
    let hint_line = net
        .action_hint
        .as_deref()
        .unwrap_or("WASD Di chuyen | Chuot Phai xoay 360 | Space/E/V Chien dau | G An/Uong | H Nghi | Q Danh hoi | N Nhin dem");
    text.0 = format!(
        "DINO ISLE NATIVE | {:.0} FPS | Go [{}] | {} ({}%){}{}\n\
         HP: {}/{} | Stamina: {:.0}% | Doi: {}% | Khat: {}% | {:02}:{:02} [{}]\n\
         Pos: ({:.0}, {:.0}) | Entities: {} | [F3] An/Hien\n\
         {}",
        smooth_fps,
        conn,
        net.my_model.to_uppercase(),
        growth,
        nv_tag,
        rest_tag,
        hp,
        max_hp,
        net.local_stamina,
        hunger,
        thirst,
        hh,
        mm,
        net.weather,
        net.local_pos.x,
        net.local_pos.z,
        net.players.len(),
        hint_line
    );
}
```

### File: `native\src\ui_fallback\mod.rs` | Size: 318 bytes | Ext: `.rs` | Mod: 2026-11-26 23:55:16
```rust
pub mod debug_hud;
use bevy::prelude::*;
use debug_hud::{spawn_debug_hud, update_debug_hud};
pub struct UiFallbackPlugin;
impl Plugin for UiFallbackPlugin {
    fn build(&self, app: &mut App) {
        app.add_systems(Startup, spawn_debug_hud)
            .add_systems(Update, update_debug_hud);
    }
}
```

### File: `native\src\vfx\combat_fx.rs` | Size: 6450 bytes | Ext: `.rs` | Mod: 2026-11-27 22:59:57
```rust
use crate::network::sync::CombatEventMsg;
use bevy::pbr::NotShadowCaster;
use bevy::prelude::*;
use std::f32::consts::FRAC_PI_2;
#[derive(Resource)]
pub struct CombatFxAssets {
    pub spark_mesh: Handle<Mesh>,
    pub blood_mat: Handle<StandardMaterial>,
    pub heal_mat: Handle<StandardMaterial>,
    pub ring_mesh: Handle<Mesh>,
    pub roar_mat: Handle<StandardMaterial>,
    pub special_mat: Handle<StandardMaterial>,
}
#[derive(Component)]
pub struct FxParticle {
    pub velocity: Vec3,
    pub gravity: f32,
    pub life: f32,
    pub max_life: f32,
}
#[derive(Component)]
pub struct FxExpandingRing {
    pub life: f32,
    pub max_life: f32,
    pub start_scale: f32,
    pub end_scale: f32,
}
pub fn init_combat_fx_assets(
    mut commands: Commands,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
) {
    commands.insert_resource(CombatFxAssets {
        spark_mesh: meshes.add(Sphere::new(0.22)),
        blood_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.88, 0.12, 0.14, 0.92),
            emissive: LinearRgba::rgb(0.45, 0.04, 0.04),
            unlit: true,
            ..default()
        }),
        heal_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.24, 0.92, 0.52, 0.88),
            emissive: LinearRgba::rgb(0.15, 0.8, 0.35),
            unlit: true,
            ..default()
        }),
        ring_mesh: meshes.add(Annulus::new(0.78, 1.0)),
        roar_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.98, 0.78, 0.24, 0.58),
            emissive: LinearRgba::rgb(0.9, 0.65, 0.15),
            unlit: true,
            alpha_mode: AlphaMode::Blend,
            double_sided: true,
            cull_mode: None,
            ..default()
        }),
        special_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.98, 0.38, 0.18, 0.65),
            emissive: LinearRgba::rgb(1.0, 0.35, 0.12),
            unlit: true,
            alpha_mode: AlphaMode::Blend,
            double_sided: true,
            cull_mode: None,
            ..default()
        }),
    });
}
pub fn spawn_combat_fx(
    mut commands: Commands,
    assets: Res<CombatFxAssets>,
    mut events: EventReader<CombatEventMsg>,
) {
    for CombatEventMsg(ev) in events.read() {
        let origin = Vec3::new(ev.x as f32, ev.y as f32, ev.z as f32);
        if ev.attack_type == "roar" {
            commands.spawn((
                Name::new("RoarWaveRing"),
                FxExpandingRing {
                    life: 0.75,
                    max_life: 0.75,
                    start_scale: 1.8,
                    end_scale: 18.0,
                },
                Mesh3d(assets.ring_mesh.clone()),
                MeshMaterial3d(assets.roar_mat.clone()),
                Transform::from_xyz(origin.x, (origin.y - 2.0).max(0.2), origin.z)
                    .with_rotation(Quat::from_rotation_x(-FRAC_PI_2))
                    .with_scale(Vec3::splat(1.8)),
                NotShadowCaster,
            ));
            continue;
        }
        if ev.attack_type == "heal" {
            for i in 0..3 {
                let ang = (i as f32) * 2.1;
                commands.spawn((
                    FxParticle {
                        velocity: Vec3::new(ang.cos() * 0.8, 3.2 + (i as f32) * 0.4, ang.sin() * 0.8),
                        gravity: -1.5,
                        life: 0.55,
                        max_life: 0.55,
                    },
                    Mesh3d(assets.spark_mesh.clone()),
                    MeshMaterial3d(assets.heal_mat.clone()),
                    Transform::from_translation(origin).with_scale(Vec3::splat(0.75)),
                    NotShadowCaster,
                ));
            }
            continue;
        }
        let is_special = ev.attack_type == "special" || ev.attack_type == "bonebreak";
        let count = if is_special { 7 } else { 4 };
        for i in 0..count {
            let ang = (i as f32 / count as f32) * std::f32::consts::TAU + (origin.x * 0.37);
            let spd = if is_special { 5.4 } else { 3.6 };
            commands.spawn((
                FxParticle {
                    velocity: Vec3::new(ang.cos() * spd, 3.6 + (i % 3) as f32 * 1.1, ang.sin() * spd),
                    gravity: 14.0,
                    life: 0.45,
                    max_life: 0.45,
                },
                Mesh3d(assets.spark_mesh.clone()),
                MeshMaterial3d(assets.blood_mat.clone()),
                Transform::from_translation(origin).with_scale(Vec3::splat(if is_special { 1.1 } else { 0.85 })),
                NotShadowCaster,
            ));
        }
        if is_special {
            commands.spawn((
                Name::new("SpecialShockwave"),
                FxExpandingRing {
                    life: 0.45,
                    max_life: 0.45,
                    start_scale: 1.5,
                    end_scale: 10.5,
                },
                Mesh3d(assets.ring_mesh.clone()),
                MeshMaterial3d(assets.special_mat.clone()),
                Transform::from_xyz(origin.x, (origin.y - 2.4).max(0.2), origin.z)
                    .with_rotation(Quat::from_rotation_x(-FRAC_PI_2))
                    .with_scale(Vec3::splat(1.5)),
                NotShadowCaster,
            ));
        }
    }
}
pub fn update_combat_fx(
    mut commands: Commands,
    time: Res<Time>,
    mut particles_q: Query<(Entity, &mut FxParticle, &mut Transform), Without<FxExpandingRing>>,
    mut rings_q: Query<(Entity, &mut FxExpandingRing, &mut Transform), Without<FxParticle>>,
) {
    let dt = time.delta_secs().min(0.08);
    for (entity, mut p, mut tf) in &mut particles_q {
        p.life -= dt;
        if p.life <= 0.0 {
            commands.entity(entity).despawn();
            continue;
        }
        p.velocity.y -= p.gravity * dt;
        tf.translation += p.velocity * dt;
        let t = (p.life / p.max_life).clamp(0.0, 1.0);
        tf.scale = Vec3::splat(0.35 + 0.65 * t);
    }
    for (entity, mut r, mut tf) in &mut rings_q {
        r.life -= dt;
        if r.life <= 0.0 {
            commands.entity(entity).despawn();
            continue;
        }
        let progress = 1.0 - (r.life / r.max_life).clamp(0.0, 1.0);
        let s = r.start_scale + (r.end_scale - r.start_scale) * progress;
        tf.scale = Vec3::new(s, s, 1.0);
    }
}
```

### File: `native\src\vfx\mod.rs` | Size: 880 bytes | Ext: `.rs` | Mod: 2026-11-27 23:05:16
```rust
pub mod combat_fx;
pub mod scent_fx;
pub mod weather_fx;
use bevy::prelude::*;
use combat_fx::{init_combat_fx_assets, spawn_combat_fx, update_combat_fx};
use scent_fx::{spawn_scent_fx, update_scent_fx, ScentBeaconRegistry};
use weather_fx::{spawn_weather_fx, update_weather_fx, RainDropPool};
pub struct VfxPlugin;
impl Plugin for VfxPlugin {
    fn build(&self, app: &mut App) {
        app.init_resource::<RainDropPool>()
            .init_resource::<ScentBeaconRegistry>()
            .add_systems(
                Startup,
                (spawn_weather_fx, spawn_scent_fx, init_combat_fx_assets),
            )
            .add_systems(
                Update,
                (
                    update_weather_fx,
                    update_scent_fx,
                    spawn_combat_fx,
                    update_combat_fx,
                ),
            );
    }
}
```

### File: `native\src\vfx\scent_fx.rs` | Size: 9485 bytes | Ext: `.rs` | Mod: 2026-11-27 22:20:09
```rust
use crate::core::config::GameConfig;
use crate::core::math_terrain::get_mesh_terrain_height;
use crate::core::states::RuntimeSettings;
use crate::network::sync::WorldNetState;
use bevy::pbr::NotShadowCaster;
use bevy::prelude::*;
use std::collections::{HashMap, HashSet};
use std::f32::consts::FRAC_PI_2;
const SCENT_DURATION: f32 = 6.5;
#[derive(Component)]
pub struct ScentPulseRing;
#[derive(Component)]
pub struct ScentWaterBeacons;
#[derive(Component)]
pub struct DynamicScentBeacon;
#[derive(Resource)]
pub struct ScentAssets {
    pub meat_mesh: Handle<Mesh>,
    pub meat_mat: Handle<StandardMaterial>,
    pub plant_mesh: Handle<Mesh>,
    pub plant_mat: Handle<StandardMaterial>,
    pub blood_mesh: Handle<Mesh>,
    pub blood_mat: Handle<StandardMaterial>,
}
#[derive(Resource, Default)]
pub struct ScentBeaconRegistry {
    pub foods: HashMap<String, Entity>,
    pub bloods: HashMap<String, Entity>,
}
pub fn spawn_scent_fx(
    mut commands: Commands,
    cfg: Res<GameConfig>,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
) {
    // 1. Vòng sóng quét radar quanh khủng long
    let ring_mesh = meshes.add(Annulus::new(0.92, 1.0));
    let ring_mat = materials.add(StandardMaterial {
        base_color: Color::srgba(0.22, 0.74, 0.97, 0.52),
        unlit: true,
        alpha_mode: AlphaMode::Blend,
        double_sided: true,
        cull_mode: None,
        ..default()
    });
    commands.spawn((
        Name::new("ScentPulseRing"),
        ScentPulseRing,
        Mesh3d(ring_mesh),
        MeshMaterial3d(ring_mat),
        Transform::from_rotation(Quat::from_rotation_x(-FRAC_PI_2)),
        Visibility::Hidden,
        NotShadowCaster,
    ));
    // 2. 2 cột mùi nước cố định tại Hồ Oasis & Hồ Cao Nguyên
    let water_pillar_mesh = meshes.add(Cylinder::new(1.2, 48.0));
    let water_pillar_mat = materials.add(StandardMaterial {
        base_color: Color::srgba(0.22, 0.74, 0.97, 0.42),
        unlit: true,
        alpha_mode: AlphaMode::Blend,
        ..default()
    });
    let oasis_beacon = commands
        .spawn((
            Mesh3d(water_pillar_mesh.clone()),
            MeshMaterial3d(water_pillar_mat.clone()),
            Transform::from_xyz(cfg.world.oasis_x as f32, 24.0, cfg.world.oasis_z as f32),
            NotShadowCaster,
        ))
        .id();
    let highland_beacon = commands
        .spawn((
            Mesh3d(water_pillar_mesh),
            MeshMaterial3d(water_pillar_mat),
            Transform::from_xyz(
                cfg.world.highland_lake_x as f32,
                24.0,
                cfg.world.highland_lake_z as f32,
            ),
            NotShadowCaster,
        ))
        .id();
    commands
        .spawn((
            Name::new("ScentWaterBeacons"),
            ScentWaterBeacons,
            Transform::IDENTITY,
            Visibility::Hidden,
        ))
        .add_children(&[oasis_beacon, highland_beacon]);
    // 3. Asset dùng chung cho cột mùi động (Thịt / Bụi quả / Vệt máu)
    commands.insert_resource(ScentAssets {
        meat_mesh: meshes.add(Cylinder::new(0.55, 32.0)),
        meat_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.94, 0.27, 0.27, 0.46),
            unlit: true,
            alpha_mode: AlphaMode::Blend,
            ..default()
        }),
        plant_mesh: meshes.add(Cylinder::new(0.55, 32.0)),
        plant_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.29, 0.87, 0.50, 0.44),
            unlit: true,
            alpha_mode: AlphaMode::Blend,
            ..default()
        }),
        blood_mesh: meshes.add(Cylinder::new(0.25, 6.8)),
        blood_mat: materials.add(StandardMaterial {
            base_color: Color::srgba(0.94, 0.18, 0.18, 0.52),
            unlit: true,
            alpha_mode: AlphaMode::Blend,
            ..default()
        }),
    });
    commands.init_resource::<ScentBeaconRegistry>();
}
#[allow(clippy::too_many_arguments)]
pub fn update_scent_fx(
    mut commands: Commands,
    time: Res<Time>,
    cfg: Res<GameConfig>,
    net: Res<WorldNetState>,
    settings: Res<RuntimeSettings>,
    assets: Res<ScentAssets>,
    mut beacon_reg: ResMut<ScentBeaconRegistry>,
    mut ring_q: Query<(&mut Transform, &mut Visibility), (With<ScentPulseRing>, Without<ScentWaterBeacons>, Without<DynamicScentBeacon>)>,
    mut water_q: Query<&mut Visibility, (With<ScentWaterBeacons>, Without<ScentPulseRing>, Without<DynamicScentBeacon>)>,
    mut dyn_q: Query<(&mut Transform, &mut Visibility), (With<DynamicScentBeacon>, Without<ScentPulseRing>, Without<ScentWaterBeacons>)>,
    mut refresh_timer: Local<f32>,
    mut was_active: Local<bool>,
) {
    let active = settings.scent_remaining_sec > 0.0;
    if let Ok((mut ring_tf, mut ring_vis)) = ring_q.get_single_mut() {
        let desired = if active { Visibility::Visible } else { Visibility::Hidden };
        if *ring_vis != desired {
            *ring_vis = desired;
        }
        if active {
            let progress = (1.0 - settings.scent_remaining_sec / SCENT_DURATION).clamp(0.0, 1.0);
            let radius = 3.0 + ((progress * 2.5) % 1.0) * 75.0;
            ring_tf.translation =
                Vec3::new(net.local_pos.x, net.local_pos.y + 0.35, net.local_pos.z);
            ring_tf.scale = Vec3::new(radius, radius, 1.0);
        }
    }
    if let Ok(mut w_vis) = water_q.get_single_mut() {
        let desired = if active { Visibility::Visible } else { Visibility::Hidden };
        if *w_vis != desired {
            *w_vis = desired;
        }
    }
    if !active {
        if *was_active {
            for (_, mut vis) in &mut dyn_q {
                if *vis != Visibility::Hidden {
                    *vis = Visibility::Hidden;
                }
            }
            *was_active = false;
            *refresh_timer = 0.0;
        }
        return;
    }
    *refresh_timer -= time.delta_secs();
    if *was_active && *refresh_timer > 0.0 {
        return;
    }
    let just_activated = !*was_active;
    *was_active = true;
    *refresh_timer = 0.5;
    if just_activated {
        for (_, mut vis) in &mut dyn_q {
            *vis = Visibility::Visible;
        }
    }
    // 1. Diff cột mùi thức ăn (tái sử dụng entity thay vì despawn/respawn liên tục)
    let dead_foods: Vec<String> = beacon_reg
        .foods
        .keys()
        .filter(|id| !net.foods.get(*id).is_some_and(|f| f.amount > 0))
        .cloned()
        .collect();
    for id in dead_foods {
        if let Some(e) = beacon_reg.foods.remove(&id) {
            commands.entity(e).despawn_recursive();
        }
    }
    for (id, f) in &net.foods {
        if f.amount <= 0 {
            continue;
        }
        if let Some(&entity) = beacon_reg.foods.get(id) {
            if let Ok((mut tf, mut vis)) = dyn_q.get_mut(entity) {
                if *vis != Visibility::Visible {
                    *vis = Visibility::Visible;
                }
                if (tf.translation.x - f.x as f32).abs() > 0.2
                    || (tf.translation.z - f.z as f32).abs() > 0.2
                {
                    let y = get_mesh_terrain_height(f.x, f.z, &cfg.world) as f32;
                    tf.translation = Vec3::new(f.x as f32, y + 16.0, f.z as f32);
                }
            }
        } else {
            let y = get_mesh_terrain_height(f.x, f.z, &cfg.world) as f32;
            let (mesh, mat) = if f.food_type == "meat" {
                (assets.meat_mesh.clone(), assets.meat_mat.clone())
            } else {
                (assets.plant_mesh.clone(), assets.plant_mat.clone())
            };
            let entity = commands
                .spawn((
                    DynamicScentBeacon,
                    Mesh3d(mesh),
                    MeshMaterial3d(mat),
                    Transform::from_xyz(f.x as f32, y + 16.0, f.z as f32),
                    Visibility::Visible,
                    NotShadowCaster,
                ))
                .id();
            beacon_reg.foods.insert(id.clone(), entity);
        }
    }
    // 2. Diff cột mùi vệt máu truy dấu
    let active_blood: HashSet<&str> = net.blood_trails.iter().map(|b| b.id.as_str()).collect();
    let dead_blood: Vec<String> = beacon_reg
        .bloods
        .keys()
        .filter(|id| !active_blood.contains(id.as_str()))
        .cloned()
        .collect();
    for id in dead_blood {
        if let Some(e) = beacon_reg.bloods.remove(&id) {
            commands.entity(e).despawn_recursive();
        }
    }
    for bt in &net.blood_trails {
        if let Some(&entity) = beacon_reg.bloods.get(&bt.id) {
            if let Ok((_, mut vis)) = dyn_q.get_mut(entity) {
                if *vis != Visibility::Visible {
                    *vis = Visibility::Visible;
                }
            }
        } else {
            let y = get_mesh_terrain_height(bt.x, bt.z, &cfg.world) as f32;
            let entity = commands
                .spawn((
                    DynamicScentBeacon,
                    Mesh3d(assets.blood_mesh.clone()),
                    MeshMaterial3d(assets.blood_mat.clone()),
                    Transform::from_xyz(bt.x as f32, y + 3.4, bt.z as f32),
                    Visibility::Visible,
                    NotShadowCaster,
                ))
                .id();
            beacon_reg.bloods.insert(bt.id.clone(), entity);
        }
    }
}
```

### File: `native\src\vfx\weather_fx.rs` | Size: 5624 bytes | Ext: `.rs` | Mod: 2026-11-27 22:20:09
```rust
use crate::core::states::{GraphicsQuality, RuntimeSettings};
use crate::network::sync::WorldNetState;
use bevy::pbr::NotShadowCaster;
use bevy::prelude::*;
use bevy::render::mesh::{PrimitiveTopology, VertexAttributeValues};
use bevy::render::render_asset::RenderAssetUsages;
const MAX_RAIN_DROPS: usize = 420;
const RAIN_AREA: f32 = 64.0;
const RAIN_HEIGHT: f32 = 30.0;
#[derive(Component)]
pub struct RainSheetMesh {
    pub mesh_handle: Handle<Mesh>,
    pub mat_handle: Handle<StandardMaterial>,
}
#[derive(Resource)]
pub struct RainDropPool {
    pub offsets: Vec<Vec3>,
    pub speeds: Vec<f32>,
}
impl Default for RainDropPool {
    fn default() -> Self {
        let mut offsets = Vec::with_capacity(MAX_RAIN_DROPS);
        let mut speeds = Vec::with_capacity(MAX_RAIN_DROPS);
        for i in 0..MAX_RAIN_DROPS {
            let fi = i as f32;
            let rx = hash01(fi * 12.9898 + 1.0) - 0.5;
            let ry = hash01(fi * 78.233 + 2.0);
            let rz = hash01(fi * 37.719 + 3.0) - 0.5;
            offsets.push(Vec3::new(rx * RAIN_AREA, ry * RAIN_HEIGHT, rz * RAIN_AREA));
            speeds.push(26.0 + hash01(fi * 93.989 + 4.0) * 14.0);
        }
        Self { offsets, speeds }
    }
}
pub fn spawn_weather_fx(
    mut commands: Commands,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
) {
    let vert_count = MAX_RAIN_DROPS * 3;
    let positions = vec![[0.0_f32, -9999.0, 0.0]; vert_count];
    let normals = vec![[0.0_f32, 0.0, 1.0]; vert_count];
    let uvs = vec![[0.0_f32, 0.0]; vert_count];
    let mut mesh = Mesh::new(
        PrimitiveTopology::TriangleList,
        RenderAssetUsages::MAIN_WORLD | RenderAssetUsages::RENDER_WORLD,
    );
    mesh.insert_attribute(Mesh::ATTRIBUTE_POSITION, positions);
    mesh.insert_attribute(Mesh::ATTRIBUTE_NORMAL, normals);
    mesh.insert_attribute(Mesh::ATTRIBUTE_UV_0, uvs);
    let mesh_handle = meshes.add(mesh);
    let mat_handle = materials.add(StandardMaterial {
        base_color: Color::srgba(0.80, 0.86, 0.94, 0.34),
        unlit: true,
        alpha_mode: AlphaMode::Blend,
        double_sided: true,
        cull_mode: None,
        ..default()
    });
    commands.spawn((
        Name::new("WeatherRainSheet"),
        RainSheetMesh {
            mesh_handle: mesh_handle.clone(),
            mat_handle: mat_handle.clone(),
        },
        Mesh3d(mesh_handle),
        MeshMaterial3d(mat_handle),
        Transform::IDENTITY,
        Visibility::Hidden,
        NotShadowCaster,
    ));
}
#[allow(clippy::too_many_arguments)]
pub fn update_weather_fx(
    time: Res<Time>,
    net: Res<WorldNetState>,
    settings: Res<RuntimeSettings>,
    mut pool: ResMut<RainDropPool>,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
    mut rain_q: Query<(&RainSheetMesh, &mut Visibility)>,
    mut prev_storm: Local<Option<bool>>,
) {
    let Ok((sheet, mut vis)) = rain_q.get_single_mut() else {
        return;
    };
    let is_storm = net.weather == "storm";
    let is_raining = is_storm || net.weather == "rain";
    if !is_raining {
        if *vis != Visibility::Hidden {
            *vis = Visibility::Hidden;
        }
        return;
    }
    if *vis != Visibility::Visible {
        *vis = Visibility::Visible;
    }
    let dt = time.delta_secs().min(0.08);
    let active_drops = match settings.quality {
        GraphicsQuality::Low => if is_storm { 180 } else { 120 },
        GraphicsQuality::Medium => if is_storm { 300 } else { 200 },
        GraphicsQuality::High => if is_storm { 420 } else { 290 },
    };
    let wind_x = if is_storm { 5.2 } else { 1.6 };
    let streak_len = if is_storm { 1.45 } else { 1.0 };
    let fall_mult = if is_storm { 1.35 } else { 1.0 };
    let half_w = 0.035;
    let p = net.local_pos;
    if *prev_storm != Some(is_storm) {
        *prev_storm = Some(is_storm);
        if let Some(mat) = materials.get_mut(&sheet.mat_handle) {
            let alpha = if is_storm { 0.44 } else { 0.30 };
            mat.base_color = Color::srgba(0.80, 0.86, 0.94, alpha);
        }
    }
    let Some(mesh) = meshes.get_mut(&sheet.mesh_handle) else {
        return;
    };
    let Some(VertexAttributeValues::Float32x3(positions)) =
        mesh.attribute_mut(Mesh::ATTRIBUTE_POSITION)
    else {
        return;
    };
    let t_seed = time.elapsed_secs();
    for i in 0..MAX_RAIN_DROPS {
        let vi = i * 3;
        if i >= active_drops {
            positions[vi] = [0.0, -9999.0, 0.0];
            positions[vi + 1] = [0.0, -9999.0, 0.0];
            positions[vi + 2] = [0.0, -9999.0, 0.0];
            continue;
        }
        let speed = pool.speeds[i];
        let off = &mut pool.offsets[i];
        off.y -= speed * fall_mult * dt;
        off.x += wind_x * dt;
        if off.y < -2.0 {
            let s = (i as f32) * 1.37 + t_seed;
            off.y = RAIN_HEIGHT;
            off.x = (hash01(s * 12.9898) - 0.5) * RAIN_AREA;
            off.z = (hash01(s * 78.233) - 0.5) * RAIN_AREA;
        }
        let wx = p.x + off.x;
        let wy = p.y + off.y;
        let wz = p.z + off.z;
        let tx = wx - wind_x * 0.05;
        let ty = wy + streak_len;
        positions[vi] = [wx, wy, wz];
        positions[vi + 1] = [tx - half_w, ty, wz];
        positions[vi + 2] = [tx + half_w, ty, wz + half_w];
    }
}
fn hash01(v: f32) -> f32 {
    (v.sin() * 43758.545).fract().abs()
}
```

### File: `native\src\world\atmosphere.rs` | Size: 21369 bytes | Ext: `.rs` | Mod: 2026-11-27 23:09:45
```rust
use crate::core::config::GameConfig;
use crate::core::states::{GraphicsQuality, RuntimeSettings};
use crate::network::sync::WorldNetState;
use bevy::pbr::{CascadeShadowConfigBuilder, DistanceFog, FogFalloff, NotShadowCaster, NotShadowReceiver};
use bevy::prelude::*;
use bevy::render::camera::Exposure;
use bevy::render::mesh::{Indices, PrimitiveTopology, VertexAttributeValues};
use bevy::render::render_asset::RenderAssetUsages;
#[derive(Clone, Copy)]
struct WeatherProfile {
    fog_weight: f32,
    storm_weight: f32,
}
fn weather_profile(weather: &str) -> WeatherProfile {
    match weather {
        "fog" => WeatherProfile {
            fog_weight: 1.0,
            storm_weight: 0.15,
        },
        "rain" => WeatherProfile {
            fog_weight: 0.55,
            storm_weight: 0.55,
        },
        "storm" => WeatherProfile {
            fog_weight: 0.85,
            storm_weight: 1.0,
        },
        _ => WeatherProfile {
            fog_weight: 0.0,
            storm_weight: 0.0,
        },
    }
}
#[derive(Resource)]
pub struct AtmosphereState {
    pub day_factor: f32,
    pub night_factor: f32,
    pub nv_strength: f32,
    pub fog_blend: f32,
    pub storm_blend: f32,
    pub lightning_flash: f32,
    pub effective_fog_end: f32,
    pub sky_horizon: [f32; 3],
    pub sky_zenith: [f32; 3],
    next_lightning_sec: f32,
}
impl Default for AtmosphereState {
    fn default() -> Self {
        Self {
            day_factor: 1.0,
            night_factor: 0.0,
            nv_strength: 0.0,
            fog_blend: 0.0,
            storm_blend: 0.0,
            lightning_flash: 0.0,
            effective_fog_end: 420.0,
            sky_horizon: [0.45, 0.61, 0.70],
            sky_zenith: [0.18, 0.42, 0.72],
            next_lightning_sec: 8.0,
        }
    }
}
#[derive(Component)]
pub struct SunMoonLight;
#[derive(Component)]
pub struct SunOrb;
#[derive(Component)]
pub struct MoonOrb;
#[derive(Component)]
pub struct NightVisionLight;
#[derive(Component)]
pub struct SkyDome {
    pub mesh_handle: Handle<Mesh>,
    pub vertex_heights: Vec<f32>,
}
#[derive(Component)]
pub struct StarfieldDome {
    pub mat_handle: Handle<StandardMaterial>,
}
fn build_sky_dome_mesh(radius: f32, rings: usize, sectors: usize) -> (Mesh, Vec<f32>) {
    let mut positions = Vec::with_capacity((rings + 1) * (sectors + 1));
    let mut normals = Vec::with_capacity((rings + 1) * (sectors + 1));
    let mut colors = Vec::with_capacity((rings + 1) * (sectors + 1));
    let mut vertex_heights = Vec::with_capacity((rings + 1) * (sectors + 1));
    let mut indices = Vec::with_capacity(rings * sectors * 6);
    for r in 0..=rings {
        let v = r as f32 / rings as f32;
        let phi = -0.20 + v * (std::f32::consts::FRAC_PI_2 + 0.20);
        let y = phi.sin() * radius;
        let ring_r = phi.cos() * radius;
        let h_t = (y / 380.0).clamp(0.0, 1.0).powf(0.65);
        for s in 0..=sectors {
            let u = s as f32 / sectors as f32;
            let theta = u * std::f32::consts::TAU;
            let x = theta.cos() * ring_r;
            let z = theta.sin() * ring_r;
            positions.push([x, y, z]);
            normals.push([0.0, -1.0, 0.0]);
            colors.push([0.45, 0.61, 0.70, 1.0]);
            vertex_heights.push(h_t);
        }
    }
    let stride = sectors + 1;
    for r in 0..rings {
        for s in 0..sectors {
            let a = (r * stride + s) as u32;
            let b = ((r + 1) * stride + s) as u32;
            let c = ((r + 1) * stride + s + 1) as u32;
            let d = (r * stride + s + 1) as u32;
            indices.extend_from_slice(&[a, d, b, b, d, c]);
        }
    }
    let mut mesh = Mesh::new(
        PrimitiveTopology::TriangleList,
        RenderAssetUsages::MAIN_WORLD | RenderAssetUsages::RENDER_WORLD,
    );
    mesh.insert_attribute(Mesh::ATTRIBUTE_POSITION, positions);
    mesh.insert_attribute(Mesh::ATTRIBUTE_NORMAL, normals);
    mesh.insert_attribute(Mesh::ATTRIBUTE_COLOR, colors);
    mesh.insert_indices(Indices::U32(indices));
    (mesh, vertex_heights)
}
fn build_starfield_mesh(radius: f32, count: usize) -> Mesh {
    let mut positions = Vec::with_capacity(count * 3);
    let mut normals = Vec::with_capacity(count * 3);
    for i in 0..count {
        let fi = i as f32;
        let h1 = ((fi * 12.9898 + 1.7).sin() * 43758.545).fract().abs();
        let h2 = ((fi * 78.233 + 3.1).sin() * 29731.123).fract().abs();
        let theta = h1 * std::f32::consts::TAU;
        let phi = 0.16 + h2 * 1.25;
        let dir = Vec3::new(
            phi.cos() * theta.cos(),
            phi.sin(),
            phi.cos() * theta.sin(),
        )
        .normalize();
        let center = dir * radius;
        let tangent = dir.cross(Vec3::Y).normalize_or_zero();
        let bitangent = dir.cross(tangent).normalize_or_zero();
        let size = 1.1 + (i % 3) as f32 * 0.55;
        let p0 = center + bitangent * size;
        let p1 = center - tangent * size - bitangent * (size * 0.6);
        let p2 = center + tangent * size - bitangent * (size * 0.6);
        positions.push(p0.to_array());
        positions.push(p1.to_array());
        positions.push(p2.to_array());
        let n = (-dir).to_array();
        normals.push(n);
        normals.push(n);
        normals.push(n);
    }
    let mut mesh = Mesh::new(
        PrimitiveTopology::TriangleList,
        RenderAssetUsages::RENDER_WORLD,
    );
    mesh.insert_attribute(Mesh::ATTRIBUTE_POSITION, positions);
    mesh.insert_attribute(Mesh::ATTRIBUTE_NORMAL, normals);
    mesh
}
pub fn setup_atmosphere(
    mut commands: Commands,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
) {
    // 1. Nguồn sáng chính (Mặt trời ban ngày / Ánh trăng ban đêm), shadow cascade gọn nhẹ cho GPU tích hợp
    let cascades = CascadeShadowConfigBuilder {
        num_cascades: 2,
        first_cascade_far_bound: 32.0,
        maximum_distance: 105.0,
        ..default()
    }
    .build();
    commands.spawn((
        Name::new("SunMoonLight"),
        SunMoonLight,
        DirectionalLight {
            illuminance: 15_500.0,
            shadows_enabled: true,
            color: Color::srgb(1.0, 0.94, 0.86),
            ..default()
        },
        cascades,
        Transform::from_xyz(60.0, 90.0, 40.0).looking_at(Vec3::ZERO, Vec3::Y),
    ));
    // 2. Vòm bầu trời gradient (zenith -> đường chân trời, không bị distance fog che)
    let (sky_mesh, vertex_heights) = build_sky_dome_mesh(435.0, 12, 20);
    let sky_mesh_handle = meshes.add(sky_mesh);
    let sky_mat = materials.add(StandardMaterial {
        base_color: Color::WHITE,
        unlit: true,
        fog_enabled: false,
        double_sided: true,
        cull_mode: None,
        ..default()
    });
    commands.spawn((
        Name::new("SkyDome"),
        SkyDome {
            mesh_handle: sky_mesh_handle.clone(),
            vertex_heights,
        },
        Mesh3d(sky_mesh_handle),
        MeshMaterial3d(sky_mat),
        Transform::IDENTITY,
        NotShadowCaster,
        NotShadowReceiver,
    ));
    // 3. Mặt trời ban ngày + hào quang
    let sun_mesh = meshes.add(Sphere::new(16.0));
    let sun_mat = materials.add(StandardMaterial {
        base_color: Color::srgb(1.0, 0.96, 0.82),
        emissive: LinearRgba::rgb(2.2, 1.8, 1.1),
        unlit: true,
        fog_enabled: false,
        ..default()
    });
    let sun_halo_mesh = meshes.add(Sphere::new(28.0));
    let sun_halo_mat = materials.add(StandardMaterial {
        base_color: Color::srgba(1.0, 0.86, 0.56, 0.24),
        unlit: true,
        fog_enabled: false,
        alpha_mode: AlphaMode::Blend,
        ..default()
    });
    let sun_halo = commands
        .spawn((
            Mesh3d(sun_halo_mesh),
            MeshMaterial3d(sun_halo_mat),
            Transform::IDENTITY,
            NotShadowCaster,
        ))
        .id();
    commands
        .spawn((
            Name::new("SunOrb"),
            SunOrb,
            Mesh3d(sun_mesh),
            MeshMaterial3d(sun_mat),
            Transform::from_xyz(240.0, 220.0, 120.0),
            NotShadowCaster,
        ))
        .add_child(sun_halo);
    // 4. Mặt trăng + bầu trời sao ban đêm (fog_enabled: false để không bị sương mù xóa mất)
    let moon_mesh = meshes.add(Sphere::new(16.0));
    let moon_mat = materials.add(StandardMaterial {
        base_color: Color::srgb(0.95, 0.98, 1.0),
        emissive: LinearRgba::rgb(0.8, 0.9, 1.2),
        unlit: true,
        fog_enabled: false,
        ..default()
    });
    commands.spawn((
        Name::new("MoonOrb"),
        MoonOrb,
        Mesh3d(moon_mesh),
        MeshMaterial3d(moon_mat),
        Transform::from_xyz(-260.0, 220.0, -140.0),
        Visibility::Hidden,
        NotShadowCaster,
    ));
    let star_mesh = meshes.add(build_starfield_mesh(415.0, 96));
    let star_mat = materials.add(StandardMaterial {
        base_color: Color::srgba(0.92, 0.96, 1.0, 0.0),
        unlit: true,
        fog_enabled: false,
        alpha_mode: AlphaMode::Blend,
        double_sided: true,
        cull_mode: None,
        ..default()
    });
    commands.spawn((
        Name::new("StarfieldDome"),
        StarfieldDome {
            mat_handle: star_mat.clone(),
        },
        Mesh3d(star_mesh),
        MeshMaterial3d(star_mat),
        Transform::IDENTITY,
        Visibility::Hidden,
        NotShadowCaster,
    ));
    // 5. Đèn Night Vision [N] bám theo nhân vật (tắt bóng để không tốn GPU)
    commands.spawn((
        Name::new("NightVisionLight"),
        NightVisionLight,
        PointLight {
            color: Color::srgb(0.65, 0.96, 0.82),
            intensity: 0.0,
            range: 55.0,
            shadows_enabled: false,
            ..default()
        },
        Transform::from_xyz(0.0, 9.0, 0.0),
        Visibility::Hidden,
    ));
}
#[allow(clippy::too_many_arguments)]
pub fn update_atmosphere(
    time: Res<Time>,
    cfg: Res<GameConfig>,
    net: Res<WorldNetState>,
    settings: Res<RuntimeSettings>,
    mut atmo: ResMut<AtmosphereState>,
    mut clear_color: ResMut<ClearColor>,
    mut ambient: ResMut<AmbientLight>,
    mut sun_q: Query<
        (&mut DirectionalLight, &mut Transform),
        (
            With<SunMoonLight>,
            Without<MoonOrb>,
            Without<SunOrb>,
            Without<NightVisionLight>,
            Without<SkyDome>,
            Without<StarfieldDome>,
        ),
    >,
    mut nv_q: Query<
        (&mut PointLight, &mut Transform, &mut Visibility),
        (
            With<NightVisionLight>,
            Without<SunMoonLight>,
            Without<SunOrb>,
            Without<MoonOrb>,
            Without<SkyDome>,
            Without<StarfieldDome>,
        ),
    >,
    mut cam_q: Query<(&mut DistanceFog, Option<&mut Exposure>), With<Camera3d>>,
) {
    let dt = time.delta_secs().min(0.1);
    let prof = weather_profile(&net.weather);
    let blend_speed = (dt * 0.7).min(1.0);
    atmo.fog_blend += (prof.fog_weight - atmo.fog_blend) * blend_speed;
    atmo.storm_blend += (prof.storm_weight - atmo.storm_blend) * blend_speed;
    // Sấm chớp khi bão giông
    if net.weather == "storm" {
        atmo.next_lightning_sec -= dt;
        if atmo.next_lightning_sec <= 0.0 {
            atmo.lightning_flash = 1.0;
            let pseudo = ((time.elapsed_secs() * 17.31).sin().abs()) * 11.0;
            atmo.next_lightning_sec = 8.0 + pseudo;
        }
    }
    if atmo.lightning_flash > 0.0 {
        atmo.lightning_flash = (atmo.lightning_flash - dt * 2.8).max(0.0);
    }
    let sun_angle = (net.world_time - 0.25) * std::f32::consts::TAU;
    let sun_height = sun_angle.sin();
    let sun_dir = Vec3::new(sun_angle.cos() * 140.0, sun_height * 140.0, 60.0);
    let moon_dir = Vec3::new(-sun_dir.x, -sun_dir.y, -55.0);
    let day = ((sun_height + 0.10) / 0.48).clamp(0.0, 1.0);
    let night = 1.0 - day;
    let twilight = 1.0 - (sun_height.abs() / 0.28).min(1.0);
    let nv_strength = if settings.night_vision {
        ((night - 0.12) / 0.45).clamp(0.0, 1.0)
    } else {
        0.0
    };
    atmo.day_factor = day;
    atmo.night_factor = night;
    atmo.nv_strength = nv_strength;
    let spec = cfg.get_species(&net.my_model);
    let nv_radius = if spec.is_carnivore() { 55.0 } else { 42.0 };
    let flash = atmo.lightning_flash;
    let storm = atmo.storm_blend;
    let fog_w = atmo.fog_blend;
    // 1. Màu đường chân trời & thiên đỉnh bầu trời
    let mut horizon = lerp3([0.045, 0.09, 0.18], [0.56, 0.72, 0.80], day);
    let mut zenith = lerp3([0.015, 0.035, 0.09], [0.18, 0.42, 0.72], day);
    if twilight > 0.08 {
        horizon = lerp3(horizon, [0.85, 0.46, 0.29], twilight * 0.56);
        zenith = lerp3(zenith, [0.24, 0.22, 0.44], twilight * 0.40);
    }
    if storm > 0.01 {
        horizon = lerp3(horizon, [0.14, 0.18, 0.24], storm * (0.45 + day * 0.45));
        zenith = lerp3(zenith, [0.06, 0.09, 0.13], storm * (0.5 + day * 0.4));
    }
    if nv_strength > 0.01 {
        horizon = lerp3(horizon, [0.02, 0.08, 0.05], nv_strength * 0.85);
        zenith = lerp3(zenith, [0.01, 0.04, 0.03], nv_strength * 0.85);
    }
    if flash > 0.01 {
        horizon = lerp3(horizon, [0.88, 0.94, 1.0], flash * 0.55);
        zenith = lerp3(zenith, [0.75, 0.86, 1.0], flash * 0.45);
    }
    atmo.sky_horizon = horizon;
    atmo.sky_zenith = zenith;
    clear_color.0 = Color::srgb(horizon[0], horizon[1], horizon[2]);
    // 2. Khoảng cách sương mù & Exposure trên Camera
    let normal_start = (45.0 + (125.0 - 45.0) * day) * (1.0 - fog_w * 0.70);
    let normal_end = (190.0 + (420.0 - 190.0) * day) * (1.0 - fog_w * 0.66);
    let fog_start = normal_start + (nv_radius * 0.45 - normal_start) * nv_strength;
    let fog_end = normal_end + (nv_radius * 1.15 - normal_end) * nv_strength;
    atmo.effective_fog_end = fog_end;
    for (mut fog, exposure_opt) in &mut cam_q {
        fog.color = Color::srgb(horizon[0], horizon[1], horizon[2]);
        fog.falloff = FogFalloff::Linear {
            start: fog_start.max(8.0),
            end: fog_end.max(38.0),
        };
        if let Some(mut exposure) = exposure_opt {
            let base_ev = 9.7 - (settings.brightness - 1.0).clamp(-0.4, 1.4) * 1.5;
            exposure.ev100 = (base_ev - nv_strength * 0.6 - flash * 1.2).clamp(6.8, 12.0);
        }
    }
    // 3. Ánh sáng môi trường (Ambient)
    let amb_lux =
        (110.0 + 410.0 * day) * (1.0 - storm * 0.28) + nv_strength * 150.0 + flash * 450.0;
    ambient.brightness = amb_lux;
    ambient.color = if nv_strength > 0.25 {
        Color::srgb(0.65, 0.95, 0.82)
    } else if twilight > 0.25 {
        let c = lerp3([0.85, 0.91, 0.95], [0.98, 0.76, 0.60], twilight * 0.55);
        Color::srgb(c[0], c[1], c[2])
    } else {
        let c = lerp3([0.32, 0.45, 0.68], [0.88, 0.93, 0.98], day);
        Color::srgb(c[0], c[1], c[2])
    };
    let p = net.local_pos;
    // 4. Đèn định hướng Mặt trời / Mặt trăng bám theo người chơi
    if let Ok((mut light, mut tf)) = sun_q.get_single_mut() {
        light.shadows_enabled = settings.quality != GraphicsQuality::Low;
        if day >= 0.22 {
            let pos = Vec3::new(p.x + sun_dir.x * 0.5, p.y + sun_dir.y.max(36.0), p.z + sun_dir.z * 0.5);
            *tf = Transform::from_translation(pos).looking_at(p, Vec3::Y);
            light.illuminance =
                (5_500.0 + day * 12_000.0) * (1.0 - storm * 0.55) + flash * 18_000.0;
            light.color = if flash > 0.2 {
                Color::srgb(0.88, 0.95, 1.0)
            } else if twilight > 0.18 {
                let c = lerp3([1.0, 0.94, 0.85], [1.0, 0.72, 0.48], twilight * 0.7);
                Color::srgb(c[0], c[1], c[2])
            } else {
                Color::srgb(1.0, 0.94, 0.85)
            };
        } else {
            let pos = Vec3::new(
                p.x + moon_dir.x * 0.5,
                p.y + moon_dir.y.abs().max(42.0),
                p.z + moon_dir.z * 0.5,
            );
            *tf = Transform::from_translation(pos).looking_at(p, Vec3::Y);
            light.illuminance =
                (1_800.0 * (0.75 + night * 0.25) * (1.0 - nv_strength * 0.35) * (1.0 - storm * 0.4))
                    + flash * 20_000.0;
            light.color = if flash > 0.2 {
                Color::srgb(0.88, 0.95, 1.0)
            } else {
                Color::srgb(0.72, 0.83, 1.0)
            };
        }
    }
    // 5. Đèn Night Vision [N]
    if let Ok((mut pt, mut tf, mut vis)) = nv_q.get_single_mut() {
        let active = nv_strength > 0.02;
        let desired = if active { Visibility::Visible } else { Visibility::Hidden };
        if *vis != desired {
            *vis = desired;
        }
        if active {
            tf.translation = Vec3::new(p.x, p.y + 8.5, p.z);
            pt.range = nv_radius;
            pt.intensity = 2_400_000.0 * nv_strength;
        } else {
            pt.intensity = 0.0;
        }
    }
}
#[allow(clippy::too_many_arguments)]
pub fn update_sky_and_celestials(
    time: Res<Time>,
    net: Res<WorldNetState>,
    atmo: Res<AtmosphereState>,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
    mut sun_orb_q: Query<
        (&mut Transform, &mut Visibility),
        (
            With<SunOrb>,
            Without<MoonOrb>,
            Without<SkyDome>,
            Without<StarfieldDome>,
        ),
    >,
    mut moon_q: Query<
        (&mut Transform, &mut Visibility),
        (
            With<MoonOrb>,
            Without<SunOrb>,
            Without<SkyDome>,
            Without<StarfieldDome>,
        ),
    >,
    mut sky_q: Query<
        (&SkyDome, &mut Transform),
        (Without<SunOrb>, Without<MoonOrb>, Without<StarfieldDome>),
    >,
    mut star_q: Query<
        (&StarfieldDome, &mut Transform, &mut Visibility),
        (Without<SunOrb>, Without<MoonOrb>, Without<SkyDome>),
    >,
    mut sky_timer: Local<f32>,
    mut prev_star_alpha: Local<f32>,
) {
    let dt = time.delta_secs().min(0.1);
    let p = net.local_pos;
    let sun_angle = (net.world_time - 0.25) * std::f32::consts::TAU;
    let sun_dir = Vec3::new(sun_angle.cos() * 140.0, sun_angle.sin() * 140.0, 60.0);
    let moon_dir = Vec3::new(-sun_dir.x, -sun_dir.y, -55.0);
    // 1. Bầu trời SkyDome + màu gradient đỉnh trời -> đường chân trời (~12Hz)
    *sky_timer -= dt;
    for (sky_dome, mut sky_tf) in &mut sky_q {
        sky_tf.translation = Vec3::new(p.x, 0.0, p.z);
        if *sky_timer <= 0.0 {
            if let Some(mesh) = meshes.get_mut(&sky_dome.mesh_handle) {
                if let Some(VertexAttributeValues::Float32x4(colors)) =
                    mesh.attribute_mut(Mesh::ATTRIBUTE_COLOR)
                {
                    for (idx, &grad) in sky_dome.vertex_heights.iter().enumerate() {
                        if idx < colors.len() {
                            let c = lerp3(atmo.sky_horizon, atmo.sky_zenith, grad);
                            colors[idx] = [c[0], c[1], c[2], 1.0];
                        }
                    }
                }
            }
        }
    }
    if *sky_timer <= 0.0 {
        *sky_timer = 0.08;
    }
    // 2. Mặt trời, Mặt trăng & Bầu trời sao
    let storm = atmo.storm_blend;
    let night = atmo.night_factor;
    if let Ok((mut tf, mut vis)) = sun_orb_q.get_single_mut() {
        let show_sun = sun_dir.y > -20.0 && storm < 0.7;
        let desired = if show_sun { Visibility::Visible } else { Visibility::Hidden };
        if *vis != desired {
            *vis = desired;
        }
        if show_sun {
            tf.translation = Vec3::new(
                p.x + sun_dir.x * 2.5,
                (sun_dir.y * 2.5).max(12.0),
                p.z + sun_dir.z * 2.5,
            );
        }
    }
    if let Ok((mut tf, mut vis)) = moon_q.get_single_mut() {
        let show_moon = moon_dir.y > -18.0 && storm < 0.65;
        let desired = if show_moon { Visibility::Visible } else { Visibility::Hidden };
        if *vis != desired {
            *vis = desired;
        }
        if show_moon {
            tf.translation = Vec3::new(
                p.x + moon_dir.x * 2.5,
                (moon_dir.y * 2.5).max(36.0),
                p.z + moon_dir.z * 2.5,
            );
        }
    }
    if let Ok((star_dome, mut star_tf, mut star_vis)) = star_q.get_single_mut() {
        let star_alpha = (night * 0.85 * (1.0 - storm * 0.9)).clamp(0.0, 0.85);
        let desired = if star_alpha > 0.05 { Visibility::Visible } else { Visibility::Hidden };
        if *star_vis != desired {
            *star_vis = desired;
        }
        if star_alpha > 0.05 {
            star_tf.translation = Vec3::new(p.x, 0.0, p.z);
            if (*prev_star_alpha - star_alpha).abs() > 0.02 {
                *prev_star_alpha = star_alpha;
                if let Some(mat) = materials.get_mut(&star_dome.mat_handle) {
                    mat.base_color = Color::srgba(0.92, 0.96, 1.0, star_alpha);
                }
            }
        }
    }
}
fn lerp3(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ]
}
```

### File: `native\src\world\foliage.rs` | Size: 10485 bytes | Ext: `.rs` | Mod: 2026-11-27 22:20:09
```rust
use super::atmosphere::AtmosphereState;
use super::material_fix::SceneMaterialPolicy;
use crate::core::config::GameConfig;
use crate::core::math_terrain::{get_mesh_terrain_height, is_near_water, WorldObstacles};
use crate::core::states::RuntimeSettings;
use crate::network::sync::WorldNetState;
use bevy::prelude::*;
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum CullTier {
    Tree,
    Rock,
    Detail,
    Item,
}
/// Gắn lên bất kỳ vật thể môi trường nào (cây, đá, dương xỉ, bụi cỏ, tổ trứng...) để tự động culling 60 FPS.
#[derive(Component)]
pub struct DistanceCulled {
    pub world_xz: Vec2,
    pub tier: CullTier,
    pub extra_radius: f32,
    pub density_rank: f32,
}
struct FoliageLayerSpec {
    label: &'static str,
    asset_rel: String,
    count: usize,
    min_dist: f64,
    dist_span: f64,
    dist_step: f64,
    phase: f64,
    min_y: f64,
    max_y: f64,
    base_scale: f32,
    scale_step: f32,
    scale_mod: usize,
    sink_y: f32,
    tier: CullTier,
    policy: SceneMaterialPolicy,
}
pub fn spawn_foliage_and_rocks(
    mut commands: Commands,
    cfg: Res<GameConfig>,
    obstacles: Res<WorldObstacles>,
    asset_server: Res<AssetServer>,
) {
    let wcfg = &cfg.world;
    // 1. Sinh 140 tảng đá khớp chính xác tọa độ va chạm của Server Go (luân phiên 2 model đá thực tế)
    let rock_a: Handle<Scene> = asset_server.load(format!("{}#Scene0", cfg.env.rock_moss_set));
    let rock_b: Handle<Scene> = asset_server.load(format!("{}#Scene0", cfg.env.rock_pitted_mossy));
    let rock_policy = SceneMaterialPolicy::rock();
    for (idx, rock) in obstacles.rocks.iter().enumerate() {
        let ground_y = get_mesh_terrain_height(rock.x, rock.z, wcfg) as f32;
        let scene_handle = if idx % 3 == 0 {
            rock_b.clone()
        } else {
            rock_a.clone()
        };
        let scale = Vec3::new(rock.scale.x * 0.72, rock.scale.y * 0.62, rock.scale.z * 0.72);
        commands.spawn((
            Name::new("WorldRock"),
            SceneRoot(scene_handle),
            rock_policy,
            DistanceCulled {
                world_xz: Vec2::new(rock.x as f32, rock.z as f32),
                tier: CullTier::Rock,
                extra_radius: rock.radius as f32,
                density_rank: 0.0,
            },
            Transform::from_xyz(rock.x as f32, ground_y - 0.35, rock.z as f32)
                .with_rotation(Quat::from_rotation_y(rock.rot))
                .with_scale(scale),
        ));
    }
    // 2. Bảng cấu hình sinh thái thực vật — sau này thêm loài cây / biome mới chỉ cần thêm 1 phần tử
    let layers = vec![
        FoliageLayerSpec {
            label: "SpruceTree",
            asset_rel: cfg.env.spruce_tree.clone(),
            count: 135,
            min_dist: 34.0,
            dist_span: 355.0,
            dist_step: 27.3,
            phase: 0.0,
            min_y: -14.0,
            max_y: 23.0,
            base_scale: 1.05,
            scale_step: 0.16,
            scale_mod: 5,
            sink_y: 0.25,
            tier: CullTier::Tree,
            policy: SceneMaterialPolicy::foliage_tree(true),
        },
        FoliageLayerSpec {
            label: "PineSapling",
            asset_rel: cfg.env.pine_sapling.clone(),
            count: 95,
            min_dist: 28.0,
            dist_span: 345.0,
            dist_step: 23.7,
            phase: 0.85,
            min_y: -14.0,
            max_y: 22.0,
            base_scale: 1.45,
            scale_step: 0.28,
            scale_mod: 4,
            sink_y: 0.14,
            tier: CullTier::Tree,
            policy: SceneMaterialPolicy::foliage_tree(false),
        },
        FoliageLayerSpec {
            label: "ForestFern",
            asset_rel: cfg.env.fern.clone(),
            count: 180,
            min_dist: 16.0,
            dist_span: 335.0,
            dist_step: 17.9,
            phase: 0.55,
            min_y: -14.0,
            max_y: 18.0,
            base_scale: 1.35,
            scale_step: 0.32,
            scale_mod: 4,
            sink_y: 0.05,
            tier: CullTier::Detail,
            policy: SceneMaterialPolicy::foliage_ground(),
        },
        FoliageLayerSpec {
            label: "WildWeed",
            asset_rel: cfg.env.weed.clone(),
            count: 190,
            min_dist: 10.0,
            dist_span: 330.0,
            dist_step: 13.4,
            phase: 2.1,
            min_y: -14.0,
            max_y: 16.0,
            base_scale: 1.15,
            scale_step: 0.25,
            scale_mod: 5,
            sink_y: 0.04,
            tier: CullTier::Detail,
            policy: SceneMaterialPolicy::foliage_ground(),
        },
    ];
    for layer in layers {
        let scene_handle: Handle<Scene> = asset_server.load(format!("{}#Scene0", layer.asset_rel));
        for i in 0..layer.count {
            let fi = i as f64;
            let angle = fi * 2.3999632 + layer.phase + (i % 7) as f64 * 0.13;
            let dist = layer.min_dist + (fi * layer.dist_step) % layer.dist_span;
            let x = angle.cos() * dist;
            let z = angle.sin() * dist;
            if is_near_water(x, z, wcfg) {
                continue;
            }
            let y = get_mesh_terrain_height(x, z, wcfg);
            if y < layer.min_y || y > layer.max_y {
                continue;
            }
            let s = layer.base_scale + (i % layer.scale_mod) as f32 * layer.scale_step;
            let tilt_x = ((i % 5) as f32 - 2.0) * 0.015;
            let tilt_z = ((i % 3) as f32 - 1.0) * 0.015;
            let rot = Quat::from_euler(EulerRot::YXZ, (i as f32) * 1.43, tilt_x, tilt_z);
            commands.spawn((
                Name::new(layer.label),
                SceneRoot(scene_handle.clone()),
                layer.policy,
                DistanceCulled {
                    world_xz: Vec2::new(x as f32, z as f32),
                    tier: layer.tier,
                    extra_radius: if layer.tier == CullTier::Tree { 8.0 } else { 2.0 },
                    density_rank: ((i * 37) % 100) as f32 / 100.0,
                },
                Transform::from_xyz(x as f32, (y as f32) - layer.sink_y, z as f32)
                    .with_rotation(rot)
                    .with_scale(Vec3::splat(s)),
            ));
        }
    }
    // 3. Cỏ ven bờ 2 hồ nước Oasis & Highland Lake
    let weed_handle: Handle<Scene> = asset_server.load(format!("{}#Scene0", cfg.env.weed));
    let weed_policy = SceneMaterialPolicy::foliage_ground();
    spawn_shore_ring(
        &mut commands,
        &weed_handle,
        weed_policy,
        wcfg,
        wcfg.oasis_x,
        wcfg.oasis_z,
        wcfg.oasis_radius,
        28,
    );
    spawn_shore_ring(
        &mut commands,
        &weed_handle,
        weed_policy,
        wcfg,
        wcfg.highland_lake_x,
        wcfg.highland_lake_z,
        wcfg.highland_lake_radius,
        32,
    );
}
#[allow(clippy::too_many_arguments)]
fn spawn_shore_ring(
    commands: &mut Commands,
    scene_handle: &Handle<Scene>,
    policy: SceneMaterialPolicy,
    wcfg: &crate::core::config::WorldConfig,
    lx: f64,
    lz: f64,
    radius: f64,
    count: usize,
) {
    for i in 0..count {
        let a = (i as f64 / count as f64) * std::f64::consts::TAU + (i % 3) as f64 * 0.05;
        let r = radius + 2.8 + (i % 4) as f64 * 1.3;
        let x = lx + a.cos() * r;
        let z = lz + a.sin() * r;
        let y = get_mesh_terrain_height(x, z, wcfg);
        if y > -0.7 && y < 2.6 {
            let s = 1.25 + (i % 3) as f32 * 0.3;
            commands.spawn((
                Name::new("ShoreWeed"),
                SceneRoot(scene_handle.clone()),
                policy,
                DistanceCulled {
                    world_xz: Vec2::new(x as f32, z as f32),
                    tier: CullTier::Detail,
                    extra_radius: 2.0,
                    density_rank: ((i * 37) % 100) as f32 / 100.0,
                },
                Transform::from_xyz(x as f32, (y as f32) - 0.04, z as f32)
                    .with_rotation(Quat::from_rotation_y(a as f32))
                    .with_scale(Vec3::splat(s)),
            ));
        }
    }
}
/// Hệ thống Distance + Density Culling có tiết lưu (chạy tối đa ~8Hz) + tự cắt tầm vẽ theo sương mù / Quality.
pub fn cull_world_props(
    time: Res<Time>,
    net: Res<WorldNetState>,
    settings: Res<RuntimeSettings>,
    atmo: Res<AtmosphereState>,
    mut last_pos: Local<Vec2>,
    mut timer: Local<f32>,
    mut props: Query<(&DistanceCulled, &mut Visibility)>,
) {
    let player_xz = Vec2::new(net.local_pos.x, net.local_pos.z);
    *timer += time.delta_secs();
    let moved_sq = player_xz.distance_squared(*last_pos);
    if *timer < 0.12 && moved_sq < 12.25 && !settings.is_changed() {
        return;
    }
    *timer = 0.0;
    *last_pos = player_xz;
    let fog_cap = (atmo.effective_fog_end + 18.0).max(58.0);
    let tree_max = settings.quality.tree_cull_dist().min(fog_cap);
    let rock_max = (tree_max * 0.85).min(fog_cap);
    let detail_max = settings.quality.detail_cull_dist().min(fog_cap * 0.85);
    let item_max = (tree_max * 0.95).min(fog_cap);
    let density_limit = settings.quality.foliage_density();
    for (prop, mut vis) in &mut props {
        let within_density = match prop.tier {
            CullTier::Tree | CullTier::Detail => prop.density_rank <= density_limit,
            CullTier::Rock | CullTier::Item => true,
        };
        let desired = if within_density {
            let max_d = match prop.tier {
                CullTier::Tree => tree_max,
                CullTier::Rock => rock_max,
                CullTier::Detail => detail_max,
                CullTier::Item => item_max,
            } + prop.extra_radius;
            if prop.world_xz.distance_squared(player_xz) <= max_d * max_d {
                Visibility::Inherited
            } else {
                Visibility::Hidden
            }
        } else {
            Visibility::Hidden
        };
        if *vis != desired {
            *vis = desired;
        }
    }
}
```

### File: `native\src\world\material_fix.rs` | Size: 3713 bytes | Ext: `.rs` | Mod: 2026-11-26 23:43:54
```rust
use bevy::pbr::{NotShadowCaster, NotShadowReceiver};
use bevy::prelude::*;
use bevy::scene::SceneInstanceReady;
use std::collections::HashMap;
/// Chính sách chuẩn hóa vật liệu gắn lên mỗi `SceneRoot` môi trường.
/// Dễ mở rộng cho các loại tài nguyên mới (lá cây, đá, nước, công trình...).
#[derive(Component, Clone, Copy, Debug)]
pub struct SceneMaterialPolicy {
    pub force_alpha_mask: bool,
    pub alpha_cutoff: f32,
    pub roughness_floor: f32,
    pub cast_shadows: bool,
    pub receive_shadows: bool,
}
impl SceneMaterialPolicy {
    pub fn foliage_tree(cast_shadows: bool) -> Self {
        Self {
            force_alpha_mask: true,
            alpha_cutoff: 0.42,
            roughness_floor: 0.85,
            cast_shadows,
            receive_shadows: false,
        }
    }
    pub fn foliage_ground() -> Self {
        Self {
            force_alpha_mask: true,
            alpha_cutoff: 0.44,
            roughness_floor: 0.90,
            cast_shadows: false,
            receive_shadows: false,
        }
    }
    pub fn rock() -> Self {
        Self {
            force_alpha_mask: false,
            alpha_cutoff: 0.0,
            roughness_floor: 0.88,
            cast_shadows: true,
            receive_shadows: true,
        }
    }
    fn cache_key(self) -> u8 {
        let mut k = 0u8;
        if self.force_alpha_mask {
            k |= 1;
        }
        if self.cast_shadows {
            k |= 2;
        }
        if self.receive_shadows {
            k |= 4;
        }
        k
    }
}
/// Lưu cache material đã vá để các bản sao cùng 1 model GLB dùng chung Handle (tiết kiệm VRAM & giữ GPU batching).
#[derive(Resource, Default)]
pub struct PatchedMaterialCache {
    pub entries: HashMap<(AssetId<StandardMaterial>, u8), Handle<StandardMaterial>>,
}
pub fn apply_scene_material_policy(
    trigger: Trigger<SceneInstanceReady>,
    mut commands: Commands,
    policies: Query<&SceneMaterialPolicy>,
    children_q: Query<&Children>,
    mesh_mats: Query<&MeshMaterial3d<StandardMaterial>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
    mut cache: ResMut<PatchedMaterialCache>,
) {
    let root = trigger.entity();
    let Ok(policy) = policies.get(root).copied() else {
        return;
    };
    let key_tag = policy.cache_key();
    for entity in children_q.iter_descendants(root) {
        let Ok(mat_handle) = mesh_mats.get(entity) else {
            continue;
        };
        let cache_key = (mat_handle.0.id(), key_tag);
        let patched_handle = if let Some(existing) = cache.entries.get(&cache_key) {
            existing.clone()
        } else if let Some(mut mat) = materials.get(&mat_handle.0).cloned() {
            if policy.force_alpha_mask && mat.base_color_texture.is_some() {
                mat.alpha_mode = AlphaMode::Mask(policy.alpha_cutoff);
                mat.double_sided = true;
                mat.cull_mode = None;
            }
            mat.perceptual_roughness = mat.perceptual_roughness.max(policy.roughness_floor);
            mat.metallic = mat.metallic.min(0.05);
            let new_handle = materials.add(mat);
            cache.entries.insert(cache_key, new_handle.clone());
            new_handle
        } else {
            continue;
        };
        let mut ec = commands.entity(entity);
        ec.insert(MeshMaterial3d(patched_handle));
        if !policy.cast_shadows {
            ec.insert(NotShadowCaster);
        }
        if !policy.receive_shadows {
            ec.insert(NotShadowReceiver);
        }
    }
}
```

### File: `native\src\world\mod.rs` | Size: 1281 bytes | Ext: `.rs` | Mod: 2026-11-27 23:09:45
```rust
pub mod atmosphere;
pub mod foliage;
pub mod material_fix;
pub mod terrain;
pub mod water;
use atmosphere::{setup_atmosphere, update_atmosphere, update_sky_and_celestials, AtmosphereState};
use bevy::prelude::*;
use foliage::{cull_world_props, spawn_foliage_and_rocks};
use material_fix::{apply_scene_material_policy, PatchedMaterialCache};
use terrain::spawn_terrain;
use water::{animate_water_surfaces, spawn_water_bodies};
pub struct WorldPlugin;
impl Plugin for WorldPlugin {
    fn build(&self, app: &mut App) {
        app.init_resource::<PatchedMaterialCache>()
            .init_resource::<AtmosphereState>()
            .add_observer(apply_scene_material_policy)
            .add_systems(
                Startup,
                (
                    spawn_terrain,
                    spawn_water_bodies,
                    spawn_foliage_and_rocks,
                    setup_atmosphere,
                ),
            )
            .add_systems(
                Update,
                (
                    update_atmosphere,
                    update_sky_and_celestials,
                    animate_water_surfaces,
                    cull_world_props,
                )
                    .chain(),
            );
    }
}
```

### File: `native\src\world\terrain.rs` | Size: 6281 bytes | Ext: `.rs` | Mod: 2026-11-27 23:05:16
```rust
use crate::core::config::{GameConfig, WorldConfig};
use crate::core::math_terrain::get_terrain_height;
use bevy::image::{ImageAddressMode, ImageLoaderSettings, ImageSampler, ImageSamplerDescriptor};
use bevy::math::Affine2;
use bevy::prelude::*;
use bevy::render::mesh::{Indices, PrimitiveTopology};
use bevy::render::render_asset::RenderAssetUsages;
#[derive(Component)]
pub struct TerrainChunk {
    pub chunk_id: IVec2,
}
pub fn spawn_terrain(
    mut commands: Commands,
    cfg: Res<GameConfig>,
    asset_server: Res<AssetServer>,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
) {
    let mesh = build_terrain_mesh(&cfg.world);
    let mesh_handle = meshes.add(mesh);
    let ground_tex: Handle<Image> = asset_server.load_with_settings(
        cfg.env.ground_diffuse.clone(),
        |settings: &mut ImageLoaderSettings| {
            settings.sampler = ImageSampler::Descriptor(ImageSamplerDescriptor {
                address_mode_u: ImageAddressMode::Repeat,
                address_mode_v: ImageAddressMode::Repeat,
                ..default()
            });
        },
    );
    let material_handle = materials.add(StandardMaterial {
        base_color: Color::WHITE,
        base_color_texture: Some(ground_tex),
        uv_transform: Affine2::from_scale(Vec2::splat(88.0)),
        perceptual_roughness: 0.88,
        metallic: 0.02,
        reflectance: 0.24,
        ..default()
    });
    commands.spawn((
        Name::new("IslandTerrain_0_0"),
        TerrainChunk {
            chunk_id: IVec2::ZERO,
        },
        Mesh3d(mesh_handle),
        MeshMaterial3d(material_handle),
        Transform::IDENTITY,
    ));
}
fn build_terrain_mesh(wcfg: &WorldConfig) -> Mesh {
    let segs = wcfg.terrain_segments.max(8);
    let size = wcfg.terrain_size;
    let half = size * 0.5;
    let step = size / (segs as f64);
    let verts_per_row = segs + 1;
    let total_verts = verts_per_row * verts_per_row;
    let mut positions = Vec::with_capacity(total_verts);
    let mut normals = Vec::with_capacity(total_verts);
    let mut uvs = Vec::with_capacity(total_verts);
    let mut colors = Vec::with_capacity(total_verts);
    let eps = step * 0.5;
    for iz in 0..=segs {
        let z = (iz as f64) * step - half;
        let v = (iz as f32) / (segs as f32);
        for ix in 0..=segs {
            let x = (ix as f64) * step - half;
            let u = (ix as f32) / (segs as f32);
            let y = get_terrain_height(x, z, wcfg);
            positions.push([x as f32, y as f32, z as f32]);
            uvs.push([u, v]);
            // Tính pháp tuyến giải tích bằng sai phân trung tâm (mượt & không lỗi biên)
            let h_l = get_terrain_height(x - eps, z, wcfg);
            let h_r = get_terrain_height(x + eps, z, wcfg);
            let h_d = get_terrain_height(x, z - eps, wcfg);
            let h_u = get_terrain_height(x, z + eps, wcfg);
            let n = Vec3::new(
                (h_l - h_r) as f32,
                (2.0 * eps) as f32,
                (h_d - h_u) as f32,
            )
            .normalize_or_zero();
            normals.push(n.to_array());
            colors.push(sample_biome_vertex_color(x, y, z, n.y, wcfg));
        }
    }
    let mut indices = Vec::with_capacity(segs * segs * 6);
    for iz in 0..segs {
        for ix in 0..segs {
            let a = (iz * verts_per_row + ix) as u32;
            let b = ((iz + 1) * verts_per_row + ix) as u32;
            let c = ((iz + 1) * verts_per_row + ix + 1) as u32;
            let d = (iz * verts_per_row + ix + 1) as u32;
            // Khớp chính xác đường chéo tam giác với get_mesh_terrain_height (u + v <= 1)
            indices.extend_from_slice(&[a, b, d]);
            indices.extend_from_slice(&[b, c, d]);
        }
    }
    let mut mesh = Mesh::new(
        PrimitiveTopology::TriangleList,
        RenderAssetUsages::RENDER_WORLD,
    );
    mesh.insert_attribute(Mesh::ATTRIBUTE_POSITION, positions);
    mesh.insert_attribute(Mesh::ATTRIBUTE_NORMAL, normals);
    mesh.insert_attribute(Mesh::ATTRIBUTE_UV_0, uvs);
    mesh.insert_attribute(Mesh::ATTRIBUTE_COLOR, colors);
    mesh.insert_indices(Indices::U32(indices));
    mesh
}
fn sample_biome_vertex_color(
    x: f64,
    y: f64,
    z: f64,
    normal_y: f32,
    wcfg: &WorldConfig,
) -> [f32; 4] {
    let variation = (((x * 0.045).sin() * (z * 0.045).cos()
        + (x * 0.019 + z * 0.023).cos() * 0.5)
        * 0.045) as f32;
    let y32 = y as f32;
    let mut base = if y32 < -0.55 {
        [0.36, 0.44, 0.34]
    } else if y32 < 0.65 {
        let t = (y32 + 0.55) / 1.2;
        lerp_rgb([0.76, 0.68, 0.49], [0.54, 0.69, 0.44], t.clamp(0.0, 1.0))
    } else if y32 < 9.0 {
        let t = ((y32 - 0.65) / 8.35).clamp(0.0, 1.0);
        lerp_rgb([0.52, 0.68, 0.43], [0.39, 0.57, 0.38], t)
    } else if y32 < 18.0 {
        let t = ((y32 - 9.0) / 9.0).clamp(0.0, 1.0);
        lerp_rgb([0.39, 0.57, 0.38], [0.50, 0.53, 0.55], t)
    } else if y32 < 29.0 {
        let t = ((y32 - 18.0) / 11.0).clamp(0.0, 1.0);
        lerp_rgb([0.50, 0.53, 0.55], [0.70, 0.74, 0.78], t)
    } else {
        [0.80, 0.84, 0.88]
    };
    // Bãi cát vàng ven 2 hồ nước
    let d1 = (x - wcfg.oasis_x).hypot(z - wcfg.oasis_z) - wcfg.oasis_radius;
    let d2 = (x - wcfg.highland_lake_x).hypot(z - wcfg.highland_lake_z) - wcfg.highland_lake_radius;
    let shore_dist = d1.min(d2);
    if shore_dist > -4.0 && shore_dist < 10.0 {
        let sand_w = (1.0 - ((shore_dist - 1.5).abs() / 8.5)).clamp(0.0, 1.0) as f32;
        base = lerp_rgb(base, [0.80, 0.72, 0.52], sand_w * 0.72);
    }
    // Vách núi dốc tự động pha màu đá xám rêu thay vì phủ cỏ phẳng
    let cliff_factor = ((0.92 - normal_y) / 0.24).clamp(0.0, 1.0);
    if cliff_factor > 0.01 {
        base = lerp_rgb(base, [0.46, 0.48, 0.51], cliff_factor * 0.85);
    }
    [
        (base[0] + variation).clamp(0.06, 1.0),
        (base[1] + variation).clamp(0.06, 1.0),
        (base[2] + variation).clamp(0.06, 1.0),
        1.0,
    ]
}
fn lerp_rgb(a: [f32; 3], b: [f32; 3], t: f32) -> [f32; 3] {
    [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
    ]
}
```

### File: `native\src\world\water.rs` | Size: 5471 bytes | Ext: `.rs` | Mod: 2026-11-27 23:05:16
```rust
use super::atmosphere::AtmosphereState;
use crate::core::config::GameConfig;
use bevy::pbr::NotShadowCaster;
use bevy::prelude::*;
use std::f32::consts::FRAC_PI_2;
#[derive(Clone, Debug)]
pub struct WaterBodySpec {
    pub name: &'static str,
    pub center: Vec2,
    pub visual_radius: f32,
    pub water_level: f32,
}
#[derive(Resource)]
pub struct WaterRegistry {
    pub bodies: Vec<WaterBodySpec>,
    pub shared_material: Handle<StandardMaterial>,
    pub foam_material: Handle<StandardMaterial>,
}
#[derive(Component)]
pub struct WaterSurface {
    pub base_y: f32,
    pub phase: f32,
}
#[derive(Component)]
pub struct ShoreFoamRing {
    pub base_y: f32,
    pub phase: f32,
}
pub fn spawn_water_bodies(
    mut commands: Commands,
    cfg: Res<GameConfig>,
    mut meshes: ResMut<Assets<Mesh>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
) {
    let w = &cfg.world;
    let bodies = vec![
        WaterBodySpec {
            name: "OasisLake",
            center: Vec2::new(w.oasis_x as f32, w.oasis_z as f32),
            visual_radius: (w.oasis_radius + 5.5) as f32,
            water_level: w.water_level as f32,
        },
        WaterBodySpec {
            name: "HighlandLake",
            center: Vec2::new(w.highland_lake_x as f32, w.highland_lake_z as f32),
            visual_radius: (w.highland_lake_radius + 6.5) as f32,
            water_level: w.water_level as f32,
        },
    ];
    let shared_material = materials.add(StandardMaterial {
        base_color: Color::srgba(0.05, 0.42, 0.56, 0.82),
        perceptual_roughness: 0.08,
        metallic: 0.12,
        reflectance: 0.88,
        alpha_mode: AlphaMode::Blend,
        double_sided: true,
        cull_mode: None,
        ..default()
    });
    let foam_material = materials.add(StandardMaterial {
        base_color: Color::srgba(0.84, 0.96, 1.0, 0.30),
        unlit: true,
        alpha_mode: AlphaMode::Blend,
        double_sided: true,
        cull_mode: None,
        ..default()
    });
    for (idx, body) in bodies.iter().enumerate() {
        let mesh = meshes.add(Circle::new(body.visual_radius));
        commands.spawn((
            Name::new(body.name),
            WaterSurface {
                base_y: body.water_level,
                phase: idx as f32 * 1.7,
            },
            Mesh3d(mesh),
            MeshMaterial3d(shared_material.clone()),
            Transform::from_xyz(body.center.x, body.water_level, body.center.y)
                .with_rotation(Quat::from_rotation_x(-FRAC_PI_2)),
            NotShadowCaster,
        ));
        let foam_mesh = meshes.add(Annulus::new(
            (body.visual_radius - 1.5).max(1.0),
            body.visual_radius + 0.45,
        ));
        commands.spawn((
            Name::new(format!("{}_Foam", body.name)),
            ShoreFoamRing {
                base_y: body.water_level + 0.03,
                phase: idx as f32 * 1.7,
            },
            Mesh3d(foam_mesh),
            MeshMaterial3d(foam_material.clone()),
            Transform::from_xyz(body.center.x, body.water_level + 0.03, body.center.y)
                .with_rotation(Quat::from_rotation_x(-FRAC_PI_2)),
            NotShadowCaster,
        ));
    }
    commands.insert_resource(WaterRegistry {
        bodies,
        shared_material,
        foam_material,
    });
}
pub fn animate_water_surfaces(
    time: Res<Time>,
    atmo: Res<AtmosphereState>,
    water_reg: Option<Res<WaterRegistry>>,
    mut materials: ResMut<Assets<StandardMaterial>>,
    mut surfaces: Query<(&WaterSurface, &mut Transform), Without<ShoreFoamRing>>,
    mut foams: Query<(&ShoreFoamRing, &mut Transform), Without<WaterSurface>>,
    mut mat_timer: Local<f32>,
) {
    let Some(reg) = water_reg else {
        return;
    };
    let t = time.elapsed_secs();
    let wave_amp = 0.035 + atmo.storm_blend * 0.055;
    for (surf, mut tf) in &mut surfaces {
        tf.translation.y = surf.base_y + (t * 1.5 + surf.phase).sin() * wave_amp;
    }
    for (foam, mut tf) in &mut foams {
        let wave = (t * 1.5 + foam.phase).sin();
        tf.translation.y = foam.base_y + wave * wave_amp;
        let s = 1.0 + wave * 0.008;
        tf.scale = Vec3::new(s, s, 1.0);
    }
    *mat_timer -= time.delta_secs();
    if *mat_timer > 0.0 {
        return;
    }
    *mat_timer = 0.125;
    if let Some(mat) = materials.get_mut(&reg.shared_material) {
        let day_col = [
            0.05 * (1.0 - atmo.storm_blend * 0.45),
            0.42 * (1.0 - atmo.storm_blend * 0.42),
            0.56 * (1.0 - atmo.storm_blend * 0.38),
        ];
        let night_col = [0.02, 0.08, 0.17];
        let mut r = night_col[0] + (day_col[0] - night_col[0]) * atmo.day_factor;
        let mut g = night_col[1] + (day_col[1] - night_col[1]) * atmo.day_factor;
        let mut b = night_col[2] + (day_col[2] - night_col[2]) * atmo.day_factor;
        if atmo.nv_strength > 0.01 {
            let nv = atmo.nv_strength * 0.5;
            r = r * (1.0 - nv) + 0.08 * nv;
            g = g * (1.0 - nv) + 0.42 * nv;
            b = b * (1.0 - nv) + 0.30 * nv;
        }
        mat.base_color = Color::srgba(r, g, b, 0.82);
        mat.perceptual_roughness = 0.08 + atmo.storm_blend * 0.24;
    }
    if let Some(foam_mat) = materials.get_mut(&reg.foam_material) {
        let alpha = (0.12 + 0.20 * atmo.day_factor + 0.10 * atmo.storm_blend).clamp(0.08, 0.40);
        foam_mat.base_color = Color::srgba(0.84, 0.96, 1.0, alpha);
    }
}
```

### File: `shared\env_manifest.json` | Size: 447 bytes | Ext: `.json` | Mod: 2026-11-26 23:30:27
```json
{
  "spruceTree": "models/env/spruce_tree.glb",
  "pineSapling": "models/env/pine_sapling_small_1k.glb",
  "fern": "models/env/fern_02_1k.glb",
  "weed": "models/env/weed_plant_02_1k.glb",
  "rockMossSet": "models/env/rock_moss_set_01_1k.glb",
  "rockPittedMossy": "models/env/rock_pitted_mossy_1k.glb",
  "groundDiffuse": "textures/ground/forrest_ground_01_diff_1k.jpg",
  "rockDiffuse": "textures/rock/rock_pitted_mossy_diff_1k.jpg"
}
```

### File: `shared\species.json` | Size: 8346 bytes | Ext: `.json` | Mod: 2026-11-26 23:06:29
```json
[
  {
    "id": "trex",
    "name": "T-Rex Apex",
    "species": "Tyrannosaurus Rex (Adult)",
    "diet": "carnivore",
    "fileName": "trex.glb",
    "badge": "ĂN THỊT",
    "icon": "🦖",
    "description": "Bạo chúa đỉnh chuỗi thức ăn (150 HP), cú cắn gây chảy máu nặng.",
    "baseMaxHp": 150,
    "biteDamage": 26,
    "bleedSec": 4.0,
    "tailMult": 0.85,
    "special": {
      "name": "Ngoạm Nghiền Xương",
      "desc": "Gây sát thương lớn + Gãy xương 6s (giảm tốc & khóa chạy nhanh)",
      "cooldown": 12.0,
      "damage": 38.0,
      "rangeBonus": 0.0,
      "is360": false,
      "bleedSec": 5.0,
      "boneBreakSec": 6.0,
      "knockback": 0.0,
      "dashDist": 0.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.0,
      "sprintSpeed": 9.2,
      "aggroRange": 32.0,
      "baseDamage": 21.0
    },
    "client": {
      "targetSize": 4.4,
      "rotationOffset": 0.0,
      "nametagHeight": 3.4,
      "camDistance": 10.5,
      "camHeight": 3.8,
      "lookAtY": 1.5,
      "turnSpeed": 3.2,
      "walkSpeed": 7.5,
      "sprintSpeed": 14.5,
      "backSpeed": 5.5
    }
  },
  {
    "id": "t-rex",
    "name": "T-Rex Alpha",
    "species": "Tyrannosaurus Rex (Alpha)",
    "diet": "carnivore",
    "fileName": "t-rex.glb",
    "badge": "ĂN THỊT",
    "icon": "🦖",
    "description": "Săn mồi cân bằng giữa tốc độ và sức cắn (135 HP).",
    "baseMaxHp": 135,
    "biteDamage": 24,
    "bleedSec": 4.0,
    "tailMult": 0.85,
    "special": {
      "name": "Ngoạm Nghiền Xương",
      "desc": "Cắn xuyên giáp gây Gãy xương 6s & Chảy máu",
      "cooldown": 12.0,
      "damage": 38.0,
      "rangeBonus": 0.0,
      "is360": false,
      "bleedSec": 5.0,
      "boneBreakSec": 6.0,
      "knockback": 0.0,
      "dashDist": 0.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.2,
      "sprintSpeed": 9.6,
      "aggroRange": 28.0,
      "baseDamage": 18.0
    },
    "client": {
      "targetSize": 4.0,
      "rotationOffset": 0.0,
      "nametagHeight": 3.1,
      "camDistance": 9.5,
      "camHeight": 3.5,
      "lookAtY": 1.4,
      "turnSpeed": 3.5,
      "walkSpeed": 8.0,
      "sprintSpeed": 15.0,
      "backSpeed": 6.0
    }
  },
  {
    "id": "tyranno",
    "name": "Tyranno Juvie",
    "species": "Tyrannosaurus (Juvenile)",
    "diet": "carnivore",
    "fileName": "tyranno.glb",
    "badge": "TỐC ĐỘ CAO",
    "icon": "🦎",
    "description": "Sát thủ tốc độ cao (110 HP), rẽ ngoặt nhanh, săn mồi cực nhạy.",
    "baseMaxHp": 110,
    "biteDamage": 17,
    "bleedSec": 5.0,
    "tailMult": 0.85,
    "special": {
      "name": "Vồ Săn Mồi",
      "desc": "Lướt tiến 10m chớp nhoáng + cào gây chảy máu 7.5s",
      "cooldown": 8.0,
      "damage": 29.0,
      "rangeBonus": 0.0,
      "is360": false,
      "bleedSec": 7.5,
      "boneBreakSec": 0.0,
      "knockback": 0.0,
      "dashDist": 10.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 6.2,
      "sprintSpeed": 10.8,
      "aggroRange": 26.0,
      "baseDamage": 14.0
    },
    "client": {
      "targetSize": 3.1,
      "rotationOffset": -1.5707963,
      "nametagHeight": 2.6,
      "camDistance": 8.2,
      "camHeight": 3.0,
      "lookAtY": 1.1,
      "turnSpeed": 4.0,
      "walkSpeed": 9.0,
      "sprintSpeed": 17.0,
      "backSpeed": 6.8
    }
  },
  {
    "id": "dino_hunter_deadly_shores_vicious",
    "name": "Vicious Predator",
    "species": "Deadly Shores Hunter",
    "diet": "carnivore",
    "fileName": "dino_hunter_deadly_shores_vicious.glb",
    "badge": "ĂN THỊT",
    "icon": "🦖",
    "description": "Dã thú săn mồi hung tợn (130 HP), tốc độ vồ mồi chớp nhoáng.",
    "baseMaxHp": 130,
    "biteDamage": 21,
    "bleedSec": 6.5,
    "tailMult": 0.85,
    "special": {
      "name": "Vồ Săn Mồi",
      "desc": "Lao tiến 10m vồ mồi + gây chảy máu nặng 7.5s",
      "cooldown": 8.0,
      "damage": 29.0,
      "rangeBonus": 0.0,
      "is360": false,
      "bleedSec": 7.5,
      "boneBreakSec": 0.0,
      "knockback": 0.0,
      "dashDist": 10.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.6,
      "sprintSpeed": 10.0,
      "aggroRange": 26.0,
      "baseDamage": 16.0
    },
    "client": {
      "targetSize": 3.9,
      "rotationOffset": 0.0,
      "nametagHeight": 3.0,
      "camDistance": 9.5,
      "camHeight": 3.5,
      "lookAtY": 1.4,
      "turnSpeed": 3.6,
      "walkSpeed": 8.2,
      "sprintSpeed": 15.8,
      "backSpeed": 6.0
    }
  },
  {
    "id": "tricera",
    "name": "Triceratops",
    "species": "Triceratops Horridus",
    "diet": "herbivore",
    "fileName": "tricera.glb",
    "badge": "ĂN CỎ • TANK",
    "icon": "🦕",
    "description": "Khủng long 3 sừng giáp dày (175 HP), húc văng kẻ săn mồi.",
    "baseMaxHp": 175,
    "biteDamage": 25,
    "bleedSec": 0.0,
    "tailMult": 0.85,
    "special": {
      "name": "Húc Tam Sừng",
      "desc": "Húc văng kẻ địch ra xa + Gãy xương 4.5s",
      "cooldown": 10.0,
      "damage": 36.0,
      "rangeBonus": 1.5,
      "is360": false,
      "bleedSec": 0.0,
      "boneBreakSec": 4.5,
      "knockback": 7.5,
      "dashDist": 0.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.0,
      "sprintSpeed": 8.0,
      "aggroRange": 26.0,
      "baseDamage": 17.0
    },
    "client": {
      "targetSize": 4.2,
      "rotationOffset": 0.0,
      "nametagHeight": 3.0,
      "camDistance": 10.2,
      "camHeight": 3.6,
      "lookAtY": 1.4,
      "turnSpeed": 2.9,
      "walkSpeed": 6.8,
      "sprintSpeed": 13.0,
      "backSpeed": 4.8
    }
  },
  {
    "id": "stego",
    "name": "Stegosaurus",
    "species": "Stegosaurus Stenops",
    "diet": "herbivore",
    "fileName": "stego.glb",
    "badge": "ĂN CỎ • GAI ĐUÔI",
    "icon": "🦕",
    "description": "Giáp lưng gai sắc bén (165 HP), quất đuôi (E) sát thương diện rộng.",
    "baseMaxHp": 165,
    "biteDamage": 23,
    "bleedSec": 0.0,
    "tailMult": 1.25,
    "special": {
      "name": "Quất Gai 360°",
      "desc": "Quét gai đuôi xung quanh gây siêu chảy máu 10s",
      "cooldown": 9.0,
      "damage": 34.0,
      "rangeBonus": 2.6,
      "is360": true,
      "bleedSec": 10.0,
      "boneBreakSec": 0.0,
      "knockback": 0.0,
      "dashDist": 0.0,
      "anim": "tail"
    },
    "bot": {
      "walkSpeed": 5.0,
      "sprintSpeed": 8.0,
      "aggroRange": 26.0,
      "baseDamage": 17.0
    },
    "client": {
      "targetSize": 4.3,
      "rotationOffset": 0.0,
      "nametagHeight": 3.1,
      "camDistance": 10.2,
      "camHeight": 3.6,
      "lookAtY": 1.4,
      "turnSpeed": 2.8,
      "walkSpeed": 6.5,
      "sprintSpeed": 12.2,
      "backSpeed": 4.5
    }
  },
  {
    "id": "mammoth",
    "name": "Woolly Mammoth",
    "species": "Mammuthus Primigenius",
    "diet": "herbivore",
    "fileName": "mammoth.glb",
    "badge": "ĂN CỎ • KHỔNG LỒ",
    "icon": "🦣",
    "description": "Voi ma mút tiền sử siêu trâu (210 HP), đầm chắc và mạnh mẽ.",
    "baseMaxHp": 210,
    "biteDamage": 28,
    "bleedSec": 0.0,
    "tailMult": 0.85,
    "special": {
      "name": "Giẫm Chấn Động",
      "desc": "Chấn động 360° hất văng mọi kẻ thù + Gãy xương 4.5s",
      "cooldown": 10.0,
      "damage": 36.0,
      "rangeBonus": 1.5,
      "is360": true,
      "bleedSec": 0.0,
      "boneBreakSec": 4.5,
      "knockback": 7.5,
      "dashDist": 0.0,
      "anim": "bite"
    },
    "bot": {
      "walkSpeed": 5.0,
      "sprintSpeed": 8.0,
      "aggroRange": 26.0,
      "baseDamage": 21.0
    },
    "client": {
      "targetSize": 4.8,
      "rotationOffset": 0.0,
      "nametagHeight": 3.6,
      "camDistance": 11.5,
      "camHeight": 4.2,
      "lookAtY": 1.7,
      "turnSpeed": 2.5,
      "walkSpeed": 6.4,
      "sprintSpeed": 12.0,
      "backSpeed": 4.4
    }
  }
]
```

### File: `shared\world_config.json` | Size: 305 bytes | Ext: `.json` | Mod: 2026-11-26 23:06:22
```json
{
  "oasisX": 60.0,
  "oasisZ": -60.0,
  "oasisRadius": 26.0,
  "highlandLakeX": -160.0,
  "highlandLakeZ": 140.0,
  "highlandLakeRadius": 32.0,
  "islandLimit": 450.0,
  "waterLevel": -0.35,
  "terrainSize": 1200.0,
  "terrainSegments": 128,
  "rockCount": 140,
  "initialPlantCount": 24
}
```

