// Kiểu dữ liệu trùng với response của GET /api/cafes/{slug} sau này.

export type Lang = "vi" | "en" | "ko";
export const LANGS: readonly Lang[] = ["vi", "en", "ko"];

export type Localized = { vi: string; en?: string; ko?: string };

/** Các chương của trang (style guide mục 2). */
export type ChapterKey = "enter" | "space" | "experience" | "events" | "visit";

export type ExperienceKey = "workspace" | "drinks" | "foods";
export type ExperienceIcon = "wifi" | "power";
export type MenuTag = "bestseller" | "new" | "vegetarian" | "signature";
export type GalleryArea = "ground" | "upstairs" | "garden";

export interface OpeningHours {
  dayOfWeek: number; // 0 = Chủ nhật
  open: string; // "HH:mm"
  close: string; // "HH:mm"
}

export interface ExperienceCard {
  key: ExperienceKey;
  title: Localized;
  line: Localized;
  image: string;
  icons?: ExperienceIcon[];
  menuCategoryId?: string;
}

export interface MenuItem {
  id: string;
  name: Localized;
  description?: Localized;
  price: number; // VND
  image?: string;
  tags: MenuTag[];
  available: boolean;
  /** Món theo thứ trong tuần (ví dụ cơm trưa đổi món mỗi ngày), 0 = Chủ nhật. */
  dayOfWeek?: number;
}

export interface MenuCategory {
  id: string;
  name: Localized;
  order: number;
  /** Ghi chú ngắn của danh mục, ví dụ giờ phục vụ. */
  note?: Localized;
  /** Trang (bắt đầu từ 1) của danh mục trong sổ menu `Cafe.menuBook`. */
  page?: number;
  items: MenuItem[];
}

/** Sổ menu dạng trang lật: ảnh từng trang menu in của quán, theo thứ tự. */
export interface MenuBook {
  /** Tên ảnh từng trang (trong `images/`), trang đầu là bìa. */
  pages: string[];
  /** Tỉ lệ khung trang, ví dụ "607 / 862". */
  ratio: string;
}

export interface GalleryImage {
  id: string;
  src: string;
  alt: Localized;
  area: GalleryArea;
  order: number;
}

export interface CafeEvent {
  id: string;
  title: Localized;
  description: Localized;
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"
  image?: string;
}

/**
 * Ảnh/video nền Hero. Trường này không có trong đặc tả gốc; thêm vào vì Hero cần nguồn ảnh.
 * `video` là đường dẫn trong public/ (ví dụ "/video/hero.mp4").
 */
export interface HeroMedia {
  image: string;
  alt: Localized;
  video?: string;
}

export interface Cafe {
  slug: string;
  name: string;
  tagline: Localized;
  story: Localized;
  address: Localized;
  mapsUrl: string;
  mapsEmbedUrl: string;
  phone: string;
  /** Số Zalo; bỏ trống thì ẩn nút Zalo và form giữ chỗ hướng dẫn gọi điện. */
  zalo?: string;
  facebookUrl: string;
  instagramUrl?: string;
  email?: string;
  grabFoodUrl?: string;
  shopeeFoodUrl?: string;
  printMenuUrl?: string;
  menuBook?: MenuBook;
  musicUrl?: string;
  hero?: HeroMedia;
  seo: { title: Localized; description: Localized; ogImage: string };
  openingHours: OpeningHours[];
  experienceCards: ExperienceCard[];
  menuCategories: MenuCategory[];
  gallery: GalleryImage[];
  events: CafeEvent[];
  /** Nhãn mở chương (eyebrow), đa ngôn ngữ. Thiếu thì dùng nhãn mặc định trong i18n. */
  chapters?: Partial<Record<ChapterKey, Localized>>;
}
