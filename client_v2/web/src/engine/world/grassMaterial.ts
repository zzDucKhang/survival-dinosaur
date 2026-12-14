import * as THREE from "three";
import {
  attribute,
  clamp,
  cos,
  float,
  length,
  max,
  mix,
  positionLocal,
  sin,
  smoothstep,
  uniform,
  uv,
  varying,
  vec2,
  vec3,
} from "three/tsl";
import { MeshBasicNodeMaterial, type Node } from "three/webgpu";
import {
  type CloudShadowUniforms,
  computeCloudShadowFactor,
  createCloudShadowUniforms,
} from "./cloudShadows";

export const MAX_GRASS_TRAMPLERS = 5;

export interface GrassMaterialBundle {
  readonly material: MeshBasicNodeMaterial;
  readonly uTime: { value: number };
  readonly uWindStrength: { value: number };
  readonly uWindSpeed: { value: number };
  readonly uFocusPos: { value: THREE.Vector3 };
  readonly uLightTint: { value: THREE.Color };
  readonly uTramplers: ReadonlyArray<{ value: THREE.Vector4 }>;
}

/** Tạo cụm cỏ 2 lá bắt chéo (6 tam giác/cụm, không cần alphaTest -> 0% alpha overdraw). */
export function createGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const blades = [
    { angle: 0, height: 1.0, lean: 0.14, width: 0.16 },
    { angle: 1.08, height: 0.86, lean: -0.12, width: 0.14 },
  ];

  let baseVert = 0;
  for (const b of blades) {
    const c = Math.cos(b.angle);
    const s = Math.sin(b.angle);
    const hw = b.width * 0.5;
    const mw = hw * 0.62;
    const midY = b.height * 0.54;
    const midZ = b.lean * 0.42;

    const pts: Array<[number, number, number, number]> = [
      [-hw, 0, 0, 0],
      [hw, 0, 0, 0],
      [-mw, midY, midZ, 0.55],
      [mw, midY, midZ, 0.55],
      [0, b.height, b.lean, 1.0],
    ];

    for (const [lx, ly, lz, v] of pts) {
      positions.push(lx * c - lz * s, ly, lx * s + lz * c);
      uvs.push(0.5, v);
    }

    indices.push(
      baseVert,
      baseVert + 1,
      baseVert + 2,
      baseVert + 1,
      baseVert + 3,
      baseVert + 2,
      baseVert + 2,
      baseVert + 3,
      baseVert + 4,
    );
    baseVert += 5;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}

