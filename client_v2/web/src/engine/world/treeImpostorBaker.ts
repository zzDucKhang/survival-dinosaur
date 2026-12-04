import * as THREE from "three";
import {
  atan,
  attribute,
  cameraPosition,
  clamp,
  dot,
  float,
  floor,
  fract,
  length,
  max,
  mix,
  mod,
  modelPosition,
  normalWorld,
  positionLocal,
  select,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import type { GameRenderer } from "../rendererFactory";
import { createLodFadeMask, type DitherFadeUniforms } from "./ditherLod";

export interface PropMaterialSource {
  readonly color: THREE.Color;
  readonly map: THREE.Texture | null;
  readonly side: THREE.Side;
  readonly alphaTest: number;
}

export interface ImpostorSourcePart {
  geometry: THREE.BufferGeometry;
  material: PropMaterialSource;
}

export interface BakedTreeImpostor {
  readonly baseQuad: THREE.PlaneGeometry;
  readonly width: number;
  readonly height: number;
  readonly centerY: number;
  readonly material: MeshBasicNodeMaterial;
  readonly lightTintUniform: { value: THREE.Color };
  readonly ditherUniforms: DitherFadeUniforms | null;
  readonly renderTarget: THREE.RenderTarget;
}

const ATLAS_COLS = 4;
const ATLAS_ROWS = 2;
const SLICE_COUNT = ATLAS_COLS * ATLAS_ROWS;
const CELL_SIZE = 256;

/** Tạo Mesh Impostor tĩnh cho 1 chunk rừng (7 float/cây, 2 tam giác/cây). */
export function createImpostorChunkMesh(
  impostor: BakedTreeImpostor,
  count: number,
  matrices: Float32Array,
  box: THREE.Box3,
  sphere: THREE.Sphere,
): THREE.Mesh {
  const baseQuad = impostor.baseQuad;

  const geom = new THREE.InstancedBufferGeometry();
  geom.index = baseQuad.index;
  geom.setAttribute("position", baseQuad.getAttribute("position"));
  geom.setAttribute("uv", baseQuad.getAttribute("uv"));
  geom.instanceCount = count;

  const posScale = new Float32Array(count * 4);
  const fwdScaleY = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const o = i * 16;
    const sx = Math.hypot(matrices[o], matrices[o + 1], matrices[o + 2]) || 1;
    const sy =
      Math.hypot(matrices[o + 4], matrices[o + 5], matrices[o + 6]) || 1;
    const fx = matrices[o + 8];
    const fz = matrices[o + 10];
    const fLen = Math.hypot(fx, fz) || 1;

    posScale[i * 4] = matrices[o + 12];
    posScale[i * 4 + 1] = matrices[o + 13];
    posScale[i * 4 + 2] = matrices[o + 14];
    posScale[i * 4 + 3] = sx;

    fwdScaleY[i * 3] = fx / fLen;
    fwdScaleY[i * 3 + 1] = fz / fLen;
    fwdScaleY[i * 3 + 2] = sy;
  }

  const posAttr = new THREE.InstancedBufferAttribute(posScale, 4);
  posAttr.setUsage(THREE.StaticDrawUsage);
  const fwdAttr = new THREE.InstancedBufferAttribute(fwdScaleY, 3);
  fwdAttr.setUsage(THREE.StaticDrawUsage);
  geom.setAttribute("aInstPosScale", posAttr);
  geom.setAttribute("aInstFwdScaleY", fwdAttr);

  geom.boundingBox = box.clone();
  geom.boundingSphere = sphere.clone();

  const mesh = new THREE.Mesh(geom, impostor.material);
  mesh.frustumCulled = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  mesh.visible = false;
  return mesh;
}

