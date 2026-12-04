#!/usr/bin/env node
// Builds a self-contained HTML accessibility report from the scan (a11y-check.mjs)
// and the agent's review. Checks that every scanned violation has been reviewed
// and every field is filled in, and refuses to build the report if not.
// Node 18+, no dependencies.
//
// Usage: node a11y-report.mjs <scan.json> <review.json> [--out <report.html>]
//
// review.json:
// {
//   "overview": "Two or three plain-language sentences on the overall findings: the main barriers, who they affect, any patterns.",
//   "findings": [
//     { "page": 1, "rule": "image-alt",                       ← one per scanned violation (page defaults to 1)
//       "description": "…", "wcag": "WCAG 2.0 Level A — 1.1.1 Non-text Content",
//       "affectedUsers": ["Screen reader users"], "whoFixes": { "primary": ["Content Authoring"], "secondary": [] },
//       "effort": "low|medium|high", "priority": "now|next|later",
//       "fix": "Markdown: paragraphs, - lists, `code`, **bold**, ```html blocks",
//       "notes": { "<selector>": "one-line note for this element" } },
//     { "page": 1, "rule": "form-label-placeholder", "added": true,   ← a finding the scan missed
//       "impact": "critical|serious|moderate|minor", "help": "Short title",
//       "elements": [{ "selector": "#q", "html": "<input …>" }], "bestPractice": false, …same fields as above }
//   ],
//   "manualReview": ["Anything else a person should test"]
// }
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const outArg = outIdx >= 0 ? args.splice(outIdx, 2)[1] : null;
const [scanPath, reviewPath] = args;
if (!scanPath || !reviewPath) { console.error("Usage: node a11y-report.mjs <scan.json> <review.json> [--out <report.html>]"); process.exit(1); }
const scan = JSON.parse(readFileSync(scanPath, "utf8"));
const review = JSON.parse(readFileSync(reviewPath, "utf8"));

const IMPACTS = ["critical", "serious", "moderate", "minor"];
const LEVEL = { critical: "Critical", serious: "Serious", moderate: "Moderate", minor: "Minor" };
const PRIORITIES = ["now", "next", "later"];

/* ---------- Merge the review onto the scan, and check it ---------- */
const problems = [];
const raw = new Map();
scan.pages.forEach((p, i) => (p.violations || []).forEach((v) => raw.set(`${i + 1}|${v.rule}`, { ...v, page: i + 1 })));
const seen = new Set();
const findings = (review.findings || []).map((f, i) => {
  const page = f.page || 1, key = `${page}|${f.rule}`, at = `findings[${i}] (${f.rule})`;
  if (seen.has(key)) problems.push(`${at}: page ${page} already has a finding for this rule`);
  seen.add(key);
  const base = raw.get(key);
  if (!base && !f.added) problems.push(`${at}: no scanned violation "${f.rule}" on page ${page}. Set "added": true for a finding the scan missed`);
  const x = { ...base, ...f, page, elements: f.elements || base?.elements || [] };
  if (f.added) {
    if (!IMPACTS.includes(f.impact)) problems.push(`${at}: impact must be one of ${IMPACTS.join(", ")}`);
    if (!f.help) problems.push(`${at}: help (a short title) is required`);
    if (!x.elements.length) problems.push(`${at}: elements are required`);
  }
  x.wcagRule = !x.bestPractice;
  for (const k of ["description", "wcag", "fix"]) if (!String(x[k] || "").trim()) problems.push(`${at}: ${k} is required`);
  if (!x.affectedUsers?.length) problems.push(`${at}: affectedUsers is required`);
  if (!x.whoFixes?.primary?.length) problems.push(`${at}: whoFixes.primary is required`);
  if (!["low", "medium", "high"].includes(x.effort)) problems.push(`${at}: effort must be low, medium or high`);
  if (!PRIORITIES.includes(x.priority)) problems.push(`${at}: priority must be now, next or later`);
  return x;
});
for (const [key, v] of raw) if (!seen.has(key)) problems.push(`No finding for scanned violation "${v.rule}" on page ${v.page}`);
if (problems.length) { console.error(`✗ ${problems.length} problem(s) in ${reviewPath}:\n  - ${problems.join("\n  - ")}`); process.exit(1); }
if (findings.length && !findings.some((f) => f.priority === "now")) console.error("! Nothing is in Now. Promote the most severe finding.");

