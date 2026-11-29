import * as THREE from "three";
import { WORLD_CONFIG } from "../../config/world";

interface WaterEntry {
  mesh: THREE.Mesh;
  foam: THREE.Mesh;
  baseY: number;
  phase: number;
}

export class WaterSystem {
  private readonly group = new THREE.Group();
  private readonly entries: WaterEntry[] = [];
  private readonly waterMat: THREE.MeshLambertMaterial;
  private readonly foamMat: THREE.MeshBasicMaterial;
  private readonly geometries: THREE.BufferGeometry[] = [];

  constructor(scene: THREE.Scene) {
    this.waterMat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(0.05, 0.42, 0.56),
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
      const waterGeom = new THREE.CircleGeometry(sp.r, 36);
      const foamGeom = new THREE.RingGeometry(
        Math.max(1, sp.r - 1.5),
        sp.r + 0.45,
        36,
      );
      this.geometries.push(waterGeom, foamGeom);

      const mesh = new THREE.Mesh(waterGeom, this.waterMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(sp.x, w.waterLevel, sp.z);

      const foam = new THREE.Mesh(foamGeom, this.foamMat);
      foam.rotation.x = -Math.PI / 2;
      foam.position.set(sp.x, w.waterLevel + 0.03, sp.z);

      this.group.add(mesh, foam);
      this.entries.push({ mesh, foam, baseY: w.waterLevel, phase: sp.phase });
    }

    scene.add(this.group);
  }

  public update(
    elapsed: number,
    day: number,
    storm: number,
    nvStrength: number,
  ): void {
    const waveAmp = 0.035 + storm * 0.055;
    for (const w of this.entries) {
      const wave = Math.sin(elapsed * 1.5 + w.phase);
      w.mesh.position.y = w.baseY + wave * waveAmp;
      w.foam.position.y = w.baseY + 0.03 + wave * waveAmp;
      const fs = 1 + wave * 0.008;
      w.foam.scale.set(fs, fs, 1);
    }

    const dayR = 0.05 * (1 - storm * 0.45);
    const dayG = 0.42 * (1 - storm * 0.42);
    const dayB = 0.56 * (1 - storm * 0.38);
    let r = 0.02 + (dayR - 0.02) * day;
    let g = 0.08 + (dayG - 0.08) * day;
    let b = 0.17 + (dayB - 0.17) * day;

    if (nvStrength > 0.01) {
      const nv = nvStrength * 0.5;
      r = r * (1 - nv) + 0.08 * nv;
      g = g * (1 - nv) + 0.42 * nv;
      b = b * (1 - nv) + 0.3 * nv;
    }

    this.waterMat.color.setRGB(r, g, b);
    this.foamMat.opacity = Math.max(
      0.08,
      Math.min(0.4, 0.12 + 0.2 * day + 0.1 * storm),
    );
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.group);
    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;
    this.waterMat.dispose();
    this.foamMat.dispose();
  }
}