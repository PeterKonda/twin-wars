import { defineConfig } from "vite";

export default defineConfig({
  // The public/ folder holds static assets like style.css
  publicDir: "public",

  server: {
    // Open the browser automatically when you run `npm run dev`
    open: true,
  },

  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
