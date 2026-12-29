import type { MetadataRoute } from "next";
import { stages } from "@/content/academics";
import { gallery } from "@/content/gallery";
import { absolute } from "@/lib/seo";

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

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({ url: absolute(route) }));
}
