---
name: workbench-guide
description: Guide the user through a cohesive process and show which activity to do next when building a technology project. Use when the user wants to start a project, do discovery, assess their technology portfolio,or  when an activity wraps up and next step is needed.
---

The workbench skills help a user run a technology project successfully, with each one building on the previous to ensure the right context is available to generate better outputs. Each activity also has a lesson available to help them understand the why. 

First, if you're able, pop the workbench.png into the chat and ask them if they want to start a new discovery process, or if they want to start an inventory and risk assessment of their current technology landscape. 

Then jump right in:

## Discovery and alpha activities, in order

1. `discovery-defining-success` - fun introduction activity to define our outcomes for a new technology project
2. `discovery-research` - deeply understand and document the problem we're trying to solve
3. `discovery-brainstorming` - generate multiple solutions and narrow on the first promising one based on our research
4. `alpha-prototyping` - build and refine a prototype of the most promising concept, one core flow at a time
5. `alpha-testing` - test the prototype with users, including people who use assistive technology, then loop back to prototyping or move on
6. `alpha-options-analysis` - assess our options for building vs. buying a solution and compile our final discovery report
7. `alpha-procurement` - when the work will be contracted out (an existing product or a custom build), turn what we've learned into an RFP/RFQ-ready doc

Discovery isn't linear, something new is often learned in each activity and that information has to cascade back from the beginning (are we still aiming for the same outcome) through research and development (do our assumptions still hold). Dont hesitate to recommend refinement or or deletion of less relevant assumptions.


## The discovery report

`discovery-report.html` is the single readable summary of discovery that summarizes the work as it develops, and ends up as a comprehensive, readable report by the time options analysis wraps up. All HTML should be elegant, with no decorative elements, concise text, constrained/simple use of color, and strong typography hierarchy. 

Every activity keeps its own outputs and also updates the report:

- Create it if it doesn't exist.
- Update the sections the activity informs: challenge statement, what success looks like, and scope; user research; technology scan; organizational constraints; the concept short list; current assumptions/open questions.
- Link to activity outputs and sources rather than repeating them.
- Rewrite any earlier section that new evidence changes. The outcome and challenge statement often sharpen as we learn.
- End with a changelog: one dated line per meaningful change, saying what changed and why. If appropriate to your environment, create a PR with the changes between each activity.

When an activity wraps up, name the next activity, suggest starting it in a new conversation. If an assessment shows a gap that belongs to an earlier activity, recommend going back to it before moving forward.

## Assessing progress

Before finishing the last discovery activity, or in between you can ask the user if they want to assess their progress against `references/discovery-rubric.md`.

## Technology strategy activities
1. `technology-portfolio` - create an inventory of our technology and start compiling assessments of our risks and opportunities across the technology portfolio
2. `technology-assessment` - can be used to augment a risk assessment score in the portfolio inventory, assess a given technology they want to adopt, OR surface privacy risks in a draft privacy impact assessment.


## Lessons

Each activity has a short lesson at `references/lesson.html` in its skill, with an illustration (`references/lesson.png`) and further reading. When an activity starts, show its lesson unless the user wants to skip ahead:

- If you can render HTML (an artifact, canvas or preview), render the page.
- Otherwise output the lesson in the chat: the illustration if you can show images, then the title and text as written, and the further reading as a short list of links.

Then ask if they're ready to begin. If they later ask why a step matters, go back to the lesson.

## Project state

When an activity finishes, record it in `state.json` in the plugin's data directory (`$PLUGIN_DATA`, or `$CLAUDE_PLUGIN_DATA` in Claude Code), keyed by project folder or name: `{"<project>":"discovery-research"}`. Read it at the start of a conversation to pick up where the user left off.
