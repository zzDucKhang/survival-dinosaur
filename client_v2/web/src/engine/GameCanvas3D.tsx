import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { subscribeLiveTuning } from "../store/liveTuning";
import { localEngineMutable, worldTimeMutable } from "../store/mutableCache";
import { useGameStore } from "../store/useGameStore";
import { createAssetLoaders } from "./assetLoader";
import { OrbitCameraController } from "./controller/orbitCamera";
import { PlayerInputController } from "./controller/playerInput";
import { PlayerMovementController } from "./controller/playerMovement";
import { DinoEntityManager } from "./entities/dinoEntities";
import { WorldItemsManager } from "./entities/worldItems";
import { HighQualityPostPipeline } from "./postProcessing";
import { prewarmScenePipelines } from "./prewarm";
import {
  createGameRenderer,
  shadowTypeForQuality,
  targetPixelRatio,
} from "./rendererFactory";
import { CombatFxManager } from "./vfx/combatFx";
import { ScentFxManager } from "./vfx/scentFx";
import { WeatherFxManager } from "./vfx/weatherFx";
import { floatingOrigin } from "./floatingOrigin";
import { loadWorldMathEngine } from "./wasmBridge";
import { WorldManager } from "./world/worldManager";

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
      let appliedQuality = useGameStore.getState().graphicsQuality;
      const [math, created] = await Promise.all([
        loadWorldMathEngine(),
        createGameRenderer(appliedQuality),
      ]);
      if (disposed) {
        created.renderer.dispose();
        return;
      }

      const { renderer, backendLabel, gpuName } = created;
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);

      const wasmLabel = math.isWasm ? "WASM" : "TS";
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.35,
        640,
      );

      const assets = createAssetLoaders(renderer);
      const loader = assets.gltfLoader;

      const world = new WorldManager(
        scene,
        math,
        loader,
        assets.ktx2Loader,
        camera,
        renderer,
        appliedQuality,
      );
      const dinoEntities = new DinoEntityManager(scene, math, loader);
      dinoEntities.setRenderContext(renderer, camera);
      const worldItems = new WorldItemsManager(scene, math, loader);
      const weatherFx = new WeatherFxManager(scene);
      const scentFx = new ScentFxManager(scene, math);
      const combatFx = new CombatFxManager(scene);
      combatFx.setMouthResolver((id, out) => dinoEntities.getEntityMouthPose(id, out));
      const postPipeline = new HighQualityPostPipeline(renderer, scene, camera);
      const input = new PlayerInputController(renderer.domElement);
      const movement = new PlayerMovementController(math);
      const orbitCam = new OrbitCameraController(math);

      // Biên dịch sẵn toàn bộ shader TSL/WGSL trước khung hình đầu tiên
      await prewarmScenePipelines(renderer, scene, camera);
      if (disposed) {
        input.detach();
        postPipeline.dispose();
        world.dispose();
        dinoEntities.dispose();
        worldItems.dispose();
        weatherFx.dispose();
        scentFx.dispose();
        combatFx.dispose();
        assets.dispose();
        renderer.dispose();
        return;
      }

      const onResize = () => {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        world.onCameraProjectionChanged();
        renderer.setSize(w, h);
      };
      window.addEventListener("resize", onResize);
      const unsubTuning = subscribeLiveTuning(() => {
        dinoEntities.syncLiveTuning(appliedQuality);
      });

      let prevTime = performance.now();
      let elapsed = 0;
      let dprScale = 1.0;
      let prevJoined = false;
      let prevModel = "";
      let frameCount = 0;
      let cpuMsSum = 0;
      let fpsWindowStart = prevTime;
      let lastMapRenderMs = 0;
      let lastLobbyRenderMs = 0;
      let lastSweepMs = prevTime;
      let avgFrameMs = 16.67;
      let drsIntegralErr = 0;
      let lastDrsAdjustMs = prevTime;
      let lowDrsOverloadStartMs = 0;
      let prevWallMs = prevTime;
      const worldFocusPos = new THREE.Vector3();
      const renderFocusPos = new THREE.Vector3();

      const loop = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(loop);

        if (document.hidden) {
          prevTime = now;
          frameCount = 0;
          cpuMsSum = 0;
          fpsWindowStart = now;
          return;
        }

        const frameStart = performance.now();

        const dt = Math.min(0.1, Math.max(0.001, (now - prevTime) / 1000));
        prevTime = now;
        elapsed = (elapsed + dt) % 3600;

        const st = useGameStore.getState();
        if (st.graphicsQuality !== appliedQuality) {
          appliedQuality = st.graphicsQuality;
          dprScale = 1.0;
          drsIntegralErr = 0;
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = shadowTypeForQuality(appliedQuality);
          renderer.setPixelRatio(targetPixelRatio(appliedQuality));
        }

        if (st.isJoined && !prevJoined) {
          floatingOrigin.reset();
          movement.resetSpawn();
          orbitCam.resetForSpecies(st.selectedModel);
          world.onOriginShifted();
          worldItems.invalidateOrigin();
          scentFx.invalidateOrigin();
        } else if (!st.isJoined && prevJoined) {
          floatingOrigin.reset();
          world.onOriginShifted();
          worldItems.invalidateOrigin();
          scentFx.invalidateOrigin();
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
          world.startPropLoading();
          const look = orbitCam.getRelativeLook(movement.rot, input.rightMouseHeld);
          movement.update(dt, now, localRig, input, look.yaw, look.pitch, combatFx);
          if (localEngineMutable.pendingVfxEvents.length > 0 && st.myId) {
            const mouthPos = localRig.getMouthWorldPosition(renderFocusPos);
            for (const ev of localEngineMutable.pendingVfxEvents) {
              if (
                ev.attackerId === st.myId &&
                (ev.attackType === "eat" || ev.attackType === "drink")
              ) {
                ev.x = mouthPos.x + floatingOrigin.originX;
                ev.y = mouthPos.y;
                ev.z = mouthPos.z + floatingOrigin.originZ;
              }
            }
          }
          const shift = floatingOrigin.maybeShift(movement.pos.x, movement.pos.z);
          if (shift.shifted) {
            camera.position.x -= shift.dx;
            camera.position.z -= shift.dz;
            localRig.root.position.set(
              movement.pos.x - floatingOrigin.originX,
              movement.pos.y,
              movement.pos.z - floatingOrigin.originZ,
            );
            world.onOriginShifted();
            worldItems.invalidateOrigin();
            scentFx.invalidateOrigin();
            combatFx.shiftOrigin(shift.dx, shift.dz);
          }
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

        // Khi bản đồ toàn màn hình [M] đang mở, hạ render 3D xuống ~15 FPS để tiết kiệm GPU
        if (st.isMapOpen) {
          if (now - lastMapRenderMs < 66) return;
          lastMapRenderMs = now;
        } else if (!st.isJoined) {
          // Ở màn hình Login, tiết chế render nền ~30 FPS để giảm tải GPU
          if (now - lastLobbyRenderMs < 33) return;
          lastLobbyRenderMs = now;
        }

        if (st.isJoined) {
          worldFocusPos.copy(movement.pos);
        } else {
          worldFocusPos.set(
            camera.position.x + floatingOrigin.originX,
            camera.position.y,
            camera.position.z + floatingOrigin.originZ,
          );
        }

        const prevOx = floatingOrigin.originX;
        const prevOz = floatingOrigin.originZ;
        world.update(
          dt,
          elapsed,
          worldFocusPos,
          camera,
          worldTimeMutable.value,
          st.weather,
          st.graphicsQuality,
          st.brightness,
          st.nightVision,
          st.selectedModel,
          renderer,
        );
        if (floatingOrigin.originX !== prevOx || floatingOrigin.originZ !== prevOz) {
          const dx = floatingOrigin.originX - prevOx;
          const dz = floatingOrigin.originZ - prevOz;
          if (localRig) {
            localRig.root.position.set(
              movement.pos.x - floatingOrigin.originX,
              movement.pos.y,
              movement.pos.z - floatingOrigin.originZ,
            );
          }
          worldItems.invalidateOrigin();
          scentFx.invalidateOrigin();
          combatFx.shiftOrigin(dx, dz);
        }

        renderFocusPos.set(
          worldFocusPos.x - floatingOrigin.originX,
          worldFocusPos.y,
          worldFocusPos.z - floatingOrigin.originZ,
        );
        dinoEntities.syncRemotes(
          dt,
          st.myId,
          st.packId,
          worldFocusPos,
          camera,
          st.graphicsQuality,
          st.dinoScaleMultiplier,
        );
        worldItems.update(dt, worldFocusPos, world.effectiveFogEnd, st.mapWaypoint);
        weatherFx.update(dt, elapsed, renderFocusPos, st.weather, st.graphicsQuality);
        scentFx.update(dt, worldFocusPos, localEngineMutable.scentRemaining);
        combatFx.update(dt, camera);

        if (now - lastSweepMs >= 45000) {
          lastSweepMs = now;
          worldItems.sweepStaleCaches();
          scentFx.sweepStaleCaches();
          world.sweepStaleCaches();
        }

        postPipeline.render(st.isJoined ? st.graphicsQuality : "low");
        cpuMsSum += performance.now() - frameStart;

        frameCount++;
        const wallDeltaMs = Math.min(100, Math.max(4, now - prevWallMs));
        prevWallMs = now;
        if (!st.isMapOpen && st.isJoined) {
          avgFrameMs = avgFrameMs * 0.9 + wallDeltaMs * 0.1;
          if (now - lastDrsAdjustMs >= 400) {
            lastDrsAdjustMs = now;
            // Bộ điều khiển PID mượt cho Dynamic Resolution Scaling (0.70 - 1.0) mục tiêu 16.67ms (60 FPS)
            const targetMs = 16.67;
            if (avgFrameMs > 18.2 || avgFrameMs < 15.2) {
              const err = (targetMs - avgFrameMs) / targetMs;
              drsIntegralErr = Math.max(-0.5, Math.min(0.5, drsIntegralErr + err * 0.4));
              const step = err * 0.14 + drsIntegralErr * 0.05;
              const nextScale = Math.max(
                0.85,
                Math.min(1.0, Math.round((dprScale + step) * 100) / 100),
              );
              if (Math.abs(nextScale - dprScale) >= 0.02) {
                dprScale = nextScale;
                renderer.setPixelRatio(targetPixelRatio(appliedQuality) * dprScale);
              }
            } else {
              drsIntegralErr *= 0.85;
            }
          }
          if (dprScale <= 0.85 && avgFrameMs > 22.0) {
            if (lowDrsOverloadStartMs === 0) {
              lowDrsOverloadStartMs = now;
            } else if (now - lowDrsOverloadStartMs >= 5000) {
              postPipeline.disableGtao();
              lowDrsOverloadStartMs = 0;
            }
          } else {
            lowDrsOverloadStartMs = 0;
          }
        }

        const fpsElapsed = now - fpsWindowStart;
        if (fpsElapsed >= 500) {
          const nextFps = Math.round((frameCount * 1000) / fpsElapsed);
          const avgCpuMs = (cpuMsSum / Math.max(1, frameCount)).toFixed(1);
          frameCount = 0;
          cpuMsSum = 0;
          fpsWindowStart = now;

          if (st.fps !== nextFps) {
            useGameStore.setState({ fps: nextFps });
          }
          if (perfRef.current) {
            const info = renderer.info.render;
            const drawCalls =
              (info as unknown as { drawCalls?: number; calls: number })
                .drawCalls ?? info.calls;
            const kTris = (info.triangles / 1000).toFixed(1);
            const effDpr = (targetPixelRatio(appliedQuality) * dprScale).toFixed(2);
            const fxTag = postPipeline.isPostActive ? "+POST" : "";
            perfRef.current.textContent = `${backendLabel}+${wasmLabel}${fxTag} | ${nextFps} FPS | CPU: ${avgCpuMs}ms | Calls: ${drawCalls} | Tris: ${kTris}k | ${appliedQuality.toUpperCase()} (${effDpr}x) | ${gpuName}`;
          }
        }
      };

      rafId = requestAnimationFrame(loop);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        unsubTuning();
        window.removeEventListener("resize", onResize);
        floatingOrigin.reset();
        input.detach();
        postPipeline.dispose();
        world.dispose();
        dinoEntities.dispose();
        worldItems.dispose();
        weatherFx.dispose();
        scentFx.dispose();
        combatFx.dispose();
        assets.dispose();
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