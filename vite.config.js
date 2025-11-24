import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0", // Barcha network interfacelarga bind qilish
    port: 5173,
  },
  build: {
    outDir: "build", // PM2 serve uchun build papkasi
  },
});
