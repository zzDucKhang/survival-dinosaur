import * as THREE from "three";

const DB_NAME = "dino-isle-mesh-cache-v1";
const DB_VERSION = 1;
const STORE_NAME = "geometries";

interface CachedGeometryRecord {
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  indices: Uint32Array;
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openMeshDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === "undefined") { resolve(null); return; }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE_NAME)) {
          req.result.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { db.close(); dbPromise = null; };
        resolve(db);
      };
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch { resolve(null); }
  });
  return dbPromise;
}

function toFloat32(
  attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined,
  itemSize: number,
): Float32Array {
  if (!attr || attr.count === 0) return new Float32Array(0);
  if (attr instanceof THREE.BufferAttribute && attr.array instanceof Float32Array) {
    return attr.array;
  }
  const out = new Float32Array(attr.count * itemSize);
  for (let i = 0; i < attr.count; i++) {
    const o = i * itemSize;
    out[o] = attr.getX(i);
    if (itemSize >= 2) out[o + 1] = attr.getY(i);
    if (itemSize >= 3) out[o + 2] = attr.getZ(i);
  }
  return out;
}

export async function getCachedSimplifiedGeometry(
  cacheKey: string,
): Promise<THREE.BufferGeometry | null> {
  try {
    const db = await openMeshDb();
    if (!db) return null;
    const rec = await new Promise<CachedGeometryRecord | null>((resolve) => {
      try {
        const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(cacheKey);
        req.onsuccess = () => resolve((req.result as CachedGeometryRecord | undefined) ?? null);
        req.onerror = () => resolve(null);
      } catch { resolve(null); }
    });
    if (
      !rec || !(rec.positions instanceof Float32Array) || !(rec.indices instanceof Uint32Array) ||
      rec.positions.length === 0 || rec.indices.length === 0
    ) return null;

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(rec.positions, 3));
    if (rec.normals instanceof Float32Array && rec.normals.length > 0) {
      geom.setAttribute("normal", new THREE.BufferAttribute(rec.normals, 3));
    }
    if (rec.uvs instanceof Float32Array && rec.uvs.length > 0) {
      geom.setAttribute("uv", new THREE.BufferAttribute(rec.uvs, 2));
    }
    geom.setIndex(new THREE.BufferAttribute(rec.indices, 1));
    geom.computeBoundingSphere();
    geom.computeBoundingBox();
    return geom;
  } catch { return null; }
}

export async function saveCachedSimplifiedGeometry(
  cacheKey: string,
  geom: THREE.BufferGeometry,
): Promise<void> {
  try {
    const db = await openMeshDb();
    if (!db) return;
    const positions = toFloat32(geom.getAttribute("position"), 3);
    const idxAttr = geom.getIndex();
    if (positions.length === 0 || !idxAttr || idxAttr.count === 0) return;
    const rawIdx = idxAttr.array;
    const record: CachedGeometryRecord = {
      positions,
      normals: toFloat32(geom.getAttribute("normal"), 3),
      uvs: toFloat32(geom.getAttribute("uv"), 2),
      indices: rawIdx instanceof Uint32Array ? rawIdx : new Uint32Array(rawIdx),
    };
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(record, cacheKey);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      } catch { resolve(); }
    });
  } catch { /* Bỏ qua nếu trình duyệt chặn IndexedDB */ }
}
