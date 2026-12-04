import {
  bloodTrailsMutable,
  foodsMutable,
  localTransformMutable,
  playersMutable,
} from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";

export const MAP_PX = 600;

export interface LabelRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export function drawLabelPill(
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

export function drawMapDynamicOverlay(
  ctx: CanvasRenderingContext2D,
  toCanvas: (wx: number, wz: number) => [number, number],
  now: number,
  myId: string | null,
  myPackId: string,
  waypoint: MapWaypoint | null,
  blockedBoxes: readonly LabelRect[],
): void {
  // 1. Vệt máu truy dấu
  for (let i = 0; i < bloodTrailsMutable.length; i++) {
    const bt = bloodTrailsMutable[i];
    const [bx, by] = toCanvas(bt.x, bt.z);
    if (bx < -8 || bx > MAP_PX + 8 || by < -8 || by > MAP_PX + 8) continue;
    ctx.fillStyle = "rgba(220, 38, 38, 0.72)";
    ctx.beginPath();
    ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Nguồn thức ăn
  for (const id in foodsMutable) {
    const f = foodsMutable[id];
    if (!f || f.amount <= 0) continue;
    const [fx, fy] = toCanvas(f.x, f.z);
    if (fx < -8 || fx > MAP_PX + 8 || fy < -8 || fy > MAP_PX + 8) continue;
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
    const [px, py] = toCanvas(p.x, p.z);
    if (px < -16 || px > MAP_PX + 16 || py < -16 || py > MAP_PX + 16) continue;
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
  const drawnBoxes: LabelRect[] = [...blockedBoxes];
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

  const [meX, meY] = toCanvas(localTransformMutable.x, localTransformMutable.z);

  // 4. Đường dẫn & điểm ghim Waypoint (kẹp vào mép bản đồ nếu nằm ngoài vùng hiển thị)
  if (waypoint) {
    const [rawWx, rawWy] = toCanvas(waypoint.x, waypoint.z);
    const pad = 16;
    const wx = Math.max(pad, Math.min(MAP_PX - pad, rawWx));
    const wy = Math.max(pad, Math.min(MAP_PX - pad, rawWy));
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
    ctx.fillText(`📍 ${distM}m`, wx, wy > 26 ? wy - 14 : wy + 22);
  }

  // 5. Người chơi hiện tại
  if (meX >= -24 && meX <= MAP_PX + 24 && meY >= -24 && meY <= MAP_PX + 24) {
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
}
