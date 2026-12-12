# NOTES – The Fig Cafe demo

## 1. Dữ liệu mẫu cần thay (`frontend/src/clients/the-fig/data.json`)

Trong các trường `Localized`, dữ liệu mẫu có tiền tố `[MẪU]` ở bản `vi`. Thay xong thì xóa tiền tố và sửa luôn bản `en`/`ko`.

| Trường | Hiện tại | Ghi chú |
|---|---|---|
| `phone` | `0900000000` | Số giả. Không gắn được `[MẪU]` vì là chuỗi thường (dùng cho `tel:`) |
| `menuCategories` | **Menu thật** lấy từ flipbook (xem mục 1b) | Không còn là mẫu |
| Nhãn `signature` (Đặc trưng) | 2 món có logo đỏ trong menu (Chả giò The Fig, Gỏi cuốn chay The Fig) và các món mang tên "The Fig" | Tôi tự suy ra, cần quán xác nhận |
| Nhãn `new` / `bestseller` | Chưa gắn món nào | Menu không ghi món nào mới hay bán chạy. Gắn `new` thì section đầu trang tự đổi từ "Món đặc trưng" sang "Món mới" |
| `events[0]` | "Buổi ra mắt sách Dzungyoko Art Book", ảnh thật (`images/event.jpg`) | Tên và ảnh đã thật. **Ngày 05/12/2026 – 31/01/2027 và mô tả vẫn là mẫu**, cần quán gửi ngày giờ thật. Hết hạn thì section tự ẩn |
| `seo.ogImage` | `/og-image.jpg` | Đã có: cắt 1200×630 từ ảnh mặt tiền (`toan_canh.jpg`) |
| `musicUrl` | `/audio/the-fig.mp3` | Chưa có file, nên nút nhạc đang ẩn |
| `tagline`, `story`, nhãn thẻ trải nghiệm, `alt` ảnh | Do tôi viết dựa trên mô tả không gian | Không có `[MẪU]` nhưng nên cho chủ quán duyệt |
| Món mới (Pumpkin latte, Soda mận, Trà mận xí muội, Bơ già dừa non) | `price: 0` → hiện "Giá cập nhật sau" | Lấy từ ảnh quán gửi, chưa có giá. Điền giá vào `data.json` |

Thông tin đã xác minh và giữ nguyên: tên quán, địa chỉ, giờ mở cửa 7:30–22:30 mỗi ngày, link flipbook menu. Do quán cung cấp: Facebook `facebook.com/TheFIGcafePMH`, Instagram `instagram.com/thefig.cafe` (đã bỏ tham số theo dõi `fbclid`), email `thefigcafevn@gmail.com` (hiện ở footer, trường `email` mới, không bắt buộc).

### 1a. Ảnh thật (thư mục `TheFig/images/`) và logo

| File gốc | Dùng cho |
|---|---|
| `banngoaicayxanh.jpg` | Hero, Không gian › Góc cây xanh (ảnh 3) |
| `quayphacf.jpeg`, `lamviec.jpeg`, `toan_canh.jpg` | Không gian › Tầng trệt (1–3); `lamviec` cũng là thẻ Làm việc; `toan_canh` là og:image |
| `tangtren1–4.jpg` | Không gian › Tầng trên (1–4) |
| `benngoai.jpg`, `tuongphat.jpg` | Không gian › Góc cây xanh (1–2) |
| `douong.jpg`, `doan.png` | Thẻ Đồ uống, Món ăn |
| `monmoi1–3` | Section "Món mới". Hai ảnh dọc được nới thành ảnh vuông bằng màu nền của chính ảnh |
| `logo.jpg` | Tách thành mặt nạ `src/clients/the-fig/logo-mask.png` (header, footer; tự đổi màu theo nền) và favicon/apple-touch-icon trong `public/` |

Ảnh đã thu nhỏ còn cạnh dài 2048px trước khi đưa vào dự án; lúc build vẫn sinh srcset WebP như cũ. Phần mô tả (`alt`) do tôi viết theo nội dung ảnh.

### 1b. Menu lấy từ flipbook (https://heyzine.com/flip-book/da122a4feb.html, 16 trang)

