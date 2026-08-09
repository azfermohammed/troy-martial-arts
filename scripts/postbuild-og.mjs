// Static export writes the generated Open Graph image to `out/opengraph-image`
// with no file extension, while the injected meta tag points at
// `/opengraph-image.png`. On a plain static host (GitHub Pages) that URL 404s,
// so every shared link renders without a preview image.
//
// Copying the file to the referenced name is the smallest fix that keeps the
// generator in opengraph-image.tsx as the single source of truth.

import { copyFile, access } from "node:fs/promises";

const SOURCE = "out/opengraph-image";
const TARGET = "out/opengraph-image.png";

try {
  await access(SOURCE);
} catch {
  console.warn(
    `[postbuild] ${SOURCE} not found — skipping Open Graph image copy. ` +
      `If src/app/opengraph-image.tsx still exists, social previews are broken.`
  );
  process.exit(0);
}

await copyFile(SOURCE, TARGET);
console.log(`[postbuild] Copied ${SOURCE} -> ${TARGET}`);
