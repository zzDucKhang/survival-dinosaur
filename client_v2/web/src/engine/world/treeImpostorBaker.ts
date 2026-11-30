import * as THREE from "three";
import {
  atan,
  attribute,
  cameraPosition,
  dot,
  float,
  floor,
  fract,
  length,
  max,
  mod,
  positionLocal,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import type { GameRenderer } from "../rendererFactory";

export interface ImpostorSourcePart {
  geometry: THREE.BufferGeometry;
  material: THREE.MeshLambertMaterial;
}

export interface BakedTreeImpostor {
  readonly width: number;
  readonly height: number;
  readonly material: MeshBasicNodeMaterial;
  readonly lightTintUniform: { value: THREE.Color };
  readonly renderTarget: THREE.RenderTarget;
}

const ATLAS_COLS = 4;
const ATLAS_ROWS = 2;
const SLICE_COUNT = ATLAS_COLS * ATLAS_ROWS;
const CELL_SIZE = 256;

/**
 * Tạo Mesh Impostor tĩnh cho 1 chunk rừng: chỉ lưu 7 float/cây (pos+scaleX, fwdXZ+scaleY)
 * thay vì 16 float ma trận 4x4, hoạt động đồng nhất trên cả WebGPU và WebGL2.
 */
export function createImpostorChunkMesh(
  impostor: BakedTreeImpostor,
  count: number,
  matrices: Float32Array,
  box: THREE.Box3,
  sphere: THREE.Sphere,
): THREE.Mesh {
  const baseQuad = new THREE.PlaneGeometry(impostor.width, impostor.height);
  baseQuad.translate(0, impostor.height * 0.5, 0);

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
    const sy = Math.hypot(matrices[o + 4], matrices[o + 5], matrices[o + 6]) || 1;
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

/**
 * Chụp 8 góc nhìn thực tế của model cây .glb vào Atlas 1024x512 và dựng vật liệu TSL Billboard 2 tam giác.
 */
export function bakeTreeImpostor(
  renderer: GameRenderer,
  parts: ImpostorSourcePart[],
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
  const heightY = Math.max(0.5, bounds.max.y) * 1.03;
  const halfH = heightY * 0.5;

  const bakeScene = new THREE.Scene();
  bakeScene.add(new THREE.AmbientLight(0xffffff, 0.85));
  bakeScene.add(new THREE.HemisphereLight(0xffffff, 0x7c8f78, 1.25));

  const tempMats: THREE.MeshLambertMaterial[] = [];
  for (const p of parts) {
    const cleanMat = new THREE.MeshLambertMaterial({
      color: p.material.color.clone(),
      map: p.material.map,
      alphaTest: p.material.alphaTest,
      side: p.material.side,
    });
    tempMats.push(cleanMat);
    bakeScene.add(new THREE.Mesh(p.geometry, cleanMat));
  }

  const rt = new THREE.RenderTarget(ATLAS_COLS * CELL_SIZE, ATLAS_ROWS * CELL_SIZE, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    generateMipmaps: false,
    depthBuffer: true,
  });
  rt.texture.colorSpace = THREE.LinearSRGBColorSpace;

  const cam = new THREE.OrthographicCamera(
    -radiusXZ,
    radiusXZ,
    halfH,
    -halfH,
    0.1,
    radiusXZ * 8 + heightY,
  );
  const camDist = radiusXZ * 3.2;

  const prevTarget = renderer.getRenderTarget();
  const prevClearColor = new THREE.Color();
  renderer.getClearColor(prevClearColor);
  const prevClearAlpha = renderer.getClearAlpha();
  const prevShadow = renderer.shadowMap.enabled;
  const prevTone = renderer.toneMapping;
  const prevAutoClear = renderer.autoClear;

  renderer.shadowMap.enabled = false;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = false;
  renderer.setRenderTarget(rt);
  renderer.setScissorTest(false);
  renderer.setClearColor(0x000000, 0);
  renderer.clear(true, true, false);
  renderer.setScissorTest(true);

  for (let i = 0; i < SLICE_COUNT; i++) {
    const col = i % ATLAS_COLS;
    const row = Math.floor(i / ATLAS_COLS);
    const angle = (i / SLICE_COUNT) * Math.PI * 2;
    cam.position.set(Math.sin(angle) * camDist, halfH, Math.cos(angle) * camDist);
    cam.lookAt(0, halfH, 0);
    cam.updateMatrixWorld();

    renderer.setViewport(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    renderer.setScissor(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
    renderer.render(bakeScene, cam);
  }

  renderer.setScissorTest(false);
  renderer.setRenderTarget(prevTarget);
  renderer.setClearColor(prevClearColor, prevClearAlpha);
  renderer.shadowMap.enabled = prevShadow;
  renderer.toneMapping = prevTone;
  renderer.autoClear = prevAutoClear;

  for (const m of tempMats) m.dispose();

  // Dựng shader Billboard 8 góc nhìn bằng TSL (tự ăn scene.fog, ACES toneMapping và sRGB)
  const uLightTint = uniform(new THREE.Color(1, 1, 1));
  const aPosScale = attribute("aInstPosScale", "vec4");
  const aFwdScaleY = attribute("aInstFwdScaleY", "vec3");
  const instPos = aPosScale.xyz;
  const scaleX = aPosScale.w;
  const instFwd = aFwdScaleY.xy;
  const scaleY = aFwdScaleY.z;

  const toCamRaw = vec2(cameraPosition.x.sub(instPos.x), cameraPosition.z.sub(instPos.z));
  const toCam = toCamRaw.div(max(length(toCamRaw), float(0.001)));
  const billRight = vec3(toCam.y, float(0.0), toCam.x.negate());

  const instRight = vec2(instFwd.y, instFwd.x.negate());
  const angle = atan(dot(toCam, instRight), dot(toCam, instFwd));
  const normA = fract(angle.div(6.2831853).add(1.0625));
  const slice = floor(normA.mul(8.0));
  const col = mod(slice, 4.0);
  const row = floor(slice.mul(0.25));
  const baseUv = uv();
  const atlasUv = vec2(col.add(baseUv.x).mul(0.25), row.add(baseUv.y).mul(0.5));

  const texSample = texture(rt.texture, atlasUv);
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
  material.opacityNode = texSample.a;

  return {
    width: radiusXZ * 2,
    height: heightY,
    material,
    lightTintUniform: uLightTint,
    renderTarget: rt,
  };
}