import { useState } from "react";
import { ChatIcon, PhoneIcon, PinIcon } from "~/components/Icons";
import { usePage } from "~/components/PageContext";
import { ReservationForm } from "~/components/ReservationForm";
import { Reveal } from "~/components/Reveal";
import { LeafDivider, SectionHeading } from "~/components/SectionHeading";
import { telUrl, zaloUrl } from "~/lib/contact";
import { useNearViewport, useNowMinute } from "~/lib/hooks";
import { fill } from "~/lib/i18n";
import { isOpenAt, zonedNow } from "~/lib/time";

export function Visit() {
  const { cafe, ui, tr } = usePage();
  const now = useNowMinute(); // null lúc prerender: chưa hiện trạng thái mở cửa
  const today = now ? zonedNow(now).dayOfWeek : null;
  const open = now ? isOpenAt(cafe.openingHours, now) : null;
  const [mapRef, mapNear] = useNearViewport<HTMLDivElement>("400px");
  const [formOpen, setFormOpen] = useState(false);

  // Thứ Hai → Chủ nhật
  const hours = [...cafe.openingHours].sort((a, b) => ((a.dayOfWeek + 6) % 7) - ((b.dayOfWeek + 6) % 7));

  return (
    <section id="visit" aria-labelledby="visit-title" className="cv-auto section chapter">
      <LeafDivider className="-mt-[calc(var(--s-chapter)/2)] mb-[calc(var(--s-chapter)/2)]" />
      <div className="container-soft grid gap-12 lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-5">
          <SectionHeading id="visit-title" title={ui.visit.title} chapter="visit" />
          <Reveal>
            <p className="flex gap-3 text-lg">
              <PinIcon className="mt-1 shrink-0 text-primary-hover" />
              <span>{tr(cafe.address)}</span>
            </p>

            <div className="mt-10">
              <div className="mb-4 flex items-center justify-between gap-4">
                <h3 className="t-h3 text-primary">{ui.visit.hours}</h3>
                <p aria-live="polite" className="min-h-7 text-sm">
                  {open !== null && (
                    <span
                      className={`inline-flex items-center gap-2 rounded-pill px-3 py-1 font-medium ${
                        open ? "bg-primary-soft text-primary" : "bg-surface text-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-2 rounded-full ${open ? "bg-primary-hover" : "bg-muted"}`}
                      />
                      {open ? ui.visit.openNow : ui.visit.closedNow}
                    </span>
                  )}
                </p>
              </div>
              <table className="w-full text-sm tabular-nums">
                <caption className="sr-only">{ui.visit.hours}</caption>
                <tbody>
                  {hours.map((h) => {
                    const isToday = h.dayOfWeek === today;
                    return (
                      <tr
                        key={h.dayOfWeek}
                        aria-current={isToday ? "date" : undefined}
                        className={`border-b border-line ${isToday ? "font-medium text-primary" : ""}`}
                      >
                        <th scope="row" className="py-2.5 text-left font-[inherit]">
                          {ui.visit.days[h.dayOfWeek]}
                          {isToday && (
                            <span className="ml-2 text-xs uppercase tracking-[0.15em] text-primary-hover">
                              {ui.visit.today}
                            </span>
                          )}
                        </th>
                        <td className="py-2.5 text-right tabular-nums">
                          {h.open} – {h.close}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-10 flex flex-wrap gap-3">
              <a href={telUrl(cafe.phone)} className="btn btn-primary">
                <PhoneIcon size={18} />
                {ui.visit.call}
              </a>
              {cafe.zalo && (
                <a href={zaloUrl(cafe.zalo)} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                  <ChatIcon size={18} />
                  {ui.visit.zalo}
                </a>
              )}
              <a href={cafe.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                <PinIcon size={18} />
                {ui.visit.directions}
              </a>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              aria-haspopup="dialog"
              className="btn btn-secondary mt-4 w-full sm:w-auto"
            >
              {ui.visit.reserve}
            </button>
          </Reveal>
        </div>

        <Reveal className="lg:col-span-6 lg:col-start-7">
          <div
            ref={mapRef}
            className="relative aspect-[4/5] overflow-hidden rounded-card bg-surface sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[32rem]"
          >
            {mapNear ? (
              <iframe
                title={fill(ui.visit.mapTitle, { name: cafe.name })}
                src={cafe.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full border-0"
                allowFullScreen
              />
            ) : (
              <p className="absolute inset-0 flex items-center justify-center text-sm text-muted">
                {ui.visit.mapLoading}
              </p>
            )}
          </div>
        </Reveal>
      </div>

      <ReservationForm open={formOpen} onClose={() => setFormOpen(false)} />
    </section>
  );
}
