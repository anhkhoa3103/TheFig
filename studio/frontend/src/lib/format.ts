import type { Lang } from "./types";

/** 55000 → "55.000đ" (giống nhau ở mọi ngôn ngữ). */
export function formatPrice(vnd: number): string {
  const rounded = Math.round(vnd);
  const sign = rounded < 0 ? "-" : "";
  const digits = String(Math.abs(rounded)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}${digits}đ`;
}

/** Giá hoặc chữ thay thế khi chưa có giá (price ≤ 0). */
export function priceLabel(vnd: number, tbd: string): string {
  return vnd > 0 ? formatPrice(vnd) : tbd;
}

/** Bỏ khoảng trắng, dấu chấm, gạch ngang, ngoặc khỏi số điện thoại. */
export function normalizePhone(raw: string): string {
  return raw.replace(/[\s.\-()]/g, "");
}

/**
 * Số điện thoại Việt Nam: di động 03/05/07/08/09 + 8 số, hoặc cố định 02x + 8 số.
 * Chấp nhận tiền tố 0, 84 hoặc +84.
 */
export function isValidVnPhone(raw: string): boolean {
  return /^(?:0|\+?84)(?:[35789]\d{8}|2\d{9})$/.test(normalizePhone(raw));
}

/** Đổi số điện thoại sang dạng 0xxxxxxxxx (dùng cho tel: và zalo.me). */
export function toLocalPhone(raw: string): string {
  const n = normalizePhone(raw);
  if (n.startsWith("+84")) return "0" + n.slice(3);
  if (n.startsWith("84") && n.length > 10) return "0" + n.slice(2);
  return n;
}

const EN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Khoảng ngày "YYYY-MM-DD" → chuỗi theo ngôn ngữ. Tự định dạng (không dùng Intl) để HTML
 * prerender bằng Node và HTML trình duyệt render ra giống hệt nhau.
 */
export function formatDateRange(start: string, end: string, lang: Lang): string {
  const one = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    if (lang === "en") return `${d} ${EN_MONTHS[m - 1]} ${y}`;
    if (lang === "ko") return `${y}년 ${m}월 ${d}일`;
    return `${d}/${m}/${y}`;
  };
  return start === end ? one(start) : `${one(start)} – ${one(end)}`;
}
