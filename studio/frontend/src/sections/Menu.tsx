import { animate, m, useMotionValue, useTransform, type Easing, type MotionValue } from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Img } from "~/components/Img";
import { Lightbox } from "~/components/Lightbox";
import { usePage } from "~/components/PageContext";
import { SectionHeading } from "~/components/SectionHeading";
import { uniformPrice, visibleMenu } from "~/lib/data";
import { formatPrice, priceLabel } from "~/lib/format";
import { fill } from "~/lib/i18n";
import { useHydrated, useMediaQuery, usePrefersReducedMotion } from "~/lib/hooks";
import type { MenuBook as MenuBookData, MenuCategory } from "~/lib/types";

/** Yêu cầu mở menu tới một danh mục (từ thẻ Trải nghiệm / Món mới). `seq` tăng mỗi lần bấm. */
export interface MenuTarget {
  id: string;
  seq: number;
}

export const menuChipId = (categoryId: string) => `menu-chip-${categoryId}`;

interface Flip {
  from: number;
  to: number;
  /** Bố cục lúc bắt đầu lật; đổi bố cục giữa chừng thì kết thúc luôn. */
  desktop: boolean;
  /** Đặt khi hiệu ứng kết thúc: lật xong hay thả về chỗ cũ. */
  result?: "done" | "cancelled";
}

/** Chỉ gắn ảnh cho các trang gần trang đang mở, để không tải cả cuốn sổ một lúc. */
const IMAGE_WINDOW = 3;
/** Nhấc lên chậm, lật nhanh ở giữa, hạ xuống nhẹ, giống tay lật giấy. */
const FLIP_EASE = [0.5, 0.05, 0.4, 0.94] as const;
/**
 * Điện thoại: tờ giấy khuất hẳn khi dải sát gáy quá 90° (khoảng 68% vòng lật có độ cong), nên chỉ lật tới đó
 * rồi kết thúc luôn, không phải đợi thêm lúc tờ giấy đã khuất.
 */
const MOBILE_REACH = 0.7;
const FLIP_SECONDS = { desktop: 0.95, mobile: 0.6 };
/** Số dải dọc ghép thành tờ giấy đang lật (càng nhiều càng cong mượt). */
const STRIPS = { desktop: 14, mobile: 8 };
/** Độ cong lớn nhất của tờ giấy (độ, tính từ gáy tới mép ngoài) ở giữa lần lật. */
const CURL_DEG = 75;
/** Độ dày tối đa (px) của chồng giấy ở mép sổ. */
const EDGE_MAX_PX = 12;

/**
 * Độ dày sổ: các lớp giấy xếp chồng lộ ra ở mép ngoài và mép dưới của trang `i`, dày theo số trang nằm bên
 * dưới nó (trang phải: số trang còn lại; trang trái: số trang đã lật), kèm bóng đổ của cả cuốn.
 */
function pageShadow(i: number, isDesktop: boolean, last: number): string {
  const right = !isDesktop || i % 2 === 0;
  const count = right ? last - i : i;
  // Mỗi trang ~0.8px, ít nhất 2px khi còn trang bên dưới.
  const layers = count > 0 ? Math.min(EDGE_MAX_PX, Math.max(2, Math.round(count * 0.8))) : 0;
  const dir = right ? 1 : -1;
  const parts: string[] = [];
  for (let k = 1; k <= layers; k++) {
    parts.push(`${dir * k}px ${k * 0.4}px 0 ${k % 2 === 1 ? "var(--c-paper)" : "var(--c-page-edge)"}`);
  }
  parts.push(`${dir * layers * 0.5}px 24px 50px -28px var(--c-shadow)`);
  return parts.join(", ");
}

/** Trượt sổ ngang (máy tính) khi mở từ bìa / gập về bìa, để sổ luôn nằm giữa. */
const SLIDE_SECONDS = 0.55;
const SLIDE_EASE = [0.22, 1, 0.36, 1] as const;
/** Chờ ảnh trang đích tối đa bấy nhiêu ms trước khi lật (tránh tờ giấy trắng). */
const PRELOAD_WAIT_MS = 450;

/*
 * Bố cục 2 trang trên máy tính giống sách thật: bìa (trang 0) nằm một mình bên phải,
 * sau đó từng cặp (1,2), (3,4)…; bìa sau nằm một mình bên trái nếu tổng số trang chẵn.
 * Cặp thứ k gồm trang trái 2k−1 và trang phải 2k.
 */
const spreadOf = (i: number) => Math.floor((i + 1) / 2);
const leftOf = (k: number) => 2 * k - 1;
const rightOf = (k: number) => 2 * k;

