import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const srcDirectory = fileURLToPath(new URL("./src/", import.meta.url));

export default defineConfig({
  root: "src",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        home: resolve(srcDirectory, "index.html"),
        login: resolve(srcDirectory, "login/index.html"),
        quote: resolve(srcDirectory, "quote/index.html"),
        dashboard: resolve(srcDirectory, "dashboard/index.html"),
        tracking: resolve(srcDirectory, "tracking/index.html"),
        products: resolve(srcDirectory, "products/index.html"),
      },
    },
  },
});
