import type { Config } from "@react-router/dev/config";

export default {
  buildDirectory: "dist",
  serverBuildFile: "react-router.js",
  ssr: true,
  subResourceIntegrity: false,
  future: {
    unstable_optimizeDeps: true,
  },
} satisfies Config;
