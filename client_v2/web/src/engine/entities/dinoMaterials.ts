import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { getDinoSpec } from "../../config/species";
import { liveTuningMutable } from "../../store/liveTuning";
import type { GraphicsQuality } from "../../types";
import { registerGltfExtensions } from "../gltfExtensions";
import type { GameRenderer } from "../rendererFactory";
import { bindShadowMaterial } from "../world/shadowCascades";
import { disposeProceduralSkinCache, resolveSpeciesSkinTexture } from "./dinoProceduralSkin";

const sharedGltfCache = new Map<string, Promise<GLTF>>();
let activeDinoCache: DinoAssetCache | null = null;
let fallbackGltfLoader: GLTFLoader | null = null;

/** Tải trước model .glb của 1 loài khủng long với độ ưu tiên cao nhất (dùng ở màn hình Login). */
export function preloadSpecies(speciesId: string): Promise<GLTF> {
  if (activeDinoCache) {
    return activeDinoCache.preloadSpecies(speciesId);
  }
  const key = speciesId.toLowerCase();
  let promise = sharedGltfCache.get(key);
  if (!promise) {
    if (!fallbackGltfLoader) {
      fallbackGltfLoader = new GLTFLoader();
      fallbackGltfLoader.setMeshoptDecoder(MeshoptDecoder);
      registerGltfExtensions(fallbackGltfLoader);
    }
    const spec = getDinoSpec(key);
    promise = fallbackGltfLoader
      .loadAsync(`/models/dino/${spec.fileName}`)
      .then(normalizeClipStartTimes)
      .catch((err) => {
        sharedGltfCache.delete(key);
        throw err;
      });
    sharedGltfCache.set(key, promise);
  }
  return promise;
}

export interface DinoBodyMetrics {
  visualScale: number;
  radius: number;
  stepHeight: number;
  halfLen: number;
  halfWidth: number;
}

/** Tính kích thước cơ thể & độ cao bước lên đá khớp 100% với Go Server (domain.CalcEntityBody). */
export function calcDinoBodyMetrics(
  targetSize: number,
  growth: number,
): DinoBodyMetrics {
  const g = Math.max(0.25, Math.min(1.6, growth));
  const visualScale = 0.12 + 1.45 * g;
  const sizeFactor = Math.max(
    0.72,
    Math.min(1.25, (targetSize > 0 ? targetSize : 4.2) / 4.2),
  );
  return {
    visualScale,
    radius: 0.85 * visualScale * sizeFactor,
    stepHeight: 1.15 * visualScale * sizeFactor,
    halfLen: 1.35 * visualScale * sizeFactor,
    halfWidth: 0.65 * visualScale * sizeFactor,
  };
}

function makeSeamlessLoopClip(clip: THREE.AnimationClip, fadeSec = 0.28): void {
  const dur = clip.duration;
  if (!Number.isFinite(dur) || dur <= fadeSec * 1.5) return;
  const fadeStart = dur - fadeSec;
  const qOrig = new THREE.Quaternion();
  const qStart = new THREE.Quaternion();
  const qOut = new THREE.Quaternion();

  for (const track of clip.tracks) {
    const times = track.times;
    const values = track.values;
    const n = times.length;
    if (n < 2) continue;

    if (track instanceof THREE.QuaternionKeyframeTrack && values.length >= n * 4) {
      qStart.set(values[0], values[1], values[2], values[3]).normalize();
      for (let i = 0; i < n; i++) {
        const t = times[i];
        if (t < fadeStart) continue;
        const u = Math.max(0, Math.min(1, (t - fadeStart) / fadeSec));
        const blend = u * u * (3 - 2 * u);
        const o = i * 4;
        qOrig.set(values[o], values[o + 1], values[o + 2], values[o + 3]).normalize();
        if (qOrig.dot(qStart) < 0) {
          qOrig.set(-qOrig.x, -qOrig.y, -qOrig.z, -qOrig.w);
        }
        qOut.slerpQuaternions(qOrig, qStart, blend);
        values[o] = qOut.x;
        values[o + 1] = qOut.y;
        values[o + 2] = qOut.z;
        values[o + 3] = qOut.w;
      }
    } else if (track instanceof THREE.VectorKeyframeTrack && values.length >= n * 3) {
      const sx = values[0];
      const sy = values[1];
      const sz = values[2];
      for (let i = 0; i < n; i++) {
        const t = times[i];
        if (t < fadeStart) continue;
        const u = Math.max(0, Math.min(1, (t - fadeStart) / fadeSec));
        const blend = u * u * (3 - 2 * u);
        const o = i * 3;
        values[o] += (sx - values[o]) * blend;
        values[o + 1] += (sy - values[o + 1]) * blend;
        values[o + 2] += (sz - values[o + 2]) * blend;
      }
    }
  }
}

