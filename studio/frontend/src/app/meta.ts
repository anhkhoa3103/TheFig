import type { MetaDescriptor, MetaFunction } from "react-router";
import { resolveImage } from "~/lib/images";
import { LOCALE, pathForLang, t } from "~/lib/i18n";
import { SITE_URL } from "~/lib/site";
import { LANGS } from "~/lib/types";
import type { CafeLoaderData } from "./loader";

const abs = (path: string) => `${SITE_URL}${path}`;

/** Tiêu đề, mô tả, Open Graph và hreflang theo ngôn ngữ. */
export const cafeMeta: MetaFunction = ({ loaderData }) => {
  const data = loaderData as CafeLoaderData | undefined;
  if (!data) return [{ title: "The Fig Cafe" }];
  const { cafe, lang } = data;
  const title = t(cafe.seo.title, lang);
  const description = t(cafe.seo.description, lang);
  const ogImage = resolveImage(cafe.seo.ogImage)?.src ?? cafe.seo.ogImage;

  const alternates: MetaDescriptor[] = LANGS.map((l) => ({
    tagName: "link",
    rel: "alternate",
    hrefLang: l,
    href: abs(pathForLang(l)),
  }));

  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: abs(pathForLang(lang)) },
    ...alternates,
    { tagName: "link", rel: "alternate", hrefLang: "x-default", href: abs(pathForLang("vi")) },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: cafe.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:locale", content: LOCALE[lang].replace("-", "_") },
    { property: "og:image", content: ogImage.startsWith("http") ? ogImage : abs(ogImage) },
    { name: "twitter:card", content: "summary_large_image" },
  ];
};
