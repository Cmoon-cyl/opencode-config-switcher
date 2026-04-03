import { defineConfig } from "tsup"

export default defineConfig({
  entry: ["src/cli/index.ts"],
  format: ["cjs"],
  outDir: "dist",
  bundle: true,
  platform: "node",
  target: "node18",
  clean: true,
  shims: false,
  sourcemap: false,
  banner: {
    js: "#!/usr/bin/env node",
  },
})
