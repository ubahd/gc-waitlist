import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const resolve = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react()],
  root: resolve("./client"),
  resolve: {
    alias: {
      "@": resolve("./client/src"),
      "@shared": resolve("./shared"),
      "@assets": resolve("./attached_assets"),
    },
  },
  build: { outDir: resolve("./dist/public"), emptyOutDir: true },
});
