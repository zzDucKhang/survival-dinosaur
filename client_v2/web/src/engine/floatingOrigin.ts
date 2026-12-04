import * as THREE from "three";
import { uniform } from "three/tsl";
import { WORLD_CONFIG } from "../config/world";

export const SHIFT_THRESHOLD = 1024;
export const SNAP_STEP = 64;

export interface FloatingOriginShiftResult {
  shifted: boolean;
  dx: number;
  dz: number;
}

/**
 * Quản lý Floating Origin (tọa độ Render Space nằm trong ±1024m quanh gốc để giữ độ chính xác float32),
 * trong khi toàn bộ logic game, vật lý WASM, mạng WS và bản đồ giữ nguyên World Space float64.
 */
export class FloatingOriginManager {
  public originX = 0;
  public originZ = 0;
  public readonly uOriginOffset = uniform(new THREE.Vector2(0, 0));

  public toRenderX(worldX: number): number {
    return worldX - this.originX;
  }

  public toRenderZ(worldZ: number): number {
    return worldZ - this.originZ;
  }

  public toRenderVec3(
    worldX: number,
    worldY: number,
    worldZ: number,
    out: THREE.Vector3,
  ): THREE.Vector3 {
    return out.set(worldX - this.originX, worldY, worldZ - this.originZ);
  }

  public maybeShift(
    worldX: number,
    worldZ: number,
  ): FloatingOriginShiftResult {
    if (!WORLD_CONFIG.infiniteWorld) {
      return { shifted: false, dx: 0, dz: 0 };
    }
    if (
      Math.abs(worldX - this.originX) < SHIFT_THRESHOLD &&
      Math.abs(worldZ - this.originZ) < SHIFT_THRESHOLD
    ) {
      return { shifted: false, dx: 0, dz: 0 };
    }

    const step = WORLD_CONFIG.chunkSize > 0 ? WORLD_CONFIG.chunkSize : SNAP_STEP;
    const prevX = this.originX;
    const prevZ = this.originZ;
    const nextX = Math.round(worldX / step) * step;
    const nextZ = Math.round(worldZ / step) * step;
    const dx = nextX - prevX;
    const dz = nextZ - prevZ;
    if (dx === 0 && dz === 0) {
      return { shifted: false, dx: 0, dz: 0 };
    }

    this.originX = nextX;
    this.originZ = nextZ;
    this.uOriginOffset.value.set(nextX, nextZ);
    return { shifted: true, dx, dz };
  }

  public reset(): void {
    this.originX = 0;
    this.originZ = 0;
    this.uOriginOffset.value.set(0, 0);
  }
}

export const floatingOrigin = new FloatingOriginManager();
