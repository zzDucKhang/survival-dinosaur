import React, { useState } from "react";
import { MUTATION_LABELS } from "../../config/genetics";
import { ipcSocket } from "../../services/ipcSocket";
import { useGameStore } from "../../store/useGameStore";

const BASIC_SKINS = [
  { id: "forest_moss", name: "Rêu Rừng", hex: "#4d7c4f" },
  { id: "desert_gold", name: "Vàng Sa Mạc", hex: "#eab308" },
  { id: "obsidian_scale", name: "Vảy Hắc Diện", hex: "#334155" },
  { id: "crimson_ridge", name: "Sống Đỏ Thẫm", hex: "#dc2626" },
];

export const GeneWarehouseBar: React.FC<{ accountKey: string }> = ({ accountKey }) => {
  const profile = useGameStore((s) => s.profile);
  const profileNotice = useGameStore((s) => s.profileNotice);
  const selectedSlot = useGameStore((s) => s.selectedSlot);
  const selectedSkin = useGameStore((s) => s.selectedSkin);
  const setSelectedSlot = useGameStore((s) => s.setSelectedSlot);
  const setSelectedSkin = useGameStore((s) => s.setSelectedSkin);
  const setSelectedModel = useGameStore((s) => s.setSelectedModel);
  const serverConnected = useGameStore((s) => s.serverConnected);
  const [shopOpen, setShopOpen] = useState(false);

  const maxSlots = profile?.maxSlots ?? 3;
  const genePoints = profile?.genePoints ?? 0;
  const slots = profile?.slots ?? [];
  const unlockedSkins = profile?.unlockedSkins ?? [];

  return (
    <div
      style={{
        background: "rgba(0, 0, 0, 0.35)",
        border: "1px solid rgba(56, 189, 248, 0.25)",
        borderRadius: "10px",
        padding: "10px 12px",
        marginBottom: "12px",
        textAlign: "left",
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
        <span style={{ fontSize: "11px", fontWeight: 800, color: "#7dd3fc" }}>
          🦴 KHO SLOT KHỦNG LONG ({slots.length}/{maxSlots})
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "11px", fontWeight: 800, color: "#4ade80" }}>
            🧬 {genePoints} DNA
          </span>
          <button
            type="button"
            onClick={() => setShopOpen((v) => !v)}
            style={{
              padding: "3px 9px",
              borderRadius: "6px",
              border: "1px solid rgba(74, 222, 128, 0.45)",
              background: shopOpen ? "rgba(16, 185, 129, 0.28)" : "rgba(16, 185, 129, 0.14)",
              color: "#86efac",
              fontSize: "10.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {shopOpen ? "Đóng Cửa hàng" : "🧬 Cửa hàng Gen"}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "2px" }}>
        {Array.from({ length: maxSlots }).map((_, idx) => {
          const saved = slots.find((s) => s.slotIndex === idx);
          const active = selectedSlot === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setSelectedSlot(idx);
                if (saved?.model) setSelectedModel(saved.model);
                setSelectedSkin(saved?.skinId || "");
              }}
              style={{
                minWidth: "118px",
                padding: "7px 9px",
                borderRadius: "8px",
                border: active
                  ? "2px solid #38bdf8"
                  : "1px solid rgba(255, 255, 255, 0.12)",
                background: active ? "rgba(56, 189, 248, 0.16)" : "rgba(15, 23, 42, 0.65)",
                color: "#e2e8f0",
                textAlign: "left",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <div style={{ fontSize: "10px", fontWeight: 800, color: active ? "#7dd3fc" : "#94a3b8" }}>
                SLOT #{idx + 1} {saved ? `[F${saved.generation}]` : "• TRỐNG"}
              </div>
              {saved ? (
                <>
                  <div style={{ fontSize: "11px", fontWeight: 700, color: "#f8fafc", marginTop: "2px" }}>
                    {saved.model.toUpperCase()} • {saved.level ? `Cấp ${saved.level}/10` : `${Math.round(saved.agePct)}%`}
                  </div>
                  {saved.mutations && saved.mutations.length > 0 && (
                    <div style={{ fontSize: "9.5px", color: "#fde047", marginTop: "1px" }}>
                      {saved.mutations.map((m) => MUTATION_LABELS[m]?.label || m).join(", ")}
                    </div>
                  )}
                </>
              ) : (
                <div style={{ fontSize: "10px", color: "#64748b", marginTop: "2px" }}>
                  Tạo mới (Cấp 1)
                </div>
              )}
            </button>
          );
        })}
      </div>

      {shopOpen && (
        <div
          style={{
            marginTop: "8px",
            paddingTop: "8px",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            alignItems: "center",
          }}
        >
          <button
            type="button"
            disabled={!serverConnected || maxSlots >= 6}
            onClick={() => ipcSocket.sendBuyGeneShop(accountKey, "slot")}
            style={{
              padding: "5px 10px",
              borderRadius: "6px",
              border: "1px solid rgba(56, 189, 248, 0.45)",
              background: "rgba(14, 165, 233, 0.18)",
              color: "#7dd3fc",
              fontSize: "10.5px",
              fontWeight: 700,
              cursor: maxSlots >= 6 ? "not-allowed" : "pointer",
            }}
          >
            {maxSlots >= 6 ? "Đã tối đa 6 Slot" : "+1 Slot (150 DNA)"}
          </button>

          {BASIC_SKINS.map((sk) => {
            const owned = unlockedSkins.includes(sk.id);
            const active = selectedSkin === sk.id;
            return (
              <button
                key={sk.id}
                type="button"
                disabled={!serverConnected}
                onClick={() => {
                  if (owned) {
                    setSelectedSkin(active ? "" : sk.id);
                  } else {
                    ipcSocket.sendBuyGeneShop(accountKey, "skin", sk.id);
                  }
                }}
                style={{
                  padding: "5px 10px",
                  borderRadius: "6px",
                  border: active
                    ? `2px solid ${sk.hex}`
                    : "1px solid rgba(250, 204, 21, 0.35)",
                  background: active
                    ? "rgba(16, 185, 129, 0.28)"
                    : owned
                      ? "rgba(34, 197, 94, 0.16)"
                      : "rgba(234, 179, 8, 0.14)",
                  color: owned ? "#86efac" : "#fde047",
                  fontSize: "10.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {active ? `★ ${sk.name} (Đang chọn)` : owned ? `✓ ${sk.name}` : `Skin ${sk.name} (80 DNA)`}
              </button>
            );
          })}

          {profileNotice && (
            <span style={{ fontSize: "10.5px", color: "#fca5a5", fontWeight: 700 }}>
              {profileNotice}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
