import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  attribute,
  cos,
  float,
  floor,
  fract,
  mix,
  mod,
  normalLocal,
  sin,
  texture,
  transformNormalToView,
  uniform,
  varying,
  vec2,
  vec3,
} from "three/tsl";
import { MeshLambertNodeMaterial } from "three/webgpu";
import { getDinoSpec } from "../../config/species";
import type { AnimState } from "../../types";
import { matchDinoClip } from "./dinoAnimMatcher";
import { resolveSpeciesSkinTexture } from "./dinoProceduralSkin";

export const VAT_CLIPS: readonly AnimState[] = ["idle", "walk", "run"];
const FRAMES_PER_CLIP = 16;

function createFloatUniform() {
  return uniform(0);
}

type FloatUniformNode = ReturnType<typeof createFloatUniform>;

export interface BakedVatPart {
  readonly baseGeom: THREE.BufferGeometry;
  readonly material: MeshLambertNodeMaterial;
  readonly vatTexture: THREE.DataTexture;
}

export interface BakedSpeciesVat {
  readonly speciesId: string;
  readonly explicitYaw: number;
  readonly parts: BakedVatPart[];
  readonly uTime: { value: number };
}

function createVatMaterial(
  srcMat: THREE.Material,
  vatTexture: THREE.DataTexture,
  texW: number,
  texH: number,
  rowsPerFrame: number,
  uTime: FloatUniformNode,
  tintColor?: string,
  isMythic?: boolean,
  speciesId?: string,
): MeshLambertNodeMaterial {
  const std = srcMat as THREE.MeshStandardMaterial;
  const aVertIdx = attribute("aVertIdx", "float");
  const aPose = attribute("aVatPose", "vec4"); // (worldX, worldY, worldZ, scale)
  const aAnim = attribute("aVatAnim", "vec4"); // (yaw, clipIdx, phase01, speed)

  const frameF = fract(uTime.mul(aAnim.w).add(aAnim.z)).mul(float(FRAMES_PER_CLIP));
  const f0 = floor(frameF);
  const f1 = mod(f0.add(1.0), float(FRAMES_PER_CLIP));
  const frac = fract(frameF);
  const baseFrame = aAnim.y.mul(float(FRAMES_PER_CLIP));

  const vx = mod(aVertIdx, float(texW));
  const vy = floor(aVertIdx.div(float(texW)));
  const row0 = baseFrame.add(f0).mul(float(rowsPerFrame)).add(vy);
  const row1 = baseFrame.add(f1).mul(float(rowsPerFrame)).add(vy);

  const uCoord = vx.add(0.5).div(float(texW));
  const v0 = row0.add(0.5).div(float(texH));
  const v1 = row1.add(0.5).div(float(texH));

  // Dùng level=0 + NearestFilter để đọc chuẩn Vertex Texture trên cả WebGPU và WebGL2
  const p0 = texture(vatTexture, vec2(uCoord, v0), float(0)).xyz;
  const p1 = texture(vatTexture, vec2(uCoord, v1), float(0)).xyz;
  const localPos = mix(p0, p1, frac).mul(aPose.w);

  const cy = cos(aAnim.x);
  const sy = sin(aAnim.x);
  const rotX = localPos.x.mul(cy).add(localPos.z.mul(sy));
  const rotZ = localPos.z.mul(cy).sub(localPos.x.mul(sy));

  const wnx = normalLocal.x.mul(cy).add(normalLocal.z.mul(sy));
  const wnz = normalLocal.z.mul(cy).sub(normalLocal.x.mul(sy));

  const baseColor = std.color ? std.color.clone() : new THREE.Color(0xffffff);
  if (!isMythic && tintColor) {
    baseColor.multiply(new THREE.Color(tintColor));
  }
  const resolvedMap = speciesId ? resolveSpeciesSkinTexture(speciesId, std.map ?? null) : (std.map ?? null);
  if (resolvedMap) {
    resolvedMap.colorSpace = THREE.SRGBColorSpace;
  }

  const mat = new MeshLambertNodeMaterial({
    color: baseColor,
    map: resolvedMap,
    alphaTest: std.alphaTest ?? 0,
    transparent: false,
    side: std.side ?? THREE.FrontSide,
    fog: true,
    toneMapped: true,
  });
  mat.positionNode = aPose.xyz.add(vec3(rotX, localPos.y, rotZ));
  mat.normalNode = transformNormalToView(
    varying(vec3(wnx, normalLocal.y, wnz)),
  ).normalize();
  return mat;
}

