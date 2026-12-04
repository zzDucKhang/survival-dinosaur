import * as THREE from "three";
import { localEngineMutable } from "../../store/mutableCache";
import type { CombatEvent } from "../../types";
import { floatingOrigin } from "../floatingOrigin";

interface FxParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  life: number;
  maxLife: number;
  baseScale: number;
  color: THREE.Color;
}

interface FxRing {
  x: number;
  y: number;
  z: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
  color: THREE.Color;
}

const MAX_SPARKS = 64;
const MAX_RINGS = 16;

const COLOR_BLOOD = new THREE.Color(0xe01f24);
const COLOR_HEAL = new THREE.Color(0x3deb85);
const COLOR_ROAR = new THREE.Color(0xfac73d);
const COLOR_SPECIAL = new THREE.Color(0xfa612e);

export class CombatFxManager {
  private readonly scene: THREE.Scene;
  private readonly sparkGeom = new THREE.SphereGeometry(0.22, 8, 6);
  private readonly sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  private readonly ringGeom = new THREE.RingGeometry(0.78, 1.0, 28);
  private readonly ringMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  private readonly sparkInst: THREE.InstancedMesh;
  private readonly ringInst: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  private readonly particles: FxParticle[] = [];
  private readonly rings: FxRing[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    // Xoay sẵn vòng nằm trên mặt phẳng XZ để mỗi frame chỉ cần scale (s, 1, s)
    this.ringGeom.rotateX(-Math.PI / 2);

    this.sparkInst = new THREE.InstancedMesh(
      this.sparkGeom,
      this.sparkMat,
      MAX_SPARKS,
    );
    this.sparkInst.count = 0;
    this.sparkInst.visible = false;
    this.sparkInst.frustumCulled = false;
    this.sparkInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Cấp phát sẵn buffer instanceColor tránh biên dịch lại shader ở cú cắn đầu tiên
    this.sparkInst.setColorAt(0, COLOR_BLOOD);

    this.ringInst = new THREE.InstancedMesh(
      this.ringGeom,
      this.ringMat,
      MAX_RINGS,
    );
    this.ringInst.count = 0;
    this.ringInst.visible = false;
    this.ringInst.frustumCulled = false;
    this.ringInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.ringInst.setColorAt(0, COLOR_ROAR);

    this.scene.add(this.sparkInst, this.ringInst);
  }

  private spawnEvent(ev: CombatEvent): void {
    const ox = ev.x - floatingOrigin.originX;
    const oy = ev.y;
    const oz = ev.z - floatingOrigin.originZ;

    if (ev.attackType === "roar") {
      this.spawnRing(
        ox,
        Math.max(0.2, oy - 2.0),
        oz,
        1.8,
        18.0,
        0.75,
        COLOR_ROAR,
      );
      return;
    }

    if (ev.attackType === "heal") {
      for (let i = 0; i < 3; i++) {
        const ang = i * 2.1;
        this.spawnParticle(
          ox,
          oy,
          oz,
          Math.cos(ang) * 0.8,
          3.2 + i * 0.4,
          Math.sin(ang) * 0.8,
          -1.5,
          0.55,
          0.75,
          COLOR_HEAL,
        );
      }
      return;
    }

    const isSpecial =
      ev.attackType === "special" || ev.attackType === "bonebreak";
    const count = isSpecial ? 7 : 4;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + ev.x * 0.37;
      const spd = isSpecial ? 5.4 : 3.6;
      this.spawnParticle(
        ox,
        oy,
        oz,
        Math.cos(ang) * spd,
        3.6 + (i % 3) * 1.1,
        Math.sin(ang) * spd,
        14.0,
        0.45,
        isSpecial ? 1.1 : 0.85,
        COLOR_BLOOD,
      );
    }

