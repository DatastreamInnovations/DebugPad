import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    // Node 26 defines a global localStorage that is undefined without
    // --localstorage-file. It shadows the jsdom one the tests rely on.
    execArgv: ["--no-experimental-webstorage"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