interface PendingVatPart {
  sm: THREE.SkinnedMesh;
  posAttr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
  vertCount: number;
  texW: number;
  rowsPerFrame: number;
  texH: number;
  data: Uint16Array;
}

export interface VatBakeSession {
  readonly speciesId: string;
  readonly explicitYaw: number;
  readonly baseScale: number;
  readonly baseOffsetY: number;
  readonly cloned: THREE.Object3D;
  readonly mixer: THREE.AnimationMixer;
  readonly actions: Array<THREE.AnimationAction | null>;
  readonly uTime: FloatUniformNode;
  readonly parts: PendingVatPart[];
  readonly tintColor?: string;
  readonly isMythic?: boolean;
  nextClipIdx: number;
}

export function createVatBakeSession(
  speciesId: string,
  gltf: GLTF,
): VatBakeSession | null {
  if (gltf.animations.length === 0) return null;

  const spec = getDinoSpec(speciesId);
  const cloned = cloneSkinned(gltf.scene);
  cloned.updateMatrixWorld(true);

  const skinnedMeshes: THREE.SkinnedMesh[] = [];
  cloned.traverse((obj) => {
    if (obj instanceof THREE.SkinnedMesh && obj.geometry) {
      skinnedMeshes.push(obj);
    }
  });
  if (skinnedMeshes.length === 0) return null;

  const box = new THREE.Box3().setFromObject(cloned);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z);
  const baseScale =
    Number.isFinite(maxDim) && maxDim > 0.05
      ? Math.max(0.005, Math.min(50, spec.client.targetSize / maxDim))
      : 1;
  const baseOffsetY = Number.isFinite(box.min.y) ? -box.min.y * baseScale : 0;

  const mixer = new THREE.AnimationMixer(cloned);
  const actions = VAT_CLIPS.map((st) => {
    const matched = matchDinoClip(st, gltf.animations, spec);
    return matched ? mixer.clipAction(matched.clip) : null;
  });

  const totalFrames = VAT_CLIPS.length * FRAMES_PER_CLIP;
  const parts: PendingVatPart[] = [];
  for (const sm of skinnedMeshes) {
    const posAttr = sm.geometry.getAttribute("position");
    if (!posAttr || posAttr.count === 0 || posAttr.count > 32768) continue;

    const vertCount = posAttr.count;
    let texW = vertCount > 12000 ? 512 : 256;
    if (Math.ceil(vertCount / texW) * totalFrames > 4096) texW = 512;
    if (Math.ceil(vertCount / texW) * totalFrames > 4096) texW = 1024;
    const rowsPerFrame = Math.ceil(vertCount / texW);
    const texH = rowsPerFrame * totalFrames;
    if (texH > 4096) continue;

    parts.push({
      sm,
      posAttr,
      vertCount,
      texW,
      rowsPerFrame,
      texH,
      data: new Uint16Array(texW * texH * 4),
    });
  }
  if (parts.length === 0) return null;

  return {
    speciesId: speciesId.toLowerCase(),
    explicitYaw: spec.client.rotationOffset,
    baseScale,
    baseOffsetY,
    cloned,
    mixer,
    actions,
    uTime: createFloatUniform(),
    parts,
    tintColor: spec.tintColor,
    isMythic: spec.isMythic,
    nextClipIdx: 0,
  };
}

/**
 * Nướng tăng dần từng clip (16 frame / bước) để không gây khựng frame khi bake model nhiều đỉnh.
 * Trả về `BakedSpeciesVat` khi tất cả clip đã hoàn tất, hoặc `null` nếu cần gọi tiếp.
 */
