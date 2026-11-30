import { defineConfig } from "rolldown";

export default defineConfig({
  input: "src/overlay.ts",
  tsconfig: "./tsconfig.json",
  output: {
    dir: "../custom_components/overlay_effects/www",
    entryFileNames: "overlay.js",
    format: "es",
    cleanDir: true,
    // three.js is a separate chunk that the overlay imports the first time it shows
    codeSplitting: true,
    minify: true,
  },
});
