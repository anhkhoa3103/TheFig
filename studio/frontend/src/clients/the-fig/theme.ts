import type { Theme } from "~/lib/theme";
import notoSansKr from "@fontsource/noto-sans-kr/400.css?url";
import notoSerifKr400 from "@fontsource/noto-serif-kr/400.css?url";
import notoSerifKr from "@fontsource/noto-serif-kr/500.css?url";
import logoMask from "./logo-mask.png?url";
// Font dùng ngay ở màn hình đầu: preload để tránh trang phải tính lại layout khi font tới muộn.
import beVnLatin400 from "@fontsource/be-vietnam-pro/files/be-vietnam-pro-latin-400-normal.woff2?url";
import beVnViet400 from "@fontsource/be-vietnam-pro/files/be-vietnam-pro-vietnamese-400-normal.woff2?url";
import loraLatin400 from "@fontsource/lora/files/lora-latin-400-normal.woff2?url";
import loraViet400 from "@fontsource/lora/files/lora-vietnamese-400-normal.woff2?url";

// Font self-host, chỉ nạp subset cần thiết (latin + vietnamese).
import "@fontsource/lora/latin-400.css";
import "@fontsource/lora/vietnamese-400.css";
import "@fontsource/lora/latin-500.css";
import "@fontsource/lora/vietnamese-500.css";
import "@fontsource/lora/latin-400-italic.css";
import "@fontsource/lora/vietnamese-400-italic.css";
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "@fontsource/be-vietnam-pro/latin-500.css";
import "@fontsource/be-vietnam-pro/vietnamese-500.css";

// The Fig: kể chuyện, mơ màng, tinh tế, Á Đông đương đại (xem style-guide-the-fig.md).
export const theme: Theme = {
  colors: {
    primary: "#1F3A2B", // fig-900
    primaryHover: "#2F5A41", // fig-700
    primarySoft: "#E3EBDF", // fig-100
    background: "#FAF6EE", // cream-50
    surface: "#F2EBDD", // cream-100
    onPrimary: "#FAF6EE", // cream-50
    text: "#22201C", // ink-900
    textMuted: "#6B4E37", // wood-700
    accent: "#D9A441", // lamp-400 (chỉ trang trí)
    cinnabar: "#A8322A", // cinnabar-600
    line: "rgba(107, 78, 55, 0.2)",
    shadow: "rgba(34, 32, 28, 0.5)",
    paper: "#FFFFFF",
    pageEdge: "#CBC1AE",
  },
  fonts: {
    heading: '"Lora", Georgia, serif',
    body: '"Be Vietnam Pro", system-ui, sans-serif',
  },
  type: {
    display: "clamp(3.25rem, 13vw, 9rem)",
    h2: "clamp(2rem, 4.5vw, 3.5rem)",
    h3: "clamp(1.25rem, 2vw, 1.5rem)",
    body: "1rem",
    bodyDesktop: "1.0625rem",
    eyebrow: "0.75rem",
    label: "0.875rem",
    quote: "clamp(1.5rem, 3vw, 2.25rem)",
  },
  space: {
    section: "clamp(4rem, 9vw, 7.5rem)", // 64px → 120px
    chapter: "clamp(6rem, 12vw, 10rem)", // 96px → 160px
    gutter: "1.5rem",
    edge: "1.25rem",
  },
  radius: {
    photo: "2px",
    card: "8px",
    pill: "999px",
  },
  motion: {
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    reveal: "800ms",
    revealDistance: "16px",
    fade: "1000ms",
    ui: "250ms",
    stagger: 80,
    reduced: "200ms",
    parallax: 0.08,
  },
  grain: { enabled: true, opacity: 0.05 },
  // Font Hàn chỉ nạp trên trang /ko (CSS riêng, chia nhỏ theo unicode-range).
  langStylesheets: { ko: [notoSansKr, notoSerifKr400, notoSerifKr] },
  logoMask,
  preloadFonts: [beVnLatin400, beVnViet400, loraLatin400, loraViet400],
};
