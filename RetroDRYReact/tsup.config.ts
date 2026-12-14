import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/*.tsx"],
  format: ["esm", "cjs"],
  dts: true,
  bundle: false,
  splitting: false,
  sourcemap: true,
  clean: true,
  external: ["react", "react-dom"],
});
