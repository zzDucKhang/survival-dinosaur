import React, { useState } from "react";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";

export const EvolutionOverlay: React.FC = () => {
  const pendingDualChoices = useGameStore((s) => s.pendingDualChoices);
  const agePct = useGameStore((s) => s.agePct);
  const generation = useGameStore((s) => s.generation);
  const deathInfo = useGameStore((s) => s.deathInfo);
  const [collapsed, setCollapsed] = useState(false);

  if (deathInfo) return null;

  const canReincarnate = agePct >= 100 && generation < 5;
  if (pendingDualChoices.length === 0 && !canReincarnate) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        top: "210px",
        right: "16px",
        width: collapsed ? "auto" : "min(272px, calc(100vw - 32px))",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: "8px",
        pointerEvents: "auto",
        zIndex: 55,
      }}
    >
      {canReincarnate && (
        <button
          type="button"
          onClick={() => ipcSocket.sendReincarnate()}
          className="primal-btn primal-btn--active"
          style={{
            padding: "7px 12px",
            borderRadius: "999px",
            borderColor: "#facc15",
            color: "#fef08a",
            fontSize: "11.5px",
            fontWeight: 800,
            cursor: "pointer",
            boxShadow: "0 4px 16px rgba(234, 179, 8, 0.28)",
          }}
        >
          ✨ Chuyển sinh (Thế hệ {Math.min(5, generation + 1)}) • +50 DNA
        </button>
      )}

      {pendingDualChoices.length > 0 &&
        (collapsed ? (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="primal-pill"
            style={{
              padding: "6px 12px",
              fontSize: "11.5px",
              fontWeight: 800,
              color: "#fde68a",
              borderColor: "var(--primal-border-amber)",
              cursor: "pointer",
              pointerEvents: "auto",
            }}
          >
            🧬 Tiến hóa ({pendingDualChoices.length}) • Mở
          </button>
        ) : (
          <div
            className="primal-panel"
            style={{
              width: "100%",
              padding: "10px",
              borderColor: "var(--primal-border-amber)",
              boxShadow: "0 10px 26px rgba(0, 0, 0, 0.55)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "6px",
                marginBottom: "7px",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 800,
                  color: "var(--primal-amber-bright)",
                  letterSpacing: "0.3px",
                }}
              >
                🧬 ĐỘT BIẾN MỐC {Math.round(agePct)}%
              </span>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                title="Thu gọn để nhìn rõ"
                className="primal-btn"
                style={{
                  padding: "1px 7px",
                  fontSize: "10px",
                  fontWeight: 800,
                  borderRadius: "5px",
                }}
              >
                Thu gọn
              </button>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              {pendingDualChoices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => ipcSocket.sendChooseDualMod(c.id)}
                  className="primal-btn"
                  style={{
                    textAlign: "left",
                    padding: "7px 9px",
                    borderRadius: "8px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "2px",
                    cursor: "pointer",
                  }}
                >
                  <span style={{ fontSize: "11.5px", fontWeight: 800, color: "var(--primal-text)" }}>
                    {c.name}
                  </span>
                  <span style={{ fontSize: "10px", fontWeight: 700, color: "#4ade80" }}>
                    ▲ {c.buffDesc}
                  </span>
                  <span style={{ fontSize: "10px", fontWeight: 700, color: "#f87171" }}>
                    ▼ {c.debuffDesc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
};
