import React from "react";
import { useGameStore } from "../../store/useGameStore";

export const AimReticle: React.FC = () => {
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const isSettingsOpen = useGameStore((s) => s.isSettingsOpen);
  const isResting = useGameStore((s) => s.isResting);
  const deathInfo = useGameStore((s) => s.deathInfo);

  if (isMapOpen || isSettingsOpen || isResting || deathInfo) return null;

  return (
    <div
      style={{
        position: "fixed",
        left: "50%",
        top: "58%",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
        zIndex: 8,
        filter: "drop-shadow(0 1px 2px rgba(0, 0, 0, 0.85))",
      }}
    >
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle
          cx="14"
          cy="14"
          r="7.5"
          stroke="rgba(255, 255, 255, 0.62)"
          strokeWidth="1.25"
        />
        <line x1="14" y1="2" x2="14" y2="5.5" stroke="rgba(254, 240, 138, 0.85)" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="14" y1="22.5" x2="14" y2="26" stroke="rgba(254, 240, 138, 0.85)" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="2" y1="14" x2="5.5" y2="14" stroke="rgba(254, 240, 138, 0.85)" strokeWidth="1.4" strokeLinecap="round" />
        <line x1="22.5" y1="14" x2="26" y2="14" stroke="rgba(254, 240, 138, 0.85)" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="14" cy="14" r="1.75" fill="rgba(254, 240, 138, 0.92)" />
      </svg>
    </div>
  );
};
