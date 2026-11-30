import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const PUBLIC_DIR = fs.existsSync(path.join(ROOT, "public"))
  ? path.join(ROOT, "public")
  : path.join(ROOT, "client", "public");
const MODELS_DIR = path.join(PUBLIC_DIR, "models");
const BACKUP_DIR = path.join(PUBLIC_DIR, "models_backup");

const USE_KTX2 = process.argv.includes("--ktx2");
const NPX_BIN = process.platform === "win32" ? "npx.cmd" : "npx";

function collectGlbFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectGlbFiles(full, out);
    else if (entry.name.toLowerCase().endsWith(".glb")) out.push(full);
  }
  return out;
}

function runTransform(args) {
  execFileSync(NPX_BIN, ["-y", "@gltf-transform/cli", ...args], {
    stdio: "inherit",
  });
}

function optimizeFile(filePath) {
  const rel = path.relative(MODELS_DIR, filePath);
  const backupPath = path.join(BACKUP_DIR, rel);
  if (!fs.existsSync(backupPath)) {
    fs.mkdirSync(path.dirname(backupPath), { recursive: true });
    fs.copyFileSync(filePath, backupPath);
  }

  const tmpPath = `${filePath}.opt.glb`;
  const origKb = (fs.statSync(backupPath).size / 1024).toFixed(0);
  console.log(`\n[Optimize] ${rel} (gốc: ${origKb} KB)`);

  // Bước 1: Gộp dữ liệu trùng, giới hạn texture 1024px và nén hình học bằng Meshopt
  runTransform([
    "optimize",
    backupPath,
    tmpPath,
    "--compress",
    "meshopt",
    "--texture-size",
    "1024",
    "--simplify",
    "false",
  ]);

  // Bước 2 (tùy chọn --ktx2 nếu máy đã cài KTX-Software `toktx`): nén texture sang KTX2 ETC1S
  if (USE_KTX2) {
    const ktxPath = `${filePath}.ktx2.glb`;
    runTransform(["etc1s", tmpPath, ktxPath, "--quality", "180"]);
    fs.rmSync(tmpPath, { force: true });
    fs.renameSync(ktxPath, filePath);
  } else {
    fs.renameSync(tmpPath, filePath);
  }

  const nextKb = (fs.statSync(filePath).size / 1024).toFixed(0);
  console.log(`[Done] ${rel}: ${origKb} KB -> ${nextKb} KB`);
}

const files = collectGlbFiles(MODELS_DIR);
if (files.length === 0) {
  console.log("Không tìm thấy file .glb nào trong:", MODELS_DIR);
  process.exit(0);
}

console.log(`Tìm thấy ${files.length} file .glb. Chế độ KTX2: ${USE_KTX2 ? "BẬT" : "TẮT (Meshopt)"}`);
for (const f of files) {
  optimizeFile(f);
}
console.log("\nHoàn tất! Bản gốc được giữ nguyên tại:", BACKUP_DIR);