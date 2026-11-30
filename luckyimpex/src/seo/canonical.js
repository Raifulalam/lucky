/**
 * Shared canonical URL normalizer (CommonJS for node scripts & CRA webpack)
 * Enforces:
 *  1. HTTPS protocol
 *  2. Non-www hostname (luckyimpex4u.com)
 *  3. Absolute URL
 *  4. Strips all query parameters (?...) and hash fragments (#...)
 *  5. Trailing slash consistency: root keeps trailing slash (/), all subpaths omit it.
 *  6. Collapses repeated slashes in pathname (e.g., //products → /products)
 *
 * Usage: normalizeCanonical(path, origin) where origin is a bare origin without trailing slash.
 * For root: normalizeCanonical("/") → "https://luckyimpex4u.com/"
 * For subpaths: normalizeCanonical("/products") → "https://luckyimpex4u.com/products"
 */

const DEFAULT_ORIGIN = "https://luckyimpex4u.com";

function normalizeCanonical(rawPathOrUrl, baseOrigin = DEFAULT_ORIGIN) {
  if (!rawPathOrUrl) return `${DEFAULT_ORIGIN}/`;

  // Clean origin: remove trailing slash, force non-www and HTTPS
  const cleanOrigin = (baseOrigin || DEFAULT_ORIGIN).replace(/\/+$/, "").replace(/^https?:\/\/www\./i, "https://");

  // Strip query string and hash fragment
  const withoutParams = String(rawPathOrUrl).trim().split("?")[0].split("#")[0];

  // Resolve to full URL
  let fullUrl = withoutParams;
  if (!/^https?:\/\//i.test(fullUrl)) {
    const leadingSlash = fullUrl.startsWith("/") ? "" : "/";
    fullUrl = `${cleanOrigin}${leadingSlash}${fullUrl}`;
  }

  // Force HTTPS and non-www
  fullUrl = fullUrl
    .replace(/^http:\/\//i, "https://")
    .replace(/^https:\/\/www\./i, "https://");

  // Trailing slash normalization and collapse repeated slashes
  try {
    const urlObj = new URL(fullUrl);
    // Collapse repeated slashes in pathname
    const collapsedPath = urlObj.pathname.replace(/\/{2,}/g, "/");
    if (collapsedPath === "" || collapsedPath === "/") {
      return `${urlObj.origin}/`;
    }
    const cleanPath = collapsedPath.replace(/\/+$/, "");
    return `${urlObj.origin}${cleanPath}`;
  } catch {
    const clean = fullUrl.replace(/\/+$/, "").replace(/\/{2,}/g, "/");
    return clean === cleanOrigin ? `${clean}/` : clean;
  }
}

module.exports = { normalizeCanonical, DEFAULT_ORIGIN };