function normalizeClipStartTimes(gltf: GLTF): GLTF {
  for (let i = 0; i < gltf.animations.length; i++) {
    const clip = gltf.animations[i];
    let minT = Infinity;
    for (const track of clip.tracks) {
      if (track.times.length > 0 && track.times[0] < minT) {
        minT = track.times[0];
      }
    }
    if (Number.isFinite(minT) && minT > 0.05) {
      for (const track of clip.tracks) {
        for (let j = 0; j < track.times.length; j++) {
          track.times[j] -= minT;
        }
      }
      clip.resetDuration();
    }
    // Qishilong_fly2 dài ~36.6s: 0..2.0s đầu là động tác cất cánh (nhấc 2 chân lên),
    // sau ~8s là lượn vòng/quay đầu. Lấy đoạn bay ổn định (frame 60..95 @ 30fps, 2.0s..3.17s) và bỏ track xoay gốc.
    if (clip.name === "Qishilong_fly2" && clip.duration > 4.2) {
  const totalFrames = Math.floor(clip.duration * 30);
  const flapStartFrame = Math.min(60, Math.max(0, totalFrames - 30));
  const flapEndFrame = Math.min(totalFrames, flapStartFrame + 102); // Sửa + 35 thành + 60
  const trimmed = THREE.AnimationUtils.subclip(
    clip,
    clip.name,
    flapStartFrame,
    flapEndFrame,
    30,
  );
      trimmed.tracks = trimmed.tracks.filter((t) => {
        const low = t.name.toLowerCase();
        return (
          !low.startsWith("_rootjoint.") &&
          !low.startsWith("root_02.") &&
          !low.startsWith("bip001_03.")
        );
      });
      makeSeamlessLoopClip(trimmed, 0.32);
      gltf.animations[i] = trimmed;
    }
  }
  return gltf;
}

export class DinoAssetCache {
  private readonly loader: GLTFLoader;
  private readonly maxConcurrent = 4;
  private activeLoads = 0;
  private renderer: GameRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.Camera | null = null;
  private readonly precompiledKeys = new Set<string>();
  private readonly queue: Array<{
    key: string;
    fileName: string;
    resolve: (gltf: GLTF) => void;
    reject: (err: unknown) => void;
  }> = [];
  private readonly farMatCache = new Map<string, THREE.Material>();
  private readonly speciesMatCache = new Map<string, THREE.Material>();
  public readonly shadowGeom: THREE.CircleGeometry;
  public readonly shadowMat: THREE.MeshBasicMaterial;
  public readonly hpBgGeom: THREE.PlaneGeometry;
  public readonly hpBgMat: THREE.MeshBasicMaterial;
  public readonly hpFillGeom: THREE.PlaneGeometry;
  public readonly hpFillGreenMat: THREE.MeshBasicMaterial;
  public readonly hpFillYellowMat: THREE.MeshBasicMaterial;
  public readonly hpFillRedMat: THREE.MeshBasicMaterial;
  public readonly glowtailGeom: THREE.SphereGeometry;
  public readonly glowtailMat: THREE.MeshBasicMaterial;
  public readonly proxyBoxGeom: THREE.BoxGeometry;
  public readonly proxyCarnMat: THREE.MeshLambertMaterial;
  public readonly proxyHerbMat: THREE.MeshLambertMaterial;
  public readonly carriedSkullGeom: THREE.DodecahedronGeometry;
  public readonly carriedSkullMat: THREE.MeshLambertMaterial;
  public readonly carriedEggGeom: THREE.SphereGeometry;
  public readonly carriedEggMat: THREE.MeshLambertMaterial;
  public readonly carriedMeatGeom: THREE.BoxGeometry;
  public readonly carriedMeatMat: THREE.MeshLambertMaterial;

