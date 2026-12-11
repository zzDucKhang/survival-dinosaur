import React, { useEffect, useState } from "react";
import { ipcSocket } from "../../services/ipcSocket";
import {
  applyLiveTuning,
  liveTuningMutable,
  resetLiveTuning,
  subscribeLiveTuning,
  type LiveTuningConfig,
} from "../../store/liveTuning";

type TuningTab = "move" | "vfx" | "cam" | "ai";

interface SliderDef {
  key: keyof LiveTuningConfig;
  label: string;
  min: number;
  max: number;
  step: number;
  suffix?: string;
}

const MOVE_SLIDERS: SliderDef[] = [
  { key: "speedMult", label: "Tốc độ di chuyển", min: 0.6, max: 1.6, step: 0.05, suffix: "x" },
  { key: "accelSmooth", label: "Độ đầm gia tốc", min: 4, max: 20, step: 0.5 },
  { key: "turnBankStrength", label: "Nghiêng thân khi cua", min: 0, max: 0.35, step: 0.01 },
  { key: "strideAnimMult", label: "Nhịp bước chân", min: 0.6, max: 1.6, step: 0.05, suffix: "x" },
  { key: "headLookStrength", label: "Biên độ ngoái đầu", min: 0, max: 1.5, step: 0.05, suffix: "x" },
  { key: "tailSwayStrength", label: "Biên độ vẩy đuôi", min: 0, max: 1.5, step: 0.05, suffix: "x" },
];

const VFX_SLIDERS: SliderDef[] = [
  { key: "bloodScale", label: "Cỡ sương máu", min: 0.3, max: 2.0, step: 0.05, suffix: "x" },
  { key: "bloodOpacity", label: "Độ đậm máu", min: 0.1, max: 1.0, step: 0.02 },
  { key: "dustIntensity", label: "Bụi bước chạy", min: 0, max: 2.0, step: 0.05, suffix: "x" },
  { key: "shockwaveOpacity", label: "Độ đậm sóng chấn động", min: 0, max: 1.0, step: 0.02 },
  { key: "cameraPunch", label: "Giật camera theo đòn", min: 0, max: 1.5, step: 0.05, suffix: "x" },
  { key: "hitStopMs", label: "Micro Hit-Stop", min: 0, max: 90, step: 5, suffix: "ms" },
];

const CAM_SLIDERS: SliderDef[] = [
  { key: "fovBase", label: "Góc nhìn (FOV)", min: 38, max: 62, step: 1, suffix: "°" },
  { key: "camDistMult", label: "Khoảng cách camera", min: 0.6, max: 1.6, step: 0.05, suffix: "x" },
  { key: "skinRoughness", label: "Độ nhám da thú", min: 0.45, max: 0.95, step: 0.02 },
  { key: "nightLift", label: "Sáng da ban đêm (LOW)", min: 0, max: 0.8, step: 0.02 },
];

const AI_SLIDERS: SliderDef[] = [
  { key: "botAggroScale", label: "Tầm phát hiện săn mồi", min: 0.5, max: 2.0, step: 0.05, suffix: "x" },
  { key: "botFleeHpRatio", label: "Ngưỡng máu bỏ chạy", min: 0.1, max: 0.6, step: 0.02 },
  { key: "botSeparation", label: "Lực tách đàn Bot", min: 0, max: 3.0, step: 0.1 },
];

