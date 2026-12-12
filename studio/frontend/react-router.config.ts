import type { Config } from "@react-router/dev/config";

// Bản demo chỉ có frontend: không chạy server, prerender ra HTML tĩnh cho từng ngôn ngữ.
export default {
  appDirectory: "src/app",
  ssr: false,
  prerender: ["/", "/en", "/ko"],
} satisfies Config;
