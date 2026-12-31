import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Під час розробки запити /api передаються на backend
    proxy: { "/api": "http://localhost:3000" },
  },
});
