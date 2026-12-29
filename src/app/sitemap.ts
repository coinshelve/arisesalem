import type { MetadataRoute } from "next";
import { stages } from "@/content/academics";
import { gallery } from "@/content/gallery";
import { loadCards } from "@/lib/blog-store";
import { absolute } from "@/lib/seo";

// Built again every hour, so a post dated ahead joins on its day. Publishing one rebuilds it at once.
export const revalidate = 3600;

const routes = [
  "/",
  "/about",
  "/about/educational-approach",
  "/academics",
  ...stages.map((stage) => `/academics/${stage.slug}`),
  "/academics/curriculum",
  "/life-at-arise",
  "/life-at-arise/sports",
  "/life-at-arise/arts-and-culture",
  "/life-at-arise/clubs-and-skills",
  "/campus",
  "/school-day",
  "/admissions",
  "/admissions/enquiry",
  "/admissions/schedule-visit",
  "/gallery",
  ...gallery.map((group) => `/gallery/${group.slug}`),
  "/resources",
  "/resources/mandatory-public-disclosure",
  "/contact",
  "/careers",
  "/privacy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await loadCards();
  return [
    ...routes.map((route) => ({ url: absolute(route) })),
    { url: absolute("/blog"), ...(posts[0] && { lastModified: posts[0].date }) },
    ...posts.map((post) => ({ url: absolute(`/blog/${post.slug}`), lastModified: post.date })),
  ];
}
