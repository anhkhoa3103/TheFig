# Style guide – The Fig Cafe

Tài liệu này làm hai việc. Nó là style guide cho website The Fig, và cũng là prompt để CLI chỉnh lại giao diện của web **đã build sẵn** theo style guide này.

Định hướng: **kể chuyện, mơ màng, tinh tế, Á Đông đương đại**. Lấy cảm hứng từ tinh thần nhiếp ảnh thời trang mang tính điện ảnh (Dzung Yoko). Chỉ học nguyên tắc, không sao chép bố cục hay tác phẩm cụ thể của ai. Không đặt tên Dzung Yoko lên web khi chưa được phép.

---

## Phần A – Style guide

### 1. Năm nguyên tắc

| # | Nguyên tắc | Nghĩa là |
| --- | --- | --- |
| 1 | Mỗi trang là một câu chuyện | Web chia thành các chương nối tiếp nhau như một bộ phim ngắn, có nhịp mở – dẫn – kết |
| 2 | Mơ màng, thoát ly | Ánh sáng mềm, tương phản thấp, chuyển cảnh mờ dần, hạt film thật nhẹ |
| 3 | Người nhỏ, không gian lớn | Ảnh góc rộng, chủ thể nhỏ, khoảng trống rộng quanh ảnh và chữ |
| 4 | Á Đông đương đại | Serif thanh mảnh, họa tiết lá tối giản, màu lấy từ chính không gian quán |
| 5 | Kiềm chế | Mỗi màn hình một ý. Hiệu ứng chậm và ít. Nếu phân vân thì bỏ bớt |

### 2. Cấu trúc chương

| Chương | Section hiện có | Nhãn mở đầu (eyebrow) |
| --- | --- | --- |
| 01 | Hero | 01 · Bước vào / Enter / 들어서다 |
| 02 | Space | 02 · Không gian / Space / 공간 |
| 03 | Experience + Menu | 03 · Trải nghiệm / Experience / 경험 |
| 04 | People + Events | 04 · Con người / People / 사람들 |
| 05 | Visit + Footer | 05 · Ghé quán / Visit / 방문 |

Nhãn tiếng Hàn là bản nháp, cần người bản ngữ duyệt. Eyebrow dùng chữ nhỏ, in hoa (riêng tiếng Hàn giữ nguyên), giãn chữ rộng, màu nâu gỗ, có một vạch ngắn màu đỏ son phía trước.

### 3. Màu

| Token | Hex | Dùng cho |
| --- | --- | --- |
| `--fig-900` | `#1F3A2B` | Màu chủ đạo: nền section tối, nút chính, tiêu đề lớn |
| `--fig-700` | `#2F5A41` | Hover của nút chính, icon |
| `--fig-100` | `#E3EBDF` | Nền phụ nhạt, thẻ |
| `--cream-50` | `#FAF6EE` | Nền chính |
| `--cream-100` | `#F2EBDD` | Nền section xen kẽ |
| `--ink-900` | `#22201C` | Chữ chính |
| `--wood-700` | `#6B4E37` | Chữ phụ, eyebrow, chú thích |
| `--lamp-400` | `#D9A441` | Ánh vàng đèn: chỉ dùng để trang trí (viền, ánh sáng, nhãn trên nền tối), không dùng cho chữ trên nền kem |
| `--cinnabar-600` | `#A8322A` | Màu nhấn đỏ son: rất ít, mỗi màn hình tối đa một chỗ (vạch eyebrow, nhãn "Bán chạy") |

Tỷ lệ gần đúng: 70% kem, 20% xanh lá sung, 8% nâu gỗ và mực, 2% vàng đèn và đỏ son.
Trên nền `--fig-900`: chữ màu `--cream-50`, chữ phụ `--fig-100`.
Mọi cặp chữ/nền phải đạt WCAG AA (4.5:1 với chữ thường).

### 4. Chữ

| Vai trò | Font | Cỡ (mobile → desktop) | Ghi chú |
| --- | --- | --- | --- |
| Display (tên quán ở Hero) | Lora, weight 400 | `clamp(2.75rem, 8vw, 6rem)` | Line-height 1.05, letter-spacing -0.01em |
| H2 (tiêu đề chương) | Lora, 400 | `clamp(2rem, 4.5vw, 3.5rem)` | Line-height 1.15 |
| H3 | Lora, 500 | `clamp(1.25rem, 2vw, 1.5rem)` | |
| Thân bài | Be Vietnam Pro, 400 | `1rem → 1.0625rem` | Line-height 1.7, tối đa 60ch |
| Eyebrow | Be Vietnam Pro, 500 | `0.75rem` | In hoa, letter-spacing 0.2em |
| Giá, nhãn | Be Vietnam Pro, 500 | `0.875rem` | Số dạng tabular-nums |
| Quote | Lora italic, 400 | `clamp(1.5rem, 3vw, 2.25rem)` | Line-height 1.4 |
| Tiếng Hàn | Noto Serif KR (tiêu đề), Noto Sans KR (thân bài) | như trên | Áp dụng khi `lang="ko"` |

