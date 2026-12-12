import type { Cafe, GalleryArea, MenuCategory, MenuItem } from "./types";

// Mọi dữ liệu quán đều đi qua loadCafe(). Đây là chỗ duy nhất cần sửa khi có backend.
const sources = import.meta.glob<Cafe>("../clients/*/data.json", { import: "default" });

export class CafeNotFoundError extends Error {
  constructor(slug: string) {
    super(`Không tìm thấy dữ liệu quán "${slug}"`);
    this.name = "CafeNotFoundError";
  }
}

/**
 * Hiện tại: đọc file `src/clients/{slug}/data.json`.
 * TODO: đổi sang API:
 *   const res = await fetch(`${API_BASE}/api/cafes/${slug}`);
 *   if (res.status === 404) throw new CafeNotFoundError(slug);
 *   return (await res.json()) as Cafe;
 */
export async function loadCafe(slug: string): Promise<Cafe> {
  const load = sources[`../clients/${slug}/data.json`];
  if (!load) throw new CafeNotFoundError(slug);
  return structuredClone(await load());
}

// ---- Các hàm chọn dữ liệu cho giao diện (không phụ thuộc nguồn dữ liệu) ----

export function sortByOrder<T extends { order: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => a.order - b.order);
}

/** Danh mục đã sắp xếp, mỗi danh mục chỉ còn món `available`. */
export function visibleMenu(categories: MenuCategory[]): MenuCategory[] {
  return sortByOrder(categories).map((c) => ({ ...c, items: c.items.filter((i) => i.available) }));
}

export interface HighlightItem {
  item: MenuItem;
  categoryId: string;
}

export interface MenuHighlights {
  kind: "new" | "signature";
  items: HighlightItem[];
}

/**
 * Món nổi bật cho section đầu trang: ưu tiên món có nhãn "new"; nếu không có món mới thì
 * lấy món đặc trưng ("signature"). Chỉ món đang bán; nếu có món kèm ảnh thì chỉ lấy món có ảnh; tối đa `limit` món.
 */
export function menuHighlights(categories: MenuCategory[], limit = 4): MenuHighlights | null {
  const all = visibleMenu(categories).flatMap((c) => c.items.map((item) => ({ item, categoryId: c.id })));
  for (const kind of ["new", "signature"] as const) {
    const picked = all.filter(({ item }) => item.tags.includes(kind));
    if (picked.length > 0) {
      // Có món kèm ảnh thì chỉ lấy các món có ảnh (section này là ảnh lớn).
      const withImage = picked.filter(({ item }) => item.image);
      return { kind, items: (withImage.length > 0 ? withImage : picked).slice(0, limit) };
    }
  }
  return null;
}

/** Giá chung nếu mọi món trong danh mục cùng một giá (để ghi "Đồng giá"), ngược lại null. */
export function uniformPrice(items: MenuItem[]): number | null {
  if (items.length < 2) return null;
  const first = items[0].price;
  return first > 0 && items.every((i) => i.price === first) ? first : null;
}

export const GALLERY_AREAS: GalleryArea[] = ["ground", "upstairs", "garden"];
