---
name: alpha-testing
description: Plan and synthesize usability and accessibility testing of an alpha prototype with real users, including disabled and excluded users, to find out which of our assumptions hold.
---

# Prerequisites
* A clickable prototype from `alpha-prototyping`, and `discovery-report.html` with its assumptions and concept short list. If either is missing, recommend that activity first.
* If the partner has already run sessions, skip to Synthesize.

We test assumptions, not the interface. "People liked it" teaches nothing. "4 of 6 couldn't tell whether they qualified, so 'people know their eligibility' is wrong" teaches a lot.

## 1. Plan
Create `test-plan.html` from `references/test-plan-template.html`.
- **Assumptions first.** Start from the assumption each prototype flow was built to test (it's in the report), add up to three more of the riskiest, and say what we'd see if each were false. Every task traces back to one.
- **Recruit** about five people per user group, including the excluded users named in the research and assistive-technology users. If the partner wants to add them "in a later round", push back: later is when changes cost the most. Staff don't stand in for end users.
- **Tasks** give a goal and context in the user's words, never the name of a screen or button.
- **Moderator script** must not lead. Avoid: "How easy was…", "Would you use this?", "Do you like…", questions that name the UI, and explaining the design when someone is stuck. Prefer "What did you expect?", "What would you do now?", and silence.

## 2. Accessibility pass (before sessions)
Disabled participants should be testing the concept, not a broken prototype.
- **Automated:** if the prototype can be reached by URL, run the accessibility lens in the `technology-assessment` skill (`references/accessibility.md`). Fix blockers in the prototype instead of saving them up as findings.
- **Manual:** do each task with the keyboard only (focus is visible and in a logical order, no traps), once with a screen reader (VoiceOver or NVDA: headings, labels and errors announced), and at 200% zoom.
- Neither replaces the sessions. A prototype doesn't need full WCAG conformance. It needs to not block anyone from the assumption under test.

## 3. Synthesize
The partner brings notes, recordings or transcripts. Create `test-report.html` from `references/test-report-template.html`.
- Report what people did before what they said, and don't present interpretation as observation.
- Each finding has a severity, a count ("3 of 6") and a piece of evidence.
- One person's opinion is a signal, not a finding. The exception: one person blocked by a barrier is critical, even if everyone else got through. Don't average disabled participants into the majority.
- Accessibility findings go in the same list as usability findings, not in an appendix.
- Say what we didn't learn. An untested assumption stays an assumption.

## Discovery report
Update `discovery-report.html` as described in `workbench-guide`. Mark each tested assumption as supported, contradicted, or still open, and link to the evidence. Revise or drop concepts on the short list, and add a changelog line. The next activity is usually another round of `alpha-prototyping` (two or three rounds is normal) or `alpha-options-analysis`.

## Teaching the method
If the user asks why this step matters, how it works, or seems uncertain, read `references/lesson.md` and explain it briefly in your own words, then return to the activity.
