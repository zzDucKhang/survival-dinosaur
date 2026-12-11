import { getTerrainHeight, isInsideLake, WORLD_CONFIG } from "../../config/world";
import { getLoadedWorldMathEngine } from "../../engine/wasmBridge";
import {
  buildMinimapInWorker,
  buildMinimapRegionInWorker,
} from "../../engine/workers/wasmWorkerClient";
import { localEngineMutable, localTransformMutable } from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";
import { drawLabelPill, drawMapDynamicOverlay, type LabelRect, MAP_PX } from "./mapOverlay";

export { MAP_PX } from "./mapOverlay";
export const MAP_ZOOM_SPANS = [512, 1024, 2048] as const;
export type MapZoomSpan = (typeof MAP_ZOOM_SPANS)[number];

const BIOME_NAMES = ["Đồng cỏ", "Rừng thông", "Đầm lầy", "Sa mạc", "Cao nguyên"] as const;
const LANDMARK_BOXES: LabelRect[] = [];

let cachedTerrainCanvas: HTMLCanvasElement | null = null;
let prewarmScheduled = false;

export function getBiomeDisplayName(wx: number, wz: number): string {
  const id = getLoadedWorldMathEngine()?.sample_biome_id(wx, wz) ?? 0;
  return BIOME_NAMES[id] ?? BIOME_NAMES[0];
}

export function regionWorldToMap(
  wx: number,
  wz: number,
  centerX: number,
  centerZ: number,
  span: number,
): [number, number] {
  const half = MAP_PX * 0.5;
  const scale = MAP_PX / span;
  return [half + (wx - centerX) * scale, half + (wz - centerZ) * scale];
}

export function regionMapToWorld(
  mx: number,
  my: number,
  centerX: number,
  centerZ: number,
  span: number,
): [number, number] {
  const half = MAP_PX * 0.5;
  const invScale = span / MAP_PX;
  return [
    Math.round(centerX + (mx - half) * invScale),
    Math.round(centerZ + (my - half) * invScale),
  ];
}

export function worldToMap(wx: number, wz: number): [number, number] {
  return regionWorldToMap(wx, wz, 0, 0, WORLD_CONFIG.islandLimit * 2);
}

export function mapToWorld(mx: number, my: number): [number, number] {
  const limit = WORLD_CONFIG.islandLimit;
  const [wx, wz] = regionMapToWorld(mx, my, 0, 0, limit * 2);
  return [Math.max(-limit, Math.min(limit, wx)), Math.max(-limit, Math.min(limit, wz))];
}

function drawRgbaToCanvas(canvas: HTMLCanvasElement, rgba: Uint8Array): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(MAP_PX, MAP_PX);
  if (rgba.length === img.data.length) {
    img.data.set(rgba);
    ctx.putImageData(img, 0, 0);
  }
}

class InfiniteRegionCache {
  private readonly canvas: HTMLCanvasElement | null =
    typeof document !== "undefined" ? document.createElement("canvas") : null;
  private hasRegion = false;
  private cachedX = 0;
  private cachedZ = 0;
  private cachedSpan = 1024;
  private cachedSeed = -1;

  private latestReqId = 0;
  private inFlight = false;
  private reqX = 0;
  private reqZ = 0;
  private reqSpan = 1024;
  private reqSeed = -1;

  constructor() {
    if (this.canvas) {
      this.canvas.width = MAP_PX;
      this.canvas.height = MAP_PX;
    }
  }

  public prewarm(centerX: number, centerZ: number, span: number): void {
    if (!this.canvas || this.hasRegion || this.inFlight) return;
    this.requestRegion(centerX, centerZ, span, localEngineMutable.worldSeed);
  }

  private requestRegion(cx: number, cz: number, span: number, seed: number): void {
    const reqId = ++this.latestReqId;
    this.inFlight = true;
    this.reqX = cx;
    this.reqZ = cz;
    this.reqSpan = span;
    this.reqSeed = seed;

    void buildMinimapRegionInWorker(cx, cz, span, MAP_PX).then((rgba) => {
      if (reqId === this.latestReqId) this.inFlight = false;
      if (!rgba || !this.canvas || reqId !== this.latestReqId) return;
      if (localEngineMutable.worldSeed !== seed) return;
      drawRgbaToCanvas(this.canvas, rgba);
      this.cachedX = cx;
      this.cachedZ = cz;
      this.cachedSpan = span;
      this.cachedSeed = seed;
      this.hasRegion = true;
    });
  }

