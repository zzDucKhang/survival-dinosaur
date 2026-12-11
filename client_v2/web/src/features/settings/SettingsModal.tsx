import React from "react";
import { MUTATION_LABELS } from "../../config/genetics";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import type { SettingsTabId } from "../../store/slices/uiSlice";
import { useGameStore } from "../../store/useGameStore";
import type { GraphicsQuality } from "../../types";
import { ControlsHelpGrid } from "../overlays/ControlsHelp";

const QUALITIES: Array<{ id: GraphicsQuality; label: string }> = [
  { id: "low", label: "Thấp (Max FPS)" },
  { id: "medium", label: "Trung bình" },
  { id: "high", label: "Cao" },
];

const TABS: Array<{ id: SettingsTabId; label: string }> = [
  { id: "graphics", label: "⚙️ Đồ họa & Âm thanh" },
  { id: "controls", label: "🎮 Hướng dẫn & Phím tắt" },
  { id: "profile", label: "💾 Hồ sơ & Safe-Log" },
];

export const SettingsModal: React.FC = () => {
  const isSettingsOpen = useGameStore((s) => s.isSettingsOpen);
  const settingsTab = useGameStore((s) => s.settingsTab);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const setSettingsTab = useGameStore((s) => s.setSettingsTab);

  const brightness = useGameStore((s) => s.brightness);
  const setBrightness = useGameStore((s) => s.setBrightness);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const setSoundEnabled = useGameStore((s) => s.setSoundEnabled);
  const isChatVisible = useGameStore((s) => s.isChatVisible);
  const toggleChatVisible = useGameStore((s) => s.toggleChatVisible);
  const dinoScaleMultiplier = useGameStore((s) => s.dinoScaleMultiplier);
  const setDinoScaleMultiplier = useGameStore((s) => s.setDinoScaleMultiplier);
  const rotateModel90 = useGameStore((s) => s.rotateModel90);

  const myName = useGameStore((s) => s.myName);
  const selectedModel = useGameStore((s) => s.selectedModel);
  const agePct = useGameStore((s) => s.agePct);
  const generation = useGameStore((s) => s.generation);
  const genePoints = useGameStore((s) => s.genePoints);
  const kills = useGameStore((s) => s.kills);
  const mutations = useGameStore((s) => s.mutations);
  const traits = useGameStore((s) => s.traits);
  const safeLogProgress = useGameStore((s) => s.safeLogProgress);
  const isResting = useGameStore((s) => s.isResting);
  const setJoined = useGameStore((s) => s.setJoined);

  if (!isSettingsOpen) return null;

  const dino = getDinoSpec(selectedModel);
  const canSafeLog = safeLogProgress >= 15.0;
  const safeLogPct = Math.min(100, (safeLogProgress / 15.0) * 100);

  const handleLeave = () => {
    setSettingsOpen(false);
    ipcSocket.leave();
    setJoined(false);
  };

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => setSettingsOpen(false)}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(10, 8, 6, 0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        zIndex: 800,
        padding: "16px",
      }}
    >
      <div
        className="primal-card"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(620px, 94vw)",
          maxHeight: "88vh",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          padding: "18px 20px",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: "15px",
              fontWeight: 900,
              color: "var(--primal-amber-bright)",
              letterSpacing: "0.6px",
            }}
          >
            🦖 BẢNG ĐIỀU KHIỂN TIỀN SỬ
          </span>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="primal-btn"
            style={{
              width: "30px",
              height: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "14px",
              fontWeight: 800,
              color: "var(--primal-text-muted)",
            }}
          >
            ✕
          </button>
        </div>

        {/* 3 Tab Bar */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "6px",
          }}
        >
          {TABS.map((t) => {
            const active = settingsTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSettingsTab(t.id)}
                className={`primal-btn${active ? " primal-btn--active" : ""}`}
                style={{
                  height: "36px",
                  padding: "0 8px",
                  fontSize: "11.5px",
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div
          style={{
            overflowY: "auto",
            paddingRight: "2px",
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          {settingsTab === "graphics" && (
            <>
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "12px",
                    marginBottom: "6px",
                  }}
                >
                  <span style={{ color: "var(--primal-text)", fontWeight: 700 }}>
                    ☀️ Độ sáng màn hình
                  </span>
                  <span style={{ color: "var(--primal-amber-bright)", fontWeight: 800 }}>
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
                  style={{ width: "100%", accentColor: "#f59e0b", cursor: "pointer" }}
                />
              </div>

              <div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--primal-text)",
                    fontWeight: 700,
                    marginBottom: "6px",
                  }}
                >
                  🖥️ Chất lượng Đồ họa 3D (Tối ưu 60 FPS)
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: "8px",
                  }}
                >
                  {QUALITIES.map((q) => {
                    const active = graphicsQuality === q.id;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setGraphicsQuality(q.id)}
                        className={`primal-btn${active ? " primal-btn--active" : ""}`}
                        style={{
                          height: "36px",
                          fontSize: "11.5px",
                          fontWeight: 700,
                        }}
                      >
                        {q.label}
                      </button>
                    );
                  })}
                </div>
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
                  <span style={{ color: "var(--primal-text)", fontWeight: 700 }}>
                    📏 Hệ số Kích thước Thú ([ / ])
                  </span>
                  <span style={{ color: "var(--primal-amber-bright)", fontWeight: 800 }}>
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
                  style={{ width: "100%", accentColor: "#f59e0b", cursor: "pointer" }}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "8px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`primal-btn${soundEnabled ? " primal-btn--active" : ""}`}
                  style={uniformBtnStyle}
                >
                  {soundEnabled ? "🔊 Âm thanh: BẬT" : "🔇 Âm thanh: TẮT"}
                </button>
                <button
                  type="button"
                  onClick={toggleChatVisible}
                  className={`primal-btn${isChatVisible ? " primal-btn--active" : ""}`}
                  style={uniformBtnStyle}
                >
                  {isChatVisible ? "💬 Khung Chat: HIỆN" : "💬 Khung Chat: ẨN"}
                </button>
                <button
                  type="button"
                  onClick={rotateModel90}
                  className="primal-btn"
                  style={uniformBtnStyle}
                >
                  ↻ Xoay đầu 90° (T)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false);
                    window.dispatchEvent(new CustomEvent("toggle-tuning-studio"));
                  }}
                  className="primal-btn"
                  style={uniformBtnStyle}
                >
                  🎛️ Tinh chỉnh [F2]
                </button>
              </div>
            </>
          )}

          {settingsTab === "controls" && <ControlsHelpGrid />}

          {settingsTab === "profile" && (
            <>
              <div
                style={{
                  background: "rgba(15, 13, 11, 0.65)",
                  border: "1px solid var(--primal-border)",
                  borderRadius: "10px",
                  padding: "12px 14px",
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "8px 14px",
                  fontSize: "12px",
                }}
              >
                <div>
                  <span style={{ color: "var(--primal-text-muted)" }}>Tên: </span>
                  <strong style={{ color: "var(--primal-text)" }}>{myName}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--primal-text-muted)" }}>Loài: </span>
                  <strong style={{ color: "var(--primal-amber-bright)" }}>
                    {dino.icon} {dino.name}
                  </strong>
                </div>
                <div>
                  <span style={{ color: "var(--primal-text-muted)" }}>Thế hệ: </span>
                  <strong style={{ color: "#fde68a" }}>F{generation}</strong>
                  <span style={{ color: "var(--primal-text-muted)" }}>
                    {" "}
                    • Tuổi {Math.floor(agePct)}%
                  </span>
                </div>
                <div>
                  <span style={{ color: "var(--primal-text-muted)" }}>Tài nguyên: </span>
                  <strong style={{ color: "var(--primal-amber-bright)" }}>
                    🧬 {genePoints} DNA
                  </strong>
                  <span style={{ color: "var(--primal-text-muted)" }}>
                    {" "}
                    • 💀 {kills}
                  </span>
                </div>
              </div>

              {(mutations.length > 0 || traits.length > 0) && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {mutations.map((m) => {
                    const info = MUTATION_LABELS[m] ?? {
                      label: m,
                      bg: "rgba(168, 85, 247, 0.25)",
                      color: "#e9d5ff",
                    };
                    return (
                      <span
                        key={m}
                        style={{
                          background: info.bg,
                          color: info.color,
                          border: "1px solid var(--primal-border)",
                          borderRadius: "6px",
                          padding: "3px 8px",
                          fontSize: "11px",
                          fontWeight: 700,
                        }}
                      >
                        ✨ {info.label}
                      </span>
                    );
                  })}
                  {traits.map((t) => (
                    <span
                      key={t.key}
                      style={{
                        background: "rgba(217, 119, 6, 0.16)",
                        color: "#fde68a",
                        border: "1px solid var(--primal-border)",
                        borderRadius: "6px",
                        padding: "3px 8px",
                        fontSize: "11px",
                        fontWeight: 700,
                      }}
                    >
                      ◆ {t.name} T{t.tier} (+{t.value})
                    </span>
                  ))}
                </div>
              )}

              <div
                style={{
                  background: "rgba(15, 13, 11, 0.65)",
                  border: "1px solid var(--primal-border)",
                  borderRadius: "10px",
                  padding: "12px 14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "11.5px",
                    fontWeight: 700,
                  }}
                >
                  <span style={{ color: "var(--primal-text)" }}>
                    💾 Tiến trình Safe-Log (Lưu dữ liệu loài)
                  </span>
                  <span style={{ color: "var(--primal-amber-bright)" }}>
                    {safeLogProgress.toFixed(1)} / 15.0s
                  </span>
                </div>
                <div
                  style={{
                    height: "6px",
                    borderRadius: "999px",
                    background: "rgba(0, 0, 0, 0.55)",
                    border: "1px solid rgba(214, 195, 165, 0.16)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${safeLogPct}%`,
                      height: "100%",
                      background: canSafeLog
                        ? "var(--primal-moss)"
                        : "var(--primal-amber-bright)",
                      transition: "width 0.15s linear",
                    }}
                  />
                </div>
                <button
                  type="button"
                  disabled={!canSafeLog}
                  onClick={() => ipcSocket.sendSafeLog()}
                  className={`primal-btn${canSafeLog ? " primal-btn--active" : ""}`}
                  style={{
                    height: "38px",
                    fontSize: "12px",
                    fontWeight: 800,
                    opacity: canSafeLog ? 1 : 0.65,
                    cursor: canSafeLog ? "pointer" : "not-allowed",
                  }}
                >
                  {canSafeLog
                    ? "💾 Safe-Log ngay (Lưu & Quay về sảnh)"
                    : isResting
                      ? `⏳ Đang nghỉ ngơi... (${safeLogProgress.toFixed(1)}/15s)`
                      : "Nhấn [H] nghỉ đủ 15s ngoài giao chiến để mở Safe-Log"}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Synchronized Footer Actions */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
            borderTop: "1px solid rgba(214, 195, 165, 0.16)",
            paddingTop: "12px",
          }}
        >
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            className="primal-btn primal-btn--active"
            style={{
              height: "38px",
              fontSize: "12.5px",
              fontWeight: 800,
            }}
          >
            Tiếp tục chơi [ESC]
          </button>
          <button
            type="button"
            onClick={handleLeave}
            className="primal-btn"
            style={{
              height: "38px",
              fontSize: "12.5px",
              fontWeight: 800,
              borderColor: "rgba(220, 38, 38, 0.55)",
              color: "#fca5a5",
            }}
          >
            🚪 Đổi Loài / Rời Đảo
          </button>
        </div>
      </div>
    </div>
  );
};

const uniformBtnStyle: React.CSSProperties = {
  height: "36px",
  padding: "0 10px",
  fontSize: "11.5px",
  fontWeight: 700,
};
