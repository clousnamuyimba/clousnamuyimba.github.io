import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base "./" keeps every asset path relative, so the built site works at
// https://clous.github.io/ or in any sub-folder without changes.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    target: "es2019",
    cssCodeSplit: false,
    // The WebGL engine (OGL + shaders) is loaded with a dynamic import, so it
    // becomes its own chunk that lite-mode visitors never download.
  },
});
