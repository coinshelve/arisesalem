import { Photo } from "@/components/Photo";
import type { PostPhoto } from "@/lib/blog";
import { findPicture } from "@/lib/media";
import { uploadHref, uploadSet } from "@/lib/settings";

/** A photograph in a post: one of the school's own on this site, or one uploaded in the admin panel. */
export function PostPicture({
  photo,
  sizes,
  className,
  alt,
  priority = false,
}: {
  photo: PostPhoto;
  sizes: string;
  className?: string;
  /** In place of its own description: empty where the title beside it says the same */
  alt?: string;
  priority?: boolean;
}) {
  if (photo.from === "library") {
    const image = findPicture(photo.id);
    return image && <Photo image={image} sizes={sizes} className={className} alt={alt} priority={priority} reveal={false} />;
  }
  const { upload } = photo;
  return (
    <span className={className ? `photo ${className}` : "photo"}>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed when it was uploaded */}
      <img
        src={uploadHref(upload)}
        srcSet={uploadSet(upload)}
        sizes={sizes}
        alt={alt ?? photo.alt}
        width={upload.width}
        height={upload.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "sync" : "async"}
      />
    </span>
  );
}
