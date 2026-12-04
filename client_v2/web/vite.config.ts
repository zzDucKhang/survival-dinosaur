import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function resolvePublicDir(): string {
  const candidates = [
    path.resolve(__dirname, "../../public"),
    path.resolve(__dirname, "../../client/public"),
    path.resolve(__dirname, "../public"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return path.resolve(__dirname, "../../public");
}

export default defineConfig({
  plugins: [react()],
  publicDir: resolvePublicDir(),
  build: {
    target: "esnext",
    copyPublicDir: false,
  },
  worker: {
    format: "es",
  },
  optimizeDeps: {
    esbuildOptions: {
      target: "esnext",
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    fs: {
      allow: ["..", "../.."],
    },
  },
});