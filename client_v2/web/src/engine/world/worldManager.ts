import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { GraphicsQuality, WeatherType } from "../../types";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import { AtmosphereSystem } from "./atmosphereSystem";
import { InteractiveGrassSystem } from "./grassSystem";
import { NightFirefliesSystem } from "./nightFireflies";
import { PropInstancer } from "./propInstancer";
import { ShadowCascadeSystem } from "./shadowCascades";
import { TerrainChunkSystem } from "./terrainChunks";
import { WaterSystem } from "./waterSystem";

export class WorldManager {
  private readonly scene: THREE.Scene;
  private readonly shadows: ShadowCascadeSystem;
  private readonly terrain: TerrainChunkSystem;
  private readonly water: WaterSystem;
  private readonly atmosphere: AtmosphereSystem;
  private readonly props: PropInstancer;
  private readonly grass: InteractiveGrassSystem;
  private readonly fireflies: NightFirefliesSystem;

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
    camera: THREE.PerspectiveCamera,
    renderer: GameRenderer,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.shadows = new ShadowCascadeSystem(scene, camera, initialQuality);
    this.terrain = new TerrainChunkSystem(scene, math);
    this.water = new WaterSystem(scene);
    this.atmosphere = new AtmosphereSystem(scene);
    this.props = new PropInstancer(scene, math, loader, renderer, initialQuality);
    this.grass = new InteractiveGrassSystem(scene, math);
    this.fireflies = new NightFirefliesSystem(scene, math);
  }

  public get effectiveFogEnd(): number {
    return this.atmosphere.effectiveFogEnd;
  }

  public onCameraProjectionChanged(): void {
    this.shadows.onCameraProjectionChanged();
  }

  public update(
    dt: number,
    elapsed: number,
    focusPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    worldTime: number,
    weather: WeatherType,
    quality: GraphicsQuality,
    brightness: number,
    nightVision: boolean,
    myModel: string,
    renderer: GameRenderer,
  ): void {
    this.atmosphere.update(
      dt,
      elapsed,
      focusPos,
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
    this.water.update(
      elapsed,
      this.atmosphere.dayFactor,
      this.atmosphere.stormBlend,
      this.atmosphere.nvStrength,
      this.atmosphere.skyHorizonColor,
      this.atmosphere.sunLightColor,
      this.atmosphere.sunDirection,
    );
    this.props.syncImpostorLighting(this.atmosphere.impostorLightTint);
    this.props.update(camera, quality, this.atmosphere.effectiveFogEnd);
    this.grass.update(
      elapsed,
      focusPos,
      weather,
      quality,
      this.atmosphere.impostorLightTint,
    );
    this.fireflies.update(
      elapsed,
      focusPos,
      camera,
      this.atmosphere.dayFactor,
      this.atmosphere.stormBlend,
      quality,
    );
  }

  public dispose(): void {
    this.terrain.dispose(this.scene);
    this.water.dispose(this.scene);
    this.atmosphere.dispose();
    this.props.dispose();
    this.grass.dispose();
    this.fireflies.dispose();
    this.shadows.dispose();
  }
}