- PDF gốc có sẵn lớp chữ, nên tên món, tên tiếng Anh và giá được lấy nguyên văn. 85 món, chia lại thành 10 nhóm: Cà phê & trà, Sinh tố & đá xay, Nước ép/sữa chua/giải khát, Kem, Bữa sáng, Cơm trưa The Fig, Cơm/bún & mì, Ăn nhẹ, Món chay, Tráng miệng.
- **57 ảnh món** cắt từ chính các trang menu (`src/clients/the-fig/images/menu-<id>.jpg`, nền trắng, vuông). Đây là ảnh của quán: dùng cho bản demo gửi quán thì ổn, nhưng nên xin phép trước khi công khai. Có ảnh gốc độ phân giải cao thì thay vào cùng tên file.
- **Sổ menu lật trang** (`sections/Menu.tsx`): theo yêu cầu, trang sổ là **chính 16 trang menu in của quán** (xuất từ PDF flipbook thành `images/menupage-01..16.jpg`, rộng 1600px; khi build tự sinh WebP). Khai báo ở `data.json` → `menuBook: { pages, ratio }`; mỗi danh mục có `page` (trang bắt đầu trong sổ) để nút danh mục nhảy tới.
  - Máy tính: giống sách thật, bìa nằm một mình bên phải, rồi từng cặp trang có gáy ở giữa, bìa sau nằm một mình bên trái. Tờ giấy lật quanh gáy (Motion, rotateY). Điện thoại: 1 trang, vuốt để lật.
  - **Tờ giấy cong khi lật** (3D): tờ giấy ghép từ nhiều dải dọc lồng nhau (14 dải trên máy tính, 8 trên điện thoại). Dải sát gáy xoay theo tiến độ, mỗi dải sau xoay thêm một chút, nên mép ngoài đi trước như có tay kéo và cả tờ uốn cong; cong nhất ở giữa rồi duỗi phẳng khi hạ xuống. Mỗi dải tô sáng/tối chuyển dần theo góc nghiêng, các dải chồng nhau 1px để không lộ khe. Đo được 60 khung/giây (kể cả giả lập máy chậm gấp 4).
  - **Độ dày sổ**: mép ngoài và mép dưới mỗi trang có các lớp giấy xếp chồng (box-shadow nhiều lớp, màu `paper`/`pageEdge`), dày theo số trang nằm dưới (trang phải: số trang còn lại; trang trái: số trang đã lật), tối đa 12px. Bìa trước dày ở bên phải, bìa sau dày ở bên trái.
  - **Sổ nằm giữa** (máy tính): đang gập (chỉ bìa trước, hoặc chỉ bìa sau) thì cả cuốn dịch 1/4 bề rộng để bìa nằm giữa. Mở từ bìa trước: trượt sang phải về giữa rồi mới lật; mở từ bìa sau: trượt sang trái rồi lật; lật về bìa: lật xong mới trượt bìa vào giữa. HTML prerender đã căn giữa bìa bằng class theo breakpoint. Giảm chuyển động thì không trượt.
  - Chống khựng cuối lần lật: gáy sổ nằm trên tờ giấy (z-30) và hiện/mờ dần khi lật từ/tới bìa; bóng đổ chỗ tờ giấy hạ xuống hiện dần; đường cong tốc độ không có đuôi quá chậm; điện thoại kết thúc ngay khi tờ giấy khuất (MOBILE_REACH 0.7); ảnh quanh trang đích được gắn sẵn trong lúc lật nên lật xong không phải tải thêm. Không dùng cách cho trang thật hiện dần đè lên tờ giấy (bị bóng chữ đôi do phối cảnh).
  - Đã thử làm kiểu kéo trang bằng tay + góc giấy quăn nhưng bỏ theo yêu cầu.
  - Nút ← →, phím mũi tên, nút danh mục; bấm vào trang để phóng to (dùng lại Lightbox, có ← → để xem trang khác, đóng thì sổ mở tới trang vừa xem). Người dùng bật "giảm chuyển động" thì đổi trang ngay, không lật.
  - Chỉ trang trong khoảng ±2 quanh trang đang mở mới gắn ảnh.
  - Bên dưới có mục **"Xem menu dạng chữ"** (lấy từ `menuCategories`): chữ trên ảnh trang khá nhỏ khi xem trên điện thoại, và Google hay trình đọc màn hình không đọc được chữ trong ảnh.
  - Nếu xoá `menuBook` khỏi `data.json` thì section chỉ còn menu dạng chữ (mở sẵn).
