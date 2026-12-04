#!/usr/bin/env node
// Lists entries in CISA's Known Exploited Vulnerabilities catalogue whose vendor or
// product matches every search term. Check the results against the version in use.
// Node 18+, no dependencies.
//
// Usage: node kev-check.mjs <term> [more terms…]    e.g. node kev-check.mjs microsoft sharepoint
const KEV = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";

const terms = process.argv.slice(2).map((t) => t.toLowerCase());
if (!terms.length) { console.error("Usage: node kev-check.mjs <term> [more terms…]"); process.exit(1); }

const r = await fetch(KEV, { signal: AbortSignal.timeout(30000) });
if (!r.ok) { console.error(`Couldn't load the KEV catalogue: HTTP ${r.status}`); process.exit(1); }
const { catalogVersion, vulnerabilities } = await r.json();

const matches = vulnerabilities
  .filter((v) => terms.every((t) => `${v.vendorProject} ${v.product}`.toLowerCase().includes(t)))
  .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))
  .map((v) => ({ cve: v.cveID, vendor: v.vendorProject, product: v.product, name: v.vulnerabilityName,
    description: v.shortDescription, dateAdded: v.dateAdded, ransomware: v.knownRansomwareCampaignUse === "Known" }));

console.log(JSON.stringify({ catalogVersion, terms, count: matches.length, matches }, null, 2));
