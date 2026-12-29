import type { Metadata } from "next";
import { school } from "@/content/school";
import { socialImage, type SocialKey } from "@/lib/media";

/** The picture a shared link shows. Its address starts with / and is made whole from `liveUrl`. */
export type ShareImage = { url: string; width: number; height: number; alt: string };

/** The address the school's website is meant to live at. Used for canonical links. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://arisesalem.com").replace(/\/+$/, "");

/**
 * Where the website can be opened today: its Vercel address until the school's own domain is moved
 * to it. Everything that is sent on or fetched uses this one, so a shared link always opens.
 */
export const liveUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : siteUrl;

export const absolute = (path: string) => (path === "/" ? `${siteUrl}/` : `${siteUrl}${path}`);

export const schoolId = `${siteUrl}/#school`;
export const websiteId = `${siteUrl}/#website`;

export function pageMetadata({
  title,
  description,
  path,
  social = "home",
  image,
  article,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  social?: SocialKey;
  /** In place of one of the ready-made sharing pictures */
  image?: ShareImage;
  /** For a blog post: the day it carries and when it last changed */
  article?: { published: string; modified: string };
  absoluteTitle?: boolean;
}): Metadata {
  const shown = image ?? { url: socialImage(social), width: 1200, height: 630, alt: school.name };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: absolute(path) },
    openGraph: {
      ...(article ? { type: "article" as const, publishedTime: article.published, modifiedTime: article.modified } : { type: "website" as const }),
      locale: "en_IN",
      siteName: school.name,
      url: `${liveUrl}${path}`,
      title,
      description,
      images: [shown],
    },
    twitter: { card: "summary_large_image", title, description, images: [shown.url] },
  };
}
