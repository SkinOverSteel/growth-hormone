// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://growth-hormone.com",
  output: "static",
  // Astro 7 defaults to "jsx", which drops line-break spaces between inline elements and joins words.
  compressHTML: true,
  trailingSlash: "never",
  vite: {
    plugins: [/** @type {any} */ (tailwindcss())],
  },
});
