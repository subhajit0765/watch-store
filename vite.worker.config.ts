import { resolve } from "node:path";
import { oxygen } from "@shopify/mini-oxygen/vite";
import { defineConfig, type Plugin } from "vite";

const serverBuildPath = resolve("dist/server/react-router.js").replaceAll(
  "\\",
  "/",
);

const reactRouterServerBuild: Plugin = {
  name: "react-router-worker-server-build",
  enforce: "pre",
  resolveId(id) {
    if (id === "virtual:react-router/server-build") {
      return "\0react-router-server-build";
    }
  },
  load(id) {
    if (id === "\0react-router-server-build") {
      return `export * from ${JSON.stringify(serverBuildPath)};`;
    }
  },
};

export default defineConfig({
  plugins: [...oxygen({ entry: "./server.ts" }), reactRouterServerBuild],
  build: {
    ssr: "./server.ts",
    outDir: "dist/server",
    emptyOutDir: false,
    rollupOptions: {
      output: {
        entryFileNames: "index.js",
      },
    },
  },
});
