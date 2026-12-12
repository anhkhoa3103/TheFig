import type { Lang } from "./types";

// Định dạng chung cho design tokens của mọi quán. Mỗi quán có một file
// `src/clients/{slug}/theme.ts` trả về object kiểu Theme.

export interface Theme {
  /** Bảng màu theo style guide (mục 3). Tên khoá sinh ra biến `--c-…` (camelCase → kebab). */
  colors: {
    primary: string; // --fig-900: nền section tối, nút chính, tiêu đề lớn
    primaryHover: string; // --fig-700: hover nút chính, icon, nhãn "Chay"
    primarySoft: string; // --fig-100: nền phụ nhạt, thẻ, hover nút phụ; chữ phụ trên nền tối
    background: string; // --cream-50: nền chính
    surface: string; // --cream-100: nền section xen kẽ
    onPrimary: string; // chữ trên nền tối (= cream-50)
    text: string; // --ink-900: chữ chính
    textMuted: string; // --wood-700: chữ phụ, eyebrow, chú thích
    accent: string; // --lamp-400: ánh vàng đèn, chỉ trang trí (viền, ánh sáng, nhãn trên nền tối)
    cinnabar: string; // --cinnabar-600: nhấn đỏ son, tối đa một chỗ mỗi màn hình
    line: string; // đường kẻ: wood-700 ở opacity 0.2
    shadow: string; // màu bóng đổ (mực, có alpha)
    pageEdge: string; // mép giấy xếp chồng (độ dày sổ menu)
    paper: string; // nền giấy của trang menu in và ảnh món (ảnh gốc nền trắng)
  };
  fonts: {
    heading: string;
    body: string;
  };
  /** Thang chữ (mục 4): mỗi giá trị là font-size CSS. */
  type: {
    display: string;
    h2: string;
    h3: string;
    body: string;
    bodyDesktop: string;
    eyebrow: string;
    label: string;
    quote: string;
  };
  /** Khoảng cách (mục 5). */
  space: {
    section: string; // padding dọc section, mobile → desktop (clamp)
    chapter: string; // padding dọc ở đầu chương (rộng hơn giữa các section trong chương)
    gutter: string;
    edge: string; // lề ngang tối thiểu
  };
  radius: {
    photo: string; // ảnh: cảm giác ảnh in
    card: string; // thẻ
    pill: string; // nút
  };
  motion: {
    easing: string; // --ease-soft
    reveal: string; // --dur-reveal
    revealDistance: string;
    fade: string; // --dur-fade
    ui: string; // --dur-ui
    stagger: number; // ms giữa các phần tử trong nhóm
    reduced: string; // thời lượng khi prefers-reduced-motion
    parallax: number; // 0..1, biên độ parallax Hero (style guide: tối đa 0.08)
  };
  /** Lớp hạt film phủ toàn trang (mục 6). opacity 0 hoặc enabled false để tắt. */
  grain: { enabled: boolean; opacity: number };
  /** Stylesheet font chỉ nạp cho một ngôn ngữ (ví dụ font Hàn cho /ko). */
  langStylesheets?: Partial<Record<Lang, string[]>>;
  /** Logo dạng mặt nạ (PNG nền trong suốt, hình trắng): tô bằng màu chữ hiện tại để hợp cả nền tối lẫn sáng. */
  logoMask?: string;
  /** File font (woff2) cần preload, dùng ngay ở màn hình đầu. */
  preloadFonts?: string[];
}

function kebab(key: string): string {
  return key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

/** Sinh khối `:root { --… }` từ theme. Tailwind đọc các biến này trong app.css. */
export function themeToCss(theme: Theme): string {
  const vars: string[] = [];
  const add = (prefix: string, obj: Record<string, string | number | boolean>) => {
    for (const [k, v] of Object.entries(obj)) if (typeof v === "string") vars.push(`--${prefix}-${kebab(k)}:${v}`);
  };
  add("c", theme.colors);
  add("f", theme.fonts);
  add("t", theme.type);
  add("s", theme.space);
  add("r", theme.radius);
  add("m", theme.motion);
  vars.push(`--m-stagger:${theme.motion.stagger}ms`);
  vars.push(`--grain-opacity:${theme.grain.enabled ? theme.grain.opacity : 0}`);
  return `:root{${vars.join(";")}}`;
}

/** "cubic-bezier(a, b, c, d)" → [a, b, c, d] cho Motion. */
export function easingToArray(easing: string): [number, number, number, number] {
  const nums = easing.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
  return nums.length === 4 ? [nums[0], nums[1], nums[2], nums[3]] : [0.22, 1, 0.36, 1];
}
