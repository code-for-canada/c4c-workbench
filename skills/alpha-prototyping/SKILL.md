---
name: alpha-prototyping
description: Turn a short-listed concept into a realistic prototype of the real service, one core flow at a time, with the partner choosing what to build at each level from riskiest assumption down to screen detail.
---

# Prerequisites
- `discovery-report.html` with a concept short list and the assumptions each concept rests on (from `discovery-brainstorming`). If there isn't one, recommend going back to brainstorming first.

# Prototyping

Build just enough of the service to learn whether a concept works for real users. Unlike the brainstorm click-throughs, it should feel like the real thing so testers react to the service, not a mockup. It's still throwaway: fake data, no backend.

Work top-down and build **one flow at a time**. At each level below, offer 2–3 real options with your recommendation and the trade-off, let the user choose, then go one level deeper.

## 1. What to learn
Which concept, and which of its assumptions is riskiest: the one that would sink the concept if it's wrong. That decides what to build first.

## 2. Which flow
Propose end-to-end flows (one user, one goal, start to finish) that would test that assumption. Once one is chosen, write a short spec into the report: user, goal, assumption under test, steps, data, out of scope.

## 3. Brand
Use the partner's own design system if they have one: install the package if the environment allows, otherwise use it as a reference. Only use a system for that exact organization (not Ontario's for the City of Toronto).
- [Code for Canada](https://github.com/code-for-canada/ui)
- [Government of Canada (GC Design System)](https://github.com/cds-snc/gcds-components)
- [Government of Alberta](https://github.com/GovAlta/ui-components)
- [City of Calgary](https://summit.calgary.ca/components.html) (reference)
- [British Columbia](https://github.com/bcgov/design-system)
- [Nova Scotia](https://nsgov.github.io/patternlibrary/) (reference)

Otherwise take colours, type and logo from the partner's live site (copy the real logo file, don't redraw it), or fall back to `references/brand.md`.

## 4. Which screens and states
List the screens and states the flow needs, including the ones testers will actually hit (errors, empty results, "what happens next"), and confirm before building.

In a plain chat, plain HTML/CSS/JS is fine. In a coding environment, use everything available: the project's framework, design-system packages, its build and deploy pipeline.

## 5. Build without AI tells
Testers spot a generated demo instantly and start critiquing it instead of using it. Cut:
- eyebrow headings, gradients, decorative ornament, icon rows
- labels, badges and pills that carry nothing the user needs
- stat strips, hero banners, card grids for everything
- descriptive filler ("Easily manage everything in one place")
- the prompt or spec leaking into the UI: "Welcome to the accessible, keyboard-first portal", "A simple, plain-language form", notes about what a screen is testing. Design intent is for the team, never the user.

Write what the real service would say to its real users: task-first headings ("Renew your permit", "Check your application"), plain language, the partner's actual names for things. Mock data should look real: plausible Canadian names, addresses, file numbers, dates and amounts, including the mess (long names, missing fields, mixed statuses).

## 6. Look and refine
Look at the result, not the code: screenshot it in a browser if you can, and walk the flow as the end user. Fix tells, clutter and dead ends before showing it. Then ask the user for detail refinements, and offer the next level: go deeper on this flow, build the next flow, or stop.

## 7. Deliver
Hand over something the partner can open and click through without help. Update `discovery-report.html` per `workbench-guide`: link the prototype and spec, note which assumption each flow tests, add a changelog line. Next activity: `alpha-testing`, ideally in a new conversation.

## Teaching the method
If the user asks why this step matters or seems uncertain, read `references/lesson.md` and explain briefly in your own words, then return to the activity.
