import path from "node:path";
import { defineConfig } from "vitest/config";
import { loadEnvFile } from "./src/utils/loadEnvFile";

loadEnvFile();

export default defineConfig({
  test: {
    environment: "node",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
