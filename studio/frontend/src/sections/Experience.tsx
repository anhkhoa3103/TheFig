import { theme } from "~/clients/active";
import { PowerIcon, WifiIcon } from "~/components/Icons";
import { Img } from "~/components/Img";
import { usePage } from "~/components/PageContext";
import { Reveal } from "~/components/Reveal";
import { LeafDivider, SectionHeading } from "~/components/SectionHeading";

interface ExperienceProps {
  onOpenMenu: (categoryId: string) => void;
}

/** Thẻ trải nghiệm: ảnh dọc 4:5, chữ đặt dưới ảnh (không đè lên ảnh), icon nét mảnh màu nâu gỗ. */
export function Experience({ onOpenMenu }: ExperienceProps) {
  const { cafe, ui, tr } = usePage();
  if (cafe.experienceCards.length === 0) return null;

  return (
    <section id="experience" aria-labelledby="experience-title" className="cv-auto section chapter">
      <LeafDivider className="-mt-[calc(var(--s-chapter)/2)] mb-[calc(var(--s-chapter)/2)]" />
      <div className="container-soft">
        <SectionHeading id="experience-title" title={ui.experience.title} chapter="experience" />
        <ul className="grid gap-12 md:grid-cols-3 md:gap-6">
          {cafe.experienceCards.map((card, i) => (
            <li key={card.key}>
              <Reveal delay={i * theme.motion.stagger} className="h-full">
                <article className="group relative h-full">
                  <div className="aspect-[4/5] overflow-hidden rounded-photo bg-surface">
                    <div className="h-full transition-transform duration-[var(--m-fade)] ease-soft group-hover:scale-[1.02]">
                      <Img name={card.image} alt={tr(card.title)} sizes="(min-width: 768px) 33vw, 100vw" labelAt="top" />
                    </div>
                  </div>
                  <h3 className="t-h3 mt-5 text-primary">
                    {card.menuCategoryId ? (
                      // Thẻ Drinks/Foods: nút trong tiêu đề, lớp ::after phủ cả thẻ.
                      <button
                        type="button"
                        onClick={() => onOpenMenu(card.menuCategoryId as string)}
                        aria-describedby={`exp-hint-${card.key}`}
                        className="text-left transition-colors duration-[var(--m-ui)] after:absolute after:inset-0 after:z-10 after:rounded-photo group-hover:text-primary-hover focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-current"
                      >
                        {tr(card.title)}
                      </button>
                    ) : (
                      tr(card.title)
                    )}
                  </h3>
                  <p className="mt-1 text-muted">{tr(card.line)}</p>
                  {card.icons && card.icons.length > 0 && (
                    <ul className="mt-3 flex gap-5 text-sm text-muted">
                      {card.icons.map((icon) => (
                        <li key={icon} className="flex items-center gap-1.5">
                          {icon === "wifi" ? <WifiIcon size={18} /> : <PowerIcon size={18} />}
                          <span>{icon === "wifi" ? ui.experience.wifi : ui.experience.power}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {card.menuCategoryId && (
                    <span id={`exp-hint-${card.key}`} className="sr-only">
                      {ui.experience.seeMenu}
                    </span>
                  )}
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
