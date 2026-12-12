import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

// Cấu hình riêng cho test: không nạp plugin React Router.
export default defineConfig({
  resolve: {
    alias: { "~": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
