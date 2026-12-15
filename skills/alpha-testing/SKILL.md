---
name: alpha-testing
description: Plan and synthesize usability and accessibility testing of an alpha prototype with real users, including disabled and excluded users, to find out which of our assumptions hold.
---

Start by showing the user `references/lesson.html`, as described in `workbench-guide`.

# Prerequisites
* A technology concept and `discovery-report.html` with any research assumptions and concept short list. If either is missing, recommend that activity first.
* If the partner has already run sessions, skip to Synthesize.

We test assumptions, not the interface. "People liked it" teaches nothing. "4 of 6 couldn't tell whether they qualified" teaches a lot.

## 1. Plan
Create `test-plan.html` from `references/test-plan-template.html`.
- **Assumptions first.** Start from the assumption each prototype flow was built to test (it's in the report), and say what we'd see if each were false. 
- **Recruit** about five people per user group, ideally including the excluded users named in the research and assistive-technology users. Staff don't stand in for end users unless they are the only user who will use the technology.
- **Tasks** give a goal and context in the user's words, never the name of a screen or button.
- **Moderator script** must not lead. Avoid: "How easy was…", "Would you use this?", "Do you like…", questions that name the UI, and explaining the design when someone is stuck. Prefer "What did you expect?", "What would you do now?", and silence.

## 2. Accessibility pass (before sessions)
Participants with disabilities should be testing the concept, not a broken prototype.
- **Automated:** if the prototype can be reached by URL, run the accessibility lens in the `technology-assessment` skill (`references/accessibility.md`). Fix blockers beforehand in the prototype instead of saving them up as findings.
- A prototype doesn't need full WCAG conformance, it needs to validate that the approach is on the right track for solving ALL users needs, and will actually improve their current workflow.

## 3. Synthesize
The partner brings notes, recordings or transcripts. Create `test-report.html` from `references/test-report-template.html`.
- Report what people did before what they said, and don't present interpretation as observation.
- Each finding has a severity and a piece of evidence.
- One person's opinion is a signal, not a finding. The exception: one person blocked by a barrier is critical, even if everyone else got through. Don't average disabled participants into the majority.
- Accessibility findings go in the same list as usability findings, not in an appendix.
- Say what we didn't learn. An untested assumption stays an assumption.

## Discovery report
Update `discovery-report.html` as described in `workbench-guide`. Revise or drop concepts on the short list, and add a changelog line. The next activity is usually another round of `alpha-prototyping` or `alpha-options-analysis`.

## Teaching the method
If the user asks why this step matters, how it works, or seems uncertain, read `references/lesson.html` and explain it briefly in your own words, then return to the activity.
