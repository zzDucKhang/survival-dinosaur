import * as THREE from "three";
import { CSMShadowNode } from "three/examples/jsm/csm/CSMShadowNode.js";
import type { GraphicsQuality } from "../../types";

/**
 * Giữ lại để tương thích ngược với các module cũ:
 * Với WebGPURenderer + CSMShadowNode, mọi vật liệu nhận sáng tự động ăn bóng đa tầng không cần vá GLSL.
 */
export function bindShadowMaterial(
  _mat: THREE.Material | THREE.Material[] | null | undefined,
): void {
  // No-op trên kiến trúc NodeMaterial / CSMShadowNode
}

export function bindShadowObject(_root: THREE.Object3D): void {
  // No-op trên kiến trúc NodeMaterial / CSMShadowNode
}

function shadowConfigFor(quality: GraphicsQuality): {
  mapSize: number;
  maxFar: number;
} {
  if (quality === "high") return { mapSize: 1536, maxFar: 195 };
  if (quality === "medium") return { mapSize: 1024, maxFar: 150 };
  return { mapSize: 512, maxFar: 65 };
}

export class ShadowCascadeSystem {
  private readonly scene: THREE.Scene;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly csm: CSMShadowNode;
  private appliedQuality: GraphicsQuality;
  private lastFov = 0;
  private lastAspect = 0;
  private shadowAccum = 0;

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.appliedQuality = initialQuality;
    const cfg = shadowConfigFor(initialQuality);

    this.sunLight = new THREE.DirectionalLight(0xfff0db, 2.0);
    this.sunLight.position.set(50, 100, 35);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(cfg.mapSize, cfg.mapSize);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 260;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.04;
    this.sunLight.shadow.autoUpdate = false;
    this.sunLight.shadow.needsUpdate = true;

    this.csm = new CSMShadowNode(this.sunLight, {
      cascades: 2,
      maxFar: cfg.maxFar,
      mode: "practical",
      lightMargin: 45,
    });
    this.csm.fade = true;
    (this.sunLight.shadow as unknown as { shadowNode?: CSMShadowNode }).shadowNode =
      this.csm;
    if (initialQuality === "low" && this.csm.lights.length > 1) {
      this.csm.lights[1].castShadow = false;
      if (this.csm.lights[1].shadow) {
        this.csm.lights[1].shadow.needsUpdate = false;
      }
    }

    this.scene.add(this.sunLight, this.sunLight.target);
    this.lastFov = camera.fov;
    this.lastAspect = camera.aspect;
  }

  public get maxFar(): number {
    return this.csm.maxFar;
  }

  public onCameraProjectionChanged(): void {
    if (this.csm.camera) {
      this.csm.updateFrustums();
    }
    this.markDirty();
  }

  public markDirty(): void {
    this.sunLight.shadow.needsUpdate = true;
    for (const light of this.csm.lights) {
      const sh = light.shadow;
      if (!sh) continue;
      sh.autoUpdate = false;
      sh.needsUpdate = light.castShadow;
    }
  }

  public update(
    dt: number,
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    lightDir: THREE.Vector3,
    colorR: number,
    colorG: number,
    colorB: number,
    intensity: number,
  ): void {
    let frustumDirty = false;

    if (quality !== this.appliedQuality) {
      this.appliedQuality = quality;
      const cfg = shadowConfigFor(quality);
      this.csm.maxFar = cfg.maxFar;
      this.sunLight.shadow.mapSize.set(cfg.mapSize, cfg.mapSize);
      for (const light of this.csm.lights) {
        const sh = light.shadow;
        if (!sh) continue;
        sh.mapSize.set(cfg.mapSize, cfg.mapSize);
        if (sh.map) {
          sh.map.dispose();
          sh.map = null;
        }
      }
      if (this.csm.lights.length > 1) {
        const second = this.csm.lights[1];
        second.castShadow = quality !== "low";
        if (quality === "low" && second.shadow) {
          second.shadow.needsUpdate = false;
        }
      }
      frustumDirty = true;
    }

    if (
      Math.abs(camera.fov - this.lastFov) > 0.3 ||
      Math.abs(camera.aspect - this.lastAspect) > 0.005
    ) {
      this.lastFov = camera.fov;
      this.lastAspect = camera.aspect;
      frustumDirty = true;
    }

    if (frustumDirty && this.csm.camera) {
      this.csm.updateFrustums();
      this.markDirty();
    }

    // Đặt nguồn sáng ngược hướng chiếu lightDir (lightDir đi từ mặt trời xuống mặt đất)
    this.sunLight.position.set(
      -lightDir.x * 100,
      -lightDir.y * 100,
      -lightDir.z * 100,
    );
    this.sunLight.target.position.set(0, 0, 0);
    this.sunLight.target.updateMatrixWorld();
    this.sunLight.intensity = intensity;
    this.sunLight.color.setRGB(colorR, colorG, colorB);

    // Shadow Amortization: cập nhật bóng 15Hz (Low) / 20Hz (Medium) / 30Hz (High)
    const interval = quality === "low" ? 0.066 : quality === "medium" ? 0.05 : 0.033;
    this.shadowAccum += dt;
    if (this.shadowAccum >= interval) {
      this.shadowAccum = 0;
      this.markDirty();
    }
  }

  public dispose(): void {
    this.csm.dispose();
    this.scene.remove(this.sunLight, this.sunLight.target);
    this.sunLight.dispose();
  }
}