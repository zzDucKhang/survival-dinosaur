import React from "react";
import { getDinoSpec } from "../../config/species";
import { ipcSocket } from "../../services/ipcSocket";
import { soundEngine } from "../../services/soundEngine";
import { useGameStore } from "../../store/useGameStore";

interface ActionBtnProps {
  icon: string;
  label: string;
  hotkey: string;
  title: string;
  active?: boolean;
  disabled?: boolean;
  badgeText?: string;
  cdProgressPct?: number;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

const SquareActionBtn: React.FC<ActionBtnProps> = ({
  icon,
  label,
  hotkey,
  title,
  active = false,
  disabled = false,
  badgeText,
  cdProgressPct = 0,
  onClick,
}) => (
  <button
    type="button"
    title={title}
    disabled={disabled}
    onClick={onClick}
    className={`primal-btn${active ? " primal-btn--active" : ""}`}
    style={{
      position: "relative",
      minWidth: "46px",
      height: "46px",
      padding: "3px 4px 2px",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "space-between",
      overflow: "hidden",
      opacity: disabled ? 0.52 : 1,
      cursor: disabled ? "not-allowed" : "pointer",
      flexShrink: 0,
    }}
  >
    {cdProgressPct > 0 && (
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: `${cdProgressPct}%`,
          background: "rgba(217, 119, 6, 0.35)",
          pointerEvents: "none",
        }}
      />
    )}
    <span
      style={{
        position: "absolute",
        top: "2px",
        left: "3px",
        fontSize: "7.5px",
        fontWeight: 800,
        color: active ? "#fef3c7" : "var(--primal-amber-bright)",
        letterSpacing: "-0.2px",
        lineHeight: 1,
        textShadow: "0 1px 2px #000",
      }}
    >
      {hotkey}
    </span>
    {badgeText ? (
      <span
        style={{
          position: "absolute",
          top: "2px",
          right: "3px",
          fontSize: "8px",
          fontWeight: 800,
          color: "#fef08a",
          lineHeight: 1,
          textShadow: "0 1px 2px #000",
        }}
      >
        {badgeText}
      </span>
    ) : null}
    <span style={{ position: "relative", fontSize: "15px", lineHeight: 1, marginTop: "7px" }}>
      {icon}
    </span>
    <span
      style={{
        position: "relative",
        fontSize: "8.5px",
        fontWeight: 700,
        color: active ? "#fef3c7" : "var(--primal-text-muted)",
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  </button>
);

export const ActionBar: React.FC = () => {
  const selectedModel = useGameStore((s) => s.selectedModel);
  const specialCd = useGameStore((s) => s.specialCd);
  const isResting = useGameStore((s) => s.isResting);
  const isFlying = useGameStore((s) => s.isFlying);
  const restUnlockLeft = useGameStore((s) => s.restUnlockLeft);
  const combatTimerLeft = useGameStore((s) => s.combatTimerLeft);
  const regenRate = useGameStore((s) => s.regenRate);
  const agePct = useGameStore((s) => s.agePct);
  const holdingBuildMat = useGameStore((s) => s.holdingBuildMat);
  const nightVision = useGameStore((s) => s.nightVision);
  const toggleNightVision = useGameStore((s) => s.toggleNightVision);
  const scentRemaining = useGameStore((s) => s.scentRemaining);
  const isNestPanelOpen = useGameStore((s) => s.isNestPanelOpen);
  const setNestPanelOpen = useGameStore((s) => s.setNestPanelOpen);

  const dino = getDinoSpec(selectedModel);
  const canExitRest = isResting && restUnlockLeft <= 0;
  const canUseSpecial = !isResting && specialCd <= 0;
  const maxCd = Math.max(1, dino.special.cooldown);
  const cdProgressPct =
    specialCd > 0 ? Math.min(100, (specialCd / maxCd) * 100) : 0;

  const wrapClick =
    (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.currentTarget.blur();
      fn();
    };

  return (
    <div
      style={{
        position: "absolute",
        bottom: "14px",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "5px",
        maxWidth: "calc(100vw - 24px)",
        pointerEvents: "none",
      }}
    >
      {(combatTimerLeft > 0 || regenRate > 0 || dino.canFly) && (
        <div style={{ display: "flex", gap: "6px", pointerEvents: "none" }}>
          {dino.canFly && !isResting && (
            <span
              className="primal-pill"
              style={{
                padding: "2px 8px",
                fontSize: "10px",
                fontWeight: 700,
                color: isFlying ? "#fef3c7" : "var(--primal-text-muted)",
                borderColor: isFlying
                  ? "var(--primal-border-amber)"
                  : "var(--primal-border)",
              }}
            >
              {isFlying
                ? "🦅 Đang bay • [Space]↑ [C]↓"
                : "🦅 Giữ [Space] Cất cánh"}
            </span>
          )}
          {combatTimerLeft > 0 && !isResting && (
            <span
              className="primal-pill"
              style={{
                padding: "2px 8px",
                fontSize: "10px",
                fontWeight: 700,
                color: "#fca5a5",
                borderColor: "rgba(220, 38, 38, 0.5)",
              }}
            >
              ⚔️ {combatTimerLeft}s
            </span>
          )}
          {regenRate > 0 && (
            <span
              className="primal-pill"
              style={{
                padding: "2px 8px",
                fontSize: "10px",
                fontWeight: 700,
                color: "#86efac",
                borderColor: "rgba(34, 197, 94, 0.45)",
              }}
            >
              💚 +{regenRate}/s
            </span>
          )}
        </div>
      )}

      <div
        className="primal-panel"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "4px",
          padding: "4px",
          pointerEvents: "auto",
        }}
      >
        <SquareActionBtn
          icon="🦷"
          label="Cắn"
          hotkey="LMB"
          title="Cắn (Chuột trái / Space / F)"
          disabled={isResting}
          onClick={wrapClick(() => {
            if (!isResting) ipcSocket.sendAttack("bite");
          })}
        />
        <SquareActionBtn
          icon="🦎"
          label="Đuôi"
          hotkey="E"
          title="Quất đuôi (Phím E)"
          disabled={isResting}
          onClick={wrapClick(() => {
            if (!isResting) ipcSocket.sendAttack("tail");
          })}
        />
        <SquareActionBtn
          icon="⚡"
          label="Chiêu"
          hotkey="V"
          title={`${dino.special.name} [V]: ${dino.special.desc}`}
          active={canUseSpecial}
          disabled={!canUseSpecial}
          badgeText={specialCd > 0 ? `${Math.ceil(specialCd)}s` : undefined}
          cdProgressPct={cdProgressPct}
          onClick={wrapClick(() => {
            if (!canUseSpecial) return;
            ipcSocket.markLocalSpecialAudio();
            ipcSocket.sendSpecial();
            soundEngine.playSpecial();
          })}
        />
        <span
          style={{
            width: "1px",
            height: "28px",
            background: "var(--primal-border)",
            margin: "0 2px",
          }}
        />
        <SquareActionBtn
          icon="🍖"
          label="Ăn/Uống"
          hotkey="G"
          title="Ăn / Uống / Nhặt vật liệu tổ (Phím G)"
          disabled={isResting}
          onClick={wrapClick(() => {
            if (!isResting) ipcSocket.sendInteract();
          })}
        />
        <SquareActionBtn
          icon="🦴"
          label="Tha mồi"
          hotkey="X"
          title="Mang / Thả chiến lợi phẩm (Phím X)"
          active={holdingBuildMat}
          disabled={isResting}
          onClick={wrapClick(() => {
            if (!isResting) ipcSocket.sendCarryToggle();
          })}
        />
        <SquareActionBtn
          icon={isResting ? (canExitRest ? "✅" : "🔒") : "💤"}
          label={isResting ? "Dậy" : "Nghỉ"}
          hotkey="H"
          title={
            isResting
              ? canExitRest
                ? "Đứng dậy [H]"
                : `Mở khóa sau ${restUnlockLeft.toFixed(1)}s`
              : "Nghỉ ngơi (+15 HP/s) [H]"
          }
          active={isResting}
          disabled={isResting && !canExitRest}
          badgeText={
            isResting && restUnlockLeft > 0
              ? `${restUnlockLeft.toFixed(0)}s`
              : undefined
          }
          onClick={wrapClick(() => {
            if (!isResting) {
              ipcSocket.sendToggleRest();
              soundEngine.playRest(true);
            } else if (canExitRest) {
              ipcSocket.sendToggleRest();
              soundEngine.playRest(false);
            }
          })}
        />
        <SquareActionBtn
          icon="👃"
          label="Đánh hơi"
          hotkey="Q"
          title="Đánh hơi thức ăn, nước & vệt máu (Phím Q)"
          active={scentRemaining > 0}
          badgeText={
            scentRemaining > 0 ? `${Math.ceil(scentRemaining)}` : undefined
          }
          onClick={wrapClick(() => ipcSocket.triggerScent())}
        />
        <SquareActionBtn
          icon="👁️"
          label="Mắt đêm"
          hotkey="N"
          title="Tầm nhìn Ban Đêm (Phím N)"
          active={nightVision}
          onClick={wrapClick(toggleNightVision)}
        />
        <SquareActionBtn
          icon="🪺"
          label="Làm tổ"
          hotkey="100%"
          title={
            agePct >= 100
              ? "Quản lý Tổ & Ấp trứng"
              : "Tổ (Cần đạt 100% tuổi để xây tổ)"
          }
          active={isNestPanelOpen}
          disabled={agePct < 100 && !isNestPanelOpen}
          onClick={wrapClick(() => setNestPanelOpen(!isNestPanelOpen))}
        />
      </div>
    </div>
  );
};
