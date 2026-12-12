import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from "react-router";
import type { ReactNode } from "react";
import { theme } from "~/clients/active";
import { langFromPath } from "~/lib/i18n";
import { themeToCss } from "~/lib/theme";
import "./app.css";

const themeCss = themeToCss(theme);
// Gắn class "js" trước khi vẽ để hiệu ứng hiện dần không làm nháy nội dung.
const bootScript = `document.documentElement.classList.add("js")`;

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        {/* Bản demo riêng: không cho công cụ tìm kiếm lập chỉ mục */}
        <meta name="robots" content="noindex, nofollow" />
        <meta name="theme-color" content={theme.colors.primary} />
        <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        {theme.preloadFonts?.map((href) => (
          <link key={href} rel="preload" as="font" type="font/woff2" href={href} crossOrigin="anonymous" />
        ))}
        {theme.langStylesheets?.[lang]?.map((href) => <link key={href} rel="stylesheet" href={href} />)}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: { error: unknown }) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="container-soft flex min-h-svh flex-col items-start justify-center gap-4">
      <h1 className="text-4xl">{notFound ? "404" : "Có lỗi xảy ra"}</h1>
      <p className="text-muted">{notFound ? "Không tìm thấy trang." : "Vui lòng tải lại trang."}</p>
      <a className="btn btn-primary" href="/">
        The Fig Cafe
      </a>
    </main>
  );
}
