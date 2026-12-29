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
    server: {
      fs: {
        // Retain Vite's sensitive file exclusions alongside local evidence reports.
        deny: [".env", ".env.*", "*.{crt,pem,key,p12,pfx,cer,der}", ".npmrc", ".yarnrc.yml", "**/.git/**", "**/.editorial/**"],
      },
    },
    plugins: [/** @type {any} */ (tailwindcss())],
  },
});
