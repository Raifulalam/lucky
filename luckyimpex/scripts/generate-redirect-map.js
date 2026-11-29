/**
 * Generate a redirect map from MongoDB IDs to slugs for products.
 * This map is used by Vercel redirects or Edge Middleware to redirect
 * old ID-based URLs to new slug-based URLs.
 *
 * Output: public/_redirects-map.json (for build-time use)
 */
const fs = require("fs");
const path = require("path");

const { loadCachedCatalog, fetchCatalog } = require("./lib/catalog");
const siteConfig = require("../src/seo/siteConfig.data.json");

const PUBLIC_DIR = path.resolve(__dirname, "..", "public");
const OUTPUT_FILE = path.join(PUBLIC_DIR, "_redirects-map.json");

const SAFE_SLUG = /^[a-z0-9][a-z0-9-]{0,159}$/;

async function main() {
  console.log("[redirect-map] Generating ID-to-slug redirect map...");

  const products = loadCachedCatalog() || (await fetchCatalog());
  if (!products || !products.length) {
    console.warn("[redirect-map] No catalogue available; skipping redirect map generation.");
    return;
  }

  const redirectMap = {};
  let count = 0;
  let skipped = 0;

  for (const product of products) {
    if (!product._id) {
      skipped++;
      continue;
    }

    const id = String(product._id);
    const slug = product.slug;

    // Only add redirect if slug exists and is valid
    if (slug && SAFE_SLUG.test(slug)) {
      redirectMap[id] = slug;
      count++;
    } else {
      skipped++;
    }
  }

  const output = {
    generatedAt: new Date().toISOString(),
    totalProducts: products.length,
    redirectCount: count,
    skipped,
    redirects: redirectMap,
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2), "utf8");
  console.log(`[redirect-map] Generated ${count} redirects, skipped ${skipped} products without valid slugs.`);
  console.log(`[redirect-map] Output: ${OUTPUT_FILE}`);
}

main().catch((error) => {
  console.error("[redirect-map] Failed:", error.message);
  process.exit(1);
});
