import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";
import { floatingOrigin } from "../floatingOrigin";
import {
  createTslWaterMaterial,
  createWaterDiscGeometry,
  type WaterMaterialBundle,
} from "./waterMaterial";

export class WaterSystem {
  private readonly group = new THREE.Group();
  private readonly bundle: WaterMaterialBundle;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly lakes: Array<{ mesh: THREE.Mesh; x: number; z: number }> = [];

  constructor(scene: THREE.Scene) {
    this.bundle = createTslWaterMaterial();
    if (!WORLD_CONFIG.infiniteWorld) {
      const w = WORLD_CONFIG;
      const specs = [
        { x: w.oasisX, z: w.oasisZ, r: w.oasisRadius + 6.2 },
        { x: w.highlandLakeX, z: w.highlandLakeZ, r: w.highlandLakeRadius + 7.2 },
      ];

      for (const sp of specs) {
        const geom = createWaterDiscGeometry(sp.r, 40, 8);
        this.geometries.push(geom);

        const mesh = new THREE.Mesh(geom, this.bundle.material);
        mesh.position.set(
          sp.x - floatingOrigin.originX,
          w.waterLevel,
          sp.z - floatingOrigin.originZ,
        );
        mesh.matrixAutoUpdate = false;
        mesh.updateMatrix();
        mesh.renderOrder = 2;
        this.group.add(mesh);
        this.lakes.push({ mesh, x: sp.x, z: sp.z });
      }
    }

    scene.add(this.group);
  }

  public updateOriginOffset(): void {
    const y = WORLD_CONFIG.waterLevel;
    for (const lake of this.lakes) {
      lake.mesh.position.set(
        lake.x - floatingOrigin.originX,
        y,
        lake.z - floatingOrigin.originZ,
      );
      lake.mesh.updateMatrix();
    }
  }

  public update(
    elapsed: number,
    day: number,
    storm: number,
    nvStrength: number,
    skyColor: THREE.Color,
    sunColor: THREE.Color,
    sunDir: THREE.Vector3,
  ): void {
    const b = this.bundle;
    b.uTime.value = elapsed;
    b.uStorm.value = storm;
    b.uDayFactor.value = day;
    b.uSkyColor.value.copy(skyColor);
    b.uSunColor.value.copy(sunColor);
    b.uSunDir.value.copy(sunDir);

    const stormDim = 1 - storm * 0.42;
    let dR = 0.015 + (0.03 * stormDim - 0.015) * day;
    let dG = 0.06 + (0.26 * stormDim - 0.06) * day;
    let dB = 0.13 + (0.4 * stormDim - 0.13) * day;

    let sR = 0.03 + (0.08 * stormDim - 0.03) * day;
    let sG = 0.12 + (0.5 * stormDim - 0.12) * day;
    let sB = 0.2 + (0.6 * stormDim - 0.2) * day;

    if (nvStrength > 0.01) {
      const nv = nvStrength * 0.55;
      dR = dR * (1 - nv) + 0.04 * nv;
      dG = dG * (1 - nv) + 0.34 * nv;
      dB = dB * (1 - nv) + 0.24 * nv;
      sR = sR * (1 - nv) + 0.1 * nv;
      sG = sG * (1 - nv) + 0.58 * nv;
      sB = sB * (1 - nv) + 0.42 * nv;
    }

    b.uDeepColor.value.setRGB(dR, dG, dB);
    b.uShallowColor.value.setRGB(sR, sG, sB);
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.group);
    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;
    this.bundle.material.dispose();
  }
}