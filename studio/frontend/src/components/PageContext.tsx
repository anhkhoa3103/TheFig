import { createContext, useContext, useMemo, type ReactNode } from "react";
import { t, UI, type UIStrings } from "~/lib/i18n";
import type { Cafe, Lang, Localized } from "~/lib/types";

export interface PageData {
  cafe: Cafe;
  lang: Lang;
  /** Thời điểm prerender (ms). Dùng làm "hôm nay" khi chưa hydrate để HTML khớp nhau. */
  builtAt: number;
}

interface PageContextValue extends PageData {
  ui: UIStrings;
  tr: (value: Localized) => string;
}

const Ctx = createContext<PageContextValue | null>(null);

export function PageProvider({ data, children }: { data: PageData; children: ReactNode }) {
  const value = useMemo<PageContextValue>(
    () => ({ ...data, ui: UI[data.lang], tr: (v: Localized) => t(v, data.lang) }),
    [data],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePage(): PageContextValue {
  const value = useContext(Ctx);
  if (!value) throw new Error("usePage() phải nằm trong <PageProvider>");
  return value;
}
