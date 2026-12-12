// Cấu hình build (đặt qua biến môi trường VITE_*, xem README).

/**
 * URL gốc của site, dùng cho hreflang/canonical/og:image (phải là URL tuyệt đối).
 * Mặc định là tên miền Cloudflare Pages dự kiến; đổi bằng VITE_SITE_URL khi build.
 */
export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://the-fig-demo.pages.dev").replace(/\/$/, "");

