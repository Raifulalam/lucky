/**
 * Quick node test for canonical.js normalization
 * Run with: node src/seo/canonical.test.js
 */
const { normalizeCanonical, DEFAULT_ORIGIN } = require("./canonical");

const tests = [
  { input: "/", expected: "https://luckyimpex4u.com/" },
  { input: "/products", expected: "https://luckyimpex4u.com/products" },
  { input: "/products/", expected: "https://luckyimpex4u.com/products" },
  { input: "//products", expected: "https://luckyimpex4u.com/products" },
  { input: "/products//", expected: "https://luckyimpex4u.com/products" },
  { input: "https://luckyimpex4u.com//product/x", expected: "https://luckyimpex4u.com/product/x" },
  { input: "https://www.luckyimpex4u.com/", expected: "https://luckyimpex4u.com/" },
  { input: "http://luckyimpex4u.com/products", expected: "https://luckyimpex4u.com/products" },
  { input: "/products?search=test", expected: "https://luckyimpex4u.com/products" },
  { input: "/products#section", expected: "https://luckyimpex4u.com/products" },
  { input: "products", expected: "https://luckyimpex4u.com/products" },
  { input: "", expected: "https://luckyimpex4u.com/" },
  { input: null, expected: "https://luckyimpex4u.com/" },
  { input: undefined, expected: "https://luckyimpex4u.com/" },
  { input: "https://luckyimpex4u.com", expected: "https://luckyimpex4u.com/" },
  { input: "https://custom.com/products", expected: "https://custom.com/products", origin: "https://custom.com" },
];

let passed = 0;
let failed = 0;

for (const test of tests) {
  const result = normalizeCanonical(test.input, test.origin);
  const expected = test.expected;
  if (result === expected) {
    passed++;
    console.log(`✓ ${JSON.stringify(test.input)} → ${result}`);
  } else {
    failed++;
    console.log(`✗ ${JSON.stringify(test.input)} → ${result} (expected ${expected})`);
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