  constructor(loader: GLTFLoader) {
    this.loader = loader;
    activeDinoCache = this;
    this.shadowGeom = new THREE.CircleGeometry(1.35, 20);
    this.shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    this.hpBgGeom = new THREE.PlaneGeometry(2.6, 0.28);
    this.hpBgMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.hpFillGeom = new THREE.PlaneGeometry(2.48, 0.18);
    this.hpFillGreenMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.hpFillYellowMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.hpFillRedMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    this.glowtailGeom = new THREE.SphereGeometry(0.28, 6, 5);
    this.glowtailMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    this.proxyBoxGeom = new THREE.BoxGeometry(1, 1, 1);
    this.proxyCarnMat = new THREE.MeshLambertMaterial({ color: 0x8b2626 });
    this.proxyHerbMat = new THREE.MeshLambertMaterial({ color: 0x4d7c3f });
    this.carriedSkullGeom = new THREE.DodecahedronGeometry(0.28, 0);
    this.carriedSkullMat = new THREE.MeshLambertMaterial({ color: 0xf5f0e1 });
    this.carriedEggGeom = new THREE.SphereGeometry(0.24, 8, 6);
    this.carriedEggMat = new THREE.MeshLambertMaterial({ color: 0xfde047 });
    this.carriedMeatGeom = new THREE.BoxGeometry(0.36, 0.22, 0.28);
    this.carriedMeatMat = new THREE.MeshLambertMaterial({ color: 0x991b1b });
  }

  public setRenderContext(
    renderer: GameRenderer,
    scene: THREE.Scene,
    camera: THREE.Camera,
  ): void {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
  }

  public precompileSpeciesModel(speciesKey: string, root: THREE.Object3D): void {
    if (this.precompiledKeys.has(speciesKey)) return;
    this.precompiledKeys.add(speciesKey);
    const r = this.renderer as unknown as {
      compileAsync?: (o: THREE.Object3D, c: THREE.Camera, s?: THREE.Scene) => Promise<unknown>;
      compile?: (o: THREE.Object3D, c: THREE.Camera, s?: THREE.Scene) => void;
    } | null;
    if (!r || !this.camera) return;
    if (typeof r.compileAsync === "function") {
      void r.compileAsync(root, this.camera, this.scene ?? undefined).catch(() => {});
    } else if (typeof r.compile === "function") {
      try {
        r.compile(root, this.camera, this.scene ?? undefined);
      } catch {
        // ignore
      }
    }
  }

  public preloadSpecies(speciesId: string): Promise<GLTF> {
    return this.loadSpecies(speciesId, true);
  }

  public loadSpecies(speciesId: string, priority = false): Promise<GLTF> {
    const key = speciesId.toLowerCase();
    const cached = sharedGltfCache.get(key);
    if (cached) return cached;

    const spec = getDinoSpec(key);
    const promise = (
      priority
        ? this.loader.loadAsync(`/models/dino/${spec.fileName}`)
        : new Promise<GLTF>((resolve, reject) => {
            this.queue.push({ key, fileName: spec.fileName, resolve, reject });
            this.drainQueue();
          })
    )
      .then(normalizeClipStartTimes)
      .catch((err) => {
        sharedGltfCache.delete(key);
        throw err;
      });
    sharedGltfCache.set(key, promise);
    return promise;
  }

  private drainQueue(): void {
    while (this.activeLoads < this.maxConcurrent && this.queue.length > 0) {
      const job = this.queue.shift()!;
      this.activeLoads++;
      this.loader
        .loadAsync(`/models/dino/${job.fileName}`)
        .then(job.resolve, job.reject)
        .finally(() => {
          this.activeLoads = Math.max(0, this.activeLoads - 1);
          this.drainQueue();
        });
    }
  }

  /**
   * Trả về Material dùng chung theo loài & chất lượng (không clone theo từng instance).
   * Trên mức LOW, tất cả Bot dùng thẳng MeshLambertMaterial dùng chung để giảm tải CPU/driver.
   */
  public getSpeciesMaterial(
    speciesId: string,
    origMat: THREE.Material | THREE.Material[],
    quality: GraphicsQuality,
    isBot = false,
    mutationsKey = "",
    skinId = "",
  ): THREE.Material | THREE.Material[] {
    return Array.isArray(origMat)
      ? origMat.map((m, idx) =>
          this.getOrCreateSpeciesSingle(speciesId, m, quality, isBot, idx, mutationsKey, skinId),
        )
      : this.getOrCreateSpeciesSingle(speciesId, origMat, quality, isBot, 0, mutationsKey, skinId);
  }

