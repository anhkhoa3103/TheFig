import { LANGS, type Lang, type Localized } from "./types";

export const DEFAULT_LANG: Lang = "vi";

/** Thứ tự fallback: ko → en → vi, en → vi. */
const FALLBACK: Record<Lang, Lang[]> = {
  vi: ["vi"],
  en: ["en", "vi"],
  ko: ["ko", "en", "vi"],
};

/** Chọn bản dịch theo ngôn ngữ, thiếu thì lùi theo thứ tự fallback. */
export function t(value: Localized, lang: Lang): string {
  for (const l of FALLBACK[lang]) {
    const v = value[l];
    if (v !== undefined && v.trim() !== "") return v;
  }
  return value.vi;
}

export function isLang(value: string | undefined): value is Lang {
  return value !== undefined && (LANGS as readonly string[]).includes(value);
}

/** "/" → vi, "/en" hoặc "/en/" → en, "/ko" → ko. */
export function langFromPath(pathname: string): Lang {
  const first = pathname.split("/").filter(Boolean)[0];
  return isLang(first) && first !== DEFAULT_LANG ? first : DEFAULT_LANG;
}

export function pathForLang(lang: Lang): string {
  return lang === DEFAULT_LANG ? "/" : `/${lang}`;
}

/** Mã locale (og:locale). */
export const LOCALE: Record<Lang, string> = { vi: "vi-VN", en: "en-GB", ko: "ko-KR" };

export const LANG_NAMES: Record<Lang, { short: string; full: string }> = {
  vi: { short: "VI", full: "Tiếng Việt" },
  en: { short: "EN", full: "English" },
  ko: { short: "KO", full: "한국어" },
};

// ---------------------------------------------------------------------------
// Chuỗi UI tĩnh. Bản tiếng Hàn cần người bản ngữ duyệt (xem NOTES.md).
// ---------------------------------------------------------------------------

