import * as THREE from "three";
import {
  atomicAdd,
  atomicLoad,
  atomicStore,
  dot,
  float,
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
import type { GameRenderer } from "../rendererFactory";
import type { IWorldMathEngine } from "../wasmBridge";
import {
  createGpuImpostorMaterial,
  createGpuPropLambertMaterial,
} from "./gpuPropMaterials";
import { GpuTerrainHeightfield } from "./gpuTerrainHeightfield";
import type { PreparedLayerAssets } from "./propLayerBuilder";
import { QUALITY_LOD_SETTINGS } from "./propLayerConfig";
import type { BakedTreeImpostor } from "./treeImpostorBaker";

interface IndirectMeshRecord {
  mesh: THREE.Mesh;
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  indirectAttr: IndirectStorageBufferAttribute;
}

type GpuComputeTask = Parameters<GameRenderer["compute"]>[0];

interface GpuLayerRecord {
  layerId: number;
  capacity: number;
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
}

type GeometryWithIndirect = THREE.BufferGeometry & {
  setIndirect(attr: IndirectStorageBufferAttribute): void;
};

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
  // Bố cục drawIndexedIndirect của WebGPU: [indexCount, instanceCount, firstIndex, baseVertex, firstInstance]
  const indirectAttr = new IndirectStorageBufferAttribute(
    new Uint32Array([indexCount, 0, 0, 0, 0]),
    1,
  );
  (geom as GeometryWithIndirect).setIndirect(indirectAttr);
  return { geom, indirectAttr };
}

export class GpuPropCuller {
  private readonly scene: THREE.Scene;
  private readonly math: IWorldMathEngine;
  private readonly renderer: GameRenderer;
  private readonly heightfield: GpuTerrainHeightfield;
  private readonly layers: GpuLayerRecord[] = [];
  private readonly frustum = new THREE.Frustum();
  private readonly projScreenMat = new THREE.Matrix4();
  private readonly uCamPos = uniform(new THREE.Vector3());
  private readonly uPlanes = Array.from({ length: 6 }, () =>
    uniform(new THREE.Vector4(0, 1, 0, 9999)),
  );
  private lastQuality: GraphicsQuality;

  constructor(
    scene: THREE.Scene,
    math: IWorldMathEngine,
    renderer: GameRenderer,
    initialQuality: GraphicsQuality,
  ) {
    this.scene = scene;
    this.math = math;
    this.renderer = renderer;
    this.lastQuality = initialQuality;
    this.heightfield = new GpuTerrainHeightfield(math);
  }

