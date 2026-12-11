import React, { useEffect, useState } from "react";
import { localTransformMutable, worldTimeMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { WeatherType } from "../../types";
import { getBiomeDisplayName } from "../map/mapRenderer";

const WEATHER_BADGE: Record<WeatherType, { label: string; color: string }> = {
  clear: { label: "🌤️ Quang", color: "#fde68a" },
  fog: { label: "🌫️ Sương", color: "#d6c3a5" },
  rain: { label: "🌧️ Mưa", color: "#7dd3fc" },
  storm: { label: "⛈️ Bão", color: "#e9d5ff" },
};

export const TopStatusBar: React.FC = () => {
  const weather = useGameStore((s) => s.weather);
  const isSettingsOpen = useGameStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useGameStore((s) => s.setSettingsOpen);
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const toggleMapOpen = useGameStore((s) => s.toggleMapOpen);
  const showLeaderboard = useGameStore((s) => s.showLeaderboard);
  const setShowLeaderboard = useGameStore((s) => s.setShowLeaderboard);
  const showHelp = useGameStore((s) => s.showHelp);
  const toggleHelp = useGameStore((s) => s.toggleHelp);
  const worldEvents = useGameStore((s) => s.worldEvents);
  const migrationZone = useGameStore((s) => s.migrationZone);

  const [clockLabel, setClockLabel] = useState("☀️ 08:30");
  const [biomeName, setBiomeName] = useState("Đồng cỏ");

  useEffect(() => {
    const syncStatus = () => {
      const totalMins = Math.floor(worldTimeMutable.value * 24 * 60);
      const hh = Math.floor(totalMins / 60) % 24;
      const mm = totalMins % 60;
      const icon = hh >= 6 && hh < 18 ? "☀️" : "🌙";
      setClockLabel(
        `${icon} ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
      );
      setBiomeName(
        getBiomeDisplayName(localTransformMutable.x, localTransformMutable.z),
      );
    };
    syncStatus();
    const timer = window.setInterval(syncStatus, 500);
    return () => window.clearInterval(timer);
  }, []);

  const weatherMeta = WEATHER_BADGE[weather] || WEATHER_BADGE.clear;
  const inMigration = Boolean(
    migrationZone?.active &&
      Math.hypot(
        localTransformMutable.x - migrationZone.x,
        localTransformMutable.z - migrationZone.z,
      ) <= migrationZone.radius,
  );

  const handleBtn =
    (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.currentTarget.blur();
      fn();
    };

  return (
    <div
      className="primal-pill"
      style={{
        position: "absolute",
        top: "10px",
        left: "50%",
        transform: "translateX(-50%)",
        maxWidth: "calc(100vw - 24px)",
        padding: "4px 12px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "11.5px",
        fontWeight: 700,
        whiteSpace: "nowrap",
        pointerEvents: "auto",
      }}
    >
      <span style={{ color: "var(--primal-amber-bright)" }}>{biomeName}</span>
      <span style={{ color: "var(--primal-text-muted)" }}>•</span>
      <span style={{ color: "var(--primal-text)" }}>{clockLabel}</span>
      <span style={{ color: weatherMeta.color }}>{weatherMeta.label}</span>

      {worldEvents?.bloodMoonActive && (
        <span
          style={{
            color: "#fecaca",
            background: "rgba(220, 38, 38, 0.28)",
            border: "1px solid rgba(220, 38, 38, 0.55)",
            padding: "1px 6px",
            borderRadius: "999px",
            fontSize: "10.5px",
          }}
        >
          🩸 Trăng Máu
        </span>
      )}
      {worldEvents?.bossId && (
        <span
          style={{
            color: "#fde68a",
            background: "rgba(217, 119, 6, 0.28)",
            border: "1px solid rgba(245, 158, 11, 0.5)",
            padding: "1px 6px",
            borderRadius: "999px",
            fontSize: "10.5px",
          }}
        >
          👑 Boss
        </span>
      )}
      {inMigration && (
        <span
          style={{
            color: "#bbf7d0",
            background: "rgba(34, 197, 94, 0.22)",
            border: "1px solid rgba(34, 197, 94, 0.45)",
            padding: "1px 6px",
            borderRadius: "999px",
            fontSize: "10.5px",
          }}
        >
          ✨ Di Cư
        </span>
      )}

      <span
        style={{
          width: "1px",
          height: "14px",
          background: "var(--primal-border)",
          margin: "0 2px",
        }}
      />

      <button
        type="button"
        onClick={handleBtn(toggleMapOpen)}
        title="Bản đồ thế giới [M]"
        className={`primal-btn${isMapOpen ? " primal-btn--active" : ""}`}
        style={compactBtnStyle}
      >
        🗺️ <span style={kbdHintStyle}>M</span>
      </button>
      <button
        type="button"
        onClick={handleBtn(() => setShowLeaderboard(!showLeaderboard))}
        title="Bầy đàn & Sinh tồn [P / Tab]"
        className={`primal-btn${showLeaderboard ? " primal-btn--active" : ""}`}
        style={compactBtnStyle}
      >
        🐾 <span style={kbdHintStyle}>P</span>
      </button>
      <button
        type="button"
        onClick={handleBtn(toggleHelp)}
        title="Bảng hướng dẫn phím tắt cho người mới"
        className={`primal-btn${showHelp ? " primal-btn--active" : ""}`}
        style={compactBtnStyle}
      >
        ❓ <span style={kbdHintStyle}>Phím</span>
      </button>
      <button
        type="button"
        onClick={handleBtn(() => setSettingsOpen(!isSettingsOpen, "graphics"))}
        title="Cài đặt & Hướng dẫn [ESC]"
        className={`primal-btn${isSettingsOpen ? " primal-btn--active" : ""}`}
        style={compactBtnStyle}
      >
        ⚙️ <span style={kbdHintStyle}>ESC</span>
      </button>
    </div>
  );
};

const compactBtnStyle: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "3px",
  padding: "2px 6px",
  fontSize: "11px",
  fontWeight: 700,
  borderRadius: "6px",
  lineHeight: 1.2,
};

const kbdHintStyle: React.CSSProperties = {
  fontSize: "9.5px",
  color: "var(--primal-amber-bright)",
  fontWeight: 800,
};