Không dùng chữ đậm (700) cho tiêu đề serif. Muốn nhấn mạnh thì dùng kích thước và khoảng trống.

### 5. Khoảng cách và bố cục

- Padding dọc của section: 96–160px trên desktop, 64–96px trên mobile. Giữa các chương thì rộng hơn giữa các section trong cùng chương.
- Lưới 12 cột, gutter 24px. Lề ngang tối thiểu 20px trên mobile.
- Khối chữ đặt lệch (khoảng cột 2–7), không căn giữa toàn bộ. Riêng Hero và quote mới căn giữa.
- Ảnh chính tràn viền hoặc chiếm 8–10 cột. Mỗi section có ít nhất một ảnh đứng riêng với nhiều khoảng trống quanh nó.
- Bo góc: ảnh 2px (cảm giác ảnh in), thẻ 8px, nút dạng viên thuốc (999px).
- Đường kẻ: 1px, màu `--wood-700` ở opacity 0.2.

### 6. Hình ảnh

- Ánh sáng tự nhiên, cân bằng trắng hơi ấm, tương phản mềm, vùng tối nâng nhẹ (không đen kịt). Không HDR, không bão hòa màu.
- Ưu tiên ảnh góc rộng có một người nhỏ giữa không gian. Ảnh cận chỉ dùng cho đồ uống, món ăn, bàn tay pha chế.
- Shot list gợi ý: hồ koi và tượng Phật buổi sáng; nắng xuyên lá rơi trên bàn; một khách nhỏ giữa phòng yên tĩnh tầng trên; tay nhân viên rót trà; quán lên đèn vàng lúc chiều tối nhìn từ ngoài vào.
- Lớp hạt film: SVG noise phủ toàn trang, `opacity` 0.04–0.06, `mix-blend-mode: multiply`, `pointer-events: none`. Tắt được qua một token trong theme.
- Placeholder (khi chưa có ảnh thật): khối màu `--fig-100` hoặc `--cream-100`, kèm nhãn mô tả ảnh cần chụp bằng chữ nhỏ màu `--wood-700`.

### 7. Chuyển động

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `--ease-soft` | `cubic-bezier(0.22, 1, 0.36, 1)` | Mọi chuyển động |
| `--dur-reveal` | 800ms | Ảnh, chữ hiện dần khi cuộn tới (opacity 0 → 1, dịch lên 16px) |
| `--dur-fade` | 1000ms | Cross-fade giữa ảnh, chuyển tab gallery |
| `--dur-ui` | 250ms | Hover nút, đổi tab menu |
| Stagger | 80ms | Các phần tử trong một nhóm |

- Không dùng hiệu ứng trượt ngang, nảy (bounce) hay xoay.
- Parallax chỉ ở Hero, biên độ tối đa 8%.
- Với `prefers-reduced-motion: reduce`: bỏ dịch chuyển và parallax, chỉ giữ opacity, thời lượng 200ms.

### 8. Họa tiết lá

- Dùng một lá sung hoặc lá bồ đề vẽ bằng nét mảnh 1px, SVG tự vẽ, không lấy hình có sẵn trên mạng.
- Dùng làm đường phân cách giữa các chương: lá nhỏ (khoảng 20px) nằm giữa hai đường kẻ mảnh.
- Mỗi màn hình tối đa một họa tiết lá. Không dùng làm hình nền lặp lại.

### 9. Thành phần

