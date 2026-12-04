import * as THREE from "three";
import type { GameRenderer } from "./rendererFactory";

interface SavedVisibility {
  obj: THREE.Object3D;
  visible: boolean;
  frustumCulled: boolean;
}

/**
 * Biên dịch trước (Pre-warm) toàn bộ pipeline WGSL/GLSL trong cảnh lúc đang ở màn hình chờ
 * bằng `renderer.compileAsync`, loại bỏ hiện tượng giật 1 nhịp khi trời chuyển mưa/bão,
 * ban đêm có đom đóm hoặc lần đầu xuất hiện hạt combat.
 */
export async function prewarmScenePipelines(
  renderer: GameRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
): Promise<void> {
  const saved: SavedVisibility[] = [];

  scene.traverse((obj) => {
    if (!obj.visible || obj.frustumCulled) {
      saved.push({
        obj,
        visible: obj.visible,
        frustumCulled: obj.frustumCulled,
      });
      obj.visible = true;
      obj.frustumCulled = false;
    }
  });

  try {
    const t0 = performance.now();
    await renderer.compileAsync(scene, camera);
    const ms = Math.round(performance.now() - t0);
    console.log(`[Prewarm] Đã biên dịch sẵn shader pipeline trong ${ms}ms.`);
  } catch (err) {
    console.warn("[Prewarm] Bỏ qua lỗi pre-warm shader:", err);
  } finally {
    for (let i = 0; i < saved.length; i++) {
      const s = saved[i];
      s.obj.visible = s.visible;
      s.obj.frustumCulled = s.frustumCulled;
    }
  }
}