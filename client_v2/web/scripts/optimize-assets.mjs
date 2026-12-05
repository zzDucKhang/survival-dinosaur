import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const PUBLIC_DIR = fs.existsSync(path.join(ROOT, "public"))
  ? path.join(ROOT, "public")
  : path.join(ROOT, "client", "public");
const MODELS_DIR = path.join(PUBLIC_DIR, "models");
const MODELS_BACKUP = path.join(PUBLIC_DIR, "models_backup");
const TEXTURES_DIR = path.join(PUBLIC_DIR, "textures");
const TEXTURES_BACKUP = path.join(PUBLIC_DIR, "textures_backup");

const USE_KTX2 = process.argv.includes("--ktx2");
const NPX_BIN = process.platform === "win32" ? "npx.cmd" : "npx";
const TOKTX_BIN = process.platform === "win32" ? "toktx.exe" : "toktx";

function collectByExt(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectByExt(full, exts, out);
    else if (exts.some((ext) => entry.name.toLowerCase().endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function hasToktx() {
  try {
    execFileSync(TOKTX_BIN, ["--version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function runTransform(args) {
  execFileSync(NPX_BIN, ["-y", "@gltf-transform/cli", ...args], {
    stdio: "inherit", shell: process.platform === "win32",
    shell: process.platform === "win32",
  });
}

function ensureBackup(srcPath, baseDir, backupRoot) {
  const rel = path.relative(baseDir, srcPath);
  const backupPath = path.join(backupRoot, rel);
  if (!fs.existsSync(backupPath)) {
    fs.mkdirSync(path.dirname(backupPath), { recursive: true });
    fs.copyFileSync(srcPath, backupPath);
  }
  return { rel, backupPath };
}

function optimizeGlb(filePath, canKtx2) {
  const { rel, backupPath } = ensureBackup(filePath, MODELS_DIR, MODELS_BACKUP);
  const tmpPath = `${filePath}.opt.glb`;
  const origKb = (fs.statSync(backupPath).size / 1024).toFixed(0);
  console.log(`\n[GLB] ${rel} (gốc: ${origKb} KB)`);

  runTransform([
    "optimize",
    backupPath,
    tmpPath,
    "--compress",
    "meshopt",
    "--texture-size",
    "1024",
    "--texture-compress", "webp", "--simplify", "false",
  ]);

  if (canKtx2) {
    const ktxPath = `${filePath}.ktx2.glb`;
    runTransform(["etc1s", tmpPath, ktxPath, "--quality", "180"]);
    fs.rmSync(tmpPath, { force: true });
    fs.renameSync(ktxPath, filePath);
  } else {
    fs.renameSync(tmpPath, filePath);
  }

  const nextKb = (fs.statSync(filePath).size / 1024).toFixed(0);
  console.log(`[Done GLB] ${rel}: ${origKb} KB -> ${nextKb} KB`);
}

function optimizeTexture(filePath) {
  const { rel, backupPath } = ensureBackup(
    filePath,
    TEXTURES_DIR,
    TEXTURES_BACKUP,
  );
  const outKtx2 = filePath.replace(/\.(jpg|jpeg|png)$/i, ".ktx2");
  const origKb = (fs.statSync(backupPath).size / 1024).toFixed(0);
  console.log(`\n[Texture -> KTX2] ${rel} (gốc: ${origKb} KB)`);

  execFileSync(
    TOKTX_BIN,
    [
      "--t2",
      "--encode",
      "etc1s",
      "--genmipmap",
      "--assign_oetf",
      "srgb",
      "--qlevel",
      "180",
      outKtx2,
      backupPath,
    ],
    { stdio: "inherit" },
  );

  const nextKb = (fs.statSync(outKtx2).size / 1024).toFixed(0);
  console.log(`[Done KTX2] ${path.basename(outKtx2)}: ${origKb} KB -> ${nextKb} KB`);
}

const toktxReady = USE_KTX2 && hasToktx();
if (USE_KTX2 && !toktxReady) {
  console.warn(
    "[Warn] Không tìm thấy `toktx` trong PATH. Cài KTX-Software để nén KTX2; tạm nén Meshopt cho .glb.",
  );
}

const glbFiles = collectByExt(MODELS_DIR, [".glb"]);
console.log(
  `Tìm thấy ${glbFiles.length} file .glb | KTX2: ${toktxReady ? "BẬT (100%)" : "TẮT (Meshopt)"}`,
);
for (const f of glbFiles) optimizeGlb(f, toktxReady);

const texFiles = collectByExt(TEXTURES_DIR, [".jpg", ".jpeg", ".png"]);
if (toktxReady && texFiles.length > 0) {
  console.log(`\nTìm thấy ${texFiles.length} ảnh trong textures/ -> đang nén sang .ktx2...`);
  for (const t of texFiles) optimizeTexture(t);
} else if (texFiles.length > 0) {
  console.log(
    `\nTìm thấy ${texFiles.length} ảnh trong textures/ (chạy thêm cờ --ktx2 khi đã cài toktx để nén VRAM).`,
  );
}

console.log("\nHoàn tất! Bản gốc lưu tại:", MODELS_BACKUP);
