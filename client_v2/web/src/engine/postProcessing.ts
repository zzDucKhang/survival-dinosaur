import * as THREE from "three";
import {
  directionToColor,
  float,
  mix,
  mrt,
  normalView,
  output,
  pass,
  vec4,
} from "three/tsl";
import { RenderPipeline } from "three/webgpu";
import { bloom } from "three/examples/jsm/tsl/display/BloomNode.js";
import { fxaa } from "three/examples/jsm/tsl/display/FXAANode.js";
import { ao } from "three/examples/jsm/tsl/display/GTAONode.js";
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
    console.warn("[PostFX] GPU quá tải (DRS <= 0.70 > 5s), tự động tắt GTAO để giữ FPS ổn định.");
  }

  private ensureInitialized(): boolean {
    if (this.pipeline) return true;
    if (this.failed) return false;

    try {
      const scenePass = pass(this.scene, this.camera);
      if (!this.gtaoDisabled) {
        scenePass.setMRT(
          mrt({
            output,
            normal: directionToColor(normalView),
          }),
        );

        const normalTex = scenePass.getTexture("normal");
        if (normalTex) {
          normalTex.type = THREE.UnsignedByteType;
        }
      }

      const scenePassColor = scenePass.getTextureNode("output");
      // Selective Bloom ngưỡng cao (0.92): chạy ở 0.5x độ phân giải để giảm băng thông iGPU
      const bloomPass = bloom(scenePassColor, 0.22, 0.35, 0.92);
      (bloomPass as unknown as { resolutionScale?: number }).resolutionScale = 0.5;

      let finalRgb = scenePassColor.rgb.add(bloomPass.rgb);
      if (!this.gtaoDisabled) {
        const scenePassDepth = scenePass.getTextureNode("depth");
        const scenePassNormal = scenePass.getTextureNode("normal");
        // GTAO 0.35x độ phân giải: cân bằng bóng tiếp xúc & 60 FPS trên GPU tích hợp
        const aoPass = ao(scenePassDepth, scenePassNormal, this.camera);
        aoPass.resolutionScale = 0.35;
        aoPass.radius.value = 0.48;
        aoPass.scale.value = 1.15;
        const aoFactor = mix(float(1.0), aoPass.getTextureNode().r, float(0.58));
        finalRgb = scenePassColor.rgb.mul(aoFactor).add(bloomPass.rgb);
      }

      const pipeline = new RenderPipeline(this.renderer);
      pipeline.outputNode = fxaa(vec4(finalRgb, float(1.0)));
      this.pipeline = pipeline;
      console.log("[PostFX] Đã bật TSL RenderPipeline (GTAO 0.35x + Bloom 0.5x + FXAA) cho mức HIGH.");
      return true;
    } catch (err) {
      this.failed = true;
      console.warn("[PostFX] Driver không hỗ trợ MRT/GTAO, quay về render trực tiếp:", err);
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