export function Menu({ target }: { target: MenuTarget | null }) {
  const { cafe, ui } = usePage();
  const categories = useMemo(() => visibleMenu(cafe.menuCategories), [cafe.menuCategories]);
  const hasBook = Boolean(cafe.menuBook && cafe.menuBook.pages.length > 0);
  if (categories.length === 0 && !hasBook) return null;

  return (
    <section id="menu" aria-labelledby="menu-title" className="cv-auto section pt-0">
      <div className="container-soft">
        <SectionHeading id="menu-title" title={ui.menu.title} />
        {cafe.menuBook && hasBook && <MenuBook book={cafe.menuBook} categories={categories} target={target} />}

        {categories.length > 0 && <TextMenu categories={categories} defaultOpen={!hasBook} />}

        <div className="mx-auto mt-10 flex max-w-5xl flex-col items-start gap-5 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-3">
            {cafe.grabFoodUrl && (
              <a href={cafe.grabFoodUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                {ui.menu.grab}
              </a>
            )}
            {cafe.shopeeFoodUrl && (
              <a href={cafe.shopeeFoodUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                {ui.menu.shopee}
              </a>
            )}
          </div>
          {cafe.printMenuUrl && (
            <a
              href={cafe.printMenuUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link text-sm text-muted"
            >
              {ui.menu.printMenu} ↗
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

function MenuBook({ book, categories, target }: { book: MenuBookData; categories: MenuCategory[]; target: MenuTarget | null }) {
  const { cafe, ui, tr } = usePage();
  const hydrated = useHydrated();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const reducedMotion = usePrefersReducedMotion();
  const pages = book.pages;
  const last = pages.length - 1;

  // Danh mục có trang trong sổ, xếp theo trang.
  const chapters = useMemo(
    () =>
      categories
        .filter((c) => c.page !== undefined && c.page >= 1 && c.page <= pages.length)
        .sort((a, b) => (a.page ?? 0) - (b.page ?? 0)),
    [categories, pages.length],
  );

  // Mô tả từng trang (alt): "Menu …, trang 12: Cà phê & trà". Bìa và bìa sau có mô tả riêng.
  const alts = useMemo(() => {
    const chapterOf = (i: number) => {
      let found: MenuCategory | null = null;
      for (const c of chapters) if ((c.page ?? 0) - 1 <= i) found = c;
      return found;
    };
    return pages.map((_, i) => {
      const base = fill(ui.menu.book.pageAlt, { cafe: cafe.name, page: i + 1 });
      const chapter = i === 0 || i === pages.length - 1 ? null : chapterOf(i);
      const extra = i === 0 ? ui.menu.book.cover : i === pages.length - 1 ? ui.menu.book.backCover : chapter ? tr(chapter.name) : "";
      return { text: extra ? `${base}: ${extra}` : base, chapter: chapter?.id ?? null };
    });
  }, [pages, chapters, ui, cafe.name, tr]);

  const [page, setPage] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);
  /** Trang đích đang chờ ảnh tải xong để bắt đầu lật (khi bấm nút/phím). */
  const [pending, setPending] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  /** Tiến độ lật 0 → 1: tờ giấy, độ cong và bóng đổ đều tính từ giá trị này. */
  const progress = useMotionValue(0);
  const anim = useRef<ReturnType<typeof animate> | null>(null);

  /** Chạy tiến độ tới 0 (thả về) hoặc 1 (lật xong), rồi đánh dấu kết quả cho lần lật `f`. */
  const runTo = useCallback(
    (f: Flip, target: 0 | 1, seconds: number, ease: Easing) => {
      anim.current?.stop();
      const controls = animate(progress, target, { duration: seconds, ease });
      anim.current = controls;
      void controls.then(() => {
        if (anim.current !== controls) return;
        anim.current = null;
        setFlip((cur) => (cur === f ? { ...f, result: target === 1 ? "done" : "cancelled" } : cur));
      });
    },
    [progress],
  );

  // Gỡ sổ khỏi trang giữa lúc lật: dừng hiệu ứng để không cập nhật state sau khi unmount.
  useEffect(() => () => anim.current?.stop(), []);

  // Lật xong / thả về: cập nhật trang rồi gỡ tờ giấy.
  if (flip?.result) {
    if (flip.result === "done") setPage(flip.to);
    setFlip(null);
  }

  // Mở từ nơi khác trên trang: nhảy thẳng tới trang của danh mục (đang cuộn tới nên không cần hiệu ứng lật).
  const [seenTarget, setSeenTarget] = useState(target);
  if (target !== seenTarget) {
    setSeenTarget(target);
    const c = target ? chapters.find((x) => x.id === target.id) : undefined;
    if (c?.page !== undefined) {
      setPage(c.page - 1);
      setFlip(null);
      setPending(null);
    }
  }

  // Xoay máy / đổi cỡ cửa sổ giữa lúc lật: bỏ hiệu ứng, tới thẳng trang đích.
  if (flip && !flip.result && flip.desktop !== isDesktop) {
    setPage(flip.to);
    setFlip(null);
  }

  // Dự phòng: lật tự động mà hiệu ứng không báo xong (tab bị ẩn…), vẫn kết thúc để nút không bị khoá.
  useEffect(() => {
    if (!flip || flip.result) return;
    const timer = window.setTimeout(() => {
      if (anim.current) anim.current.complete();
      else setFlip((cur) => (cur === flip ? { ...flip, result: "done" } : cur));
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [flip]);

  const flipSeconds = isDesktop ? FLIP_SECONDS.desktop : FLIP_SECONDS.mobile;

  /*
   * Sổ nằm giữa: khi đang gập (chỉ thấy bìa trước, nằm ở nửa phải) dịch sang trái 1/4 bề rộng; chỉ thấy bìa sau
   * (nửa trái) thì dịch sang phải 1/4. Mở từ bìa trước: trượt sang phải về giữa rồi mới lật; gập về bìa: lật xong
   * mới trượt vào giữa. `shift` tính theo bề rộng sổ (−0.25 … 0.25).
   */
  const restShift = useCallback((i: number) => {
    const k = spreadOf(i);
    if (k === 0) return -0.25;
    return rightOf(k) > last ? 0.25 : 0;
  }, [last]);
  const shift = useMotionValue(0);
  const shiftX = useTransform(shift, (v) => `${v * 100}%`);
  const slideAnim = useRef<ReturnType<typeof animate> | null>(null);
  const slideTarget = useRef<number | null>(null);
  /** Trượt tới `v`; promise luôn xong (kể cả khi bị một lần trượt khác cắt ngang, nhờ hẹn giờ dự phòng). */
  const slideTo = useCallback(
    (v: number): Promise<void> => {
      slideAnim.current?.stop();
      slideTarget.current = v;
      const c = animate(shift, v, { duration: SLIDE_SECONDS, ease: SLIDE_EASE });
      slideAnim.current = c;
      const done = new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, SLIDE_SECONDS * 1000 + 200);
        void c.then(() => {
          window.clearTimeout(timer);
          resolve();
        });
      });
      void done.then(() => {
        if (slideAnim.current === c) {
          slideAnim.current = null;
          slideTarget.current = null;
        }
      });
      return done;
    },
    [shift],
  );
  useEffect(() => () => slideAnim.current?.stop(), []);

  /*
   * Đặt vị trí sổ theo trang đang mở mỗi khi không lật: lần đầu hiện / đổi cỡ màn hình / giảm chuyển động thì đặt
   * ngay; còn lại thì trượt (gồm cả "lật về bìa xong mới trượt vào giữa", và nhảy trang qua nút danh mục).
   * `shiftReady`: đã đặt vị trí bằng JS, thôi dùng class căn giữa của HTML prerender.
   */
  const desiredShift = isDesktop ? restShift(page) : 0;
  const shiftLayout = useRef<boolean | null>(null);
  const [shiftReady, setShiftReady] = useState(false);
  useLayoutEffect(() => {
    if (!hydrated || flip || pending !== null) return;
    if (shiftLayout.current !== isDesktop || reducedMotion) {
      shiftLayout.current = isDesktop;
      slideAnim.current?.stop();
      slideAnim.current = null;
      slideTarget.current = null;
      shift.set(desiredShift);
      setShiftReady(true);
    } else if (slideTarget.current !== desiredShift && shift.get() !== desiredShift) {
      void slideTo(desiredShift);
    }
  }, [hydrated, desiredShift, isDesktop, reducedMotion, flip, pending, shift, slideTo]);

  // Bấm nút/phím: tải và giải mã ảnh trang đích (tối đa PRELOAD_WAIT_MS) rồi mới lật, để tờ giấy không bị trắng.
  useEffect(() => {
    if (pending === null) return;
    let cancelled = false;
    const k = spreadOf(pending);
    const targets = isDesktop ? [leftOf(k), rightOf(k)] : [pending];
    const imgs = targets.flatMap((i) => [
      ...(gridRef.current?.querySelectorAll<HTMLImageElement>(`[data-book-page="${i}"] img`) ?? []),
    ]);
    for (const img of imgs) img.loading = "eager";
    const ready = Promise.all(imgs.map((img) => img.decode().catch(() => undefined)));
    let timer = 0;
    const wait = new Promise((resolve) => {
      timer = window.setTimeout(resolve, PRELOAD_WAIT_MS);
    });
    void Promise.race([ready, wait]).then(async () => {
      if (cancelled) return;
      // Mở từ bìa: trượt sổ về giữa trước rồi mới lật.
      if (isDesktop && shift.get() !== 0) {
        await slideTo(0);
        if (cancelled) return;
      }
      const f: Flip = { from: page, to: pending, desktop: isDesktop };
      progress.set(0);
      setFlip(f);
      setPending(null);
      runTo(f, 1, flipSeconds, FLIP_EASE);
      // Lật về bìa: khi lật xong, effect đặt vị trí ở trên sẽ trượt bìa vào giữa.
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [pending, page, isDesktop, flipSeconds, progress, runTo, shift, slideTo]);

  const sameView = (a: number, b: number) => (isDesktop ? spreadOf(a) === spreadOf(b) : a === b);
  const prevIndex = isDesktop ? rightOf(spreadOf(page) - 1) : page - 1;
  const nextIndex = isDesktop ? Math.min(last, leftOf(spreadOf(page) + 1)) : page + 1;
  const canPrev = isDesktop ? spreadOf(page) > 0 : page > 0;
  const canNext = isDesktop ? spreadOf(page) < spreadOf(last) : page < last;

  const busy = flip !== null || pending !== null;
  function go(to: number) {
    if (busy) return;
    const clamped = Math.max(0, Math.min(last, to));
    if (sameView(clamped, page)) return;
    if (reducedMotion || !hydrated) setPage(clamped);
    else setPending(clamped);
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" && canNext) {
      e.preventDefault();
      go(nextIndex);
    } else if (e.key === "ArrowLeft" && canPrev) {
      e.preventDefault();
      go(prevIndex);
    }
  };

  // Vuốt trên điện thoại/máy tính bảng (chuột thì dùng nút). Vừa vuốt thì không mở phóng to.
  const swipeStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const onPointerDown = (e: PointerEvent) => {
    swipeStart.current = e.pointerType === "mouse" ? null : e.clientX;
    swiped.current = false;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return;
    const dx = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) > 50) swiped.current = true;
    if (dx < -50 && canNext) go(nextIndex);
    else if (dx > 50 && canPrev) go(prevIndex);
  };
  const openZoom = (i: number) => {
    if (swiped.current || busy) return;
    setZoom(i);
  };

  // Lớp dưới: khi đang lật, hiện trang "đích" ở phía tờ giấy sắp lật qua.
  const forward = flip ? flip.to > flip.from : true;
  function baseClass(i: number): string {
    if (flip) {
      let shown: boolean;
      if (isDesktop) {
        const a = spreadOf(flip.from);
        const b = spreadOf(flip.to);
        shown = forward ? i === leftOf(a) || i === rightOf(b) : i === leftOf(b) || i === rightOf(a);
      } else {
        shown = i === flip.to;
      }
      return shown ? "" : "invisible";
    }
    // Trước khi hydrate chưa biết màn hình: dùng class theo breakpoint để HTML prerender đúng cả hai cỡ.
    return `${i === page ? "" : "max-md:invisible"} ${spreadOf(i) === spreadOf(page) ? "" : "md:invisible"}`;
  }
  const nearPage = (i: number) =>
    Math.abs(i - page) <= IMAGE_WINDOW ||
    // Trong lúc lật đã gắn sẵn ảnh quanh trang đích, để lật xong không phải gắn/tải thêm ảnh (gây giật).
    (flip !== null && Math.abs(i - flip.to) <= IMAGE_WINDOW) ||
    (pending !== null && Math.abs(i - pending) <= 1);

  const viewPages = isDesktop ? [leftOf(spreadOf(page)), rightOf(spreadOf(page))].filter((i) => i >= 0 && i <= last) : [page];
  const visibleChapters = new Set(viewPages.map((i) => alts[i]?.chapter).filter(Boolean));
  const status =
    viewPages.length === 2
      ? fill(ui.menu.book.pages, { from: viewPages[0] + 1, to: viewPages[1] + 1, total: pages.length })
      : fill(ui.menu.book.page, { page: viewPages[0] + 1, total: pages.length });

  // Gáy sổ (máy tính) nằm trên cả tờ giấy đang lật, nên không bị che rồi hiện ra đột ngột lúc lật xong.
  // Lật từ/tới bìa (một trang): gáy mờ dần đi hoặc hiện dần lên theo tiến độ.
  const hasSpine = (k: number) => leftOf(k) >= 0 && rightOf(k) <= last;
  const spine: "on" | "off" | "in" | "out" = (() => {
    if (!isDesktop) return "off";
    if (!flip) return viewPages.length === 2 ? "on" : "off";
    const from = hasSpine(spreadOf(flip.from));
    const to = hasSpine(spreadOf(flip.to));
    return from && to ? "on" : to ? "in" : from ? "out" : "off";
  })();

  const renderPage = (i: number, force = false): ReactNode => (
    <div className="h-full w-full bg-paper">
      {force || nearPage(i) ? (
        <Img name={pages[i]} alt={alts[i].text} sizes="(min-width: 768px) 512px, 100vw" fit="contain" priority={force} />
      ) : null}
    </div>
  );

  const zoomImages = useMemo(() => pages.map((src, i) => ({ id: src, src, alt: { vi: alts[i].text } })), [pages, alts]);

  return (
    <>
      {chapters.length > 0 && (
        <nav aria-label={ui.menu.tabsLabel} className="-mx-5 mb-8 overflow-x-auto px-5 md:mx-0 md:px-0">
          <ul className="flex w-max gap-2 md:w-auto md:flex-wrap">
            {chapters.map((c) => {
              const active = visibleChapters.has(c.id);
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    id={menuChipId(c.id)}
                    aria-current={active ? "true" : undefined}
                    onClick={() => go((c.page ?? 1) - 1)}
                    className={`whitespace-nowrap rounded-pill px-4 py-2 text-sm transition-colors duration-[var(--m-ui)] ${
                      active ? "bg-primary text-on-primary" : "border border-line hover:border-primary hover:bg-primary-soft"
                    }`}
                  >
                    {tr(c.name)}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div
        role="group"
        aria-roledescription={ui.menu.book.label}
        aria-label={ui.menu.book.label}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
        className="relative mx-auto max-w-md touch-pan-y select-none rounded-card focus-visible:outline-offset-8 md:max-w-5xl"
      >
        {/* Trước khi JS đặt vị trí: bìa trước (trang đầu) đã nằm giữa nhờ class theo breakpoint. */}
        <m.div className={!shiftReady && page === 0 ? "md:-translate-x-1/4" : undefined} style={shiftReady ? { x: shiftX } : undefined}>
        {/* perspective đặt ngay trên cha của tờ giấy đang lật để có chiều sâu 3D thật.
            Điện thoại: cắt phần tờ giấy văng ra ngoài khung khi lật (giữ bóng phía dưới). */}
        <div
          ref={gridRef}
          className="relative grid grid-cols-1 md:grid-cols-2"
          style={{
            perspective: isDesktop ? "2200px" : "1400px",
            clipPath: flip && !isDesktop ? `inset(-40px -${EDGE_MAX_PX + 4}px -80px 0)` : undefined,
          }}
        >
          {pages.map((_, i) => (
            <div
              key={i}
              data-book-page={i}
              className={`col-start-1 row-start-1 ${i % 2 === 0 ? "md:col-start-2" : "md:col-start-1"} ${baseClass(i)}`}
              style={{ aspectRatio: book.ratio }}
            >
              <button
                type="button"
                onClick={() => openZoom(i)}
                aria-label={fill(ui.menu.book.zoom, { page: i + 1 })}
                style={{ boxShadow: pageShadow(i, isDesktop, last), transition: "box-shadow var(--m-ui) var(--m-easing)" }}
                className={`block h-full w-full cursor-zoom-in overflow-hidden rounded-card ${
                  i % 2 === 0 ? "md:rounded-l-none" : "md:rounded-r-none"
                }`}
              >
                {renderPage(i)}
              </button>
            </div>
          ))}
          {/* Gáy sổ */}
          {spine !== "off" && <Spine key={spine} mode={spine} progress={progress} />}
          {flip && <FlipShadows forward={forward} isDesktop={isDesktop} progress={progress} />}
          {flip && (
            <Leaf
              key={`${flip.from}-${flip.to}`}
              flip={flip}
              isDesktop={isDesktop}
              forward={forward}
              last={last}
              progress={progress}
              reach={isDesktop ? 1 : MOBILE_REACH}
              render={(i) => renderPage(i, true)}
            />
          )}
        </div>
        </m.div>
      </div>

      <div className="mx-auto mt-6 flex max-w-5xl items-center justify-between gap-4">
        <button type="button" onClick={() => go(prevIndex)} disabled={!canPrev || busy} className="btn btn-secondary disabled:opacity-40">
          <span aria-hidden="true">←</span>
          <span className="max-sm:sr-only">{ui.menu.book.prev}</span>
        </button>
        <div className="text-center">
          <p aria-live="polite" className="text-sm font-medium tabular-nums">
            {status}
          </p>
          <p className="mt-1 hidden text-xs text-muted sm:block">{ui.menu.book.hint}</p>
        </div>
        <button type="button" onClick={() => go(nextIndex)} disabled={!canNext || busy} className="btn btn-secondary disabled:opacity-40">
          <span className="max-sm:sr-only">{ui.menu.book.next}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <Lightbox
        images={zoomImages}
        index={zoom}
        label={ui.menu.book.label}
        variant="page"
        pageRatio={book.ratio}
        onIndexChange={(i) => {
          // Đóng phóng to ở trang nào thì sổ mở tới trang đó.
          if (i === null && zoom !== null) setPage(zoom);
          setZoom(i);
        }}
      />
    </>
  );
}

/** Gáy sổ giữa hai trang; "in"/"out": hiện dần / mờ dần theo tiến độ lật. */
function Spine({ mode, progress }: { mode: "on" | "in" | "out"; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, mode === "in" ? [0.55, 1] : [0, 0.45], mode === "in" ? [0, 1] : [1, 0]);
  return (
    <m.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 left-1/2 z-30 hidden w-14 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,var(--c-text)_10%,transparent)_42%,color-mix(in_srgb,var(--c-text)_22%,transparent)_50%,color-mix(in_srgb,var(--c-text)_10%,transparent)_58%,transparent)] md:block"
      style={mode === "on" ? undefined : { opacity }}
    />
  );
}

/**
 * Bóng đổ trên các trang nằm dưới tờ giấy đang lật: trang vừa lộ ra có bóng của tờ giấy rút dần,
 * trang sắp bị che tối dần khi tờ giấy hạ xuống.
 */
function FlipShadows({ forward, isDesktop, progress }: { forward: boolean; isDesktop: boolean; progress: MotionValue<number> }) {
  const revealedOpacity = useTransform(progress, [0, 1], [1, 0]);
  const coveredOpacity = useTransform(progress, [0.45, 1], [0, 1]);
  if (!isDesktop) {
    return (
      <m.div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 rounded-card ${forward ? "bg-gradient-to-r" : "bg-gradient-to-l"} from-ink/35 via-ink/10 to-transparent`}
        style={{ opacity: revealedOpacity }}
      />
    );
  }
  const revealed = forward ? "left-1/2 rounded-r-card bg-gradient-to-r" : "left-0 rounded-l-card bg-gradient-to-l";
  const covered = forward ? "left-0 rounded-l-card bg-gradient-to-l" : "left-1/2 rounded-r-card bg-gradient-to-r";
  return (
    <>
      <m.div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-10 w-1/2 ${revealed} from-ink/35 via-ink/10 to-transparent`}
        style={{ opacity: revealedOpacity }}
      />
      <m.div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-10 w-1/2 ${covered} from-ink/30 via-ink/10 to-transparent`}
        style={{ opacity: coveredOpacity }}
      />
    </>
  );
}

/**
 * Tờ giấy đang lật, uốn cong như giấy thật. Tờ giấy ghép từ nhiều dải dọc lồng nhau: dải sát gáy xoay theo
 * tiến độ, mỗi dải sau xoay thêm một góc nhỏ, nên mép ngoài đi trước (như có tay kéo) và cả tờ cong lại;
 * độ cong lớn nhất ở giữa lần lật rồi duỗi phẳng khi hạ xuống. Máy tính: mặt sau là trang mới.
 */
function Leaf({
  flip,
  isDesktop,
  forward,
  last,
  progress: rawProgress,
  reach,
  render,
}: {
  flip: Flip;
  isDesktop: boolean;
  forward: boolean;
  last: number;
  progress: MotionValue<number>;
  /** Tờ giấy lật tới đâu khi tiến độ đạt 1 (điện thoại < 1: dừng khi đã khuất). */
  reach: number;
  render: (i: number) => ReactNode;
}) {
  const progress = useTransform(rawProgress, (p) => p * reach);
  const n = isDesktop ? STRIPS.desktop : STRIPS.mobile;
  const sign = forward ? -1 : 1;
  // Góc của dải sát gáy và góc lệch giữa hai dải liền nhau.
  const rootAngle = useTransform(progress, (p) => sign * (180 * p - (Math.sin(Math.PI * p) * CURL_DEG) / 2));
  const stepAngle = useTransform(progress, (p) => (sign * Math.sin(Math.PI * p) * CURL_DEG) / (n - 1));

  let front: number;
  let back: number | null;
  let box: string;
  if (isDesktop) {
    const a = spreadOf(flip.from);
    const b = spreadOf(flip.to);
    front = forward ? rightOf(a) : leftOf(a);
    back = forward ? leftOf(b) : rightOf(b);
    box = forward ? "left-1/2 w-1/2" : "left-0 w-1/2";
  } else {
    front = flip.from;
    back = null;
    box = "left-0 w-full";
  }
  const backPage = back !== null && back >= 0 && back <= last ? back : null;
  // Bóng đổ của trang nơi tờ giấy hạ xuống hiện dần ở cuối (lật từ/tới bìa chỗ đó đang trống), để lúc gỡ tờ giấy bóng không bật ra.
  const landingOpacity = useTransform(rawProgress, [0.8, 1], [0, 1]);
  const landingBox = forward ? "left-0 w-1/2 rounded-l-card" : "left-1/2 w-1/2 rounded-r-card";

  return (
    <>
    {backPage !== null && (
      <m.div aria-hidden="true" className={`pointer-events-none absolute inset-y-0 z-[15] ${landingBox}`} style={{ opacity: landingOpacity, boxShadow: pageShadow(backPage, isDesktop, last) }}
        />
    )}
    <div aria-hidden="true" inert className={`pointer-events-none absolute inset-y-0 z-20 ${box}`} style={{ transformStyle: "preserve-3d" }}>
      <Strip
        k={0}
        n={n}
        forward={forward}
        progress={progress}
        rootAngle={rootAngle}
        stepAngle={stepAngle}
        front={render(front)}
        back={backPage !== null ? render(backPage) : null}
      />
    </div>
    </>
  );
}

/** Một dải dọc của tờ giấy; dải tiếp theo nằm lồng bên trong, gắn ở mép xa gáy. */
function Strip({
  k,
  n,
  forward,
  progress,
  rootAngle,
  stepAngle,
  front,
  back,
}: {
  k: number;
  n: number;
  forward: boolean;
  progress: MotionValue<number>;
  rootAngle: MotionValue<number>;
  stepAngle: MotionValue<number>;
  front: ReactNode;
  back: ReactNode;
}) {
  // Góc (0 → 180) tại vị trí x (tính theo dải) dọc tờ giấy, để tô sáng/tối: mặt quay ra xa người xem thì tối hơn.
  // Bóng chuyển dần từ mép này sang mép kia của dải (khớp với dải bên cạnh) nên mặt giấy cong mượt, không thành bậc.
  const angle = (p: number, x: number) => 180 * p + Math.sin(Math.PI * p) * CURL_DEG * (x / (n - 1) - 0.5);
  const frontDark = (deg: number) => 0.42 * (1 - Math.cos((Math.min(90, Math.max(0, deg)) * Math.PI) / 180));
  const backDark = (deg: number) => 0.42 * (1 - Math.cos(((180 - Math.max(90, Math.min(180, deg))) * Math.PI) / 180));
  const gradient = (dir: string, a: number, b: number) =>
    `linear-gradient(${dir}, color-mix(in srgb, var(--c-text) ${(a * 100).toFixed(1)}%, transparent), color-mix(in srgb, var(--c-text) ${(b * 100).toFixed(1)}%, transparent))`;
  // Mặt trước: hướng từ gáy ra mép ngoài. Mặt sau bị lật ngược nên đảo hướng.
  const frontDir = forward ? "to right" : "to left";
  const backDir = forward ? "to left" : "to right";
  const frontShade = useTransform(progress, (p) => gradient(frontDir, frontDark(angle(p, k - 0.5)), frontDark(angle(p, k + 0.5))));
  const backShade = useTransform(progress, (p) => gradient(backDir, backDark(angle(p, k - 0.5)), backDark(angle(p, k + 0.5))));

  // Phần trang hiện trên dải: mặt trước tính từ gáy, mặt sau (đã lật qua) tính ngược lại.
  const frontSlice = forward ? k : n - 1 - k;
  const backSlice = forward ? n - 1 - k : k;
  const isEdge = k === n - 1;
  const frontRound = isEdge ? (forward ? "rounded-r-card" : "rounded-l-card") : "";
  const backRound = isEdge ? (forward ? "rounded-l-card" : "rounded-r-card") : "";
  // Mỗi mặt rộng hơn dải 1px về phía mép ngoài để che khe hở giữa hai dải; phần trang tính theo bề rộng thật của dải.
  const slice = (content: ReactNode, index: number, extendsRight: boolean) => (
    <div
      className="absolute inset-y-0"
      style={{
        width: `calc(${n} * (100% - 1px))`,
        left: `calc(${-index} * (100% - 1px)${extendsRight ? "" : " + 1px"})`,
      }}
    >
      {content}
    </div>
  );
  // Mặt trước mở rộng về phía mép ngoài; mặt sau (đã xoay 180°) mở rộng về phía ngược lại trên toạ độ của nó.
  const frontFace = forward ? "inset-y-0 left-0 -right-px" : "inset-y-0 right-0 -left-px";
  const backFace = forward ? "inset-y-0 right-0 -left-px" : "inset-y-0 left-0 -right-px";

  return (
    <m.div
      className="absolute inset-y-0"
      style={{
        width: k === 0 ? `${100 / n}%` : "100%",
        ...(forward ? { left: k === 0 ? 0 : "100%" } : { right: k === 0 ? 0 : "100%" }),
        rotateY: k === 0 ? rootAngle : stepAngle,
        transformOrigin: forward ? "left center" : "right center",
        transformStyle: "preserve-3d",
      }}
    >
      <div className={`absolute overflow-hidden bg-paper [backface-visibility:hidden] ${frontFace} ${frontRound}`}>
        {slice(front, frontSlice, forward)}
        <m.div className="absolute inset-0" style={{ backgroundImage: frontShade }} />
      </div>
      <div
        className={`absolute overflow-hidden bg-paper [backface-visibility:hidden] [transform:rotateY(180deg)] ${backFace} ${backRound}`}
      >
        {back !== null && slice(back, backSlice, !forward)}
        <m.div className="absolute inset-0" style={{ backgroundImage: backShade }} />
      </div>
      {k < n - 1 && (
        <Strip
          k={k + 1}
          n={n}
          forward={forward}
          progress={progress}
          rootAngle={rootAngle}
          stepAngle={stepAngle}
          front={front}
          back={back}
        />
      )}
    </m.div>
  );
}

/** Menu dạng chữ: đọc dễ trên điện thoại, cho trình đọc màn hình và Google. */
/**
 * Menu dạng chữ (thu/mở). Danh sách dài nên trên điện thoại: thanh tiêu đề dính ở đầu màn hình khi đang mở
 * (bấm để thu gọn bất cứ lúc nào), cuối danh sách có nút thu gọn; thu gọn xong cuộn về lại đầu menu chữ.
 */
function TextMenu({ categories, defaultOpen }: { categories: MenuCategory[]; defaultOpen: boolean }) {
  const { ui } = usePage();
  const ref = useRef<HTMLDetailsElement>(null);
  const onToggle = () => {
    const el = ref.current;
    if (!el || el.open) return;
    // Đóng khi đầu khối đã khuất (dưới thanh đầu trang): phần dưới co lại, đưa người dùng về đầu khối thay vì
    // trôi xuống section sau. scrollIntoView tính cả scroll-padding-top (chừa chỗ cho thanh đầu trang).
    const headerBottom = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (el.getBoundingClientRect().top < headerBottom) el.scrollIntoView({ block: "start" });
  };
  return (
    <details
      ref={ref}
      open={defaultOpen}
      onToggle={onToggle}
      className="group mx-auto mt-12 max-w-5xl rounded-card border border-line bg-surface"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-card bg-surface px-5 py-4 font-medium group-open:max-md:sticky group-open:max-md:top-16 group-open:max-md:z-10 group-open:max-md:rounded-b-none group-open:max-md:border-b group-open:max-md:border-line md:px-7">
        {ui.menu.book.textVersion}
        <span aria-hidden="true" className="text-muted group-open:hidden">
          +
        </span>
        <span aria-hidden="true" className="hidden items-center gap-2 text-sm text-muted group-open:inline-flex">
          <span className="md:hidden">{ui.menu.book.collapse}</span>−
        </span>
      </summary>
      <div className="grid gap-x-12 gap-y-10 border-t border-line px-5 py-8 md:grid-cols-2 md:px-7">
        {categories.map((c) => (
          <TextCategory key={c.id} category={c} />
        ))}
      </div>
      <div className="border-t border-line px-5 py-4 md:hidden">
        <button
          type="button"
          onClick={() => {
            if (ref.current) ref.current.open = false;
          }}
          className="btn btn-secondary w-full"
        >
          {ui.menu.book.collapse} −
        </button>
      </div>
    </details>
  );
}

function TextCategory({ category }: { category: MenuCategory }) {
  const { ui, tr } = usePage();
  const shared = uniformPrice(category.items);
  const daily = category.items.some((i) => i.dayOfWeek !== undefined);
  const items = daily
    ? [...category.items].sort((a, b) => ((a.dayOfWeek ?? 0) + 6) % 7 - (((b.dayOfWeek ?? 0) + 6) % 7))
    : category.items;
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-2">
        <h3 className="t-h3 text-primary">{tr(category.name)}</h3>
        {shared !== null && (
          <p className="t-label text-primary">{fill(ui.menu.uniformPrice, { price: formatPrice(shared) })}</p>
        )}
      </div>
      {category.note && <p className="mt-2 text-sm text-muted">{tr(category.note)}</p>}
      {items.length === 0 ? (
        <p className="mt-3 text-muted">{ui.menu.empty}</p>
      ) : (
        <ul className="mt-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-baseline gap-3 py-1.5">
              <span>
                {daily && item.dayOfWeek !== undefined && (
                  <span className="mr-2 text-xs uppercase tracking-wider text-muted">{ui.visit.days[item.dayOfWeek]}</span>
                )}
                {tr(item.name)}
                {item.tags.includes("new") && (
                  <span className="ml-2 text-[0.7rem] font-medium uppercase tracking-[0.15em] text-primary-hover">
                    {ui.menu.tags.new}
                  </span>
                )}
              </span>
              {shared === null && (
                <>
                  <span aria-hidden="true" className="mb-1 min-w-6 flex-1 border-b border-dotted border-line" />
                  <span className="t-label shrink-0 text-primary">
                    {priceLabel(item.price, ui.menu.priceTbd)}
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
