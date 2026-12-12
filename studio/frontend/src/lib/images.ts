import { ACTIVE_SLUG } from "~/clients/active";

// Ảnh trong src/clients/<slug>/images/ được vite-imagetools đổi sang WebP nhiều kích thước.
// Tên ảnh trong data.json là tên file không có đuôi, ví dụ "space-ground-1" ↔ images/space-ground-1.jpg.
// Chưa có file thì giao diện hiện placeholder.

// Ảnh lớn (không gian, hero…): nhiều kích thước tới 1800px.
const srcSets = import.meta.glob<string>(
  ["../clients/*/images/*.{jpg,jpeg,png,webp,avif}", "!../clients/*/images/menu-*"],
  { eager: true, import: "default", query: { w: "480;800;1200;1800", format: "webp", as: "srcset" } },
);
const fallbacks = import.meta.glob<string>(
  ["../clients/*/images/*.{jpg,jpeg,png,webp,avif}", "!../clients/*/images/menu-*"],
  { eager: true, import: "default", query: { w: "1200", format: "jpg" } },
);

// Ảnh món (menu-*): ảnh vuông nhỏ, chỉ cần tới 640px.
const menuSrcSets = import.meta.glob<string>("../clients/*/images/menu-*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
  import: "default",
  query: { w: "160;320;640", format: "webp", as: "srcset" },
});
const menuFallbacks = import.meta.glob<string>("../clients/*/images/menu-*.{jpg,jpeg,png,webp,avif}", {
  eager: true,
  import: "default",
  query: { w: "480", format: "jpg" },
});

export interface ResolvedImage {
  src: string;
  srcSet?: string;
}

function index(map: Record<string, string>): Map<string, string> {
  const out = new Map<string, string>();
  for (const [path, url] of Object.entries(map)) {
    const m = path.match(/clients\/([^/]+)\/images\/([^/]+)\.\w+$/);
    if (m) out.set(`${m[1]}/${m[2]}`, url);
  }
  return out;
}

const srcSetIndex = index({ ...srcSets, ...menuSrcSets });
const fallbackIndex = index({ ...fallbacks, ...menuFallbacks });

/** Tìm ảnh theo tên. Chấp nhận cả URL tuyệt đối hoặc đường dẫn trong public/ ("/..."). */
export function resolveImage(name: string | undefined, slug = ACTIVE_SLUG): ResolvedImage | null {
  if (!name) return null;
  if (/^(https?:)?\//.test(name)) return { src: name };
  const key = `${slug}/${name}`;
  const src = fallbackIndex.get(key);
  if (!src) return null;
  return { src, srcSet: srcSetIndex.get(key) };
}

