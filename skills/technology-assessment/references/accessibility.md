# Accessibility

Scores **Accessibility** and produces an audit report the owner can act on.

| Level | Looks like |
|---|---|
| None | No open issues. |
| Minor | Inconvenient. |
| Moderate | Some difficulty. |
| Serious | Major barriers. |
| Critical | Blocks some people completely. |

**How to score:** run the check, then judge its findings. The score is the most severe impact among the final findings.

## 1. Run the check

```bash
node scripts/a11y-check.mjs <url> [more urls] --out <folder>
```

- Check the Direct URL, plus the first page of the main task if that's different. If a page is behind a sign-in, ask the owner for a test account.
- The first time, install its packages: `npm install --prefix scripts && npx --prefix scripts playwright install chromium`.
- It writes `<folder>/scan.json` and, for each page, a `page-N/` folder with `page.html` (the rendered HTML), `page.png` (a full-page screenshot) and a screenshot of each failing element and each image. Screenshot paths in `scan.json` are relative to its folder.
- For each page, `scan.json` has `violations` (each rule with every failing element), `needsReview`, and `images`. Violations marked `bestPractice` aren't WCAG failures and don't count toward the score. `accessibility` is the score before your review.

## 2. Judge the findings

Before you start, open each page's `page.png` and read the head and start of the body in `page.html` to learn its purpose, language and tech stack. That makes every fix more specific.

Look at the screenshots whenever they help you judge: always for images, and for contrast, layout or anything where seeing the element changes the fix. Read `page.html` around a failing element when you need its context.

**For each violation,** work out:

- **Description:** one plain-language sentence saying where the problem is and what it means for people. When several elements share a rule, write one shared sentence, then six words or fewer per element.
- **WCAG criterion:** written as `WCAG {version} Level {A|AA} — {number} {name}`, from the tags (`wcag111` → 1.1.1 Non-text Content).
  - 2.2 criteria: 2.4.11, 2.4.13, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8.
  - 2.1 criteria: 1.3.4, 1.3.5, 1.4.10–1.4.13, 2.1.4, 2.5.1–2.5.4, 4.1.3.
  - Everything else is 2.0.
- **Affected users:** pick from screen reader, low vision, colour blind, keyboard-only, voice control, cognitive disability, motor disability, Deaf and hard-of-hearing, touch device, and screen magnification users.
- **Fix:** before-and-after code using the element's actual HTML.
  - Prefer native HTML; suggest ARIA only when native HTML can't do it.
  - Change only the failing element.
  - Write real values for `alt`, `aria-label` and the like, taken from the page's context. Never "image" or "TODO".
  - Mention the framework only when it changes the fix.
  - In a group, the first element gets the full fix, and the rest get a one-line note.
- **Who fixes:** a primary and secondary role from `accessibility-roles.csv`, matched by WCAG criterion. Roughly:
  - Content Authoring: alt text, link text, headings
  - Visual Design: contrast, focus visibility
  - Front-End Development: ARIA, keyboard, structure
  - User Experience (UX) Design: forms, target size, motion
  - Business Analyst: CAPTCHA, business rules
- **Effort:**
  - low: one element
  - medium: a few places, or needs design or content input
  - high: a shared component, or a global change
- **Priority:**
  - now: severe, broad and reasonable effort
  - next: important but needs planning
  - later: minor or narrow
  - All elements under one rule share a bucket. Don't put everything in Now, and if nothing lands in Now, promote the most severe.

**Review alt text, even if the check found no `image-alt` violation.** The check only catches missing alt, not bad alt. For each entry in `images`, decide which kind of image it is:

- **Decorative,** or repeats nearby text: `alt=""`.
- **Functional,** such as a link or button: say what it does, like "Search" or "Ministry name — home". Don't describe how it looks.
- **Informative:** say what it shows that matters here, in one concise sentence. Don't start with "Image of".
- **Complex,** like a chart or map: a short summary, plus a longer description nearby.
- **Images of text:** the alt must contain the full text.

Skip images whose alt is already right. Add a finding for each one that's missing, poor or wrong, and group images that share a defect. Look at each image's screenshot to judge it. If an image failed to load, say the alt text needs confirming against the real image.

**Then look across all findings.** Add any clear failure in the HTML that the check missed, such as a field labelled only by placeholder text. Call out patterns, such as many missing alt texts pointing to a content workflow problem. List `needsReview` items as "needs manual review". The report raises the score if you add a finding more severe than the check's level.

## 3. Write the report

Write your review as `review.json` next to `scan.json`:

```json
{
  "overview": "Two or three sentences on the overall findings: the main barriers, who they affect, any patterns. Don't describe the page.",
  "findings": [
    {
      "page": 1,
      "rule": "image-alt",
      "description": "…",
      "wcag": "WCAG 2.0 Level A — 1.1.1 Non-text Content",
      "affectedUsers": ["Screen reader users"],
      "whoFixes": { "primary": ["Content Authoring"], "secondary": ["Front-End Development"] },
      "effort": "low",
      "priority": "now",
      "notes": { "<selector>": "six words or fewer for this element" },
      "fix": "Markdown with before-and-after code blocks."
    }
  ],
  "manualReview": ["Anything else a person should check by hand."]
}
```

- One finding per scanned violation (matched by `page` and `rule`; `page` defaults to 1).
- For a failure the check missed, add `"added": true` with your own `rule` name, plus `impact`, `help` and `elements` (`[{ "selector", "html" }]`).
- `effort` is low, medium or high. `priority` is now, next or later.

Then render the report:

```bash
node scripts/a11y-report.mjs <folder>/scan.json <folder>/review.json --out a11y-<domain>-<date>.html
```

It merges your review with the scan, embeds the screenshots, and works out the final score. If it lists problems, fix `review.json` and run it again. See `eval/` for a worked example.

Then tell the user:

- the score and the counts by impact
- the Now, Next and Later split
- the two or three findings that matter most, in plain language
- where the report is saved

Remind them that automated checks miss a lot. A full audit also needs keyboard, screen reader and cognitive testing with real people.
