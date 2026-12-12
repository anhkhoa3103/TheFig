import { useMemo, useState } from "react";
import { theme } from "~/clients/active";
import { Img } from "~/components/Img";
import { Lightbox } from "~/components/Lightbox";
import { usePage } from "~/components/PageContext";
import { Reveal } from "~/components/Reveal";
import { LeafDivider, SectionHeading } from "~/components/SectionHeading";
import { panelId, TabList, tabId } from "~/components/TabList";
import { GALLERY_AREAS, sortByOrder } from "~/lib/data";
import type { GalleryArea } from "~/lib/types";

const PREFIX = "space";

export function Space() {
  const { cafe, ui, tr } = usePage();
  const byArea = useMemo(() => {
    const sorted = sortByOrder(cafe.gallery);
    return GALLERY_AREAS.map((area) => ({ area, images: sorted.filter((g) => g.area === area) })).filter(
      (g) => g.images.length > 0,
    );
  }, [cafe.gallery]);

  const [area, setArea] = useState<GalleryArea>(byArea[0]?.area ?? "ground");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const activeImages = byArea.find((g) => g.area === area)?.images ?? [];

  if (byArea.length === 0) return null;

  return (
    <section id="space" aria-labelledby="space-title" className="cv-auto section chapter overflow-hidden bg-surface">
      <LeafDivider className="-mt-[calc(var(--s-chapter)/2)] mb-[calc(var(--s-chapter)/2)]" />
      <div className="container-soft">
        <SectionHeading id="space-title" title={ui.space.title} chapter="space" />
        <Reveal className="md:pl-[calc(100%/12)]">
          <p className="t-quote measure mb-12 text-muted">{tr(cafe.story)}</p>
        </Reveal>
        <TabList
          items={byArea.map((g) => ({ id: g.area, label: ui.space.areas[g.area] }))}
          value={area}
          onChange={(id) => setArea(id as GalleryArea)}
          label={ui.space.areasLabel}
          idPrefix={PREFIX}
          className="mb-8 md:pl-[calc(100%/12)]"
        />
      </div>

      {/* Mọi khu đều có trong HTML (để Google đọc được), chỉ hiện khu đang chọn. */}
      {byArea.map((g) => (
        <div
          key={g.area}
          role="tabpanel"
          id={panelId(PREFIX, g.area)}
          aria-labelledby={tabId(PREFIX, g.area)}
          hidden={g.area !== area}
          className="container-soft"
        >
          <ul className="tab-fade no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-12 md:gap-4 md:overflow-visible md:px-0">
            {g.images.map((img, i) => (
              <li
                key={img.id}
                className={`aspect-[4/5] w-[82%] shrink-0 snap-center md:w-auto ${
                  i % 4 === 0
                    ? "md:col-span-7 md:row-span-2 md:aspect-auto"
                    : i % 4 === 3
                      ? "md:col-span-12 md:aspect-[21/9]"
                      : "md:col-span-5 md:aspect-[4/3]"
                }`}
              >
                <Reveal delay={(i % 4) * theme.motion.stagger} className="h-full">
                  <button
                    type="button"
                    onClick={() => setLightbox(i)}
                    aria-label={`${ui.space.open}: ${tr(img.alt)}`}
                    className="group block h-full w-full overflow-hidden rounded-photo"
                  >
                    <div className="h-full transition-transform duration-[var(--m-fade)] ease-soft group-hover:scale-[1.02]">
                      <Img
                        name={img.src}
                        alt={tr(img.alt)}
                        sizes="(min-width: 768px) 60vw, 82vw"
                      />
                    </div>
                  </button>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <Lightbox images={activeImages} index={lightbox} onIndexChange={setLightbox} />
    </section>
  );
}
