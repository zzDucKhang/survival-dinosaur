import * as THREE from "three";
import { floatingOrigin } from "../floatingOrigin";
import type { InfiniteChunkBuildResult } from "../workers/wasmWorkerClient";

interface TerrainBuffers {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  biomeWeights: Float32Array;
  indices: Uint32Array;
  isChunkLocal: boolean;
}

const INITIAL_POOL_BUCKET_MAX = 64;
const biomeFallbackCache = new Map<number, Float32Array>();

function getBiomeFallback(expectedLength: number): Float32Array {
  let cached = biomeFallbackCache.get(expectedLength);
  if (!cached) {
    cached = new Float32Array(expectedLength);
    for (let i = 0; i < expectedLength; i += 4) cached[i] = 1;
    biomeFallbackCache.set(expectedLength, cached);
  }
  return cached;
}

function writeFloatAttribute(
  geom: THREE.BufferGeometry,
  name: string,
  src: Float32Array,
  itemSize: number,
  expectedLength: number,
): void {
  const existing = geom.getAttribute(name);
  let safeSrc: Float32Array;
  if (src.length === expectedLength) {
    safeSrc = src;
  } else if (src.length === 0 && name === "aBiomeWeights") {
    safeSrc = getBiomeFallback(expectedLength);
  } else {
    safeSrc = new Float32Array(expectedLength);
    if (src.length > 0) {
      safeSrc.set(src.subarray(0, Math.min(src.length, expectedLength)));
    }
  }

  if (
    existing instanceof THREE.BufferAttribute &&
    existing.array instanceof Float32Array &&
    existing.array.length === expectedLength &&
    existing.itemSize === itemSize
  ) {
    existing.array.set(safeSrc);
    existing.needsUpdate = true;
    return;
  }

  const copy = new Float32Array(expectedLength);
  copy.set(safeSrc);
  const attr = new THREE.BufferAttribute(copy, itemSize);
  attr.setUsage(THREE.DynamicDrawUsage);
  geom.setAttribute(name, attr);
}

function writeIndexBuffer(
  geom: THREE.BufferGeometry,
  indices: Uint32Array,
): void {
  const existing = geom.getIndex();
  if (
    existing &&
    existing.array instanceof Uint32Array &&
    existing.array.length === indices.length
  ) {
    existing.array.set(indices);
    existing.needsUpdate = true;
    return;
  }
  const attr = new THREE.BufferAttribute(new Uint32Array(indices), 1);
  attr.setUsage(THREE.DynamicDrawUsage);
  geom.setIndex(attr);
}

/**
 * Pool bộ đệm VRAM phân theo mức `segs` với tọa độ đỉnh chunk-local `(0..chunkSize)`
 * và `mesh.position` đặt trong Render Space theo Floating Origin.
 */
export class TerrainChunkPool {
  private readonly group: THREE.Group;
  private readonly material: THREE.Material;
  private readonly pools = new Map<number, THREE.Mesh[]>();
  private readonly allMeshes = new Set<THREE.Mesh>();

  constructor(group: THREE.Group, material: THREE.Material) {
    this.group = group;
    this.material = material;
  }

  public acquire(
    segs: number,
    data: InfiniteChunkBuildResult,
    cx: number,
    cz: number,
    chunkSize: number,
  ): THREE.Mesh {
    const bucket = this.pools.get(segs);
    let mesh = bucket?.pop();
    if (!mesh) {
      const geom = new THREE.BufferGeometry();
      mesh = new THREE.Mesh(geom, this.material);
      mesh.receiveShadow = true;
      mesh.castShadow = false;
      mesh.frustumCulled = true;
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = 0;
      this.group.add(mesh);
      this.allMeshes.add(mesh);
    }

    this.uploadBuffers(mesh.geometry, data, cx * chunkSize, cz * chunkSize);
    mesh.position.set(
      cx * chunkSize - floatingOrigin.originX,
      0,
      cz * chunkSize - floatingOrigin.originZ,
    );
    mesh.updateMatrix();
    mesh.visible = true;
    return mesh;
  }

  public release(mesh: THREE.Mesh, segs: number): void {
    mesh.visible = false;
    let bucket = this.pools.get(segs);
    if (!bucket) {
      bucket = [];
      this.pools.set(segs, bucket);
    }
    if (bucket.length >= INITIAL_POOL_BUCKET_MAX) {
      this.group.remove(mesh);
      this.allMeshes.delete(mesh);
      mesh.geometry.dispose();
      return;
    }
    bucket.push(mesh);
  }

  private uploadBuffers(
    geom: THREE.BufferGeometry,
    data: TerrainBuffers,
    originX: number,
    originZ: number,
  ): void {
    const vertCount = Math.floor(data.positions.length / 3);
    writeFloatAttribute(geom, "position", data.positions, 3, vertCount * 3);

    // Nếu wasm-pkg chưa rebuild bản chunk-local, trừ (cx*64, cz*64) ngay trước khi tính bounding
    if (!data.isChunkLocal && (originX !== 0 || originZ !== 0)) {
      const posAttr = geom.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] -= originX;
        arr[i + 2] -= originZ;
      }
      posAttr.needsUpdate = true;
    }

    writeFloatAttribute(geom, "normal", data.normals, 3, vertCount * 3);
    writeFloatAttribute(geom, "uv", data.uvs, 2, vertCount * 2);
    writeFloatAttribute(geom, "color", data.colors, 3, vertCount * 3);
    writeFloatAttribute(
      geom,
      "aBiomeWeights",
      data.biomeWeights,
      4,
      vertCount * 4,
    );
    writeIndexBuffer(geom, data.indices);

    geom.computeBoundingBox();
    geom.computeBoundingSphere();
  }

  public dispose(): void {
    for (const mesh of this.allMeshes) {
      this.group.remove(mesh);
      mesh.geometry.dispose();
    }
    this.allMeshes.clear();
    this.pools.clear();
  }
}

export { TerrainChunkPool as TerrainGeometryPool };