  private getOrCreateSpeciesSingle(
    speciesId: string,
    mat: THREE.Material,
    quality: GraphicsQuality,
    _isBot: boolean,
    slotIdx: number,
    mutationsKey: string,
    skinId: string,
  ): THREE.Material {
    const spKey = speciesId.toLowerCase();
    const cacheKey = `${spKey}:${quality}:${mutationsKey}:${skinId}:${mat.uuid}:${slotIdx}`;
    const cached = this.speciesMatCache.get(cacheKey);
    if (cached) return cached;

    const spec = getDinoSpec(spKey);
    const copy = mat.clone();
    bindShadowMaterial(copy);

    const preserveOriginalTex = Boolean(spec.isMythic);
    if (!preserveOriginalTex && spec.tintColor && "color" in copy && copy.color instanceof THREE.Color) {
      copy.color.multiply(new THREE.Color(spec.tintColor));
    }
    if (copy instanceof THREE.MeshStandardMaterial) {
      copy.metalness = Math.min(copy.metalness ?? 0, 0.06);
      copy.map = resolveSpeciesSkinTexture(spKey, copy.map);
      if (copy.map) {
        copy.map.colorSpace = THREE.SRGBColorSpace;
      }
      if (quality === "low") {
        const lift = liveTuningMutable.nightLift;
        copy.emissive.setRGB(
          Math.min(1, copy.emissive.r + lift * 0.0667),
          Math.min(1, copy.emissive.g + lift * 0.0784),
          Math.min(1, copy.emissive.b + lift * 0.0941),
        );
      }
      copy.userData.baseEmissive = copy.emissive.clone();
    }

    if (skinId && !mutationsKey && !preserveOriginalTex) {
      applySkinToMaterial(copy, skinId);
    }
    if (mutationsKey) {
      applyVisualMutationsToMaterial(copy, mutationsKey.split(","));
      if (copy instanceof THREE.MeshStandardMaterial) {
        copy.userData.baseEmissive = copy.emissive.clone();
      }
    }

    while (this.speciesMatCache.size >= 128) {
      const oldestKey = this.speciesMatCache.keys().next().value;
      if (oldestKey === undefined) break;
      this.speciesMatCache.delete(oldestKey);
    }
    this.speciesMatCache.set(cacheKey, copy);
    return copy;
  }

  /** Tái sử dụng 1 bản MeshLambertMaterial duy nhất cho tất cả khủng long cùng loài khi ở xa > 45m. */
  public getFarMaterial(
    origMat: THREE.Material | THREE.Material[],
    tintHex?: string,
    speciesId?: string,
  ): THREE.Material | THREE.Material[] {
    return Array.isArray(origMat)
      ? origMat.map((m) => this.getOrCreateFarSingle(m, tintHex, speciesId))
      : this.getOrCreateFarSingle(origMat, tintHex, speciesId);
  }

  private getOrCreateFarSingle(
    mat: THREE.Material,
    tintHex?: string,
    speciesId?: string,
  ): THREE.Material {
    if (!(mat instanceof THREE.MeshStandardMaterial)) return mat;
    const spKey = speciesId ? speciesId.toLowerCase() : "";
    const cacheKey = `${spKey}:${tintHex ?? ""}:${mat.uuid}`;
    const cached = this.farMatCache.get(cacheKey);
    if (cached) return cached;

    const spec = spKey ? getDinoSpec(spKey) : undefined;
    const preserveOriginalTex = Boolean(spec?.isMythic);
    const resolvedTint = preserveOriginalTex ? undefined : (tintHex ?? spec?.tintColor);
    const color = mat.color.clone();
    if (resolvedTint) {
      color.multiply(new THREE.Color(resolvedTint));
    }
    const resolvedMap = resolveSpeciesSkinTexture(spKey, mat.map);
    if (resolvedMap) {
      resolvedMap.colorSpace = THREE.SRGBColorSpace;
    }
    const lambert = new THREE.MeshLambertMaterial({
      color,
      map: resolvedMap,
      alphaTest: mat.alphaTest,
      transparent: mat.transparent,
      opacity: mat.opacity,
      side: mat.side,
      vertexColors: mat.vertexColors,
    });
    bindShadowMaterial(lambert);
    this.farMatCache.set(cacheKey, lambert);
    return lambert;
  }

