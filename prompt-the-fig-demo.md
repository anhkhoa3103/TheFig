# Nhiệm vụ: Dựng website demo cho The Fig Cafe (frontend-only)

Bạn là một frontend engineer kiêm designer. Hãy dựng một website demo one-page cho The Fig Cafe, 7A Nguyễn Bính, Tân Phong, Quận 7, TP.HCM. Mục đích: gửi link riêng cho chủ quán xem thử để chào bán dịch vụ làm website. Đây là bản demo **chỉ có frontend**. Backend (Spring Boot + Supabase) sẽ làm sau, nên dữ liệu phải nằm trong file JSON có đúng cấu trúc mà API sau này sẽ trả về.

Làm theo từng giai đoạn bên dưới. Hết mỗi giai đoạn thì chạy build, sửa hết lỗi rồi mới sang giai đoạn sau. Nếu có điểm nào chưa rõ, chọn phương án đơn giản nhất, ghi lại trong `NOTES.md`, rồi làm tiếp.

---

## 1. Stack và ràng buộc

- React + TypeScript + Vite + Tailwind CSS.
- React Router v7 ở framework mode, bật **prerender** cho mọi route ngôn ngữ (`/`, `/en`, `/ko`). Kết quả build phải là HTML tĩnh có sẵn nội dung, để Google đọc được và trang hiện ngay cả khi JS chưa tải xong.
- Animation: CSS transitions + Motion (`motion/react`). Chỉ dùng ở vài điểm nhấn, chuyển động chậm, nhẹ. Tôn trọng `prefers-reduced-motion`.
- Không có backend, không gọi API, không có thanh toán, không có giỏ hàng.
- Hosting đích: Cloudflare Pages (thư mục output tĩnh).
- Thêm `<meta name="robots" content="noindex, nofollow">` và `public/robots.txt` chặn toàn bộ, vì đây là bản demo riêng.
- Mobile-first. Mục tiêu Lighthouse mobile ≥ 90 cho Performance, Accessibility, SEO (chỉ trừ cảnh báo noindex).
- Package manager: pnpm.

## 2. Cấu trúc thư mục

```
studio/
  frontend/
    src/
      app/                 routes, layout, root
      sections/            Hero, Space, Experience, Menu, People, Events, Visit, Footer
      components/          LanguageSwitcher, MusicToggle, MobileActionBar, ReservationForm, ...
      lib/
        types.ts           kiểu dữ liệu (mục 3)
        i18n.ts            hàm t() cho dữ liệu Localized + chuỗi UI tĩnh
        data.ts            loadCafe(slug): hiện đọc JSON, sau này đổi sang fetch API
      clients/
        the-fig/
          data.json        dữ liệu quán (mục 4)
          theme.ts         design tokens (mục 6)
          images/          ảnh của quán (tôi sẽ tự thêm vào; trước đó dùng placeholder)
    public/
      robots.txt
      audio/               nhạc nền (tôi sẽ tự thêm; code phải chạy được khi chưa có file)
  NOTES.md
```

Toàn bộ code giao diện chỉ đọc dữ liệu qua `loadCafe(slug)` trong `lib/data.ts`. Sau này tôi chỉ cần sửa đúng hàm này để chuyển sang `GET /api/cafes/{slug}`.

## 3. Kiểu dữ liệu (`lib/types.ts`)

Mọi trường chữ đều đa ngôn ngữ:

```ts
type Lang = "vi" | "en" | "ko";
type Localized = { vi: string; en?: string; ko?: string };
```

Thứ tự fallback khi thiếu bản dịch: `ko → en → vi`, `en → vi`.

```ts
interface Cafe {
  slug: string;
  name: string;                       // tên riêng, không dịch
  tagline: Localized;
  story: Localized;
  quote: Localized | null;            // câu quote của quán, null = chưa có
  address: Localized;
  mapsUrl: string;
  mapsEmbedUrl: string;
  phone: string;
  zalo: string;                       // số điện thoại Zalo
  facebookUrl: string;
  instagramUrl?: string;
  grabFoodUrl?: string;
  shopeeFoodUrl?: string;
  printMenuUrl?: string;              // link flipbook menu bản in
  musicUrl?: string;
  seo: { title: Localized; description: Localized; ogImage: string };
  openingHours: { dayOfWeek: number; open: string; close: string }[]; // 0 = Chủ nhật
  experienceCards: {
    key: "workspace" | "drinks" | "foods";
    title: Localized;
    line: Localized;                  // một dòng ngắn
    image: string;
    icons?: ("wifi" | "power")[];
    menuCategoryId?: string;          // Drinks/Foods mở tab menu tương ứng
  }[];
  menuCategories: {
    id: string;
    name: Localized;
    order: number;
    items: {
      id: string;
      name: Localized;
      description?: Localized;
      price: number;                  // VND
      image?: string;
      tags: ("bestseller" | "new" | "vegetarian")[];
      available: boolean;
    }[];
  }[];
  gallery: { id: string; src: string; alt: Localized; area: "ground" | "upstairs" | "garden"; order: number }[];
  staff: { id: string; name: string; role: Localized; photo: string; order: number }[];
  events: { id: string; title: Localized; description: Localized; startDate: string; endDate: string; image?: string }[];
}
```

