import * as THREE from "three";
import type { GraphicsQuality, WeatherType } from "../../types";

const MAX_RAIN_DROPS = 840;
const RAIN_AREA = 64;
const RAIN_HEIGHT = 30;
const HALF_W = 0.035;

function hash01(v: number): number {
  return Math.abs((Math.sin(v) * 43758.545) % 1);
}

const RAIN_VERTEX_SHADER = /* glsl */ `
attribute vec4 aSeed;
uniform float uTime;
uniform vec3 uPlayerPos;
uniform float uWindX;
uniform float uFallMult;
uniform float uStreakLen;

void main() {
  float y = mod(aSeed.y - uTime * aSeed.w * uFallMult, 30.0) - 2.0;
  float x = mod(aSeed.x + uTime * uWindX + 32.0, 64.0) - 32.0;
  float z = aSeed.z;
  vec3 tipOffset = position.y > 0.5
    ? vec3(position.x - uWindX * 0.05, uStreakLen, position.z)
    : vec3(0.0);
  vec3 worldPos = uPlayerPos + vec3(x, y, z) + tipOffset;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
}
`;

const RAIN_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;

void main() {
  gl_FragColor = vec4(uColor, uOpacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export class WeatherFxManager {
  private readonly scene: THREE.Scene;
  private readonly mesh: THREE.Mesh;
  private readonly geom: THREE.BufferGeometry;
  private readonly mat: THREE.ShaderMaterial;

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

    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPlayerPos: { value: new THREE.Vector3() },
        uWindX: { value: 1.6 },
        uFallMult: { value: 1.0 },
        uStreakLen: { value: 1.0 },
        uOpacity: { value: 0.3 },
        uColor: { value: new THREE.Color(0xccdbf0) },
      },
      vertexShader: RAIN_VERTEX_SHADER,
      fragmentShader: RAIN_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: true,
    });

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

    const u = this.mat.uniforms;
    u.uTime.value = elapsed;
    (u.uPlayerPos.value as THREE.Vector3).copy(playerPos);
    u.uWindX.value = isStorm ? 5.2 : 1.6;
    u.uFallMult.value = isStorm ? 1.35 : 1.0;
    u.uStreakLen.value = isStorm ? 1.45 : 1.0;
    u.uOpacity.value = isStorm ? 0.44 : 0.3;
    this.geom.setDrawRange(0, activeDrops * 3);
  }

  public dispose(): void {
    this.scene.remove(this.mesh);
    this.geom.dispose();
    this.mat.dispose();
  }
}
