import { Link } from "react-router";
import { LANG_NAMES, pathForLang } from "~/lib/i18n";
import { LANGS } from "~/lib/types";
import { usePage } from "./PageContext";

export function LanguageSwitcher() {
  const { lang, ui } = usePage();
  return (
    <nav aria-label={ui.langSwitcher}>
      <ul className="flex items-center rounded-pill border border-current/30 p-0.5 text-xs font-medium">
        {LANGS.map((l) => {
          const active = l === lang;
          return (
            <li key={l}>
              <Link
                to={pathForLang(l)}
                hrefLang={l}
                lang={l}
                preventScrollReset
                aria-current={active ? "page" : undefined}
                className={`flex min-h-9 min-w-9 items-center justify-center rounded-pill px-2 transition-colors duration-[var(--m-ui)] ${
                  active ? "border border-current" : "opacity-75 hover:opacity-100"
                }`}
              >
                {LANG_NAMES[l].short}
                <span className="sr-only"> – {LANG_NAMES[l].full}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
