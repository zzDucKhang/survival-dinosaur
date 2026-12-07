import React from "react";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";

export const EvolutionOverlay: React.FC = () => {
  const pendingDualChoices = useGameStore((s) => s.pendingDualChoices);
  const agePct = useGameStore((s) => s.agePct);
  const generation = useGameStore((s) => s.generation);
  const deathInfo = useGameStore((s) => s.deathInfo);

  if (deathInfo) return null;

  const canReincarnate = agePct >= 100 && generation < 5;
  if (pendingDualChoices.length === 0 && !canReincarnate) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        top: "76px",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "10px",
        pointerEvents: "auto",
        zIndex: 60,
        maxWidth: "94vw",
      }}
    >
      {canReincarnate && (
        <button
          type="button"
          onClick={() => ipcSocket.sendReincarnate()}
          style={{
            padding: "9px 18px",
            borderRadius: "999px",
            border: "1px solid #facc15",
            background: "linear-gradient(135deg, rgba(202, 138, 4, 0.92), rgba(161, 98, 7, 0.95))",
            color: "#fef08a",
            fontSize: "13px",
            fontWeight: 800,
            cursor: "pointer",
            boxShadow: "0 6px 22px rgba(234, 179, 8, 0.35)",
          }}
        >
          ✨ Chuyển sinh (F{Math.min(5, generation + 1)}) • +50 DNA & Giữ Đột biến
        </button>
      )}

      {pendingDualChoices.length > 0 && (
        <div
          className="hud-glass"
          style={{
            background: "rgba(9, 14, 28, 0.92)",
            border: "1px solid rgba(56, 189, 248, 0.55)",
            borderRadius: "14px",
            padding: "12px 14px",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.55)",
          }}
        >
          <div
            style={{
              fontSize: "11.5px",
              fontWeight: 800,
              color: "#7dd3fc",
              textAlign: "center",
              marginBottom: "8px",
              letterSpacing: "0.6px",
            }}
          >
            🧬 CHỌN 1 ĐỘT BIẾN 2 MẶT (TIẾN HÓA MỐC {Math.round(agePct)}%)
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "8px",
            }}
          >
            {pendingDualChoices.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => ipcSocket.sendChooseDualMod(c.id)}
                style={{
                  textAlign: "left",
                  padding: "9px 10px",
                  borderRadius: "10px",
                  border: "1px solid rgba(148, 163, 184, 0.28)",
                  background: "rgba(30, 41, 59, 0.75)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                }}
              >
                <span style={{ fontSize: "12.5px", fontWeight: 800, color: "#f8fafc" }}>
                  {c.name}
                </span>
                <span style={{ fontSize: "10.5px", fontWeight: 700, color: "#4ade80" }}>
                  ▲ {c.buffDesc}
                </span>
                <span style={{ fontSize: "10.5px", fontWeight: 700, color: "#f87171" }}>
                  ▼ {c.debuffDesc}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
