import * as THREE from "three";
import { clamp, float, max, mix, positionLocal, pow, uniform } from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import { getDinoSpec } from "../../config/species";
import { getPlayerModifiers } from "../../config/genetics";
import { playersMutable, worldEventsMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import type { GraphicsQuality, WeatherType } from "../../types";
import type { GameRenderer } from "../rendererFactory";
import type { ShadowCascadeSystem } from "./shadowCascades";

function lerp3Into(
  out: [number, number, number],
  ar: number,
  ag: number,
  ab: number,
  br: number,
  bg: number,
  bb: number,
  t: number,
): void {
  out[0] = ar + (br - ar) * t;
  out[1] = ag + (bg - ag) * t;
  out[2] = ab + (bb - ab) * t;
}

export class AtmosphereSystem {
  private readonly scene: THREE.Scene;
  private readonly fog: THREE.Fog;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly nvLight: THREE.PointLight;
  private readonly skyDome: THREE.Mesh;
  private readonly skyMat: MeshBasicNodeMaterial;
  private readonly uSkyHorizon = uniform(new THREE.Color(0.45, 0.61, 0.7));
  private readonly uSkyZenith = uniform(new THREE.Color(0.18, 0.42, 0.72));
  private readonly sunOrb: THREE.Group;
  private readonly moonOrb: THREE.Mesh;
  private readonly starField: THREE.Points;
  private readonly starMat: THREE.PointsMaterial;
  private readonly lightDirVec = new THREE.Vector3();
  private readonly horizonBuf: [number, number, number] = [0, 0, 0];
  private readonly zenithBuf: [number, number, number] = [0, 0, 0];
  private readonly sunColBuf: [number, number, number] = [1, 1, 1];
  private readonly hemiColBuf: [number, number, number] = [1, 1, 1];

  private fogBlend = 0;
  private lightningFlash = 0;
  private nextLightningSec = 8;

  public effectiveFogEnd = 340;
  public dayFactor = 1;
  public stormBlend = 0;
  public nvStrength = 0;
  public readonly impostorLightTint = new THREE.Color(1, 1, 1);
  public readonly skyHorizonColor = new THREE.Color(0x739cb3);
  public readonly skyZenithColor = new THREE.Color(0x2e6bb8);
  public readonly sunLightColor = new THREE.Color(0xfff0db);
  public readonly sunDirection = new THREE.Vector3(0.4, 0.85, 0.3);

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.fog = new THREE.Fog(0x739cb3, 75, 220);
    scene.fog = this.fog;
    scene.background = new THREE.Color(0x739cb3);

    this.hemiLight = new THREE.HemisphereLight(0xdceeff, 0x3b4d38, 0.95);
    scene.add(this.hemiLight);

    this.rimLight = new THREE.DirectionalLight(0xaad4ff, 0.28);
    this.rimLight.castShadow = false;
    scene.add(this.rimLight, this.rimLight.target);

    this.nvLight = new THREE.PointLight(0xa6f5d1, 0, 55, 1.4);
    this.nvLight.visible = false;
    scene.add(this.nvLight);

    const { mesh: skyMesh, mat: skyMat } = this.createSkyDome();
    this.skyDome = skyMesh;
    this.skyMat = skyMat;
    scene.add(this.skyDome);

    this.sunOrb = new THREE.Group();
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(15, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff5d1, fog: false }),
    );
    const sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(27, 12, 10),
      new THREE.MeshBasicMaterial({
        color: 0xffdb8f,
        transparent: true,
        opacity: 0.24,
        fog: false,
        depthWrite: false,
      }),
    );
    this.sunOrb.add(sunCore, sunHalo);
    scene.add(this.sunOrb);

    this.moonOrb = new THREE.Mesh(
      new THREE.SphereGeometry(14, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xf2faff, fog: false }),
    );
    this.moonOrb.visible = false;
    scene.add(this.moonOrb);

    const { points, mat } = this.createStarfield();
    this.starField = points;
    this.starMat = mat;
    scene.add(this.starField);
  }

  private createSkyDome(): { mesh: THREE.Mesh; mat: MeshBasicNodeMaterial } {
    const geom = new THREE.SphereGeometry(580, 20, 12);
    const h = clamp(positionLocal.y.div(490.0), 0.0, 1.0);
    const g = pow(max(h, float(0.0001)), float(0.65));

    const mat = new MeshBasicNodeMaterial({
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      toneMapped: true,
    });
    mat.colorNode = mix(this.uSkyHorizon, this.uSkyZenith, g);

    const mesh = new THREE.Mesh(geom, mat);
    mesh.renderOrder = -10;
    return { mesh, mat };
  }

  private createStarfield(): {
    points: THREE.Points;
    mat: THREE.PointsMaterial;
  } {
    const count = 72;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const h1 = Math.abs(Math.sin(i * 12.9898 + 1.7) * 43758.545) % 1;
      const h2 = Math.abs(Math.sin(i * 78.233 + 3.1) * 29731.123) % 1;
      const theta = h1 * Math.PI * 2;
      const phi = 0.16 + h2 * 1.25;
      positions[i * 3] = Math.cos(phi) * Math.cos(theta) * 550;
      positions[i * 3 + 1] = Math.sin(phi) * 550;
      positions[i * 3 + 2] = Math.cos(phi) * Math.sin(theta) * 550;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xeef6ff,
      size: 2.5,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    const points = new THREE.Points(geom, mat);
    points.visible = false;
    return { points, mat };
  }

  public update(
    dt: number,
    elapsed: number,
    focusPos: THREE.Vector3,
    camera: THREE.PerspectiveCamera,
    shadows: ShadowCascadeSystem,
    worldTime: number,
    weather: WeatherType,
    quality: GraphicsQuality,
    brightness: number,
    nightVision: boolean,
    myModel: string,
    renderer: GameRenderer,
  ): void {
    const targetFog =
      weather === "fog" ? 1 : weather === "storm" ? 0.85 : weather === "rain" ? 0.55 : 0;
    const targetStorm =
      weather === "storm" ? 1 : weather === "rain" ? 0.55 : weather === "fog" ? 0.15 : 0;
    const blend = Math.min(1, dt * 0.7);
    this.fogBlend += (targetFog - this.fogBlend) * blend;
    this.stormBlend += (targetStorm - this.stormBlend) * blend;

    if (weather === "storm") {
      this.nextLightningSec -= dt;
      if (this.nextLightningSec <= 0) {
        this.lightningFlash = 1.0;
        this.nextLightningSec = 8 + Math.abs(Math.sin(elapsed * 17.31)) * 11;
      }
    }
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.8);
    }

    const sunAngle = (worldTime - 0.25) * Math.PI * 2;
    const sunH = Math.sin(sunAngle);
    const sunDirX = Math.cos(sunAngle) * 140;
    const sunDirY = sunH * 140;

    const day = Math.max(0, Math.min(1, (sunH + 0.1) / 0.48));
    const night = 1 - day;
    const twilight = 1 - Math.min(1, Math.abs(sunH) / 0.28);
    const nv = nightVision ? Math.max(0, Math.min(1, (night - 0.12) / 0.45)) : 0;

    this.dayFactor = day;
    this.nvStrength = nv;

    const myId = useGameStore.getState().myId;
    const me = myId ? playersMutable[myId] : undefined;
    const baseNvRadius = getDinoSpec(myModel).diet === "carnivore" ? 55 : 42;
    const nvRadius = Math.round(baseNvRadius * (1 + getPlayerModifiers(me).nightVisionBonus));
    const flash = this.lightningFlash;
    const storm = this.stormBlend;

    const horizon = this.horizonBuf;
    const zenith = this.zenithBuf;
    lerp3Into(horizon, 0.03, 0.07, 0.15, 0.56, 0.72, 0.8, day);
    lerp3Into(zenith, 0.01, 0.03, 0.08, 0.18, 0.42, 0.72, day);
    if (twilight > 0.08) {
      lerp3Into(horizon, horizon[0], horizon[1], horizon[2], 0.72, 0.44, 0.28, twilight * 0.45);
      lerp3Into(zenith, zenith[0], zenith[1], zenith[2], 0.20, 0.24, 0.42, twilight * 0.35);
    }
    if (storm > 0.01) {
      const st = storm * (0.45 + day * 0.35);
      lerp3Into(horizon, horizon[0], horizon[1], horizon[2], 0.34, 0.4, 0.47, st);
      lerp3Into(zenith, zenith[0], zenith[1], zenith[2], 0.2, 0.26, 0.34, st);
    }
    if (nv > 0.01) {
      lerp3Into(horizon, horizon[0], horizon[1], horizon[2], 0.02, 0.08, 0.05, nv * 0.85);
      lerp3Into(zenith, zenith[0], zenith[1], zenith[2], 0.01, 0.04, 0.03, nv * 0.85);
    }
    if (flash > 0.01) {
      lerp3Into(horizon, horizon[0], horizon[1], horizon[2], 0.88, 0.94, 1.0, flash * 0.55);
      lerp3Into(zenith, zenith[0], zenith[1], zenith[2], 0.75, 0.86, 1.0, flash * 0.45);
    }
    const bloodMoon = worldEventsMutable.bloodMoonActive && night > 0.05;
    if (bloodMoon) {
      lerp3Into(horizon, horizon[0], horizon[1], horizon[2], 0.32, 0.07, 0.09, night * 0.52);
      horizon[0] = Math.max(horizon[0], 0.11);
      horizon[1] = Math.max(horizon[1], 0.035);
      horizon[2] = Math.max(horizon[2], 0.045);
      lerp3Into(zenith, zenith[0], zenith[1], zenith[2], 0.16, 0.03, 0.05, night * 0.5);
    }

    this.fog.color.setRGB(horizon[0], horizon[1], horizon[2]);
    this.skyHorizonColor.setRGB(horizon[0], horizon[1], horizon[2]);
    this.skyZenithColor.setRGB(zenith[0], zenith[1], zenith[2]);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.setRGB(horizon[0], horizon[1], horizon[2]);
    }

    const fogCap = quality === "low" ? 320 : quality === "medium" ? 400 : 490;
    const minClearFar = quality === "low" ? 220 : quality === "medium" ? 280 : 360;
    const normalStart = (65 + 75 * day) * (1 - this.fogBlend * 0.52);
    const baseEnd = Math.min(fogCap, (245 + 220 * day) * (1 - this.fogBlend * 0.48));
    const normalEnd = weather === "clear" ? Math.max(minClearFar, baseEnd) : baseEnd;
    this.fog.near = Math.max(16, normalStart + (nvRadius * 0.45 - normalStart) * nv);
    this.fog.far = Math.max(65, normalEnd + (nvRadius * 1.15 - normalEnd) * nv);
    this.effectiveFogEnd = this.fog.far;

    renderer.toneMappingExposure = Math.max(
      0.65,
      Math.min(2.1, brightness * 0.90 * (1 + nv * 0.22 + flash * 0.5)),
    );

    const sunCol = this.sunColBuf;
    let sunInt: number;
    if (day >= 0.22) {
      this.lightDirVec.set(-sunDirX * 0.5, -Math.max(36, sunDirY), -30).normalize();
      sunInt = (1.0 + day * 1.6) * (1 - storm * 0.55) + flash * 2.4;
      if (flash > 0.2) {
        sunCol[0] = 0.88; sunCol[1] = 0.95; sunCol[2] = 1.0;
      } else if (twilight > 0.18) {
        lerp3Into(sunCol, 1.0, 0.94, 0.85, 1.0, 0.72, 0.48, twilight * 0.7);
      } else {
        sunCol[0] = 1.0; sunCol[1] = 0.94; sunCol[2] = 0.85;
      }
    } else {
      this.lightDirVec.set(sunDirX * 0.5, -Math.max(42, Math.abs(sunDirY)), 27.5).normalize();
      sunInt =
        0.5 * (0.75 + night * 0.25) * (1 - nv * 0.35) * (1 - storm * 0.4) + flash * 2.5;
      if (bloodMoon) {
        sunInt = Math.max(0.48, sunInt);
        lerp3Into(sunCol, 0.72, 0.83, 1.0, 0.98, 0.32, 0.32, night * 0.68);
      } else {
        sunCol[0] = 0.72; sunCol[1] = 0.83; sunCol[2] = 1.0;
      }
    }

    this.sunLightColor.setRGB(sunCol[0], sunCol[1], sunCol[2]);
    this.sunDirection.copy(this.lightDirVec).negate();

    shadows.update(
      dt,
      camera,
      quality,
      this.lightDirVec,
      sunCol[0],
      sunCol[1],
      sunCol[2],
      sunInt,
      flash > 0.15,
    );

    const hemiInt = Math.max(
      bloodMoon ? 0.48 : 0,
      (0.4 + 0.65 * day) * (1 - storm * 0.28) + nv * 0.35 + flash * 0.7,
    );
    this.hemiLight.intensity = hemiInt;
    const hc = this.hemiColBuf;
    if (nv > 0.25) {
      hc[0] = 0.65; hc[1] = 0.95; hc[2] = 0.82;
    } else {
      lerp3Into(hc, 0.32, 0.45, 0.68, 0.88, 0.93, 0.98, day);
    }
    this.hemiLight.color.setRGB(hc[0], hc[1], hc[2]);

    // Ánh sáng viền ngược nắng (Rim Light) nhẹ giúp tách khối 3D chủ thể & cây không cần GTAO
    this.rimLight.position.set(
      this.lightDirVec.x * 80,
      Math.abs(this.lightDirVec.y) * 40 + 25,
      this.lightDirVec.z * 80,
    );
    this.rimLight.intensity = (0.14 + 0.20 * day) * (1 - storm * 0.45);
    this.rimLight.color.setRGB(
      horizon[0] * 0.65 + sunCol[0] * 0.35,
      horizon[1] * 0.65 + sunCol[1] * 0.35,
      horizon[2] * 0.65 + sunCol[2] * 0.35,
    );

    const sunW = sunInt * 0.36;
    const hemiW = hemiInt * 0.58;
    this.impostorLightTint.setRGB(
      Math.min(1.5, sunCol[0] * sunW + hc[0] * hemiW),
      Math.min(1.5, sunCol[1] * sunW + hc[1] * hemiW),
      Math.min(1.5, sunCol[2] * sunW + hc[2] * hemiW),
    );

    this.nvLight.visible = nv > 0.02;
    if (this.nvLight.visible) {
      this.nvLight.position.set(focusPos.x, focusPos.y + 8.5, focusPos.z);
      this.nvLight.distance = nvRadius;
      this.nvLight.intensity = 65 * nv;
    }

    this.skyDome.position.set(focusPos.x, 0, focusPos.z);
    this.uSkyHorizon.value.setRGB(horizon[0], horizon[1], horizon[2]);
    this.uSkyZenith.value.setRGB(zenith[0], zenith[1], zenith[2]);

    this.sunOrb.visible = sunDirY > -20 && storm < 0.7;
    if (this.sunOrb.visible) {
      this.sunOrb.position.set(
        focusPos.x + sunDirX * 2.5,
        Math.max(12, sunDirY * 2.5),
        focusPos.z + 150,
      );
    }

    this.moonOrb.visible = -sunDirY > -18 && storm < 0.65;
    if (this.moonOrb.visible) {
      (this.moonOrb.material as THREE.MeshBasicMaterial).color.setHex(
        worldEventsMutable.bloodMoonActive ? 0xdc2626 : 0xf2faff,
      );
      this.moonOrb.position.set(
        focusPos.x - sunDirX * 2.5,
        Math.max(36, -sunDirY * 2.5),
        focusPos.z - 137.5,
      );
    }

    const starAlpha = Math.max(0, Math.min(0.85, night * 0.85 * (1 - storm * 0.9)));
    this.starField.visible = starAlpha > 0.05;
    if (this.starField.visible) {
      this.starField.position.set(focusPos.x, 0, focusPos.z);
      this.starMat.opacity = starAlpha;
    }
  }

  public dispose(): void {
    this.scene.remove(
      this.hemiLight,
      this.rimLight,
      this.rimLight.target,
      this.nvLight,
      this.skyDome,
      this.sunOrb,
      this.moonOrb,
      this.starField,
    );
    this.skyDome.geometry.dispose();
    this.skyMat.dispose();
    for (const child of this.sunOrb.children) {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
      }
    }
    this.moonOrb.geometry.dispose();
    (this.moonOrb.material as THREE.Material).dispose();
    this.starField.geometry.dispose();
    this.starMat.dispose();
  }
}