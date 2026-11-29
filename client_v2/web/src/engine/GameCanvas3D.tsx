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
import { WorldManager } from "./world/worldManager";

function targetPixelRatio(quality: GraphicsQuality): number {
  const dpr = window.devicePixelRatio || 1;
  if (quality === "low") return Math.min(dpr, 1.25);
  if (quality === "medium") return Math.min(dpr, 1.5);
  return Math.min(dpr, 2.0);
}

function detectGpuName(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  if (!ext) return "WebGL GPU";
  const raw = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "WebGL GPU");
  return raw.length > 46 ? `${raw.slice(0, 46)}...` : raw;
}

export const GameCanvas3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const perfRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let cleanupFn: (() => void) | null = null;

    const boot = async () => {
      const math = await loadWorldMathEngine();
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({
        antialias: false,
        powerPreference: "high-performance",
        stencil: false,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;

      let appliedQuality = useGameStore.getState().graphicsQuality;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      renderer.shadowMap.type =
        appliedQuality === "low" ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
      renderer.setPixelRatio(targetPixelRatio(appliedQuality));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);

      const gpuName = detectGpuName(renderer.getContext());
      const wasmLabel = math.isWasm ? "WASM" : "TS";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.35,
        640,
      );
      const loader = new GLTFLoader();

      const world = new WorldManager(scene, math, loader, appliedQuality);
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

      let prevTime = performance.now();
      let elapsed = 0;
      let shadowAccum = 0;
      let dprScale = 1.0;
      let lowFpsStreak = 0;
      let highFpsStreak = 0;
      let prevJoined = false;
      let prevModel = "";
      let frameCount = 0;
      let fpsWindowStart = prevTime;

      const loop = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(loop);

        if (document.hidden) {
          prevTime = now;
          frameCount = 0;
          fpsWindowStart = now;
          return;
        }

        const dt = Math.min(0.1, Math.max(0.001, (now - prevTime) / 1000));
        prevTime = now;
        elapsed += dt;

        const st = useGameStore.getState();

        if (st.graphicsQuality !== appliedQuality) {
          appliedQuality = st.graphicsQuality;
          dprScale = 1.0;
          lowFpsStreak = 0;
          highFpsStreak = 0;
          shadowAccum = 0;
          renderer.shadowMap.type =
            appliedQuality === "low"
              ? THREE.BasicShadowMap
              : THREE.PCFSoftShadowMap;
          renderer.shadowMap.needsUpdate = true;
          renderer.setPixelRatio(targetPixelRatio(appliedQuality));
        }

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
          st.graphicsQuality,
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

        world.update(
          dt,
          elapsed,
          focusPos,
          camera,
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
          camera,
          st.graphicsQuality,
          st.dinoScaleMultiplier,
        );

        worldItems.update(dt, focusPos, world.effectiveFogEnd, st.mapWaypoint);
        weatherFx.update(dt, elapsed, focusPos, st.weather, st.graphicsQuality);
        scentFx.update(dt, focusPos, localEngineMutable.scentRemaining);
        combatFx.update(dt);

        const shadowInterval =
          appliedQuality === "low"
            ? 0.066
            : appliedQuality === "medium"
              ? 0.05
              : 0.033;
        shadowAccum += dt;
        if (shadowAccum >= shadowInterval) {
          shadowAccum = 0;
          renderer.shadowMap.needsUpdate = true;
        }

        renderer.render(scene, camera);

        frameCount++;
        const fpsElapsed = now - fpsWindowStart;
        if (fpsElapsed >= 500) {
          const nextFps = Math.round((frameCount * 1000) / fpsElapsed);
          frameCount = 0;
          fpsWindowStart = now;

          if (nextFps < 45) {
            lowFpsStreak++;
            highFpsStreak = 0;
            if (lowFpsStreak >= 3 && dprScale > 0.85) {
              dprScale = Math.max(0.85, Math.round((dprScale - 0.05) * 100) / 100);
              renderer.setPixelRatio(targetPixelRatio(appliedQuality) * dprScale);
              lowFpsStreak = 0;
            }
          } else if (nextFps >= 56) {
            highFpsStreak++;
            lowFpsStreak = 0;
            if (highFpsStreak >= 4 && dprScale < 1.0) {
              dprScale = Math.min(1.0, Math.round((dprScale + 0.05) * 100) / 100);
              renderer.setPixelRatio(targetPixelRatio(appliedQuality) * dprScale);
              highFpsStreak = 0;
            }
          } else {
            lowFpsStreak = 0;
            highFpsStreak = 0;
          }

          if (st.fps !== nextFps) {
            useGameStore.setState({ fps: nextFps });
          }
          if (perfRef.current) {
            const info = renderer.info.render;
            const kTris = (info.triangles / 1000).toFixed(1);
            const effDpr = (targetPixelRatio(appliedQuality) * dprScale).toFixed(2);
            perfRef.current.textContent = `${wasmLabel} | ${nextFps} FPS | Calls: ${info.calls} | Tris: ${kTris}k | ${appliedQuality.toUpperCase()} (${effDpr}x) | ${gpuName}`;
          }
        }
      };

      rafId = requestAnimationFrame(loop);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        input.detach();
        world.dispose();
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
    <>
      <div
        ref={containerRef}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "auto",
        }}
      />
      <div
        ref={perfRef}
        style={{
          position: "fixed",
          left: "12px",
          bottom: "4px",
          zIndex: 25,
          pointerEvents: "none",
          fontSize: "10.5px",
          fontFamily: "ui-monospace, Consolas, monospace",
          color: "#a7f3d0",
          background: "rgba(2, 6, 23, 0.72)",
          padding: "2px 8px",
          borderRadius: "6px",
        }}
      />
    </>
  );
};