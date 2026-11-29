import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import envManifest from "../../../shared/env_manifest.json";
import { getDinoSpec } from "../config/species";
import { WORLD_CONFIG } from "../config/world";
import type { GraphicsQuality, WeatherType } from "../types";
import type { IWorldMathEngine } from "./wasmBridge";

interface PropLayerBinding {
  layerId: number;
  meshes: THREE.InstancedMesh[];
}

interface LayerAssetConfig {
  layerId: number;
  url: string;
  alphaMask: boolean;
  alphaCutoff: number;
  roughnessFloor: number;
  castShadow: boolean;
  receiveShadow: boolean;
}

const QUALITY_PARAMS: Record<
  GraphicsQuality,
  { density: number; treeDist: number; detailDist: number }
> = {
  low: { density: 0.55, treeDist: 145, detailDist: 55 },
  medium: { density: 0.85, treeDist: 195, detailDist: 82 },
  high: { density: 1.2, treeDist: 260, detailDist: 115 },
};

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

export class WorldScene {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly loader: GLTFLoader;

  // Ánh sáng & Khí quyển
  private readonly fog: THREE.Fog;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly nvLight: THREE.PointLight;
  private readonly skyDome: THREE.Mesh;
  private readonly skyVertexHeights: Float32Array;
  private readonly sunOrb: THREE.Group;
  private readonly moonOrb: THREE.Mesh;
  private readonly starField: THREE.Points;
  private readonly starMat: THREE.PointsMaterial;

  // Mặt nước
  private readonly waterMeshes: Array<{
    mesh: THREE.Mesh;
    foam: THREE.Mesh;
    baseY: number;
    phase: number;
  }> = [];
  private readonly waterMat: THREE.MeshStandardMaterial;
  private readonly foamMat: THREE.MeshBasicMaterial;

  // 6 lớp InstancedMesh (Đá & Cây cối)
  private readonly propBindings: PropLayerBinding[] = [];
  private lastCullX = 99999;
  private lastCullZ = 99999;
  private lastCullQuality: GraphicsQuality | null = null;
  private cullTimer = 0;
  private skyTimer = 0;

