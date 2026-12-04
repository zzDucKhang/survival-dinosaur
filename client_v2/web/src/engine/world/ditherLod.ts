import * as THREE from "three";
import {
  abs,
  clamp,
  float,
  floor,
  max,
  mod,
  screenCoordinate,
  select,
  uniform,
} from "three/tsl";
import type { Node } from "three/webgpu";

export function createDitherFadeUniforms(
  nearStart = 121,
  nearEnd = 135,
  farStart = 290,
  farEnd = 310,
) {
  return {
    uCamPos: uniform(new THREE.Vector3()),
    uNearFadeStart: uniform(nearStart),
    uNearFadeEnd: uniform(nearEnd),
    uFarFadeStart: uniform(farStart),
    uFarFadeEnd: uniform(farEnd),
  };
}

export type DitherFadeUniforms = ReturnType<typeof createDitherFadeUniforms>;

/**
 * Ma trận ngưỡng Bayer 4×4 thuần toán học theo tọa độ pixel màn hình `screenCoordinate.xy`.
 * Trả giá trị trong `[0.03125 .. 0.96875]` không dùng texture ngoài, đồng nhất WebGPU & WebGL2.
 */
export function bayer4x4Threshold(): Node<"float"> {
  const px = floor(mod(screenCoordinate.x, 4.0));
  const py = floor(mod(screenCoordinate.y, 4.0));
  const x1 = floor(px.mul(0.5));
  const x0 = mod(px, 2.0);
  const y1 = floor(py.mul(0.5));
  const y0 = mod(py, 2.0);
  const b32 = abs(x0.sub(y0)).mul(8.0).add(y0.mul(4.0));
  const b10 = abs(x1.sub(y1)).mul(2.0).add(y1);
  return b32.add(b10).add(0.5).div(16.0);
}

/**
 * Trả hệ số cắt `1.0` hoặc `0.0` (tương thích `alphaTest: 0.42`) để cross-fade LOD mượt mà.
 * - `invert = false`: rõ ở gần (`dist <= start`) -> mờ dần hết khi `dist >= end`.
 * - `invert = true`: ẩn ở gần (`dist <= start`) -> hiện dần đầy đủ khi `dist >= end`.
 */
export function createLodFadeMask(
  distToCam: Node<"float">,
  uFadeStart: Node<"float">,
  uFadeEnd: Node<"float">,
  invert: boolean,
): Node<"float"> {
  const span = max(uFadeEnd.sub(uFadeStart), float(0.001));
  const t = clamp(distToCam.sub(uFadeStart).div(span), 0.0, 1.0);
  const alpha01 = invert ? t : float(1.0).sub(t);
  return select(alpha01.greaterThan(bayer4x4Threshold()), float(1.0), float(0.0));
}
