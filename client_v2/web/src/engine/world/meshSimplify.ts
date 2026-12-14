import * as THREE from "three";
import type { IWorldMathEngine } from "../wasmBridge";
import { simplifyMeshInWorker } from "../workers/wasmWorkerClient";
import {
  getCachedSimplifiedGeometry,
  saveCachedSimplifiedGeometry,
} from "./meshCacheDb";

export function disposeUnusedStandardMaps(
  mat: THREE.Material | THREE.Material[],
): void {
  const list = Array.isArray(mat) ? mat : [mat];
  for (const m of list) {
    if (!(m instanceof THREE.MeshStandardMaterial)) continue;
    const baseMap = m.map;
    if (m.normalMap && m.normalMap !== baseMap) m.normalMap.dispose();
    if (m.roughnessMap && m.roughnessMap !== baseMap) m.roughnessMap.dispose();
    if (m.metalnessMap && m.metalnessMap !== baseMap) m.metalnessMap.dispose();
    if (m.aoMap && m.aoMap !== baseMap) m.aoMap.dispose();
    if (m.bumpMap && m.bumpMap !== baseMap) m.bumpMap.dispose();
    m.dispose();
  }
}

export function getGeometryTriangleCount(geom: THREE.BufferGeometry): number {
  const pos = geom.getAttribute("position");
  if (!pos) return 0;
  return geom.index ? Math.floor(geom.index.count / 3) : Math.floor(pos.count / 3);
}

function copyFloat32Attr(
  src: THREE.BufferGeometry,
  name: string,
  itemSize: 2 | 3,
): THREE.BufferAttribute | null {
  const attr = src.getAttribute(name);
  if (!attr || attr.count === 0) return null;
  const arr = new Float32Array(attr.count * itemSize);
  for (let i = 0; i < attr.count; i++) {
    const o = i * itemSize;
    arr[o] = attr.getX(i);
    arr[o + 1] = attr.getY(i);
    if (itemSize === 3) arr[o + 2] = attr.getZ(i);
  }
  return new THREE.BufferAttribute(arr, itemSize);
}

/** Giải nén hình học lượng tử hóa (KHR_mesh_quantization / InterleavedBuffer) sang Float32Array chuẩn. */
export function cloneAsFloat32Geometry(
  src: THREE.BufferGeometry,
): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const pos = copyFloat32Attr(src, "position", 3);
  if (pos) geom.setAttribute("position", pos);
  const norm = copyFloat32Attr(src, "normal", 3);
  if (norm) geom.setAttribute("normal", norm);
  const uv = copyFloat32Attr(src, "uv", 2);
  if (uv) geom.setAttribute("uv", uv);
  if (src.index) {
    geom.setIndex(src.index.clone());
  }
  return geom;
}

function copyVecAttribute(
  attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
  itemSize: number,
  vertCount: number,
): Float32Array {
  const out = new Float32Array(vertCount * itemSize);
  if (
    attr instanceof THREE.BufferAttribute &&
    attr.array instanceof Float32Array &&
    !attr.normalized
  ) {
    out.set(attr.array.subarray(0, vertCount * itemSize));
    return out;
  }
  for (let i = 0; i < vertCount; i++) {
    const o = i * itemSize;
    out[o] = attr.getX(i);
    out[o + 1] = attr.getY(i);
    if (itemSize === 3) {
      out[o + 2] = attr.getZ(i);
    }
  }
  return out;
}

