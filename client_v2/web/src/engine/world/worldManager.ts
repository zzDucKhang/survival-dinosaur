import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { localEngineMutable } from "../../store/mutableCache";
import type { GraphicsQuality, WeatherType } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import { setWorkerWorldSeed } from "../workers/wasmWorkerClient";
import { AtmosphereSystem } from "./atmosphereSystem";
import {
  type CloudShadowUniforms,
  createCloudShadowUniforms,
  updateCloudShadows,
} from "./cloudShadows";
import { InteractiveGrassSystem } from "./grassSystem";
import { NightFirefliesSystem } from "./nightFireflies";
import { ProceduralSkyIbl } from "./proceduralIbl";
import { PropInstancer } from "./propInstancer";
import { syncFoliageNightLift } from "./propLayerBuilder";
import { ShadowCascadeSystem } from "./shadowCascades";
import { TerrainChunkSystem } from "./terrainChunks";
import { WaterSystem } from "./waterSystem";

export class WorldManager {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly shadows: ShadowCascadeSystem;
  private readonly terrain: TerrainChunkSystem;
  private readonly water: WaterSystem;
  private readonly atmosphere: AtmosphereSystem;
  private readonly props: PropInstancer;
  private readonly grass: InteractiveGrassSystem;
  private readonly fireflies: NightFirefliesSystem;
  private readonly ibl: ProceduralSkyIbl;
  private readonly cloudUniforms: CloudShadowUniforms;
  private readonly renderFocusBuf = new THREE.Vector3();
  private lastWorldSeed: number;
  private currentQuality: GraphicsQuality;

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
    ktx2Loader: KTX2Loader,
    camera: THREE.PerspectiveCamera,
    renderer: GameRenderer,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.math = math;
    this.currentQuality = initialQuality;
    this.lastWorldSeed = localEngineMutable.worldSeed;
    this.math.set_world_seed(this.lastWorldSeed);
    void setWorkerWorldSeed(this.lastWorldSeed);

    this.shadows = new ShadowCascadeSystem(scene, camera, initialQuality);
    this.cloudUniforms = createCloudShadowUniforms();
    this.props = new PropInstancer(
      scene,
      math,
      loader,
      renderer,
      initialQuality,
      (cx, cz) => this.terrain.hasActiveChunk(cx, cz),
    );
    this.terrain = new TerrainChunkSystem(
      scene,
      math,
      ktx2Loader,
      initialQuality,
      {
        shouldIncludeProps: (cx, cz, dist) =>
          dist <= this.props.getPropRadius(this.currentQuality) &&
          !this.props.hasChunkProps(cx, cz),
        onChunkPropsReady: (cx, cz, layers, isChunkLocal) =>
          this.props.ingestChunkProps(cx, cz, layers, isChunkLocal),
        onChunkMounted: () => this.props.markDirty(),
      },
      this.cloudUniforms,
    );
    this.water = new WaterSystem(scene, math);
    this.atmosphere = new AtmosphereSystem(scene);
    this.ibl = new ProceduralSkyIbl(scene, renderer);
    this.grass = new InteractiveGrassSystem(scene, math, this.cloudUniforms);
    this.fireflies = new NightFirefliesSystem(scene, math);
  }

  public startPropLoading(): void {
    this.props.startLoadingLayers();
  }

  public get effectiveFogEnd(): number {
    return this.atmosphere.effectiveFogEnd;
  }

  public onCameraProjectionChanged(): void {
    this.shadows.onCameraProjectionChanged();
  }

  public onOriginShifted(): void {
    this.terrain.updateOriginOffset();
    this.props.updateOriginOffset();
    this.water.updateOriginOffset();
    this.grass.invalidateOrigin();
    this.fireflies.invalidateOrigin();
    this.shadows.markDirty();
  }

  public update(
    dt: number,
    elapsed: number,
    worldFocusPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    worldTime: number,
    weather: WeatherType,
    quality: GraphicsQuality,
    brightness: number,
    nightVision: boolean,
    myModel: string,
    renderer: GameRenderer,
  ): void {
    this.currentQuality = quality;
    if (localEngineMutable.worldSeed !== this.lastWorldSeed) {
      this.lastWorldSeed = localEngineMutable.worldSeed;
      const prevOx = floatingOrigin.originX;
      const prevOz = floatingOrigin.originZ;
      floatingOrigin.reset();
      if (prevOx !== 0 || prevOz !== 0) {
        camera.position.x += prevOx;
        camera.position.z += prevOz;
        camera.updateMatrixWorld();
      }
      this.math.set_world_seed(this.lastWorldSeed);
      void setWorkerWorldSeed(this.lastWorldSeed);
      this.terrain.resetForSeed();
      this.props.resetForSeed();
      this.water.resetForSeed();
      this.water.updateOriginOffset();
      this.grass.invalidate();
      this.fireflies.invalidate();
    }

    this.terrain.update(worldFocusPos, quality, this.shadows.maxFar);
    this.terrain.setWeatherWetness(this.atmosphere.stormBlend);
    this.renderFocusBuf.set(
      worldFocusPos.x - floatingOrigin.originX,
      worldFocusPos.y,
      worldFocusPos.z - floatingOrigin.originZ,
    );
    this.atmosphere.update(
      dt,
      elapsed,
      this.renderFocusBuf,
      camera,
      this.shadows,
      worldTime,
      weather,
      quality,
      brightness,
      nightVision,
      myModel,
      renderer,
    );
    updateCloudShadows(
      this.cloudUniforms,
      elapsed,
      weather,
      this.atmosphere.dayFactor,
      dt,
    );
    this.water.update(
      elapsed,
      this.atmosphere.dayFactor,
      this.atmosphere.stormBlend,
      this.atmosphere.nvStrength,
      this.atmosphere.skyHorizonColor,
      this.atmosphere.sunLightColor,
      this.atmosphere.sunDirection,
      this.terrain.getActiveChunkMeta(),
      this.terrain.activeVersion,
      this.atmosphere.effectiveFogEnd,
      worldFocusPos,
    );
    this.ibl.update(
      quality,
      this.atmosphere.dayFactor,
      this.atmosphere.stormBlend,
      nightVision,
      this.atmosphere.skyHorizonColor,
      this.atmosphere.skyZenithColor,
      this.atmosphere.sunLightColor,
      this.atmosphere.sunDirection,
      elapsed,
    );
    this.props.syncImpostorLighting(this.atmosphere.impostorLightTint);
    syncFoliageNightLift(
      this.atmosphere.dayFactor,
      this.atmosphere.nvStrength,
      elapsed,
    );
    this.props.update(
      camera,
      worldFocusPos,
      quality,
      this.atmosphere.effectiveFogEnd,
    );
    this.grass.update(
      elapsed,
      worldFocusPos,
      camera,
      weather,
      quality,
      this.atmosphere.impostorLightTint,
    );
    this.fireflies.update(
      elapsed,
      worldFocusPos,
      camera,
      this.atmosphere.dayFactor,
      this.atmosphere.stormBlend,
      quality,
    );
  }

  public sweepStaleCaches(): void {
    this.terrain.updateOriginOffset();
  }

  public dispose(): void {
    this.terrain.dispose(this.scene);
    this.water.dispose(this.scene);
    this.ibl.dispose();
    this.atmosphere.dispose();
    this.props.dispose();
    this.grass.dispose();
    this.fireflies.dispose();
    this.shadows.dispose();
  }
}