- Ảnh từng món (`menu-<id>.jpg`) không còn hiện trong sổ, nhưng vẫn dùng cho section Món mới / Món đặc trưng và có thể dùng lại sau.
- **Đã làm sạch 40 ảnh món**: tự động xoá chữ, đường kẻ và mảnh món bên cạnh lọt vào khung cắt. Ảnh gốc vẫn còn trong menu PDF; "Sữa chua xoài" và "Dừa tươi" giữ nguyên ảnh cũ vì làm sạch sẽ mất vành ly và cuống dừa. Một vài ly vẫn còn dính một phần ly khác, do trên menu in chúng chồng lên nhau.
- **Lỗi chính tả trong menu in, tôi đã sửa khi đưa lên web** (nên báo quán để sửa bản in):
  - "salte fish" → "salted fish"; "ESSPRESSO" → "Espresso"; "CAPUCCINO" → "Cappuccino"; "hibicus" → "hibiscus"; "cornflakesc" → "cornflakes"; "water melonmelon" → "watermelon"; "Trà gạo lức" → "gạo lứt"; "soupll" → "soup".
  - **Cơm trưa thứ Hai** ("Thịt heo kho tiêu xanh") đang ghi tiếng Anh nhầm của món thứ Tư ("Stir-fried beef fillet with sesbania flowers"). Trên web tôi ghi "Braised pork with green peppercorns".
- **Tôi tự suy ra:**
  - Trang 9 (cà ri chay, đậu hũ…) không ghi giá, tôi coi là tiếp theo trang "đồ chay" nên để đồng giá 117.000đ.
  - "Cơm gà xé The Fig" (170.000đ) in trên trang bún, tôi xếp vào nhóm Cơm/bún & mì.
  - Kem tự chọn tách thành 2 món: 1 viên 35.000đ và 2 viên 65.000đ.
- **Thông tin trong menu khác với dữ liệu hiện tại, tôi chưa đổi, cần hỏi quán:**
  - Menu ghi địa chỉ "7A-7B Nguyễn Bính, Phường Tân Hưng, TP.HCM" (tên phường mới sau sáp nhập), còn web đang ghi "7A Nguyễn Bính, Tân Phong, Quận 7".
  - Menu ghi số "028 21211 3544", nhưng số này có 12 chữ số, nhiều khả năng in sai. Web vẫn dùng số giả.
- Tên món và mô tả tiếng Hàn của menu là bản dịch của tôi, cần người bản ngữ duyệt.

**Tiếng Hàn cần người bản ngữ duyệt**: chuỗi UI (`src/lib/i18n.ts`), tagline, SEO, tên danh mục, tên và mô tả món, nhãn thẻ trải nghiệm, alt ảnh, vai trò nhân viên. Phần còn lại (`story`, `address`, mô tả sự kiện…) đang fallback sang tiếng Anh.

## 2. Các quyết định đã tự chọn

