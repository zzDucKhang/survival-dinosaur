import {
  getTerrainHeight,
  isInsideLake,
  WORLD_CONFIG,
} from "../../config/world";
import { getLoadedWorldMathEngine } from "../../engine/wasmBridge";
import { buildMinimapInWorker } from "../../engine/workers/wasmWorkerClient";
import {
  bloodTrailsMutable,
  foodsMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";

interface LabelRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const LANDMARK_BOXES: LabelRect[] = [];

function drawLabelPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  baselineY: number,
  color: string,
  font = "600 11px Inter, system-ui, sans-serif",
): LabelRect {
  ctx.font = font;
  ctx.textAlign = "center";
  const w = ctx.measureText(text).width + 10;
  const h = 16;
  const rx = Math.max(4, Math.min(MAP_PX - w - 4, cx - w / 2));
  const ry = Math.max(4, Math.min(MAP_PX - h - 4, baselineY - 12));
  ctx.fillStyle = "rgba(2, 6, 23, 0.74)";
  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, 4);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillText(text, rx + w / 2, ry + 12);
  return { x1: rx - 2, y1: ry - 2, x2: rx + w + 2, y2: ry + h + 2 };
}

function rectsOverlap(a: LabelRect, b: LabelRect): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

export const MAP_PX = 600;
let cachedTerrainCanvas: HTMLCanvasElement | null = null;
let prewarmScheduled = false;

