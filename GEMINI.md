# Dino Isle Workspace Rules

## Subagent Routing (Game Repository Scope)
- This repository (`KhungLong`: `server_v2`, `client_v2`, `wasm-core`, `shared`) is a 3D multiplayer game project.
- **Game Implementation, Engine, Physics, Shaders, AI & Netcode:** Always dispatch `game-engineer` instead of general backend `core-coder` or `fast-coder`.
- **Game Mechanics, Species Balance, Quests & HUD/UX Design:** Always dispatch `game-designer` first before implementation.
- **Code & Security Audit:** Keep using `reviewer` for final diff verification.
- mỗi lần sử lý một promp tự động commit 