  public mountLayer(layerId: number, assets: PreparedLayerAssets): boolean {
    const capacity = this.math.layer_capacity(layerId);
    if (capacity <= 0 || assets.subMeshes.length === 0) return false;

    const rawMatrices = new Float32Array(capacity * 16);
    const rawBounds = new Float32Array(capacity * 4);
    const writtenM = this.math.write_all_layer_matrices(layerId, rawMatrices);
    const writtenB = this.math.write_all_layer_bounds(layerId, rawBounds);
    const count = Math.min(writtenM, writtenB);
    if (count <= 0) return false;

    const matrixVec4Count = count * 4;
    const matricesAttr = new StorageBufferAttribute(
      rawMatrices.subarray(0, count * 16),
      4,
    );
    const boundsAttr = new StorageBufferAttribute(
      rawBounds.subarray(0, count * 4),
      4,
    );
    const nearIdxAttr = new StorageBufferAttribute(new Uint32Array(count), 1);
    const farIdxAttr = new StorageBufferAttribute(new Uint32Array(count), 1);

    const allowShadow = this.lastQuality !== "low";
    const isRock = layerId === 0 || layerId === 1;
    const isDetail = layerId >= 4;
    const castShadow = allowShadow && !isDetail;
    const receiveShadow = allowShadow && isRock;

    const nearMeshes: IndirectMeshRecord[] = [];
    const farMeshes: IndirectMeshRecord[] = [];
    let impostorTint: { value: THREE.Color } | null = null;

    for (const sub of assets.subMeshes) {
      const { geom, indirectAttr } = createIndirectGeometry(sub.nearGeom);
      const mat = createGpuPropLambertMaterial(
        sub.material,
        matricesAttr,
        matrixVec4Count,
        nearIdxAttr,
        count,
      );
      const mesh = new THREE.Mesh(geom, mat);
      mesh.frustumCulled = false;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      mesh.matrixAutoUpdate = false;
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
          count,
        );
        const farMesh = new THREE.Mesh(farInd.geom, farMat);
        farMesh.frustumCulled = false;
        farMesh.castShadow = false;
        farMesh.receiveShadow = false;
        farMesh.matrixAutoUpdate = false;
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
        count,
      );
      impostorTint = impBundle.lightTintUniform;
      const impMesh = new THREE.Mesh(impInd.geom, impBundle.material);
      impMesh.frustumCulled = false;
      impMesh.castShadow = false;
      impMesh.receiveShadow = false;
      impMesh.matrixAutoUpdate = false;
      impMesh.updateMatrix();
      this.scene.add(impMesh);
      farMeshes.push({
        mesh: impMesh,
        geometry: impInd.geom,
        material: impBundle.material,
        indirectAttr: impInd.indirectAttr,
      });
    }

    // Dựng các Compute Pass WebGPU: Reset -> Frustum/LOD/Horizon Cull -> Đồng bộ sub-mesh phụ
    const uNearDist = uniform(90.0);
    const uFarDist = uniform(230.0);
    const hasFar = farMeshes.length > 0;

    const boundsStore = storage(boundsAttr, "vec4", count).toReadOnly();
    const nearIdxStore = storage(nearIdxAttr, "uint", count);
    const farIdxStore = storage(farIdxAttr, "uint", count);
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
      If(instanceIndex.lessThan(uint(count)), () => {
        const b = boundsStore.element(instanceIndex);
        const dx = b.x.sub(this.uCamPos.x);
        const dz = b.z.sub(this.uCamPos.z);
        const dist = length(vec2(dx, dz));
        const visible = uint(1).toVar();

        // 1. Cắt khoảng cách tối đa (Far + bán kính bao)
        If(dist.greaterThan(uFarDist.add(b.w)), () => {
          visible.assign(uint(0));
        });

        // 2. Cắt 6 mặt phẳng Frustum của Camera
        for (let p = 0; p < 6; p++) {
          const pl = this.uPlanes[p];
          const side = dot(pl.xyz, b.xyz).add(pl.w);
          If(side.lessThan(b.w.negate()), () => {
            visible.assign(uint(0));
          });
        }

        // 3. Terrain Horizon Occlusion: bắn 4 mẫu dọc tia nhìn ẩn vật thể sau núi (khi xa > 55m)
        if (this.heightfield.valid) {
          If(visible.equal(uint(1)).and(dist.greaterThan(55.0)), () => {
            const topY = b.y.add(b.w.mul(1.15));
            const steps = [0.25, 0.45, 0.65, 0.85];
            for (const t of steps) {
              const sx = mix(this.uCamPos.x, b.x, float(t));
              const sz = mix(this.uCamPos.z, b.z, float(t));
              const rayY = mix(this.uCamPos.y, topY, float(t));
              const th = this.heightfield.sampleHeight(sx, sz);
              If(th.greaterThan(rayY.add(3.0)), () => {
                visible.assign(uint(0));
              });
            }
          });
        }

        // 4. Phân loại LOD Near / Far và ghi đặc bằng atomicAdd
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
    })().compute(count);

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

    this.layers.push({
      layerId,
      capacity: count,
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
    });
    return true;
  }

  public syncImpostorLighting(lightTint: THREE.Color): void {
    for (const layer of this.layers) {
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
    if (this.layers.length === 0) return;

    if (quality !== this.lastQuality) {
      this.lastQuality = quality;
      const allowShadow = quality !== "low";
      for (const layer of this.layers) {
        const isRock = layer.layerId === 0 || layer.layerId === 1;
        const isDetail = layer.layerId >= 4;
        for (const rec of layer.nearMeshes) {
          rec.mesh.castShadow = allowShadow && !isDetail;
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

    const qs = QUALITY_LOD_SETTINGS[quality];
    const fogCap = Math.max(70, effectiveFogEnd + 22);
    const treeFar = Math.min(qs.treeFar, fogCap);
    const rockFar = Math.min(qs.rockFar, fogCap);
    const treeNear = Math.min(qs.treeNear, treeFar);
    const rockNear = Math.min(qs.rockNear, rockFar);
    const detailDist = qs.detailDist > 0 ? Math.min(qs.detailDist, fogCap * 0.8) : 0;

    for (const layer of this.layers) {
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

  public dispose(): void {
    for (const layer of this.layers) {
      for (const rec of [...layer.nearMeshes, ...layer.farMeshes]) {
        this.scene.remove(rec.mesh);
        rec.geometry.dispose();
        rec.material.dispose();
      }
      const mats = new Set<THREE.Material>();
      for (const sub of layer.sourceAssets.subMeshes) {
        sub.nearGeom.dispose();
        sub.farGeom?.dispose();
        if (!mats.has(sub.material)) {
          mats.add(sub.material);
          sub.material.map?.dispose();
          sub.material.dispose();
        }
      }
      if (layer.impostorAsset) {
        layer.impostorAsset.baseQuad.dispose();
        layer.impostorAsset.material.dispose();
        layer.impostorAsset.renderTarget.dispose();
      }
    }
    this.layers.length = 0;
  }
}