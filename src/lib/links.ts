/**
 * Every link that leaves the school's website opens in a new tab and is marked nofollow.
 * scripts/test-site.mjs checks this on every page.
 */
export const external = { target: "_blank", rel: "nofollow noopener" } as const;

/** A file on this website, such as a PDF, opened in a new tab. */
export const newTab = { target: "_blank", rel: "noopener" } as const;

/** True for an address on another website. */
export const isExternal = (href: string) => /^https?:\/\//i.test(href);

/** New-tab attributes for a link that may point here or elsewhere (disclosure documents, for example). */
export const newTabFor = (href: string) => (isExternal(href) ? external : newTab);
