import React from "react";
import { MUTATION_LABELS } from "../../config/genetics";
import { getDinoSpec } from "../../config/species";
import { playersMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import { PackInviteToast } from "./PackInviteToast";

export const VitalsPanel: React.FC = () => {
  const selectedModel = useGameStore((s) => s.selectedModel);
  const stamina = useGameStore((s) => s.stamina);
  const oxygen = useGameStore((s) => s.oxygen);
  const isInWater = useGameStore((s) => s.isInWater);
  const health = useGameStore((s) => s.health);
  const maxHealth = useGameStore((s) => s.maxHealth);
  const hunger = useGameStore((s) => s.hunger);
  const thirst = useGameStore((s) => s.thirst);
  const agePct = useGameStore((s) => s.agePct);
  const level = useGameStore((s) => s.level);
  const xpPct = useGameStore((s) => s.xpPct);
  const generation = useGameStore((s) => s.generation);
  const mutations = useGameStore((s) => s.mutations);
  const traits = useGameStore((s) => s.traits);
  const genePoints = useGameStore((s) => s.genePoints);
  const bleed = useGameStore((s) => s.bleed);
  const boneBreak = useGameStore((s) => s.boneBreak);
  const isResting = useGameStore((s) => s.isResting);
  const regenRate = useGameStore((s) => s.regenRate);
  const isCrouching = useGameStore((s) => s.isCrouching);
  const combatTimerLeft = useGameStore((s) => s.combatTimerLeft);
  const actionHint = useGameStore((s) => s.actionHint);
  const myId = useGameStore((s) => s.myId);
  const myEntity = myId ? playersMutable[myId] : undefined;
  const isStealthed = Boolean(myEntity?.isStealthed);
  const ambushReady = Boolean(myEntity?.ambushReady);
  const relicBuffLeft = myEntity?.relicBuffLeft ?? 0;
  const bountyDna = myEntity?.bountyDna ?? 0;

  const dino = getDinoSpec(selectedModel);
  const hpPercent = Math.max(
    0,
    Math.min(100, (health / Math.max(1, maxHealth)) * 100),
  );
  const ageDisplay = Math.floor(agePct || 1);
  const isCritical =
    hpPercent < 25 || bleed > 0 || hunger < 18 || thirst < 18 || (isInWater && oxygen < 20);
  const inCombat = combatTimerLeft > 0 || bleed > 0 || boneBreak > 0;
  const allFull =
    hpPercent > 92 && stamina > 92 && hunger > 92 && thirst > 92 && !isInWater;
  const isDimmed = allFull && !inCombat && !isResting;

  return (
    <div
      style={{
        position: "absolute",
        bottom: "14px",
        left: "16px",
        maxWidth: "270px",
        width: "min(270px, calc(100vw - 32px))",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: "6px",
        pointerEvents: "none",
      }}
    >
      <PackInviteToast />

      {actionHint && (
        <div
          className="primal-pill"
          style={{
            padding: "3px 10px",
            fontSize: "10.5px",
            fontWeight: 700,
            color: isResting ? "#7dd3fc" : "#fef3c7",
            borderColor: isResting
              ? "rgba(56, 189, 248, 0.5)"
              : "var(--primal-border-amber)",
          }}
        >
          {actionHint}
        </div>
      )}

      <div
        className={`primal-panel primal-vitals-shell${
          isDimmed ? " primal-vitals-shell--dim" : ""
        }${isCritical ? " hud-critical-pulse" : ""}`}
        style={{
          width: "100%",
          maxWidth: "270px",
          padding: "8px 10px",
          pointerEvents: "auto",
          borderColor:
            bleed > 0
              ? "var(--primal-crimson)"
              : boneBreak > 0
                ? "#ea580c"
                : isResting
                  ? "rgba(56, 189, 248, 0.55)"
                  : undefined,
        }}
      >
        {/* Dòng 1: Tên loài + [F{gen}] + Tuổi + DNA + Badges nhỏ (hover hiện chi tiết) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "4px",
            marginBottom: "6px",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              minWidth: 0,
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                fontWeight: 800,
                fontSize: "11.5px",
                color: "var(--primal-text)",
                whiteSpace: "nowrap",
              }}
            >
              {dino.name}
            </span>
            <span
              style={{
                fontSize: "9.5px",
                fontWeight: 800,
                padding: "1px 4px",
                borderRadius: "4px",
                background: "rgba(217, 119, 6, 0.28)",
                border: "1px solid rgba(245, 158, 11, 0.45)",
                color: "#fde68a",
              }}
            >
              F{generation}
            </span>
            <span
              style={{
                fontSize: "9.5px",
                fontWeight: 800,
                padding: "1px 4px",
                borderRadius: "4px",
                background:
                  level >= 10
                    ? "rgba(234, 179, 8, 0.28)"
                    : "rgba(139, 92, 246, 0.25)",
                border:
                  level >= 10
                    ? "1px solid rgba(250, 204, 21, 0.55)"
                    : "1px solid rgba(167, 139, 250, 0.45)",
                color: level >= 10 ? "#fde047" : "#ddd6fe",
                whiteSpace: "nowrap",
              }}
            >
              {level >= 10 ? "Cấp 10 MAX" : `Cấp ${level}/10`}
            </span>
            <span
              style={{
                fontSize: "10px",
                fontWeight: 700,
                color: "var(--primal-text-muted)",
                whiteSpace: "nowrap",
              }}
            >
              Tuổi {ageDisplay}%
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <span
              style={{
                fontSize: "10px",
                fontWeight: 800,
                color: "var(--primal-amber-bright)",
                whiteSpace: "nowrap",
              }}
            >
              🧬 {genePoints} DNA
            </span>

            {mutations.map((m) => {
              const info = MUTATION_LABELS[m] ?? {
                label: m,
                bg: "rgba(168, 85, 247, 0.25)",
                color: "#e9d5ff",
              };
              return (
                <span key={m} className="primal-badge-wrap">
                  <span
                    style={{
                      width: "15px",
                      height: "15px",
                      borderRadius: "4px",
                      background: info.bg,
                      border: "1px solid var(--primal-border)",
                      color: info.color,
                      fontSize: "9px",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "help",
                    }}
                  >
                    ✨
                  </span>
                  <span className="primal-badge-tooltip">
                    <strong style={{ color: info.color }}>
                      Đột biến: {info.label}
                    </strong>
                  </span>
                </span>
              );
            })}

            {traits.map((t) => {
              const tierColor =
                t.tier >= 3 ? "#fde047" : t.tier === 2 ? "#4ade80" : "#e2d8c8";
              return (
                <span key={t.key} className="primal-badge-wrap">
                  <span
                    style={{
                      width: "15px",
                      height: "15px",
                      borderRadius: "4px",
                      background: "rgba(214, 195, 165, 0.14)",
                      border: `1px solid ${tierColor}`,
                      color: tierColor,
                      fontSize: "8.5px",
                      fontWeight: 800,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "help",
                    }}
                  >
                    T{t.tier}
                  </span>
                  <span className="primal-badge-tooltip">
                    <strong style={{ color: tierColor }}>
                      ◆ {t.name} (Bậc {t.tier})
                    </strong>
                    <div style={{ color: "var(--primal-text-muted)", marginTop: "2px" }}>
                      Chỉ số cộng thêm: +{t.value}
                    </div>
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        {(bleed > 0 || boneBreak > 0 || isResting || isCrouching || isStealthed || ambushReady || relicBuffLeft > 0 || bountyDna > 0) && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "4px",
              marginBottom: "5px",
            }}
          >
            {isResting && (
              <MiniTag bg="rgba(14, 165, 233, 0.25)" color="#7dd3fc" text="💤 Nghỉ" />
            )}
            {isStealthed && !isResting && (
              <MiniTag bg="rgba(16, 185, 129, 0.28)" color="#6ee7b7" text="🌿 Ẩn thân" />
            )}
            {ambushReady && (
              <MiniTag bg="rgba(245, 158, 11, 0.34)" color="#fde68a" text="🗡️ Phục kích +25%" />
            )}
            {relicBuffLeft > 0 && (
              <MiniTag bg="rgba(56, 189, 248, 0.30)" color="#bae6fd" text={`☄️ Cổ thạch ${Math.ceil(relicBuffLeft)}s`} />
            )}
            {bountyDna > 0 && (
              <MiniTag bg="rgba(225, 29, 72, 0.35)" color="#fda4af" text={`💀 Truy nã +${bountyDna}`} />
            )}
            {isCrouching && !isResting && !isStealthed && (
              <MiniTag bg="rgba(234, 179, 8, 0.24)" color="#fde047" text="🐾 Ẩn nấp" />
            )}
            {boneBreak > 0 && (
              <MiniTag bg="rgba(234, 88, 12, 0.35)" color="#fed7aa" text={`🦴 ${boneBreak}s`} />
            )}
            {bleed > 0 && (
              <MiniTag bg="rgba(220, 38, 38, 0.4)" color="#fecaca" text={`🩸 ${bleed}s`} />
            )}
          </div>
        )}

        {/* Dòng 2-3: Lưới 2x2 bốn thanh mảnh 6px */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "6px 8px",
          }}
        >
          <VitalBar
            label={`HP${regenRate > 0 ? ` +${regenRate}` : ""}`}
            valueText={`${Math.round(health)}/${maxHealth}`}
            percent={hpPercent}
            fill={
              regenRate > 0
                ? "linear-gradient(90deg, #dc2626, #22c55e)"
                : "linear-gradient(90deg, #b91c1c, #dc2626)"
            }
            labelColor="#fca5a5"
          />
          <VitalBar
            label="Thể lực"
            valueText={`${Math.round(stamina)}%`}
            percent={stamina}
            fill="linear-gradient(90deg, #ca8a04, #eab308)"
            labelColor="#fde047"
          />
          <VitalBar
            label="Đói"
            valueText={`${Math.round(hunger)}%`}
            percent={hunger}
            fill="linear-gradient(90deg, #b45309, #f59e0b)"
            labelColor="#fdba74"
          />
          <VitalBar
            label="Khát"
            valueText={`${Math.round(thirst)}%`}
            percent={thirst}
            fill="linear-gradient(90deg, #0284c7, #38bdf8)"
            labelColor="#7dd3fc"
          />
          <div style={{ gridColumn: "1 / -1" }}>
            <VitalBar
              label={level >= 10 ? "✨ EXP • Cấp 10 (MAX)" : `✨ EXP • Cấp ${level}/10`}
              valueText={level >= 10 ? "MAX" : `${Math.floor(xpPct)}%`}
              percent={level >= 10 ? 100 : xpPct}
              fill={
                level >= 10
                  ? "linear-gradient(90deg, #eab308, #fde047)"
                  : "linear-gradient(90deg, #7c3aed, #c084fc)"
              }
              labelColor={level >= 10 ? "#fde047" : "#d8b4fe"}
            />
          </div>
          {isInWater && (
            <div style={{ gridColumn: "1 / -1" }}>
              <VitalBar
                label="🫧 Oxi"
                valueText={`${Math.round(oxygen)}%`}
                percent={oxygen}
                fill={
                  oxygen < 25
                    ? "linear-gradient(90deg, #dc2626, #f97316)"
                    : "linear-gradient(90deg, #06b6d4, #67e8f9)"
                }
                labelColor={oxygen < 25 ? "#fca5a5" : "#67e8f9"}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MiniTag: React.FC<{ bg: string; color: string; text: string }> = ({
  bg,
  color,
  text,
}) => (
  <span
    style={{
      background: bg,
      color,
      fontSize: "9px",
      fontWeight: 800,
      padding: "1px 5px",
      borderRadius: "4px",
      border: "1px solid var(--primal-border)",
    }}
  >
    {text}
  </span>
);

const VitalBar: React.FC<{
  label: string;
  valueText: string;
  percent: number;
  fill: string;
  labelColor: string;
}> = ({ label, valueText, percent, fill, labelColor }) => (
  <div>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        fontSize: "9.5px",
        fontWeight: 700,
        lineHeight: 1.15,
        marginBottom: "2px",
      }}
    >
      <span style={{ color: labelColor }}>{label}</span>
      <span
        style={{
          color: "var(--primal-text-muted)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {valueText}
      </span>
    </div>
    <div
      style={{
        height: "6px",
        background: "rgba(10, 8, 6, 0.72)",
        borderRadius: "999px",
        border: "1px solid rgba(214, 195, 165, 0.14)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${Math.max(0, Math.min(100, percent))}%`,
          height: "100%",
          background: fill,
          borderRadius: "999px",
          transition: "width 0.14s ease-out",
        }}
      />
    </div>
  </div>
);
