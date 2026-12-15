---
name: alpha-procurement
description: If the user wants to contract work out, either to buy an existing product or a custom build, this skill helsp write a procurement doc (an RFP, RFQ or similar)  that avoids common pitfalls.
---

First ask if they want to get started or learn more. If they want to learn more, use `references/lesson.md`.

## Gather context first

- Read what discovery has produced: the discovery report, `requirements.html`, and any prototype and test findings. If they don't exist, ask briefly: the problem and who has it, what success looks like, rough budget and timeline, what data is involved, and who on the user's side will manage the work. If the need itself is still unclear, suggest discovery before committing money.
- Research, and cite your sources:
  - the user's own procurement policy, dollar limits and approvals, and any RFP or RFQ template or guidelines they're expected to use. If there's a template reference it.
  - the trade agreements and dollar limits that apply, and which ways of buying the cost allows (direct award, invited quotes, open competition).
  - standing offers, supply arrangements, supplier lists or marketplaces the user can already use.
- Ask only what you can't find, then confirm the size and procurement mechanism with the user before drafting.

## Defaults

Keep it proportionate: a small RFQ stays a couple of pages.

- Describe the problem and outcomes. Write needs from user stories and constraints from the research, not feature lists.
- Keep contracts short and modular, with natural stopping points, and ensure payment milestones are for demonstrated working results.
- Judge vendors on what they can show: demos against the user's own scenarios, work samples, trials and references count for more than written claims.
- The user keeps its data, the work it pays for, and knowledge transfer and upskilling needed to run it.
- Set security, privacy, accessibility and digital sovereignty requirements in proportion to the risk (see `technology-assessment/references/`).
- Clarity of who on the user's side owns the technology product and makes decisions.

## Product or custom build

The doc has the same shape either way, but what makes a good result differs:

- **Existing product:** vendors will run demos or a trial with the user's scenarios and data. Quotes should specify configuration from custom development, price the whole life of the contract (seats, licences, growth, hosting, exit costs -- total cost of ownership), and check how the users needs will be integrated into the product roadmap.
- **Custom build:** buy a team's work toward the outcomes, not a fixed spec. Judge vendors on real code or work samples and interviews with the people who'll do the work. The user's org owns the code (open source where it can be for government), a product owner sets priorities, and payment is made for working software.

Mark anything procurement or legal staff must confirm (dollar limits, standard terms, approvals) instead of guessing.

## Review

Offer to check the doc against `references/procurement-rubric.md`, ideally in a separate agent that sees only the files. Make the fixes, ask the user for feedback, and link the doc from the discovery report, updating it as described in `workbench-guide`.