/** Tạo NodeMaterial TSL cho cỏ: tự uốn theo gió/bão, đồng bộ bóng mây và rẽ lối khi khủng long đi qua (WebGPU & WebGL2). */
export function createInteractiveGrassMaterial(
  cloudUniforms: CloudShadowUniforms = createCloudShadowUniforms(),
): GrassMaterialBundle {
  const uTime = uniform(0);
  const uWindStrength = uniform(0.13);
  const uWindSpeed = uniform(1.15);
  const uFocusPos = uniform(new THREE.Vector3());
  const uLightTint = uniform(new THREE.Color(1, 1, 1));
  const uTramplers = Array.from({ length: MAX_GRASS_TRAMPLERS }, () =>
    uniform(new THREE.Vector4(0, -999, 0, 0.001)),
  );

  // aGrassPos = (worldX, worldY, worldZ, scale), aGrassMeta = (yaw, tint01, visible01)
  const aPos = attribute("aGrassPos", "vec4");
  const aMeta = attribute("aGrassMeta", "vec3");
  const instPos = aPos.xyz;
  const h = uv().y;
  const bend = h.mul(h);

  // Làm mượt rìa 25m -> 31.5m để cỏ mọc lên êm ái, không bị bật đột ngột
  const distToFocus = length(
    vec2(instPos.x.sub(uFocusPos.x), instPos.z.sub(uFocusPos.z)),
  );
  const edgeT = clamp(distToFocus.sub(25.0).div(6.5), 0.0, 1.0);
  const edgeFade = float(1.0).sub(
    edgeT.mul(edgeT).mul(float(3.0).sub(edgeT.mul(2.0))),
  );
  const finalScale = aPos.w.mul(aMeta.z).mul(edgeFade);

  // Xoay cụm cỏ quanh trục Y theo góc ngẫu nhiên cố định
  const cosY = cos(aMeta.x);
  const sinY = sin(aMeta.x);
  const rotX = positionLocal.x.mul(cosY).sub(positionLocal.z.mul(sinY));
  const rotZ = positionLocal.x.mul(sinY).add(positionLocal.z.mul(cosY));

  // Tính lực rẽ cỏ & đè rạp từ 5 khủng long gần nhất
  let pushX: Node<"float"> = float(0.0);
  let pushZ: Node<"float"> = float(0.0);
  let flatten: Node<"float"> = float(0.0);

  for (const uDino of uTramplers) {
    const dx = instPos.x.sub(uDino.x);
    const dz = instPos.z.sub(uDino.z);
    const d = length(vec2(dx, dz));
    const rad = max(uDino.w, float(0.001));
    const t = clamp(d.sub(0.15).div(rad), 0.0, 1.0);
    const weight = float(1.0).sub(t.mul(t).mul(float(3.0).sub(t.mul(2.0))));
    const invD = float(1.0).div(max(d, float(0.08)));

    pushX = pushX.add(dx.mul(invD).mul(weight));
    pushZ = pushZ.add(dz.mul(invD).mul(weight));
    flatten = max(flatten, weight);
  }

  // Sóng gió hai tầng mềm mại & bóng mây dùng chung tọa độ thế giới liên tục qua uOriginOffset
  const worldXZ = vec2(instPos.x, instPos.z).add(cloudUniforms.uOriginOffset);
  const windPhase = uTime
    .mul(uWindSpeed)
    .add(worldXZ.x.mul(0.14))
    .add(worldXZ.y.mul(0.11))
    .add(aMeta.y.mul(0.85));
  const windWave = sin(windPhase)
    .mul(0.75)
    .add(sin(windPhase.mul(1.45)).mul(0.25));
  const windCalm = float(1.0).sub(flatten.mul(0.75));
  const windX = windWave.mul(uWindStrength).mul(bend).mul(windCalm);
  const windZ = windWave.mul(uWindStrength.mul(0.45)).mul(bend).mul(windCalm);

  const tramplePush = finalScale.mul(0.95).mul(h);
  const squashY = float(1.0).sub(flatten.mul(0.72));
  const worldPos = instPos.add(
    vec3(
      rotX.mul(finalScale).add(windX).add(pushX.mul(tramplePush)),
      positionLocal.y.mul(finalScale).mul(squashY),
      rotZ.mul(finalScale).add(windZ).add(pushZ.mul(tramplePush)),
    ),
  );

  // Gradient AO + nhuộm nhẹ theo độ cao/ẩm để hòa tự nhiên với mặt đất & bóng mây
  const elevT = smoothstep(2.0, 14.0, instPos.y);
  const rootColor = mix(
    vec3(0.09, 0.19, 0.08),
    vec3(0.14, 0.22, 0.10),
    elevT,
  );
  const tipLow = mix(vec3(0.26, 0.46, 0.17), vec3(0.36, 0.52, 0.20), aMeta.y);
  const tipHigh = mix(vec3(0.36, 0.49, 0.18), vec3(0.49, 0.57, 0.23), aMeta.y);
  const tipColor = mix(tipLow, tipHigh, elevT);
  const cloudShadow = varying(computeCloudShadowFactor(worldXZ, cloudUniforms));

  const material = new MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    fog: true,
    toneMapped: true,
  });
  material.positionNode = worldPos;
  material.colorNode = mix(rootColor, tipColor, h).mul(uLightTint).mul(cloudShadow);

  return {
    material,
    uTime,
    uWindStrength,
    uWindSpeed,
    uFocusPos,
    uLightTint,
    uTramplers,
  };
}

export interface FarGrassMaterialBundle {
  readonly material: MeshBasicNodeMaterial;
  readonly uTime: { value: number };
  readonly uWindStrength: { value: number };
  readonly uWindSpeed: { value: number };
  readonly uFocusPos: { value: THREE.Vector3 };
  readonly uOuterCenter: { value: THREE.Vector3 };
  readonly uInnerFadeStart: { value: number };
  readonly uInnerFadeEnd: { value: number };
  readonly uOuterFadeStart: { value: number };
  readonly uOuterFadeEnd: { value: number };
  readonly uLightTint: { value: THREE.Color };
}

/** Tạo cụm cỏ vành ngoài siêu nhẹ chỉ 2 tam giác (2 lá đặt chéo ~65°, không cần alphaTest). */
export function createFarGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const blades = [
    { angle: 0, height: 1.0, lean: 0.12, width: 0.38 },
    { angle: 1.1345, height: 0.92, lean: -0.1, width: 0.38 },
  ];

  let baseVert = 0;
  for (const b of blades) {
    const c = Math.cos(b.angle);
    const s = Math.sin(b.angle);
    const hw = b.width * 0.5;
    const pts: Array<[number, number, number, number]> = [
      [-hw, 0, 0, 0],
      [hw, 0, 0, 0],
      [0, b.height, b.lean, 1.0],
    ];
    for (const [lx, ly, lz, v] of pts) {
      positions.push(lx * c - lz * s, ly, lx * s + lz * c);
      uvs.push(0.5, v);
    }
    indices.push(baseVert, baseVert + 1, baseVert + 2);
    baseVert += 3;
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}

