import * as THREE from "three";
import { float, pass, vec4 } from "three/tsl";
import { RenderPipeline } from "three/webgpu";
import { bloom } from "three/examples/jsm/tsl/display/BloomNode.js";
import type { GraphicsQuality } from "../types";
import type { GameRenderer } from "./rendererFactory";

export class HighQualityPostPipeline {
  private readonly renderer: GameRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private pipeline: RenderPipeline | null = null;
  private failed = false;
  private active = false;
  private gtaoDisabled = false;

  constructor(
    renderer: GameRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
  ) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
  }

  public get isPostActive(): boolean {
    return this.active;
  }

  public disableGtao(): void {
    if (this.gtaoDisabled) return;
    this.gtaoDisabled = true;
    this.dispose();
    console.warn("[PostFX] GPU quá tải, chuyển sang render trực tiếp để khóa 60 FPS.");
  }

  private ensureInitialized(): boolean {
    if (this.pipeline) return true;
    if (this.failed || this.gtaoDisabled) return false;

    try {
      const scenePass = pass(this.scene, this.camera);
      const scenePassColor = scenePass.getTextureNode("output");
      // Tắt MRT + GTAO mặc định trên HIGH, chỉ giữ Selective Bloom 0.5x kết hợp MSAA phần cứng để khóa 60 FPS
      const bloomPass = bloom(scenePassColor, 0.20, 0.35, 0.92);
      (bloomPass as unknown as { resolutionScale?: number }).resolutionScale = 0.5;

      const finalRgb = scenePassColor.rgb.add(bloomPass.rgb);
      const pipeline = new RenderPipeline(this.renderer);
      pipeline.outputNode = vec4(finalRgb, float(1.0));
      this.pipeline = pipeline;
      console.log("[PostFX] Đã bật TSL RenderPipeline (MSAA + Selective Bloom 0.5x) cho mức HIGH.");
      return true;
    } catch (err) {
      this.failed = true;
      console.warn("[PostFX] Driver không hỗ trợ RenderPipeline, quay về render trực tiếp:", err);
      return false;
    }
  }

  public render(quality: GraphicsQuality): void {
    if (quality === "high" && this.ensureInitialized() && this.pipeline) {
      try {
        this.active = true;
        this.pipeline.render();
        return;
      } catch (err) {
        this.failed = true;
        this.pipeline = null;
        console.warn("[PostFX] Lỗi runtime RenderPipeline, tự chuyển về render trực tiếp:", err);
      }
    }
    this.active = false;
    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    this.active = false;
    if (this.pipeline) {
      const disposable = this.pipeline as unknown as { dispose?: () => void };
      disposable.dispose?.();
      this.pipeline = null;
    }
  }
}