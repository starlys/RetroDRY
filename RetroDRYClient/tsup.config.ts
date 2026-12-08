import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/**/*.ts"],
  format: ["esm", "cjs"],
  dts: false,
  bundle: false,
  splitting: false,
  sourcemap: true,
  clean: true,
});