  public renderFrame(
    ctx: CanvasRenderingContext2D,
    now: number,
    viewX: number,
    viewZ: number,
    viewSpan: number,
    myId: string | null,
    myPackId: string,
    waypoint: MapWaypoint | null,
  ): void {
    const curSeed = localEngineMutable.worldSeed;
    if (this.cachedSeed !== curSeed) {
      this.hasRegion = false;
      this.cachedSeed = curSeed;
    }

    const needRefresh =
      !this.hasRegion ||
      this.cachedSpan !== viewSpan ||
      Math.abs(viewX - this.cachedX) > viewSpan * 0.15 ||
      Math.abs(viewZ - this.cachedZ) > viewSpan * 0.15;

    const reqCovered =
      this.inFlight &&
      this.reqSeed === curSeed &&
      this.reqSpan === viewSpan &&
      Math.abs(viewX - this.reqX) <= viewSpan * 0.15 &&
      Math.abs(viewZ - this.reqZ) <= viewSpan * 0.15;

    if (needRefresh && !reqCovered) {
      this.requestRegion(viewX, viewZ, viewSpan, curSeed);
    }

    ctx.fillStyle = "#1b1713";
    ctx.fillRect(0, 0, MAP_PX, MAP_PX);

    if (this.canvas && this.hasRegion) {
      const scale = this.cachedSpan / viewSpan;
      const drawSize = MAP_PX * scale;
      const pxPerMeter = MAP_PX / viewSpan;
      const offsetX = (this.cachedX - viewX) * pxPerMeter + (MAP_PX - drawSize) * 0.5;
      const offsetY = (this.cachedZ - viewZ) * pxPerMeter + (MAP_PX - drawSize) * 0.5;
      ctx.drawImage(this.canvas, offsetX, offsetY, drawSize, drawSize);
      ctx.fillStyle = "rgba(27, 23, 19, 0.24)";
      ctx.fillRect(0, 0, MAP_PX, MAP_PX);
    }

    drawInfiniteGrid(ctx, viewX, viewZ, viewSpan);
    drawMapDynamicOverlay(
      ctx,
      (wx, wz) => regionWorldToMap(wx, wz, viewX, viewZ, viewSpan),
      now,
      myId,
      myPackId,
      waypoint,
      [],
    );
  }
}

function drawInfiniteGrid(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerZ: number,
  span: number,
): void {
  const step = span >= 2048 ? 256 : span >= 1024 ? 128 : 64;
  const minX = centerX - span * 0.5;
  const maxX = centerX + span * 0.5;
  const minZ = centerZ - span * 0.5;
  const maxZ = centerZ + span * 0.5;

  ctx.strokeStyle = "rgba(214, 195, 165, 0.12)";
  ctx.lineWidth = 1;
  ctx.font = "600 9.5px ui-monospace, Consolas, monospace";
  ctx.fillStyle = "rgba(214, 195, 165, 0.62)";

  for (let gx = Math.ceil(minX / step) * step; gx <= maxX; gx += step) {
    const [sx] = regionWorldToMap(gx, centerZ, centerX, centerZ, span);
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, MAP_PX);
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillText(`${Math.round(gx)}`, sx + 3, 12);
  }
  for (let gz = Math.ceil(minZ / step) * step; gz <= maxZ; gz += step) {
    const [, sy] = regionWorldToMap(centerX, gz, centerX, centerZ, span);
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.lineTo(MAP_PX, sy);
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillText(`${Math.round(gz)}`, 4, sy - 3);
  }

  ctx.font = "700 10px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(245, 239, 230, 0.72)";
  ctx.textAlign = "center";
  ctx.fillText("BẮC (N)", MAP_PX / 2, 14);
  ctx.fillText("NAM (S)", MAP_PX / 2, MAP_PX - 6);
}

const infiniteRegionCache = new InfiniteRegionCache();

export function renderInfiniteWorldMapFrame(
  ctx: CanvasRenderingContext2D,
  now: number,
  viewCenterX: number,
  viewCenterZ: number,
  viewSpan: number,
  myId: string | null,
  myPackId: string,
  waypoint: MapWaypoint | null,
): void {
  infiniteRegionCache.renderFrame(
    ctx,
    now,
    viewCenterX,
    viewCenterZ,
    viewSpan,
    myId,
    myPackId,
    waypoint,
  );
}

export function scheduleTerrainPrewarm(): void {
  if (prewarmScheduled || typeof window === "undefined") return;
  if (WORLD_CONFIG.infiniteWorld) {
    prewarmScheduled = true;
    window.setTimeout(() => {
      infiniteRegionCache.prewarm(localTransformMutable.x, localTransformMutable.z, 1024);
    }, 350);
    return;
  }
  if (cachedTerrainCanvas) return;
  prewarmScheduled = true;
  const run = () => {
    void buildMinimapInWorker(MAP_PX).then((rgba) => {
      if (!cachedTerrainCanvas) getOrBuildTerrainCanvas(rgba);
    });
  };
  const win = window as unknown as {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => void;
  };
  if (typeof win.requestIdleCallback === "function") {
    win.requestIdleCallback(run, { timeout: 1500 });
  } else {
    window.setTimeout(run, 350);
  }
}

