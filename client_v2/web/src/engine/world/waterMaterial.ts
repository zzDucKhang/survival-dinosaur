import * as THREE from "three";
import {
  cameraPosition,
  clamp,
  cos,
  dot,
  float,
  length,
  max,
  mix,
  positionLocal,
  positionWorld,
  pow,
  sin,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial } from "three/webgpu";
import { floatingOrigin } from "../floatingOrigin";

export interface WaterMaterialBundle {
  readonly material: MeshBasicNodeMaterial;
  readonly uTime: { value: number };
  readonly uStorm: { value: number };
  readonly uDayFactor: { value: number };
  readonly uDeepColor: { value: THREE.Color };
  readonly uShallowColor: { value: THREE.Color };
  readonly uSkyColor: { value: THREE.Color };
  readonly uSunColor: { value: THREE.Color };
  readonly uSunDir: { value: THREE.Vector3 };
}

/** Tạo đĩa mặt nước chia vòng đồng tâm nằm sẵn trên mặt phẳng XZ (hỗ trợ sóng đỉnh mượt). */
export function createWaterDiscGeometry(
  radius: number,
  radialSegs = 40,
  rings = 8,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const rad = t * radius;
    for (let s = 0; s <= radialSegs; s++) {
      const a = (s / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      positions.push(ca * rad, 0, sa * rad);
      uvs.push(0.5 + ca * t * 0.5, 0.5 + sa * t * 0.5);
    }
  }

  const stride = radialSegs + 1;
  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * stride + s;
      const b = (r + 1) * stride + s;
      const c = (r + 1) * stride + s + 1;
      const d = r * stride + s + 1;
      indices.push(a, d, b, b, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeBoundingSphere();
  geom.computeBoundingBox();
  return geom;
}

/** Tạo NodeMaterial TSL cho mặt nước: sóng 2 tầng, phản chiếu Fresnel, ánh nắng & bọt ven bờ động. */
export function createTslWaterMaterial(): WaterMaterialBundle {
  const uTime = uniform(0);
  const uStorm = uniform(0);
  const uDayFactor = uniform(1);
  const uDeepColor = uniform(new THREE.Color(0.03, 0.25, 0.38));
  const uShallowColor = uniform(new THREE.Color(0.08, 0.5, 0.6));
  const uSkyColor = uniform(new THREE.Color(0.56, 0.72, 0.8));
  const uSunColor = uniform(new THREE.Color(1.0, 0.94, 0.85));
  const uSunDir = uniform(new THREE.Vector3(0.4, 0.85, 0.3));

  const rNorm = clamp(length(uv().sub(vec2(0.5, 0.5))).mul(2.0), 0.0, 1.0);
  const worldX = positionWorld.x.add(floatingOrigin.uOriginOffset.x);
  const worldZ = positionWorld.z.add(floatingOrigin.uOriginOffset.y);

  // 1. Sóng mặt nước 2 chiều (giảm biên độ sát mép bờ để không hở đất)
  const w1 = sin(worldX.mul(0.28).add(uTime.mul(1.8)));
  const w2 = cos(worldZ.mul(0.32).sub(uTime.mul(1.45)));
  const shoreDamp = float(1.0).sub(clamp(rNorm.sub(0.82).div(0.18), 0.0, 1.0));
  const waveAmp = float(0.045).add(uStorm.mul(0.07));
  const dy = w1.add(w2).mul(waveAmp).mul(shoreDamp);

  // 2. Pháp tuyến gợn sóng thủ tục + Phản chiếu bầu trời Fresnel
  const ripScale = float(1.0).add(uStorm.mul(0.9));
  const nx = cos(worldX.mul(0.75).add(uTime.mul(2.2)))
    .mul(0.075)
    .add(sin(worldZ.mul(1.15).sub(uTime.mul(1.7))).mul(0.045))
    .mul(ripScale);
  const nz = sin(worldZ.mul(0.82).add(uTime.mul(1.9)))
    .mul(0.075)
    .add(cos(worldX.mul(1.05).add(uTime.mul(2.4))).mul(0.045))
    .mul(ripScale);
  const nRaw = vec3(nx, float(1.0), nz);
  const N = nRaw.div(max(length(nRaw), float(0.001)));

  const vRaw = cameraPosition.sub(positionWorld);
  const V = vRaw.div(max(length(vRaw), float(0.001)));
  const ndv = clamp(dot(N, V), 0.0, 1.0);
  const fresnel = float(0.06).add(
    float(0.72).mul(pow(float(1.0).sub(ndv), float(3.2))),
  );

  // 3. Ánh lấp lánh mặt trời / mặt trăng trên mặt hồ
  const hRaw = uSunDir.add(V);
  const H = hRaw.div(max(length(hRaw), float(0.001)));
  const specPower = pow(max(dot(N, H), float(0.0)), float(64.0));
  const spec = specPower
    .mul(uDayFactor.mul(0.85).add(0.22))
    .mul(float(1.0).sub(uStorm.mul(0.75)));

  // 4. Sắc nước sâu -> nông & vòng bọt sóng đánh ven bờ
  const waterBase = mix(uDeepColor, uShallowColor, pow(rNorm, float(1.6)));
  const foamWave = sin(
    rNorm.mul(26.0).sub(uTime.mul(2.6)).add(worldX.mul(0.35)),
  )
    .mul(0.5)
    .add(0.5);
  const shoreBand = clamp(rNorm.sub(0.83).div(0.14), 0.0, 1.0);
  const outerFade = float(1.0).sub(clamp(rNorm.sub(0.95).div(0.05), 0.0, 1.0));
  const foamMask = shoreBand
    .mul(outerFade)
    .mul(float(0.35).add(foamWave.mul(0.65)));

  const litWater = mix(waterBase, uSkyColor, fresnel).add(uSunColor.mul(spec));
  const foamColor = mix(vec3(0.65, 0.8, 0.88), vec3(0.95, 0.99, 1.0), uDayFactor);
  const edgeAlpha = float(1.0).sub(clamp(rNorm.sub(0.92).div(0.08), 0.0, 1.0));
  const baseAlpha = mix(float(0.82), float(0.94), fresnel);

  const material = new MeshBasicNodeMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: true,
    toneMapped: true,
  });
  material.positionNode = positionLocal.add(vec3(float(0.0), dy, float(0.0)));
  material.colorNode = mix(litWater, foamColor, clamp(foamMask, 0.0, 0.82));
  material.opacityNode = max(baseAlpha.mul(edgeAlpha), foamMask.mul(0.68));

  return {
    material,
    uTime,
    uStorm,
    uDayFactor,
    uDeepColor,
    uShallowColor,
    uSkyColor,
    uSunColor,
    uSunDir,
  };
}