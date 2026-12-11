import {
  bloodTrailsMutable,
  foodsMutable,
  localTransformMutable,
  migrationZoneMutable,
  nestsMutable,
  playersMutable,
  wildNestsMutable,
  worldEventsMutable,
  worldTrophiesMutable,
} from "../../store/mutableCache";
import type { MapWaypoint } from "../../types";

export const MAP_PX = 600;

export interface LabelRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const LEGEND_BOX: LabelRect = {
  x1: MAP_PX - 114,
  y1: 24,
  x2: MAP_PX - 6,
  y2: 204,
};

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
  ctx.fillStyle = "rgba(22, 19, 16, 0.88)";
  ctx.strokeStyle = "rgba(214, 195, 165, 0.24)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(rx, ry, w, h, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillText(text, rx + w / 2, ry + 12);
  return { x1: rx - 2, y1: ry - 2, x2: rx + w + 2, y2: ry + h + 2 };
}

function rectsOverlap(a: LabelRect, b: LabelRect): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

function drawRightEdgeLegend(ctx: CanvasRenderingContext2D): void {
  const x = LEGEND_BOX.x1 + 2;
  const y = LEGEND_BOX.y1 + 2;
  const w = LEGEND_BOX.x2 - LEGEND_BOX.x1 - 4;
  const h = LEGEND_BOX.y2 - LEGEND_BOX.y1 - 4;

  ctx.save();
  ctx.fillStyle = "rgba(27, 23, 19, 0.86)";
  ctx.strokeStyle = "rgba(214, 195, 165, 0.26)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = "700 9.5px Inter, system-ui, sans-serif";
  ctx.fillStyle = "#f59e0b";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("CHÚ GIẢI", x + 8, y + 13);

  ctx.strokeStyle = "rgba(214, 195, 165, 0.16)";
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 22);
  ctx.lineTo(x + w - 8, y + 22);
  ctx.stroke();

  const entries: Array<{ dot?: string; emoji?: string; label: string }> = [
    { dot: "#f59e0b", label: "Bạn" },
    { dot: "#38bdf8", label: "Bầy đàn" },
    { dot: "#ef4444", label: "Người chơi" },
    { dot: "#34d399", label: "Ăn cỏ" },
    { dot: "#a78bfa", label: "Ăn thịt AI" },
    { dot: "#f43f5e", label: "Thịt / Máu" },
    { dot: "#86efac", label: "Cây cỏ" },
    { emoji: "🪺", label: "Tổ của bạn" },
    { emoji: "👑", label: "Boss / Cup" },
  ];

  ctx.font = "600 9.5px Inter, system-ui, sans-serif";
  entries.forEach((item, idx) => {
    const rowY = y + 34 + idx * 15.5;
    if (item.dot) {
      ctx.fillStyle = item.dot;
      ctx.beginPath();
      ctx.arc(x + 13, rowY, 3.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.emoji) {
      ctx.font = "10px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(item.emoji, x + 13, rowY);
      ctx.font = "600 9.5px Inter, system-ui, sans-serif";
      ctx.textAlign = "left";
    }
    ctx.fillStyle = "#e2d8c8";
    ctx.fillText(item.label, x + 22, rowY);
  });

  ctx.restore();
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

  // 2.5. Tổ của mình, Tổ Hoang Dã AI & Chiến lợi phẩm
  for (const id in nestsMutable) {
    const n = nestsMutable[id];
    if (!n || n.ownerId !== myId) continue;
    const [nx, ny] = toCanvas(n.x, n.z);
    if (nx < -12 || nx > MAP_PX + 12 || ny < -12 || ny > MAP_PX + 12) continue;
    ctx.font = "14px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🪺", nx, ny);
  }

  for (const id in wildNestsMutable) {
    const wn = wildNestsMutable[id];
    if (!wn) continue;
    const [wx, wy] = toCanvas(wn.x, wn.z);
    if (wx < -14 || wx > MAP_PX + 14 || wy < -14 || wy > MAP_PX + 14) continue;
    ctx.fillStyle =
      wn.tier >= 3
        ? "rgba(220, 38, 38, 0.35)"
        : wn.tier === 2
          ? "rgba(217, 119, 6, 0.35)"
          : "rgba(234, 179, 8, 0.3)";
    ctx.beginPath();
    ctx.arc(wx, wy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⚔️", wx, wy);
  }

  for (const id in worldTrophiesMutable) {
    const t = worldTrophiesMutable[id];
    if (!t || t.carrierId) continue;
    const [tx, ty] = toCanvas(t.x, t.z);
    if (tx < -12 || tx > MAP_PX + 12 || ty < -12 || ty > MAP_PX + 12) continue;
    ctx.font = "12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👑", tx, ty);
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
        ? "#f59e0b"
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
      ctx.strokeStyle = "#f5efe6";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    if (isPackmate || !p.isAi || (p.growth && p.growth >= 1.28)) {
      labelCandidates.push({
        name: p.name,
        px,
        py: py - 9,
        color: isPackmate ? "#7dd3fc" : !p.isAi ? "#fca5a5" : "#e2d8c8",
        priority: isPackmate ? 3 : !p.isAi ? 2 : 1,
      });
    }
  }

  labelCandidates.sort((a, b) => b.priority - a.priority);
  const drawnBoxes: LabelRect[] = [...blockedBoxes, LEGEND_BOX];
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

  const mz = migrationZoneMutable.value;
  if (mz && mz.active) {
    const [mx, my] = toCanvas(mz.x, mz.z);
    const [ex] = toCanvas(mz.x + mz.radius, mz.z);
    const rPx = Math.max(12, Math.abs(ex - mx));
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2;
    ctx.fillStyle = "rgba(217, 119, 6, 0.12)";
    ctx.beginPath();
    ctx.arc(mx, my, rPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    const mm = Math.floor(mz.timeLeftSec / 60);
    const ss = Math.floor(mz.timeLeftSec % 60);
    drawLabelPill(
      ctx,
      `🌿 Vùng Di Cư • ${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`,
      mx,
      my - rPx - 6,
      "#fde68a",
    );
  }

  if (
    worldEventsMutable.bossId &&
    worldEventsMutable.bossX !== undefined &&
    worldEventsMutable.bossZ !== undefined
  ) {
    const [bx, by] = toCanvas(
      worldEventsMutable.bossX,
      worldEventsMutable.bossZ,
    );
    ctx.fillStyle = "rgba(220, 38, 38, 0.42)";
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "14px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👑", bx, by);
    drawLabelPill(ctx, "👑 BOSS", bx, by - 14, "#fca5a5");
  }

  const [meX, meY] = toCanvas(localTransformMutable.x, localTransformMutable.z);

  // 4. Đường dẫn & điểm ghim Waypoint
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
    ctx.strokeStyle = "rgba(245, 158, 11, 0.9)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(meX, meY);
    ctx.lineTo(wx, wy);
    ctx.stroke();
    ctx.restore();
    const pulse = 9 + Math.sin(now * 0.008) * 3.5;
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(wx, wy, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.arc(wx, wy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "bold 12px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fde68a";
    ctx.fillText(`📍 ${distM}m`, wx, wy > 26 ? wy - 14 : wy + 22);
  }

  // 5. Người chơi hiện tại
  if (meX >= -24 && meX <= MAP_PX + 24 && meY >= -24 && meY <= MAP_PX + 24) {
    const rot = localTransformMutable.rot;
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(meX, meY);
    ctx.lineTo(meX + Math.sin(rot) * 20, meY + Math.cos(rot) * 20);
    ctx.stroke();
    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = "#1b1713";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(meX, meY, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 6. Chú giải gọn dọc mép phải (>80% khung bản đồ thoáng rõ)
  drawRightEdgeLegend(ctx);
}
