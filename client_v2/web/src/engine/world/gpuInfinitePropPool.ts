import * as THREE from "three";
import {
  atomicAdd,
  atomicLoad,
  atomicStore,
  clamp,
  dot,
  float,
  floor,
  Fn,
  If,
  instanceIndex,
  length,
  mix,
  storage,
  uint,
  uniform,
  vec2,
} from "three/tsl";
import {
  IndirectStorageBufferAttribute,
  StorageBufferAttribute,
} from "three/webgpu";
import type { GraphicsQuality } from "../../types";
import { floatingOrigin } from "../floatingOrigin";
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  createGpuImpostorMaterial,
  createGpuPropLambertMaterial,
} from "./gpuPropMaterials";
import type { PreparedLayerAssets } from "./propLayerBuilder";
import { QUALITY_LOD_SETTINGS } from "./propLayerConfig";
import type { BakedTreeImpostor } from "./treeImpostorBaker";

type GpuComputeTask = Parameters<GameRenderer["compute"]>[0];

type GeometryWithIndirect = THREE.BufferGeometry & {
  setIndirect(attr: IndirectStorageBufferAttribute): void;
};

interface IndirectMeshRecord {
  mesh: THREE.Mesh;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  indirectAttr: IndirectStorageBufferAttribute;
}

interface SlotSpan {
  start: number;
  count: number;
}

interface InfiniteGpuLayer {
  layerId: number;
  capacity: number;
  cursor: number;
  freeSpans: SlotSpan[];
  chunkSpans: Map<string, SlotSpan>;
  matricesData: Float32Array;
  boundsData: Float32Array;
  matricesAttr: StorageBufferAttribute;
  boundsAttr: StorageBufferAttribute;
  nearMeshes: IndirectMeshRecord[];
  farMeshes: IndirectMeshRecord[];
  uNearDist: { value: number };
  uFarDist: { value: number };
  impostorTint: { value: THREE.Color } | null;
  impostorAsset: BakedTreeImpostor | null;
  sourceAssets: PreparedLayerAssets;
  resetCompute: GpuComputeTask;
  cullCompute: GpuComputeTask;
  syncExtraCompute: GpuComputeTask | null;
  dirtyBuffers: boolean;
}

function createIndirectGeometry(
  srcGeom: THREE.BufferGeometry,
): { geom: THREE.BufferGeometry; indirectAttr: IndirectStorageBufferAttribute } {
  const geom = srcGeom.clone();
  if (!geom.index) {
    const pos = geom.getAttribute("position");
    const count = pos ? pos.count : 0;
    const idx = new Uint32Array(count);
    for (let i = 0; i < count; i++) idx[i] = i;
    geom.setIndex(new THREE.BufferAttribute(idx, 1));
  }
  const indexCount = geom.index ? geom.index.count : 0;
  const indirectAttr = new IndirectStorageBufferAttribute(
    new Uint32Array([indexCount, 0, 0, 0, 0]),
    1,
  );
  (geom as GeometryWithIndirect).setIndirect(indirectAttr);
  return { geom, indirectAttr };
}

/**
 * Pool StorageBuffer dạng slot-ring cho InfiniteWorld trên WebGPU:
 * tải ma trận chunk lên GPU 1 lần khi nạp chunk và thực hiện Frustum + LOD Culling bằng Compute Shader.
 */
export class InfiniteGpuPropPool {
  private readonly scene: THREE.Scene;
  private readonly renderer: GameRenderer;
  private readonly math: IWorldMathEngine | null;
  private readonly layers = new Map<number, InfiniteGpuLayer>();
  private readonly frustum = new THREE.Frustum();
  private readonly projScreenMat = new THREE.Matrix4();
  private readonly uCamPos = uniform(new THREE.Vector3());
  private readonly uPlanes = Array.from({ length: 6 }, () =>
    uniform(new THREE.Vector4(0, 1, 0, 9999)),
  );
  private readonly hgSize = 65;
  private readonly hgStep = 14;
  private readonly hgData = new Float32Array(65 * 65);
  private readonly hgAttr = new StorageBufferAttribute(this.hgData, 1);
  private readonly uHgOrigin = uniform(new THREE.Vector2(-99999, -99999));
  private lastHgWorldX = 99999;
  private lastHgWorldZ = 99999;
  private lastQuality: GraphicsQuality;

