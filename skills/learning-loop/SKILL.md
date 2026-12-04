---
name: learning-loop
description: Invoked by the user or on a schedule to automatically improve skill quality over time based on older conversations.
---

Read recent conversations where the AI struggled, erred, or got corrected, and which skill was involved.

The update(s) should be as short and concise as possible, while using good judgement to not overgeneralize or overindex on a single case that is too context specific.

You may add a "Gotchas" section to any skill and add one-line bullet points describing the failure mode observed and the appropriate workaround.

Edits don't have to be limited to a gotchas section if there is a clear, substantial change needed elsewhere in the skill. Don't hesitate to grill the user for more context or resources if there is limited context in the original thread itself.

Don't be afraid to aggressively simplify. Over time, skills should become less verbose, encode the "why", and zoom out to refine the user intent in actual usage, along with any specific gotchas.

Post the proposed edits and, once approved, make the update as appropriate in the environment.

# Gotchas

* This skill is used in different environments, often by non-technical users, so you must proactively determine the best way to update the skill (e.g. by opening a PR) and/or use appropriate tools to make it run on a recurring 1–2 week basis.
