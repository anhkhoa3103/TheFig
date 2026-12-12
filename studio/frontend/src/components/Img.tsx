import { resolveImage } from "~/lib/images";
import { usePage } from "./PageContext";
import { LeafIcon } from "./Icons";

interface ImgProps {
  name: string | undefined;
  alt: string;
  /** Tỉ lệ khung, ví dụ "4 / 3". Bỏ trống thì ảnh lấp đầy khung cha. */
  ratio?: string;
  sizes: string;
  className?: string;
  /** Ảnh đầu trang: tải ngay, ưu tiên cao. */
  priority?: boolean;
  /** Nền tối (placeholder chữ sáng). */
  dark?: boolean;
  /** Vị trí nhãn placeholder. */
  labelAt?: "top" | "bottom";
  /** Khung nhỏ (ảnh món): placeholder không ghi chữ. */
  compact?: boolean;
  /** "contain": giữ nguyên cả ảnh (ảnh món nền trắng). */
  fit?: "cover" | "contain";
}

/**
 * Ảnh responsive (srcset WebP) với lazy-load. Khi chưa có file ảnh, hiện khối placeholder
 * theo màu theme, đúng tỉ lệ, ghi rõ ảnh cần chụp.
 */
export function Img({ name, alt, ratio, sizes, className = "", priority = false, dark = false, labelAt = "bottom", compact = false, fit = "cover" }: ImgProps) {
  const { ui } = usePage();
  const image = resolveImage(name);

  if (image) {
    return (
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes={image.srcSet ? sizes : undefined}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={`block h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"} ${className}`}
        style={ratio ? { aspectRatio: ratio } : undefined}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative flex h-full w-full overflow-hidden ${labelAt === "top" ? (dark ? "items-start pt-16" : "items-start pt-4") : "items-end"} ${
        dark ? "bg-primary text-primary-soft" : "bg-surface text-muted"
      } ${className}`}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: dark
            ? "linear-gradient(160deg, var(--c-primary-hover), var(--c-primary))"
            : "linear-gradient(160deg, var(--c-surface), var(--c-primary-soft))",
        }}
      />
      <LeafIcon
        size={compact ? 40 : 96}
        className="absolute -right-4 -top-4 opacity-15"
        style={{ color: dark ? "var(--c-on-primary)" : "var(--c-primary)" }}
      />
      {!compact && (
        <p aria-hidden="true" className="relative m-3 max-w-[90%] text-xs leading-snug">
          <span className="block text-[0.65rem] uppercase tracking-[0.2em]">{ui.image.placeholder}</span>
          <span className="font-medium">{alt}</span>
        </p>
      )}
    </div>
  );
}
