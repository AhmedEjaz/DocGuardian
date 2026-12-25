import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: { outDir: "build" },
  // In development, Vite serves the pages and passes API calls to Express.
  server: { proxy: { "/api": "http://localhost:4000" } },
});
