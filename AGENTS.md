
## 1. Kiến trúc tổng thể (2 tiến trình)

Dự án tách biệt **Logic máy chủ tác quyền (Authoritative Server)** bằng Go và **Ứng dụng Web 3D** chạy trên trình duyệt (kết hợp **Rust WASM** cho tính toán địa hình/va chạm/culling và **Three.js + React** cho hiển thị 3D & HUD) để tối ưu FPS trên GPU tích hợp (**Intel HD Graphics 520**)

```text
[1. Go Authoritative Server :8080]  <--- WebSocket trực tiếp (ws://<host>:8080/ws, 20Hz) --->  [2. Web Client :5173 (React + TS + Three.js + Rust WASM)]
Backend (server_v2/) — Go:Máy chủ vật lý & trạng thái gốc chạy tickrate 20Hz (50ms/tick), quản lý người chơi, 12 Bot AI (IDLE, WANDER, GRAZE, CHASE, ATTACK, FLEE), chu kỳ ngày/đêm, thời tiết (clear, fog, rain, storm), thức ăn/nước, vệt máu, hệ thống bầy đàn (pack), và chiến đấu (cắn, quất đuôi, kỹ năng đặc trưng loài, chảy máu, gãy xương, hồi máu khi nghỉ ngơi/ngoài giao chiến).   Lõi tính toán Rust WASM (client_v2/wasm-core/) — Rust → .wasm:Biên dịch sang WebAssembly (wasm32-unknown-unknown) xuất ra client_v2/web/src/wasm-pkg/ qua GitHub Actions (.github/workflows/build-wasm.yml).Đảm nhiệm: hàm độ cao địa hình (get_terrain_height, get_mesh_terrain_height, get_entity_ground_height), sinh dữ liệu 16 mảnh địa hình (4×4 chunks), giải va chạm 140 tảng đá + biên đảo, và lọc vật thể môi trường theo góc nhìn camera (cull_props_frustum).   Web Client (client_v2/web/) — React 18 + TypeScript + Three.js + Zustand 5 + Vite:Render 3D trực tiếp bằng Three.js (GameCanvas3D.tsx, world/, entities/, vfx/, controller/), dùng InstancedMesh + MeshLambertMaterial để giữ draw call thấp và đạt 60 FPS.   Giao diện 2D thuần DOM/Canvas (features/, store/useGameStore.ts, store/mutableCache.ts, Web Audio soundEngine.ts), không dùng Three.js hay @react-three/fiber trong lớp React UI.   2. Cấu trúc thư mục chuẩnPlaintextKhungLong/
├── .github/workflows/
│   └── build-wasm.yml           # CI/CD tự động build Rust WASM -> client_v2/web/src/wasm-pkg/
├── public/                      # Tài nguyên 3D runtime dùng chung (models/dino, models/env, textures/ground+rock, basis được commit; model-notuse/ và *.hdr vẫn ignore)
│   ├── models/
│   │   ├── dino/                # 7 file .glb khủng long (trex, t-rex, tyranno, tricera, stego, mammoth, dino_hunter_deadly_shores_vicious)
│   │   └── env/                 # 6 file .glb môi trường (spruce_tree, pine_sapling_small_1k, fern_02_1k, weed_plant_02_1k, rock_moss_set_01_1k, rock_pitted_mossy_1k)
│   └── textures/                # Texture địa hình (ground/forrest_ground_01_diff_1k.jpg, rock/...)
├── client_v2/
│   ├── shared/                  # Single Source of Truth (Rust include_str! & TS import trực tiếp)
│   │   ├── species.json         # Chỉ số 7 loài khủng long, sát thương, kỹ năng đặc trưng, thông số camera/tốc độ
│   │   ├── world_config.json    # Tham số địa hình, kích thước đảo, tọa độ hồ nước, số lượng đá/cây
│   │   └── env_manifest.json    # Đường dẫn model & texture môi trường
│   ├── wasm-core/               # Lõi tính toán Rust -> WebAssembly (không phụ thuộc Bevy)
│   │   ├── Cargo.toml
│   │   └── src/
│   │       ├── lib.rs           # Export WorldEngine sang JS/TS
│   │       ├── terrain.rs       # Hàm địa hình + build_terrain_chunk (lưới 4x4)
│   │       └── foliage.rs       # 140 tảng đá + va chạm + ma trận InstancedMesh
│   └── web/                     # Ứng dụng Web 3D + React HUD (:5173)
│       ├── package.json
│       ├── vite.config.ts
│       └── src/
│           ├── wasm-pkg/        # [GITIGNORED / AUTO-BUILT] File .wasm và .d.ts sinh từ wasm-pack
│           ├── engine/
│           │   ├── wasmBridge.ts      # Nạp Rust WASM + interface IWorldMathEngine
│           │   ├── wasmFallback.ts    # Fallback TS khi chưa có file .wasm
│           │   ├── GameCanvas3D.tsx   # Vòng lặp render 60 FPS & theo dõi FPS/Calls/Tris
│           │   ├── world/             # terrainChunks.ts, waterSystem.ts, atmosphereSystem.ts, propInstancer.ts, worldManager.ts
│           │   ├── entities/          # dinoRig.ts, dinoEntities.ts, worldItems.ts
│           │   ├── vfx/               # weatherFx.ts, scentFx.ts, combatFx.ts
│           │   └── controller/        # playerInput.ts, playerMovement.ts, orbitCamera.ts
│           ├── config/            # Nạp species.json & world_config.json từ ../../shared/
│           ├── services/          # ipcSocket.ts (WS trực tiếp tới Go :8080/ws), soundEngine.ts
│           ├── store/             # Zustand slices + mutableCache.ts + localEngineMutable
│           ├── features/          # login, topbar, vitals, chat, map, radar, leaderboard, settings, overlays
│           └── types/
├── server_v2/                   # Backend Go Authoritative Server (:8080)
│   ├── cmd/server/main.go
│   └── internal/
├── AGENTS.md
└── .gitignore
3. Quy ước giao tiếp WebSocket (ws://<host>:8080/ws)Web Client kết nối trực tiếp tới Go Server qua WebSocket (ws://${window.location.hostname || "127.0.0.1"}:8080/ws, hoặc ghi đè bằng query ?server=... / ?ws=...).Server -> Client:INIT: Khởi tạo id, players, foods, bloodTrails, worldTime, weather và chuyển trạng thái sang isJoined = true.SYNC (20Hz): Cập nhật trạng thái người chơi/bot, thức ăn, vệt máu, sự kiện chiến đấu (events), tin nhắn chat (chats), giờ thế giới và thời tiết.Client -> Server:Gửi dạng {"type": "<TEN_LENH>", "payload": {...}}: JOIN, LEAVE, MOVE, ATTACK ("bite" | "tail"), SPECIAL, INTERACT, CHAT, REST, CROUCH, ROAR, PACK_INVITE, PACK_ACCEPT, PACK_LEAVE.Đồng bộ HUD <-> 3D Engine (0ms, không re-render thừa):Trạng thái biến động cao (playersMutable, foodsMutable, bloodTrailsMutable, localTransformMutable, worldTimeMutable, localEngineMutable) đặt ở src/store/mutableCache.ts.Khi mở modal (isMapOpen, isSettingsOpen) hoặc nhập chat (isChatOpen), đặt localEngineMutable.inputBlockedByUi = true để khóa phím di chuyển/tấn công của nhân vật.4. Điều khiển & Ràng buộc kỹ thuậtA. Phím điều khiển mặc định trên Web 3DW / A / S / D (hoặc mũi tên): Di chuyển & rẽ.Alt (giữ): Chạy nhanh (tiêu hao Stamina).Chuột Phải + Kéo / Con lăn chuột: Xoay camera 360° & zoom.Chuột Trái / Space / F: Cắn; E: Quất đuôi; V: Kỹ năng đặc trưng loài.G: Ăn/Uống; C: Rón rén ẩn nấp; H: Nghỉ ngơi (+20 HP/s, khóa hành động 3s); Q: Đánh hơi; N: Tầm nhìn ban đêm; R hoặc 1–4: 4 kiểu gầm/gọi.M: Mở/đóng Bản đồ toàn đảo & đặt ghim dẫn đường; Tab: Bảng sinh tồn & Bầy đàn; Enter: Chat; Esc: Đóng modal/overlay.B. Tối ưu hiệu năng & Tài nguyên 3DKhông build Rust nặng trên máy yếu: Push thay đổi trong client_v2/wasm-core/ hoặc client_v2/shared/ lên nhánh main để GitHub Actions biên dịch wasm-pkg, sau đó chạy git pull.Tối ưu iGPU (Intel HD Graphics 520):Giữ antialias: false, mặc định graphicsQuality = "low", tắt castShadow trên cây/đá ở mức Low/Medium, dùng MeshLambertMaterial cho địa hình/cây/đá và InstancedMesh cho các lớp vật thể môi trường.Lọc Frustum Culling mở rộng theo góc nhìn camera để render dư nhẹ 2 bên trái/phải mà không vẽ toàn bộ vòng tròn 360° thừa.Định dạng .glb: Dùng GLB v2 chuẩn (không dùng EXT_meshopt_compression, KHR_mesh_quantization, EXT_texture_webp).Quy tắc Git: Tuyệt đối không commit node_modules/, dist/, target/, public/model-notuse/, public/models_backup/, *.bin, *.webp, *.hdr, *.exe, *.pdb (chỉ commit các .glb & texture runtime đang dùng trong public/models/ và public/textures/{ground,rock}/).