const TABS: Array<{ id: TuningTab; label: string }> = [
  { id: "move", label: "Di chuyển" },
  { id: "vfx", label: "VFX" },
  { id: "cam", label: "Camera" },
  { id: "ai", label: "AI Bot" },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const TuningStudioPanel: React.FC<Props> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<TuningTab>("move");
  const [collapsed, setCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cfg, setCfg] = useState<LiveTuningConfig>(() => ({ ...liveTuningMutable }));

  useEffect(() => {
    return subscribeLiveTuning(() => {
      setCfg({ ...liveTuningMutable });
    });
  }, []);

  if (!isOpen) return null;

  const syncAiToServer = (next: LiveTuningConfig) => {
    ipcSocket.sendTuning({
      botVsBot: next.botVsBot,
      botAggroScale: next.botAggroScale,
      botFleeHpRatio: next.botFleeHpRatio,
      botSeparation: next.botSeparation,
    });
  };

  const handlePatch = (patch: Partial<LiveTuningConfig>, isAi = false) => {
    const next = applyLiveTuning(patch);
    if (isAi) syncAiToServer(next);
  };

  const handleReset = () => {
    const next = resetLiveTuning();
    syncAiToServer(next);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(cfg, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Fallback không làm gián đoạn
    }
  };

  const sliders =
    tab === "move"
      ? MOVE_SLIDERS
      : tab === "vfx"
        ? VFX_SLIDERS
        : tab === "cam"
          ? CAM_SLIDERS
          : AI_SLIDERS;

  return (
    <div
      onKeyDown={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        top: "68px",
        right: "14px",
        width: "310px",
        background: "rgba(9, 14, 24, 0.88)",
        backdropFilter: "blur(10px)",
        border: "1px solid rgba(56, 189, 248, 0.35)",
        borderRadius: "10px",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.55)",
        color: "#e2e8f0",
        fontSize: "11px",
        pointerEvents: "auto",
        zIndex: 700,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "8px 10px",
          background: "rgba(15, 23, 42, 0.9)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <span style={{ fontWeight: 800, color: "#38bdf8", letterSpacing: "0.02em" }}>
          🎛️ LIVE TUNING STUDIO [F8]
        </span>
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            onClick={() => setCollapsed((v) => !v)}
            title="Thu gọn / Mở rộng"
            style={{
              background: "transparent",
              border: "none",
              color: "#94a3b8",
              cursor: "pointer",
              fontSize: "12px",
            }}
          >
            {collapsed ? "▾" : "▴"}
          </button>
          <button
            onClick={onClose}
            title="Đóng"
            style={{
              background: "transparent",
              border: "none",
              color: "#94a3b8",
              cursor: "pointer",
              fontSize: "12px",
            }}
          >
            ✕
          </button>
        </div>
      </div>

      {!collapsed && (
        <div style={{ padding: "8px 10px", display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "4px" }}>
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  style={{
                    padding: "5px 4px",
                    borderRadius: "5px",
                    border: active
                      ? "1px solid #38bdf8"
                      : "1px solid rgba(255,255,255,0.08)",
                    background: active ? "rgba(56, 189, 248, 0.2)" : "rgba(30, 41, 59, 0.6)",
                    color: active ? "#7dd3fc" : "#94a3b8",
                    fontSize: "10px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "7px", maxHeight: "290px", overflowY: "auto" }}>
            {tab === "ai" && (
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "4px 6px",
                  background: "rgba(30, 41, 59, 0.55)",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                <span style={{ fontWeight: 600 }}>Bot đánh nhau (Hệ sinh thái)</span>
                <input
                  type="checkbox"
                  checked={cfg.botVsBot}
                  onChange={(e) => handlePatch({ botVsBot: e.target.checked }, true)}
                  style={{ accentColor: "#38bdf8", cursor: "pointer" }}
                />
              </label>
            )}

            {sliders.map((s) => {
              const val = cfg[s.key] as number;
              const formatted = s.step >= 1 ? Math.round(val) : val.toFixed(2);
              return (
                <div key={s.key} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "#cbd5e1" }}>{s.label}</span>
                    <span style={{ color: "#7dd3fc", fontWeight: 700 }}>
                      {formatted}
                      {s.suffix || ""}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={val}
                    onChange={(e) =>
                      handlePatch({ [s.key]: parseFloat(e.target.value) }, tab === "ai")
                    }
                    style={{ width: "100%", accentColor: "#38bdf8", cursor: "pointer", height: "14px" }}
                  />
                </div>
              );
            })}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", paddingTop: "4px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
            <button
              onClick={handleCopyJson}
              style={{
                padding: "6px 8px",
                borderRadius: "6px",
                border: "1px solid rgba(56, 189, 248, 0.45)",
                background: "rgba(56, 189, 248, 0.16)",
                color: "#7dd3fc",
                fontWeight: 700,
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              {copied ? "✓ Đã Copy!" : "📋 Copy JSON"}
            </button>
            <button
              onClick={handleReset}
              style={{
                padding: "6px 8px",
                borderRadius: "6px",
                border: "1px solid rgba(255,255,255,0.14)",
                background: "rgba(30, 41, 59, 0.7)",
                color: "#cbd5e1",
                fontWeight: 700,
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              ↺ Mặc định
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
