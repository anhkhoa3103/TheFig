import { describe, expect, it } from "vitest";
import { fill, langFromPath, pathForLang, t, UI } from "./i18n";

describe("t() – fallback ngôn ngữ", () => {
  const full = { vi: "Xin chào", en: "Hello", ko: "안녕하세요" };

  it("trả đúng ngôn ngữ khi có bản dịch", () => {
    expect(t(full, "vi")).toBe("Xin chào");
    expect(t(full, "en")).toBe("Hello");
    expect(t(full, "ko")).toBe("안녕하세요");
  });

  it("ko thiếu → en", () => {
    expect(t({ vi: "Xin chào", en: "Hello" }, "ko")).toBe("Hello");
  });

  it("ko và en đều thiếu → vi", () => {
    expect(t({ vi: "Xin chào" }, "ko")).toBe("Xin chào");
  });

  it("en thiếu → vi (không lấy ko)", () => {
    expect(t({ vi: "Xin chào", ko: "안녕하세요" }, "en")).toBe("Xin chào");
  });

  it("chuỗi rỗng coi như thiếu", () => {
    expect(t({ vi: "Xin chào", en: "  " }, "en")).toBe("Xin chào");
  });
});

describe("đường dẫn ngôn ngữ", () => {
  it("nhận ngôn ngữ từ URL", () => {
    expect(langFromPath("/")).toBe("vi");
    expect(langFromPath("/en")).toBe("en");
    expect(langFromPath("/ko/")).toBe("ko");
    expect(langFromPath("/fr")).toBe("vi");
    expect(langFromPath("/vi")).toBe("vi");
  });

  it("tạo URL cho từng ngôn ngữ", () => {
    expect(pathForLang("vi")).toBe("/");
    expect(pathForLang("en")).toBe("/en");
  });
});

describe("chuỗi UI", () => {
  it("ba ngôn ngữ có cùng bộ khóa", () => {
    const keys = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        v && typeof v === "object" && !Array.isArray(v) ? keys(v).map((s) => `${k}.${s}`) : [k],
      );
    expect(keys(UI.en)).toEqual(keys(UI.vi));
    expect(keys(UI.ko)).toEqual(keys(UI.vi));
  });

  it("fill() thay biến", () => {
    expect(fill("Ảnh {n} / {total}", { n: 2, total: 5 })).toBe("Ảnh 2 / 5");
    expect(fill("{missing}", {})).toBe("{missing}");
  });
});
