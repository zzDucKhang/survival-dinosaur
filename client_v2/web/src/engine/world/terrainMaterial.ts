import * as THREE from "three";
import {
  abs,
  attribute,
  clamp,
  cos,
  float,
  max,
  mix,
  normalWorld,
  positionWorld,
  sin,
  smoothstep,
  texture,
  uniform,
  varying,
  vec2,
  vec3,
} from "three/tsl";
import { MeshLambertNodeMaterial, type Node } from "three/webgpu";
import { WORLD_CONFIG } from "../../config/world";
import {
  type CloudShadowUniforms,
  computeCloudShadowFactor,
  createCloudShadowUniforms,
} from "./cloudShadows";

export interface TerrainMaterialBundle {
  readonly material: MeshLambertNodeMaterial;
  setTexture: (tex: THREE.Texture) => void;
  setWetness: (wetness: number) => void;
  dispose: () => void;
}

/**
 * Tạo vật liệu TSL Multi-Biome Splatting + 2-Tap Stochastic Anti-Tiling UV + Cloud Shadows
 * cho địa hình vô hạn (tương thích WebGPU, WebGL2 và CSMShadowNode 2 tầng bóng).
 */
export function createTslTerrainMaterial(
  cloudUniforms: CloudShadowUniforms = createCloudShadowUniforms(),
): TerrainMaterialBundle {
  // 228 sRGB ≈ 0.78 linear làm fallback sáng dịu trước khi texture KTX2/JPG tải xong
  const neutralData = new Uint8Array([228, 228, 228, 255]);
  const fallbackTex = new THREE.DataTexture(
    neutralData,
    1,
    1,
    THREE.RGBAFormat,
  );
  fallbackTex.colorSpace = THREE.SRGBColorSpace;
  fallbackTex.wrapS = THREE.RepeatWrapping;
  fallbackTex.wrapT = THREE.RepeatWrapping;
  fallbackTex.needsUpdate = true;

  const worldXZ = positionWorld.xz.add(cloudUniforms.uOriginOffset);

  // 2-tap Stochastic UV xoay lệch 0° và ~37° ở tỷ lệ cao hơn để tăng độ sắc nét mặt đất
  const uv1 = worldXZ.mul(0.14);
  const rotX = worldXZ.x.mul(0.7986355).sub(worldXZ.y.mul(0.601815));
  const rotZ = worldXZ.x.mul(0.601815).add(worldXZ.y.mul(0.7986355));
  const uv2 = vec2(rotX, rotZ).mul(0.095).add(vec2(0.37, 0.61));

  const texNode1 = texture(fallbackTex, uv1);
  const texNode2 = texture(fallbackTex, uv2);

  const antiTileWave = varying(
    sin(worldXZ.x.mul(0.025).add(cos(worldXZ.y.mul(0.025)).mul(1.1)))
      .mul(cos(worldXZ.y.mul(0.025).sub(sin(worldXZ.x.mul(0.021)).mul(0.9))))
      .mul(0.5)
      .add(0.5),
  );
  const texDetail = mix(
    texNode1.rgb,
    texNode2.rgb,
    clamp(antiTileWave, 0.0, 1.0),
  );
  const macroDetail = sin(worldXZ.x.mul(0.022)).mul(cos(worldXZ.y.mul(0.022))).mul(0.08).add(0.98);
  const grainBoost = mix(vec3(0.80), texDetail.mul(1.26), float(0.88)).mul(macroDetail);
  const uRainWetness = uniform(0);

  // Giải mã đúng 4 kênh từ WASM biome.rs: [Plains/Grass, Forest/Swamp-Mud, Sand/Desert, Rock/Highlands]
  const bw = attribute("aBiomeWeights", "vec4");
  const vCol = attribute("color", "vec3");
  const wSum = max(bw.x.add(bw.y).add(bw.z).add(bw.w), float(0.0001));
  const wPlains = bw.x.div(wSum);
  const wForestMud = bw.y.div(wSum);
  const wDesert = bw.z.div(wSum);
  const wHighlands = bw.w.div(wSum);

  // Tách sắc thái PineForest (rêu xanh) và Swamp (bùn nâu-lục) nhờ vertexColor từ BIOME_PALETTE
  const swampHint = clamp(
    float(1.0).sub(vCol.g.sub(vCol.r).mul(6.5)),
    0.0,
    1.0,
  );
  const forestSwampCol = mix(
    vec3(0.36, 0.59, 0.35),
    vec3(0.41, 0.48, 0.29),
    swampHint,
  );

  const splatColor = vec3(0.54, 0.76, 0.43)
    .mul(wPlains)
    .add(forestSwampCol.mul(wForestMud))
    .add(vec3(0.92, 0.79, 0.50).mul(wDesert))
    .add(vec3(0.57, 0.61, 0.65).mul(wHighlands));

  const biomeSurface = splatColor.mul(grainBoost);
  // Kết hợp nhẹ vertexColors để giữ chuyển sắc địa hình mượt mà vẫn sáng rõ
  const tintedVertex = vCol.mul(texDetail.mul(1.28));
  let surface: Node<"vec3"> = mix(biomeSurface, tintedVertex, float(0.22));

  // Bờ nước ẩm (Wet Shoreline): luôn truyền (low < high) vào smoothstep cho WGSL/GLSL
  const wl = float(WORLD_CONFIG.waterLevel);
  const wetBand = float(1.0).sub(
    smoothstep(wl.sub(0.35), wl.add(0.45), positionWorld.y),
  );
  const sandZone = clamp(
    float(1.0).sub(abs(positionWorld.y.sub(wl.add(0.22))).div(0.62)),
    0.0,
    1.0,
  );
  const deepWetZone = float(1.0).sub(
    smoothstep(wl.sub(0.55), wl.add(0.08), positionWorld.y),
  );
  const shoreSand = vec3(0.74, 0.66, 0.46).mul(grainBoost);
  const wetMud = vec3(0.27, 0.32, 0.24).mul(grainBoost);
  surface = mix(surface, shoreSand, sandZone.mul(0.68).mul(wetBand.mul(0.55).add(0.45)));
  surface = mix(surface, wetMud, deepWetZone.mul(0.78));
  const totalWet = clamp(wetBand.mul(0.42).add(uRainWetness.mul(0.36)), 0.0, 0.58);
  surface = mix(surface, surface.mul(vec3(0.68, 0.72, 0.68)), totalWet);

  // Đỉnh cao nguyên sáng / tuyết nhẹ trên 22m
  const peakT = smoothstep(22.0, 30.0, positionWorld.y);
  const peakColor = vec3(0.84, 0.88, 0.93).mul(
    mix(vec3(0.92), texDetail.mul(1.12), float(0.45)),
  );
  surface = mix(surface, peakColor, peakT.mul(0.82));

  // Phát hiện vách đá theo độ dốc normalWorld.y < 0.86 kèm vân địa tầng theo Y
  const cliffT = float(1.0).sub(smoothstep(0.54, 0.86, normalWorld.y));
  const strataWave = sin(
    positionWorld.y.mul(1.85).add(sin(worldXZ.x.mul(0.09)).mul(1.2)),
  )
    .mul(0.5)
    .add(0.5);
  const streakWave = cos(
    worldXZ.x.mul(0.22).add(worldXZ.y.mul(0.19)),
  )
    .mul(0.5)
    .add(0.5);
  const cliffShade = mix(
    vec3(0.35, 0.37, 0.40),
    vec3(0.54, 0.56, 0.60),
    strataWave.mul(0.72).add(streakWave.mul(0.28)),
  ).mul(mix(vec3(0.86), texDetail.mul(1.16), float(0.72)));
  surface = mix(surface, cliffShade, cliffT.mul(0.88));

  const cloudShadow = varying(computeCloudShadowFactor(worldXZ, cloudUniforms));

  // Tắt vertexColors tích hợp vì shader đã tự đọc attribute("color") để tránh nhân tối 2 lần
  const material = new MeshLambertNodeMaterial({
    color: 0xffffff,
    vertexColors: false,
    fog: true,
  });
  material.colorNode = surface.mul(cloudShadow);

  return {
    material,
    setTexture: (tex: THREE.Texture) => {
      texNode1.value = tex;
      texNode2.value = tex;
      material.needsUpdate = true;
    },
    setWetness: (wetness: number) => {
      uRainWetness.value = wetness;
    },
    dispose: () => {
      material.dispose();
      fallbackTex.dispose();
    },
  };
}
