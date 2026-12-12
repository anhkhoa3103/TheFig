import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { useLoaderData } from "react-router";
import { MobileActionBar } from "~/components/MobileActionBar";
import { PageProvider, usePage } from "~/components/PageContext";
import { Events } from "~/sections/Events";
import { Experience } from "~/sections/Experience";
import { Footer } from "~/sections/Footer";
import { Header } from "~/sections/Header";
import { Hero } from "~/sections/Hero";
import { Menu, menuChipId, type MenuTarget } from "~/sections/Menu";
import { NewItems } from "~/sections/NewItems";
import { Space } from "~/sections/Space";
import { Visit } from "~/sections/Visit";
import type { CafeLoaderData } from "./loader";

export function CafePage() {
  const data = useLoaderData() as CafeLoaderData;

  // Đánh dấu đã hydrate: tắt cơ chế dự phòng hiện nội dung của hiệu ứng reveal.
  useEffect(() => {
    document.documentElement.classList.add("hydrated");
  }, []);

  return (
    <PageProvider data={data}>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <PageBody />
        </MotionConfig>
      </LazyMotion>
    </PageProvider>
  );
}

function PageBody() {
  const { ui } = usePage();
  const [menuTarget, setMenuTarget] = useState<MenuTarget | null>(null);

  const openMenu = useCallback((categoryId: string) => {
    setMenuTarget((prev) => ({ id: categoryId, seq: (prev?.seq ?? 0) + 1 }));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("menu")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    document.getElementById(menuChipId(categoryId))?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-pill bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {ui.skipToContent}
      </a>
      <Header />
      <main id="main">
        {/* 01 Bước vào */}
        <Hero />
        <NewItems onOpenMenu={openMenu} />
        {/* 02 Không gian */}
        <Space />
        {/* 03 Trải nghiệm */}
        <Experience onOpenMenu={openMenu} />
        <Menu target={menuTarget} />
        {/* 04 Sự kiện */}
        <Events />
        {/* 05 Ghé quán */}
        <Visit />
      </main>
      <Footer />
      <MobileActionBar />
      <div aria-hidden="true" className="film-grain" />
    </>
  );
}
