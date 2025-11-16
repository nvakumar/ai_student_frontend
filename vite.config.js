// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Auto-detect Render backend URL
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:5001";

export default defineConfig({
  plugins: [react()],

  // Required for Render static site hosting
  base: "/",

  server: {
    port: 5173,
    strictPort: true,

    // Fix WebSocket + Proxy issues
    proxy: {
      "/socket.io": {
        target: BACKEND_URL,
        ws: true,
        changeOrigin: true,
      },
      "/video_feed": {
        target: BACKEND_URL,
        changeOrigin: true,
      },
      "/health": {
        target: BACKEND_URL,
        changeOrigin: true,
      },
    },
  },

  preview: {
    port: 4173,
    strictPort: true,
  },

  build: {
    outDir: "dist",

    // Required for Render hosting
    manifest: true,

    // Better compatibility in Render reverse proxy
    sourcemap: false,
    emptyOutDir: true,
  },
});
