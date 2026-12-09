import type { Metadata } from "next";
import { school } from "@/content/school";
import { socialImage, type SocialKey } from "@/lib/media";

/** The address the school's website is meant to live at. Used for canonical links. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://arisesalem.com").replace(/\/+$/, "");

/** Where social sharing images can be fetched from today, which may be a Vercel address. */
export const assetUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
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
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  social?: SocialKey;
  absoluteTitle?: boolean;
}): Metadata {
  const image = { url: socialImage(social), width: 1200, height: 630, alt: school.name };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: absolute(path) },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: school.name,
      url: absolute(path),
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
