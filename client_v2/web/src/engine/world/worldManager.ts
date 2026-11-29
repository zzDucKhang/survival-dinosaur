import * as THREE from "three";
import type { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { GraphicsQuality, WeatherType } from "../../types";
import type { IWorldMathEngine } from "../wasmBridge";
import { AtmosphereSystem } from "./atmosphereSystem";
import { PropInstancer } from "./propInstancer";
import { TerrainChunkSystem } from "./terrainChunks";
import { WaterSystem } from "./waterSystem";

export class WorldManager {
  private readonly scene: THREE.Scene;
  private readonly terrain: TerrainChunkSystem;
  private readonly water: WaterSystem;
  private readonly atmosphere: AtmosphereSystem;
  private readonly props: PropInstancer;

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.terrain = new TerrainChunkSystem(scene, math);
    this.water = new WaterSystem(scene);
    this.atmosphere = new AtmosphereSystem(scene, initialQuality);
    this.props = new PropInstancer(scene, math, loader, initialQuality);
  }

  public get effectiveFogEnd(): number {
    return this.atmosphere.effectiveFogEnd;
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
    renderer: THREE.WebGLRenderer,
  ): void {
    this.atmosphere.update(
      dt,
      elapsed,
      focusPos,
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
    );
    this.props.update(camera, quality, this.atmosphere.effectiveFogEnd);
  }

  public dispose(): void {
    this.terrain.dispose(this.scene);
    this.water.dispose(this.scene);
    this.atmosphere.dispose();
    this.props.dispose();
  }
}