/** Tạo vật liệu TSL trung tính cho bước nướng Atlas (kẹp RGB >= 0.03 để tách tuyệt đối khỏi nền đen). */
function createBakePartMaterial(
  srcMat: PropMaterialSource,
): MeshBasicNodeMaterial {
  const mat = new MeshBasicNodeMaterial({
    side: srcMat.side,
    fog: false,
    toneMapped: false,
  });

  const hemi = normalWorld.y.mul(0.5).add(0.5);
  const shade = mix(float(0.62), float(1.12), hemi);
  const uTint = uniform(srcMat.color.clone());

  if (srcMat.map) {
    const tex = texture(srcMat.map);
    mat.colorNode = max(tex.rgb.mul(uTint).mul(shade), vec3(0.03, 0.03, 0.03));
    if (srcMat.alphaTest > 0) {
      mat.alphaTest = srcMat.alphaTest;
      mat.opacityNode = tex.a;
    }
  } else {
    mat.colorNode = max(uTint.mul(shade), vec3(0.03, 0.03, 0.03));
  }

  return mat;
}

/**
 * Nướng 8 góc nhìn 360° của cây trong 1 lượt render duy nhất (lưới 4x2),
 * tránh hoàn toàn lỗi setViewport/setScissor và clearAlpha trên WebGPURenderer.
 */