export function stepVatBakeSession(session: VatBakeSession): BakedSpeciesVat | null {
  if (session.nextClipIdx < VAT_CLIPS.length) {
    const cIdx = session.nextClipIdx++;
    const tmpVec = new THREE.Vector3();
    session.mixer.stopAllAction();
    const act = session.actions[cIdx];
    let duration = 1;
    if (act) {
      act.reset();
      act.setLoop(THREE.LoopRepeat, Infinity);
      act.play();
      duration = Math.max(0.05, act.getClip().duration);
    }

    for (let f = 0; f < FRAMES_PER_CLIP; f++) {
      const t = (f / FRAMES_PER_CLIP) * duration;
      session.mixer.setTime(t);
      session.cloned.updateMatrixWorld(true);

      for (const p of session.parts) {
        p.sm.skeleton.update();
        const frameRowStart = (cIdx * FRAMES_PER_CLIP + f) * p.rowsPerFrame;
        for (let v = 0; v < p.vertCount; v++) {
          tmpVec.fromBufferAttribute(p.posAttr, v);
          p.sm.applyBoneTransform(v, tmpVec);
          tmpVec.applyMatrix4(p.sm.matrixWorld);

          const px = v % p.texW;
          const py = frameRowStart + Math.floor(v / p.texW);
          const off = (py * p.texW + px) * 4;
          p.data[off] = THREE.DataUtils.toHalfFloat(tmpVec.x * session.baseScale);
          p.data[off + 1] = THREE.DataUtils.toHalfFloat(
            tmpVec.y * session.baseScale + session.baseOffsetY,
          );
          p.data[off + 2] = THREE.DataUtils.toHalfFloat(tmpVec.z * session.baseScale);
          p.data[off + 3] = THREE.DataUtils.toHalfFloat(1);
        }
      }
    }
  }

  if (session.nextClipIdx < VAT_CLIPS.length) {
    return null;
  }

  session.mixer.stopAllAction();
  const bakedParts: BakedVatPart[] = [];
  for (const p of session.parts) {
    const vatTex = new THREE.DataTexture(
      p.data,
      p.texW,
      p.texH,
      THREE.RGBAFormat,
      THREE.HalfFloatType,
    );
    vatTex.minFilter = THREE.NearestFilter;
    vatTex.magFilter = THREE.NearestFilter;
    vatTex.generateMipmaps = false;
    vatTex.flipY = false;
    vatTex.needsUpdate = true;

    const baseGeom = new THREE.BufferGeometry();
    baseGeom.setAttribute("position", p.posAttr);
    const normAttr = p.sm.geometry.getAttribute("normal");
    if (normAttr) baseGeom.setAttribute("normal", normAttr);
    const uvAttr = p.sm.geometry.getAttribute("uv");
    if (uvAttr) baseGeom.setAttribute("uv", uvAttr);
    const uv1Attr = p.sm.geometry.getAttribute("uv1");
    if (uv1Attr) baseGeom.setAttribute("uv1", uv1Attr);
    if (p.sm.geometry.index) baseGeom.setIndex(p.sm.geometry.index);

    const vertIndices = new Float32Array(p.vertCount);
    for (let i = 0; i < p.vertCount; i++) vertIndices[i] = i;
    baseGeom.setAttribute("aVertIdx", new THREE.BufferAttribute(vertIndices, 1));

    const srcMat = Array.isArray(p.sm.material) ? p.sm.material[0] : p.sm.material;
    const mat = createVatMaterial(
      srcMat,
      vatTex,
      p.texW,
      p.texH,
      p.rowsPerFrame,
      session.uTime,
      session.tintColor,
      session.isMythic,
      session.speciesId,
    );
    bakedParts.push({ baseGeom, material: mat, vatTexture: vatTex });
  }

  return {
    speciesId: session.speciesId,
    explicitYaw: session.explicitYaw,
    parts: bakedParts,
    uTime: session.uTime,
  };
}

/**
 * Nướng hoạt ảnh idle/walk/run của 1 loài khủng long sang Vertex Animation Texture (VAT).
 * Mọi con cùng loài ở xa (> 68m) dùng chung 1 texture này -> 0% CPU tính xương AnimationMixer.
 */
export function bakeSpeciesVat(
  speciesId: string,
  gltf: GLTF,
): BakedSpeciesVat | null {
  const session = createVatBakeSession(speciesId, gltf);
  if (!session) return null;
  let result: BakedSpeciesVat | null = null;
  while (!result) {
    result = stepVatBakeSession(session);
  }
  return result;
}