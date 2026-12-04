import { clamp, float, floor, storage, uint } from "three/tsl";
import { type Node, StorageBufferAttribute } from "three/webgpu";
import { WORLD_CONFIG } from "../../config/world";
import type { IWorldMathEngine } from "../wasmBridge";

function createReadOnlyFloatStorage(
  attr: StorageBufferAttribute,
  count: number,
) {
  return storage(attr, "float", count).toReadOnly();
}

type ReadOnlyFloatStorage = ReturnType<typeof createReadOnlyFloatStorage>;

/**
 * Đưa bộ đệm độ cao 129×129 (66 KB) từ Rust WASM lên GPU StorageBuffer chỉ đọc
 * để WebGPU Compute Shader thực hiện Terrain Horizon Occlusion (ẩn rừng/đá sau lưng núi).
 */
export class GpuTerrainHeightfield {
  public readonly valid: boolean;
  private readonly half: number;
  private readonly invCell: number;
  private readonly segsF: number;
  private readonly rowStride: number;
  private readonly heightsStore: ReadOnlyFloatStorage | null;

  constructor(math: IWorldMathEngine) {
    const segs = math.heightfield_segs();
    const heights = math.copy_heightfield();
    const expected = (segs + 1) * (segs + 1);

    if (segs < 1 || heights.length < expected) {
      this.valid = false;
      this.half = 600;
      this.invCell = 128 / 1200;
      this.segsF = 128;
      this.rowStride = 129;
      this.heightsStore = null;
      return;
    }

    this.valid = true;
    this.half = WORLD_CONFIG.terrainSize * 0.5;
    this.invCell = segs / Math.max(1, WORLD_CONFIG.terrainSize);
    this.segsF = segs;
    this.rowStride = segs + 1;

    const attr = new StorageBufferAttribute(heights, 1);
    this.heightsStore = createReadOnlyFloatStorage(attr, heights.length);
  }

  /** Tra cứu độ cao địa hình O(1) ngay trong Compute Shader WGSL. */
  public sampleHeight(wx: Node<"float">, wz: Node<"float">): Node<"float"> {
    if (!this.heightsStore) return float(-999.0);
    const gx = uint(
      clamp(floor(wx.add(this.half).mul(this.invCell)), 0.0, this.segsF),
    );
    const gz = uint(
      clamp(floor(wz.add(this.half).mul(this.invCell)), 0.0, this.segsF),
    );
    return this.heightsStore.element(
      gz.mul(uint(this.rowStride)).add(gx),
    ) as unknown as Node<"float">;
  }
}