const vi = {
  chapters: { enter: "Bước vào", space: "Không gian", experience: "Trải nghiệm", events: "Sự kiện", visit: "Ghé quán" },
  skipToContent: "Bỏ qua, tới nội dung chính",
  nav: { space: "Không gian", menu: "Menu", visit: "Ghé quán", label: "Điều hướng chính" },
  langSwitcher: "Chọn ngôn ngữ",
  music: { play: "Bật nhạc nền", pause: "Tắt nhạc nền" },
  hero: { viewMenu: "Xem menu", directions: "Chỉ đường" },
  space: {
    title: "Không gian",
    areas: { ground: "Tầng trệt", upstairs: "Tầng trên yên tĩnh", garden: "Góc cây xanh" },
    areasLabel: "Chọn khu vực",
    open: "Phóng to ảnh",
    close: "Đóng",
    prev: "Ảnh trước",
    next: "Ảnh sau",
    counter: "Ảnh {n} / {total}",
  },
  newItems: {
    title: "Món mới",
    eyebrow: "Vừa ra mắt",
    signatureTitle: "Món đặc trưng",
    signatureEyebrow: "Mang tên The Fig",
    more: "Xem món mới trên Facebook",
    seeInMenu: "Xem trong menu",
  },
  experience: { title: "Trải nghiệm", wifi: "Wifi", power: "Ổ cắm", seeMenu: "Xem menu" },
  menu: {
    title: "Menu",
    tabsLabel: "Danh mục menu",
    tags: { bestseller: "Bán chạy", new: "Mới", vegetarian: "Chay", signature: "Đặc trưng" },
    uniformPrice: "Đồng giá {price}",
    priceTbd: "Giá cập nhật sau",
    book: {
      label: "Sổ menu",
      prev: "Trang trước",
      next: "Trang sau",
      page: "Trang {page} / {total}",
      pages: "Trang {from}–{to} / {total}",
      hint: "Vuốt, bấm mũi tên hoặc phím ← → để lật trang. Bấm vào trang để phóng to.",
      zoom: "Phóng to trang {page}",
      pageAlt: "Menu {cafe}, trang {page}",
      cover: "bìa",
      backCover: "bìa sau, địa chỉ quán",
      textVersion: "Xem menu dạng chữ",
      collapse: "Thu gọn",
    },
    today: "Hôm nay",
    photoCredit: "Ảnh món lấy từ menu của quán.",
    grab: "Đặt trên GrabFood",
    shopee: "Đặt trên ShopeeFood",
    printMenu: "Xem menu bản in",
    empty: "Danh mục đang cập nhật.",
  },
  events: { title: "Triển lãm & sự kiện", ongoing: "Đang diễn ra", upcoming: "Sắp diễn ra" },
  visit: {
    title: "Ghé quán",
    hours: "Giờ mở cửa",
    today: "Hôm nay",
    openNow: "Đang mở cửa",
    closedNow: "Đã đóng cửa",
    days: ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"],
    call: "Gọi",
    zalo: "Zalo",
    directions: "Chỉ đường",
    reserve: "Giữ chỗ cho nhóm / Đặt phòng họp",
    mapTitle: "Bản đồ tới {name}",
    mapLoading: "Đang tải bản đồ…",
  },
  form: {
    title: "Giữ chỗ cho nhóm / Đặt phòng họp",
    intro: "Để lại thông tin, quán sẽ liên hệ xác nhận.",
    name: "Tên của bạn",
    phone: "Số điện thoại",
    partySize: "Số người",
    arrival: "Thời gian đến",
    note: "Ghi chú",
    notePlaceholder: "Ví dụ: cần phòng yên tĩnh tầng 2, có máy chiếu…",
    submit: "Gửi yêu cầu",
    sending: "Đang gửi…",
    required: "Vui lòng nhập {field}.",
    invalidPhone: "Số điện thoại chưa đúng định dạng Việt Nam.",
    invalidPartySize: "Số người từ 1 đến 50.",
    successTitle: "Đã nhận yêu cầu",
    successBody: "Cảm ơn bạn. Để chắc chắn, hãy nhắn Zalo cho quán với nội dung bên dưới.",
    zaloCta: "Nhắn Zalo cho quán",
    successBodyCall: "Cảm ơn bạn. Để chắc chắn, hãy gọi cho quán để xác nhận.",
    callCta: "Gọi cho quán",
    copied: "Đã sao chép nội dung. Dán vào khung chat Zalo nhé.",
    close: "Đóng",
    zaloMessage:
      "Chào {cafe}, mình muốn giữ chỗ:\n- Tên: {name}\n- SĐT: {phone}\n- Số người: {partySize}\n- Thời gian: {arrival}\n- Ghi chú: {note}",
  },
  footer: { follow: "Theo dõi quán", demo: "Bản demo, không công khai." },
  mobileBar: { label: "Liên hệ nhanh", directions: "Chỉ đường", call: "Gọi", zalo: "Zalo" },
  image: { placeholder: "Ảnh cần chụp" },
};

export type UIStrings = typeof vi;

