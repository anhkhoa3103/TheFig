import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef } from "react";
import { fill } from "~/lib/i18n";
import type { GalleryImage } from "~/lib/types";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./Icons";
import { Img } from "./Img";
import { usePage } from "./PageContext";

interface LightboxProps {
  images: Pick<GalleryImage, "id" | "src" | "alt">[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  /** Tên hộp thoại cho trình đọc màn hình. Mặc định: tiêu đề section Không gian. */
  label?: string;
  /** "page": ảnh dọc (trang menu) hiện trọn vẹn theo chiều cao màn hình. */
  variant?: "photo" | "page";
  /** Tỉ lệ khung trang khi variant = "page", ví dụ "607 / 862". */
  pageRatio?: string;
}

/** Xem ảnh lớn bằng <dialog>: giữ focus bên trong, Esc để đóng, phím mũi tên để chuyển ảnh. */
export function Lightbox({ images, index, onIndexChange, label, variant = "photo", pageRatio = "3 / 4" }: LightboxProps) {
  const { ui, tr } = usePage();
  const ref = useRef<HTMLDialogElement>(null);
  const open = index !== null;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  if (images.length === 0) return null;
  const current = index !== null ? images[index] : null;
  const go = (delta: number) => {
    if (index === null) return;
    onIndexChange((index + delta + images.length) % images.length);
  };

  return (
    <dialog
      ref={ref}
      aria-label={label ?? ui.space.title}
      onClose={() => onIndexChange(null)}
      onClick={(e) => {
        // Bấm vào vùng trống quanh ảnh (không phải ảnh/nút) thì đóng.
        if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.backdrop !== undefined) {
          ref.current?.close();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="m-auto h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-on-primary backdrop:backdrop-blur-sm"
    >
      <div data-backdrop="" className="flex h-full flex-col items-center justify-center gap-4 p-4 md:p-10">
        <div className="flex w-full max-w-5xl items-center justify-between">
          <p className="text-sm text-on-primary/85" aria-live="polite">
            {index !== null &&
              (variant === "page"
                ? fill(ui.menu.book.page, { page: index + 1, total: images.length })
                : fill(ui.space.counter, { n: index + 1, total: images.length }))}
          </p>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={ui.space.close}
            className="flex size-11 items-center justify-center rounded-pill bg-on-primary/10 hover:bg-on-primary/20"
          >
            <CloseIcon />
          </button>
        </div>

        <div data-backdrop="" className="relative w-full max-w-5xl">
          <AnimatePresence mode="wait" initial={false}>
            {current && (
              <m.figure
                key={current.id}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-photo"
              >
                {variant === "page" ? (
                  <div className="mx-auto h-[78dvh] max-w-full" style={{ aspectRatio: pageRatio }}>
                    <Img name={current.src} alt={tr(current.alt)} sizes="(min-width: 768px) 60vh, 100vw" fit="contain" />
                  </div>
                ) : (
                  <div className="max-h-[75dvh]">
                    <Img name={current.src} alt={tr(current.alt)} ratio="3 / 2" sizes="(min-width: 1024px) 1024px, 100vw" />
                  </div>
                )}
                <figcaption className="pt-3 text-sm text-on-primary/85">{tr(current.alt)}</figcaption>
              </m.figure>
            )}
          </AnimatePresence>
        </div>

        {images.length > 1 && (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={ui.space.prev}
              className="flex size-11 items-center justify-center rounded-pill bg-on-primary/10 hover:bg-on-primary/20"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={ui.space.next}
              className="flex size-11 items-center justify-center rounded-pill bg-on-primary/10 hover:bg-on-primary/20"
            >
              <ChevronRightIcon />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
