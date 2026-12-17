import { defineConfig } from "vite";
import { apiPlugin } from "./scripts/component-api.mjs";

export default defineConfig({
  plugins: [apiPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return "react";
        },
      },
    },
  },
});
