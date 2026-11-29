import * as THREE from "three";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  getCachedSimplifiedGeometry,
  saveCachedSimplifiedGeometry,
} from "./meshCacheDb";

/** Giải phóng các texture PBR (normal/roughness/ao) không dùng sau khi chuyển sang MeshLambertMaterial. */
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

/** Rút gọn BufferGeometry (hỗ trợ cả InterleavedBufferAttribute của GLB) bằng lõi Rust WASM. */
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

  const posAttr = srcGeom.getAttribute("position");
  const normAttr = srcGeom.getAttribute("normal");
  const uvAttr = srcGeom.getAttribute("uv");
  if (!posAttr || posAttr.count === 0) return srcGeom;

  const vertCount = posAttr.count;
  const positions = new Float32Array(vertCount * 3);
  const normals = normAttr ? new Float32Array(vertCount * 3) : new Float32Array(0);
  const uvs = uvAttr ? new Float32Array(vertCount * 2) : new Float32Array(0);

  for (let i = 0; i < vertCount; i++) {
    const o3 = i * 3;
    positions[o3] = posAttr.getX(i);
    positions[o3 + 1] = posAttr.getY(i);
    positions[o3 + 2] = posAttr.getZ(i);
    if (normAttr) {
      normals[o3] = normAttr.getX(i);
      normals[o3 + 1] = normAttr.getY(i);
      normals[o3 + 2] = normAttr.getZ(i);
    }
    if (uvAttr) {
      const o2 = i * 2;
      uvs[o2] = uvAttr.getX(i);
      uvs[o2 + 1] = uvAttr.getY(i);
    }
  }

  let indices: Uint32Array;
  if (srcGeom.index) {
    const raw = srcGeom.index.array;
    indices = new Uint32Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      indices[i] = raw[i];
    }
  } else {
    indices = new Uint32Array(vertCount);
    for (let i = 0; i < vertCount; i++) indices[i] = i;
  }

  const outTris = math.simplify_env_mesh(
    positions,
    normals,
    uvs,
    indices,
    targetTris,
    alphaMask,
  );
  if (outTris <= 0) return srcGeom;

  const outPos = math.take_opt_positions();
  const outNorm = math.take_opt_normals();
  const outUv = math.take_opt_uvs();
  const outIdx = math.take_opt_indices();
  if (outPos.length === 0 || outIdx.length === 0) return srcGeom;

  const outGeom = new THREE.BufferGeometry();
  outGeom.setAttribute("position", new THREE.BufferAttribute(outPos, 3));
  outGeom.setAttribute("normal", new THREE.BufferAttribute(outNorm, 3));
  outGeom.setAttribute("uv", new THREE.BufferAttribute(outUv, 2));
  outGeom.setIndex(new THREE.BufferAttribute(outIdx, 1));
  outGeom.computeBoundingSphere();
  outGeom.computeBoundingBox();
  return outGeom;
}

/** Rút gọn hình học qua Rust WASM kèm bộ nhớ đệm IndexedDB (tránh rút gọn lại từ lần tải sau). */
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
  if (cached) {
    return cached;
  }

  const simplified = simplifyGeometryWithWasm(
    math,
    srcGeom,
    targetTris,
    alphaMask,
  );
  if (simplified !== srcGeom) {
    void saveCachedSimplifiedGeometry(cacheKey, simplified);
  }
  return simplified;
}