## 4. Dữ liệu `clients/the-fig/data.json`

Thông tin đã xác minh:

- Tên: The Fig Cafe
- Địa chỉ: 7A Nguyễn Bính, Tân Phong, Quận 7, TP.HCM
- Giờ mở cửa: 7:30 – 22:30 mỗi ngày
- Facebook: https://www.facebook.com/7A7BNGUYENBINHPHUMYHUNG
- Menu bản in (flipbook): https://heyzine.com/flip-book/da122a4feb.html
- Không gian: quán 2 tầng, nhiều cây xanh, trang trí lấy cảm hứng Phật giáo, ánh đèn vàng ấm, cửa kính xung quanh, có tiếng nước chảy. Tầng trên có 2 phòng tách biệt, yên tĩnh. Quán có tổ chức triển lãm nghệ thuật nhỏ.
- Menu có đồ uống, món ăn Việt và món chay. Đồ uống khoảng 55.000–70.000đ, món ăn khoảng 80.000đ.

Quy tắc khi điền dữ liệu:

- Số điện thoại, Zalo, link GrabFood/ShopeeFood, tên và giá món: tôi chưa có. Hãy điền dữ liệu **mẫu** hợp lý (6–8 đồ uống, 5–6 món ăn, 3–4 món chay), và đánh dấu bằng tiền tố `[MẪU]` trong trường `vi` để tôi biết chỗ cần thay. Ghi danh sách các trường mẫu vào `NOTES.md`.
- `quote`: để `null`. Section People phải hiện một ô placeholder ghi "Câu quote của quán" (chỉ hiện ở chế độ demo). **Không tự bịa câu quote** gán cho quán.
- `staff`: 3 người mẫu, tên để trống kiểu "Nhân viên 1", ảnh placeholder.
- `events`: 1 sự kiện mẫu dạng triển lãm, đánh dấu `[MẪU]`.
- Bản dịch: tiếng Việt và tiếng Anh đầy đủ. Tiếng Hàn chỉ cần cho tagline, tên các danh mục menu, tên và mô tả món, các chuỗi UI chính. Phần còn lại để fallback. Ghi vào `NOTES.md` rằng bản tiếng Hàn cần người bản ngữ duyệt.
- Ảnh: dùng placeholder cục bộ (khối màu theo theme, đúng tỉ lệ, có nhãn mô tả ảnh cần chụp, ví dụ "Phòng yên tĩnh tầng 2"). Không tải ảnh từ internet.

## 5. Các section (theo đúng thứ tự)

Nguyên tắc chung: **ít chữ, để hình ảnh không gian nói thay**. Không viết các đoạn kiểu "quán có wifi mạnh, nhiều ổ cắm".

1. **Header** (cố định, trong suốt trên Hero, có nền khi cuộn): logo/tên quán, nút chọn ngôn ngữ VI / EN / KO luôn nhìn thấy, nút bật/tắt nhạc.
2. **Hero**: ảnh hoặc video không gian toàn màn hình (hỗ trợ cả hai; có `poster`; video tắt tiếng, `playsInline`, không tải trên kết nối chậm). Chỉ có tên quán, tagline và 2 nút: "Xem menu" (cuộn tới Menu) và "Chỉ đường" (mở `mapsUrl`).
3. **Space – Không gian**: gallery lớn chia theo khu (Tầng trệt / Tầng trên yên tĩnh / Góc cây xanh) dạng tab hoặc các khối liên tiếp. Trên mobile vuốt ngang được. Bấm ảnh mở lightbox. Ảnh lazy-load, dùng `srcset`.
4. **Experience – Thẻ trải nghiệm**: 3 thẻ Workspace / Drinks / Foods, mỗi thẻ một ảnh lớn và một dòng chữ. Workspace có biểu tượng wifi và ổ cắm. Bấm Drinks hoặc Foods thì cuộn tới Menu và mở đúng tab.
5. **Menu**: tab theo danh mục (Đồ uống / Đồ ăn / Chay). Mỗi món có tên, giá định dạng `55.000đ`, ảnh (nếu có), nhãn Bán chạy / Mới / Chay. Ẩn món `available: false`. Cuối section: nút "Đặt trên GrabFood", "Đặt trên ShopeeFood" (ẩn nút nào không có link) và một link nhỏ "Xem menu bản in" tới flipbook.
6. **People – Con người**: ảnh nhân viên đang pha chế, phục vụ (lưới hoặc dải ảnh), câu quote của quán đặt ngay cạnh với typography lớn, nhiều khoảng trống.
7. **Events – Triển lãm & sự kiện**: hiện sự kiện đang và sắp diễn ra (so với ngày hiện tại). Không có thì ẩn cả section.
8. **Visit – Ghé quán**: giờ mở cửa (đánh dấu hôm nay, hiện "Đang mở cửa / Đã đóng cửa" theo giờ Asia/Ho_Chi_Minh), bản đồ Google Maps embed (tải khi cuộn tới), nút Gọi, nút Zalo (`https://zalo.me/<số>`), nút "Giữ chỗ cho nhóm / Đặt phòng họp" mở form.
9. **Footer**: Facebook, Instagram, địa chỉ, năm.