/** Tạo NodeMaterial TSL cho vành cỏ xa: bỏ vòng lặp uTramplers, hỗ trợ 2 đầu smoothstep fade & hòa màu mặt đất. */
export function createFarGrassMaterial(
  cloudUniforms: CloudShadowUniforms = createCloudShadowUniforms(),
): FarGrassMaterialBundle {
  const uTime = uniform(0);
  const uWindStrength = uniform(0.13);
  const uWindSpeed = uniform(1.15);
  const uFocusPos = uniform(new THREE.Vector3());
  const uOuterCenter = uniform(new THREE.Vector3());
  const uInnerFadeStart = uniform(19.0);
  const uInnerFadeEnd = uniform(27.0);
  const uOuterFadeStart = uniform(38.0);
  const uOuterFadeEnd = uniform(58.0);
  const uLightTint = uniform(new THREE.Color(1, 1, 1));

  const aPos = attribute("aGrassPos", "vec4");
  const aMeta = attribute("aGrassMeta", "vec3");
  const instPos = aPos.xyz;
  const h = uv().y;
  const bend = h.mul(h);

  const distToFocus = length(
    vec2(instPos.x.sub(uFocusPos.x), instPos.z.sub(uFocusPos.z)),
  );
  const distToOuterCenter = length(
    vec2(instPos.x.sub(uOuterCenter.x), instPos.z.sub(uOuterCenter.z)),
  );
  const innerFade = smoothstep(uInnerFadeStart, uInnerFadeEnd, distToFocus);
  const outerFade = float(1.0).sub(
    smoothstep(uOuterFadeStart, uOuterFadeEnd, distToOuterCenter),
  );
  const finalScale = aPos.w.mul(aMeta.z).mul(innerFade).mul(outerFade);

  const cosY = cos(aMeta.x);
  const sinY = sin(aMeta.x);
  const rotX = positionLocal.x.mul(cosY).sub(positionLocal.z.mul(sinY));
  const rotZ = positionLocal.x.mul(sinY).add(positionLocal.z.mul(cosY));

  const worldXZ = vec2(instPos.x, instPos.z).add(cloudUniforms.uOriginOffset);
  const windPhase = uTime
    .mul(uWindSpeed)
    .add(worldXZ.x.mul(0.14))
    .add(worldXZ.y.mul(0.11))
    .add(aMeta.y.mul(0.85));
  const windWave = sin(windPhase);
  const windX = windWave.mul(uWindStrength).mul(bend);
  const windZ = windWave.mul(uWindStrength.mul(0.45)).mul(bend);

  const worldPos = instPos.add(
    vec3(
      rotX.mul(finalScale).add(windX),
      positionLocal.y.mul(finalScale),
      rotZ.mul(finalScale).add(windZ),
    ),
  );

  const elevT = smoothstep(2.0, 14.0, instPos.y);
  const rootColor = mix(
    vec3(0.09, 0.19, 0.08),
    vec3(0.14, 0.22, 0.10),
    elevT,
  );
  const tipLow = mix(vec3(0.26, 0.46, 0.17), vec3(0.36, 0.52, 0.20), aMeta.y);
  const tipHigh = mix(vec3(0.36, 0.49, 0.18), vec3(0.49, 0.57, 0.23), aMeta.y);
  const tipColor = mix(tipLow, tipHigh, elevT);
  const baseGrassColor = mix(rootColor, tipColor, h);
  const terrainGrassTint = vec3(0.36, 0.54, 0.25);
  const farBlendT = smoothstep(float(45.0), float(110.0), distToFocus).mul(0.75);
  const blendedColor = mix(baseGrassColor, terrainGrassTint, farBlendT);
  const cloudShadow = varying(computeCloudShadowFactor(worldXZ, cloudUniforms));

  const material = new MeshBasicNodeMaterial({
    side: THREE.DoubleSide,
    fog: true,
    toneMapped: true,
  });
  material.positionNode = worldPos;
  material.colorNode = blendedColor.mul(uLightTint).mul(cloudShadow);

  return {
    material,
    uTime,
    uWindStrength,
    uWindSpeed,
    uFocusPos,
    uOuterCenter,
    uInnerFadeStart,
    uInnerFadeEnd,
    uOuterFadeStart,
    uOuterFadeEnd,
    uLightTint,
  };
}