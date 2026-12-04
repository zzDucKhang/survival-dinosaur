import * as THREE from "three";
import { clamp, float, max, mix, positionLocal, pow, uniform } from "three/tsl";
import { MeshBasicNodeMaterial, PMREMGenerator } from "three/webgpu";
import type { GraphicsQuality } from "../../types";
import type { GameRenderer } from "../rendererFactory";

type PmremTarget = ReturnType<PMREMGenerator["fromScene"]>;

/**
 * Nướng bản đồ môi trường PMREM thủ tục từ bầu trời & mặt trời/trăng cho ánh sáng PBR da khủng long.
 * Tự động tắt trên `low`, throttle tối thiểu 2.5s ở `medium`/`high` và tái sử dụng RenderTarget sạch sẽ.
 */
export class ProceduralSkyIbl {
  private readonly scene: THREE.Scene;
  private readonly renderer: GameRenderer;
  private readonly pmrem: PMREMGenerator;
  private readonly iblScene: THREE.Scene;
  private readonly domeGeom: THREE.SphereGeometry;
  private readonly domeMat: MeshBasicNodeMaterial;
  private readonly discGeom: THREE.SphereGeometry;
  private readonly discMat: THREE.MeshBasicMaterial;
  private readonly celestialDisc: THREE.Mesh;

  private readonly uSkyHorizon = uniform(new THREE.Color(0.56, 0.72, 0.8));
  private readonly uSkyZenith = uniform(new THREE.Color(0.18, 0.42, 0.72));
  private readonly uGroundBounce = uniform(new THREE.Color(0.14, 0.18, 0.13));

  private target: PmremTarget | null = null;
  private lastBakeAt = -999;
  private lastDay = -1;
  private lastStorm = -1;
  private lastNv = false;
  private disposed = false;

  constructor(scene: THREE.Scene, renderer: GameRenderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.pmrem = new PMREMGenerator(renderer);

    this.iblScene = new THREE.Scene();
    this.domeGeom = new THREE.SphereGeometry(12, 16, 10);
    const yNorm = positionLocal.y.div(12.0);
    const upperT = pow(max(clamp(yNorm, 0.0, 1.0), float(0.0001)), float(0.65));
    const groundT = clamp(yNorm.negate().mul(2.4), 0.0, 1.0);
    const skyGrad = mix(this.uSkyHorizon, this.uSkyZenith, upperT);

    this.domeMat = new MeshBasicNodeMaterial({
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      toneMapped: false,
    });
    this.domeMat.colorNode = mix(skyGrad, this.uGroundBounce, groundT);
    this.iblScene.add(new THREE.Mesh(this.domeGeom, this.domeMat));

    this.discGeom = new THREE.SphereGeometry(1.15, 8, 6);
    this.discMat = new THREE.MeshBasicMaterial({
      color: 0xfff5d1,
      fog: false,
      toneMapped: false,
    });
    this.celestialDisc = new THREE.Mesh(this.discGeom, this.discMat);
    this.iblScene.add(this.celestialDisc);
  }

  public update(
    quality: GraphicsQuality,
    dayFactor: number,
    stormBlend: number,
    nightVision: boolean,
    skyHorizon: THREE.Color,
    skyZenith: THREE.Color,
    sunColor: THREE.Color,
    sunDir: THREE.Vector3,
    elapsed: number,
  ): void {
    if (this.disposed) return;
    if (quality === "low") {
      if (this.scene.environment !== null) {
        this.scene.environment = null;
      }
      this.scene.environmentIntensity = 0;
      return;
    }
    if (this.target !== null && this.scene.environment !== this.target.texture) {
      this.scene.environment = this.target.texture;
    }

    const day = Math.max(0, Math.min(1, dayFactor));
    const storm = Math.max(0, Math.min(1, stormBlend));
    const baseInt = 0.28 + (0.72 - 0.28) * day;
    this.scene.environmentIntensity =
      baseInt * (1 - storm * 0.35) * (nightVision ? 1.15 : 1.0);

    const needsInitial = this.target === null;
    const minIntervalElapsed = elapsed - this.lastBakeAt >= 2.5;
    const changed =
      Math.abs(day - this.lastDay) >= 0.06 ||
      Math.abs(storm - this.lastStorm) >= 0.12 ||
      nightVision !== this.lastNv;

    if (!needsInitial && !(minIntervalElapsed && changed)) {
      return;
    }
    if (!this.renderer.hasInitialized()) {
      return;
    }

    this.uSkyHorizon.value.copy(skyHorizon);
    this.uSkyZenith.value.copy(skyZenith);
    this.uGroundBounce.value
      .copy(skyHorizon)
      .multiplyScalar(0.32)
      .offsetHSL(0, -0.05, 0.04 + 0.05 * day);

    this.celestialDisc.position.copy(sunDir).normalize().multiplyScalar(8.5);
    const orbScale = 0.7 + 0.8 * day;
    this.discMat.color.copy(sunColor).multiplyScalar(orbScale * (1 - storm * 0.65));

    const prevTarget = this.target;
    const nextTarget = this.pmrem.fromScene(this.iblScene, 0.04, 0.1, 30, {
      renderTarget: prevTarget,
    });
    if (prevTarget && prevTarget !== nextTarget) {
      prevTarget.dispose();
    }
    this.target = nextTarget;
    this.scene.environment = nextTarget.texture;
    this.lastBakeAt = elapsed;
    this.lastDay = day;
    this.lastStorm = storm;
    this.lastNv = nightVision;
  }

  public dispose(): void {
    this.disposed = true;
    if (this.target && this.scene.environment === this.target.texture) {
      this.scene.environment = null;
    }
    this.target?.dispose();
    this.target = null;
    this.pmrem.dispose();
    this.domeGeom.dispose();
    this.domeMat.dispose();
    this.discGeom.dispose();
    this.discMat.dispose();
  }
}