export function getOrBuildTerrainCanvas(precomputedRgba?: Uint8Array | null): HTMLCanvasElement {
  if (cachedTerrainCanvas) return cachedTerrainCanvas;
  const offscreen = document.createElement("canvas");
  offscreen.width = MAP_PX;
  offscreen.height = MAP_PX;
  const ctx = offscreen.getContext("2d");
  if (!ctx) return offscreen;

  const img = ctx.createImageData(MAP_PX, MAP_PX);
  const wasmRgba = precomputedRgba ?? getLoadedWorldMathEngine()?.build_minimap_rgba(MAP_PX) ?? null;

  if (wasmRgba && wasmRgba.length === img.data.length) {
    img.data.set(wasmRgba);
  } else {
    const step = 2;
    const half = MAP_PX / 2;
    const limit = WORLD_CONFIG.islandLimit;
    const invScale = limit / half;
    const data = img.data;
    for (let py = 0; py < MAP_PX; py += step) {
      const wz = Math.round(Math.max(-limit, Math.min(limit, (py + 1 - half) * invScale)));
      for (let px = 0; px < MAP_PX; px += step) {
        const wx = Math.round(Math.max(-limit, Math.min(limit, (px + 1 - half) * invScale)));
        const h = getTerrainHeight(wx, wz);
        let r = 61;
        let g = 107;
        let b = 60;
        if (isInsideLake(wx, wz) && h < -0.25) {
          r = 14; g = 140; b = 215;
        } else if (h < -0.5) {
          r = 58; g = 76; b = 46;
        } else if (h < 0.4) {
          r = 128; g = 114; b = 82;
        } else if (h < 7.5) {
          r = 56; g = 100; b = 58;
        } else if (h < 16.5) {
          r = 44; g = 82; b = 50;
        } else if (h < 28.0) {
          r = 88; g = 96; b = 108;
        } else {
          r = 142; g = 152; b = 166;
        }
        const modVal = ((h % 8) + 8) % 8;
        if (modVal < 0.32) {
          r = Math.max(0, r - 18);
          g = Math.max(0, g - 18);
          b = Math.max(0, b - 18);
        }
        for (let dy = 0; dy < step && py + dy < MAP_PX; dy++) {
          for (let dx = 0; dx < step && px + dx < MAP_PX; dx++) {
            const idx = ((py + dy) * MAP_PX + (px + dx)) * 4;
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = 255;
          }
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  ctx.fillStyle = "rgba(27, 23, 19, 0.24)";
  ctx.fillRect(0, 0, MAP_PX, MAP_PX);

  ctx.strokeStyle = "rgba(214, 195, 165, 0.12)";
  ctx.lineWidth = 1;
  const gridStep = MAP_PX / 6;
  for (let i = 1; i < 6; i++) {
    const pos = i * gridStep;
    ctx.beginPath(); ctx.moveTo(pos, 0); ctx.lineTo(pos, MAP_PX); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, pos); ctx.lineTo(MAP_PX, pos); ctx.stroke();
  }

  const drawLakeOutline = (lx: number, lz: number, radius: number) => {
    const [sx, sy] = worldToMap(lx, lz);
    const rPx = (radius / WORLD_CONFIG.islandLimit) * (MAP_PX / 2);
    ctx.fillStyle = "rgba(14, 165, 233, 0.58)";
    ctx.strokeStyle = "rgba(125, 211, 252, 0.92)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(sx, sy, rPx, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  drawLakeOutline(WORLD_CONFIG.oasisX, WORLD_CONFIG.oasisZ, WORLD_CONFIG.oasisRadius);
  drawLakeOutline(WORLD_CONFIG.highlandLakeX, WORLD_CONFIG.highlandLakeZ, WORLD_CONFIG.highlandLakeRadius);

  const landmarks = [
    { label: "💧 Hồ Oasis", x: WORLD_CONFIG.oasisX, z: WORLD_CONFIG.oasisZ - 42, color: "#7dd3fc" },
    { label: "💧 Hồ Cao Nguyên", x: WORLD_CONFIG.highlandLakeX, z: WORLD_CONFIG.highlandLakeZ - 48, color: "#7dd3fc" },
    { label: "🏔️ Núi Đá Đông Nam", x: 215, z: 175, color: "#e2e8f0" },
    { label: "🏔️ Đỉnh Tây Bắc", x: -220, z: -165, color: "#e2e8f0" },
    { label: "🌿 Thung Lũng", x: -165, z: -28, color: "#bbf7d0" },
    { label: "⭐ Trung Tâm", x: 0, z: 36, color: "#fef08a" },
  ];
  LANDMARK_BOXES.length = 0;
  for (const lm of landmarks) {
    const [lx, ly] = worldToMap(lm.x, lm.z);
    LANDMARK_BOXES.push(drawLabelPill(ctx, lm.label, lx, ly, lm.color));
  }

  ctx.font = "700 10px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(245, 239, 230, 0.72)";
  ctx.textAlign = "center";
  ctx.fillText("BẮC (N)", MAP_PX / 2, 14);
  ctx.fillText("NAM (S)", MAP_PX / 2, MAP_PX - 6);

  cachedTerrainCanvas = offscreen;
  return offscreen;
}

export function renderWorldMapFrame(
  ctx: CanvasRenderingContext2D,
  bgCanvas: HTMLCanvasElement,
  now: number,
  myId: string | null,
  myPackId: string,
  waypoint: MapWaypoint | null,
): void {
  ctx.clearRect(0, 0, MAP_PX, MAP_PX);
  ctx.drawImage(bgCanvas, 0, 0);
  drawMapDynamicOverlay(ctx, worldToMap, now, myId, myPackId, waypoint, LANDMARK_BOXES);
}