export function bakeTreeImpostor(
  renderer: GameRenderer,
  parts: ImpostorSourcePart[],
  ditherUniforms: DitherFadeUniforms | null = null,
): BakedTreeImpostor | null {
  if (parts.length === 0) return null;

  const bounds = new THREE.Box3();
  for (const p of parts) {
    if (!p.geometry.boundingBox) p.geometry.computeBoundingBox();
    if (p.geometry.boundingBox) bounds.union(p.geometry.boundingBox);
  }
  if (bounds.isEmpty()) return null;

  const radiusXZ =
    Math.max(
      0.25,
      Math.abs(bounds.min.x),
      Math.abs(bounds.max.x),
      Math.abs(bounds.min.z),
      Math.abs(bounds.max.z),
    ) * 1.06;
  const minY = Math.min(0, bounds.min.y);
  const maxY = Math.max(minY + 0.5, bounds.max.y);
  const treeH = maxY - minY;
  const cellW = radiusXZ * 2.12;
  const cellH = treeH * 1.06;
  const padY = (cellH - treeH) * 0.5;
  const centerY = (minY + maxY) * 0.5;

  const bakeScene = new THREE.Scene();
  const bakeMats = parts.map((p) => createBakePartMaterial(p.material));

  for (let i = 0; i < SLICE_COUNT; i++) {
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    const cellGroup = new THREE.Group();
    cellGroup.position.set(
      (col - 1.5) * cellW,
      (row - 1) * cellH + padY - minY,
      0,
    );
    cellGroup.rotation.y = -(i / SLICE_COUNT) * Math.PI * 2;

    for (let pIdx = 0; pIdx < parts.length; pIdx++) {
      cellGroup.add(new THREE.Mesh(parts[pIdx].geometry, bakeMats[pIdx]));
    }
    bakeScene.add(cellGroup);
  }

  const atlasW = ATLAS_COLS * CELL_SIZE;
  const atlasH = ATLAS_ROWS * CELL_SIZE;
  const rt = new THREE.RenderTarget(atlasW, atlasH, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    generateMipmaps: false,
    depthBuffer: true,
  });
  rt.texture.colorSpace = THREE.LinearSRGBColorSpace;

  const halfW = ATLAS_COLS * cellW * 0.5;
  const halfH = ATLAS_ROWS * cellH * 0.5;
  const cam = new THREE.OrthographicCamera(
    -halfW,
    halfW,
    halfH,
    -halfH,
    0.1,
    radiusXZ * 10 + 10,
  );
  cam.position.set(0, 0, radiusXZ * 4 + 2);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();

  const prevTarget = renderer.getRenderTarget();
  const prevClearColor = new THREE.Color();
  renderer.getClearColor(prevClearColor);
  const prevClearAlpha = renderer.getClearAlpha();
  const prevShadow = renderer.shadowMap.enabled;
  const prevTone = renderer.toneMapping;
  const prevAutoClear = renderer.autoClear;

  renderer.shadowMap.enabled = false;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = true;
  renderer.setRenderTarget(rt);
  renderer.setClearColor(0x000000, 0);
  renderer.render(bakeScene, cam);

  renderer.setRenderTarget(prevTarget);
  renderer.setClearColor(prevClearColor, prevClearAlpha);
  renderer.shadowMap.enabled = prevShadow;
  renderer.toneMapping = prevTone;
  renderer.autoClear = prevAutoClear;

  for (const m of bakeMats) m.dispose();

  // Dựng vật liệu Billboard 8 góc nhìn bằng TSL (cắt sạch nền bằng cả alpha lẫn color-key)
  const uLightTint = uniform(new THREE.Color(1, 1, 1));
  const aPosScale = attribute("aInstPosScale", "vec4");
  const aFwdScaleY = attribute("aInstFwdScaleY", "vec3");
  const instPos = aPosScale.xyz;
  const scaleX = aPosScale.w;
  const instFwd = aFwdScaleY.xy;
  const scaleY = aFwdScaleY.z;
  const worldInstPos = modelPosition.add(instPos);

  const camSource = ditherUniforms ? ditherUniforms.uCamPos : cameraPosition;
  const toCamRaw = vec2(
    camSource.x.sub(worldInstPos.x),
    camSource.z.sub(worldInstPos.z),
  );
  const distToCam = length(toCamRaw);
  const toCam = toCamRaw.div(max(distToCam, float(0.001)));
  const billRight = vec3(toCam.y, float(0.0), toCam.x.negate());

  const instRight = vec2(instFwd.y, instFwd.x.negate());
  const angle = atan(dot(toCam, instRight), dot(toCam, instFwd));
  const normA = fract(angle.div(6.2831853).add(1.0625));
  const slice = floor(normA.mul(8.0));
  const col = mod(slice, 4.0);
  const row = floor(slice.mul(0.25));

  const baseUv = uv();
  const safeU = clamp(baseUv.x, 0.004, 0.996);
  const safeV = clamp(baseUv.y, 0.004, 0.996);
  const atlasV = float(1.0).sub(row.add(safeV).mul(0.5));
  const atlasUv = vec2(col.add(safeU).mul(0.25), atlasV);

  const texSample = texture(rt.texture, atlasUv);
  const maxRgb = max(texSample.r, max(texSample.g, texSample.b));
  const hasTree = maxRgb.greaterThan(0.015);
  let maskAlpha = select(hasTree, texSample.a, float(0.0));
  if (ditherUniforms) {
    const nearFadeIn = createLodFadeMask(
      distToCam,
      ditherUniforms.uNearFadeStart,
      ditherUniforms.uNearFadeEnd,
      true,
    );
    const farFadeOut = createLodFadeMask(
      distToCam,
      ditherUniforms.uFarFadeStart,
      ditherUniforms.uFarFadeEnd,
      false,
    );
    maskAlpha = maskAlpha.mul(nearFadeIn).mul(farFadeOut);
  }

  const material = new MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    alphaTest: 0.42,
    fog: true,
    toneMapped: true,
  });
  material.positionNode = instPos
    .add(billRight.mul(positionLocal.x.mul(scaleX)))
    .add(vec3(float(0.0), positionLocal.y.mul(scaleY), float(0.0)));
  material.colorNode = texSample.rgb.mul(uLightTint);
  material.opacityNode = maskAlpha;
  const baseQuad = new THREE.PlaneGeometry(cellW, cellH);
  baseQuad.translate(0, centerY, 0);

  return {
    width: cellW,
    height: cellH,
    centerY,
    material,
    lightTintUniform: uLightTint,
    ditherUniforms,
    renderTarget: rt,
    baseQuad
  };
}
