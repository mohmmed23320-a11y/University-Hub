
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync } from "node:fs";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "library-pdf-assets",
      apply: "build",
      generateBundle() {
        // PDF.js resolves these auxiliary assets by their original filenames.
        for (const folder of ["cmaps", "standard_fonts", "iccs", "wasm"]) {
          const dir = "node_modules/pdfjs-dist/" + folder;
          for (const file of readdirSync(dir)) {
            this.emitFile({
              type: "asset",
              fileName: "pdfjs/" + folder + "/" + file,
              source: readFileSync(dir + "/" + file),
            });
          }
        }
      },
    },

    VitePWA({
      registerType: "autoUpdate",

      manifest: {
        id: "/",
        name: "University Hub | بوابتك الجامعية",
        short_name: "University Hub",
        description: "منصتك الجامعية لإدارة المحاضرات والمقررات والمهام",

        lang: "ar",
        dir: "rtl",

        theme_color: "#08b9f5",
        background_color: "#080d18",

        display: "standalone",
        orientation: "any",
        start_url: "/",
        scope: "/",

        icons: [
          {
            src: "/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },

      workbox: {
        cleanupOutdatedCaches: true,
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
});