  constructor(
    scene: THREE.Scene,
    renderer: GameRenderer,
    initialQuality: GraphicsQuality,
    math: IWorldMathEngine | null = null,
  ) {
    this.scene = scene;
    this.renderer = renderer;
    this.lastQuality = initialQuality;
    this.math = math;
  }

  public registerLayer(
    layerId: number,
    assets: PreparedLayerAssets,
    allowShadow: boolean,
    allowFoliageShadow = false,
  ): void {
    const existing = this.layers.get(layerId);
    if (existing) {
      this.disposeLayer(existing);
      this.layers.delete(layerId);
    }
    if (assets.subMeshes.length === 0) return;

    const isDetail = layerId === 4 || layerId === 5;
    const capacity = isDetail ? 16384 : 12288;
    const matrixVec4Count = capacity * 4;
    const matricesData = new Float32Array(capacity * 16);
    const boundsData = new Float32Array(capacity * 4);
    for (let i = 0; i < capacity; i++) {
      boundsData[i * 4 + 3] = -1;
    }

    const matricesAttr = new StorageBufferAttribute(matricesData, 4);
    const boundsAttr = new StorageBufferAttribute(boundsData, 4);
    const nearIdxAttr = new StorageBufferAttribute(new Uint32Array(capacity), 1);
    const farIdxAttr = new StorageBufferAttribute(new Uint32Array(capacity), 1);

    const isRock = layerId === 0 || layerId === 1;
    const baseCastShadow = allowShadow && !isDetail;
    const receiveShadow = allowShadow && isRock;
    const renderOrder = isRock ? 1 : 3;

    const nearMeshes: IndirectMeshRecord[] = [];
    const farMeshes: IndirectMeshRecord[] = [];
    let impostorTint: { value: THREE.Color } | null = null;

    for (const sub of assets.subMeshes) {
      const castShadow = baseCastShadow && (!sub.isFoliage || allowFoliageShadow);
      const { geom, indirectAttr } = createIndirectGeometry(sub.nearGeom);
      const mat = createGpuPropLambertMaterial(
        sub.material,
        matricesAttr,
        matrixVec4Count,
        nearIdxAttr,
        capacity,
      );
      const mesh = new THREE.Mesh(geom, mat);
      mesh.frustumCulled = false;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = renderOrder;
      mesh.updateMatrix();
      this.scene.add(mesh);
      nearMeshes.push({ mesh, geometry: geom, material: mat, indirectAttr });

      if (!assets.impostor && sub.farGeom) {
        const farInd = createIndirectGeometry(sub.farGeom);
        const farMat = createGpuPropLambertMaterial(
          sub.material,
          matricesAttr,
          matrixVec4Count,
          farIdxAttr,
          capacity,
        );
        const farMesh = new THREE.Mesh(farInd.geom, farMat);
        farMesh.frustumCulled = false;
        farMesh.castShadow = false;
        farMesh.receiveShadow = false;
        farMesh.matrixAutoUpdate = false;
        farMesh.renderOrder = renderOrder;
        farMesh.updateMatrix();
        this.scene.add(farMesh);
        farMeshes.push({
          mesh: farMesh,
          geometry: farInd.geom,
          material: farMat,
          indirectAttr: farInd.indirectAttr,
        });
      }
    }

    if (assets.impostor) {
      const impInd = createIndirectGeometry(assets.impostor.baseQuad);
      const impBundle = createGpuImpostorMaterial(
        assets.impostor,
        matricesAttr,
        matrixVec4Count,
        farIdxAttr,
        capacity,
      );
      impostorTint = impBundle.lightTintUniform;
      const impMesh = new THREE.Mesh(impInd.geom, impBundle.material);
      impMesh.frustumCulled = false;
      impMesh.castShadow = false;
      impMesh.receiveShadow = false;
      impMesh.matrixAutoUpdate = false;
      impMesh.renderOrder = 3;
      impMesh.updateMatrix();
      this.scene.add(impMesh);
      farMeshes.push({
        mesh: impMesh,
        geometry: impInd.geom,
        material: impBundle.material,
        indirectAttr: impInd.indirectAttr,
      });
    }

    const uNearDist = uniform(90.0);
    const uFarDist = uniform(230.0);
    const hasFar = farMeshes.length > 0;

    const boundsStore = storage(boundsAttr, "vec4", capacity).toReadOnly();
    const hgStore = storage(this.hgAttr, "float", this.hgSize * this.hgSize).toReadOnly();
    const hgInvCell = float(1 / this.hgStep);
    const hgMaxIdx = float(this.hgSize - 1);
    const hgRow = uint(this.hgSize);
    const nearIdxStore = storage(nearIdxAttr, "uint", capacity);
    const farIdxStore = storage(farIdxAttr, "uint", capacity);
    const nearCounters = nearMeshes.map((r) =>
      storage(r.indirectAttr, "uint", 5).toAtomic().element(1),
    );
    const farCounters = farMeshes.map((r) =>
      storage(r.indirectAttr, "uint", 5).toAtomic().element(1),
    );

    const resetCompute = Fn(() => {
      for (const c of nearCounters) atomicStore(c, uint(0));
      for (const c of farCounters) atomicStore(c, uint(0));
    })().compute(1);

    const cullCompute = Fn(() => {
      If(instanceIndex.lessThan(uint(capacity)), () => {
        const b = boundsStore.element(instanceIndex);
        If(b.w.greaterThanEqual(0.0), () => {
          const dx = b.x.sub(this.uCamPos.x);
          const dz = b.z.sub(this.uCamPos.z);
          const dist = length(vec2(dx, dz));
          const visible = uint(1).toVar();

          If(dist.greaterThan(uFarDist.add(b.w)), () => {
            visible.assign(uint(0));
          });

          for (let p = 0; p < 6; p++) {
            const pl = this.uPlanes[p];
            const side = dot(pl.xyz, b.xyz).add(pl.w);
            If(side.lessThan(b.w.negate()), () => {
              visible.assign(uint(0));
            });
          }

          // Terrain Horizon Occlusion: kiểm tra 4 điểm dọc tia nhìn khi dist > 65m để ẩn cây/đá sau đồi núi
          if (this.math) {
            If(visible.equal(uint(1)).and(dist.greaterThan(65.0)), () => {
              const topY = b.y.add(b.w.mul(1.15));
              const steps = [0.25, 0.45, 0.65, 0.85];
              for (const t of steps) {
                const sx = mix(this.uCamPos.x, b.x, float(t));
                const sz = mix(this.uCamPos.z, b.z, float(t));
                const rayY = mix(this.uCamPos.y, topY, float(t));
                const gx = uint(clamp(floor(sx.sub(this.uHgOrigin.x).mul(hgInvCell)), 0.0, hgMaxIdx));
                const gz = uint(clamp(floor(sz.sub(this.uHgOrigin.y).mul(hgInvCell)), 0.0, hgMaxIdx));
                const th = hgStore.element(gz.mul(hgRow).add(gx));
                If(th.greaterThan(rayY.add(3.5)), () => {
                  visible.assign(uint(0));
                });
              }
            });
          }

          If(visible.equal(uint(1)), () => {
            if (hasFar) {
              If(dist.lessThanEqual(uNearDist), () => {
                const slot = atomicAdd(nearCounters[0], uint(1));
                nearIdxStore.element(slot).assign(instanceIndex);
              }).Else(() => {
                const slot = atomicAdd(farCounters[0], uint(1));
                farIdxStore.element(slot).assign(instanceIndex);
              });
            } else {
              const slot = atomicAdd(nearCounters[0], uint(1));
              nearIdxStore.element(slot).assign(instanceIndex);
            }
          });
        });
      });
    })().compute(capacity);

    const hasExtraNear = nearCounters.length > 1;
    const hasExtraFar = farCounters.length > 1;
    const syncExtraCompute =
      hasExtraNear || hasExtraFar
        ? Fn(() => {
            if (hasExtraNear) {
              const n = atomicLoad(nearCounters[0]);
              for (let i = 1; i < nearCounters.length; i++) {
                atomicStore(nearCounters[i], n);
              }
            }
            if (hasExtraFar) {
              const f = atomicLoad(farCounters[0]);
              for (let i = 1; i < farCounters.length; i++) {
                atomicStore(farCounters[i], f);
              }
            }
          })().compute(1)
        : null;

    this.layers.set(layerId, {
      layerId,
      capacity,
      cursor: 0,
      freeSpans: [],
      chunkSpans: new Map(),
      matricesData,
      boundsData,
      matricesAttr,
      boundsAttr,
      nearMeshes,
      farMeshes,
      uNearDist,
      uFarDist,
      impostorTint,
      impostorAsset: assets.impostor,
      sourceAssets: assets,
      resetCompute,
      cullCompute,
      syncExtraCompute,
      dirtyBuffers: false,
    });
  }

