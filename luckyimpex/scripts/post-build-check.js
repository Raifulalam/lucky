/**
 * Post-build validation script
 * Validates that all generated HTML files have:
 * - Exactly one canonical tag
 * - Canonical URL matches og:url
 * - No URLs with double slashes after protocol (e.g., https://site.com//path)
 *
 * Run with: node scripts/post-build-check.js
 */
const fs = require("fs");
const path = require("path");

const BUILD_DIR = path.resolve(__dirname, "..", "build");

function extractLinks(html) {
  const canonicalMatch = html.match(/<link\s+rel="canonical"[^>]*href="([^"]*)"[^>]*>/i);
  const ogUrlMatch = html.match(/<meta\s+property="og:url"[^>]*content="([^"]*)"[^>]*>/i);
  return {
    canonical: canonicalMatch ? canonicalMatch[1] : null,
    ogUrl: ogUrlMatch ? ogUrlMatch[1] : null,
  };
}

function countCanonicals(html) {
  const matches = html.match(/<link\s+rel="canonical"[^>]*>/gi);
  return matches ? matches.length : 0;
}

function hasDoubleSlashAfterProtocol(url) {
  if (!url) return false;
  const protocolMatch = url.match(/^https?:\/\/(.*)$/);
  if (!protocolMatch) return false;
  const path = protocolMatch[1];
  return path.includes("//");
}

function findHtmlFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      findHtmlFiles(filePath, fileList);
    } else if (file === "index.html") {
      fileList.push(filePath);
    }
  }
  return fileList;
}

function main() {
  console.log("[post-build-check] Starting validation...");

  const htmlFiles = findHtmlFiles(BUILD_DIR);
  console.log(`[post-build-check] Found ${htmlFiles.length} HTML files to validate`);

  let errors = 0;
  let warnings = 0;

  for (const filePath of htmlFiles) {
    const relativePath = path.relative(BUILD_DIR, filePath);
    const html = fs.readFileSync(filePath, "utf8");

    // Check canonical count
    const canonicalCount = countCanonicals(html);
    if (canonicalCount === 0) {
      console.error(`✗ ${relativePath}: No canonical tag found`);
      errors++;
    } else if (canonicalCount > 1) {
      console.error(`✗ ${relativePath}: ${canonicalCount} canonical tags found (expected 1)`);
      errors++;
    }

    // Check canonical vs og:url
    const { canonical, ogUrl } = extractLinks(html);
    if (canonical && ogUrl && canonical !== ogUrl) {
      console.error(`✗ ${relativePath}: canonical="${canonical}" != og:url="${ogUrl}"`);
      errors++;
    }

    // Check for double slashes in canonical
    if (canonical && hasDoubleSlashAfterProtocol(canonical)) {
      console.error(`✗ ${relativePath}: canonical contains double slashes: ${canonical}`);
      errors++;
    }

    // Check for double slashes in og:url
    if (ogUrl && hasDoubleSlashAfterProtocol(ogUrl)) {
      console.error(`✗ ${relativePath}: og:url contains double slashes: ${ogUrl}`);
      errors++;
    }

    // Check all other meta URLs for double slashes
    const urlMetaMatches = html.match(/<meta\s+(?:property|name)="(?:og|twitter)[^"]*"[^>]*content="([^"]*)"[^>]*>/gi);
    if (urlMetaMatches) {
      for (const match of urlMetaMatches) {
        const urlMatch = match.match(/content="([^"]*)"/);
        if (urlMatch && urlMatch[1] && hasDoubleSlashAfterProtocol(urlMatch[1])) {
          console.error(`✗ ${relativePath}: meta URL contains double slashes: ${urlMatch[1]}`);
          errors++;
        }
      }
    }
  }

  console.log(`[post-build-check] Validation complete: ${errors} errors, ${warnings} warnings`);

  if (errors > 0) {
    console.error("[post-build-check] FAILED: Build contains SEO errors");
    process.exit(1);
  }

  console.log("[post-build-check] PASSED: All SEO checks passed");
  process.exit(0);
}

main();
