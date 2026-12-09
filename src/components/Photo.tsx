import type { HTMLAttributes } from "react";
import type { Picture } from "@/lib/media";

type PhotoProps = Omit<HTMLAttributes<HTMLPictureElement>, "children"> & {
  image: Picture;
  /** How wide the photograph is rendered, so the browser can pick a file. */
  sizes: string;
  alt?: string;
  /** Set for the one photograph that is visible first on a page. */
  priority?: boolean;
  /** Load now rather than when near the screen, for photographs that wait hidden behind others. */
  eager?: boolean;
  /**
   * Whether the photograph opens into view as it scrolls in. On by default for every
   * photograph except the priority one; turn it off where a parent animates instead.
   */
  reveal?: boolean;
};

/**
 * Photographs are resized and encoded at build time (AVIF with a WebP fallback),
 * so a plain <picture> element is used instead of runtime image optimisation.
 */
export function Photo({
  image,
  sizes,
  alt,
  priority = false,
  eager = false,
  reveal = !priority,
  className,
  style,
  ...rest
}: PhotoProps) {
  return (
    <picture
      {...rest}
      className={className ? `photo ${className}` : "photo"}
      style={{ backgroundColor: image.color, ...style }}
      data-reveal={reveal ? "photo" : undefined}
      data-priority={priority ? "" : undefined}
      // The motion script marks the element once it has been revealed, sometimes before hydration.
      suppressHydrationWarning={reveal || undefined}
    >
      <source type="image/avif" srcSet={image.avif} sizes={sizes} />
      <source type="image/webp" srcSet={image.webp} sizes={sizes} />
      <img
        src={image.src}
        alt={alt ?? image.alt}
        width={image.width}
        height={image.height}
        loading={priority || eager ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "sync" : "async"}
        style={{ objectPosition: image.focus }}
      />
    </picture>
  );
}