  public syncLiveTuning(quality: GraphicsQuality): void {
    const lift = quality === "low" ? liveTuningMutable.nightLift : 0;
    for (const mat of this.speciesMatCache.values()) {
      if (mat instanceof THREE.MeshStandardMaterial) {
        const base = mat.userData.baseEmissive as THREE.Color | undefined;
        const br = base ? base.r : 0;
        const bg = base ? base.g : 0;
        const bb = base ? base.b : 0;
        mat.emissive.setRGB(
          Math.min(1, br + lift * 0.0667),
          Math.min(1, bg + lift * 0.0784),
          Math.min(1, bb + lift * 0.0941),
        );
      }
    }
  }

  public dispose(): void {
    if (activeDinoCache === this) {
      activeDinoCache = null;
    }
    this.queue.length = 0;
    this.shadowGeom.dispose();
    this.shadowMat.dispose();
    this.hpBgGeom.dispose();
    this.hpBgMat.dispose();
    this.hpFillGeom.dispose();
    this.hpFillGreenMat.dispose();
    this.hpFillYellowMat.dispose();
    this.hpFillRedMat.dispose();
    this.glowtailGeom.dispose();
    this.glowtailMat.dispose();
    this.proxyBoxGeom.dispose();
    this.proxyCarnMat.dispose();
    this.proxyHerbMat.dispose();
    this.carriedSkullGeom.dispose();
    this.carriedSkullMat.dispose();
    this.carriedEggGeom.dispose();
    this.carriedEggMat.dispose();
    this.carriedMeatGeom.dispose();
    this.carriedMeatMat.dispose();
    for (const mat of this.speciesMatCache.values()) {
      mat.dispose();
    }
    this.speciesMatCache.clear();
    for (const mat of this.farMatCache.values()) {
      mat.dispose();
    }
    this.farMatCache.clear();
    disposeProceduralSkinCache();
  }
}

function applySkinToMaterial(mat: THREE.Material, skinId: string): void {
  const hasColor = "color" in mat && mat.color instanceof THREE.Color;
  const std = mat instanceof THREE.MeshStandardMaterial ? mat : null;
  if (!hasColor) return;
  const col = (mat as THREE.MeshStandardMaterial).color;
  switch (skinId) {
    case "forest_moss":
      col.lerp(new THREE.Color("#4d7c4f"), 0.45);
      break;
    case "desert_gold":
      col.lerp(new THREE.Color("#d9a94e"), 0.48);
      break;
    case "obsidian_scale":
      col.multiply(new THREE.Color("#3b4252"));
      if (std) std.roughness = 0.55;
      break;
    case "crimson_ridge":
      col.lerp(new THREE.Color("#a83232"), 0.48);
      break;
  }
}

function applyVisualMutationsToMaterial(mat: THREE.Material, muts: string[]): void {
  const hasColor = "color" in mat && mat.color instanceof THREE.Color;
  const std = mat instanceof THREE.MeshStandardMaterial ? mat : null;
  for (const m of muts) {
    if (m === "albino") {
      if (hasColor) (mat as THREE.MeshStandardMaterial).color.lerp(new THREE.Color("#f0ebe1"), 0.58);
      if (std) std.roughness = 0.72;
    } else if (m === "melanistic") {
      if (hasColor) (mat as THREE.MeshStandardMaterial).color.multiply(new THREE.Color("#3a4252"));
      if (std) std.roughness = 0.65;
    } else if (m === "glimmer" && std) {
      std.roughness = 0.45;
      std.emissive.add(new THREE.Color("#3b3218").multiplyScalar(0.28));
    } else if (m === "glowtail" && std) {
      std.emissive.add(new THREE.Color("#38bdf8").multiplyScalar(0.32));
    } else if (m === "bloodmoon") {
      if (hasColor) (mat as THREE.MeshStandardMaterial).color.multiply(new THREE.Color("#8f2d2d"));
      if (std) std.emissive.add(new THREE.Color("#450a0a").multiplyScalar(0.35));
    }
  }
}