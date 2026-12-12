import { describe, expect, it } from "vitest";
import { CafeNotFoundError, loadCafe, menuHighlights, uniformPrice, visibleMenu } from "./data";
import { resolveImage } from "./images";
import type { MenuCategory, MenuItem, MenuTag } from "./types";

describe("loadCafe", () => {
  it("đọc dữ liệu The Fig", async () => {
    const cafe = await loadCafe("the-fig");
    expect(cafe.name).toBe("The Fig Cafe");
    expect(cafe.openingHours).toHaveLength(7);
  });

  it("báo lỗi khi slug không tồn tại", async () => {
    await expect(loadCafe("khong-co")).rejects.toBeInstanceOf(CafeNotFoundError);
  });

  it("ẩn món không còn bán", async () => {
    const cafe = await loadCafe("the-fig");
    const items = visibleMenu(cafe.menuCategories).flatMap((c) => c.items);
    expect(items.every((i) => i.available)).toBe(true);
    expect(items.length).toBe(cafe.menuCategories.flatMap((c) => c.items).filter((i) => i.available).length);
  });
});

const item = (id: string, tags: MenuTag[], extra: Partial<MenuItem> = {}): MenuItem => ({
  id,
  name: { vi: id },
  price: 1,
  tags,
  available: true,
  ...extra,
});
const cat = (items: MenuItem[], id = "x"): MenuCategory => ({ id, name: { vi: id }, order: 1, items });

describe("menuHighlights", () => {
  it("ưu tiên món mới", () => {
    const h = menuHighlights([cat([item("a", ["signature"]), item("b", ["new"])])]);
    expect(h?.kind).toBe("new");
    expect(h?.items.map((i) => i.item.id)).toEqual(["b"]);
  });

  it("không có món mới thì lấy món đặc trưng; có món kèm ảnh thì chỉ lấy món có ảnh", () => {
    const h = menuHighlights([cat([item("a", ["signature"]), item("b", ["signature"], { image: "b" })])]);
    expect(h?.kind).toBe("signature");
    expect(h?.items.map((i) => i.item.id)).toEqual(["b"]);
    expect(menuHighlights([cat([item("a", ["new"]), item("c", ["new"])])])?.items).toHaveLength(2);
  });

  it("bỏ món hết hàng, giới hạn mặc định 4, giữ categoryId", () => {
    const items = [item("off", ["new"], { available: false }), ...Array.from({ length: 6 }, (_, i) => item(`m${i}`, ["new"]))];
    const h = menuHighlights([cat(items, "drinks")]);
    expect(h?.items).toHaveLength(4);
    expect(h?.items.every((i) => i.categoryId === "drinks" && i.item.id !== "off")).toBe(true);
  });

  it("không có món nổi bật → null", () => {
    expect(menuHighlights([cat([item("a", [])])])).toBeNull();
  });

  it("dữ liệu The Fig: section hiện món mới, đều có ảnh", async () => {
    const cafe = await loadCafe("the-fig");
    const h = menuHighlights(cafe.menuCategories);
    expect(h?.kind).toBe("new");
    expect(h?.items.length).toBeGreaterThan(0);
    expect(h?.items.every((i) => i.item.image)).toBe(true);
  });
});

describe("uniformPrice", () => {
  it("cùng giá → trả giá, khác giá hoặc ít hơn 2 món → null", () => {
    expect(uniformPrice([item("a", [], { price: 117000 }), item("b", [], { price: 117000 })])).toBe(117000);
    expect(uniformPrice([item("a", [], { price: 1 }), item("b", [], { price: 2 })])).toBeNull();
    expect(uniformPrice([item("a", [])])).toBeNull();
    expect(uniformPrice([item("a", [], { price: 0 }), item("b", [], { price: 0 })])).toBeNull();
  });
});

describe("dữ liệu menu The Fig", () => {
  it("mọi ảnh món trỏ tới tên menu-<id>, cơm trưa đủ thứ Hai – thứ Sáu", async () => {
    const cafe = await loadCafe("the-fig");
    const all = cafe.menuCategories.flatMap((c) => c.items);
    expect(all.every((i) => !i.image || i.image === `menu-${i.id}`)).toBe(true);
    const lunch = cafe.menuCategories.find((c) => c.id === "bua-trua");
    expect(lunch?.items.map((i) => i.dayOfWeek).sort()).toEqual([1, 2, 3, 4, 5]);
    expect(new Set(all.map((i) => i.id)).size).toBe(all.length);
  });
});

describe("sổ menu The Fig", () => {
  it("mọi trang có ảnh, trang của danh mục nằm trong sổ", async () => {
    const cafe = await loadCafe("the-fig");
    const book = cafe.menuBook!;
    expect(book.pages.length).toBeGreaterThan(1);
    for (const name of book.pages) expect(resolveImage(name)).not.toBeNull();
    for (const c of cafe.menuCategories) {
      expect(c.page).toBeGreaterThanOrEqual(2);
      expect(c.page).toBeLessThan(book.pages.length);
    }
  });
});
