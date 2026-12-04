import * as THREE from "three";
import {
  attribute,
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
  smoothstep,
  uniform,
  uv,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial, type Node } from "three/webgpu";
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

/** Tạo đĩa mặt nước chia vòng đồng tâm nằm sẵn trên mặt phẳng XZ (cho map đảo cố định). */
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

function createWaterUniforms() {
  return {
    uTime: uniform(0),
    uStorm: uniform(0),
    uDayFactor: uniform(1),
    uDeepColor: uniform(new THREE.Color(0.03, 0.25, 0.38)),
    uShallowColor: uniform(new THREE.Color(0.08, 0.5, 0.6)),
    uSkyColor: uniform(new THREE.Color(0.56, 0.72, 0.8)),
    uSunColor: uniform(new THREE.Color(1.0, 0.94, 0.85)),
    uSunDir: uniform(new THREE.Vector3(0.4, 0.85, 0.3)),
  };
}

type WaterInternalUniforms = ReturnType<typeof createWaterUniforms>;

interface WaterSurfaceProfile {
  readonly worldX: Node<"float">;
  readonly worldZ: Node<"float">;
  readonly shoreDamp: Node<"float">;
  readonly waterBase: Node<"vec3">;
  readonly foamMask: Node<"float">;
  readonly edgeAlpha: Node<"float">;
  readonly deepMinAlpha: number;
  readonly deepMaxAlpha: number;
}

function buildWaterMaterial(
  buildProfile: (uniforms: WaterInternalUniforms) => WaterSurfaceProfile,
): WaterMaterialBundle {
  const uniforms = createWaterUniforms();
  const {
    uTime,
    uStorm,
    uDayFactor,
    uDeepColor,
    uShallowColor,
    uSkyColor,
    uSunColor,
    uSunDir,
  } = uniforms;

  const profile = buildProfile(uniforms);
  const { worldX, worldZ, shoreDamp, waterBase, foamMask, edgeAlpha } = profile;

  // 1. Sóng mặt nước 2 tầng liên tục theo tọa độ thế giới
  const w1 = sin(worldX.mul(0.28).add(uTime.mul(1.8)));
  const w2 = cos(worldZ.mul(0.32).sub(uTime.mul(1.45)));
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

  // 3. Ánh lấp lánh mặt trời / mặt trăng Blinn-Phong
  const hRaw = uSunDir.add(V);
  const H = hRaw.div(max(length(hRaw), float(0.001)));
  const specPower = pow(max(dot(N, H), float(0.0)), float(64.0));
  const spec = specPower
    .mul(uDayFactor.mul(0.85).add(0.22))
    .mul(float(1.0).sub(uStorm.mul(0.75)));

  const litWater = mix(waterBase, uSkyColor, fresnel).add(uSunColor.mul(spec));
  const foamColor = mix(
    vec3(0.65, 0.8, 0.88),
    vec3(0.95, 0.99, 1.0),
    uDayFactor,
  );
  const baseAlpha = mix(
    float(profile.deepMinAlpha),
    float(profile.deepMaxAlpha),
    fresnel,
  );

  const material = new MeshBasicNodeMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: true,
    toneMapped: true,
  });
  material.positionNode = positionLocal.add(vec3(float(0.0), dy, float(0.0)));
  material.colorNode = mix(litWater, foamColor, clamp(foamMask, 0.0, 0.82));
  material.opacityNode = max(
    baseAlpha.mul(edgeAlpha),
    foamMask.mul(0.68).mul(edgeAlpha),
  );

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

/** NodeMaterial TSL cho mặt nước hồ tròn trên bản đồ đảo cố định. */
export function createTslWaterMaterial(): WaterMaterialBundle {
  return buildWaterMaterial(({ uTime, uDeepColor, uShallowColor }) => {
    const rNorm = clamp(length(uv().sub(vec2(0.5, 0.5))).mul(2.0), 0.0, 1.0);
    const worldX = positionWorld.x.add(floatingOrigin.uOriginOffset.x);
    const worldZ = positionWorld.z.add(floatingOrigin.uOriginOffset.y);
    const shoreDamp = float(1.0).sub(
      clamp(rNorm.sub(0.82).div(0.18), 0.0, 1.0),
    );
    const waterBase = mix(uDeepColor, uShallowColor, pow(rNorm, float(1.6)));
    const foamWave = sin(
      rNorm.mul(26.0).sub(uTime.mul(2.6)).add(worldX.mul(0.35)),
    )
      .mul(0.5)
      .add(0.5);
    const shoreBand = clamp(rNorm.sub(0.83).div(0.14), 0.0, 1.0);
    const outerFade = float(1.0).sub(
      clamp(rNorm.sub(0.95).div(0.05), 0.0, 1.0),
    );
    return {
      worldX,
      worldZ,
      shoreDamp,
      waterBase,
      foamMask: shoreBand
        .mul(outerFade)
        .mul(float(0.35).add(foamWave.mul(0.65))),
      edgeAlpha: float(1.0).sub(clamp(rNorm.sub(0.92).div(0.08), 0.0, 1.0)),
      deepMinAlpha: 0.82,
      deepMaxAlpha: 0.94,
    };
  });
}

/**
 * NodeMaterial TSL cho Water Chunk vô hạn: nối sóng liên tục qua biên chunk 64m bằng `uOriginOffset`
 * và vẽ sắc độ nông/sâu + bọt ven bờ động dựa trên attribute `aWaterDepth = waterLevel - terrainY`.
 */
export function createInfiniteWaterMaterial(
  uOriginOffset: typeof floatingOrigin.uOriginOffset = floatingOrigin.uOriginOffset,
): WaterMaterialBundle {
  return buildWaterMaterial(({ uTime, uDeepColor, uShallowColor }) => {
    const worldX = positionWorld.x.add(uOriginOffset.x);
    const worldZ = positionWorld.z.add(uOriginOffset.y);
    const depth = max(attribute("aWaterDepth", "float"), float(0.0));

    const shoreDamp = smoothstep(0.0, 0.6, depth);
    const depthT = smoothstep(0.8, 3.5, depth);
    const waterBase = mix(uShallowColor, uDeepColor, depthT);

    const foamIn = smoothstep(0.01, 0.14, depth);
    const foamOut = float(1.0).sub(smoothstep(0.3, 0.75, depth));
    const foamWave = sin(
      depth.mul(16.0).sub(uTime.mul(2.8)).add(worldX.mul(0.28)).add(worldZ.mul(0.22)),
    )
      .mul(0.5)
      .add(0.5);

    return {
      worldX,
      worldZ,
      shoreDamp,
      waterBase,
      foamMask: foamIn
        .mul(foamOut)
        .mul(float(0.35).add(foamWave.mul(0.65))),
      edgeAlpha: smoothstep(0.02, 0.55, depth),
      deepMinAlpha: 0.86,
      deepMaxAlpha: 0.95,
    };
  });
}
