import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PageProvider } from "~/components/PageContext";
import { loadCafe } from "~/lib/data";
import type { Cafe } from "~/lib/types";
import { Footer } from "./Footer";

const render = (cafe: Cafe) =>
  renderToStaticMarkup(
    createElement(PageProvider, {
      data: { cafe, lang: "vi", builtAt: Date.UTC(2026, 11, 12) },
      children: createElement(Footer),
    }),
  );

describe("Footer", () => {
  it("hiện email (mailto), Facebook và Instagram của The Fig", async () => {
    const cafe = await loadCafe("the-fig");
    const html = render(cafe);
    expect(html).toContain('href="mailto:thefigcafevn@gmail.com"');
    expect(html).toContain('href="https://www.facebook.com/TheFIGcafePMH/"');
    expect(html).toContain('href="https://www.instagram.com/thefig.cafe/"');
    expect(html).not.toContain("fbclid");
  });

  it("không có email, Instagram thì ẩn hai mục đó", async () => {
    const cafe = await loadCafe("the-fig");
    const html = render({ ...cafe, email: undefined, instagramUrl: undefined });
    expect(html).not.toContain("mailto:");
    expect(html).not.toContain("instagram.com");
    expect(html).toContain("facebook.com");
  });
});
