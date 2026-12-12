import { ACTIVE_SLUG } from "~/clients/active";
import { loadCafe } from "~/lib/data";
import type { Lang } from "~/lib/types";

/** File trong public/ có tồn tại không (chỉ chạy lúc build, trong Node). */
async function publicFileExists(url: string): Promise<boolean> {
  const { existsSync } = await import("node:fs");
  const { join } = await import("node:path");
  try {
    return existsSync(join(process.cwd(), "public", decodeURIComponent(url)));
  } catch {
    return false; // URL có ký tự % sai định dạng
  }
}

/** Chạy lúc build (prerender). Dữ liệu được nhúng vào HTML tĩnh của từng ngôn ngữ. */
export async function cafeLoader(lang: Lang) {
  const cafe = await loadCafe(ACTIVE_SLUG);
  // Chưa có file nhạc trong public/ → bỏ musicUrl để ẩn nút nhạc (tránh request 404).
  if (cafe.musicUrl?.startsWith("/") && !(await publicFileExists(cafe.musicUrl))) {
    cafe.musicUrl = undefined;
  }
  if (cafe.hero?.video?.startsWith("/") && !(await publicFileExists(cafe.hero.video))) {
    cafe.hero.video = undefined;
  }
  return { cafe, lang, builtAt: Date.now() };
}

export type CafeLoaderData = Awaited<ReturnType<typeof cafeLoader>>;
