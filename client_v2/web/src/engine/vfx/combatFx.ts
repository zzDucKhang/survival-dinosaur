import * as THREE from "three";
import { localEngineMutable } from "../../store/mutableCache";
import type { CombatEvent } from "../../types";

interface FxParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  gravity: number;
  life: number;
  maxLife: number;
}

interface FxRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

const MAX_POOLED_SPARKS = 48;
const MAX_POOLED_RINGS = 12;

export class CombatFxManager {
  private readonly scene: THREE.Scene;
  private readonly sparkGeom = new THREE.SphereGeometry(0.22, 8, 6);
  private readonly bloodMat = new THREE.MeshBasicMaterial({ color: 0xe01f24 });
  private readonly healMat = new THREE.MeshBasicMaterial({ color: 0x3deb85 });
  private readonly ringGeom = new THREE.RingGeometry(0.78, 1.0, 28);
  private readonly roarMat = new THREE.MeshBasicMaterial({
    color: 0xfac73d,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  private readonly specialMat = new THREE.MeshBasicMaterial({
    color: 0xfa612e,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  private readonly sparkPool: THREE.Mesh[] = [];
  private readonly ringPool: THREE.Mesh[] = [];
  private readonly particles: FxParticle[] = [];
  private readonly rings: FxRing[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  private acquireSpark(mat: THREE.Material): THREE.Mesh | null {
    let mesh = this.sparkPool.pop();
    if (!mesh) {
      if (this.particles.length >= MAX_POOLED_SPARKS) return null;
      mesh = new THREE.Mesh(this.sparkGeom, mat);
      this.scene.add(mesh);
    } else {
      mesh.material = mat;
      mesh.visible = true;
    }
    return mesh;
  }

  private releaseSpark(mesh: THREE.Mesh): void {
    mesh.visible = false;
    this.sparkPool.push(mesh);
  }

  private acquireRing(mat: THREE.Material): THREE.Mesh | null {
    let mesh = this.ringPool.pop();
    if (!mesh) {
      if (this.rings.length >= MAX_POOLED_RINGS) return null;
      mesh = new THREE.Mesh(this.ringGeom, mat);
      mesh.rotation.x = -Math.PI / 2;
      this.scene.add(mesh);
    } else {
      mesh.material = mat;
      mesh.visible = true;
    }
    return mesh;
  }

  private releaseRing(mesh: THREE.Mesh): void {
    mesh.visible = false;
    this.ringPool.push(mesh);
  }

  private spawnEvent(ev: CombatEvent): void {
    const ox = ev.x;
    const oy = ev.y;
    const oz = ev.z;

    if (ev.attackType === "roar") {
      this.spawnRing(ox, Math.max(0.2, oy - 2.0), oz, 1.8, 18.0, 0.75, this.roarMat);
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
          this.healMat,
        );
      }
      return;
    }

    const isSpecial =
      ev.attackType === "special" || ev.attackType === "bonebreak";
    const count = isSpecial ? 7 : 4;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + ox * 0.37;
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
        this.bloodMat,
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
        this.specialMat,
      );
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
    scale: number,
    mat: THREE.Material,
  ): void {
    const mesh = this.acquireSpark(mat);
    if (!mesh) return;
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(scale);
    this.particles.push({ mesh, vx, vy, vz, gravity, life, maxLife: life });
  }

  private spawnRing(
    x: number,
    y: number,
    z: number,
    startScale: number,
    endScale: number,
    life: number,
    mat: THREE.Material,
  ): void {
    const mesh = this.acquireRing(mat);
    if (!mesh) return;
    mesh.position.set(x, y, z);
    mesh.scale.set(startScale, startScale, 1);
    this.rings.push({ mesh, life, maxLife: life, startScale, endScale });
  }

  public update(dt: number): void {
    const queue = localEngineMutable.pendingVfxEvents;
    if (queue.length > 0) {
      for (let i = 0; i < queue.length; i++) {
        this.spawnEvent(queue[i]);
      }
      queue.length = 0;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.releaseSpark(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      const t = Math.max(0, Math.min(1, p.life / p.maxLife));
      p.mesh.scale.setScalar(0.35 + 0.65 * t);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.releaseRing(r.mesh);
        this.rings.splice(i, 1);
        continue;
      }
      const progress = 1 - Math.max(0, Math.min(1, r.life / r.maxLife));
      const s = r.startScale + (r.endScale - r.startScale) * progress;
      r.mesh.scale.set(s, s, 1);
    }
  }

  public dispose(): void {
    for (const p of this.particles) this.scene.remove(p.mesh);
    for (const m of this.sparkPool) this.scene.remove(m);
    for (const r of this.rings) this.scene.remove(r.mesh);
    for (const m of this.ringPool) this.scene.remove(m);
    this.particles.length = 0;
    this.sparkPool.length = 0;
    this.rings.length = 0;
    this.ringPool.length = 0;
    this.sparkGeom.dispose();
    this.bloodMat.dispose();
    this.healMat.dispose();
    this.ringGeom.dispose();
    this.roarMat.dispose();
    this.specialMat.dispose();
  }
}
