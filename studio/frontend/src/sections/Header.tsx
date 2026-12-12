import { LanguageSwitcher } from "~/components/LanguageSwitcher";
import { LogoMark } from "~/components/LogoMark";
import { MusicToggle } from "~/components/MusicToggle";
import { usePage } from "~/components/PageContext";
import { useScrolledPast } from "~/lib/hooks";

export function Header() {
  const { cafe, ui } = usePage();
  const solid = useScrolledPast(0, 48);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color,box-shadow,backdrop-filter] duration-[var(--m-reveal)] ease-soft ${
        solid
          ? "bg-background/90 text-ink shadow-[0_1px_0_var(--c-line)] backdrop-blur-md"
          : "bg-transparent text-on-primary"
      }`}
    >
      <div className="container-soft flex h-16 items-center justify-between gap-3">
        <a href="#top" className="flex items-center gap-2.5 font-heading text-lg tracking-wide md:text-xl">
          <LogoMark className="size-8 md:size-9" />
          {cafe.name}
        </a>
        <nav aria-label={ui.nav.label} className="hidden md:block">
          <ul className="flex gap-8 text-sm">
            <li>
              <a className="link decoration-transparent hover:decoration-current" href="#space">
                {ui.nav.space}
              </a>
            </li>
            <li>
              <a className="link decoration-transparent hover:decoration-current" href="#menu">
                {ui.nav.menu}
              </a>
            </li>
            <li>
              <a className="link decoration-transparent hover:decoration-current" href="#visit">
                {ui.nav.visit}
              </a>
            </li>
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <MusicToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
