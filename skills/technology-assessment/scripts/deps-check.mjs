#!/usr/bin/env node
// Finds the dependency lockfiles in a source folder, checks every pinned package
// against the OSV vulnerability database (osv.dev), and flags any that CISA lists as
// known exploited. Node 18+, no dependencies.
//
// Usage: node deps-check.mjs <folder>      → JSON on stdout
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, basename } from "node:path";

const root = process.argv[2];
if (!root) { console.error("Usage: node deps-check.mjs <folder>"); process.exit(1); }
const SKIP = new Set(["node_modules", ".git", "vendor", "dist", "build", "target", ".venv", "venv", "__pycache__"]);
const OSV = "https://api.osv.dev/v1";
const KEV = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";

/* ---------- Lockfile parsers: text → [{name, version}] ---------- */
const toml = (eco) => (t) => [...t.matchAll(/\[\[package\]\][^[]*?name\s*=\s*"([^"]+)"[^[]*?version\s*=\s*"([^"]+)"/g)].map(([, name, version]) => ({ name, version, eco }));
const PARSERS = {
  "package-lock.json": (t) => {
    const j = JSON.parse(t), out = [];
    if (j.packages) for (const [k, v] of Object.entries(j.packages)) { if (k && !v.link && v.version) out.push({ name: v.name || k.split("node_modules/").pop(), version: v.version }); }
    else (function walk(d) { for (const [name, v] of Object.entries(d || {})) { if (v.version) out.push({ name, version: v.version }); walk(v.dependencies); } })(j.dependencies);
    return out.map((p) => ({ ...p, eco: "npm" }));
  },
  "yarn.lock": (t) => t.split(/\n(?=\S)/).flatMap((block) => {
    const head = block.split("\n")[0], version = block.match(/\n\s+version:?\s+"?([^"\s]+)"?/)?.[1];
    const spec = head.replace(/^"|":?$|:$/g, "").split(/",\s*"|,\s*/)[0].replace(/^"/, "");
    const name = spec.replace(/@npm:.*$/, "").replace(/^(@?[^@]+)@.*$/, "$1");
    return version && name && !head.startsWith("#") && !head.startsWith("__metadata") ? [{ name, version, eco: "npm" }] : [];
  }),
  "pnpm-lock.yaml": (t) => [...(t.split(/\npackages:\n/)[1] || "").split(/\n\S/)[0].matchAll(/^ {2}'?\/?(@?[^@\s'(]+)@([^(:'\s]+)/gm)]
    .map(([, name, version]) => ({ name, version, eco: "npm" })),
  "requirements.txt": (t) => [...t.matchAll(/^\s*([A-Za-z0-9._-]+)(?:\[[^\]]*\])?\s*==\s*([^\s;#]+)/gm)].map(([, name, version]) => ({ name, version, eco: "PyPI" })),
  "Pipfile.lock": (t) => { const j = JSON.parse(t); return ["default", "develop"].flatMap((s) => Object.entries(j[s] || {}))
    .filter(([, v]) => v.version).map(([name, v]) => ({ name, version: v.version.replace(/^==/, ""), eco: "PyPI" })); },
  "poetry.lock": toml("PyPI"),
  "uv.lock": toml("PyPI"),
  "Cargo.lock": toml("crates.io"),
  "Gemfile.lock": (t) => [...t.matchAll(/^ {4}([A-Za-z0-9._-]+) \(([^)]+)\)$/gm)].map(([, name, v]) => ({ name, version: v.split("-")[0], eco: "RubyGems" })),
  "composer.lock": (t) => { const j = JSON.parse(t); return [...(j.packages || []), ...(j["packages-dev"] || [])]
    .map((p) => ({ name: p.name, version: String(p.version).replace(/^v/, ""), eco: "Packagist" })); },
  "go.sum": (t) => [...t.matchAll(/^(\S+) (v[^\s/]+)(?:\/go\.mod)? /gm)].map(([, name, version]) => ({ name, version, eco: "Go" })),
  "packages.lock.json": (t) => Object.values(JSON.parse(t).dependencies || {}).flatMap((fw) => Object.entries(fw))
    .filter(([, v]) => v.resolved).map(([name, v]) => ({ name, version: v.resolved, eco: "NuGet" })),
};
const UNSUPPORTED = /^(pom\.xml|build\.gradle(\.kts)?|.*\.csproj|package\.json|Pipfile|pyproject\.toml|Gemfile|go\.mod|composer\.json)$/;

/* ---------- Find lockfiles ---------- */
const files = [], unsupported = [];
(function walk(dir) {
  for (const e of readdirSync(dir)) {
    if (SKIP.has(e)) continue;
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p);
    else if (PARSERS[e] || /^requirements.*\.txt$/.test(e)) files.push(p);
    else if (UNSUPPORTED.test(e)) unsupported.push(relative(root, p));
  }
})(root);

const pkgs = new Map();
const parseErrors = [];
for (const f of files) {
  const parse = PARSERS[basename(f)] || PARSERS["requirements.txt"];
  try {
    for (const p of parse(readFileSync(f, "utf8"))) {
      const k = `${p.eco}|${p.name}|${p.version}`;
      if (!pkgs.has(k)) pkgs.set(k, { ...p, files: [] });
      pkgs.get(k).files.push(relative(root, f));
    }
  } catch (e) { parseErrors.push(`${relative(root, f)}: ${e.message}`); }
}
// A manifest is only "unsupported" if no lockfile sits beside it.
const lockDirs = new Set(files.map((f) => relative(root, join(f, ".."))));
const noLockfile = unsupported.filter((f) => !lockDirs.has(relative(root, join(root, f, ".."))));

/* ---------- Query OSV ---------- */
const post = (path, body) => fetch(OSV + path, { method: "POST", body: JSON.stringify(body), headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(60000) }).then((r) => r.json());
const list = [...pkgs.values()];
const hits = [];
for (let i = 0; i < list.length; i += 1000) {
  const batch = list.slice(i, i + 1000);
  const { results = [] } = await post("/querybatch", { queries: batch.map((p) => ({ package: { name: p.name, ecosystem: p.eco }, version: p.version })) });
  results.forEach((r, j) => r.vulns?.length && hits.push({ pkg: batch[j], ids: r.vulns.map((v) => v.id) }));
}

// Details for each vulnerability, a few at a time
const ids = [...new Set(hits.flatMap((h) => h.ids))], detail = new Map();
for (let i = 0; i < ids.length; i += 10)
  await Promise.all(ids.slice(i, i + 10).map(async (id) => {
    try { detail.set(id, await fetch(`${OSV}/vulns/${id}`, { signal: AbortSignal.timeout(30000) }).then((r) => r.json())); } catch {}
  }));

const kev = ids.length ? new Set(await fetch(KEV, { signal: AbortSignal.timeout(30000) }).then((r) => r.json()).then((j) => j.vulnerabilities.map((v) => v.cveID)).catch(() => [])) : new Set();
const RANK = { CRITICAL: 4, HIGH: 3, MODERATE: 2, MEDIUM: 2, LOW: 1 };

const vulnerable = hits.map(({ pkg, ids }) => {
  const vulns = ids.map((id) => {
    const d = detail.get(id) || {};
    const cves = [id, ...(d.aliases || [])].filter((a) => a.startsWith("CVE-"));
    const fixed = (d.affected || []).filter((a) => a.package?.name?.toLowerCase() === pkg.name.toLowerCase())
      .flatMap((a) => (a.ranges || []).flatMap((r) => r.events.map((e) => e.fixed).filter(Boolean)));
    return { id, cves, severity: (d.database_specific?.severity || "UNKNOWN").toUpperCase(), summary: d.summary || null,
      fixedIn: [...new Set(fixed)], knownExploited: cves.some((c) => kev.has(c)) };
  }).sort((a, b) => b.knownExploited - a.knownExploited || (RANK[b.severity] || 0) - (RANK[a.severity] || 0));
  return { package: pkg.name, ecosystem: pkg.eco, version: pkg.version, files: pkg.files, vulns };
}).sort((a, b) => b.vulns[0].knownExploited - a.vulns[0].knownExploited || (RANK[b.vulns[0].severity] || 0) - (RANK[a.vulns[0].severity] || 0));

const all = vulnerable.flatMap((v) => v.vulns);
const bySeverity = all.reduce((m, v) => (m[v.severity] = (m[v.severity] || 0) + 1, m), {});
console.log(JSON.stringify({
  folder: root, checkedAt: new Date().toISOString(),
  summary: { lockfiles: files.length, packages: list.length, vulnerablePackages: vulnerable.length, vulnerabilities: all.length, bySeverity, knownExploited: all.filter((v) => v.knownExploited).length },
  lockfiles: files.map((f) => relative(root, f)), manifestsWithoutLockfile: noLockfile, parseErrors, vulnerable,
}, null, 2));
