import * as THREE from "three";
import {
  attribute,
  clamp,
  cos,
  float,
  length,
  mix,
  positionLocal,
  pow,
  sin,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import { WORLD_CONFIG } from "../../config/world";
import type { GraphicsQuality } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import type { IWorldMathEngine } from "../wasmBridge";

const FIELD_SPAN = 56;
const MAX_FIREFLIES = 150;

const QUALITY_COUNTS: Record<GraphicsQuality, number> = {
  low: 55,
  medium: 95,
  high: MAX_FIREFLIES,
};

const R2_A1 = 0.7548776662466927;
const R2_A2 = 0.5698402909980532;

/**
 * Hệ thống đom đóm & bào tử phát sáng sinh học ban đêm (1 Draw Call, 0% CPU ban ngày).
 * Chạy 100% trên GPU bằng NodeMaterial TSL + AdditiveBlending.
 */
export class NightFirefliesSystem {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly geom: THREE.InstancedBufferGeometry;
  private readonly mat: MeshBasicNodeMaterial;
  private readonly mesh: THREE.Mesh;

  private readonly uTime = uniform(0);
  private readonly uNightAlpha = uniform(0);
  private readonly uCamRight = uniform(new THREE.Vector3(1, 0, 0));
  private readonly uCamUp = uniform(new THREE.Vector3(0, 1, 0));

  private readonly baseX = new Float32Array(MAX_FIREFLIES);
  private readonly baseZ = new Float32Array(MAX_FIREFLIES);
  private readonly worldPosSize = new Float32Array(MAX_FIREFLIES * 4);
  private readonly posSize = new Float32Array(MAX_FIREFLIES * 4);
  private readonly posAttr: THREE.InstancedBufferAttribute;

  private lastWrapX = 99999;
  private lastWrapZ = 99999;
  private lastQuality: GraphicsQuality | null = null;
  private forceInvalidate = false;

  constructor(scene: THREE.Scene, math: IWorldMathEngine) {
    this.scene = scene;
    this.math = math;

    const quad = new THREE.PlaneGeometry(1, 1);
    this.geom = new THREE.InstancedBufferGeometry();
    this.geom.index = quad.index;
    this.geom.setAttribute("position", quad.getAttribute("position"));
    this.geom.setAttribute("uv", quad.getAttribute("uv"));
    this.geom.instanceCount = QUALITY_COUNTS.low;

    const meta = new Float32Array(MAX_FIREFLIES * 3);
    for (let i = 0; i < MAX_FIREFLIES; i++) {
      const u = (0.5 + i * R2_A1) % 1;
      const v = (0.5 + i * R2_A2) % 1;
      this.baseX[i] = (u - 0.5) * FIELD_SPAN;
      this.baseZ[i] = (v - 0.5) * FIELD_SPAN;

      const size = 0.24 + ((i * 29) % 100) * 0.0026; // kích thước 0.24m..0.50m
      this.worldPosSize[i * 4] = Number.NaN;
      this.worldPosSize[i * 4 + 1] = 0;
      this.worldPosSize[i * 4 + 2] = Number.NaN;
      this.worldPosSize[i * 4 + 3] = size;

      this.posSize[i * 4] = Number.NaN;
      this.posSize[i * 4 + 1] = 0;
      this.posSize[i * 4 + 2] = Number.NaN;
      this.posSize[i * 4 + 3] = size;

      meta[i * 3] = ((i * 3.17) % (Math.PI * 2));       // phase
      meta[i * 3 + 1] = 0.9 + ((i * 53) % 100) * 0.014; // tốc độ bay/chớp
      meta[i * 3 + 2] = ((i * 71) % 100) / 100;         // pha màu vàng-lục / ngọc
    }

    this.posAttr = new THREE.InstancedBufferAttribute(this.posSize, 4);
    this.posAttr.setUsage(THREE.DynamicDrawUsage);
    const metaAttr = new THREE.InstancedBufferAttribute(meta, 3);
    metaAttr.setUsage(THREE.StaticDrawUsage);
    this.geom.setAttribute("aFlyPosSize", this.posAttr);
    this.geom.setAttribute("aFlyMeta", metaAttr);

    const aPos = attribute("aFlyPosSize", "vec4");
    const aMeta = attribute("aFlyMeta", "vec3");
    const t = this.uTime.mul(aMeta.y).add(aMeta.x);

    const drift = vec3(
      sin(t.mul(0.85)).mul(1.15),
      sin(t.mul(1.35)).mul(0.55),
      cos(t.mul(0.78)).mul(1.15),
    );
    const pulse = sin(t.mul(2.4)).mul(0.4).add(0.6);
    const size = aPos.w.mul(float(0.75).add(pulse.mul(0.35)));
    const center = aPos.xyz.add(drift);

    const worldPos = center
      .add(this.uCamRight.mul(positionLocal.x.mul(size)))
      .add(this.uCamUp.mul(positionLocal.y.mul(size)));

    const distCenter = length(uv().sub(vec2(0.5, 0.5))).mul(2.0);
    const softGlow = pow(clamp(float(1.0).sub(distCenter), 0.0, 1.0), float(2.4));
    const glowColor = mix(vec3(0.65, 0.96, 0.35), vec3(1.0, 0.88, 0.38), aMeta.z);

    this.mat = new MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: true,
      toneMapped: false,
    });
    this.mat.positionNode = worldPos;
    this.mat.colorNode = glowColor.mul(1.35);
    this.mat.opacityNode = softGlow.mul(pulse).mul(this.uNightAlpha);

    this.mesh = new THREE.Mesh(this.geom, this.mat);
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.updateMatrix();
    this.mesh.renderOrder = 6;
    this.scene.add(this.mesh);
  }

  private syncRenderBuffer(count: number): void {
    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    for (let i = 0; i < count; i++) {
      const o = i * 4;
      this.posSize[o] = this.worldPosSize[o] - ox;
      this.posSize[o + 1] = this.worldPosSize[o + 1];
      this.posSize[o + 2] = this.worldPosSize[o + 2] - oz;
      this.posSize[o + 3] = this.worldPosSize[o + 3];
    }
    this.posAttr.clearUpdateRanges();
    this.posAttr.addUpdateRange(0, count * 4);
    this.posAttr.needsUpdate = true;
  }

  private wrapFieldAround(cx: number, cz: number, count: number, forceAll: boolean): void {
    const infinite = WORLD_CONFIG.infiniteWorld;
    const islandLim = WORLD_CONFIG.islandLimit - 8;
    let changed = false;

    for (let i = 0; i < count; i++) {
      const bx = this.baseX[i];
      const bz = this.baseZ[i];
      const wx = bx + Math.round((cx - bx) / FIELD_SPAN) * FIELD_SPAN;
      const wz = bz + Math.round((cz - bz) / FIELD_SPAN) * FIELD_SPAN;
      const po = i * 4;
      if (!forceAll && this.worldPosSize[po] === wx && this.worldPosSize[po + 2] === wz) {
        continue;
      }
      changed = true;
      this.worldPosSize[po] = wx;
      this.worldPosSize[po + 2] = wz;
      if (!infinite && (Math.abs(wx) > islandLim || Math.abs(wz) > islandLim)) {
        this.worldPosSize[po + 1] = -30;
        continue;
      }
      const gy = this.math.get_entity_ground_height(wx, wz);
      const floatH = 0.75 + ((i * 43) % 100) * 0.028; // lơ lửng cao 0.75m .. 3.55m
      this.worldPosSize[po + 1] = gy + floatH;
    }

    if (changed) {
      this.syncRenderBuffer(count);
    }
  }

  public invalidate(): void {
    this.forceInvalidate = true;
    this.lastWrapX = 99999;
    this.lastWrapZ = 99999;
  }

  public invalidateOrigin(): void {
    if (this.lastQuality && this.mesh.visible) {
      this.syncRenderBuffer(QUALITY_COUNTS[this.lastQuality]);
    } else {
      this.forceInvalidate = true;
    }
  }

  public update(
    elapsed: number,
    focusPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    dayFactor: number,
    stormBlend: number,
    quality: GraphicsQuality,
  ): void {
    const nightAlpha = Math.max(
      0,
      Math.min(0.95, (1 - dayFactor * 2.0) * (1 - stormBlend * 0.85)),
    );
    if (nightAlpha <= 0.02) {
      this.mesh.visible = false;
      return;
    }

    this.mesh.visible = true;
    const activeCount = QUALITY_COUNTS[quality];
    const qualityChanged = quality !== this.lastQuality;
    if (qualityChanged) {
      this.lastQuality = quality;
      this.geom.instanceCount = activeCount;
    }

    const dx = focusPos.x - this.lastWrapX;
    const dz = focusPos.z - this.lastWrapZ;
    const forceAll = this.forceInvalidate || qualityChanged;
    if (forceAll || dx * dx + dz * dz > 16) {
      this.forceInvalidate = false;
      this.lastWrapX = focusPos.x;
      this.lastWrapZ = focusPos.z;
      this.wrapFieldAround(focusPos.x, focusPos.z, activeCount, forceAll);
    }

    const e = camera.matrixWorld.elements;
    this.uCamRight.value.set(e[0], e[1], e[2]);
    this.uCamUp.value.set(e[4], e[5], e[6]);
    this.uTime.value = elapsed;
    this.uNightAlpha.value = nightAlpha;
  }

  public dispose(): void {
    this.scene.remove(this.mesh);
    this.geom.dispose();
    this.mat.dispose();
  }
}