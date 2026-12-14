import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { registerGltfExtensions } from "./gltfExtensions";
import type { GameRenderer } from "./rendererFactory";

export interface AssetLoaderBundle {
  readonly gltfLoader: GLTFLoader;
  readonly ktx2Loader: KTX2Loader;
  dispose(): void;
}

/**
 * Bộ nạp tài nguyên 3D tương thích WebGPURenderer (cả backend WebGPU lẫn WebGL2 fallback):
 * - Giải nén hình học Meshopt (EXT_meshopt_compression).
 * - Giải nén texture KTX2 (Basis Universal) thẳng vào VRAM phần cứng.
 */
export function createAssetLoaders(renderer: GameRenderer): AssetLoaderBundle {
  const ktx2Loader = new KTX2Loader();
  ktx2Loader.setTranscoderPath("/basis/");
  ktx2Loader.detectSupport(renderer as unknown as Parameters<KTX2Loader["detectSupport"]>[0]);

  const gltfLoader = new GLTFLoader();
  gltfLoader.setKTX2Loader(ktx2Loader);
  gltfLoader.setMeshoptDecoder(MeshoptDecoder);
  registerGltfExtensions(gltfLoader);

  return {
    gltfLoader,
    ktx2Loader,
    dispose: () => {
      ktx2Loader.dispose();
    },
  };
}