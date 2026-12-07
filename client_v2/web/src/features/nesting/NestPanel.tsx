import React from "react";
import { MUTATION_LABELS } from "../../config/genetics";
import { ipcSocket } from "../../services/ipcSocket";
import { nestsMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { PlayerNest } from "../../types";

export const NestPanel: React.FC = () => {
  const myId = useGameStore((s) => s.myId);
  const agePct = useGameStore((s) => s.agePct);
  const genePoints = useGameStore((s) => s.genePoints);
  const isNestPanelOpen = useGameStore((s) => s.isNestPanelOpen);
  const setNestPanelOpen = useGameStore((s) => s.setNestPanelOpen);
  const eggInvite = useGameStore((s) => s.eggInvite);
  const setEggInvite = useGameStore((s) => s.setEggInvite);
  useGameStore((s) => s.nestsVersion);

  let myNest: PlayerNest | null = null;
  for (const id in nestsMutable) {
    const n = nestsMutable[id];
    if (n && n.ownerId === myId) {
      myNest = n;
      break;
    }
  }

  return (
    <>
      {eggInvite && (
        <div
          className="hud-glass"
          style={{
            position: "fixed",
            top: "76px",
            right: "18px",
            width: "265px",
            background: "rgba(9, 14, 28, 0.94)",
            border: "1px solid #facc15",
            borderRadius: "12px",
            padding: "11px 13px",
            pointerEvents: "auto",
            zIndex: 90,
            boxShadow: "0 8px 26px rgba(0,0,0,0.6)",
          }}
        >
          <div style={{ fontSize: "11.5px", fontWeight: 800, color: "#fde047", marginBottom: "4px" }}>
            🥚 LỜI MỜI NỞ TRỨNG ({eggInvite.species.toUpperCase()} • F{eggInvite.generation})
          </div>
          <div style={{ fontSize: "11px", color: "#cbd5e1", marginBottom: "6px" }}>
            Từ <strong>{eggInvite.ownerName}</strong>
            {eggInvite.mutations && eggInvite.mutations.length > 0 && (
              <span style={{ color: "#7dd3fc" }}>
                {" "}• ✨ {eggInvite.mutations.map((m) => MUTATION_LABELS[m]?.label || m).join(", ")}
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              type="button"
              onClick={() => {
                ipcSocket.sendNestAcceptEgg(eggInvite.nestId, eggInvite.eggId);
                setEggInvite(null);
              }}
              style={{
                flex: 1,
                padding: "6px 8px",
                borderRadius: "7px",
                border: "none",
                background: "#16a34a",
                color: "#fff",
                fontSize: "11px",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Chấp nhận (1%)
            </button>
            <button
              type="button"
              onClick={() => setEggInvite(null)}
              style={{
                padding: "6px 9px",
                borderRadius: "7px",
                border: "1px solid rgba(148,163,184,0.3)",
                background: "transparent",
                color: "#94a3b8",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Bỏ qua
            </button>
          </div>
        </div>
      )}

      {isNestPanelOpen && (
        <div
          className="hud-glass"
          style={{
            position: "fixed",
            bottom: "190px",
            right: "18px",
            width: "min(350px, 92vw)",
            background: "rgba(9, 14, 28, 0.94)",
            border: "1px solid rgba(74, 222, 128, 0.45)",
            borderRadius: "14px",
            padding: "14px 16px",
            pointerEvents: "auto",
            zIndex: 80,
            boxShadow: "0 12px 34px rgba(0, 0, 0, 0.65)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <span style={{ fontSize: "13.5px", fontWeight: 800, color: "#4ade80" }}>
              🪺 QUẢN LÝ TỔ & ẤP TRỨNG
            </span>
            <button
              type="button"
              onClick={() => setNestPanelOpen(false)}
              style={{ background: "transparent", border: "none", color: "#94a3b8", fontSize: "16px", cursor: "pointer" }}
            >
              ✕
            </button>
          </div>

          {!myNest ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ fontSize: "11.5px", color: "#cbd5e1", lineHeight: 1.4 }}>
                Đặt khung Tổ tại vị trí hiện tại (cách tổ khác ≥25m, trên cạn). Sau đó nhặt cành cây/đá bằng [G] và mang về đắp đủ 100%.
              </div>
              <button
                type="button"
                disabled={agePct < 100}
                onClick={() => ipcSocket.sendNestCreate()}
                style={{
                  padding: "9px 12px",
                  borderRadius: "8px",
                  border: "none",
                  background: agePct >= 100 ? "#16a34a" : "#334155",
                  color: "#fff",
                  fontSize: "12px",
                  fontWeight: 800,
                  cursor: agePct >= 100 ? "pointer" : "not-allowed",
                }}
              >
                🪺 Đặt Khung Tổ tại đây (20%)
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11.5px", color: "#e2e8f0" }}>
                <span>🏗️ Xây dựng: <strong style={{ color: "#fde047" }}>{Math.round(myNest.buildPct)}%</strong></span>
                <span>❤️ Máu Tổ: <strong style={{ color: "#f87171" }}>{myNest.hp}/{myNest.maxHp}</strong></span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
                <button
                  type="button"
                  disabled={myNest.buildPct < 100 || (myNest.eggs?.length ?? 0) >= 4}
                  onClick={() => ipcSocket.sendNestLayEgg()}
                  style={{
                    padding: "7px 8px",
                    borderRadius: "8px",
                    border: "1px solid rgba(250, 204, 21, 0.4)",
                    background: myNest.buildPct >= 100 ? "rgba(234, 179, 8, 0.2)" : "rgba(30,41,59,0.6)",
                    color: "#fde047",
                    fontSize: "11px",
                    fontWeight: 800,
                    cursor: myNest.buildPct >= 100 ? "pointer" : "not-allowed",
                  }}
                >
                  🥚 Đẻ trứng ({myNest.eggs?.length ?? 0}/4)
                </button>
                <button
                  type="button"
                  disabled={genePoints < 40}
                  onClick={() => ipcSocket.sendNestApplyCatalyst()}
                  style={{
                    padding: "7px 8px",
                    borderRadius: "8px",
                    border: "1px solid rgba(56, 189, 248, 0.4)",
                    background: genePoints >= 40 ? "rgba(14, 165, 233, 0.2)" : "rgba(30,41,59,0.6)",
                    color: "#7dd3fc",
                    fontSize: "11px",
                    fontWeight: 800,
                    cursor: genePoints >= 40 ? "pointer" : "not-allowed",
                  }}
                >
                  🧪 Bùa Kích Gen (40 DNA)
                </button>
              </div>

              {myNest.catalystBuff > 0 && (
                <div style={{ fontSize: "10.5px", color: "#7dd3fc", fontWeight: 700 }}>
                  ✨ Đang kích hoạt +{myNest.catalystBuff}% tỷ lệ Đột biến Hiếm cho lứa trứng kế!
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "220px", overflowY: "auto" }}>
                {(myNest.eggs ?? []).map((egg, idx) => (
                  <div
                    key={egg.id}
                    style={{
                      padding: "8px 10px",
                      borderRadius: "9px",
                      background: egg.isReady ? "rgba(16, 185, 129, 0.14)" : "rgba(15, 23, 42, 0.7)",
                      border: egg.isReady ? "1px solid #34d399" : "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", fontWeight: 700 }}>
                      <span style={{ color: "#f8fafc" }}>🥚 Trứng #{idx + 1} • F{egg.generation}</span>
                      <span style={{ color: egg.isReady ? "#4ade80" : "#fde047" }}>
                        {egg.isReady ? "SẴN SÀNG NỞ" : `Ấp ${Math.round(egg.incubatePct)}%`}
                      </span>
                    </div>

                    {egg.isReady && (
                      <>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", margin: "5px 0" }}>
                          {(egg.mutations ?? []).map((m) => (
                            <span key={m} style={{ fontSize: "10px", fontWeight: 800, color: "#7dd3fc", background: "rgba(56,189,248,0.18)", padding: "1px 5px", borderRadius: "4px" }}>
                              ✨ {MUTATION_LABELS[m]?.label || m}
                            </span>
                          ))}
                          {(egg.traits ?? []).map((t) => (
                            <span
                              key={t.key}
                              style={{
                                fontSize: "10px",
                                fontWeight: 700,
                                color: t.tier >= 3 ? "#fde047" : t.tier === 2 ? "#4ade80" : "#cbd5e1",
                                background: "rgba(255,255,255,0.08)",
                                padding: "1px 5px",
                                borderRadius: "4px",
                              }}
                            >
                              ◆ {t.name} T{t.tier}
                            </span>
                          ))}
                        </div>
                        <div style={{ display: "flex", gap: "4px" }}>
                          <button
                            type="button"
                            onClick={() => ipcSocket.sendNestSwitchHeir(egg.id)}
                            style={{ flex: 1, padding: "5px", borderRadius: "6px", border: "none", background: "#16a34a", color: "#fff", fontSize: "10px", fontWeight: 800, cursor: "pointer" }}
                          >
                            🦖 Chuyển sang (1%)
                          </button>
                          <button
                            type="button"
                            onClick={() => ipcSocket.sendNestStoreEgg(egg.id)}
                            style={{ padding: "5px 7px", borderRadius: "6px", border: "1px solid rgba(56,189,248,0.4)", background: "rgba(14,165,233,0.15)", color: "#7dd3fc", fontSize: "10px", fontWeight: 700, cursor: "pointer" }}
                          >
                            💾 Lưu Slot
                          </button>
                          <button
                            type="button"
                            onClick={() => ipcSocket.sendNestInviteEgg(egg.id)}
                            style={{ padding: "5px 7px", borderRadius: "6px", border: "1px solid rgba(250,204,21,0.4)", background: "rgba(234,179,8,0.15)", color: "#fde047", fontSize: "10px", fontWeight: 700, cursor: "pointer" }}
                          >
                            📨 Mời
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};