- **React Router 7.18.7** (bản v7 mới nhất). npm hiện đã có v8, nhưng prompt yêu cầu v7. Build hiện cảnh báo "Future Flag" của v8, không ảnh hưởng gì.
- **TypeScript 6.0** (không dùng 7.x vì `@react-router/dev` và `typescript-eslint` chưa hỗ trợ). Vite 8, Tailwind 4, Motion 15, Vitest 5, ESLint 10.
- **pnpm**: `corepack enable` báo lỗi quyền ghi vào Program Files, nên tôi cài pnpm 10 bằng `npm i -g pnpm@10`.
- **Route**: 3 file `routes/{vi,en,ko}.tsx` mỏng, dùng chung `app/page.tsx`. `ssr: false` cùng `prerender: ["/", "/en", "/ko"]`. Dữ liệu được nạp **lúc build** (loader) và nhúng vào HTML.
- **Thêm trường `hero`** (`image`, `alt`, `video?`) vào kiểu `Cafe`, vì đặc tả không có chỗ cho ảnh/video Hero.
- **Ảnh**: dùng `vite-imagetools` để tự sinh srcset WebP từ `src/clients/<slug>/images/`. Trường ảnh trong JSON là tên file không có đuôi. Khi chuyển sang API (ảnh nằm trên CDN/Supabase Storage), sửa `resolveImage()` trong `lib/images.ts`: tên ảnh bắt đầu bằng `http` hoặc `/` sẽ được dùng thẳng.
- **Font Hàn** chỉ nạp trên `/ko` (`theme.langStylesheets`). Nếu nạp ở mọi trang thì thêm khoảng 170KB CSS chặn render.
- **Định dạng ngày** sự kiện tự viết (không dùng `Intl`), vì Node và Chrome format tiếng Hàn khác nhau một khoảng trắng, gây lỗi hydrate.
- **"Đang mở cửa", "Hôm nay"** chỉ hiện sau khi trang chạy JS (HTML tĩnh không biết giờ hiện tại). Sự kiện được lọc theo ngày build trong HTML, rồi lọc lại theo ngày thật khi JS chạy (nên nếu bản build đã cũ, sự kiện hết hạn có thể hiện thoáng qua rồi biến mất; build lại định kỳ hoặc khi đổi sự kiện).
- **Kiểm tra file nhạc/video lúc build**: thiếu file thì bỏ `musicUrl` / `hero.video`, tránh request 404 và nút nhạc thừa.
- **Nhạc**: nhớ lựa chọn trong `localStorage` (`fig:music`). Nếu lần trước đã bật, nhạc phát ở lần chạm/bấm phím đầu tiên, vì trình duyệt chặn tự phát.
- **Nút "Nhắn Zalo cho quán"**: link `zalo.me` không hỗ trợ điền sẵn tin nhắn, nên nút sẽ **sao chép** nội dung đặt chỗ vào clipboard rồi mở Zalo, kèm dòng nhắc khách dán vào.
- **Kiểm tra số điện thoại VN**: di động 03/05/07/08/09 hoặc cố định 02x; chấp nhận tiền tố `0`, `84`, `+84`, có dấu cách, chấm, gạch.
- **Thêm vào kiểu dữ liệu** (đều không bắt buộc): `MenuCategory.note` (giờ phục vụ…), `MenuItem.dayOfWeek` (món theo thứ), nhãn `"signature"`. Backend cần trả thêm các trường này.
- **Hiệu năng sau khi có menu thật**: trang dài hơn nhiều, nên tôi thêm ba thứ:
  - `content-visibility: auto` cho các section dưới màn hình đầu (class `cv-auto`).
  - Preload 4 file font chính.
  - Tab menu đang ẩn chỉ render tên và giá, đủ cho Google đọc, không có ảnh.
- **Section "Món mới"** (thêm theo yêu cầu, đặt giữa Hero và Không gian): lấy từ các món có nhãn `new` trong menu (tối đa 4). Chưa có món `new` thì hiện "Món đặc trưng" (nhãn `signature`, món có ảnh xếp trước). Không thêm trường dữ liệu riêng, nên khi có API vẫn dùng `GET /api/cafes/{slug}` như cũ. Bấm thẻ thì mở đúng tab menu. Có link "Xem món mới trên Facebook" tới `facebookUrl`. Ảnh món mới lấy từ bài đăng Facebook của quán (nên xin phép quán).
- **Tab Không gian và Menu**: mọi khu và danh mục đều có trong HTML (Google đọc được), chỉ ẩn bằng `hidden`.
- **Reveal**: nội dung luôn có trong HTML; chỉ ẩn để làm hiệu ứng khi JS đã chạy (class `.js`). Nếu JS lỗi, nội dung tự hiện sau 4 giây.
- **`SITE_URL`** mặc định là `https://the-fig-demo.pages.dev`, vì canonical và hreflang cần URL tuyệt đối. Đổi bằng `VITE_SITE_URL`.
- **Preview**: script `pnpm preview` dùng `serve` thay `vite preview`, vì `vite preview` phục vụ sai `/en` và `/ko`.

## 3. Kết quả kiểm tra (12/12/2026)

