import { m, useScroll, useTransform } from "motion/react";
import { useEffect, useState } from "react";
import { theme } from "~/clients/active";
import { Img } from "~/components/Img";
import { ArrowDownIcon, PinIcon } from "~/components/Icons";
import { usePage } from "~/components/PageContext";
import { useChapterLabel } from "~/components/SectionHeading";
import { usePrefersReducedMotion } from "~/lib/hooks";
import { resolveImage } from "~/lib/images";

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

/** Không tải video khi bật tiết kiệm dữ liệu hoặc mạng chậm. */
function connectionAllowsVideo(): boolean {
  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (!conn) return true;
  if (conn.saveData) return false;
  return !["slow-2g", "2g", "3g"].includes(conn.effectiveType ?? "");
}

export function Hero() {
  const { cafe, tr, ui } = usePage();
  const hero = cafe.hero;
  const reduced = usePrefersReducedMotion();
  const chapter = useChapterLabel("enter");
  const [showVideo, setShowVideo] = useState(false);

  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, reduced ? 0 : 1000 * theme.motion.parallax]);

  useEffect(() => {
    if (!hero?.video || reduced || !connectionAllowsVideo()) return;
    // Chờ trang tải xong để video không tranh băng thông với nội dung chính.
    const start = () => setShowVideo(true);
    if (document.readyState === "complete") {
      const id = window.setTimeout(start, 0);
      return () => window.clearTimeout(id);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [hero?.video, reduced]);

  const alt = hero ? tr(hero.alt) : cafe.name;
  const poster = resolveImage(hero?.image)?.src;

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-primary text-on-primary"
    >
      <m.div style={{ y }} className="absolute inset-0 -z-10 will-change-transform">
        <Img name={hero?.image} alt={alt} sizes="100vw" priority dark labelAt="top" />
        {showVideo && hero?.video && (
          <video
            className="absolute inset-0 h-full w-full object-cover"
            src={hero.video}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
          />
        )}
      </m.div>
      {/* Lớp phủ để chữ luôn đủ tương phản trên ảnh */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(180deg, color-mix(in srgb, var(--c-primary) 55%, transparent) 0%, color-mix(in srgb, var(--c-primary) 35%, transparent) 40%, color-mix(in srgb, var(--c-primary) 50%, transparent) 65%, color-mix(in srgb, var(--c-primary) 85%, transparent) 100%)",
        }}
      />

      {/* Hero căn giữa (style guide mục 5) */}
      <div className="container-soft flex flex-col items-center py-32 text-center">
        <p className="eyebrow eyebrow-on-dark mb-6">{chapter}</p>
        <h1 id="hero-title" className="t-display">
          {cafe.name}
        </h1>
        <p className="t-quote mt-6 max-w-xl text-primary-soft">{tr(cafe.tagline)}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a href="#menu" className="btn btn-light">
            {ui.hero.viewMenu}
          </a>
          <a href={cafe.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            <PinIcon size={18} />
            {ui.hero.directions}
          </a>
        </div>
      </div>

      <a
        href="#space"
        aria-label={ui.nav.space}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 rounded-pill p-2 text-primary-soft transition-colors duration-[var(--m-ui)] hover:text-on-primary md:block"
      >
        <ArrowDownIcon />
      </a>
    </section>
  );
}
