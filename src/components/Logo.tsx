/** The school's logo: only resized, never redrawn or recoloured. Always shown on white. */
export function Logo({ alt, sizes, lazy, className }: { alt: string; sizes: string; lazy?: boolean; className?: string }) {
  return (
    <picture className={className}>
      <source type="image/webp" srcSet="/brand/arise-logo-420.webp 420w, /brand/arise-logo.webp 700w" sizes={sizes} />
      <img src="/brand/arise-logo.png" alt={alt} width={700} height={200} loading={lazy ? "lazy" : undefined} />
    </picture>
  );
}
