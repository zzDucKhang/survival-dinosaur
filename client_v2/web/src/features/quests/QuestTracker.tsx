import React, { useState } from "react";
import { useGameStore } from "../../store/useGameStore";

export const QuestTracker: React.FC = () => {
  const quests = useGameStore((s) => s.quests);
  const [expanded, setExpanded] = useState(false);

  if (!quests || quests.length === 0) return null;

  const doneCount = quests.filter((q) => q.completed).length;
  const activeQuest = quests.find((q) => !q.completed) ?? quests[0];
  const activeSummary = activeQuest.completed
    ? "Đã hoàn thành tất cả!"
    : `${activeQuest.title} (${activeQuest.progress}/${activeQuest.target})`;

  return (
    <div
      className="primal-panel"
      style={{
        position: "absolute",
        top: "10px",
        left: "14px",
        maxWidth: expanded ? "258px" : "290px",
        padding: expanded ? "7px 10px" : "4px 10px",
        pointerEvents: "auto",
      }}
    >
      <div
        onClick={() => setExpanded((v) => !v)}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
          cursor: "pointer",
          fontSize: "11px",
          fontWeight: 700,
          color: "var(--primal-text)",
        }}
      >
        <span
          style={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ color: "var(--primal-amber-bright)", fontWeight: 800 }}>
            📜 Nhiệm vụ ({doneCount}/{quests.length})
          </span>
          {!expanded && (
            <span style={{ color: "var(--primal-text-muted)" }}>
              {" "}
              • {activeSummary}
            </span>
          )}
        </span>
        <span
          style={{
            color: "var(--primal-amber-bright)",
            fontSize: "10px",
            flexShrink: 0,
          }}
        >
          {expanded ? "▴" : "▾"}
        </span>
      </div>

      {expanded && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            marginTop: "7px",
          }}
        >
          {quests.map((q) => {
            const pct = Math.max(
              0,
              Math.min(100, (q.progress / Math.max(1, q.target)) * 100),
            );
            return (
              <div
                key={q.id}
                style={{
                  padding: "5px 7px",
                  borderRadius: "7px",
                  background: q.completed
                    ? "rgba(34, 197, 94, 0.14)"
                    : "rgba(15, 13, 11, 0.65)",
                  border: q.completed
                    ? "1px solid rgba(34, 197, 94, 0.45)"
                    : "1px solid var(--primal-border)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "10.5px",
                    fontWeight: 700,
                    color: q.completed ? "#bbf7d0" : "var(--primal-text)",
                  }}
                >
                  <span>
                    {q.completed ? "✓ " : ""}
                    {q.title}
                  </span>
                  <span
                    style={{
                      color: "var(--primal-amber-bright)",
                      marginLeft: "4px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    +{q.rewardDna}🧬
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    marginTop: "3px",
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      height: "4px",
                      background: "rgba(0, 0, 0, 0.55)",
                      borderRadius: "999px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        height: "100%",
                        background: q.completed
                          ? "var(--primal-moss)"
                          : "var(--primal-amber-bright)",
                        transition: "width 0.2s ease",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: "9.5px",
                      fontWeight: 700,
                      color: "var(--primal-text-muted)",
                    }}
                  >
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
