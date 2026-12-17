import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxies to the Week 3/01 Map-backed tutor server.
export default defineConfig({
  plugins: [react()],
  server: { port: 5176, strictPort: true, proxy: { "/api": "http://localhost:8101" } },
});
