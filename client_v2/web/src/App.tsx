import React, { useEffect, useState } from "react";
import { GameCanvas3D } from "./engine/GameCanvas3D";
import { ChatBox } from "./features/chat/ChatBox";
import { LeaderboardModal } from "./features/leaderboard/LeaderboardModal";
import { LoginScreen } from "./features/login/LoginScreen";
import { WorldMapModal } from "./features/map/WorldMapModal";
import { CombatFeed } from "./features/overlays/CombatFeed";
import { AimReticle } from "./features/overlays/AimReticle";
import { ControlsHelp } from "./features/overlays/ControlsHelp";
import { DamageOverlay } from "./features/overlays/DamageOverlay";
import { DeathOverlay } from "./features/overlays/DeathOverlay";
import { NightVisionOverlay } from "./features/overlays/NightVisionOverlay";
import { SettingsModal } from "./features/settings/SettingsModal";
import { TuningStudioPanel } from "./features/tuning/TuningStudioPanel";
import { TopStatusBar } from "./features/topbar/TopStatusBar";
import { QuestTracker } from "./features/quests/QuestTracker";
import { NestPanel } from "./features/nesting/NestPanel";
import { EvolutionOverlay } from "./features/vitals/EvolutionOverlay";
import { ActionBar } from "./features/vitals/ActionBar";
import { VitalsPanel } from "./features/vitals/VitalsPanel";
import { RadarMinimap } from "./features/radar/RadarMinimap";
import { ipcSocket } from "./services/ipcSocket";
import { useGameStore } from "./store/useGameStore";

export const App: React.FC = () => {
  const isJoined = useGameStore((s) => s.isJoined);
  const [tuningOpen, setTuningOpen] = useState(false);

  useEffect(() => {
    const onToggleTuning = () => setTuningOpen((v) => !v);
    window.addEventListener("toggle-tuning-studio", onToggleTuning);
    return () => window.removeEventListener("toggle-tuning-studio", onToggleTuning);
  }, []);

  useEffect(() => {
    ipcSocket.connect();
    return () => ipcSocket.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const st = useGameStore.getState();
      if (
        !st.isJoined ||
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        st.isChatOpen
      )
        return;

      if (e.code === "F8" && !e.repeat) {
        e.preventDefault();
        setTuningOpen((v) => !v);
        return;
      }
      if (e.code === "Escape") {
        if (st.isMapOpen) st.setMapOpen(false);
        else if (st.isSettingsOpen) st.setSettingsOpen(false);
        else if (st.showLeaderboard) st.setShowLeaderboard(false);
        else if (st.deathInfo) st.dismissDeathOverlay();
        else st.setSettingsOpen(true, "graphics");
        return;
      }
      if (e.code === "KeyM" && !e.repeat && !st.isSettingsOpen) {
        e.preventDefault();
        st.toggleMapOpen();
        return;
      }
      if (e.code === "KeyP" && !e.repeat && !st.isSettingsOpen && !st.isMapOpen) {
        e.preventDefault();
        st.setShowLeaderboard(!st.showLeaderboard);
        return;
      }
      if (e.code === "Tab") {
        e.preventDefault();
        st.setShowLeaderboard(true);
        return;
      }
      if (
        e.code === "Enter" &&
        !e.repeat &&
        !st.isMapOpen &&
        !st.isSettingsOpen
      ) {
        e.preventDefault();
        st.setChatOpen(true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Tab") {
        useGameStore.getState().setShowLeaderboard(false);
      }
    };

    const onBlur = () => {
      useGameStore.getState().setShowLeaderboard(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        position: "relative",
        overflow: "hidden",
        background: "#040912",
      }}
    >
      <GameCanvas3D />

      {!isJoined ? (
        <LoginScreen />
      ) : (
        <div
          style={{
            position: "fixed",
            inset: 0,
            pointerEvents: "none",
            color: "#fff",
            zIndex: 10,
          }}
        >
          <NightVisionOverlay />
          <AimReticle />
          <DamageOverlay />
          <TopStatusBar />
          <QuestTracker />
          <ChatBox />
          <CombatFeed />
          <ControlsHelp />
          <EvolutionOverlay />
          <NestPanel />
          <VitalsPanel />
          <ActionBar />
          <RadarMinimap />
          <WorldMapModal />
          <LeaderboardModal />
          <DeathOverlay />
          <SettingsModal />
          <TuningStudioPanel isOpen={tuningOpen} onClose={() => setTuningOpen(false)} />
        </div>
      )}
    </div>
  );
};

export default App;