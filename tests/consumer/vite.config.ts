import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const dist = (file: string) => fileURLToPath(new URL(`../../dist/${file}`, import.meta.url));

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  resolve: {
    alias: [
      { find: /^@terella\/react\/styles\.css$/, replacement: dist("styles.css") },
      { find: /^@terella\/react$/, replacement: dist("index.js") },
    ],
  },
  build: { outDir: "dist", emptyOutDir: true },
});
