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
const SHARED_DIR = path.join(ROOT, "client_v2", "shared");

const RAW_ARGS = process.argv.slice(2);
const FLAGS = new Set(RAW_ARGS.filter((a) => a.startsWith("--")));
const POSITIONAL_ARGS = RAW_ARGS.filter((a) => !a.startsWith("--"));

const USE_KTX2 = FLAGS.has("--ktx2");
const FORCE_REOPTIMIZE = FLAGS.has("--force");
const INCLUDE_ALL_ARCHIVES = FLAGS.has("--all");
const NPX_BIN = process.platform === "win32" ? "npx.cmd" : "npx";
const TOKTX_BIN = process.platform === "win32" ? "toktx.exe" : "toktx";

const MAX_PREOPT_BYTES = 1.8 * 1024 * 1024;
const PRE_OPTIMIZED_BASE_MODELS = new Set([
  "stego.glb",
  "tricera.glb",
  "tyranno.glb",
  "mammoth.glb",
  "t-rex.glb",
  "dino_hunter_deadly_shores_vicious.glb",
  "fern_02_1k.glb",
  "pine_sapling_small_1k.glb",
  "rock_moss_set_01_1k.glb",
  "rock_pitted_mossy_1k.glb",
  "spruce_tree.glb",
  "weed_plant_02_1k.glb",
]);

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

function loadActiveManifestRelPaths() {
  const active = new Set();
  try {
    const speciesPath = path.join(SHARED_DIR, "species.json");
    if (fs.existsSync(speciesPath)) {
      const list = JSON.parse(fs.readFileSync(speciesPath, "utf8"));
      for (const item of list) {
        if (item?.fileName) active.add(path.normalize(path.join("dino", item.fileName)));
      }
    }
    const envPath = path.join(SHARED_DIR, "env_manifest.json");
    if (fs.existsSync(envPath)) {
      const env = JSON.parse(fs.readFileSync(envPath, "utf8"));
      for (const val of Object.values(env)) {
        if (typeof val === "string" && val.toLowerCase().endsWith(".glb")) {
          const rel = val.replace(/^models[\\/]/i, "");
          active.add(path.normalize(rel));
        }
      }
    }
  } catch {
    // Fallback an toàn nếu manifest không đọc được
  }
  return active;
}

function readGlbMetadata(filePath) {
  const stat = fs.statSync(filePath);
  const fd = fs.openSync(filePath, "r");
  try {
    const header = Buffer.alloc(20);
    const bytesRead = fs.readSync(fd, header, 0, 20, 0);
    if (bytesRead < 20 || header.readUInt32LE(0) !== 0x46546c67) {
      return { sizeBytes: stat.size, extras: {}, generator: "", extensionsUsed: [] };
    }
    const jsonLen = header.readUInt32LE(12);
    const chunkType = header.readUInt32LE(16);
    if (chunkType !== 0x4e4f534a || jsonLen <= 0) {
      return { sizeBytes: stat.size, extras: {}, generator: "", extensionsUsed: [] };
    }
    const jsonBuf = Buffer.alloc(jsonLen);
    fs.readSync(fd, jsonBuf, 0, jsonLen, 20);
    const gltf = JSON.parse(jsonBuf.toString("utf8"));
    return {
      sizeBytes: stat.size,
      extras: gltf?.asset?.extras ?? {},
      generator: String(gltf?.asset?.generator ?? ""),
      extensionsUsed: Array.isArray(gltf?.extensionsUsed) ? gltf.extensionsUsed : [],
    };
  } catch {
    return { sizeBytes: stat.size, extras: {}, generator: "", extensionsUsed: [] };
  } finally {
    fs.closeSync(fd);
  }
}

function stampDinoIsleOptimized(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 20 || buf.readUInt32LE(0) !== 0x46546c67) {
    throw new Error(`File không đúng định dạng GLB: ${filePath}`);
  }
  const jsonLen = buf.readUInt32LE(12);
  if (buf.readUInt32LE(16) !== 0x4e4f534a) {
    throw new Error(`GLB thiếu JSON chunk: ${filePath}`);
  }
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  gltf.asset = {
    ...(gltf.asset || { version: "2.0" }),
    extras: {
      ...(gltf.asset?.extras || {}),
      dinoIsleOptimized: true,
    },
  };

  const rawJson = Buffer.from(JSON.stringify(gltf), "utf8");
  const padLen = (4 - (rawJson.length % 4)) % 4;
  const paddedJsonLen = rawJson.length + padLen;
  const restChunks = buf.subarray(20 + jsonLen);
  const totalLen = 12 + 8 + paddedJsonLen + restChunks.length;

  const out = Buffer.allocUnsafe(totalLen);
  out.writeUInt32LE(0x46546c67, 0); // magic "glTF"
  out.writeUInt32LE(2, 4); // version 2
  out.writeUInt32LE(totalLen, 8);
  out.writeUInt32LE(paddedJsonLen, 12);
  out.writeUInt32LE(0x4e4f534a, 16); // chunkType "JSON"
  rawJson.copy(out, 20);
  if (padLen > 0) {
    out.fill(0x20, 20 + rawJson.length, 20 + paddedJsonLen);
  }
  restChunks.copy(out, 20 + paddedJsonLen);

  const tmpStamp = `${filePath}.stamp.glb`;
  fs.writeFileSync(tmpStamp, out);
  fs.renameSync(tmpStamp, filePath);
}

