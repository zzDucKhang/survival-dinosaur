import * as THREE from "three";
import { clamp, cos, float, mix, sin, smoothstep, uniform } from "three/tsl";
import type { Node } from "three/webgpu";
import type { WeatherType } from "../../types";
import { floatingOrigin } from "../floatingOrigin";

export function createCloudShadowUniforms() {
  return {
    uTime: uniform(0),
    uWindDir: uniform(new THREE.Vector2(0.82, 0.57).normalize()),
    uCloudCover: uniform(0.22),
    uDayFactor: uniform(1),
    uOriginOffset: floatingOrigin.uOriginOffset,
  };
}

export type CloudShadowUniforms = ReturnType<typeof createCloudShadowUniforms>;

function weatherCloudCover(weather: WeatherType): number {
  switch (weather) {
    case "storm":
      return 0.62;
    case "rain":
      return 0.45;
    case "fog":
      return 0.30;
    default:
      return 0.22;
  }
}

/** Cập nhật uniform mây trôi mỗi frame theo thời gian, thời tiết và tỷ lệ ban ngày. */
export function updateCloudShadows(
  uniforms: CloudShadowUniforms,
  elapsed: number,
  weather: WeatherType,
  dayFactor: number,
  dt = 1 / 60,
): void {
  const targetCover = weatherCloudCover(weather);
  const blend = Math.min(1, Math.max(0.01, dt * 2.5));
  uniforms.uCloudCover.value += (targetCover - uniforms.uCloudCover.value) * blend;
  uniforms.uTime.value = elapsed;
  uniforms.uDayFactor.value = Math.max(0, Math.min(1, dayFactor));
}

/**
 * Sinh hệ số ánh sáng bóng mây hữu cơ trong khoảng [1 - strength, 1] từ worldXZ (m),
 * đồng bộ cho cả địa hình và cỏ tương tác mà không gây lặp lưới cứng.
 */
export function computeCloudShadowFactor(
  worldXZ: Node<"vec2">,
  uniforms: CloudShadowUniforms,
): Node<"float"> {
  const macroPos = worldXZ.sub(uniforms.uWindDir.mul(uniforms.uTime.mul(2.4)));
  const a1 = macroPos.x.mul(0.045).add(macroPos.y.mul(0.021));
  const b1 = macroPos.x.mul(-0.019).add(macroPos.y.mul(0.043));
  const c1 = macroPos.x.mul(0.032).sub(macroPos.y.mul(0.031)).add(1.7);
  const macroWave = sin(a1)
    .mul(cos(b1))
    .add(sin(c1).mul(0.55))
    .div(1.55)
    .mul(0.5)
    .add(0.5);

  const detailPos = worldXZ.sub(uniforms.uWindDir.mul(uniforms.uTime.mul(3.6)));
  const a2 = detailPos.x.mul(0.094).sub(detailPos.y.mul(0.037)).add(2.4);
  const b2 = detailPos.x.mul(0.041).add(detailPos.y.mul(0.088)).sub(0.9);
  const detailWave = sin(a2).mul(0.5).add(cos(b2).mul(0.5)).mul(0.5).add(0.5);

  const density = macroWave.mul(0.66).add(detailWave.mul(0.34));
  const edgeLo = float(0.36).sub(uniforms.uCloudCover.mul(0.24));
  const edgeHi = float(0.76).sub(uniforms.uCloudCover.mul(0.16));
  const cloudMask = smoothstep(edgeLo, edgeHi, density);

  const strength = clamp(
    uniforms.uCloudCover.mul(uniforms.uDayFactor).mul(0.48),
    0.0,
    0.48,
  );
  return mix(float(1.0), float(1.0).sub(strength), cloudMask);
}