/* ---------- Helpers ---------- */
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
function md(text) {  // just enough Markdown for fixes: code blocks, lists, paragraphs
  return String(text).split(/(```[\s\S]*?```)/).map((part) => {
    const code = part.match(/^```(\w*)\n?([\s\S]*?)```$/);
    if (code) return `<pre><code>${esc(code[2].replace(/\n$/, ""))}</code></pre>`;
    return part.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean).map((b) => /^- /m.test(b) && b.split("\n").every((l) => /^\s*- /.test(l))
      ? `<ul>${b.split("\n").map((l) => `<li>${inline(l.replace(/^\s*- /, ""))}</li>`).join("")}</ul>`
      : `<p>${inline(b).replace(/\n/g, "<br>")}</p>`).join("");
  }).join("");
}
const img = (file) => { try { return file ? `<img src="data:image/png;base64,${readFileSync(resolve(dirname(scanPath), file)).toString("base64")}" alt="">` : ""; } catch { return ""; } };
const pageLabel = (n) => scan.pages.length > 1 ? `Page ${n}: ` : "";

/* ---------- Report ---------- */
const scored = findings.filter((f) => f.wcagRule);
const worst = IMPACTS.find((i) => scored.some((f) => f.impact === i));
const score = scan.pages.some((p) => !p.error) ? (worst ? LEVEL[worst] : "None") : "Not scanned";
const count = (k, v) => findings.filter((f) => f[k] === v).length;
const issues = (n) => `${n} issue${n === 1 ? "" : "s"}`;
const scanned = scan.pages.map((p, i) => `<li>${scan.pages.length > 1 ? `Page ${i + 1}: ` : ""}<a href="${esc(p.url)}">${esc(p.title || p.url)}</a>${p.error ? ` <span class="err">— couldn't scan: ${esc(p.error)}</span>` : ""}</li>`).join("");

const meta = (f) => [`Severity: ${LEVEL[f.impact]}`, `Effort: ${esc(f.effort[0].toUpperCase() + f.effort.slice(1))}`, esc(f.wcag),
  f.wcagRule ? "" : "Best practice", f.added ? "Found in review" : ""].filter(Boolean).join(" | ");
const card = (f, n) => `<article class="finding">
  <p class="meta">${meta(f)}</p>
  <h4><span class="n">${n}.</span> ${pageLabel(f.page)}${esc(f.help)}</h4>
  <p>${inline(f.description)}</p>
  <dl>
    <dt>Affected users</dt><dd>${esc(f.affectedUsers.join(", "))}</dd>
    <dt>Who fixes</dt><dd>${esc(f.whoFixes.primary.join(", "))}${f.whoFixes.secondary?.length ? ` <span class="muted">· with ${esc(f.whoFixes.secondary.join(", "))}</span>` : ""}</dd>
    ${f.helpUrl ? `<dt>Reference</dt><dd><a href="${esc(f.helpUrl)}">${esc(f.helpUrl.replace(/\?.*$/, ""))}</a></dd>` : ""}
  </dl>
  <details class="els"><summary>${f.elements.length} element${f.elements.length === 1 ? "" : "s"}</summary>
    ${f.elements.map((e) => `<div class="el"><div><code class="sel">${esc(e.selector)}</code>${f.notes?.[e.selector] ? `<p>${inline(f.notes[e.selector])}</p>` : ""}
      <pre><code>${esc(e.html)}</code></pre>${e.failureSummary ? `<details><summary>What the check found</summary><pre>${esc(e.failureSummary)}</pre></details>` : ""}</div>
      <div class="shot">${img(e.screenshot)}</div></div>`).join("")}
  </details>
  <h5>How to fix</h5>${md(f.fix)}
</article>`;

let n = 0;
const sections = PRIORITIES.map((p) => {
  const fs = findings.filter((f) => f.priority === p).sort((a, b) => IMPACTS.indexOf(a.impact) - IMPACTS.indexOf(b.impact));
  return fs.length ? `<h3>Fix ${p} <span class="muted">(${fs.length})</span></h3>${fs.map((f) => card(f, ++n)).join("")}` : "";
}).join("");

const manual = [...scan.pages.flatMap((p, i) => (p.needsReview || []).map((r) =>
  `${pageLabel(i + 1)}<strong>${esc(r.help)}</strong> <span class="muted">(${r.elements.length} element${r.elements.length === 1 ? "" : "s"}${r.helpUrl ? `, <a href="${esc(r.helpUrl)}">rule</a>` : ""})</span>`)),
  ...(review.manualReview || []).map(inline)];

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Accessibility audit — ${esc(scan.pages[0]?.title || scan.pages[0]?.url)}</title>
<style>
:root{--bg:#fff;--fg:#1b1f24;--muted:#4a5462;--line:#e3e7ec;--soft:#f5f7f9;--accent:#1f5fbf;--err:#b3261e}
@media (prefers-color-scheme:dark){:root{--bg:#121417;--fg:#e6e9ed;--muted:#b9c1cb;--line:#2a2f36;--soft:#1a1d22;--accent:#7aa7ff;--err:#ff8a80}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:960px;margin:0 auto;padding:32px 24px 64px}h1{font-size:26px;margin:0 0 4px}h2{font-size:21px;margin:32px 0 12px}
h3{font-size:18px;margin:28px 0 12px;padding-bottom:6px;border-bottom:1px solid var(--line)}h4{font-size:17px;margin:0 0 8px}h5{font-size:16px;margin:18px 0 4px}
a{color:var(--accent)}.muted{color:var(--muted)}.err{color:var(--err)}
.stats{display:grid;grid-template-columns:1fr 1fr 2fr;gap:12px;margin:16px 0}
.stat{border:1px solid var(--line);border-radius:10px;padding:14px 16px}.stat b{display:block;font-size:28px;line-height:1.2;margin-bottom:2px}.stat span{display:block;color:var(--muted);font-size:15px}
.backlog{display:grid;grid-template-columns:repeat(3,1fr);padding:0}.backlog>div{padding:14px 16px}.backlog>div+div{border-left:1px solid var(--line)}
.finding{border:1px solid var(--line);border-radius:10px;padding:16px 18px;margin:12px 0}
.meta{font-size:15px;font-weight:600;color:var(--fg);margin:0 0 4px}.n{color:var(--muted)}
dl{display:grid;grid-template-columns:max-content 1fr;gap:4px 14px;font-size:15px;margin:8px 0}dt{color:var(--muted)}dd{margin:0}
details summary{cursor:pointer;font-size:15px}.els{margin:10px 0}
.el{display:grid;grid-template-columns:1fr 220px;gap:12px;padding:10px 0;border-top:1px solid var(--line)}.el p{margin:4px 0}
.shot img{max-width:100%;max-height:160px;border:1px solid var(--line);border-radius:6px;background:var(--soft)}
code{font:14px ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--soft);padding:1px 4px;border-radius:4px}
pre{background:var(--soft);border:1px solid var(--line);border-radius:6px;padding:10px 12px;overflow-x:auto;font-size:14px}pre code{background:none;padding:0}
.sel{font-weight:600}ul{padding-left:20px}footer{margin-top:40px;color:var(--muted);font-size:15px}
@media (max-width:640px){.el,.stats{grid-template-columns:1fr}}
@media print{details{display:block}details>summary{display:none}.finding{break-inside:avoid}}
</style></head>
<body><main>
<h1>Accessibility audit</h1>
<p class="muted">Scanned ${esc(scan.checkedAt.replace("T", " ").slice(0, 16))} UTC · ${esc(scan.standard)}, automated checks plus expert review</p>
<ul>${scanned}</ul>
<div class="stats">
  <div class="stat"><b>${score}</b><span>Overall score</span></div>
  <div class="stat"><b>${issues(findings.length)}</b>${IMPACTS.filter((i) => count("impact", i)).map((i) => `<span>${count("impact", i)} ${i}</span>`).join("")}</div>
  <div class="stat backlog">${PRIORITIES.map((p) => `<div><b>${issues(count("priority", p))}</b><span>Fix ${p}</span></div>`).join("")}</div>
</div>
${review.overview ? `<p>${inline(review.overview)}</p>` : ""}
<h2>Findings</h2>
${sections || "<p>No violations found.</p>"}
${manual.length ? `<h2>Needs manual review</h2><ul>${manual.map((m) => `<li>${m}</li>`).join("")}</ul>` : ""}
<footer>Automated checks catch only part of what matters. A full audit also needs keyboard, screen reader and cognitive testing with real people.${findings.some((f) => !f.wcagRule) ? " Best-practice findings don't count toward the score." : ""}</footer>
</main></body></html>
`;

const out = resolve(outArg || join(dirname(scanPath), "report.html"));
writeFileSync(out, html);
console.log(JSON.stringify({ report: out, accessibility: score, findings: findings.length,
  backlog: Object.fromEntries(PRIORITIES.map((p) => [p, count("priority", p)])) }));
