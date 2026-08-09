import type { MetadataRoute } from "next";
import { absoluteUrl, ALLOW_INDEXING } from "@/lib/site";

// `output: "export"` requires metadata routes to opt into static generation.
export const dynamic = "force-static";

// Emitted to /robots.txt at build time.
//
// Demo and preview deploys disallow everything. This site reproduces a real
// school's name, address, phone number and review rating, so an indexable copy
// would compete with troymartialarts.net for its own search terms. Production
// opts in by setting NEXT_PUBLIC_ALLOW_INDEXING=true.
export default function robots(): MetadataRoute.Robots {
  if (!ALLOW_INDEXING) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: "/portal/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