const en: UIStrings = {
  chapters: { enter: "Enter", space: "Space", experience: "Experience", events: "Events", visit: "Visit" },
  skipToContent: "Skip to main content",
  nav: { space: "Space", menu: "Menu", visit: "Visit", label: "Main navigation" },
  langSwitcher: "Choose language",
  music: { play: "Play background music", pause: "Pause background music" },
  hero: { viewMenu: "See the menu", directions: "Directions" },
  space: {
    title: "The space",
    areas: { ground: "Ground floor", upstairs: "Quiet upstairs", garden: "Green corner" },
    areasLabel: "Choose an area",
    open: "Enlarge photo",
    close: "Close",
    prev: "Previous photo",
    next: "Next photo",
    counter: "Photo {n} of {total}",
  },
  newItems: {
    title: "New on the menu",
    eyebrow: "Just arrived",
    signatureTitle: "Signature dishes",
    signatureEyebrow: "Named after The Fig",
    more: "More on Facebook",
    seeInMenu: "See in menu",
  },
  experience: { title: "Experience", wifi: "Wi‑Fi", power: "Power outlets", seeMenu: "See menu" },
  menu: {
    title: "Menu",
    tabsLabel: "Menu categories",
    tags: { bestseller: "Bestseller", new: "New", vegetarian: "Vegetarian", signature: "Signature" },
    uniformPrice: "All {price}",
    priceTbd: "Price coming soon",
    book: {
      label: "Menu book",
      prev: "Previous page",
      next: "Next page",
      page: "Page {page} of {total}",
      pages: "Pages {from}–{to} of {total}",
      hint: "Swipe, tap the arrows or use ← → to turn the page. Tap a page to zoom in.",
      zoom: "Zoom in on page {page}",
      pageAlt: "{cafe} menu, page {page}",
      cover: "cover",
      backCover: "back cover with the address",
      textVersion: "Read the menu as text",
      collapse: "Collapse",
    },
    today: "Today",
    photoCredit: "Dish photos from the café's menu.",
    grab: "Order on GrabFood",
    shopee: "Order on ShopeeFood",
    printMenu: "View the printed menu",
    empty: "Coming soon.",
  },
  events: { title: "Exhibitions & events", ongoing: "Now on", upcoming: "Coming up" },
  visit: {
    title: "Visit us",
    hours: "Opening hours",
    today: "Today",
    openNow: "Open now",
    closedNow: "Closed now",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    call: "Call",
    zalo: "Zalo",
    directions: "Directions",
    reserve: "Reserve for a group / meeting room",
    mapTitle: "Map to {name}",
    mapLoading: "Loading map…",
  },
  form: {
    title: "Reserve for a group / meeting room",
    intro: "Leave your details and the café will confirm with you.",
    name: "Your name",
    phone: "Phone number",
    partySize: "Number of people",
    arrival: "Arrival time",
    note: "Notes",
    notePlaceholder: "E.g. a quiet room upstairs, a projector…",
    submit: "Send request",
    sending: "Sending…",
    required: "Please enter {field}.",
    invalidPhone: "Please enter a valid Vietnamese phone number.",
    invalidPartySize: "Between 1 and 50 people.",
    successTitle: "Request received",
    successBody: "Thank you. To be sure, message the café on Zalo with the text below.",
    zaloCta: "Message the café on Zalo",
    successBodyCall: "Thank you. To be sure, please call the café to confirm.",
    callCta: "Call the café",
    copied: "Copied. Paste it into the Zalo chat.",
    close: "Close",
    zaloMessage:
      "Hi {cafe}, I'd like to reserve:\n- Name: {name}\n- Phone: {phone}\n- People: {partySize}\n- Time: {arrival}\n- Notes: {note}",
  },
  footer: { follow: "Follow us", demo: "Private demo, not public." },
  mobileBar: { label: "Quick contact", directions: "Directions", call: "Call", zalo: "Zalo" },
  image: { placeholder: "Photo to shoot" },
};

