import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxies to the Week 3/03 MongoDB-backed tutor server.
export default defineConfig({
  plugins: [react()],
  server: { port: 5177, strictPort: true, proxy: { "/api": "http://localhost:8101" } },
});