    if (isSpecial) {
      this.spawnRing(
        ox,
        Math.max(0.2, oy - 2.4),
        oz,
        1.5,
        10.5,
        0.45,
        COLOR_SPECIAL,
      );
    }
  }

  public shiftOrigin(dx: number, dz: number): void {
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].x -= dx;
      this.particles[i].z -= dz;
    }
    for (let i = 0; i < this.rings.length; i++) {
      this.rings[i].x -= dx;
      this.rings[i].z -= dz;
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    gravity: number,
    life: number,
    baseScale: number,
    color: THREE.Color,
  ): void {
    if (this.particles.length >= MAX_SPARKS) return;
    this.particles.push({
      x,
      y,
      z,
      vx,
      vy,
      vz,
      gravity,
      life,
      maxLife: life,
      baseScale,
      color,
    });
  }

  private spawnRing(
    x: number,
    y: number,
    z: number,
    startScale: number,
    endScale: number,
    life: number,
    color: THREE.Color,
  ): void {
    if (this.rings.length >= MAX_RINGS) return;
    this.rings.push({
      x,
      y,
      z,
      life,
      maxLife: life,
      startScale,
      endScale,
      color,
    });
  }

  public update(dt: number): void {
    const queue = localEngineMutable.pendingVfxEvents;
    if (queue.length > 0) {
      for (let i = 0; i < queue.length; i++) {
        this.spawnEvent(queue[i]);
      }
      queue.length = 0;
    }

    const dummy = this.dummy;

    // 1. Cập nhật InstancedMesh hạt máu / hồi máu
    let sparkCount = 0;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }
    sparkCount = this.particles.length;
    if (sparkCount > 0) {
      for (let i = 0; i < sparkCount; i++) {
        const p = this.particles[i];
        const t = Math.max(0, Math.min(1, p.life / p.maxLife));
        const s = p.baseScale * (0.35 + 0.65 * t);
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        this.sparkInst.setMatrixAt(i, dummy.matrix);
        this.sparkInst.setColorAt(i, p.color);
      }
      this.sparkInst.count = sparkCount;
      this.sparkInst.visible = true;
      this.sparkInst.instanceMatrix.clearUpdateRanges();
      this.sparkInst.instanceMatrix.addUpdateRange(0, sparkCount * 16);
      this.sparkInst.instanceMatrix.needsUpdate = true;
      if (this.sparkInst.instanceColor) {
        this.sparkInst.instanceColor.needsUpdate = true;
      }
    } else if (this.sparkInst.visible) {
      this.sparkInst.count = 0;
      this.sparkInst.visible = false;
    }

    // 2. Cập nhật InstancedMesh vòng sóng gầm / chiêu đặc biệt
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
      }
    }
    const ringCount = this.rings.length;
    if (ringCount > 0) {
      for (let i = 0; i < ringCount; i++) {
        const r = this.rings[i];
        const progress = 1 - Math.max(0, Math.min(1, r.life / r.maxLife));
        const s = r.startScale + (r.endScale - r.startScale) * progress;
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(s, 1, s);
        dummy.updateMatrix();
        this.ringInst.setMatrixAt(i, dummy.matrix);
        this.ringInst.setColorAt(i, r.color);
      }
      this.ringInst.count = ringCount;
      this.ringInst.visible = true;
      this.ringInst.instanceMatrix.clearUpdateRanges();
      this.ringInst.instanceMatrix.addUpdateRange(0, ringCount * 16);
      this.ringInst.instanceMatrix.needsUpdate = true;
      if (this.ringInst.instanceColor) {
        this.ringInst.instanceColor.needsUpdate = true;
      }
    } else if (this.ringInst.visible) {
      this.ringInst.count = 0;
      this.ringInst.visible = false;
    }
  }

  public dispose(): void {
    this.scene.remove(this.sparkInst, this.ringInst);
    this.particles.length = 0;
    this.rings.length = 0;
    this.sparkGeom.dispose();
    this.sparkMat.dispose();
    this.ringGeom.dispose();
    this.ringMat.dispose();
  }
}