import * as THREE from "three";
import type { GLTFLoader, GLTFParser } from "three/examples/jsm/loaders/GLTFLoader.js";

interface SpecularGlossinessDef {
  diffuseFactor?: number[];
  diffuseTexture?: { index: number; texCoord?: number };
  glossinessFactor?: number;
}

/**
 * Three.js >= 0.153 đã bỏ hỗ trợ extension KHR_materials_pbrSpecularGlossiness khỏi GLTFLoader.
 * Plugin này ánh xạ diffuseTexture / diffuseFactor / glossinessFactor sang MeshStandardMaterial
 * để các model dùng spec-gloss (như tarisland_dragon) giữ nguyên màu da gốc.
 */
export function registerGltfExtensions(loader: GLTFLoader): void {
  loader.register((parser: GLTFParser) => ({
    name: "KHR_materials_pbrSpecularGlossiness",
    extendMaterialParams(
      materialIndex: number,
      materialParams: Record<string, unknown>,
    ): Promise<void> | null {
      const materialDef = parser.json.materials?.[materialIndex];
      const sg = materialDef?.extensions?.KHR_materials_pbrSpecularGlossiness as
        | SpecularGlossinessDef
        | undefined;
      if (!sg) return null;

      materialParams.metalness = 0.0;

      const color =
        materialParams.color instanceof THREE.Color
          ? materialParams.color
          : new THREE.Color(1, 1, 1);
      if (Array.isArray(sg.diffuseFactor)) {
        const df = sg.diffuseFactor;
        color.setRGB(df[0] ?? 1, df[1] ?? 1, df[2] ?? 1, THREE.LinearSRGBColorSpace);
        if (typeof df[3] === "number") {
          materialParams.opacity = df[3];
        }
      } else {
        color.setRGB(1, 1, 1);
      }
      materialParams.color = color;

      if (typeof sg.glossinessFactor === "number") {
        materialParams.roughness = Math.max(0, Math.min(1, 1.0 - sg.glossinessFactor));
      }

      if (sg.diffuseTexture !== undefined) {
        return parser.assignTexture(
          materialParams,
          "map",
          sg.diffuseTexture,
          THREE.SRGBColorSpace,
        ) as unknown as Promise<void>;
      }

      return null;
    },
  }));
}
