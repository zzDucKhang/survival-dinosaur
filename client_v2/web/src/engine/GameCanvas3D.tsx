import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { localEngineMutable, worldTimeMutable } from "../store/mutableCache";
import { useGameStore } from "../store/useGameStore";
import type { GraphicsQuality } from "../types";
import { OrbitCameraController } from "./controller/orbitCamera";
import { PlayerInputController } from "./controller/playerInput";
import { PlayerMovementController } from "./controller/playerMovement";
import { DinoEntityManager } from "./entities/dinoEntities";
import { WorldItemsManager } from "./entities/worldItems";
import { CombatFxManager } from "./vfx/combatFx";
import { ScentFxManager } from "./vfx/scentFx";
import { WeatherFxManager } from "./vfx/weatherFx";
import { loadWorldMathEngine } from "./wasmBridge";
import { WorldScene } from "./worldScene";

function targetPixelRatio(quality: GraphicsQuality): number {
  const dpr = window.devicePixelRatio || 1;
  if (quality === "low") return Math.min(dpr, 0.85);
  if (quality === "medium") return Math.min(dpr, 1.0);
  return Math.min(dpr, 1.5);
}

export const GameCanvas3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;

    const boot = async () => {
      const math = await loadWorldMathEngine();
      if (disposed) return;

      // 1. Khởi tạo WebGLRenderer tối ưu iGPU (tắt MSAA, giới hạn pixelRatio)
      const renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "high-performance",
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;

      let appliedQuality = useGameStore.getState().graphicsQuality;
      renderer.setPixelRatio(targetPixelRatio(appliedQuality));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);

      // 2. Scene, Camera & các Manager độc lập
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.3,
        480,
      );
      const loader = new GLTFLoader();

      const worldScene = new WorldScene(scene, math, loader);
      const dinoEntities = new DinoEntityManager(scene, math, loader);
      const worldItems = new WorldItemsManager(scene, math, loader);
      const weatherFx = new WeatherFxManager(scene);
      const scentFx = new ScentFxManager(scene, math);
      const combatFx = new CombatFxManager(scene);

      const input = new PlayerInputController(renderer.domElement);
      const movement = new PlayerMovementController(math);
      const orbitCam = new OrbitCameraController(math);

      const onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", onResize);

      // 3. Vòng lặp 60 FPS (không đụng React state trừ khi FPS đổi mỗi 500ms)
      let prevTime = performance.now();
      let elapsed = 0;
      let prevJoined = false;
      let prevModel = "";
      let frameCount = 0;
      let fpsWindowStart = prevTime;

      const loop = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(loop);

        const dt = Math.min(0.1, Math.max(0.001, (now - prevTime) / 1000));
        prevTime = now;
        elapsed += dt;

        const st = useGameStore.getState();

        // Cập nhật PixelRatio khi người chơi đổi mức Đồ họa trong Settings
        if (st.graphicsQuality !== appliedQuality) {
          appliedQuality = st.graphicsQuality;
          renderer.setPixelRatio(targetPixelRatio(appliedQuality));
        }

        // Xử lý chuyển trạng thái Lobby <-> InGame hoặc đổi loài
        if (st.isJoined && !prevJoined) {
          movement.resetSpawn();
          orbitCam.resetForSpecies(st.selectedModel);
        } else if (st.isJoined && st.selectedModel !== prevModel) {
          orbitCam.resetForSpecies(st.selectedModel);
        }
        prevJoined = st.isJoined;
        prevModel = st.selectedModel;

        const localRig = dinoEntities.ensureLocalRig(
          st.isJoined,
          st.selectedModel,
        );

        if (st.isJoined && localRig) {
          movement.update(dt, now, localRig, input);
          orbitCam.updateInGame(
            dt,
            camera,
            input,
            movement.pos,
            movement.rot,
            st.selectedModel,
            movement.growth,
            movement.restBlend,
            movement.desiredAnim,
            st.dinoScaleMultiplier,
          );
        } else {
          orbitCam.updateLobby(dt, camera, input);
        }

        const focusPos = st.isJoined ? movement.pos : camera.position;

        worldScene.update(
          dt,
          elapsed,
          focusPos,
          worldTimeMutable.value,
          st.weather,
          st.graphicsQuality,
          st.brightness,
          st.nightVision,
          st.selectedModel,
          renderer,
        );

        dinoEntities.syncRemotes(
          dt,
          st.myId,
          st.packId,
          focusPos,
          st.dinoScaleMultiplier,
        );

        worldItems.update(
          dt,
          focusPos,
          worldScene.effectiveFogEnd,
          st.mapWaypoint,
        );

        weatherFx.update(dt, elapsed, focusPos, st.weather, st.graphicsQuality);
        scentFx.update(dt, focusPos, localEngineMutable.scentRemaining);
        combatFx.update(dt);

        renderer.render(scene, camera);

        // Đo FPS mượt (cập nhật TopStatusBar mỗi 500ms)
        frameCount++;
        const fpsElapsed = now - fpsWindowStart;
        if (fpsElapsed >= 500) {
          const nextFps = Math.round((frameCount * 1000) / fpsElapsed);
          frameCount = 0;
          fpsWindowStart = now;
          if (st.fps !== nextFps) {
            useGameStore.setState({ fps: nextFps });
          }
        }
      };

      rafId = requestAnimationFrame(loop);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        input.detach();
        dinoEntities.dispose();
        worldItems.dispose();
        weatherFx.dispose();
        scentFx.dispose();
        combatFx.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    };

    void boot();

    return () => {
      disposed = true;
      cleanupFn?.();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "auto",
      }}
    />
  );
};