function shouldSkipGlb(filePath, rel, activeManifest) {
  if (FORCE_REOPTIMIZE) return { skip: false, reason: "" };
  const baseName = path.basename(filePath).toLowerCase();
  const meta = readGlbMetadata(filePath);

  if (meta.extras?.dinoIsleOptimized === true) {
    return { skip: true, reason: "đã nén trước đó" };
  }

  const isMeshoptTransformed =
    meta.generator.startsWith("glTF-Transform") &&
    meta.extensionsUsed.includes("EXT_meshopt_compression");
  if (
    PRE_OPTIMIZED_BASE_MODELS.has(baseName) &&
    (meta.sizeBytes < MAX_PREOPT_BYTES || isMeshoptTransformed)
  ) {
    return { skip: true, reason: "đã nén trước đó" };
  }

  if (
    POSITIONAL_ARGS.length === 0 &&
    !INCLUDE_ALL_ARCHIVES &&
    activeManifest.size > 0 &&
    !activeManifest.has(path.normalize(rel)) &&
    meta.sizeBytes > 20 * 1024 * 1024
  ) {
    return { skip: true, reason: "model lưu trữ ngoài manifest" };
  }

  return { skip: false, reason: "" };
}

function resolveRequestedGlbFiles(args) {
  const resolved = [];
  for (const arg of args) {
    const candidates = [
      path.resolve(process.cwd(), arg),
      path.join(MODELS_DIR, arg),
      path.join(MODELS_DIR, "dino", arg),
      path.join(MODELS_DIR, "env", arg),
    ];
    const match = candidates.find(
      (c) => fs.existsSync(c) && fs.statSync(c).isFile() && c.toLowerCase().endsWith(".glb"),
    );
    if (!match) {
      console.warn(`[WARN] Không tìm thấy file GLB: ${arg}`);
      continue;
    }
    if (!resolved.includes(match)) resolved.push(match);
  }
  return resolved;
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
    stdio: "inherit",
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

function optimizeGlb(filePath, canKtx2, activeManifest) {
  const rel = path.relative(MODELS_DIR, filePath);
  const { skip, reason } = shouldSkipGlb(filePath, rel, activeManifest);
  if (skip) {
    console.log(`[SKIP] ${rel} (${reason})`);
    return false;
  }

  const { backupPath } = ensureBackup(filePath, MODELS_DIR, MODELS_BACKUP);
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
    "--texture-compress",
    "webp",
    "--simplify",
    "false",
  ]);

  if (canKtx2) {
    const ktxPath = `${filePath}.ktx2.glb`;
    runTransform(["etc1s", tmpPath, ktxPath, "--quality", "180"]);
    fs.rmSync(tmpPath, { force: true });
    fs.renameSync(ktxPath, filePath);
  } else {
    fs.renameSync(tmpPath, filePath);
  }

  stampDinoIsleOptimized(filePath);
  const nextKb = (fs.statSync(filePath).size / 1024).toFixed(0);
  console.log(`[Done GLB] ${rel}: ${origKb} KB -> ${nextKb} KB (dinoIsleOptimized=true)`);
  return true;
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

const activeManifest = loadActiveManifestRelPaths();
const glbFiles =
  POSITIONAL_ARGS.length > 0
    ? resolveRequestedGlbFiles(POSITIONAL_ARGS)
    : collectByExt(MODELS_DIR, [".glb"]);

console.log(
  `Tìm thấy ${glbFiles.length} file .glb | KTX2: ${toktxReady ? "BẬT (100%)" : "TẮT (Meshopt)"}${FORCE_REOPTIMIZE ? " | --force" : ""}`,
);

let optimizedCount = 0;
let skippedCount = 0;
for (const f of glbFiles) {
  if (optimizeGlb(f, toktxReady, activeManifest)) optimizedCount++;
  else skippedCount++;
}

if (POSITIONAL_ARGS.length === 0) {
  const texFiles = collectByExt(TEXTURES_DIR, [".jpg", ".jpeg", ".png"]);
  if (toktxReady && texFiles.length > 0) {
    console.log(`\nTìm thấy ${texFiles.length} ảnh trong textures/ -> đang nén sang .ktx2...`);
    for (const t of texFiles) optimizeTexture(t);
  } else if (texFiles.length > 0) {
    console.log(
      `\nTìm thấy ${texFiles.length} ảnh trong textures/ (chạy thêm cờ --ktx2 khi đã cài toktx để nén VRAM).`,
    );
  }
}

console.log(
  `\nHoàn tất! Đã nén: ${optimizedCount} | Bỏ qua: ${skippedCount} | Bản gốc lưu tại: ${MODELS_BACKUP}`,
);
