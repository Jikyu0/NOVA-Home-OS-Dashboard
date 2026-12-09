/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// Design tokens from src/styles/tokens.css.
const THEME_COLOR = "#dce8ef";
const BACKGROUND_COLOR = "#d7e0e8";

export default defineConfig(({ command, mode }) => ({
  // GitHub Pages serves the app from /<repo-name>/ in production.
  base: command === "build" ? "/NOVA-Home-OS-Dashboard/" : "/",
  plugins: [
    react(),
    tailwindcss(),
    mode !== "test" && VitePWA({
      registerType: "autoUpdate",
      injectRegister: "auto",
      includeAssets: ["favicon.svg", "apple-touch-icon.png"],
      manifest: {
        id: "nova-home-os",
        name: "NOVA Home OS",
        short_name: "NOVA",
        description: "A calm, simulated smart-home operating system for a wall-mounted tablet.",
        // start_url and scope default to Vite's base, so they follow the GitHub Pages path.
        display: "fullscreen",
        display_override: ["fullscreen", "standalone"],
        orientation: "landscape",
        theme_color: THEME_COLOR,
        background_color: BACKGROUND_COLOR,
        categories: ["lifestyle", "utilities"],
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          { src: "maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // App shell plus the environment backdrops, so the kiosk keeps working offline.
        globPatterns: ["**/*.{js,css,html,svg,png,webp,webmanifest}"],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname === "api.open-meteo.com",
            handler: "NetworkFirst",
            options: { cacheName: "nova-weather", networkTimeoutSeconds: 5, expiration: { maxEntries: 8, maxAgeSeconds: 6 * 60 * 60 } },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: false,
    // jsdom + user-event tests can be slow on a cold or busy machine.
    testTimeout: 15_000,
  },
}));
