import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  root: "src",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        home: resolve(__dirname, "src/index.html"),
        login: resolve(__dirname, "src/login/index.html"),
        quote: resolve(__dirname, "src/quote/index.html"),
        dashboard: resolve(__dirname, "src/dashboard/index.html"),
        tracking: resolve(__dirname, "src/tracking/index.html"),
        products: resolve(__dirname, "src/products/index.html"),
      },
    },
  },
});