export function scheduleTerrainPrewarm(): void {
  if (cachedTerrainCanvas || prewarmScheduled || typeof window === "undefined") {
    return;
  }
  prewarmScheduled = true;
  const run = () => {
    void buildMinimapInWorker(MAP_PX).then((rgba) => {
      if (!cachedTerrainCanvas) {
        getOrBuildTerrainCanvas(rgba);
      }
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

export function worldToMap(wx: number, wz: number): [number, number] {
  const half = MAP_PX / 2;
  const scale = half / WORLD_CONFIG.islandLimit;
  return [half + wx * scale, half + wz * scale];
}

export function mapToWorld(mx: number, my: number): [number, number] {
  const half = MAP_PX / 2;
  const limit = WORLD_CONFIG.islandLimit;
  const scale = limit / half;
  const wx = Math.max(-limit, Math.min(limit, (mx - half) * scale));
  const wz = Math.max(-limit, Math.min(limit, (my - half) * scale));
  return [Math.round(wx), Math.round(wz)];
}

export function getOrBuildTerrainCanvas(
  precomputedRgba?: Uint8Array | null,
): HTMLCanvasElement {
  if (cachedTerrainCanvas) return cachedTerrainCanvas;
  const offscreen = document.createElement("canvas");
  offscreen.width = MAP_PX;
  offscreen.height = MAP_PX;
  const ctx = offscreen.getContext("2d");
  if (!ctx) return offscreen;

  const img = ctx.createImageData(MAP_PX, MAP_PX);
  const wasmRgba =
    precomputedRgba ??
    getLoadedWorldMathEngine()?.build_minimap_rgba(MAP_PX) ??
    null;

  if (wasmRgba && wasmRgba.length === img.data.length) {
    img.data.set(wasmRgba);
  } else {
    const step = 2;
    const half = MAP_PX / 2;
    const limit = WORLD_CONFIG.islandLimit;
    const invScale = limit / half;
    const data = img.data;
    for (let py = 0; py < MAP_PX; py += step) {
      const wz = Math.round(
        Math.max(-limit, Math.min(limit, (py + 1 - half) * invScale)),
      );
      for (let px = 0; px < MAP_PX; px += step) {
        const wx = Math.round(
          Math.max(-limit, Math.min(limit, (px + 1 - half) * invScale)),
        );
        const h = getTerrainHeight(wx, wz);
        let r = 61;
        let g = 107;
        let b = 60;
        if (isInsideLake(wx, wz) && h < -0.25) {
          r = 14;
          g = 140;
          b = 215;
        } else if (h < -0.5) {
          r = 58;
          g = 76;
          b = 46;
        } else if (h < 0.4) {
          r = 128;
          g = 114;
          b = 82;
        } else if (h < 7.5) {
          r = 56;
          g = 100;
          b = 58;
        } else if (h < 16.5) {
          r = 44;
          g = 82;
          b = 50;
        } else if (h < 28.0) {
          r = 88;
          g = 96;
          b = 108;
        } else {
          r = 142;
          g = 152;
          b = 166;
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

  // Lưới tọa độ 6x6
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1;
  const gridStep = MAP_PX / 6;
  for (let i = 1; i < 6; i++) {
    const pos = i * gridStep;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, MAP_PX);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(MAP_PX, pos);
    ctx.stroke();
  }

  const drawLakeOutline = (lx: number, lz: number, radius: number) => {
    const [sx, sy] = worldToMap(lx, lz);
    const rPx = (radius / WORLD_CONFIG.islandLimit) * (MAP_PX / 2);
    ctx.fillStyle = "rgba(14, 165, 233, 0.58)";
    ctx.strokeStyle = "rgba(125, 211, 252, 0.92)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, rPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  drawLakeOutline(
    WORLD_CONFIG.oasisX,
    WORLD_CONFIG.oasisZ,
    WORLD_CONFIG.oasisRadius,
  );
  drawLakeOutline(
    WORLD_CONFIG.highlandLakeX,
    WORLD_CONFIG.highlandLakeZ,
    WORLD_CONFIG.highlandLakeRadius,
  );

  const landmarks = [
    {
      label: "💧 Hồ Oasis",
      x: WORLD_CONFIG.oasisX,
      z: WORLD_CONFIG.oasisZ - 42,
      color: "#7dd3fc",
    },
    {
      label: "💧 Hồ Cao Nguyên",
      x: WORLD_CONFIG.highlandLakeX,
      z: WORLD_CONFIG.highlandLakeZ - 48,
      color: "#7dd3fc",
    },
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

  // Kim chỉ hướng la bàn góc viền bản đồ
  ctx.font = "700 10px Inter, system-ui, sans-serif";
  ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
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

  // 1. Vệt máu truy dấu
  for (let i = 0; i < bloodTrailsMutable.length; i++) {
    const bt = bloodTrailsMutable[i];
    const [bx, by] = worldToMap(bt.x, bt.z);
    ctx.fillStyle = "rgba(220, 38, 38, 0.72)";
    ctx.beginPath();
    ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Nguồn thức ăn
  for (const id in foodsMutable) {
    const f = foodsMutable[id];
    if (!f || f.amount <= 0) continue;
    const [fx, fy] = worldToMap(f.x, f.z);
    ctx.fillStyle = f.type === "meat" ? "#f43f5e" : "#86efac";
    if (f.type === "meat") {
      ctx.beginPath();
      ctx.moveTo(fx, fy - 5);
      ctx.lineTo(fx + 5, fy);
      ctx.lineTo(fx, fy + 5);
      ctx.lineTo(fx - 5, fy);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(fx - 3, fy - 3, 6, 6);
    }
  }

  // 3. Các sinh vật khác (ưu tiên đồng đội bầy đàn màu xanh dương, chống đè chữ)
  const labelCandidates: Array<{
    name: string;
    px: number;
    py: number;
    color: string;
    priority: number;
  }> = [];
  for (const id in playersMutable) {
    if (id === myId) continue;
    const p = playersMutable[id];
    if (!p) continue;
    const [px, py] = worldToMap(p.x, p.z);
    const isPackmate = Boolean(!p.isAi && myPackId && p.packId === myPackId);
    const isHunting = p.aiState === "CHASE" || p.aiState === "ATTACK";
    ctx.fillStyle = isPackmate
      ? "#38bdf8"
      : isHunting
        ? "#f97316"
        : p.diet === "herbivore"
          ? "#34d399"
          : p.isAi
            ? "#a78bfa"
            : "#ef4444";
    const radius = isPackmate
      ? 6.2
      : !p.isAi
        ? 6
        : p.growth && p.growth > 1.1
          ? 5.5
          : 4.2;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
    if (isPackmate) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    if (isPackmate || !p.isAi || (p.growth && p.growth >= 1.28)) {
      labelCandidates.push({
        name: p.name,
        px,
        py: py - 9,
        color: isPackmate ? "#7dd3fc" : !p.isAi ? "#fca5a5" : "#e9d5ff",
        priority: isPackmate ? 3 : !p.isAi ? 2 : 1,
      });
    }
  }

  labelCandidates.sort((a, b) => b.priority - a.priority);
  const drawnBoxes: LabelRect[] = [...LANDMARK_BOXES];
  ctx.font = "600 10.5px Inter, system-ui, sans-serif";
  for (const item of labelCandidates) {
    const w = ctx.measureText(item.name).width + 10;
    const box: LabelRect = {
      x1: item.px - w / 2 - 2,
      y1: item.py - 14,
      x2: item.px + w / 2 + 2,
      y2: item.py + 4,
    };
    if (drawnBoxes.some((b) => rectsOverlap(b, box))) continue;
    drawnBoxes.push(
      drawLabelPill(
        ctx,
        item.name,
        item.px,
        item.py,
        item.color,
        "600 10.5px Inter, system-ui, sans-serif",
      ),
    );
  }

  const [meX, meY] = worldToMap(
    localTransformMutable.x,
    localTransformMutable.z,
  );

  // 4. Đường dẫn & điểm ghim Waypoint
  if (waypoint) {
    const [wx, wy] = worldToMap(waypoint.x, waypoint.z);
    const distM = Math.round(
      Math.hypot(
        waypoint.x - localTransformMutable.x,
        waypoint.z - localTransformMutable.z,
      ),
    );
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = "rgba(250, 204, 21, 0.9)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(meX, meY);
    ctx.lineTo(wx, wy);
    ctx.stroke();
    ctx.restore();
    const pulse = 9 + Math.sin(now * 0.008) * 3.5;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(wx, wy, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(wx, wy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "bold 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef08a";
    ctx.fillText(`📍 ${distM}m`, wx, wy - 14);
  }

  // 5. Người chơi hiện tại
  const rot = localTransformMutable.rot;
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(meX, meY);
  ctx.lineTo(meX + Math.sin(rot) * 20, meY + Math.cos(rot) * 20);
  ctx.stroke();
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(meX, meY, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}