import * as THREE from "three";

const proceduralTexCache = new Map<string, THREE.CanvasTexture>();

function hash2(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoise2D(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2D(x * freq, y * freq, seed + i * 31);
    freq *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function buildReptileHideTexture(
  cacheKey: string,
  seed: number,
  baseRgb: [number, number, number],
  darkRgb: [number, number, number],
  accentRgb: [number, number, number],
  stripeFreq: number,
): THREE.CanvasTexture {
  const cached = proceduralTexCache.get(cacheKey);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const macro = fbm(u * 6, v * 6, seed, 4);
      const micro = fbm(u * 38, v * 38, seed + 99, 3);
      const scaleCell = Math.abs(Math.sin(u * 95 + macro * 4) * Math.cos(v * 95 + micro * 3));
      const stripe = Math.pow(
        Math.max(0, Math.sin((u * stripeFreq + macro * 1.4) * Math.PI)),
        1.8,
      );

      let r = lerp(baseRgb[0], darkRgb[0], stripe * 0.72 + (1 - scaleCell) * 0.22);
      let g = lerp(baseRgb[1], darkRgb[1], stripe * 0.72 + (1 - scaleCell) * 0.22);
      let b = lerp(baseRgb[2], darkRgb[2], stripe * 0.72 + (1 - scaleCell) * 0.22);

      const accentMix = Math.max(0, (macro - 0.52) * 1.8) * 0.55;
      r = lerp(r, accentRgb[0], accentMix) + (micro - 0.5) * 22;
      g = lerp(g, accentRgb[1], accentMix) + (micro - 0.5) * 20;
      b = lerp(b, accentRgb[2], accentMix) + (micro - 0.5) * 16;

      const o = (py * size + px) * 4;
      data[o] = Math.max(0, Math.min(255, r));
      data[o + 1] = Math.max(0, Math.min(255, g));
      data[o + 2] = Math.max(0, Math.min(255, b));
      data[o + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  proceduralTexCache.set(cacheKey, tex);
  return tex;
}

function buildMammothFurTexture(): THREE.CanvasTexture {
  const cached = proceduralTexCache.get("mammoth");
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const macro = fbm(u * 5, v * 5, 701, 3);
      // Sợi lông dài theo chiều dọc
      const strand = fbm(u * 72, v * 11 + macro * 2, 733, 3);
      const fine = valueNoise2D(u * 140, v * 28, 761);

      const dark = Math.max(0, Math.min(1, 0.35 + (1 - strand) * 0.55));
      let r = lerp(118, 52, dark) + (fine - 0.5) * 24 + (macro - 0.5) * 22;
      let g = lerp(74, 33, dark) + (fine - 0.5) * 16 + (macro - 0.5) * 14;
      let b = lerp(46, 22, dark) + (fine - 0.5) * 12 + (macro - 0.5) * 10;

      const o = (py * size + px) * 4;
      data[o] = Math.max(0, Math.min(255, r));
      data[o + 1] = Math.max(0, Math.min(255, g));
      data[o + 2] = Math.max(0, Math.min(255, b));
      data[o + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  proceduralTexCache.set("mammoth", tex);
  return tex;
}

/**
 * Tăng độ đậm/tương phản và áp bảng màu riêng cho T-Rex Apex / Alpha
 * trong khi giữ nguyên chi tiết mắt, răng, lưỡi, vảy của texture gốc.
 */
function buildEnhancedTrexTexture(
  cacheKey: string,
  srcMap: THREE.Texture | null,
  tint: [number, number, number],
  contrast: number,
  saturation: number,
): THREE.CanvasTexture | null {
  const cached = proceduralTexCache.get(cacheKey);
  if (cached) return cached;
  const imgObj = srcMap?.image as CanvasImageSource & { width?: number; height?: number } | undefined;
  if (!imgObj || !imgObj.width || !imgObj.height) return null;

  const w = Math.min(512, imgObj.width);
  const h = Math.min(512, imgObj.height);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(imgObj, 0, 0, w, h);

  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] / 255;
    let g = data[i + 1] / 255;
    let b = data[i + 2] / 255;

    // Tăng tương phản
    r = (r - 0.5) * contrast + 0.5;
    g = (g - 0.5) * contrast + 0.5;
    b = (b - 0.5) * contrast + 0.5;

    // Tăng độ bão hòa màu
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    r = lum + (r - lum) * saturation;
    g = lum + (g - lum) * saturation;
    b = lum + (b - lum) * saturation;

    // Áp sắc thái loài (Apex hổ phách-đồng đậm / Alpha rêu-đá đậm)
    r *= tint[0];
    g *= tint[1];
    b *= tint[2];

    data[i] = Math.max(0, Math.min(255, r * 255));
    data[i + 1] = Math.max(0, Math.min(255, g * 255));
    data[i + 2] = Math.max(0, Math.min(255, b * 255));
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = srcMap?.flipY ?? false;
  tex.wrapS = srcMap?.wrapS ?? THREE.RepeatWrapping;
  tex.wrapT = srcMap?.wrapT ?? THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  proceduralTexCache.set(cacheKey, tex);
  return tex;
}

/**
 * Trả về texture da chân thực cho các loài có texture nén bị sai/nhạt:
 * - `tricera`, `stego`, `mammoth`: thay thế texture T-Rex bị đóng gói nhầm bằng da/lông riêng.
 * - `trex` (Apex), `t-rex` (Alpha): giữ nguyên chi tiết mắt/vảy gốc nhưng tăng sắc độ & tương phản.
 */
export function resolveSpeciesSkinTexture(
  speciesId: string,
  origMap: THREE.Texture | null,
): THREE.Texture | null {
  switch (speciesId.toLowerCase()) {
    case "tricera":
      return buildReptileHideTexture(
        "tricera",
        103,
        [156, 104, 62],   // Nâu đất ấm
        [62, 46, 38],     // Xám đen diềm sừng/lưng
        [194, 146, 92],   // Vàng cát hông
        5.0,
      );
    case "stego":
      return buildReptileHideTexture(
        "stego",
        211,
        [86, 118, 60],    // Xanh rêu rừng
        [44, 60, 36],     // Rêu sẫm
        [168, 86, 48],    // Cam đất gai lưng
        6.0,
      );
    case "mammoth":
      return buildMammothFurTexture();
    case "trex":
      return buildEnhancedTrexTexture("trex_apex", origMap, [1.14, 0.86, 0.64], 1.22, 1.35) ?? origMap;
    case "t-rex":
      return buildEnhancedTrexTexture("trex_alpha", origMap, [0.88, 1.02, 0.78], 1.2, 1.28) ?? origMap;
    default:
      return origMap;
  }
}

export function disposeProceduralSkinCache(): void {
  for (const tex of proceduralTexCache.values()) {
    tex.dispose();
  }
  proceduralTexCache.clear();
}
