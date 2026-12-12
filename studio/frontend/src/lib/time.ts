import type { CafeEvent, OpeningHours } from "./types";

export const CAFE_TIMEZONE = "Asia/Ho_Chi_Minh";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export interface ZonedNow {
  dayOfWeek: number; // 0 = Chủ nhật
  minutes: number; // số phút từ 00:00
  date: string; // "YYYY-MM-DD"
}

/** Lấy thứ, giờ và ngày theo múi giờ của quán, không phụ thuộc múi giờ máy người xem. */
export function zonedNow(now: Date, timeZone = CAFE_TIMEZONE): ZonedNow {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    dayOfWeek: WEEKDAYS.indexOf(get("weekday")),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
    date: `${get("year")}-${get("month")}-${get("day")}`,
  };
}

export function parseHm(hm: string): number {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Quán có đang mở không. Hỗ trợ ca qua nửa đêm (close < open):
 * phần sau nửa đêm thuộc về ca của ngày hôm trước.
 */
export function isOpenAt(hours: OpeningHours[], now: Date, timeZone = CAFE_TIMEZONE): boolean {
  const { dayOfWeek, minutes } = zonedNow(now, timeZone);
  const yesterday = (dayOfWeek + 6) % 7;
  return hours.some((h) => {
    const open = parseHm(h.open);
    const close = parseHm(h.close);
    if (close > open) return h.dayOfWeek === dayOfWeek && minutes >= open && minutes < close;
    // Ca qua nửa đêm (hoặc mở 24h khi close === open)
    if (h.dayOfWeek === dayOfWeek && minutes >= open) return true;
    return h.dayOfWeek === yesterday && minutes < close;
  });
}

export interface VisibleEvent extends CafeEvent {
  ongoing: boolean;
}

/** Sự kiện đang hoặc sắp diễn ra (theo ngày ở múi giờ của quán), sắp theo ngày bắt đầu. */
export function upcomingEvents(events: CafeEvent[], now: Date, timeZone = CAFE_TIMEZONE): VisibleEvent[] {
  const today = zonedNow(now, timeZone).date;
  return events
    .filter((e) => e.endDate >= today)
    .map((e) => ({ ...e, ongoing: e.startDate <= today }))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}