Thành phần chung:

- **MobileActionBar**: thanh ghim đáy màn hình trên mobile với 3 nút Chỉ đường / Gọi / Zalo. Ẩn khi đang ở Hero, hiện khi cuộn xuống.
- **ReservationForm**: tên, số điện thoại (bắt buộc, kiểm tra định dạng số VN), số người, thời gian đến, ghi chú. Hiện chưa có API, nên khi gửi thì hiện thông báo thành công và nút "Nhắn Zalo cho quán" có sẵn nội dung đặt chỗ. Đặt hàm gửi trong `lib/reservations.ts` với chú thích `TODO: POST /api/cafes/{slug}/reservations`.
- **MusicToggle**: nhạc nền không lời. Mặc định **tắt** (trình duyệt chặn tự phát). Chỉ phát khi người dùng bấm. Âm lượng nhỏ (~0.3), fade in/out, lặp lại, nhớ lựa chọn trong `localStorage` (bọc try/catch). Không có file nhạc thì ẩn nút.
- **i18n**: URL `/` (vi), `/en`, `/ko`. Đặt `<html lang>`, `hreflang` và tiêu đề SEO theo ngôn ngữ. Các chuỗi UI tĩnh nằm trong một file dictionary 3 ngôn ngữ. Font phải hiển thị đúng dấu tiếng Việt và chữ Hàn.

## 6. Thiết kế (`clients/the-fig/theme.ts`)

Cảm giác cần đạt: một ốc đảo xanh yên tĩnh giữa Quận 7, an yên, ấm áp, chậm rãi. Không màu mè, không giống template.

- **Màu** (định nghĩa thành CSS variables, Tailwind đọc từ đó): xanh lá đậm của lá cây làm màu chủ đạo, nền kem ấm, nâu gỗ đất cho chữ phụ, vàng ánh đèn ấm cho điểm nhấn. Đảm bảo tương phản chữ đạt WCAG AA.
- **Font**: tiêu đề dùng serif thanh lịch có hỗ trợ tiếng Việt (ví dụ Lora hoặc Noto Serif); thân bài dùng Be Vietnam Pro; tiếng Hàn dùng Noto Sans KR / Noto Serif KR. Self-host font, chỉ tải subset cần thiết, `font-display: swap`.
- **Bố cục**: nhiều khoảng trống, ảnh lớn tràn viền, bo góc mềm, đường kẻ mảnh.
- **Chuyển động**: ảnh hiện dần khi cuộn tới (fade + dịch nhẹ, 600–900ms, easing mềm), parallax rất nhẹ ở Hero. Một chi tiết riêng cho The Fig: chuyển cảnh giữa các section giống ánh sáng xuyên qua lá (gradient mềm), không lạm dụng.
- Mọi màu, font, bo góc, kiểu animation phải lấy từ `theme.ts`, để làm quán khác chỉ cần thay file theme.

## 7. Chất lượng

- Không có lỗi TypeScript (`strict: true`), ESLint không cảnh báo.
- Ảnh có `alt` theo ngôn ngữ, mọi nút có nhãn truy cập được, điều hướng được bằng bàn phím, focus hiện rõ.
- Lazy-load ảnh và map dưới màn hình đầu. Không chặn render bởi JS không cần thiết.
- Kiểm tra trên viewport 375px, 768px, 1280px.
- Test nhỏ bằng Vitest cho: hàm fallback ngôn ngữ, định dạng giá VND, logic "Đang mở cửa", logic lọc sự kiện.

## 8. Các giai đoạn

1. Khởi tạo project, cấu hình Tailwind, React Router v7 prerender, route `/`, `/en`, `/ko`, `noindex`. Build ra HTML tĩnh có nội dung.
2. `types.ts`, `data.json` (đủ dữ liệu mẫu), `i18n.ts`, `data.ts`, `theme.ts`. Viết test cho các hàm tiện ích.
3. Dựng Header, Hero, Space, Experience, Menu.
4. Dựng People, Events, Visit, Footer, MobileActionBar, ReservationForm, MusicToggle.
5. Hoàn thiện animation, responsive, accessibility, tối ưu hiệu năng.
6. Thêm `README.md`: cách chạy dev, build, deploy lên Cloudflare Pages (build command, output directory), cách thay ảnh/nhạc/dữ liệu, cách tạo quán mới từ template. Cập nhật `NOTES.md`: danh sách trường `[MẪU]` cần thay, các quyết định đã tự chọn, việc cần làm khi chuyển sang API.

Khi xong, báo lại ngắn gọn: lệnh để chạy, những gì đã làm, những gì còn là dữ liệu mẫu.
