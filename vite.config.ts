
import { reactRouter } from "@react-router/dev/vite";
import { oxygen } from "@shopify/mini-oxygen/vite";
import { localHttps } from "@shopify/hydrogen/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tailwindcss(),
    localHttps({
      enabled: process.env.npm_lifecycle_event === "dev:https",
    }),
    ...oxygen(),
    reactRouter(),
  ],
  build: {
    assetsInlineLimit: 0,
  },
  ssr: {
    optimizeDeps: {
      include: [
        "react",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "react-dom",
        "react-dom/server",
        "react-router > cookie",
        "react-router",
      ],
    },
  },
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    allowedHosts: [".tryhydrogen.dev"],
  },
});
