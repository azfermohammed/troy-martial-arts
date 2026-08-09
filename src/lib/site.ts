// Deployment-level facts about where this site lives.
//
// The marketing pages are a rebuild of the live troymartialarts.net, so the
// canonical host is configurable: the production build points at the real
// domain, while preview/demo deploys point at themselves and stay out of the
// index (see ALLOW_INDEXING) so they can't compete with the real business in
// search results.

/** Canonical origin, no trailing slash. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.troymartialarts.net"
).replace(/\/+$/, "");

/** Path prefix the site is served under (GitHub Pages serves under /<repo>). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Search engines are only invited in when this is explicitly opted into.
 * Defaulting to `false` means a demo deploy never publishes a duplicate of the
 * school's real address, phone number and review rating into the index.
 */
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

/** Absolute URL for a route path, e.g. absoluteUrl("/programs"). */
export function absoluteUrl(path = "/"): string {
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${BASE_PATH}${suffix === "/" ? "/" : suffix}`;
}

/** Public routes that belong in the sitemap. The portal is deliberately absent. */
export const PUBLIC_ROUTES: {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
}[] = [
  { path: "/", priority: 1, changeFrequency: "monthly" },
  { path: "/programs", priority: 0.9, changeFrequency: "monthly" },
  { path: "/schedule", priority: 0.9, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.9, changeFrequency: "monthly" },
  { path: "/reviews", priority: 0.7, changeFrequency: "weekly" },
  { path: "/about", priority: 0.7, changeFrequency: "yearly" },
];
