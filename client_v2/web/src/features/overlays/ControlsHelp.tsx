import React from "react";
import { useGameStore } from "../../store/useGameStore";

interface ShortcutItem {
  keys: string;
  desc: string;
}

const CONTROL_GROUPS: Array<{ title: string; items: ShortcutItem[] }> = [
  {
    title: "Di chuyển & Sinh tồn",
    items: [
      { keys: "WASD / ↑↓←→", desc: "Di chuyển & Rẽ hướng" },
      { keys: "Shift / C", desc: "Chạy nhanh / Ẩn nấp" },
      { keys: "Giữ Space / C", desc: "Bay 3D: Cất cánh, lên / Hạ cánh" },
      { keys: "G", desc: "Ăn thịt-cỏ / Uống nước / Nhặt" },
      { keys: "H", desc: "Nghỉ ngơi hồi +15 HP/s (khóa 3s)" },
      { keys: "Q / N", desc: "Đánh hơi / Tầm nhìn ban đêm" },
    ],
  },
  {
    title: "Chiến đấu & Giao tiếp",
    items: [
      { keys: "LMB / Space", desc: "Cắn tấn công mục tiêu" },
      { keys: "E / V", desc: "Quất đuôi / Kỹ năng đặc trưng" },
      { keys: "X", desc: "Mang / Thả chiến lợi phẩm" },
      { keys: "1 2 3 4 / R", desc: "4 kiểu tiếng gầm bầy đàn" },
      { keys: "Chuột phải + Lăn", desc: "Xoay góc nhìn 360° & Zoom" },
    ],
  },
  {
    title: "Bản đồ & Hệ thống",
    items: [
      { keys: "M", desc: "Mở Bản đồ tiền sử & Ghim 📍" },
      { keys: "P / Tab", desc: "Bảng Sinh tồn & Mời Bầy đàn" },
      { keys: "Enter", desc: "Mở / Gửi khung Chat" },
      { keys: "T / [ ]", desc: "Xoay đầu thú 90° / Cỡ thú" },
      { keys: "ESC / F8", desc: "Cài đặt / Tinh chỉnh đồ họa" },
    ],
  },
];

export const ControlsHelpGrid: React.FC = () => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "10px",
    }}
  >
    {CONTROL_GROUPS.map((group) => (
      <div
        key={group.title}
        style={{
          background: "rgba(15, 13, 11, 0.62)",
          border: "1px solid var(--primal-border)",
          borderRadius: "10px",
          padding: "10px 11px",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
        }}
      >
        <div
          style={{
            fontSize: "11px",
            fontWeight: 800,
            color: "var(--primal-amber-bright)",
            letterSpacing: "0.4px",
            borderBottom: "1px solid rgba(214, 195, 165, 0.14)",
            paddingBottom: "4px",
          }}
        >
          {group.title}
        </div>
        {group.items.map((item) => (
          <div
            key={item.keys}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8px",
              fontSize: "11px",
              lineHeight: 1.3,
            }}
          >
            <span className="primal-kbd" style={{ flexShrink: 0 }}>
              {item.keys}
            </span>
            <span
              style={{
                color: "var(--primal-text-muted)",
                textAlign: "right",
              }}
            >
              {item.desc}
            </span>
          </div>
        ))}
      </div>
    ))}
  </div>
);

export const ControlsHelp: React.FC = () => {
  const showHelp = useGameStore((s) => s.showHelp);
  const isSettingsOpen = useGameStore((s) => s.isSettingsOpen);
  const toggleHelp = useGameStore((s) => s.toggleHelp);

  if (!showHelp || isSettingsOpen) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: "54px",
        left: "16px",
        width: "min(520px, calc(100vw - 32px))",
        pointerEvents: "auto",
      }}
    >
      <div className="primal-card" style={{ padding: "12px 14px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px",
          }}
        >
          <span
            style={{
              fontSize: "12.5px",
              fontWeight: 800,
              color: "var(--primal-amber-bright)",
            }}
          >
            🎮 HƯỚNG DẪN &amp; PHÍM TẮT
          </span>
          <button
            type="button"
            onClick={toggleHelp}
            className="primal-btn"
            style={{ padding: "2px 8px", fontSize: "11px" }}
          >
            ✕
          </button>
        </div>
        <ControlsHelpGrid />
      </div>
    </div>
  );
};
