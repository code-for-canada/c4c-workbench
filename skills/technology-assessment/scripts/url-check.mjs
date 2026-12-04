#!/usr/bin/env node
// Passive security checks on a live URL: HTTPS, TLS certificate, security headers,
// version leaks, cookie flags and security.txt. Sends a few ordinary requests only;
// no scanning or probing. Node 18+, no dependencies.
//
// Usage: node url-check.mjs <url>      → JSON on stdout
import tls from "node:tls";

const input = process.argv[2];
if (!input) { console.error("Usage: node url-check.mjs <url>"); process.exit(1); }
const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
const host = url.hostname;
const TIMEOUT = 15000;
const UA = { "user-agent": "Mozilla/5.0 (compatible; technology-assessment url-check)" };
const req = (u, redirect = "follow") => fetch(u, { redirect, headers: UA, signal: AbortSignal.timeout(TIMEOUT) });
const tryIt = async (fn) => { try { return await fn(); } catch (e) { return { error: e.cause?.code || e.code || e.message }; } };

// HTTP → HTTPS
const httpRedirect = await tryIt(async () => {
  const r = await req(`http://${host}${url.pathname}`, "manual");
  const to = r.headers.get("location") || "";
  return { status: r.status, location: to || null, pass: r.status >= 300 && r.status < 400 && to.startsWith("https://") };
});

// TLS certificate and protocol
const certificate = await tryIt(() => new Promise((resolve, reject) => {
  const s = tls.connect({ host, port: Number(url.port) || 443, servername: host, timeout: TIMEOUT }, () => {
    const c = s.getPeerCertificate();
    const daysLeft = Math.floor((new Date(c.valid_to) - Date.now()) / 864e5);
    resolve({ protocol: s.getProtocol(), issuer: c.issuer?.O || c.issuer?.CN, validTo: new Date(c.valid_to).toISOString().slice(0, 10),
      daysLeft, trusted: s.authorized, error: s.authorizationError || undefined,
      pass: s.authorized && daysLeft > 14 && /TLSv1\.[23]/.test(s.getProtocol()) });
    s.end();
  });
  s.on("error", reject);
  s.on("timeout", () => { s.destroy(); reject(new Error("TLS timeout")); });
}));

// Page headers and cookies
const page = await tryIt(async () => {
  const r = await req(url.href);
  const h = (k) => r.headers.get(k);
  const csp = h("content-security-policy") || "";
  const hsts = h("strict-transport-security") || "";
  const maxAge = Number(hsts.match(/max-age=(\d+)/i)?.[1] || 0);
  const cookies = (r.headers.getSetCookie?.() || []).map((c) => ({
    name: c.split("=")[0].trim(), secure: /;\s*secure/i.test(c), httpOnly: /;\s*httponly/i.test(c), sameSite: c.match(/;\s*samesite=(\w+)/i)?.[1] || null,
  }));
  const leaks = ["server", "x-powered-by", "x-aspnet-version", "x-aspnetmvc-version", "x-generator"]
    .filter((k) => h(k) && (k !== "server" || /\d/.test(h(k)))).map((k) => ({ header: k, value: h(k) }));
  return {
    status: r.status, finalUrl: r.url,
    headers: {
      hsts: { value: hsts || null, pass: maxAge >= 15552000 },  // 180 days
      csp: { value: csp || null, pass: !!csp },
      frameProtection: { pass: /frame-ancestors/i.test(csp) || /deny|sameorigin/i.test(h("x-frame-options") || "") },
      noSniff: { pass: /nosniff/i.test(h("x-content-type-options") || "") },
      referrerPolicy: { value: h("referrer-policy"), pass: !!h("referrer-policy") },
    },
    versionLeaks: leaks,
    cookiesMissingFlags: cookies.filter((c) => !c.secure || !c.httpOnly),
  };
});

// security.txt (RFC 9116)
const securityTxt = await tryIt(async () => {
  const r = await req(`https://${host}/.well-known/security.txt`);
  const text = r.ok ? await r.text() : "";
  return { pass: r.ok && /^contact:/im.test(text), status: r.status };
});

const pass = (x) => x?.pass === true;
const failed = [
  page.error && `Page didn't load: ${page.error}`,
  !pass(httpRedirect) && "HTTP doesn't redirect to HTTPS",
  !pass(certificate) && "Certificate untrusted, expiring within 14 days, or TLS below 1.2",
  ...Object.entries(page.headers || {}).filter(([, v]) => !v.pass).map(([k]) => `Missing or weak header: ${k}`),
  page.versionLeaks?.length && "Response headers reveal the software or its version",
  page.cookiesMissingFlags?.length && "Cookies without Secure or HttpOnly",
  !pass(securityTxt) && "No security.txt",
].filter(Boolean);

console.log(JSON.stringify({ url: url.href, checkedAt: new Date().toISOString(), failed, httpRedirect, certificate, page, securityTxt }, null, 2));
