import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// Front and API share one origin, as in production: the API, its WebSocket included, answers under /api.
const proxy = { "/api": { target: "http://localhost:3000", ws: true } };

/**
 * Preloads the Latin cut of every self-hosted font. The first render waits on them (shared/lib/waitForFonts.ts),
 * yet the browser would only find them once the stylesheet is in and the script asks: fetched from the HTML,
 * they arrive alongside the script instead. The other subsets load on demand, through their unicode-range.
 */
function preloadFonts(): Plugin {
  return {
    name: "preload-fonts",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: (_html, { bundle }) =>
        Object.keys(bundle ?? {})
          .filter((fileName) => fileName.endsWith(".woff2") && /-latin-(?!ext)/.test(fileName))
          .map((fileName) => ({
            tag: "link",
            attrs: {
              rel: "preload",
              as: "font",
              type: "font/woff2",
              href: `/${fileName}`,
              crossorigin: "",
            },
            injectTo: "head",
          })),
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // Must come before the React plugin so the route tree is generated and code-split first.
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    // `compiler` runs Oxc's Rust React Compiler (oxc-transform-react) instead of the Babel plugin.
    react({ compiler: true }),
    tailwindcss(),
    preloadFonts(),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          // Every module the entry imports statically is fetched before the first render anyway: one chunk
          // rather than dozens of tiny ones saves a request each.
          groups: [{ name: "initial", tags: ["$initial"] }],
        },
      },
    },
  },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: { proxy },
  preview: { proxy },
});
