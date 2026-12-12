import { describe, expect, it } from "vitest";
import { formatDateRange, formatPrice, isValidVnPhone, priceLabel, toLocalPhone } from "./format";

describe("formatPrice", () => {
  it("định dạng giá VND", () => {
    expect(formatPrice(55000)).toBe("55.000đ");
    expect(formatPrice(70000)).toBe("70.000đ");
    expect(formatPrice(1250000)).toBe("1.250.000đ");
    expect(formatPrice(900)).toBe("900đ");
    expect(formatPrice(0)).toBe("0đ");
  });

  it("chưa có giá (0) thì hiện chữ thay thế", () => {
    expect(priceLabel(0, "Giá cập nhật sau")).toBe("Giá cập nhật sau");
    expect(priceLabel(72000, "x")).toBe("72.000đ");
  });

  it("làm tròn số lẻ", () => {
    expect(formatPrice(54999.6)).toBe("55.000đ");
  });
});

describe("số điện thoại Việt Nam", () => {
  it("chấp nhận số di động và cố định", () => {
    expect(isValidVnPhone("0901234567")).toBe(true);
    expect(isValidVnPhone("090 123 4567")).toBe(true);
    expect(isValidVnPhone("+84 90 123 4567")).toBe(true);
    expect(isValidVnPhone("84901234567")).toBe(true);
    expect(isValidVnPhone("028.3812.3456")).toBe(true);
  });

  it("từ chối số sai", () => {
    expect(isValidVnPhone("")).toBe(false);
    expect(isValidVnPhone("012345678")).toBe(false);
    expect(isValidVnPhone("0101234567")).toBe(false);
    expect(isValidVnPhone("09012345678")).toBe(false);
    expect(isValidVnPhone("abc")).toBe(false);
  });

  it("đổi về dạng 0xxxxxxxxx", () => {
    expect(toLocalPhone("+84 90 123 4567")).toBe("0901234567");
    expect(toLocalPhone("84901234567")).toBe("0901234567");
    expect(toLocalPhone("090-123-4567")).toBe("0901234567");
  });
});

describe("formatDateRange", () => {
  it("định dạng theo ngôn ngữ", () => {
    expect(formatDateRange("2026-12-05", "2027-01-31", "vi")).toBe("5/12/2026 – 31/1/2027");
    expect(formatDateRange("2026-12-05", "2027-01-31", "en")).toBe("5 Dec 2026 – 31 Jan 2027");
    expect(formatDateRange("2026-12-05", "2027-01-31", "ko")).toBe("2026년 12월 5일 – 2027년 1월 31일");
  });
  it("cùng một ngày", () => {
    expect(formatDateRange("2026-12-05", "2026-12-05", "en")).toBe("5 Dec 2026");
  });
});