function extractRawMeshBuffers(srcGeom: THREE.BufferGeometry): {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
} | null {
  const posAttr = srcGeom.getAttribute("position");
  if (!posAttr || posAttr.count === 0) return null;
  const normAttr = srcGeom.getAttribute("normal");
  const uvAttr = srcGeom.getAttribute("uv");
  const vertCount = posAttr.count;

  const positions = copyVecAttribute(posAttr, 3, vertCount);
  const normals = normAttr ? copyVecAttribute(normAttr, 3, vertCount) : new Float32Array(0);
  const uvs = uvAttr ? copyVecAttribute(uvAttr, 2, vertCount) : new Float32Array(0);

  let indices: Uint32Array;
  if (srcGeom.index) {
    const raw = srcGeom.index.array;
    indices = new Uint32Array(raw.length);
    indices.set(raw);
  } else {
    indices = new Uint32Array(vertCount);
    for (let i = 0; i < vertCount; i++) indices[i] = i;
  }
  return { positions, normals, uvs, indices };
}

function buildGeometryFromBuffers(
  outPos: Float32Array,
  outNorm: Float32Array,
  outUv: Float32Array,
  outIdx: Uint32Array,
): THREE.BufferGeometry {
  const outGeom = new THREE.BufferGeometry();
  outGeom.setAttribute("position", new THREE.BufferAttribute(outPos, 3));
  if (outNorm.length > 0) {
    outGeom.setAttribute("normal", new THREE.BufferAttribute(outNorm, 3));
  }
  if (outUv.length > 0) {
    outGeom.setAttribute("uv", new THREE.BufferAttribute(outUv, 2));
  }
  outGeom.setIndex(new THREE.BufferAttribute(outIdx, 1));
  outGeom.computeBoundingSphere();
  outGeom.computeBoundingBox();
  return outGeom;
}

export function simplifyGeometryWithWasm(
  math: IWorldMathEngine,
  srcGeom: THREE.BufferGeometry,
  targetTris: number,
  alphaMask: boolean,
): THREE.BufferGeometry {
  const origTris = getGeometryTriangleCount(srcGeom);
  if (!math.hasMeshOpt || origTris <= targetTris || targetTris <= 0) {
    return srcGeom;
  }
  const raw = extractRawMeshBuffers(srcGeom);
  if (!raw) return srcGeom;

  const outTris = math.simplify_env_mesh(
    raw.positions,
    raw.normals,
    raw.uvs,
    raw.indices,
    targetTris,
    alphaMask,
  );
  if (outTris <= 0) return srcGeom;

  const outPos = math.take_opt_positions();
  const outNorm = math.take_opt_normals();
  const outUv = math.take_opt_uvs();
  const outIdx = math.take_opt_indices();
  if (outPos.length === 0 || outIdx.length === 0) return srcGeom;

  return buildGeometryFromBuffers(outPos, outNorm, outUv, outIdx);
}

/** Rút gọn hình học trong Web Worker ngoài Main Thread + lưu đệm IndexedDB. */
export async function simplifyGeometryCached(
  math: IWorldMathEngine,
  srcGeom: THREE.BufferGeometry,
  cacheKey: string,
  targetTris: number,
  alphaMask: boolean,
): Promise<THREE.BufferGeometry> {
  const origTris = getGeometryTriangleCount(srcGeom);
  if (origTris <= targetTris || targetTris <= 0) {
    return srcGeom;
  }

  const cached = await getCachedSimplifiedGeometry(cacheKey);
  if (cached) return cached;

  let simplified: THREE.BufferGeometry | null = null;
  if (math.hasMeshOpt) {
    const raw = extractRawMeshBuffers(srcGeom);
    if (raw) {
      const workerRes = await simplifyMeshInWorker(
        raw.positions,
        raw.normals,
        raw.uvs,
        raw.indices,
        targetTris,
        alphaMask,
      );
      if (workerRes) {
        simplified = buildGeometryFromBuffers(
          workerRes.positions,
          workerRes.normals,
          workerRes.uvs,
          workerRes.indices,
        );
      }
    }
  }

  if (!simplified) {
    simplified = simplifyGeometryWithWasm(math, srcGeom, targetTris, alphaMask);
  }
  if (simplified !== srcGeom) {
    void saveCachedSimplifiedGeometry(cacheKey, simplified);
  }
  return simplified;
}