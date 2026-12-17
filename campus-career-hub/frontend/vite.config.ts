import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The site is served from https://itsdivyanshux23.github.io/college/
export default defineConfig({
  base: "/college/",
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
