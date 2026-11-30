import * as THREE from "three";
import { attribute, float, mod, positionLocal, select, uniform, vec3 } from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import type { GraphicsQuality, WeatherType } from "../../types";

const MAX_RAIN_DROPS = 840;
const RAIN_AREA = 64;
const RAIN_HEIGHT = 30;
const HALF_W = 0.035;

function hash01(v: number): number {
  return Math.abs((Math.sin(v) * 43758.545) % 1);
}

export class WeatherFxManager {
  private readonly scene: THREE.Scene;
  private readonly mesh: THREE.Mesh;
  private readonly geom: THREE.BufferGeometry;
  private readonly mat: MeshBasicNodeMaterial;

  private readonly uTime = uniform(0);
  private readonly uPlayerPos = uniform(new THREE.Vector3());
  private readonly uWindX = uniform(1.6);
  private readonly uFallMult = uniform(1.0);
  private readonly uStreakLen = uniform(1.0);
  private readonly uOpacity = uniform(0.3);

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    const positions = new Float32Array(MAX_RAIN_DROPS * 9);
    const seeds = new Float32Array(MAX_RAIN_DROPS * 12);

    for (let i = 0; i < MAX_RAIN_DROPS; i++) {
      const pi = i * 9;
      positions[pi] = 0;
      positions[pi + 1] = 0;
      positions[pi + 2] = 0;
      positions[pi + 3] = -HALF_W;
      positions[pi + 4] = 1;
      positions[pi + 5] = 0;
      positions[pi + 6] = HALF_W;
      positions[pi + 7] = 1;
      positions[pi + 8] = HALF_W;

      const bx = (hash01(i * 12.9898 + 1) - 0.5) * RAIN_AREA;
      const by = hash01(i * 78.233 + 2) * RAIN_HEIGHT;
      const bz = (hash01(i * 37.719 + 3) - 0.5) * RAIN_AREA;
      const spd = 26 + hash01(i * 93.989 + 4) * 14;
      const si = i * 12;
      for (let v = 0; v < 3; v++) {
        const vo = si + v * 4;
        seeds[vo] = bx;
        seeds[vo + 1] = by;
        seeds[vo + 2] = bz;
        seeds[vo + 3] = spd;
      }
    }

    this.geom = new THREE.BufferGeometry();
    this.geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    this.geom.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    this.geom.setDrawRange(0, 0);

    const aSeed = attribute("aSeed", "vec4");
    const y = mod(
      aSeed.y.sub(this.uTime.mul(aSeed.w).mul(this.uFallMult)),
      float(RAIN_HEIGHT),
    ).sub(2.0);
    const x = mod(
      aSeed.x.add(this.uTime.mul(this.uWindX)).add(RAIN_AREA * 0.5),
      float(RAIN_AREA),
    ).sub(RAIN_AREA * 0.5);
    const isTop = positionLocal.y.greaterThan(0.5);
    const tipOffset = select(
      isTop,
      vec3(positionLocal.x.sub(this.uWindX.mul(0.05)), this.uStreakLen, positionLocal.z),
      vec3(0.0, 0.0, 0.0),
    );

    this.mat = new MeshBasicNodeMaterial({
      color: 0xccdbf0,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
      toneMapped: true,
    });
    this.mat.positionNode = this.uPlayerPos.add(vec3(x, y, aSeed.z)).add(tipOffset);
    this.mat.opacityNode = this.uOpacity;

    this.mesh = new THREE.Mesh(this.geom, this.mat);
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.updateMatrix();
    this.scene.add(this.mesh);
  }

  public update(
    _dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    weather: WeatherType,
    quality: GraphicsQuality,
  ): void {
    const isStorm = weather === "storm";
    if (!isStorm && weather !== "rain") {
      this.mesh.visible = false;
      return;
    }
    this.mesh.visible = true;

    const activeDrops =
      quality === "low"
        ? isStorm
          ? 420
          : 290
        : quality === "medium"
          ? isStorm
            ? 600
            : 420
          : isStorm
            ? 840
            : 580;

    this.uTime.value = elapsed;
    this.uPlayerPos.value.copy(playerPos);
    this.uWindX.value = isStorm ? 5.2 : 1.6;
    this.uFallMult.value = isStorm ? 1.35 : 1.0;
    this.uStreakLen.value = isStorm ? 1.45 : 1.0;
    this.uOpacity.value = isStorm ? 0.44 : 0.3;
    this.geom.setDrawRange(0, activeDrops * 3);
  }

  public dispose(): void {
    this.scene.remove(this.mesh);
    this.geom.dispose();
    this.mat.dispose();
  }
}