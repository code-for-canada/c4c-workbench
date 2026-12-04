#!/usr/bin/env node
// Automated WCAG 2.2 AA check (axe-core in headless Chromium) on one or more pages.
// Saves everything the agent needs to judge the findings into one folder:
//   scan.json          every failing element (WCAG and best practice), items needing review, and every image
//   <page>/page.html   the rendered HTML
//   <page>/page.png    a full-page screenshot
//   <page>/*.png       a screenshot of each failing element and each image
// Needs this folder's packages: npm install --prefix <this folder> && npx --prefix <this folder> playwright install chromium
//
// Usage: node a11y-check.mjs <url> [more urls…] [--out <folder>]    → short summary JSON on stdout
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";

const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const out = resolve(outIdx >= 0 ? args.splice(outIdx, 2)[1] : join(tmpdir(), `a11y-${Date.now()}`));
const urls = args;
if (!urls.length) { console.error("Usage: node a11y-check.mjs <url> [more urls…] [--out <folder>]"); process.exit(1); }

const require = createRequire(import.meta.url);
let chromium, AxeBuilder;
try {
  chromium = require("playwright").chromium;
  AxeBuilder = require("@axe-core/playwright").default;
} catch {
  const dir = new URL(".", import.meta.url).pathname;
  console.error(`Missing packages. Run:\n  npm install --prefix "${dir}" && npx --prefix "${dir}" playwright install chromium`);
  process.exit(1);
}

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const isWcag = (tags) => tags.some((t) => /^wcag\d/.test(t));  // best-practice-only rules don't count toward the score
const ORDER = ["critical", "serious", "moderate", "minor"];
const LEVEL = { critical: "Critical", serious: "Serious", moderate: "Moderate", minor: "Minor" };
const MAX_SHOTS = 60;  // per page

// Screenshot one element; skips anything invisible or off-page.
async function shot(page, selector, file) {
  try {
    if (/^(html|head|body)$/.test(selector)) return null;  // page.png already shows these
    const el = page.locator(selector).first();
    if (!(await el.isVisible({ timeout: 1000 }))) return null;
    await el.scrollIntoViewIfNeeded({ timeout: 2000 });
    const box = await el.boundingBox(), pad = 24;  // keep some surroundings for context
    const x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad);
    await page.screenshot({ path: file, timeout: 3000, clip: { x, y, width: Math.min(box.width + 2 * pad, 1280 - x), height: Math.min(box.height + 2 * pad, 800 - y) } });
    return relative(out, file);  // paths in scan.json are relative to its folder
  } catch { return null; }
}

// Every <img>, so poor-but-present alt text can be judged (axe only flags missing alt).
const listImages = () => [...document.images].map((img, i) => {
  img.dataset.a11yImg = i;
  const link = img.closest("a");
  return { selector: `[data-a11y-img="${i}"]`, src: img.currentSrc || img.src, alt: img.getAttribute("alt"),
    inLink: !!link, linkHref: link?.getAttribute("href") || null, linkText: link?.textContent.trim().slice(0, 120) || null,
    figcaption: img.closest("figure")?.querySelector("figcaption")?.textContent.trim() || null,
    role: img.getAttribute("role"), ariaHidden: img.getAttribute("aria-hidden"), width: img.width, height: img.height };
});

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const pages = [];
try {
  for (const [p, url] of urls.entries()) {
    const dir = join(out, `page-${p + 1}`);
    mkdirSync(dir, { recursive: true });
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 30000 })
        .catch(() => page.goto(url, { waitUntil: "load", timeout: 30000 }));
      await page.waitForTimeout(2000);  // let late scripts settle
      const r = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      writeFileSync(join(dir, "page.html"), await page.content());
      await page.screenshot({ path: join(dir, "page.png"), fullPage: true });

      let n = 0;
      const elements = async (nodes, prefix) => {
        const list = [];
        for (const node of nodes) {
          const selector = node.target.join(" ");
          list.push({ selector, html: node.html.slice(0, 500), failureSummary: node.failureSummary,
            screenshot: n < MAX_SHOTS ? await shot(page, selector, join(dir, `${prefix}-${++n}.png`)) : null });
        }
        return list;
      };
      const violations = [];
      for (const v of r.violations.sort((a, b) => ORDER.indexOf(a.impact) - ORDER.indexOf(b.impact)))
        violations.push({ rule: v.id, impact: v.impact || "moderate", help: v.help, helpUrl: v.helpUrl, tags: v.tags,
          bestPractice: !isWcag(v.tags), elements: await elements(v.nodes, v.id) });
      const needsReview = [];
      for (const v of r.incomplete)
        needsReview.push({ rule: v.id, impact: v.impact, help: v.help, helpUrl: v.helpUrl, tags: v.tags, elements: await elements(v.nodes, `review-${v.id}`) });

      const images = await page.evaluate(listImages);
      for (const [i, img] of images.entries()) img.screenshot = i < MAX_SHOTS ? await shot(page, img.selector, join(dir, `img-${i + 1}.png`)) : null;

      pages.push({ url, finalUrl: page.url(), title: await page.title(), folder: relative(out, dir),
        summary: Object.fromEntries(ORDER.map((i) => [i, violations.filter((v) => !v.bestPractice && v.impact === i).length])),
        violations, needsReview, images });
    } catch (e) {
      pages.push({ url, error: e.message.split("\n")[0] });
    } finally { await page.close(); }
  }
} finally { await browser.close(); }

// Accessibility level before review: the most severe impact found on any page.
const worst = ORDER.find((i) => pages.some((p) => p.summary?.[i]));
const scan = { checkedAt: new Date().toISOString(), standard: "WCAG 2.2 Level A and AA",
  accessibility: pages.some((p) => !p.error) ? (worst ? LEVEL[worst] : "None") : null, pages };
writeFileSync(join(out, "scan.json"), JSON.stringify(scan, null, 2));
console.log(JSON.stringify({ scan: join(out, "scan.json"), accessibility: scan.accessibility,
  pages: pages.map((p) => ({ url: p.url, summary: p.summary, images: p.images?.length, needsReview: p.needsReview?.length, error: p.error })) }, null, 2));
