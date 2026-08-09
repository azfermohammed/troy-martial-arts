import type { MetadataRoute } from "next";
import { absoluteUrl, PUBLIC_ROUTES } from "@/lib/site";

// `output: "export"` requires metadata routes to opt into static generation.
export const dynamic = "force-static";

// Emitted to /sitemap.xml at build time. The portal is intentionally excluded:
// it's behind a login and has nothing for a crawler to index.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_ROUTES.map(({ path, priority, changeFrequency }) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency,
    priority,
  }));
}