- `tsc` strict: 0 lỗi. ESLint (`--max-warnings 0`): sạch. Vitest: 35 test đều qua.
- Lighthouse mobile (máy local, `serve`, sau khi có menu thật): Performance 99 khi máy rảnh (sổ menu dạng ảnh trang; máy đo dao động mạnh theo tải, lúc máy bận có thể xuống ~70), Accessibility 100, Best Practices 100, SEO 66. Mục SEO duy nhất trượt là `is-crawlable` (noindex có chủ đích).
- Đã chụp và kiểm tra ở 375 / 768 / 1280px: không tràn ngang, không lỗi console. Đã thử chạy thật: thẻ Drinks/Foods mở đúng tab menu, lightbox và phím mũi tên, form báo lỗi và gửi thành công, thanh liên hệ trên mobile.
- Chưa thử được nút nhạc với file thật (chưa có file nhạc).

## 4. Việc cần làm khi chuyển sang API (Spring Boot + Supabase)

1. `src/lib/data.ts` → `loadCafe(slug)`: đổi sang `fetch(`${API_BASE}/api/cafes/${slug}`)`, response đúng kiểu `Cafe` trong `src/lib/types.ts`.
   - Cách A (giữ HTML tĩnh, SEO tốt): vẫn gọi trong `loader` lúc build. Dữ liệu đổi thì build lại (Cloudflare Pages deploy hook do backend gọi).
   - Cách B (dữ liệu thời gian thực): đổi `loader` thành `clientLoader`. Khi đó HTML tĩnh không còn nội dung.
2. `src/lib/reservations.ts` → `submitReservation()`: `POST /api/cafes/{slug}/reservations` (body: `name, phone` (đã chuẩn hóa), `partySize, arrival, note`). Cần CORS cho tên miền Pages, rate limit, captcha (Turnstile) chống spam.
3. Ảnh: chuyển sang Supabase Storage hoặc CDN và sửa `resolveImage()` để tạo srcset (ví dụ dùng Supabase image transform `?width=`).
4. `app/loader.ts`: bỏ phần kiểm tra file trong `public/` nếu nhạc/video nằm trên CDN.
5. Thêm biến `VITE_API_BASE`.
6. Bàn giao bản thật: xóa meta `noindex` (`src/app/root.tsx`) và `public/robots.txt`, đặt `VITE_SITE_URL` là tên miền thật.

- **Đã bỏ section "Con người" và câu quote** theo yêu cầu (xoá `People.tsx`, các trường `staff`, `quote` và chuỗi `ui.people`; bỏ luôn `VITE_DEMO` vì chỉ dùng cho ô quote mẫu).

## Áp style guide (`style-guide-the-fig.md`), 12/2026

