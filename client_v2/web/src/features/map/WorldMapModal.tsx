import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getTerrainHeight, WORLD_CONFIG } from "../../config/world";
import { getLoadedWorldMathEngine } from "../../engine/wasmBridge";
import { localTransformMutable } from "../../store/mutableCache";
import { useGameStore } from "../../store/useGameStore";
import {
  getBiomeDisplayName,
  getOrBuildTerrainCanvas,
  MAP_PX,
  MAP_ZOOM_SPANS,
  mapToWorld,
  type MapZoomSpan,
  regionMapToWorld,
  renderInfiniteWorldMapFrame,
  renderWorldMapFrame,
} from "./mapRenderer";

const btnStyle = (active = false): React.CSSProperties => ({
  background: active ? "rgba(16, 185, 129, 0.28)" : "#1e293b",
  border: active
    ? "1px solid #10b981"
    : "1px solid rgba(56, 189, 248, 0.45)",
  color: active ? "#4ade80" : "#7dd3fc",
  padding: "5px 9px",
  borderRadius: "7px",
  fontSize: "11px",
  fontWeight: 700,
  cursor: "pointer",
});

export const WorldMapModal: React.FC = () => {
  const isMapOpen = useGameStore((s) => s.isMapOpen);
  const setMapOpen = useGameStore((s) => s.setMapOpen);
  const mapWaypoint = useGameStore((s) => s.mapWaypoint);
  const setMapWaypoint = useGameStore((s) => s.setMapWaypoint);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coordLabelRef = useRef<HTMLDivElement>(null);
  const backdropPressRef = useRef(false);
  const [isRound, setIsRound] = useState(false);
  const [zoomSpan, setZoomSpan] = useState<MapZoomSpan>(1024);

  const viewCenterRef = useRef({ x: 0, z: 0 });
  const zoomSpanRef = useRef<MapZoomSpan>(1024);
  zoomSpanRef.current = zoomSpan;

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  });

  useEffect(() => {
    if (!isMapOpen) return;
    if (WORLD_CONFIG.infiniteWorld) {
      viewCenterRef.current = {
        x: localTransformMutable.x,
        z: localTransformMutable.z,
      };
    }

    const legacyBg = WORLD_CONFIG.infiniteWorld ? null : getOrBuildTerrainCanvas();
    const ctx = canvasRef.current?.getContext("2d") ?? null;
    if (!ctx) return;

    let animId = 0;
    let lastDraw = 0;

    const draw = (now: number) => {
      const st = useGameStore.getState();
      if (WORLD_CONFIG.infiniteWorld) {
        renderInfiniteWorldMapFrame(
          ctx,
          now,
          viewCenterRef.current.x,
          viewCenterRef.current.z,
          zoomSpanRef.current,
          st.myId,
          st.packId,
          st.mapWaypoint,
        );
      } else if (legacyBg) {
        renderWorldMapFrame(
          ctx,
          legacyBg,
          now,
          st.myId,
          st.packId,
          st.mapWaypoint,
        );
      }
    };

    draw(performance.now());
    const loop = (now: number) => {
      if (now - lastDraw >= 50) {
        lastDraw = now;
        draw(now);
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isMapOpen]);

  useEffect(() => {
    if (!isMapOpen || !WORLD_CONFIG.infiniteWorld) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      e.preventDefault();
      e.stopPropagation();
      const curIdx = MAP_ZOOM_SPANS.indexOf(zoomSpanRef.current);
      const nextIdx =
        e.deltaY < 0
          ? Math.max(0, curIdx - 1)
          : Math.min(MAP_ZOOM_SPANS.length - 1, curIdx + 1);
      setZoomSpan(MAP_ZOOM_SPANS[nextIdx]);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [isMapOpen]);

  if (!isMapOpen || typeof document === "undefined") return null;

  const getCoordsFromMouse = (
    e: React.MouseEvent<HTMLCanvasElement>,
  ): [number, number] => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (MAP_PX / Math.max(1, rect.width));
    const my = (e.clientY - rect.top) * (MAP_PX / Math.max(1, rect.height));
    if (WORLD_CONFIG.infiniteWorld) {
      return regionMapToWorld(
        mx,
        my,
        viewCenterRef.current.x,
        viewCenterRef.current.z,
        zoomSpanRef.current,
      );
    }
    return mapToWorld(mx, my);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!WORLD_CONFIG.infiniteWorld || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (WORLD_CONFIG.infiniteWorld && dragRef.current.active) {
      const rect = e.currentTarget.getBoundingClientRect();
      const dxPx = e.clientX - dragRef.current.lastX;
      const dyPx = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      if (
        Math.hypot(
          e.clientX - dragRef.current.startX,
          e.clientY - dragRef.current.startY,
        ) > 5
      ) {
        dragRef.current.moved = true;
      }
      const scaleX = zoomSpanRef.current / Math.max(1, rect.width);
      const scaleY = zoomSpanRef.current / Math.max(1, rect.height);
      viewCenterRef.current.x -= dxPx * scaleX;
      viewCenterRef.current.z -= dyPx * scaleY;
    }

    if (!coordLabelRef.current) return;
    const [wx, wz] = getCoordsFromMouse(e);
    const h =
      getLoadedWorldMathEngine()?.get_terrain_height(wx, wz) ??
      getTerrainHeight(wx, wz);
    const wy = Math.round(h * 10) / 10;
    const biomeSuffix = WORLD_CONFIG.infiniteWorld
      ? ` | ${getBiomeDisplayName(wx, wz)}`
      : "";
    coordLabelRef.current.textContent = `Con trỏ: X ${wx} | Z ${wz} | Cao ${wy}m${biomeSuffix}`;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleMapClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    const [wx, wz] = getCoordsFromMouse(e);
    setMapWaypoint({ x: wx, z: wz });
  };

  const handleMapContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setMapWaypoint(null);
  };

  const handleMapMouseLeave = () => {
    if (!coordLabelRef.current) return;
    coordLabelRef.current.textContent = `Vị trí bạn: X ${Math.round(localTransformMutable.x)} | Z ${Math.round(localTransformMutable.z)}`;
  };

  const recenterToPlayer = () => {
    viewCenterRef.current = {
      x: localTransformMutable.x,
      z: localTransformMutable.z,
    };
  };

  return createPortal(
    <div
      onMouseDown={(e) => {
        e.stopPropagation();
        backdropPressRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && backdropPressRef.current) {
          setMapOpen(false);
        }
        backdropPressRef.current = false;
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(2, 6, 23, 0.86)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        zIndex: 950,
        padding: "16px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--bg-panel-solid)",
          border: "1px solid rgba(52, 211, 153, 0.5)",
          borderRadius: "18px",
          padding: "16px 20px",
          boxShadow: "var(--shadow-modal)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "12px",
          maxWidth: "94vw",
          maxHeight: "95vh",
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "15px",
                fontWeight: 900,
                color: "#4ade80",
                letterSpacing: "1px",
              }}
            >
              {WORLD_CONFIG.infiniteWorld
                ? `🗺️ BẢN ĐỒ THẾ GIỚI VÔ HẠN (${zoomSpan}m × ${zoomSpan}m)`
                : "🗺️ BẢN ĐỒ TOÀN ĐẢO KHỦNG LONG (900m × 900m)"}
            </div>
            <div style={{ fontSize: "11px", color: "#94a3b8" }}>
              {WORLD_CONFIG.infiniteWorld
                ? "Kéo chuột để cuộn • Lăn chuột đổi thu phóng • Click trái đặt ghim 📍 • Click phải xóa ghim"
                : "Click trái để đặt ghim dẫn đường 📍 (hiện cột sáng 3D) • Click phải xóa ghim"}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
            {WORLD_CONFIG.infiniteWorld && (
              <>
                {MAP_ZOOM_SPANS.map((sp) => (
                  <button
                    key={sp}
                    onClick={() => setZoomSpan(sp)}
                    style={btnStyle(zoomSpan === sp)}
                  >
                    {sp}m
                  </button>
                ))}
                <button onClick={recenterToPlayer} style={btnStyle(false)}>
                  🎯 Về vị trí tôi
                </button>
              </>
            )}
            <button onClick={() => setIsRound((v) => !v)} style={btnStyle(false)}>
              {isRound ? "⬜ Vuông" : "⭕ Tròn"}
            </button>
            {mapWaypoint && (
              <button
                onClick={() => setMapWaypoint(null)}
                style={{
                  background: "rgba(239, 68, 68, 0.2)",
                  border: "1px solid rgba(239, 68, 68, 0.5)",
                  color: "#fca5a5",
                  padding: "5px 10px",
                  borderRadius: "7px",
                  fontSize: "11px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ✕ Xóa ghim
              </button>
            )}
            <button
              onClick={() => setMapOpen(false)}
              style={{
                background: "#dc2626",
                border: "none",
                color: "#fff",
                padding: "5px 12px",
                borderRadius: "7px",
                fontSize: "12px",
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Đóng [M / Esc]
            </button>
          </div>
        </div>

        <div
          style={{
            width: "min(600px, 74vmin)",
            height: "min(600px, 74vmin)",
            position: "relative",
            borderRadius: isRound ? "50%" : "12px",
            overflow: "hidden",
            border: "2px solid rgba(52, 211, 153, 0.55)",
            boxShadow: "0 0 30px rgba(16, 185, 129, 0.25)",
            flexShrink: 0,
          }}
        >
          <canvas
            ref={canvasRef}
            width={MAP_PX}
            height={MAP_PX}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={handleMapClick}
            onContextMenu={handleMapContextMenu}
            onMouseLeave={handleMapMouseLeave}
            style={{
              width: "100%",
              height: "100%",
              cursor: WORLD_CONFIG.infiniteWorld ? "grab" : "crosshair",
              display: "block",
              touchAction: "none",
            }}
          />
        </div>

        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "11px",
            color: "#cbd5e1",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <div>
            🟡 Bạn • 🩵 Bầy đàn • 🔴 Người chơi • 🟢 Ăn cỏ • 🟣 Ăn thịt AI • 🩸
            Vệt máu • ♦️ Thịt
          </div>
          <div ref={coordLabelRef} style={{ color: "#fde047", fontWeight: 700 }}>
            {`Vị trí bạn: X ${Math.round(localTransformMutable.x)} | Z ${Math.round(localTransformMutable.z)}`}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};
