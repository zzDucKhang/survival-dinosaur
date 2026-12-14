import * as THREE from "three";
import { attribute, float, positionLocal, texture, uniform, uv, vec3 } from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import { liveTuningMutable } from "../../store/liveTuning";
import { localEngineMutable } from "../../store/mutableCache";
import type { CombatEvent } from "../../types";
import { floatingOrigin } from "../floatingOrigin";

interface FxBreathEmitter {
  attackerId: string;
  x: number;
  y: number;
  z: number;
  remaining: number;
  emitAccum: number;
}

const PUFF_STRIDE = 16; // x, y, z, vx, vy, vz, gravity, drag, life, maxLife, startScale, endScale, baseAlpha, r, g, b
const RING_STRIDE = 11; // x, y, z, life, maxLife, startScale, endScale, baseAlpha, r, g, b

export type MouthPoseResolver = (
  entityId: string,
  out: THREE.Vector3,
) => { rot: number; isFlying: boolean } | null;

const MAX_PUFFS = 192;
const MAX_RINGS = 16;

const COLOR_BLOOD_DARK = new THREE.Color(0x7f1d1d);
const COLOR_BLOOD_DEEP = new THREE.Color(0x450a0a);
const COLOR_DUST = new THREE.Color(0xa89f91);
const COLOR_WATER = new THREE.Color(0xbae6fd);
const COLOR_ROAR = new THREE.Color(0xfde68a);
const COLOR_SPECIAL = new THREE.Color(0xf97316);
const COLOR_FIRE_CORE = new THREE.Color(0xfef08a);
const COLOR_FIRE_MID = new THREE.Color(0xf97316);
const COLOR_FIRE_EMBER = new THREE.Color(0xdc2626);
const COLOR_SMOKE_DARK = new THREE.Color(0x292524);
const COLOR_HEAL = new THREE.Color(0x4ade80);
const COLOR_EAT = new THREE.Color(0xb45309);

function createSoftPuffTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);

  const blobs = [
    { x: 32, y: 32, r: 24, a: 0.72 },
    { x: 24, y: 26, r: 16, a: 0.5 },
    { x: 40, y: 28, r: 15, a: 0.45 },
    { x: 30, y: 40, r: 16, a: 0.45 },
  ];
  for (const b of blobs) {
    const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    grad.addColorStop(0, `rgba(255,255,255,${b.a})`);
    grad.addColorStop(0.55, `rgba(255,255,255,${b.a * 0.4})`);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSoftRingTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, size, size);

  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, size * 0.28, c, c, size * 0.48);
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.65)");
  grad.addColorStop(0.72, "rgba(255,255,255,0.95)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.49, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Bộ quản lý VFX Billboard Texture mềm (đúng 2 Draw Calls cho toàn bộ hạt & sóng).
 */
export class CombatFxManager {
  private readonly scene: THREE.Scene;
  private readonly softPuffTex: THREE.CanvasTexture;
  private readonly softRingTex: THREE.CanvasTexture;

  private readonly uCamRight = uniform(new THREE.Vector3(1, 0, 0));
  private readonly uCamUp = uniform(new THREE.Vector3(0, 1, 0));

  private readonly puffPoseData = new Float32Array(MAX_PUFFS * 4);
  private readonly puffColorData = new Float32Array(MAX_PUFFS * 4);
  private readonly puffPoseAttr: THREE.InstancedBufferAttribute;
  private readonly puffColorAttr: THREE.InstancedBufferAttribute;
  private readonly puffGeom: THREE.InstancedBufferGeometry;
  private readonly puffMat: MeshBasicNodeMaterial;
  private readonly puffMesh: THREE.Mesh;

  private readonly ringPoseData = new Float32Array(MAX_RINGS * 4);
  private readonly ringColorData = new Float32Array(MAX_RINGS * 4);
  private readonly ringPoseAttr: THREE.InstancedBufferAttribute;
  private readonly ringColorAttr: THREE.InstancedBufferAttribute;
  private readonly ringGeom: THREE.InstancedBufferGeometry;
  private readonly ringMat: MeshBasicNodeMaterial;
  private readonly ringMesh: THREE.Mesh;

  private readonly puffSoa = new Float32Array(MAX_PUFFS * PUFF_STRIDE);
  private puffCount = 0;
  private readonly ringSoa = new Float32Array(MAX_RINGS * RING_STRIDE);
  private ringCount = 0;
  private readonly breathEmitters: FxBreathEmitter[] = [];
  private readonly tmpMouth = new THREE.Vector3();
  private mouthResolver: MouthPoseResolver | null = null;
  private lastFootDustMs = 0;

  public setMouthResolver(resolver: MouthPoseResolver | null): void {
    this.mouthResolver = resolver;
  }

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.softPuffTex = createSoftPuffTexture();
    this.softRingTex = createSoftRingTexture();

    // 1. Billboard Puffs (1 Draw Call)
    const quad = new THREE.PlaneGeometry(1, 1);
    this.puffPoseAttr = new THREE.InstancedBufferAttribute(this.puffPoseData, 4);
    this.puffPoseAttr.setUsage(THREE.DynamicDrawUsage);
    this.puffColorAttr = new THREE.InstancedBufferAttribute(this.puffColorData, 4);
    this.puffColorAttr.setUsage(THREE.DynamicDrawUsage);

    this.puffGeom = new THREE.InstancedBufferGeometry();
    this.puffGeom.index = quad.index;
    this.puffGeom.setAttribute("position", quad.getAttribute("position"));
    this.puffGeom.setAttribute("uv", quad.getAttribute("uv"));
    this.puffGeom.setAttribute("aFxPose", this.puffPoseAttr);
    this.puffGeom.setAttribute("aFxColor", this.puffColorAttr);
    this.puffGeom.instanceCount = 0;

    const aPuffPose = attribute("aFxPose", "vec4");
    const aPuffColor = attribute("aFxColor", "vec4");
    const puffSample = texture(this.softPuffTex, uv());

    this.puffMat = new MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.puffMat.positionNode = aPuffPose.xyz
      .add(this.uCamRight.mul(positionLocal.x.mul(aPuffPose.w)))
      .add(this.uCamUp.mul(positionLocal.y.mul(aPuffPose.w)));
    this.puffMat.colorNode = puffSample.rgb.mul(aPuffColor.rgb);
    this.puffMat.opacityNode = puffSample.a.mul(aPuffColor.a);

    this.puffMesh = new THREE.Mesh(this.puffGeom, this.puffMat);
    this.puffMesh.visible = false;
    this.puffMesh.frustumCulled = false;
    this.puffMesh.renderOrder = 8;

    // 2. Ground Shockwave / Ripple Rings (1 Draw Call)
    const flatQuad = new THREE.PlaneGeometry(1, 1);
    flatQuad.rotateX(-Math.PI / 2);
    this.ringPoseAttr = new THREE.InstancedBufferAttribute(this.ringPoseData, 4);
    this.ringPoseAttr.setUsage(THREE.DynamicDrawUsage);
    this.ringColorAttr = new THREE.InstancedBufferAttribute(this.ringColorData, 4);
    this.ringColorAttr.setUsage(THREE.DynamicDrawUsage);

    this.ringGeom = new THREE.InstancedBufferGeometry();
    this.ringGeom.index = flatQuad.index;
    this.ringGeom.setAttribute("position", flatQuad.getAttribute("position"));
    this.ringGeom.setAttribute("uv", flatQuad.getAttribute("uv"));
    this.ringGeom.setAttribute("aFxPose", this.ringPoseAttr);
    this.ringGeom.setAttribute("aFxColor", this.ringColorAttr);
    this.ringGeom.instanceCount = 0;

    const aRingPose = attribute("aFxPose", "vec4");
    const aRingColor = attribute("aFxColor", "vec4");
    const ringSample = texture(this.softRingTex, uv());

    this.ringMat = new MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.ringMat.positionNode = aRingPose.xyz.add(
      vec3(
        positionLocal.x.mul(aRingPose.w),
        float(0),
        positionLocal.z.mul(aRingPose.w),
      ),
    );
    this.ringMat.colorNode = ringSample.rgb.mul(aRingColor.rgb);
    this.ringMat.opacityNode = ringSample.a.mul(aRingColor.a);

    this.ringMesh = new THREE.Mesh(this.ringGeom, this.ringMat);
    this.ringMesh.visible = false;
    this.ringMesh.frustumCulled = false;
    this.ringMesh.renderOrder = 7;

    this.scene.add(this.puffMesh, this.ringMesh);
  }

  public spawnFootDust(
    worldX: number,
    worldY: number,
    worldZ: number,
    inWater: boolean,
    scale = 1,
  ): void {
    const now = performance.now();
    if (now - this.lastFootDustMs < 220) return;
    this.lastFootDustMs = now;

    const intensity = liveTuningMutable.dustIntensity;
    if (intensity <= 0.02) return;

    const ox = worldX - floatingOrigin.originX;
    const oz = worldZ - floatingOrigin.originZ;
    if (inWater) {
      this.spawnRing(
        ox,
        worldY + 0.06,
        oz,
        0.9 * scale,
        3.6 * scale,
        0.55,
        Math.min(1, 0.42 * intensity * liveTuningMutable.shockwaveOpacity),
        COLOR_WATER,
      );
      return;
    }

    this.spawnPuff(
      ox,
      worldY + 0.25,
      oz,
      (Math.random() - 0.5) * 0.9,
      0.8 + Math.random() * 0.6,
      (Math.random() - 0.5) * 0.9,
      0.8,
      2.4,
      0.48,
      0.75 * scale,
      1.65 * scale,
      Math.min(1, 0.36 * intensity),
      COLOR_DUST,
    );
  }

  private spawnEvent(ev: CombatEvent): void {
    const ox = ev.x - floatingOrigin.originX;
    const oy = ev.y;
    const oz = ev.z - floatingOrigin.originZ;

    const bloodScale = liveTuningMutable.bloodScale;
    const bloodAlpha = liveTuningMutable.bloodOpacity;
    const ringAlpha = liveTuningMutable.shockwaveOpacity;
    const dustMult = liveTuningMutable.dustIntensity;

    if (ev.attackType === "roar") {
      this.spawnRing(
        ox,
        Math.max(0.2, oy - 1.8),
        oz,
        2.4,
        19.0,
        0.72,
        ringAlpha,
        COLOR_ROAR,
      );
      return;
    }

    if (ev.attackType === "ripple") {
      this.spawnRing(ox, oy + 0.05, oz, 0.8, 3.6, 0.6, ringAlpha * 0.75, COLOR_WATER);
      return;
    }

    if (ev.attackType === "bleed_drip") {
      return;
    }

    if (ev.attackType === "heal") {
      for (let i = 0; i < 3; i++) {
        const ang = i * 2.1;
        this.spawnPuff(
          ox + Math.cos(ang) * 0.5,
          oy,
          oz + Math.sin(ang) * 0.5,
          Math.cos(ang) * 0.5,
          2.2 + i * 0.3,
          Math.sin(ang) * 0.5,
          -0.6,
          1.5,
          0.55,
          0.6,
          1.1,
          0.55,
          COLOR_HEAL,
        );
      }
      return;
    }

    if (ev.attackType === "drink" || ev.attackType === "eat") {
      const col = ev.attackType === "drink" ? COLOR_WATER : COLOR_EAT;
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + ev.x * 0.25;
        this.spawnPuff(
          ox,
          oy,
          oz,
          Math.cos(ang) * 1.4,
          1.5 + i * 0.4,
          Math.sin(ang) * 1.4,
          3.5,
          2.0,
          0.42,
          0.55,
          1.1,
          0.5,
          col,
        );
      }
      return;
    }

    if (ev.attackType === "dust") {
      if (dustMult <= 0.02) return;
      for (let i = 0; i < 2; i++) {
        const ang = i * 3.14 + ev.x * 0.5;
        this.spawnPuff(
          ox + Math.cos(ang) * 0.35,
          oy + 0.15,
          oz + Math.sin(ang) * 0.35,
          Math.cos(ang) * 1.1,
          0.9 + i * 0.4,
          Math.sin(ang) * 1.1,
          0.9,
          2.5,
          0.42,
          0.7,
          1.5,
          Math.min(1, 0.38 * dustMult),
          COLOR_DUST,
        );
      }
      return;
    }

    if (ev.attackType === "tail") {
      this.spawnRing(ox, Math.max(0.15, oy - 1.4), oz, 1.8, 9.2, 0.34, ringAlpha * 0.9, COLOR_ROAR);
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + ev.x * 0.2;
        const isBlood = i === 0;
        this.spawnPuff(
          ox,
          oy,
          oz,
          Math.cos(ang) * 3.2,
          1.4 + i * 0.4,
          Math.sin(ang) * 3.2,
          2.5,
          3.2,
          0.4,
          (isBlood ? 1.1 : 0.9) * bloodScale,
          (isBlood ? 2.2 : 1.9) * bloodScale,
          isBlood ? bloodAlpha : Math.min(1, 0.45 * dustMult),
          isBlood ? COLOR_BLOOD_DARK : COLOR_DUST,
        );
      }
      return;
    }

    if (ev.attackType === "fire_breath") {
      this.breathEmitters.push({
        attackerId: ev.attackerId,
        x: ox,
        y: oy,
        z: oz,
        remaining: 0.45,
        emitAccum: 0.02,
      });
      return;
    }

    if (ev.attackType === "bonebreak" || ev.attackType === "special") {
      this.spawnRing(ox, Math.max(0.15, oy - 1.6), oz, 1.6, 11.0, 0.42, ringAlpha, COLOR_SPECIAL);
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * Math.PI * 2 + ev.z * 0.3;
        this.spawnPuff(
          ox,
          oy,
          oz,
          Math.cos(ang) * 3.4,
          2.1 + i * 0.5,
          Math.sin(ang) * 3.4,
          3.5,
          3.0,
          0.45,
          1.2 * bloodScale,
          2.5 * bloodScale,
          bloodAlpha,
          i % 2 === 0 ? COLOR_BLOOD_DARK : COLOR_BLOOD_DEEP,
        );
      }
      return;
    }

    // Mặc định "bite": sương máu đỏ sẫm tự nhiên tan mượt
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + ev.x * 0.37;
      this.spawnPuff(
        ox,
        oy,
        oz,
        Math.cos(ang) * 2.4,
        1.6 + i * 0.4,
        Math.sin(ang) * 2.4,
        3.2,
        3.4,
        0.38,
        0.95 * bloodScale,
        2.0 * bloodScale,
        bloodAlpha,
        i === 0 ? COLOR_BLOOD_DARK : COLOR_BLOOD_DEEP,
      );
    }
  }

  public shiftOrigin(dx: number, dz: number): void {
    for (let i = 0; i < this.puffCount; i++) {
      const o = i * PUFF_STRIDE;
      this.puffSoa[o] -= dx;
      this.puffSoa[o + 2] -= dz;
    }
    for (let i = 0; i < this.ringCount; i++) {
      const o = i * RING_STRIDE;
      this.ringSoa[o] -= dx;
      this.ringSoa[o + 2] -= dz;
    }
    for (let i = 0; i < this.breathEmitters.length; i++) {
      this.breathEmitters[i].x -= dx;
      this.breathEmitters[i].z -= dz;
    }
  }

  private emitBreathParticle(
    ox: number,
    oy: number,
    oz: number,
    rot: number,
    isFlying: boolean,
  ): void {
    const dirY = isFlying ? -0.32 : -0.04;
    const fx = Math.sin(rot);
    const fz = Math.cos(rot);
    const invLen = 1 / Math.hypot(fx, dirY, fz);
    const dx = fx * invLen;
    const dy = dirY * invLen;
    const dz = fz * invLen;

    const r = Math.random();
    const spread = r < 0.6 ? 0.22 : r < 0.85 ? 0.3 : 0.24;
    const yawOff = (Math.random() - 0.5) * 2 * spread;
    const pitchOff = (Math.random() - 0.5) * 2 * spread;
    const cosY = Math.cos(yawOff);
    const sinY = Math.sin(yawOff);
    const sx = dx * cosY + dz * sinY;
    const sz = dz * cosY - dx * sinY;
    const sy = dy + pitchOff;

    if (r < 0.6) {
      const spd = 26 + Math.random() * 8;
      this.spawnPuff(
        ox,
        oy,
        oz,
        sx * spd,
        sy * spd,
        sz * spd,
        -2.2,
        0.9,
        0.42,
        0.75,
        2.6,
        0.85,
        Math.random() < 0.45 ? COLOR_FIRE_CORE : COLOR_FIRE_MID,
      );
    } else if (r < 0.85) {
      const spd = 34 + Math.random() * 8;
      this.spawnPuff(
        ox,
        oy,
        oz,
        sx * spd,
        sy * spd,
        sz * spd,
        1.5,
        0.6,
        0.65,
        0.25,
        0.45,
        0.92,
        Math.random() < 0.6 ? COLOR_FIRE_EMBER : COLOR_FIRE_CORE,
      );
    } else {
      const spd = 16 + Math.random() * 6;
      this.spawnPuff(
        ox,
        oy,
        oz,
        sx * spd,
        sy * spd,
        sz * spd,
        -3.0,
        1.4,
        0.75,
        1.1,
        3.4,
        0.35,
        COLOR_SMOKE_DARK,
      );
    }
  }

  private spawnPuff(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    gravity: number,
    drag: number,
    life: number,
    startScale: number,
    endScale: number,
    baseAlpha: number,
    color: THREE.Color,
  ): void {
    if (this.puffCount >= MAX_PUFFS) return;
    const o = this.puffCount * PUFF_STRIDE;
    this.puffCount++;
    const d = this.puffSoa;
    d[o] = x;
    d[o + 1] = y;
    d[o + 2] = z;
    d[o + 3] = vx;
    d[o + 4] = vy;
    d[o + 5] = vz;
    d[o + 6] = gravity;
    d[o + 7] = drag;
    d[o + 8] = life;
    d[o + 9] = life;
    d[o + 10] = startScale;
    d[o + 11] = endScale;
    d[o + 12] = baseAlpha;
    d[o + 13] = color.r;
    d[o + 14] = color.g;
    d[o + 15] = color.b;
  }

  private spawnRing(
    x: number,
    y: number,
    z: number,
    startScale: number,
    endScale: number,
    life: number,
    baseAlpha: number,
    color: THREE.Color,
  ): void {
    if (this.ringCount >= MAX_RINGS) return;
    const o = this.ringCount * RING_STRIDE;
    this.ringCount++;
    const d = this.ringSoa;
    d[o] = x;
    d[o + 1] = y;
    d[o + 2] = z;
    d[o + 3] = life;
    d[o + 4] = life;
    d[o + 5] = startScale;
    d[o + 6] = endScale;
    d[o + 7] = baseAlpha;
    d[o + 8] = color.r;
    d[o + 9] = color.g;
    d[o + 10] = color.b;
  }

  public update(dt: number, camera?: THREE.Camera): void {
    if (camera) {
      this.uCamRight.value.setFromMatrixColumn(camera.matrixWorld, 0);
      this.uCamUp.value.setFromMatrixColumn(camera.matrixWorld, 1);
    }

    const queue = localEngineMutable.pendingVfxEvents;
    if (queue.length > 0) {
      for (let i = 0; i < queue.length; i++) {
        this.spawnEvent(queue[i]);
      }
      queue.length = 0;
    }

    for (let i = this.breathEmitters.length - 1; i >= 0; i--) {
      const em = this.breathEmitters[i];
      em.remaining -= dt;
      em.emitAccum += dt;
      const pose = this.mouthResolver?.(em.attackerId, this.tmpMouth) ?? null;
      const ox = pose ? this.tmpMouth.x : em.x;
      const oy = pose ? this.tmpMouth.y : em.y;
      const oz = pose ? this.tmpMouth.z : em.z;
      const rot = pose ? pose.rot : 0;
      const isFlying = pose ? pose.isFlying : false;
      const step = 1 / 60;
      while (em.emitAccum >= step) {
        em.emitAccum -= step;
        this.emitBreathParticle(ox, oy, oz, rot, isFlying);
      }
      if (em.remaining <= 0) {
        this.breathEmitters.splice(i, 1);
      }
    }

    // 1. Billboard Puffs (SoA + O(1) swap-remove)
    const pd = this.puffSoa;
    for (let i = this.puffCount - 1; i >= 0; i--) {
      const o = i * PUFF_STRIDE;
      const life = pd[o + 8] - dt;
      if (life <= 0) {
        const last = this.puffCount - 1;
        if (i !== last) {
          pd.copyWithin(o, last * PUFF_STRIDE, (last + 1) * PUFF_STRIDE);
        }
        this.puffCount = last;
        continue;
      }
      pd[o + 8] = life;
      const damp = Math.max(0, 1 - pd[o + 7] * dt);
      pd[o + 3] *= damp;
      pd[o + 5] *= damp;
      pd[o + 4] -= pd[o + 6] * dt;
      pd[o] += pd[o + 3] * dt;
      pd[o + 1] += pd[o + 4] * dt;
      pd[o + 2] += pd[o + 5] * dt;
    }
    const puffCount = this.puffCount;
    if (puffCount > 0) {
      for (let i = 0; i < puffCount; i++) {
        const sOff = i * PUFF_STRIDE;
        const progress = 1 - Math.max(0, Math.min(1, pd[sOff + 8] / pd[sOff + 9]));
        const s = pd[sOff + 10] + (pd[sOff + 11] - pd[sOff + 10]) * progress;
        const alpha = pd[sOff + 12] * (1 - progress * progress);
        const o = i * 4;
        this.puffPoseData[o] = pd[sOff];
        this.puffPoseData[o + 1] = pd[sOff + 1];
        this.puffPoseData[o + 2] = pd[sOff + 2];
        this.puffPoseData[o + 3] = s;
        this.puffColorData[o] = pd[sOff + 13];
        this.puffColorData[o + 1] = pd[sOff + 14];
        this.puffColorData[o + 2] = pd[sOff + 15];
        this.puffColorData[o + 3] = alpha;
      }
      this.puffGeom.instanceCount = puffCount;
      this.puffMesh.visible = true;
      this.puffPoseAttr.clearUpdateRanges();
      this.puffPoseAttr.addUpdateRange(0, puffCount * 4);
      this.puffPoseAttr.needsUpdate = true;
      this.puffColorAttr.clearUpdateRanges();
      this.puffColorAttr.addUpdateRange(0, puffCount * 4);
      this.puffColorAttr.needsUpdate = true;
    } else if (this.puffMesh.visible) {
      this.puffGeom.instanceCount = 0;
      this.puffMesh.visible = false;
    }

    // 2. Ground Rings (SoA + O(1) swap-remove)
    const rd = this.ringSoa;
    for (let i = this.ringCount - 1; i >= 0; i--) {
      const o = i * RING_STRIDE;
      const life = rd[o + 3] - dt;
      if (life <= 0) {
        const last = this.ringCount - 1;
        if (i !== last) {
          rd.copyWithin(o, last * RING_STRIDE, (last + 1) * RING_STRIDE);
        }
        this.ringCount = last;
        continue;
      }
      rd[o + 3] = life;
    }
    const ringCount = this.ringCount;
    if (ringCount > 0) {
      for (let i = 0; i < ringCount; i++) {
        const sOff = i * RING_STRIDE;
        const progress = 1 - Math.max(0, Math.min(1, rd[sOff + 3] / rd[sOff + 4]));
        const s = rd[sOff + 5] + (rd[sOff + 6] - rd[sOff + 5]) * progress;
        const alpha = rd[sOff + 7] * (1 - progress);
        const o = i * 4;
        this.ringPoseData[o] = rd[sOff];
        this.ringPoseData[o + 1] = rd[sOff + 1];
        this.ringPoseData[o + 2] = rd[sOff + 2];
        this.ringPoseData[o + 3] = s;
        this.ringColorData[o] = rd[sOff + 8];
        this.ringColorData[o + 1] = rd[sOff + 9];
        this.ringColorData[o + 2] = rd[sOff + 10];
        this.ringColorData[o + 3] = alpha;
      }
      this.ringGeom.instanceCount = ringCount;
      this.ringMesh.visible = true;
      this.ringPoseAttr.clearUpdateRanges();
      this.ringPoseAttr.addUpdateRange(0, ringCount * 4);
      this.ringPoseAttr.needsUpdate = true;
      this.ringColorAttr.clearUpdateRanges();
      this.ringColorAttr.addUpdateRange(0, ringCount * 4);
      this.ringColorAttr.needsUpdate = true;
    } else if (this.ringMesh.visible) {
      this.ringGeom.instanceCount = 0;
      this.ringMesh.visible = false;
    }
  }

  public dispose(): void {
    this.scene.remove(this.puffMesh, this.ringMesh);
    this.puffCount = 0;
    this.ringCount = 0;
    this.breathEmitters.length = 0;
    this.puffGeom.dispose();
    this.puffMat.dispose();
    this.ringGeom.dispose();
    this.ringMat.dispose();
    this.softPuffTex.dispose();
    this.softRingTex.dispose();
  }
}
