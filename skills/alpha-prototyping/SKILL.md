---
name: alpha-prototyping
description: Turn a short-listed concept into a realistic prototype of the real service, building a full prototype, one core flow at a time with user feedback.
---

Start by showing the user `references/lesson.html`, as described in `workbench-guide`.

# Prerequisites
- `discovery-report.html` with a concept short list and the assumptions each concept rests on (from `discovery-brainstorming`). 

# Prototyping

Build just enough of the service to learn whether a concept works for real users. You can understand the proof of concept built so far, but disregard the implementation. Unlike the brainstorm concepts, this should feel like the real thing so testers react to a realistic looking implementation. 

If you have a development environment available, use the best tool for the job, otherwise build the most realistic version as you can in a single HTML + JS + CSS output.

Work top-down and build **one flow at a time** per run. At each level below, offer 2–3 real options with your recommendation and the trade-off, let the user choose, then go one level deeper.


## Pick a flow
Propose end-to-end flows (one user experience start to finish). Once one is chosen, validate a short spec with the user: user, goal, tasks, assumptions to test, out of scope.

##  Branding
Use the partner's own design system if they have one or website if you can access its assets: install the package if the environment allows, otherwise use it as a reference. 

If you don't have browser tools or ability to run code. Visit their website and take colours and their usage, type and logo URL from the partner's live site (copy the real logo file or URL, or if not, skip the logo don't redraw it). When in doubt prefer very minimal color palette and limited font sizes with strong scale hierarchy with a consistent grid spacing, along with the one most distinctive element of their design language.

## Build 
Build the flow iteratively. Build two approaches with buttons to switch between the two approaches and ask the user which one they like (if either) then remove the first entirely and go deeper.

0. If the user has a prototype flow already, we are updating the same file to support more flows. If not start fresh.
1. Always start with a focus on the overall brand and information architecture needed to support the flows -- this will change each time we add more flows and needs to be aggressively refined. Build 2 and ask for preference, then refactor aggressively.
2. Build the core information architecture and pages/flow steps the user will go through - this could be on one or more pages. Build 2 distinct approaches and ask for any preferences, then refactor to a single improved version based on the response.
3. Build 2 distinct refined, minimal elegant version of the prototype that meets all the specs within the specified flow. Ask which version is preferred and then clean up the final version of the prototype that is ready to be tested.

## Remove AI tells

Testers spot a generated demo instantly and start critiquing it instead of using it. Aggresively cut:
- eyebrow headings, gradients, decorative ornament, icon rows
- labels, numbering, badges and pills that carry nothing the user needs
- stat strips, hero banners, card grids for everything
- descriptive filler, disclaimers, or instructions ("Free to start | takes 10 minutes | privacy guaranteed")
- the prompt or spec leaking into the UI: "Welcome to the accessible, keyboard-first portal", "A simple, plain-language form", notes about what a screen is testing. Design intent is for the team, never the user.

Write what the real service would say to its real users: task-first headings ("Renew your permit", "Check your application"), plain language, figure out the names people actually use for things. 

## Look and refine
On each iteration before showing the user: look at the result, not the code: screenshot it in a browser if you can, and walk the flow as the end user. Fix tells, clutter and dead ends before showing it. Then ask the user for detail refinements, and offer the next level: go deeper on this flow, build the next flow, or stop.

## Deliver
Hand over something the partner can open and click through without help. Update `discovery-report.html`: link the prototype, note which assumption each flow tests, add a changelog line. Next activity: `alpha-testing`, ideally in a new conversation.

