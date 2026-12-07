import React, { useEffect, useState } from "react";
import { DINO_LIST } from "../../config/species";
import { preloadSpecies } from "../../engine/entities/dinoMaterials";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";
import type { DinoModelType } from "../../types";
import { GeneWarehouseBar } from "./GeneWarehouseBar";

export const LoginScreen: React.FC = () => {
  const serverConnected = useGameStore((s) => s.serverConnected);
  const myName = useGameStore((s) => s.myName);
  const selectedModel = useGameStore((s) => s.selectedModel);
  const selectedSlot = useGameStore((s) => s.selectedSlot);
  const selectedSkin = useGameStore((s) => s.selectedSkin);
  const setMyName = useGameStore((s) => s.setMyName);
  const setAccountKey = useGameStore((s) => s.setAccountKey);
  const setSelectedModel = useGameStore((s) => s.setSelectedModel);
  const [nameInput, setNameInput] = useState(myName || "Apex Predator");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void preloadSpecies(selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    if (!serverConnected) return;
    const key = nameInput.trim() || "guest";
    const t = window.setTimeout(() => {
      setAccountKey(key);
      ipcSocket.requestProfile(key);
    }, 250);
    return () => window.clearTimeout(t);
  }, [nameInput, serverConnected, setAccountKey]);

  const handleStartGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serverConnected || submitting) return;
    const trimmed = nameInput.trim() || "Wild Raptor";
    setMyName(trimmed);
    setAccountKey(trimmed);
    setSubmitting(true);
    ipcSocket.join(trimmed, selectedModel, trimmed, selectedSlot, selectedSkin);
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
          "radial-gradient(circle at center, rgba(17,24,39,0.58) 0%, rgba(3,7,18,0.82) 100%)",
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
          Dino Isle 3D Web
        </h1>
        <p
          style={{
            fontSize: "11px",
            color: "#9ca3af",
            margin: "0 0 12px 0",
            letterSpacing: "0.6px",
          }}
        >
          RUST WASM CORE + THREE.JS INSTANCED 3D ({DINO_LIST.length} LOÀI SẴN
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
            ok={serverConnected}
            okText={`Server Go (${ipcSocket.getUrl()}): Đã kết nối`}
            waitText={`Đang chờ Server Go (${ipcSocket.getUrl()})...`}
          />
          {!serverConnected && (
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

          <div style={{ textAlign: "left", marginBottom: "12px" }}>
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

          <GeneWarehouseBar accountKey={nameInput.trim() || "guest"} />

          <button
            type="submit"
            disabled={!serverConnected || submitting}
            style={{
              width: "100%",
              padding: "13px 20px",
              background: serverConnected
                ? "linear-gradient(135deg, #16a34a 0%, #15803d 100%)"
                : "rgba(51, 65, 85, 0.85)",
              border: "none",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "15px",
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
              cursor: serverConnected ? "pointer" : "not-allowed",
              boxShadow: serverConnected
                ? "0 4px 20px rgba(22, 163, 74, 0.4)"
                : "none",
            }}
          >
            {submitting
              ? "ĐANG VÀO ĐẢO..."
              : serverConnected
                ? "VÀO SINH TỒN (ENTER THE ISLE)"
                : "HÃY BẬT SERVER GO (:8080) TRƯỚC"}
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