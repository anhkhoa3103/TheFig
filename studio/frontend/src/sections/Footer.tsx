import { FacebookIcon, InstagramIcon, MailIcon } from "~/components/Icons";
import { LogoMark } from "~/components/LogoMark";
import { usePage } from "~/components/PageContext";
import { zonedNow } from "~/lib/time";

export function Footer() {
  const { cafe, ui, tr, builtAt } = usePage();
  const year = zonedNow(new Date(builtAt)).date.slice(0, 4);

  return (
    <footer className="bg-primary pb-28 pt-20 text-on-primary md:pb-20">
      <div className="container-soft grid gap-10 md:grid-cols-3 md:items-end">
        <div>
          <p className="t-h3 flex items-center gap-3 font-heading">
            <LogoMark className="size-12" />
            {cafe.name}
          </p>
          <address className="mt-3 not-italic text-primary-soft">
            {tr(cafe.address)}
            {cafe.email && (
              <a
                href={`mailto:${cafe.email}`}
                className="link mt-2 flex w-fit items-center gap-2 hover:text-on-primary"
              >
                <MailIcon size={18} />
                {cafe.email}
              </a>
            )}
          </address>
        </div>
        <nav aria-label={ui.footer.follow}>
          <p className="eyebrow eyebrow-plain mb-3 text-primary-soft">{ui.footer.follow}</p>
          <ul className="flex flex-wrap gap-3">
            <li>
              <a
                href={cafe.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-pill border border-on-primary/40 px-4 py-2.5 transition-colors duration-[var(--m-ui)] hover:bg-on-primary/10"
              >
                <FacebookIcon size={18} />
                Facebook
              </a>
            </li>
            {cafe.instagramUrl && (
              <li>
                <a
                  href={cafe.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-pill border border-on-primary/40 px-4 py-2.5 transition-colors duration-[var(--m-ui)] hover:bg-on-primary/10"
                >
                  <InstagramIcon size={18} />
                  Instagram
                </a>
              </li>
            )}
          </ul>
        </nav>
        <div className="text-sm text-primary-soft md:text-right">
          <p>
            © {year} {cafe.name}
          </p>
          <p className="mt-1">{ui.footer.demo}</p>
        </div>
      </div>
    </footer>
  );
}