  private allocSpan(layer: InfiniteGpuLayer, count: number): SlotSpan | null {
    for (let i = 0; i < layer.freeSpans.length; i++) {
      const sp = layer.freeSpans[i];
      if (sp.count >= count) {
        const allocated: SlotSpan = { start: sp.start, count };
        if (sp.count === count) {
          layer.freeSpans.splice(i, 1);
        } else {
          sp.start += count;
          sp.count -= count;
        }
        return allocated;
      }
    }
    if (layer.cursor + count <= layer.capacity) {
      const allocated: SlotSpan = { start: layer.cursor, count };
      layer.cursor += count;
      return allocated;
    }
    return null;
  }

  public releaseChunk(chunkKey: string): void {
    for (const layer of this.layers.values()) {
      const sp = layer.chunkSpans.get(chunkKey);
      if (!sp) continue;
      layer.chunkSpans.delete(chunkKey);
      for (let i = 0; i < sp.count; i++) {
        layer.boundsData[(sp.start + i) * 4 + 3] = -1;
      }
      layer.freeSpans.push(sp);
      layer.dirtyBuffers = true;
    }
  }

  public uploadChunk(
    chunkKey: string,
    minX: number,
    minZ: number,
    isChunkLocal: boolean,
    chunkLayers: Float32Array[],
  ): void {
    this.releaseChunk(chunkKey);
    const ox = floatingOrigin.originX;
    const oz = floatingOrigin.originZ;
    const offsetX = (isChunkLocal ? minX : 0) - ox;
    const offsetZ = (isChunkLocal ? minZ : 0) - oz;

    for (const [layerId, layer] of this.layers.entries()) {
      const matrices = chunkLayers[layerId];
      if (!matrices || matrices.length < 16) continue;
      const count = Math.floor(matrices.length / 16);
      const span = this.allocSpan(layer, count);
      if (!span) continue;

      layer.chunkSpans.set(chunkKey, span);
      const isTree = layerId === 2 || layerId === 3 || layerId === 6;
      const isRock = layerId === 0 || layerId === 1;
      const cullRadius = isTree ? 24 : isRock ? 7 : 4;

      for (let i = 0; i < count; i++) {
        const srcOff = i * 16;
        const dstSlot = span.start + i;
        const dstMatOff = dstSlot * 16;
        layer.matricesData.set(
          matrices.subarray(srcOff, srcOff + 16),
          dstMatOff,
        );
        const rx = matrices[srcOff + 12] + offsetX;
        const ry = matrices[srcOff + 13];
        const rz = matrices[srcOff + 14] + offsetZ;
        layer.matricesData[dstMatOff + 12] = rx;
        layer.matricesData[dstMatOff + 14] = rz;

        const dstBndOff = dstSlot * 4;
        layer.boundsData[dstBndOff] = rx;
        layer.boundsData[dstBndOff + 1] = isTree ? ry + 6 : ry;
        layer.boundsData[dstBndOff + 2] = rz;
        layer.boundsData[dstBndOff + 3] = cullRadius;
      }
      layer.dirtyBuffers = true;
    }
  }

