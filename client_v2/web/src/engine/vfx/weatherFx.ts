import * as THREE from "three";
import type { GraphicsQuality, WeatherType } from "../../types";

const MAX_RAIN_DROPS = 420;
const RAIN_AREA = 64;
const RAIN_HEIGHT = 30;

function hash01(v: number): number {
  return Math.abs((Math.sin(v) * 43758.545) % 1);
}

export class WeatherFxManager {
  private readonly scene: THREE.Scene;
  private readonly mesh: THREE.Mesh;
  private readonly geom: THREE.BufferGeometry;
  private readonly mat: THREE.MeshBasicMaterial;
  private readonly positions: Float32Array;
  private readonly offsets: Float32Array;
  private readonly speeds: Float32Array;
  private prevStorm: boolean | null = null;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.positions = new Float32Array(MAX_RAIN_DROPS * 9);
    this.offsets = new Float32Array(MAX_RAIN_DROPS * 3);
    this.speeds = new Float32Array(MAX_RAIN_DROPS);

    for (let i = 0; i < MAX_RAIN_DROPS; i++) {
      this.offsets[i * 3] = (hash01(i * 12.9898 + 1) - 0.5) * RAIN_AREA;
      this.offsets[i * 3 + 1] = hash01(i * 78.233 + 2) * RAIN_HEIGHT;
      this.offsets[i * 3 + 2] = (hash01(i * 37.719 + 3) - 0.5) * RAIN_AREA;
      this.speeds[i] = 26 + hash01(i * 93.989 + 4) * 14;
    }

    this.geom = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(this.positions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    this.geom.setAttribute("position", posAttr);

    this.mat = new THREE.MeshBasicMaterial({
      color: 0xccdbf0,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    this.mesh = new THREE.Mesh(this.geom, this.mat);
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
  }

  public update(
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    weather: WeatherType,
    quality: GraphicsQuality,
  ): void {
    const isStorm = weather === "storm";
    const isRaining = isStorm || weather === "rain";
    if (!isRaining) {
      this.mesh.visible = false;
      return;
    }
    this.mesh.visible = true;

    if (this.prevStorm !== isStorm) {
      this.prevStorm = isStorm;
      this.mat.opacity = isStorm ? 0.44 : 0.3;
    }

    const activeDrops =
      quality === "low"
        ? isStorm
          ? 180
          : 120
        : quality === "medium"
          ? isStorm
            ? 300
            : 200
          : isStorm
            ? 420
            : 290;

    const windX = isStorm ? 5.2 : 1.6;
    const streakLen = isStorm ? 1.45 : 1.0;
    const fallMult = isStorm ? 1.35 : 1.0;
    const halfW = 0.035;
    const pos = this.positions;
    const off = this.offsets;

    for (let i = 0; i < MAX_RAIN_DROPS; i++) {
      const pi = i * 9;
      if (i >= activeDrops) {
        pos[pi + 1] = -9999;
        pos[pi + 4] = -9999;
        pos[pi + 7] = -9999;
        continue;
      }

      const oi = i * 3;
      off[oi + 1] -= this.speeds[i] * fallMult * dt;
      off[oi] += windX * dt;

      if (off[oi + 1] < -2) {
        const s = i * 1.37 + elapsed;
        off[oi + 1] = RAIN_HEIGHT;
        off[oi] = (hash01(s * 12.9898) - 0.5) * RAIN_AREA;
        off[oi + 2] = (hash01(s * 78.233) - 0.5) * RAIN_AREA;
      }

      const wx = playerPos.x + off[oi];
      const wy = playerPos.y + off[oi + 1];
      const wz = playerPos.z + off[oi + 2];
      const tx = wx - windX * 0.05;
      const ty = wy + streakLen;

      pos[pi] = wx;
      pos[pi + 1] = wy;
      pos[pi + 2] = wz;

      pos[pi + 3] = tx - halfW;
      pos[pi + 4] = ty;
      pos[pi + 5] = wz;

      pos[pi + 6] = tx + halfW;
      pos[pi + 7] = ty;
      pos[pi + 8] = wz + halfW;
    }

    (this.geom.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  }

  public dispose(): void {
    this.scene.remove(this.mesh);
    this.geom.dispose();
    this.mat.dispose();
  }
}