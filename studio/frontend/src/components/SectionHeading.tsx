import type { ReactNode } from "react";
import type { ChapterKey } from "~/lib/types";
import { LeafIcon } from "./Icons";
import { usePage } from "./PageContext";
import { Reveal } from "./Reveal";

const CHAPTER_ORDER: ChapterKey[] = ["enter", "space", "experience", "events", "visit"];

/** "02 · Không gian": số chương + nhãn (lấy từ dữ liệu quán, thiếu thì dùng nhãn mặc định). */
export function useChapterLabel(key: ChapterKey): string {
  const { cafe, ui, tr } = usePage();
  const n = String(CHAPTER_ORDER.indexOf(key) + 1).padStart(2, "0");
  const custom = cafe.chapters?.[key];
  return `${n} · ${custom ? tr(custom) : ui.chapters[key]}`;
}

interface SectionHeadingProps {
  id: string;
  title: string;
  /** Mở một chương: hiện nhãn chương (có vạch đỏ son). */
  chapter?: ChapterKey;
  /** Nhãn phụ khi không mở chương (không có vạch đỏ son). */
  eyebrow?: string;
  /** Nội dung đặt cạnh tiêu đề (ví dụ link phụ). */
  aside?: ReactNode;
}

/** Tiêu đề section: khối chữ đặt lệch (bắt đầu từ cột 2 trên màn hình lớn), không căn giữa. */
export function SectionHeading({ id, title, chapter, eyebrow, aside }: SectionHeadingProps) {
  const chapterLabel = useChapterLabel(chapter ?? "enter");
  return (
    <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-16 md:pl-[calc(100%/12)]">
      <div className="max-w-[40rem]">
        {chapter ? (
          <p className="eyebrow mb-5">{chapterLabel}</p>
        ) : (
          eyebrow && <p className="eyebrow eyebrow-plain mb-5">{eyebrow}</p>
        )}
        <h2 id={id} className="t-h2 text-primary">
          {title}
        </h2>
      </div>
      {aside}
    </Reveal>
  );
}

/** Đường phân cách giữa hai chương: một lá sung nét mảnh giữa hai đường kẻ. */
export function LeafDivider({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`container-soft ${className}`}>
      <div className="leaf-divider">
        <LeafIcon size={20} />
      </div>
    </div>
  );
}
