import { useMemo } from "react";
import { theme } from "~/clients/active";
import { FacebookIcon } from "~/components/Icons";
import { Img } from "~/components/Img";
import { usePage } from "~/components/PageContext";
import { Reveal } from "~/components/Reveal";
import { SectionHeading } from "~/components/SectionHeading";
import { menuHighlights } from "~/lib/data";
import { priceLabel } from "~/lib/format";

interface NewItemsProps {
  onOpenMenu: (categoryId: string) => void;
}

/**
 * Món nổi bật, ảnh lớn: món mới (nhãn "new"); chưa có món mới thì hiện món đặc trưng ("signature").
 * Không có cả hai thì ẩn section.
 */
export function NewItems({ onOpenMenu }: NewItemsProps) {
  const { cafe, ui, tr } = usePage();
  const highlights = useMemo(() => menuHighlights(cafe.menuCategories), [cafe.menuCategories]);
  if (!highlights) return null;
  const { kind, items } = highlights;
  const title = kind === "new" ? ui.newItems.title : ui.newItems.signatureTitle;
  const eyebrow = kind === "new" ? ui.newItems.eyebrow : ui.newItems.signatureEyebrow;
  const badge = ui.menu.tags[kind];

  return (
    <section id="new" aria-labelledby="new-title" className="cv-auto section overflow-hidden">
      <div className="container-soft">
        <SectionHeading
          id="new-title"
          title={title}
          eyebrow={eyebrow}
          aside={
            <a
              href={cafe.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link inline-flex items-center gap-2 text-sm text-muted"
            >
              <FacebookIcon size={18} />
              {ui.newItems.more} ↗
            </a>
          }
        />

        <ul
          className={`no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0 ${
            items.length >= 4 ? "md:grid-cols-4" : items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"
          }`}
        >
          {items.map(({ item, categoryId }, i) => {
            const name = tr(item.name);
            return (
              <li key={item.id} className="w-[72%] shrink-0 snap-center sm:w-[45%] md:w-auto">
                <Reveal delay={i * theme.motion.stagger} className="h-full">
                  {/* Nút nằm trong tiêu đề, lớp ::after phủ cả thẻ để bấm chỗ nào cũng được. */}
                  <article className="group relative flex h-full flex-col">
                    <div className="relative aspect-square w-full overflow-hidden rounded-photo bg-paper">
                      <div className="h-full transition-transform duration-[var(--m-fade)] ease-soft group-hover:scale-[1.03]">
                        <Img name={item.image} alt={name} sizes="(min-width: 768px) 25vw, 72vw" fit="contain" />
                      </div>
                      <span className="absolute left-3 top-3 rounded-pill bg-background/90 px-2.5 py-0.5 text-[0.7rem] font-medium uppercase tracking-[0.15em] text-primary-hover">
                        {badge}
                      </span>
                    </div>
                    <div className="mt-4 flex w-full flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                      <h3 className="t-h3 transition-colors duration-[var(--m-ui)] group-hover:text-primary-hover">
                        <button
                          type="button"
                          onClick={() => onOpenMenu(categoryId)}
                          aria-describedby={`new-hint-${item.id}`}
                          className="text-left after:absolute after:inset-0 after:z-10 after:rounded-photo focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-current focus-visible:after:outline"
                        >
                          {name}
                        </button>
                      </h3>
                      <p className="t-label shrink-0 text-primary">{priceLabel(item.price, ui.menu.priceTbd)}</p>
                    </div>
                    {item.description && <p className="mt-1 text-sm text-muted">{tr(item.description)}</p>}
                    <span id={`new-hint-${item.id}`} className="sr-only">
                      {ui.newItems.seeInMenu}
                    </span>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
