import { describe, expect, it } from "vitest";
import { isOpenAt, upcomingEvents, zonedNow } from "./time";
import type { CafeEvent, OpeningHours } from "./types";

const daily: OpeningHours[] = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ dayOfWeek: d, open: "07:30", close: "22:30" }));

// Giờ Việt Nam = UTC+7. 2026-12-12 là thứ Bảy.
const vn = (iso: string) => new Date(`${iso}+07:00`);

describe("zonedNow", () => {
  it("quy đổi sang giờ Việt Nam bất kể múi giờ máy", () => {
    const z = zonedNow(new Date("2026-12-12T17:30:00Z")); // 00:30 Chủ nhật ở VN
    expect(z).toEqual({ dayOfWeek: 0, minutes: 30, date: "2026-12-13" });
  });
});

describe("isOpenAt – Đang mở cửa", () => {
  it("mở trong giờ", () => {
    expect(isOpenAt(daily, vn("2026-12-12T07:30:00"))).toBe(true);
    expect(isOpenAt(daily, vn("2026-12-12T15:00:00"))).toBe(true);
    expect(isOpenAt(daily, vn("2026-12-12T22:29:00"))).toBe(true);
  });

  it("đóng ngoài giờ (giờ đóng không tính là mở)", () => {
    expect(isOpenAt(daily, vn("2026-12-12T07:29:00"))).toBe(false);
    expect(isOpenAt(daily, vn("2026-12-12T22:30:00"))).toBe(false);
    expect(isOpenAt(daily, vn("2026-12-12T02:00:00"))).toBe(false);
  });

  it("đóng vào ngày không có trong lịch", () => {
    const weekdays = daily.filter((h) => h.dayOfWeek !== 0);
    expect(isOpenAt(weekdays, vn("2026-12-13T10:00:00"))).toBe(false); // Chủ nhật
  });

  it("ca qua nửa đêm", () => {
    const late: OpeningHours[] = [{ dayOfWeek: 6, open: "18:00", close: "02:00" }];
    expect(isOpenAt(late, vn("2026-12-12T23:00:00"))).toBe(true); // thứ Bảy
    expect(isOpenAt(late, vn("2026-12-13T01:30:00"))).toBe(true); // rạng sáng Chủ nhật
    expect(isOpenAt(late, vn("2026-12-13T02:00:00"))).toBe(false);
    expect(isOpenAt(late, vn("2026-12-12T01:00:00"))).toBe(false); // rạng sáng thứ Bảy
  });
});

describe("upcomingEvents – lọc sự kiện", () => {
  const ev = (id: string, startDate: string, endDate: string): CafeEvent => ({
    id,
    title: { vi: id },
    description: { vi: id },
    startDate,
    endDate,
  });
  const events = [
    ev("da-qua", "2026-11-01", "2026-12-11"),
    ev("sap-toi", "2027-01-10", "2027-01-20"),
    ev("dang-dien-ra", "2026-12-01", "2026-12-31"),
    ev("ket-thuc-hom-nay", "2026-12-05", "2026-12-12"),
  ];

  it("bỏ sự kiện đã kết thúc, giữ sự kiện kết thúc hôm nay, sắp theo ngày bắt đầu", () => {
    const result = upcomingEvents(events, vn("2026-12-12T20:00:00"));
    expect(result.map((e) => e.id)).toEqual(["dang-dien-ra", "ket-thuc-hom-nay", "sap-toi"]);
  });

  it("đánh dấu đang diễn ra / sắp diễn ra", () => {
    const result = upcomingEvents(events, vn("2026-12-12T20:00:00"));
    expect(result.find((e) => e.id === "dang-dien-ra")?.ongoing).toBe(true);
    expect(result.find((e) => e.id === "sap-toi")?.ongoing).toBe(false);
  });

  it("tính ngày theo giờ Việt Nam", () => {
    // 2026-12-12T18:00Z = 01:00 ngày 13/12 ở VN → sự kiện kết thúc 12/12 đã qua
    const result = upcomingEvents(events, new Date("2026-12-12T18:00:00Z"));
    expect(result.map((e) => e.id)).not.toContain("ket-thuc-hom-nay");
  });

  it("không có sự kiện nào → mảng rỗng", () => {
    expect(upcomingEvents([ev("cu", "2020-01-01", "2020-01-02")], vn("2026-12-12T10:00:00"))).toEqual([]);
  });
});
