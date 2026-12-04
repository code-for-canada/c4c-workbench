# Cybersecurity

Scores **Security assessment**. If a formal assessment (e.g. STRA) is current, use its residual risk rating instead.

## Seven checks

1. **Identity:** everyone signs in with SSO or MFA, and admin accounts are few and reviewed.
2. **Patching:** it's on a supported version and security updates land within a month, whoever applies them.
3. **Known vulnerabilities:** nothing in use has an open entry in the [CISA Known Exploited Vulnerabilities](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) catalogue, and its code has no critical or high vulnerabilities with a fix available.
4. **Data protection:** data is encrypted in transit and at rest, and a backup restore has been tested.
5. **Monitoring:** sign-ins and admin actions are logged, and someone would notice an incident.
6. **Assurance:** a vendor product has a current SOC 2 Type II, ISO 27001 or Canadian Centre for Cyber Security assessment. Software built in-house has its dependencies scanned regularly.
7. **Web hardening** (if it has a Direct URL): HTTPS is enforced, the certificate is valid, security headers are set, and it doesn't reveal its software versions.

An unknown answer counts as a fail.

## Security assessment

| Level | Looks like |
|---|---|
| Low | All checks pass. |
| Medium | One or two checks fail, but not Identity or Patching. |
| High | Identity or Patching fails, or three or more checks fail. |
| Critical | A known exploited vulnerability is open, or it's internet-facing without MFA. |

**How to score:** mark each check pass or fail, then take the highest level that fits.

## Gathering it

Scripts are in this skill's `scripts/` folder and need only Node 18+.

- **Direct URL:** `node scripts/url-check.mjs <url>`. Its `failed` list decides Web hardening and shows whether data is encrypted in transit. It only sends ordinary page requests. Don't scan or probe a live system beyond this without written authorization.
- **Vendor products:** `node scripts/kev-check.mjs <vendor> <product>`. Compare each match against the version in use, using the vendor's advisory. An unpatched match makes it Critical.
- **Software built in-house:** get the source (clone the repo, or ask for it), then run `node scripts/deps-check.mjs <folder>`. Any result with `knownExploited` makes it Critical. Critical or high vulnerabilities with a `fixedIn` version fail Known vulnerabilities.
- **Web search:** the vendor's trust centre and certifications, its security advisories, and the end-of-support date for the version in use.
- **Ask the owner:** only what's still unknown, usually Identity, Data protection and Monitoring.
