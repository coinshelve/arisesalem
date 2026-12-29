import type { NextConfig } from "next";

/**
 * Old static pages on arisesalem.com mapped to their new homes, so bookmarks,
 * search results and printed links keep working after the domain moves.
 */
const legacyRedirects: Array<[string, string]> = [
  ["/index.html", "/"],
  ["/about.html", "/about"],
  ["/mgmt-team.html", "/about#leadership"],
  ["/class-wise.html", "/academics/curriculum"],
  ["/prekg-kg2.html", "/academics/early-years"],
  ["/grade1-5.html", "/academics/primary"],
  ["/grade6-10.html", "/academics/secondary"],
  ["/grade11-12.html", "/academics/senior-secondary"],
  ["/neet-jee.html", "/academics/senior-secondary#neet-jee"],
  ["/campus-life.html", "/campus"],
  ["/life-arise.html", "/life-at-arise"],
  ["/gallery.html", "/gallery"],
  ["/public-disclosure.html", "/resources/mandatory-public-disclosure"],
  ["/contact.html", "/contact"],
  ["/application-form.html", "/admissions/enquiry"],
];

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The stylesheet is small; putting it in the page saves a render-blocking request on slow phones.
  experimental: { inlineCss: true },
  async redirects() {
    return legacyRedirects.map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Image variants carry a content hash in their file name, so they can be cached for a year.
        source: "/media/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The admin panel is for the school office: never indexed, never stored by a browser or a proxy.
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        // Keep *.vercel.app copies out of search results so they never compete with the school domain.
        source: "/:path*",
        has: [{ type: "host", value: "(?<subdomain>.+)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};

export default nextConfig;