const ko: UIStrings = {
  chapters: { enter: "들어서다", space: "공간", experience: "경험", events: "이벤트", visit: "방문" },
  skipToContent: "본문으로 건너뛰기",
  nav: { space: "공간", menu: "메뉴", visit: "오시는 길", label: "주요 메뉴" },
  langSwitcher: "언어 선택",
  music: { play: "배경 음악 켜기", pause: "배경 음악 끄기" },
  hero: { viewMenu: "메뉴 보기", directions: "길 찾기" },
  space: {
    title: "공간",
    areas: { ground: "1층", upstairs: "조용한 2층", garden: "초록 정원" },
    areasLabel: "공간 선택",
    open: "사진 크게 보기",
    close: "닫기",
    prev: "이전 사진",
    next: "다음 사진",
    counter: "{total}장 중 {n}번째",
  },
  newItems: {
    title: "신메뉴",
    eyebrow: "새로 나왔어요",
    signatureTitle: "시그니처 메뉴",
    signatureEyebrow: "더 피그의 이름을 단 메뉴",
    more: "Facebook에서 더 보기",
    seeInMenu: "메뉴에서 보기",
  },
  experience: { title: "경험", wifi: "와이파이", power: "콘센트", seeMenu: "메뉴 보기" },
  menu: {
    title: "메뉴",
    tabsLabel: "메뉴 카테고리",
    tags: { bestseller: "인기", new: "신메뉴", vegetarian: "채식", signature: "시그니처" },
    uniformPrice: "전 메뉴 {price}",
    priceTbd: "가격 추후 안내",
    book: {
      label: "메뉴북",
      prev: "이전 페이지",
      next: "다음 페이지",
      page: "{page} / {total} 페이지",
      pages: "{from}–{to} / {total} 페이지",
      hint: "스와이프하거나 화살표 또는 ← → 키로 페이지를 넘기세요. 페이지를 누르면 확대됩니다.",
      zoom: "{page} 페이지 확대",
      pageAlt: "{cafe} 메뉴 {page} 페이지",
      cover: "표지",
      backCover: "주소가 있는 뒤표지",
      textVersion: "텍스트로 메뉴 보기",
      collapse: "접기",
    },
    today: "오늘",
    photoCredit: "메뉴 사진은 카페 메뉴판에서 가져왔습니다.",
    grab: "GrabFood에서 주문",
    shopee: "ShopeeFood에서 주문",
    printMenu: "인쇄용 메뉴 보기",
    empty: "준비 중입니다.",
  },
  events: { title: "전시 & 이벤트", ongoing: "진행 중", upcoming: "예정" },
  visit: {
    title: "오시는 길",
    hours: "영업시간",
    today: "오늘",
    openNow: "영업 중",
    closedNow: "영업 종료",
    days: ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"],
    call: "전화",
    zalo: "Zalo",
    directions: "길 찾기",
    reserve: "단체 예약 / 회의실 예약",
    mapTitle: "{name} 지도",
    mapLoading: "지도를 불러오는 중…",
  },
  form: {
    title: "단체 예약 / 회의실 예약",
    intro: "정보를 남겨 주시면 카페에서 확인 연락을 드립니다.",
    name: "성함",
    phone: "전화번호",
    partySize: "인원",
    arrival: "방문 시간",
    note: "메모",
    notePlaceholder: "예: 2층 조용한 방, 프로젝터 필요…",
    submit: "예약 요청",
    sending: "보내는 중…",
    required: "{field}을(를) 입력해 주세요.",
    invalidPhone: "베트남 전화번호 형식이 아닙니다.",
    invalidPartySize: "인원은 1~50명입니다.",
    successTitle: "요청이 접수되었습니다",
    successBody: "감사합니다. 확실한 예약을 위해 아래 내용을 Zalo로 보내 주세요.",
    zaloCta: "Zalo로 메시지 보내기",
    successBodyCall: "감사합니다. 확실한 예약을 위해 카페에 전화로 확인해 주세요.",
    callCta: "카페에 전화하기",
    copied: "복사되었습니다. Zalo 채팅창에 붙여 넣으세요.",
    close: "닫기",
    zaloMessage:
      "안녕하세요 {cafe}, 예약하고 싶습니다:\n- 이름: {name}\n- 전화: {phone}\n- 인원: {partySize}\n- 시간: {arrival}\n- 메모: {note}",
  },
  footer: { follow: "팔로우", demo: "비공개 데모입니다." },
  mobileBar: { label: "빠른 연락", directions: "길 찾기", call: "전화", zalo: "Zalo" },
  image: { placeholder: "촬영할 사진" },
};

export const UI: Record<Lang, UIStrings> = { vi, en, ko };

/** Thay {key} trong chuỗi bằng giá trị tương ứng. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