- **Nút chính**: nền `--fig-900`, chữ `--cream-50`, dạng viên thuốc, padding 14px 28px. Hover chuyển sang `--fig-700`.
- **Nút phụ**: viền 1px `--fig-900`, nền trong suốt. Hover chuyển nền thành `--fig-100`.
- **Link**: gạch chân mảnh, offset 4px. Hover thì gạch chân dày lên.
- **Thẻ Experience**: ảnh dọc tỷ lệ 4:5, chữ đặt dưới ảnh (không đè lên ảnh), icon wifi/ổ cắm nét mảnh màu `--wood-700`.
- **Menu**: dòng tên món và giá nối bằng đường chấm mảnh (như menu in). Nhãn "Bán chạy" màu đỏ son, "Chay" màu `--fig-700`, cỡ chữ nhỏ, không có nền đậm.
- **Quote**: Lora italic, căn giữa, nhiều khoảng trống; phía trên là họa tiết lá thay cho dấu ngoặc kép lớn.
- **MobileActionBar**: nền `--cream-50` ở opacity 0.92, có backdrop blur, viền trên 1px mảnh.

### 10. Nên và không nên

| Nên | Không nên |
| --- | --- |
| Để ảnh tự nói, ít chữ | Viết đoạn giới thiệu dài |
| Một ý, một ảnh chính mỗi màn hình | Nhồi nhiều thẻ, nhiều icon |
| Chuyển động chậm, mờ dần | Trượt, nảy, xoay, hiệu ứng ồn ào |
| Màu lấy từ không gian quán | Gradient sặc sỡ, màu neon |
| Khoảng trống rộng | Lấp đầy mọi chỗ trống |
| Serif thanh, chữ thường | Chữ đậm to, in hoa cả tiêu đề |

---

## Phần B – Prompt cho CLI: áp dụng style guide vào web đã build

Bạn đang làm việc trên website demo The Fig Cafe đã build sẵn (React + Vite + Tailwind, React Router v7 prerender, dữ liệu trong `clients/the-fig/data.json`, theme trong `clients/the-fig/theme.ts`). Hãy chỉnh giao diện theo **Phần A** của tài liệu này.

Ràng buộc:

- Không thay đổi cấu trúc dữ liệu trong `lib/types.ts` hay `data.json`, trừ khi cần thêm trường mới cho eyebrow đa ngôn ngữ (thêm dạng `Localized`, giữ tương thích ngược).
- Không đổi luồng chức năng (i18n, form giữ chỗ, nhạc nền, MobileActionBar). Chỉ đổi giao diện.
- Mọi giá trị màu, chữ, khoảng cách, chuyển động phải đi qua token trong `theme.ts` và CSS variables. Không viết cứng mã màu trong component.
- Sau mỗi bước: chạy `pnpm build`, `pnpm test`, `pnpm lint`; sửa hết lỗi mới sang bước sau. Mỗi bước một commit riêng với message rõ ràng.

Các bước:

1. **Rà soát**: đọc toàn bộ `src/` và `theme.ts`. Ghi vào `NOTES.md` danh sách chỗ đang lệch so với Phần A (màu viết cứng, font, khoảng cách, animation trượt hoặc nảy, chỗ chữ dài).
2. **Token**: cập nhật `theme.ts` và CSS variables theo mục 3, 4, 5, 7 của Phần A. Nối Tailwind với các token này.
3. **Chữ**: self-host Lora, Be Vietnam Pro, Noto Serif KR, Noto Sans KR (subset cần thiết, `font-display: swap`). Áp thang chữ ở mục 4; đổi font theo `lang`.
4. **Cấu trúc chương**: thêm eyebrow cho từng chương theo mục 2, đa ngôn ngữ, lấy từ dữ liệu. Thêm đường phân cách họa tiết lá (mục 8) giữa các chương.
5. **Bố cục và ảnh**: chỉnh khoảng cách section, lưới, vị trí khối chữ lệch, bo góc theo mục 5. Thêm lớp hạt film theo mục 6. Cập nhật placeholder ảnh.
6. **Chuyển động**: thay mọi animation hiện có bằng bộ token ở mục 7. Bỏ hiệu ứng trượt ngang, nảy, xoay. Chuyển gallery và tab sang cross-fade. Kiểm tra `prefers-reduced-motion`.
7. **Thành phần**: chỉnh nút, link, thẻ Experience, menu (đường chấm, nhãn), quote, MobileActionBar theo mục 9.
8. **Rút gọn chữ**: rà toàn bộ chuỗi UI và dữ liệu mẫu, cắt những câu mô tả không cần thiết theo mục 10.
9. **Kiểm tra**: xem ở viewport 375px, 768px, 1280px và cả ba ngôn ngữ. Kiểm tra tương phản màu đạt WCAG AA. Chạy Lighthouse mobile, giữ Performance, Accessibility, SEO ≥ 90.

Khi xong, báo lại ngắn gọn: những gì đã đổi theo từng bước, chỗ nào còn lệch so với style guide và vì sao, việc cần tôi quyết định (nếu có).
