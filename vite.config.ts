import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Bu barcha network interfacelariga bog'lanishga ruxsat beradi
    port: 5173,
  },
});
