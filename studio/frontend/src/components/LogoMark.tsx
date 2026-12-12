import type { CSSProperties } from "react";
import { theme } from "~/clients/active";

/** Logo của quán, tô theo màu chữ hiện tại (currentColor). Chỉ để trang trí: tên quán luôn đi kèm. */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  if (!theme.logoMask) return null;
  const mask = `url("${theme.logoMask}")`;
  const style: CSSProperties = {
    maskImage: mask,
    WebkitMaskImage: mask,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
  };
  return <span aria-hidden="true" className={`inline-block shrink-0 bg-current ${className}`} style={style} />;
}