  // Trạng thái thời tiết mượt
  private fogBlend = 0;
  private stormBlend = 0;
  private lightningFlash = 0;
  private nextLightningSec = 8;
  public effectiveFogEnd = 420;
  public dayFactor = 1;
  public nightFactor = 0;

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    loader: GLTFLoader,
  ) {
    this.scene = scene;
    this.math = math;
    this.loader = loader;

    // 1. Sương mù & màu nền bầu trời
    this.fog = new THREE.Fog(0x739cb3, 115, 420);
    scene.fog = this.fog;
    scene.background = new THREE.Color(0x739cb3);

    // 2. Đèn Mặt trời / Mặt trăng (bóng 1024px gọn nhẹ bám quanh người chơi)
    this.sunLight = new THREE.DirectionalLight(0xfff0db, 2.4);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 220;
    const d = 58;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0008;
    scene.add(this.sunLight);
    scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight(0xdceeff, 0x3b4d38, 0.85);
    scene.add(this.hemiLight);

    // Đèn Night Vision [N]
    this.nvLight = new THREE.PointLight(0xa6f5d1, 0, 55, 1.4);
    this.nvLight.visible = false;
    scene.add(this.nvLight);

    // 3. Vòm bầu trời gradient + Mặt trời + Mặt trăng + Sao đêm
    const { mesh: skyDome, heights } = this.createSkyDome();
    this.skyDome = skyDome;
    this.skyVertexHeights = heights;
    scene.add(this.skyDome);

    this.sunOrb = new THREE.Group();
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(15, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff5d1, fog: false }),
    );
    const sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(27, 16, 12),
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
      new THREE.SphereGeometry(14, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xf2faff, fog: false }),
    );
    this.moonOrb.visible = false;
    scene.add(this.moonOrb);

    const { points: starField, mat: starMat } = this.createStarfield();
    this.starField = starField;
    this.starMat = starMat;
    scene.add(this.starField);

    // 4. Địa hình 900×900m lấy thẳng buffer đỉnh từ Rust WASM
    this.buildTerrain();

    // 5. Hai hồ nước Oasis & Highland Lake
    this.waterMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0.05, 0.42, 0.56),
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    });
    this.foamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.84, 0.96, 1.0),
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.buildWaterBodies();

    // 6. Tải bất đồng bộ 6 file .glb môi trường và dựng InstancedMesh
    void this.loadInstancedProps();
  }

  private buildTerrain(): void {
    this.math.build_terrain();
    const positions = this.math.take_terrain_positions();
    const normals = this.math.take_terrain_normals();
    const uvs = this.math.take_terrain_uvs();
    const colors = this.math.take_terrain_colors();
    const indices = this.math.take_terrain_indices();

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geom.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geom.setIndex(new THREE.BufferAttribute(indices, 1));
    geom.computeBoundingSphere();

    const texLoader = new THREE.TextureLoader();
    const groundTex = texLoader.load(`/${envManifest.groundDiffuse}`);
    groundTex.wrapS = THREE.RepeatWrapping;
    groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.repeat.set(88, 88);
    groundTex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: groundTex,
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.02,
    });

    const terrainMesh = new THREE.Mesh(geom, mat);
    terrainMesh.receiveShadow = true;
    terrainMesh.castShadow = false;
    terrainMesh.frustumCulled = false;
    this.scene.add(terrainMesh);
  }

  private buildWaterBodies(): void {
    const w = WORLD_CONFIG;
    const specs = [
      { x: w.oasisX, z: w.oasisZ, r: w.oasisRadius + 5.5, phase: 0 },
      {
        x: w.highlandLakeX,
        z: w.highlandLakeZ,
        r: w.highlandLakeRadius + 6.5,
        phase: 1.7,
      },
    ];

    for (const sp of specs) {
      const water = new THREE.Mesh(
        new THREE.CircleGeometry(sp.r, 48),
        this.waterMat,
      );
      water.rotation.x = -Math.PI / 2;
      water.position.set(sp.x, w.waterLevel, sp.z);
      water.receiveShadow = true;
      this.scene.add(water);

      const foam = new THREE.Mesh(
        new THREE.RingGeometry(Math.max(1, sp.r - 1.5), sp.r + 0.45, 48),
        this.foamMat,
      );
      foam.rotation.x = -Math.PI / 2;
      foam.position.set(sp.x, w.waterLevel + 0.03, sp.z);
      this.scene.add(foam);

      this.waterMeshes.push({
        mesh: water,
        foam,
        baseY: w.waterLevel,
        phase: sp.phase,
      });
    }
  }

  private createSkyDome(): { mesh: THREE.Mesh; heights: Float32Array } {
    const geom = new THREE.SphereGeometry(440, 20, 12);
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const count = pos.count;
    const colors = new Float32Array(count * 3);
    const heights = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const y = pos.getY(i);
      heights[i] = Math.pow(Math.max(0, Math.min(1, y / 380)), 0.65);
      colors[i * 3] = 0.45;
      colors[i * 3 + 1] = 0.61;
      colors[i * 3 + 2] = 0.7;
    }
    geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.renderOrder = -10;
    return { mesh, heights };
  }

  private createStarfield(): {
    points: THREE.Points;
    mat: THREE.PointsMaterial;
  } {
    const count = 96;
    const positions = new Float32Array(count * 3);
    const radius = 415;
    for (let i = 0; i < count; i++) {
      const h1 = Math.abs(Math.sin(i * 12.9898 + 1.7) * 43758.545) % 1;
      const h2 = Math.abs(Math.sin(i * 78.233 + 3.1) * 29731.123) % 1;
      const theta = h1 * Math.PI * 2;
      const phi = 0.16 + h2 * 1.25;
      positions[i * 3] = Math.cos(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.sin(phi) * radius;
      positions[i * 3 + 2] = Math.cos(phi) * Math.sin(theta) * radius;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xeef6ff,
      size: 2.6,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
    });
    const points = new THREE.Points(geom, mat);
    points.visible = false;
    return { points, mat };
  }

  private async loadInstancedProps(): Promise<void> {
    const configs: LayerAssetConfig[] = [
      {
        layerId: 0,
        url: `/${envManifest.rockMossSet}`,
        alphaMask: false,
        alphaCutoff: 0,
        roughnessFloor: 0.88,
        castShadow: true,
        receiveShadow: true,
      },
      {
        layerId: 1,
        url: `/${envManifest.rockPittedMossy}`,
        alphaMask: false,
        alphaCutoff: 0,
        roughnessFloor: 0.88,
        castShadow: true,
        receiveShadow: true,
      },
      {
        layerId: 2,
        url: `/${envManifest.spruceTree}`,
        alphaMask: true,
        alphaCutoff: 0.42,
        roughnessFloor: 0.85,
        castShadow: true,
        receiveShadow: false,
      },
      {
        layerId: 3,
        url: `/${envManifest.pineSapling}`,
        alphaMask: true,
        alphaCutoff: 0.42,
        roughnessFloor: 0.85,
        castShadow: false,
        receiveShadow: false,
      },
      {
        layerId: 4,
        url: `/${envManifest.fern}`,
        alphaMask: true,
        alphaCutoff: 0.44,
        roughnessFloor: 0.9,
        castShadow: false,
        receiveShadow: false,
      },
      {
        layerId: 5,
        url: `/${envManifest.weed}`,
        alphaMask: true,
        alphaCutoff: 0.44,
        roughnessFloor: 0.9,
        castShadow: false,
        receiveShadow: false,
      },
    ];

    await Promise.all(
      configs.map(async (cfg) => {
        const cap = this.math.layer_capacity(cfg.layerId);
        if (cap <= 0) return;
        try {
          const gltf = await this.loader.loadAsync(cfg.url);
          gltf.scene.updateMatrixWorld(true);

          const meshes: THREE.InstancedMesh[] = [];
          gltf.scene.traverse((obj) => {
            if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
            const geom = obj.geometry.clone();
            geom.applyMatrix4(obj.matrixWorld);

            const mat = this.normalizeEnvMaterial(obj.material, cfg);
            const inst = new THREE.InstancedMesh(geom, mat, cap);
            inst.count = 0;
            inst.castShadow = cfg.castShadow;
            inst.receiveShadow = cfg.receiveShadow;
            inst.frustumCulled = false;
            inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            this.scene.add(inst);
            meshes.push(inst);
          });

          if (meshes.length > 0) {
            this.propBindings.push({ layerId: cfg.layerId, meshes });
            // Ép chạy lại culling ngay khi lớp asset này tải xong
            this.lastCullX = 99999;
          }
        } catch (err) {
          console.warn(`[WorldScene] Không tải được model ${cfg.url}:`, err);
        }
      }),
    );
  }

  private normalizeEnvMaterial(
    raw: THREE.Material | THREE.Material[],
    cfg: LayerAssetConfig,
  ): THREE.Material {
    const src = Array.isArray(raw) ? raw[0] : raw;
    const mat = src.clone();
    if (mat instanceof THREE.MeshStandardMaterial) {
      if (cfg.alphaMask && mat.map) {
        mat.alphaTest = cfg.alphaCutoff;
        mat.transparent = false;
        mat.side = THREE.DoubleSide;
      }
      mat.roughness = Math.max(mat.roughness, cfg.roughnessFloor);
      mat.metalness = Math.min(mat.metalness, 0.05);
    }
    return mat;
  }

  public update(
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    worldTime: number,
    weather: WeatherType,
    quality: GraphicsQuality,
    brightness: number,
    nightVision: boolean,
    myModel: string,
    renderer: THREE.WebGLRenderer,
  ): void {
    // 1. Chuyển đổi thời tiết mượt
    const targetFog =
      weather === "fog"
        ? 1
        : weather === "storm"
          ? 0.85
          : weather === "rain"
            ? 0.55
            : 0;
    const targetStorm =
      weather === "storm"
        ? 1
        : weather === "rain"
          ? 0.55
          : weather === "fog"
            ? 0.15
            : 0;
    const blendSpd = Math.min(1, dt * 0.7);
    this.fogBlend += (targetFog - this.fogBlend) * blendSpd;
    this.stormBlend += (targetStorm - this.stormBlend) * blendSpd;

    if (weather === "storm") {
      this.nextLightningSec -= dt;
      if (this.nextLightningSec <= 0) {
        this.lightningFlash = 1.0;
        this.nextLightningSec =
          8 + Math.abs(Math.sin(elapsed * 17.31)) * 11;
      }
    }
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.8);
    }

    // 2. Tính góc Mặt trời / Mặt trăng & Night Vision
    const sunAngle = (worldTime - 0.25) * Math.PI * 2;
    const sunHeight = Math.sin(sunAngle);
    const sunDirX = Math.cos(sunAngle) * 140;
    const sunDirY = sunHeight * 140;
    const sunDirZ = 60;

    const day = Math.max(0, Math.min(1, (sunHeight + 0.1) / 0.48));
    const night = 1 - day;
    const twilight = 1 - Math.min(1, Math.abs(sunHeight) / 0.28);
    const nvStrength = nightVision
      ? Math.max(0, Math.min(1, (night - 0.12) / 0.45))
      : 0;

    this.dayFactor = day;
    this.nightFactor = night;

    const spec = getDinoSpec(myModel);
    const nvRadius = spec.diet === "carnivore" ? 55 : 42;
    const flash = this.lightningFlash;
    const storm = this.stormBlend;
    const fogW = this.fogBlend;

    // 3. Màu đường chân trời & thiên đỉnh
    let horizon = lerp3([0.045, 0.09, 0.18], [0.56, 0.72, 0.8], day);
    let zenith = lerp3([0.015, 0.035, 0.09], [0.18, 0.42, 0.72], day);
    if (twilight > 0.08) {
      horizon = lerp3(horizon, [0.85, 0.46, 0.29], twilight * 0.56);
      zenith = lerp3(zenith, [0.24, 0.22, 0.44], twilight * 0.4);
    }
    if (storm > 0.01) {
      horizon = lerp3(horizon, [0.14, 0.18, 0.24], storm * (0.45 + day * 0.45));
      zenith = lerp3(zenith, [0.06, 0.09, 0.13], storm * (0.5 + day * 0.4));
    }
    if (nvStrength > 0.01) {
      horizon = lerp3(horizon, [0.02, 0.08, 0.05], nvStrength * 0.85);
      zenith = lerp3(zenith, [0.01, 0.04, 0.03], nvStrength * 0.85);
    }
    if (flash > 0.01) {
      horizon = lerp3(horizon, [0.88, 0.94, 1.0], flash * 0.55);
      zenith = lerp3(zenith, [0.75, 0.86, 1.0], flash * 0.45);
    }

    this.fog.color.setRGB(horizon[0], horizon[1], horizon[2]);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.setRGB(horizon[0], horizon[1], horizon[2]);
    }

    const normalStart = (45 + (125 - 45) * day) * (1 - fogW * 0.7);
    const normalEnd = (190 + (420 - 190) * day) * (1 - fogW * 0.66);
    this.fog.near = Math.max(
      8,
      normalStart + (nvRadius * 0.45 - normalStart) * nvStrength,
    );
    this.fog.far = Math.max(
      38,
      normalEnd + (nvRadius * 1.15 - normalEnd) * nvStrength,
    );
    this.effectiveFogEnd = this.fog.far;

    renderer.toneMappingExposure = Math.max(
      0.65,
      Math.min(2.4, brightness * (1 + nvStrength * 0.25 + flash * 0.55)),
    );

    // 4. Đèn định hướng & Hemisphere Light
    this.sunLight.castShadow = quality !== "low";
    if (day >= 0.22) {
      this.sunLight.position.set(
        playerPos.x + sunDirX * 0.5,
        playerPos.y + Math.max(36, sunDirY),
        playerPos.z + sunDirZ * 0.5,
      );
      this.sunLight.intensity =
        (1.0 + day * 1.8) * (1 - storm * 0.55) + flash * 2.5;
      if (flash > 0.2) {
        this.sunLight.color.setRGB(0.88, 0.95, 1.0);
      } else if (twilight > 0.18) {
        const c = lerp3([1.0, 0.94, 0.85], [1.0, 0.72, 0.48], twilight * 0.7);
        this.sunLight.color.setRGB(c[0], c[1], c[2]);
      } else {
        this.sunLight.color.setRGB(1.0, 0.94, 0.85);
      }
    } else {
      this.sunLight.position.set(
        playerPos.x - sunDirX * 0.5,
        playerPos.y + Math.max(42, Math.abs(sunDirY)),
        playerPos.z - 55 * 0.5,
      );
      this.sunLight.intensity =
        0.48 * (0.75 + night * 0.25) * (1 - nvStrength * 0.35) * (1 - storm * 0.4) +
        flash * 2.6;
      this.sunLight.color.setRGB(0.72, 0.83, 1.0);
    }
    this.sunLight.target.position.copy(playerPos);
    this.sunLight.target.updateMatrixWorld();

    this.hemiLight.intensity =
      (0.32 + 0.65 * day) * (1 - storm * 0.28) + nvStrength * 0.35 + flash * 0.7;
    if (nvStrength > 0.25) {
      this.hemiLight.color.setRGB(0.65, 0.95, 0.82);
    } else {
      const c = lerp3([0.32, 0.45, 0.68], [0.88, 0.93, 0.98], day);
      this.hemiLight.color.setRGB(c[0], c[1], c[2]);
    }

    // Đèn Night Vision
    const nvActive = nvStrength > 0.02;
    this.nvLight.visible = nvActive;
    if (nvActive) {
      this.nvLight.position.set(playerPos.x, playerPos.y + 8.5, playerPos.z);
      this.nvLight.distance = nvRadius;
      this.nvLight.intensity = 65 * nvStrength;
    }

    // 5. SkyDome, Mặt trời, Mặt trăng, Sao đêm (~12Hz cho màu SkyDome)
    this.skyDome.position.set(playerPos.x, 0, playerPos.z);
    this.skyTimer -= dt;
    if (this.skyTimer <= 0) {
      this.skyTimer = 0.08;
      const colAttr = this.skyDome.geometry.attributes
        .color as THREE.BufferAttribute;
      const arr = colAttr.array as Float32Array;
      for (let i = 0; i < this.skyVertexHeights.length; i++) {
        const g = this.skyVertexHeights[i];
        arr[i * 3] = horizon[0] + (zenith[0] - horizon[0]) * g;
        arr[i * 3 + 1] = horizon[1] + (zenith[1] - horizon[1]) * g;
        arr[i * 3 + 2] = horizon[2] + (zenith[2] - horizon[2]) * g;
      }
      colAttr.needsUpdate = true;
    }

    const showSun = sunDirY > -20 && storm < 0.7;
    this.sunOrb.visible = showSun;
    if (showSun) {
      this.sunOrb.position.set(
        playerPos.x + sunDirX * 2.5,
        Math.max(12, sunDirY * 2.5),
        playerPos.z + sunDirZ * 2.5,
      );
    }

    const showMoon = -sunDirY > -18 && storm < 0.65;
    this.moonOrb.visible = showMoon;
    if (showMoon) {
      this.moonOrb.position.set(
        playerPos.x - sunDirX * 2.5,
        Math.max(36, -sunDirY * 2.5),
        playerPos.z - 55 * 2.5,
      );
    }

    const starAlpha = Math.max(0, Math.min(0.85, night * 0.85 * (1 - storm * 0.9)));
    this.starField.visible = starAlpha > 0.05;
    if (this.starField.visible) {
      this.starField.position.set(playerPos.x, 0, playerPos.z);
      this.starMat.opacity = starAlpha;
    }

    // 6. Sóng mặt nước & màu nước theo giờ trong ngày
    const waveAmp = 0.035 + storm * 0.055;
    for (const w of this.waterMeshes) {
      const wave = Math.sin(elapsed * 1.5 + w.phase);
      w.mesh.position.y = w.baseY + wave * waveAmp;
      w.foam.position.y = w.baseY + 0.03 + wave * waveAmp;
      const fs = 1 + wave * 0.008;
      w.foam.scale.set(fs, fs, 1);
    }
    const dayCol = [
      0.05 * (1 - storm * 0.45),
      0.42 * (1 - storm * 0.42),
      0.56 * (1 - storm * 0.38),
    ];
    let wr = 0.02 + (dayCol[0] - 0.02) * day;
    let wg = 0.08 + (dayCol[1] - 0.08) * day;
    let wb = 0.17 + (dayCol[2] - 0.17) * day;
    if (nvStrength > 0.01) {
      const nv = nvStrength * 0.5;
      wr = wr * (1 - nv) + 0.08 * nv;
      wg = wg * (1 - nv) + 0.42 * nv;
      wb = wb * (1 - nv) + 0.3 * nv;
    }
    this.waterMat.color.setRGB(wr, wg, wb);
    this.waterMat.roughness = 0.08 + storm * 0.24;
    this.foamMat.opacity = Math.max(
      0.08,
      Math.min(0.4, 0.12 + 0.2 * day + 0.1 * storm),
    );

    // 7. Rust WASM Distance + Density Culling (~8Hz hoặc khi di chuyển > 3.5m / đổi Quality)
    this.cullTimer += dt;
    const dx = playerPos.x - this.lastCullX;
    const dz = playerPos.z - this.lastCullZ;
    const qualityChanged = quality !== this.lastCullQuality;
    if (
      this.propBindings.length > 0 &&
      (this.cullTimer >= 0.12 || dx * dx + dz * dz >= 12.25 || qualityChanged)
    ) {
      this.cullTimer = 0;
      this.lastCullX = playerPos.x;
      this.lastCullZ = playerPos.z;
      this.lastCullQuality = quality;

      const qp = QUALITY_PARAMS[quality];
      const fogCap = Math.max(58, this.effectiveFogEnd + 18);
      const treeMax = Math.min(qp.treeDist, fogCap);
      const rockMax = Math.min(treeMax * 0.85, fogCap);
      const detailMax = Math.min(qp.detailDist, fogCap * 0.85);

      this.math.cull_props(
        playerPos.x,
        playerPos.z,
        treeMax,
        rockMax,
        detailMax,
        qp.density,
      );

      for (const binding of this.propBindings) {
        for (const inst of binding.meshes) {
          const count = this.math.write_layer_matrices(
            binding.layerId,
            inst.instanceMatrix.array as Float32Array,
          );
          inst.count = count;
          inst.instanceMatrix.needsUpdate = true;
        }
      }
    }
  }
}