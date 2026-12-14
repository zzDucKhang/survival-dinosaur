import * as THREE from "three";
import {
  atan,
  cameraPosition,
  clamp,
  dot,
  float,
  floor,
  fract,
  fwidth,
  instanceIndex,
  length,
  max,
  normalLocal,
  positionLocal,
  select,
  storage,
  texture,
  transformNormalToView,
  uint,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
mod,
} from "three/tsl";
import {
  MeshBasicNodeMaterial,
  MeshLambertNodeMaterial,
  type StorageBufferAttribute,
} from "three/webgpu";
import type { BakedTreeImpostor, PropMaterialSource } from "./treeImpostorBaker";

/** Tạo MeshLambertNodeMaterial cho vật thể GPU-Driven (Near đá/cây/bụi, Far đá). */
export function createGpuPropLambertMaterial(
  srcMat: PropMaterialSource,
  matricesAttr: StorageBufferAttribute,
  matrixVec4Count: number,
  visibleIndicesAttr: StorageBufferAttribute,
  capacity: number,
): MeshLambertNodeMaterial {
  const matStore = storage(matricesAttr, "vec4", matrixVec4Count).toReadOnly();
  const idxStore = storage(visibleIndicesAttr, "uint", capacity).toReadOnly();

  const srcIdx = idxStore.element(instanceIndex);
  const base = srcIdx.mul(uint(4));
  const c0 = matStore.element(base);
  const c1 = matStore.element(base.add(uint(1)));
  const c2 = matStore.element(base.add(uint(2)));
  const c3 = matStore.element(base.add(uint(3)));

  const worldPos = c0.xyz
    .mul(positionLocal.x)
    .add(c1.xyz.mul(positionLocal.y))
    .add(c2.xyz.mul(positionLocal.z))
    .add(c3.xyz);

  // Nghịch đảo chuyển vị cho pháp tuyến khi đá bị co giãn không đồng đều (rx != ry != rz)
  const sx2 = max(dot(c0.xyz, c0.xyz), float(1e-5));
  const sy2 = max(dot(c1.xyz, c1.xyz), float(1e-5));
  const sz2 = max(dot(c2.xyz, c2.xyz), float(1e-5));
  const worldNormal = c0.xyz
    .mul(normalLocal.x.div(sx2))
    .add(c1.xyz.mul(normalLocal.y.div(sy2)))
    .add(c2.xyz.mul(normalLocal.z.div(sz2)))
    .normalize();

  const leafCutoff = srcMat.alphaTest > 0 ? Math.min(srcMat.alphaTest, 0.27) : 0;
  const mat = new MeshLambertNodeMaterial({
    color: srcMat.color.clone(),
    map: srcMat.map,
    side: srcMat.side,
    alphaTest: leafCutoff,
    transparent: false,
    fog: true,
    toneMapped: true,
  });
  if (srcMat.map && leafCutoff > 0) {
    const texA = texture(srcMat.map).a;
    mat.opacityNode = clamp(texA.add(fwidth(texA).mul(0.55)), 0.0, 1.0);
  }
  mat.positionNode = worldPos;
  mat.normalNode = transformNormalToView(varying(worldNormal)).normalize();
  return mat;
}

export interface GpuImpostorMaterialBundle {
  readonly material: MeshBasicNodeMaterial;
  readonly lightTintUniform: { value: THREE.Color };
}

/** Tạo vật liệu TSL Tree Impostor 8 góc nhìn đọc trực tiếp từ StorageBuffer đã lọc trên GPU. */
export function createGpuImpostorMaterial(
  impostor: BakedTreeImpostor,
  matricesAttr: StorageBufferAttribute,
  matrixVec4Count: number,
  visibleIndicesAttr: StorageBufferAttribute,
  capacity: number,
): GpuImpostorMaterialBundle {
  const matStore = storage(matricesAttr, "vec4", matrixVec4Count).toReadOnly();
  const idxStore = storage(visibleIndicesAttr, "uint", capacity).toReadOnly();
  const uLightTint = uniform(new THREE.Color(1, 1, 1));

  const srcIdx = idxStore.element(instanceIndex);
  const base = srcIdx.mul(uint(4));
  const c0 = matStore.element(base);
  const c1 = matStore.element(base.add(uint(1)));
  const c2 = matStore.element(base.add(uint(2)));
  const c3 = matStore.element(base.add(uint(3)));

  const instPos = c3.xyz;
  const scaleX = max(length(c0.xyz), float(0.001));
  const scaleY = max(length(c1.xyz), float(0.001));
  const fwdRaw = vec2(c2.x, c2.z);
  const instFwd = fwdRaw.div(max(length(fwdRaw), float(0.001)));

  const toCamRaw = vec2(
    cameraPosition.x.sub(instPos.x),
    cameraPosition.z.sub(instPos.z),
  );
  const toCam = toCamRaw.div(max(length(toCamRaw), float(0.001)));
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
  const vAtlasUv = varying(vec2(col.add(safeU).mul(0.25), atlasV));

  const texSample = texture(impostor.renderTarget.texture, vAtlasUv);
  const maxRgb = max(texSample.r, max(texSample.g, texSample.b));
  const maskAlpha = select(maxRgb.greaterThan(0.015), texSample.a, float(0.0));

  const material = new MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    alphaTest: 0.25,
    fog: true,
    toneMapped: true,
  });
  material.positionNode = instPos
    .add(billRight.mul(positionLocal.x.mul(scaleX)))
    .add(vec3(float(0.0), positionLocal.y.mul(scaleY), float(0.0)));
  material.colorNode = texSample.rgb.mul(uLightTint);
  material.opacityNode = maskAlpha;

  return { material, lightTintUniform: uLightTint };
}
