// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://growth-hormone.com",
  output: "static",
  trailingSlash: "never",
  vite: {
    plugins: [/** @type {any} */ (tailwindcss())],
  },
});
