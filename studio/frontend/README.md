# The Fig Cafe – website demo (frontend)

React 19 + TypeScript + Vite 8 + Tailwind 4 + React Router 7 (framework mode, prerender).
Build ra HTML tĩnh cho `/`, `/en` và `/ko`. Không có backend.

## Chạy

Cần Node ≥ 20 và pnpm 10 (`npm i -g pnpm@10` nếu `corepack enable` báo lỗi quyền).

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # ra build/client
pnpm preview      # xem bản build tại http://localhost:4173 (giống cách Cloudflare Pages phục vụ)
pnpm test         # Vitest
pnpm typecheck    # react-router typegen + tsc (strict)
pnpm lint         # ESLint, không cho phép cảnh báo
```

> Đừng dùng `vite preview` để xem bản build: nó trả trang tiếng Việt cho `/en` nên trang sẽ lỗi hydrate.
> `pnpm preview` dùng `serve`, phục vụ đúng `en/index.html`.

## Deploy lên Cloudflare Pages

| Mục | Giá trị |
|---|---|
| Framework preset | None |
| Root directory | `studio/frontend` |
| Build command | `pnpm install && pnpm build` |
| Build output directory | `build/client` |
| Biến môi trường | `NODE_VERSION=22`, `VITE_SITE_URL=https://<tên-miền-thật>` |

`VITE_SITE_URL` dùng để tạo URL tuyệt đối cho canonical, hreflang và og:image.
Mặc định là `https://the-fig-demo.pages.dev`; nếu project Pages có tên khác thì phải đặt biến này.

Bản demo có `<meta name="robots" content="noindex, nofollow">` và `public/robots.txt` chặn toàn bộ.
Khi bàn giao bản thật: xóa hai chỗ này.

## Thay dữ liệu, ảnh, nhạc

- **Dữ liệu**: `src/clients/the-fig/data.json` (kiểu dữ liệu ở `src/lib/types.ts`). Tìm `[MẪU]` để biết chỗ cần thay.
- **Ảnh**: chép vào `src/clients/the-fig/images/`, tên file trùng tên trong `data.json` (không cần đuôi), ví dụ
  `"src": "space-ground-1"` ↔ `images/space-ground-1.jpg`. Hỗ trợ jpg/jpeg/png/webp/avif.
  Lúc build, ảnh tự được đổi sang WebP 480/800/1200/1800px (srcset) kèm JPG 1200px dự phòng.
  Chưa có file thì trang hiện placeholder ghi rõ ảnh cần chụp. Ảnh nên chụp ngang, cạnh dài ≥ 1800px.
  Tên ảnh đang dùng: `hero`, `space-{ground|upstairs|garden}-{n}`, `experience-{workspace|drinks|foods}`, `event-dzungyoko`, sổ menu `menupage-01..16`.
- **Ảnh món**: `images/menu-<id món>.jpg` (đã có 57 ảnh, cắt từ menu in). Ảnh món chỉ sinh srcset tới 640px.
  Thêm món mới thì đặt `"image": "menu-<id>"` trong `data.json` và chép ảnh vuông, nền trắng vào cùng thư mục.
- **Menu**: `menuCategories` trong `data.json`. `note` là ghi chú của nhóm (ví dụ giờ phục vụ), `dayOfWeek` (0 = Chủ nhật)
  dùng cho món đổi theo thứ như cơm trưa. Nhãn: `new` (Mới), `signature` (Đặc trưng), `bestseller`, `vegetarian`.
- **Section món nổi bật** (giữa Hero và Không gian): tối đa 4 món có nhãn `new`; chưa có món mới thì hiện món `signature`
  ("Món đặc trưng"); không có cả hai thì section tự ẩn.
- **Ảnh chia sẻ (og:image)**: đặt `public/og-image.jpg` (1200×630).
- **Video Hero** (không bắt buộc): đặt file vào `public/video/hero.mp4` rồi thêm `"video": "/video/hero.mp4"` vào `hero` trong `data.json`.
  Video tắt tiếng, chỉ tải khi trang đã tải xong và mạng không chậm, không bật tiết kiệm dữ liệu.
- **Nhạc nền**: đặt `public/audio/the-fig.mp3` (đường dẫn ở `musicUrl`). Không có file thì nút nhạc tự ẩn
  (lúc build sẽ kiểm tra file có tồn tại không, nên thêm nhạc xong phải build lại).

## Tạo quán mới từ template

1. Chép `src/clients/the-fig/` thành `src/clients/<slug-moi>/`, sửa `data.json` (đổi `slug`), thay ảnh.
2. Sửa `theme.ts` của quán mới: màu, font (đổi các import `@fontsource/...`), bo góc, chuyển động.
3. Sửa `src/clients/active.ts`: `ACTIVE_SLUG` và dòng `export { theme } from "./<slug-moi>/theme"`.
4. Chuỗi UI trong `src/lib/i18n.ts` dùng chung cho mọi quán (tên quán được chèn tự động); chỉ sửa nếu muốn đổi giọng văn.

## Cấu trúc

```
src/
  app/          root.tsx, routes.ts, routes/{vi,en,ko}.tsx, page.tsx, loader.ts, meta.ts, app.css
  sections/     Header, Hero, Space, Experience, Menu, NewItems, Events, Visit, Footer
  components/   LanguageSwitcher, MusicToggle, MobileActionBar, ReservationForm, Lightbox, Img, Reveal, TabList…
  lib/          types, i18n, data (loadCafe), theme, time, format, images, reservations, hooks
  clients/      the-fig/{data.json, theme.ts, images/}, active.ts
```

Giao diện chỉ đọc dữ liệu qua `loadCafe(slug)` trong `src/lib/data.ts`.