  public clearAllChunks(): void {
    for (const layer of this.layers.values()) {
      layer.cursor = 0;
      layer.freeSpans.length = 0;
      layer.chunkSpans.clear();
      for (let i = 0; i < layer.capacity; i++) {
        layer.boundsData[i * 4 + 3] = -1;
      }
      layer.dirtyBuffers = true;
    }
  }

  public syncImpostorLighting(lightTint: THREE.Color): void {
    for (const layer of this.layers.values()) {
      if (layer.impostorTint) {
        layer.impostorTint.value.copy(lightTint);
      }
    }
  }

  public update(
    camera: THREE.PerspectiveCamera,
    quality: GraphicsQuality,
    effectiveFogEnd: number,
  ): void {
    if (this.layers.size === 0) return;

    if (quality !== this.lastQuality) {
      this.lastQuality = quality;
      const allowShadow = quality !== "low";
      for (const layer of this.layers.values()) {
        const isRock = layer.layerId === 0 || layer.layerId === 1;
        const isDetail = layer.layerId >= 4;
        for (let i = 0; i < layer.nearMeshes.length; i++) {
          const rec = layer.nearMeshes[i];
          const isFoliage = layer.sourceAssets.subMeshes[i]?.isFoliage ?? false;
          rec.mesh.castShadow = allowShadow && !isDetail && (!isFoliage || quality === "high");
          rec.mesh.receiveShadow = allowShadow && isRock;
        }
      }
    }

    camera.updateMatrixWorld();
    this.projScreenMat.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    this.frustum.setFromProjectionMatrix(this.projScreenMat);

    this.uCamPos.value.copy(camera.position);
    for (let i = 0; i < 6; i++) {
      const pl = this.frustum.planes[i];
      this.uPlanes[i].value.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
    }

    if (this.math) {
      const camWorldX = camera.position.x + floatingOrigin.originX;
      const camWorldZ = camera.position.z + floatingOrigin.originZ;
      const dxHg = camWorldX - this.lastHgWorldX;
      const dzHg = camWorldZ - this.lastHgWorldZ;
      const halfSpan = ((this.hgSize - 1) * this.hgStep) * 0.5;
      if (dxHg * dxHg + dzHg * dzHg > 48 * 48) {
        this.lastHgWorldX = Math.round(camWorldX / this.hgStep) * this.hgStep;
        this.lastHgWorldZ = Math.round(camWorldZ / this.hgStep) * this.hgStep;
        const minWx = this.lastHgWorldX - halfSpan;
        const minWz = this.lastHgWorldZ - halfSpan;
        for (let gz = 0; gz < this.hgSize; gz++) {
          const wz = minWz + gz * this.hgStep;
          const rowOff = gz * this.hgSize;
          for (let gx = 0; gx < this.hgSize; gx++) {
            this.hgData[rowOff + gx] = this.math.get_terrain_height(minWx + gx * this.hgStep, wz);
          }
        }
        this.hgAttr.needsUpdate = true;
      }
      this.uHgOrigin.value.set(
        this.lastHgWorldX - halfSpan - floatingOrigin.originX,
        this.lastHgWorldZ - halfSpan - floatingOrigin.originZ,
      );
    }

    const qs = QUALITY_LOD_SETTINGS[quality];
    const fogCap = Math.max(90, effectiveFogEnd + 45);
    const treeFar = Math.min(qs.treeFar, fogCap);
    const rockFar = Math.min(qs.rockFar, fogCap);
    const treeNear = Math.min(qs.treeNear, treeFar);
    const rockNear = Math.min(qs.rockNear, rockFar);
    const detailDist =
      qs.detailDist > 0 ? Math.min(qs.detailDist, fogCap * 0.8) : 0;

    for (const layer of this.layers.values()) {
      if (layer.dirtyBuffers) {
        layer.matricesAttr.needsUpdate = true;
        layer.boundsAttr.needsUpdate = true;
        layer.dirtyBuffers = false;
      }
      const isRock = layer.layerId === 0 || layer.layerId === 1;
      const isDetail = layer.layerId >= 4;
      layer.uNearDist.value = isDetail ? detailDist : isRock ? rockNear : treeNear;
      layer.uFarDist.value = isDetail ? detailDist : isRock ? rockFar : treeFar;

      this.renderer.compute(layer.resetCompute);
      this.renderer.compute(layer.cullCompute);
      if (layer.syncExtraCompute) {
        this.renderer.compute(layer.syncExtraCompute);
      }
    }
  }

  private disposeLayer(layer: InfiniteGpuLayer): void {
    for (const rec of [...layer.nearMeshes, ...layer.farMeshes]) {
      this.scene.remove(rec.mesh);
      rec.geometry.dispose();
      rec.material.dispose();
    }
  }

  public dispose(): void {
    for (const layer of this.layers.values()) {
      this.disposeLayer(layer);
    }
    this.layers.clear();
  }
}