### Rà soát: chỗ lệch trước khi sửa
- Màu: bảng màu cũ (#2E4A33, #F7F1E5, #674B35…) khác bảng của style guide; vàng đèn dùng làm nền nút ("Xem menu", "Giữ chỗ") và nhãn trên nền kem; bóng và gáy sổ menu viết cứng `rgba(38,34,29,…)`, `from-black/…`.
- Chữ: tiêu đề Lora 500 (guide: 400 cho display/H2), cỡ chữ viết cứng theo từng component (`text-4xl md:text-5xl`…), thân bài line-height 1.6 (guide 1.7), không có thang chữ chung.
- Bo góc: ảnh và thẻ 16–28px (guide: ảnh 2px, thẻ 8px).
- Chuyển động: mũi tên Hero nảy (`animate-bounce`), vệt sáng lá trôi liên tục, tab dịch 8px, thanh liên hệ trượt từ dưới lên, mũi tên menu chữ xoay 180°, reveal 850ms/22px, hover 400ms, parallax 0.18 (guide ≤ 0.08), giảm chuyển động thì tắt hẳn reveal.
- Cấu trúc: chưa có nhãn chương, chưa có họa tiết lá phân cách; khối chữ không đặt lệch; Hero căn trái.
- Thành phần: thẻ Trải nghiệm chữ đè lên ảnh; nhãn "Mới" nền đậm; thanh liên hệ nền xanh đậm bo tròn nổi; không có lớp hạt film.

### Đã đổi
- **Token** (`lib/theme.ts`, `clients/the-fig/theme.ts`): màu đúng bảng guide (fig-900/700/100, cream-50/100, ink-900, wood-700, lamp-400, cinnabar-600), thang chữ `type.*`, khoảng cách `space.*`, bo góc `radius.photo/card/pill`, chuyển động `motion.*` (ease-soft, reveal 800ms/16px, fade 1000ms, ui 250ms, stagger 80ms, reduced 200ms, parallax 0.08), `grain`. Sinh ra CSS vars `--c-* --t-* --s-* --r-* --m-*`, Tailwind nối qua `@theme`.
- **Chữ**: Lora 400 (display/H2), 500 (H3), 400 italic (quote); Be Vietnam Pro 400/500; tiếng Hàn đổi sang Noto Serif KR / Noto Sans KR qua `:root:lang(ko)`. Lớp `.t-display .t-h2 .t-h3 .t-quote .t-lead .t-label .measure`.
- **Chương**: nhãn "01 · Bước vào … 05 · Ghé quán" lấy từ `data.json → chapters` (trường mới, tuỳ chọn, thiếu thì dùng nhãn mặc định trong i18n). Eyebrow in hoa, giãn chữ, nâu gỗ, vạch đỏ son (trên nền tối: vạch vàng đèn). Lá sung nét 1px tự vẽ giữa các chương (`LeafDivider`), thay vệt sáng lá cũ.
- **Bố cục**: section 64→120px, đầu chương 96→160px; nền xen kẽ kem/kem đậm theo chương; tiêu đề đặt lệch từ cột 2; Hero căn giữa; ảnh bo 2px, thẻ 8px; lớp hạt film SVG (opacity 0.05, multiply), tắt bằng `theme.grain`.
- **Chuyển động**: bỏ nảy, trôi, xoay, trượt; tab và gallery hiện dần bằng opacity (1000ms); thanh liên hệ hiện dần; giảm chuyển động giữ opacity 200ms.
- **Thành phần**: nút chính / nút phụ / nút trên nền tối theo guide, padding 14×28; link gạch chân mảnh dày lên khi hover; thẻ Trải nghiệm ảnh 4:5, chữ dưới ảnh, icon nét mảnh nâu gỗ; nhãn menu dạng chữ nhỏ không nền đậm; thanh liên hệ nền kem 92%, blur, viền trên 1px; viền focus theo màu chữ.

### Còn lệch và lý do
- **Sổ menu lật trang** vẫn có chuyển động xoay 3D (guide: không xoay): đây là tính năng chủ quán/khách yêu cầu riêng.
- **Chương 04** là "Sự kiện" thay vì "Con người" vì phần Con người và câu quote đã bỏ theo yêu cầu trước đó; không còn thành phần quote.
- **Món mới** (sau Hero) chưa có trong bảng chương của guide: xếp chung chương 01, dùng nhãn phụ không vạch đỏ.
- **Đỏ son** dùng cho vạch eyebrow; nhãn lỗi form cũng dùng đỏ son (thay đỏ mặc định của Tailwind) nên màn hình form có thể có hai chỗ đỏ.
- **Tên quán ở Hero to hơn guide** (theo yêu cầu): `type.display` = `clamp(3.25rem, 13vw, 9rem)` thay cho `clamp(2.75rem, 8vw, 6rem)`.
- **Commit từng bước**: thư mục không phải git repo nên không commit được.
- Câu giới thiệu không gian (`story`) chưa có bản tiếng Hàn trong dữ liệu (đang hiện bản tiếng Anh).

- Quán không bán trên GrabFood/ShopeeFood: đã xoá `grabFoodUrl`, `shopeeFoodUrl` khỏi `data.json` (hai nút tự ẩn; trường vẫn giữ trong `types.ts` cho quán khác).
- Quán không dùng Zalo: đã xoá `zalo` khỏi `data.json` (trường thành tuỳ chọn). Nút Zalo ở thanh liên hệ và phần Ghé quán tự ẩn; form giữ chỗ khi gửi xong hiện nút "Gọi cho quán" thay cho "Nhắn Zalo cho quán".
- Điện thoại: hiệu ứng hiện dần khi cuộn chỉ còn mờ dần (không dịch 16px), vì khi đang lướt phần dịch lên trông như ảnh bị kéo. Máy tính giữ nguyên theo style guide.
- Menu dạng chữ (`TextMenu` trong `Menu.tsx`): trên điện thoại khi mở, thanh tiêu đề dính dưới thanh đầu trang và hiện "Thu gọn"; cuối danh sách có nút "Thu gọn"; thu gọn khi đầu khối đã khuất thì cuộn về lại đầu khối.
