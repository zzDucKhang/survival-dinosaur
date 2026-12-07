import React, { useState } from "react";
import { useGameStore } from "../../store/useGameStore";

export const QuestTracker: React.FC = () => {
  const quests = useGameStore((s) => s.quests);
  const [collapsed, setCollapsed] = useState(false);

  if (!quests || quests.length === 0) return null;

  return (
    <div
      className="hud-glass"
      style={{
        position: "absolute",
        top: "62px",
        left: "16px",
        width: "248px",
        background: "rgba(9, 14, 28, 0.84)",
        border: "1px solid rgba(52, 211, 153, 0.3)",
        borderRadius: "10px",
        padding: "8px 10px",
        pointerEvents: "auto",
        boxShadow: "0 6px 18px rgba(0, 0, 0, 0.45)",
      }}
    >
      <div
        onClick={() => setCollapsed((v) => !v)}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "pointer",
          fontSize: "11px",
          fontWeight: 800,
          color: "#4ade80",
          letterSpacing: "0.4px",
        }}
      >
        <span>📜 NHIỆM VỤ SINH TỒN ({quests.length})</span>
        <span style={{ color: "#94a3b8", fontSize: "10px" }}>
          {collapsed ? "▼" : "▲"}
        </span>
      </div>

      {!collapsed && (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "7px" }}>
          {quests.map((q) => {
            const pct = Math.max(0, Math.min(100, (q.progress / Math.max(1, q.target)) * 100));
            return (
              <div
                key={q.id}
                style={{
                  padding: "5px 7px",
                  borderRadius: "7px",
                  background: q.completed ? "rgba(34, 197, 94, 0.18)" : "rgba(15, 23, 42, 0.65)",
                  border: q.completed ? "1px solid #4ade80" : "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10.5px", fontWeight: 700, color: q.completed ? "#86efac" : "#e2e8f0" }}>
                  <span>{q.completed ? "✓ " : ""}{q.title}</span>
                  <span style={{ color: "#7dd3fc", marginLeft: "4px", whiteSpace: "nowrap" }}>
                    +{q.rewardDna}🧬
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "4px" }}>
                  <div style={{ flex: 1, height: "4px", background: "rgba(0,0,0,0.45)", borderRadius: "2px", overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: q.completed ? "#4ade80" : "#38bdf8", transition: "width 0.2s ease" }} />
                  </div>
                  <span style={{ fontSize: "9.5px", fontWeight: 700, color: "#94a3b8" }}>
                    {q.progress}/{q.target}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
