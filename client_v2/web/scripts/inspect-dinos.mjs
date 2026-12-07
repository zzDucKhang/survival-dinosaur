import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../../..");
const DINO_DIR = fs.existsSync(path.join(ROOT, "public/models/dino"))
  ? path.join(ROOT, "public/models/dino")
  : path.join(ROOT, "client/public/models/dino");

function readGlbJson(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.toString("ascii", 0, 4) !== "glTF") throw new Error("Not a GLB");
  const jsonLen = buf.readUInt32LE(12);
  return JSON.parse(buf.toString("utf8", 20, 20 + jsonLen));
}

for (const file of fs.readdirSync(DINO_DIR).filter((f) => f.endsWith(".glb")).sort()) {
  const full = path.join(DINO_DIR, file);
  const gltf = readGlbJson(full);
  const anims = (gltf.animations || []).map((a, i) => {
    let maxT = 0;
    for (const s of a.samplers || []) {
      const acc = gltf.accessors?.[s.input];
      if (acc?.max?.[0] > maxT) maxT = acc.max[0];
    }
    return `    - [${i}] "${a.name || "(unnamed)"}" (${maxT.toFixed(2)}s, ${a.channels?.length || 0} ch)`;
  });

  const jointIds = new Set((gltf.skins || []).flatMap((s) => s.joints || []));
  const keyBones = [...jointIds]
    .map((id) => gltf.nodes?.[id]?.name || `node_${id}`)
    .filter((n) => /head|neck|jaw|mouth|spine|tail|hip|root|pelvis|leg|foot/i.test(n));

  console.log(`\n=== ${file} (${(fs.statSync(full).size / 1024).toFixed(0)} KB) ===`);
  console.log(`  Skins: ${gltf.skins?.length || 0} | Total Joints: ${jointIds.size} | Meshes: ${gltf.meshes?.length || 0}`);
  console.log(`  Key Bones (${keyBones.length}): ${keyBones.slice(0, 18).join(", ")}${keyBones.length > 18 ? " ..." : ""}`);
  console.log(`  Animations (${anims.length}):\n${anims.length ? anims.join("\n") : "    (KHÔNG CÓ ANIMATION)"}`);
}