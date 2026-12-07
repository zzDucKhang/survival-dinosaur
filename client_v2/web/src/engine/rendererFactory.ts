import * as THREE from "three";
import { WebGPURenderer } from "three/webgpu";
import type { GraphicsQuality } from "../types";

export type GameRenderer = WebGPURenderer;

export interface CreatedRenderer {
  readonly renderer: GameRenderer;
  readonly isWebGpu: boolean;
  readonly backendLabel: "WebGPU" | "WebGL2";
  readonly gpuName: string;
}

interface InternalBackend {
  isWebGPUBackend?: boolean;
  adapter?: {
    info?: { description?: string; device?: string; vendor?: string };
  };
  gl?: WebGL2RenderingContext;
}

export function targetPixelRatio(quality: GraphicsQuality): number {
  const dpr = window.devicePixelRatio || 1;
  if (quality === "low") return 1.0;
  if (quality === "medium") return Math.min(dpr, 1.25);
  return Math.min(dpr, 1.5);
}

export function shadowTypeForQuality(quality: GraphicsQuality): THREE.ShadowMapType {
  // Từ Three.js r186+, WebGPURenderer dùng PCFShadowMap (đã hỗ trợ bóng mềm) thay cho PCFSoftShadowMap
  return quality === "low" ? THREE.BasicShadowMap : THREE.PCFShadowMap;
}

function detectGpuLabel(renderer: GameRenderer): {
  isWebGpu: boolean;
  gpuName: string;
} {
  const backend = (renderer as unknown as { backend?: InternalBackend }).backend;
  const isWebGpu = backend?.isWebGPUBackend === true;

  if (isWebGpu) {
    const info = backend?.adapter?.info;
    const raw = info?.description || info?.device || info?.vendor || "WebGPU Hardware";
    return {
      isWebGpu: true,
      gpuName: raw.length > 44 ? `${raw.slice(0, 44)}...` : raw,
    };
  }

  const gl = backend?.gl;
  if (gl) {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    if (ext) {
      const raw = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "WebGL2 GPU");
      return {
        isWebGpu: false,
        gpuName: raw.length > 44 ? `${raw.slice(0, 44)}...` : raw,
      };
    }
  }
  return { isWebGpu: false, gpuName: "WebGL2 GPU" };
}

/**
 * Khởi tạo WebGPURenderer (tự động dùng WebGPU nếu trình duyệt hỗ trợ, tự fallback sang WebGL2 nếu máy cũ).
 * Có thể ép chế độ WebGL2 bằng query `?webgl=1` để so sánh hiệu năng trực tiếp.
 */
export async function createGameRenderer(
  initialQuality: GraphicsQuality,
): Promise<CreatedRenderer> {
  const params =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const forceWebGL = params?.get("webgl") === "1";

  const renderer = new WebGPURenderer({
    antialias: false,
    powerPreference: "high-performance",
    forceWebGL,
  });

  await renderer.init();

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = initialQuality !== "low";
  renderer.shadowMap.type = shadowTypeForQuality(initialQuality);
  renderer.setPixelRatio(targetPixelRatio(initialQuality));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const { isWebGpu, gpuName } = detectGpuLabel(renderer);
  const backendLabel = isWebGpu ? "WebGPU" : "WebGL2";
  console.log(`[Renderer] Đang chạy backend ${backendLabel} (${gpuName})`);

  return { renderer, isWebGpu, backendLabel, gpuName };
}