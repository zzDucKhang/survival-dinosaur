import * as THREE from "three";
import { getDinoSpec } from "../../config/species";
import type { GraphicsQuality, WeatherType } from "../../types";

function lerp3(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

export class AtmosphereSystem {
  private readonly scene: THREE.Scene;
  private readonly fog: THREE.Fog;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly nvLight: THREE.PointLight;

  private readonly skyDome: THREE.Mesh;
  private readonly skyMat: THREE.ShaderMaterial;
  private readonly sunOrb: THREE.Group;
  private readonly moonOrb: THREE.Mesh;
  private readonly starField: THREE.Points;
  private readonly starMat: THREE.PointsMaterial;

  private fogBlend = 0;
  private lightningFlash = 0;
  private nextLightningSec = 8;
  private appliedShadowQuality: GraphicsQuality | null = null;

  public effectiveFogEnd = 340;
  public dayFactor = 1;
  public stormBlend = 0;
  public nvStrength = 0;

  constructor(scene: THREE.Scene, initialQuality: GraphicsQuality) {
    this.scene = scene;
    this.fog = new THREE.Fog(0x739cb3, 75, 220);
    scene.fog = this.fog;
    scene.background = new THREE.Color(0x739cb3);

    this.sunLight = new THREE.DirectionalLight(0xfff0db, 2.2);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 220;
    this.sunLight.shadow.bias = -0.0008;
    this.applyShadowQuality(initialQuality);
    scene.add(this.sunLight, this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight(0xdceeff, 0x3b4d38, 0.95);
    scene.add(this.hemiLight);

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

  private applyShadowQuality(quality: GraphicsQuality): boolean {
    if (this.appliedShadowQuality === quality) return false;
    this.appliedShadowQuality = quality;
    const size = quality === "high" ? 2048 : quality === "medium" ? 1024 : 512;
    const d = quality === "high" ? 74 : quality === "medium" ? 52 : 34;
    this.sunLight.shadow.mapSize.set(size, size);
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.camera.updateProjectionMatrix();
    if (this.sunLight.shadow.map) {
      this.sunLight.shadow.map.dispose();
      this.sunLight.shadow.map = null;
    }
    return true;
  }

  private createSkyDome(): { mesh: THREE.Mesh; mat: THREE.ShaderMaterial } {
    const geom = new THREE.SphereGeometry(580, 20, 12);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uHorizon: { value: new THREE.Color(0.45, 0.61, 0.7) },
        uZenith: { value: new THREE.Color(0.18, 0.42, 0.72) },
      },
      vertexShader: /* glsl */ `
        varying float vHeight;
        void main() {
          vHeight = clamp(position.y / 490.0, 0.0, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uHorizon;
        uniform vec3 uZenith;
        varying float vHeight;
        void main() {
          float g = vHeight > 0.0 ? pow(vHeight, 0.65) : 0.0;
          gl_FragColor = vec4(mix(uHorizon, uZenith, g), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      toneMapped: true,
    });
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
    worldTime: number,
    weather: WeatherType,
    quality: GraphicsQuality,
    brightness: number,
    nightVision: boolean,
    myModel: string,
    renderer: THREE.WebGLRenderer,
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

    const nvRadius = getDinoSpec(myModel).diet === "carnivore" ? 55 : 42;
    const flash = this.lightningFlash;
    const storm = this.stormBlend;

    let horizon = lerp3([0.045, 0.09, 0.18], [0.56, 0.72, 0.8], day);
    let zenith = lerp3([0.015, 0.035, 0.09], [0.18, 0.42, 0.72], day);
    if (twilight > 0.08) {
      horizon = lerp3(horizon, [0.85, 0.46, 0.29], twilight * 0.56);
      zenith = lerp3(zenith, [0.24, 0.22, 0.44], twilight * 0.4);
    }
    if (storm > 0.01) {
      horizon = lerp3(horizon, [0.34, 0.40, 0.47], storm * (0.45 + day * 0.35));
      zenith = lerp3(zenith, [0.20, 0.26, 0.34], storm * (0.45 + day * 0.35));
    }
    if (nv > 0.01) {
      horizon = lerp3(horizon, [0.02, 0.08, 0.05], nv * 0.85);
      zenith = lerp3(zenith, [0.01, 0.04, 0.03], nv * 0.85);
    }
    if (flash > 0.01) {
      horizon = lerp3(horizon, [0.88, 0.94, 1.0], flash * 0.55);
      zenith = lerp3(zenith, [0.75, 0.86, 1.0], flash * 0.45);
    }

    this.fog.color.setRGB(horizon[0], horizon[1], horizon[2]);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.setRGB(horizon[0], horizon[1], horizon[2]);
    }

    const fogCap = quality === "low" ? 340 : quality === "medium" ? 410 : 490;
    const normalStart = (45 + 65 * day) * (1 - this.fogBlend * 0.55);
    const normalEnd = Math.min(fogCap, (195 + 225 * day) * (1 - this.fogBlend * 0.5));
    this.fog.near = Math.max(12, normalStart + (nvRadius * 0.45 - normalStart) * nv);
    this.fog.far = Math.max(55, normalEnd + (nvRadius * 1.15 - normalEnd) * nv);
    this.effectiveFogEnd = this.fog.far;

    renderer.toneMappingExposure = Math.max(
      0.65,
      Math.min(2.4, brightness * (1 + nv * 0.25 + flash * 0.55)),
    );

    renderer.shadowMap.enabled = true;
    this.sunLight.castShadow = true;
    if (this.applyShadowQuality(quality)) {
      renderer.shadowMap.needsUpdate = true;
    }

    const shadowTexel =
      quality === "high"
        ? (2 * 74) / 2048
        : quality === "medium"
          ? (2 * 52) / 1024
          : (2 * 34) / 512;
    const snapX = Math.round(focusPos.x / shadowTexel) * shadowTexel;
    const snapY = Math.round(focusPos.y / shadowTexel) * shadowTexel;
    const snapZ = Math.round(focusPos.z / shadowTexel) * shadowTexel;

    if (day >= 0.22) {
      this.sunLight.position.set(
        snapX + sunDirX * 0.5,
        snapY + Math.max(36, sunDirY),
        snapZ + 30,
      );
      this.sunLight.intensity = (1.0 + day * 1.6) * (1 - storm * 0.55) + flash * 2.4;
      const c =
        flash > 0.2
          ? ([0.88, 0.95, 1.0] as [number, number, number])
          : twilight > 0.18
            ? lerp3([1.0, 0.94, 0.85], [1.0, 0.72, 0.48], twilight * 0.7)
            : ([1.0, 0.94, 0.85] as [number, number, number]);
      this.sunLight.color.setRGB(c[0], c[1], c[2]);
    } else {
      this.sunLight.position.set(
        snapX - sunDirX * 0.5,
        snapY + Math.max(42, Math.abs(sunDirY)),
        snapZ - 27.5,
      );
      this.sunLight.intensity =
        0.5 * (0.75 + night * 0.25) * (1 - nv * 0.35) * (1 - storm * 0.4) + flash * 2.5;
      this.sunLight.color.setRGB(0.72, 0.83, 1.0);
    }
    this.sunLight.target.position.set(snapX, snapY, snapZ);
    this.sunLight.target.updateMatrixWorld();

    this.hemiLight.intensity = (0.4 + 0.65 * day) * (1 - storm * 0.28) + nv * 0.35 + flash * 0.7;
    const hc =
      nv > 0.25
        ? ([0.65, 0.95, 0.82] as [number, number, number])
        : lerp3([0.32, 0.45, 0.68], [0.88, 0.93, 0.98], day);
    this.hemiLight.color.setRGB(hc[0], hc[1], hc[2]);

    this.nvLight.visible = nv > 0.02;
    if (this.nvLight.visible) {
      this.nvLight.position.set(focusPos.x, focusPos.y + 8.5, focusPos.z);
      this.nvLight.distance = nvRadius;
      this.nvLight.intensity = 65 * nv;
    }

    this.skyDome.position.set(focusPos.x, 0, focusPos.z);
    (this.skyMat.uniforms.uHorizon.value as THREE.Color).setRGB(
      horizon[0],
      horizon[1],
      horizon[2],
    );
    (this.skyMat.uniforms.uZenith.value as THREE.Color).setRGB(
      zenith[0],
      zenith[1],
      zenith[2],
    );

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
      this.sunLight,
      this.sunLight.target,
      this.hemiLight,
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