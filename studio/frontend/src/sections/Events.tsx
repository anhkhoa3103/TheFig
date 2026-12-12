import { Img } from "~/components/Img";
import { usePage } from "~/components/PageContext";
import { Reveal } from "~/components/Reveal";
import { LeafDivider, SectionHeading } from "~/components/SectionHeading";
import { useNowMinute } from "~/lib/hooks";
import { formatDateRange } from "~/lib/format";
import { upcomingEvents } from "~/lib/time";

export function Events() {
  const { cafe, ui, tr, lang, builtAt } = usePage();
  // Lúc prerender/hydrate dùng ngày build để HTML khớp nhau; sau đó dùng ngày thật.
  const now = useNowMinute() ?? new Date(builtAt);
  const events = upcomingEvents(cafe.events, now);
  if (events.length === 0) return null;

  return (
    <section id="events" aria-labelledby="events-title" className="cv-auto section chapter bg-surface">
      <LeafDivider className="-mt-[calc(var(--s-chapter)/2)] mb-[calc(var(--s-chapter)/2)]" />
      <div className="container-soft">
        <SectionHeading id="events-title" title={ui.events.title} chapter="events" />
        <ul className="grid gap-10">
          {events.map((event) => (
            <li key={event.id}>
              <Reveal>
                <article className="grid-12 items-center gap-y-8">
                  <div className="col-span-12 overflow-hidden rounded-photo md:col-span-7">
                    <Img name={event.image} alt={tr(event.title)} ratio="4 / 3" sizes="(min-width: 768px) 50vw, 100vw" />
                  </div>
                  <div className="col-span-12 md:col-span-4 md:col-start-9">
                    <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="text-xs font-medium uppercase tracking-[0.15em] text-primary-hover">
                        {event.ongoing ? ui.events.ongoing : ui.events.upcoming}
                      </span>
                      <time dateTime={event.startDate} className="text-muted">
                        {formatDateRange(event.startDate, event.endDate, lang)}
                      </time>
                    </p>
                    <h3 className="t-lead text-primary">{tr(event.title)}</h3>
                    <p className="measure mt-4 text-muted">{tr(event.description)}</p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
