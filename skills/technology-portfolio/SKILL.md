---
name: technology-portfolio
description: Build an inventory of the technology an organization uses today and the services it supports and compile risk assessments to inform strategic priorities.
---

Start by showing the user `references/lesson.html`, as described in `workbench-guide`.

First we need to get a comprehensive list of the technology that the organization runs on within a defined scope, prioritizing the systems that underpin its most critical services. 

1. Ask what the organization is, and what is in scope (whole org, certain teams, departments, etc). Attaching an org chart can be helpful for complex scoping. 
2. Assessing criticality depends more on the underlying service that each piece of technology supports, so help the user define the main services the org/team provides (to the public and internally).
- A service is something that helps someone do something. Name it with a verb, in the words the person using it would use. Examples: "Apply for a fishing licence", "Get help paying rent", "Report a pothole". Services can be for the public or for other staff, and can be fractal but are ultimately the reason the org or team exists.
- A system is any technology used to deliver a service. That includes software, websites, databases, and vendor tools, and also spreadsheets, email, shared drives, and paper forms that get scanned.
- Given these definitions, the user can brain dump everything their team does and then you can propose their key services, and see if it is appropriate. Unless it is very simple, output a simple html file / website (`Technology Inventory`) with a table displaying the key services.
 
2. Then we need to develop a strategy for getting a comprehensive list of the technology to assess. Depending on the organization and user, this could be as easy as attaching an existing spreadsheet, connecting a sharepoint connector/cmdb, or it could involve finding the right contacts, doing a web search of where to find certain settings/admin panels/financial contracts/github/Azure DevOps, creating a spreadsheet template/form, and/or drafting emails to the most likely IT owner(s) for a given area. 
- Ask the user questions to get what you need in order to do as much of the heavy lifting as possible for them. Assume they don't know what tools are available to you in this environment.
- Our goal is to get a comprehensive list but we are trying to reduce overall risk so we will prioritize technology that holds the organizations "crown jewels" and supports high criticality services over smaller items. 

3. Create or copy a blank `Technology Portfolio` csv and html file from the sample in `./references`. Show it to the user.

## Assessment

4. If the user has any results, update the HTML and data with it. 

5. Based on the data the user imports and what you know about the organization, suggest changes to tailor the template to their unique situation. The goal is to calibrates scores that actually help the user understand the highest priorities and risks. 
- You may ask the user questions about their intent or context that might help make this suit their needs better
- You may aggressively modify, simplify, or improve the way the formulas work

6. Invoke the technology-assessment skill against each technology that is added to create a better undersrtanding of each element of risk. 

7. Ask the user if there is any particular risk priority they want to focus on first (security, legacy software, etc). If you have a tool to orchestrate multiple subagents you may run multiple assessments, otherwise go one at a time and then recommend starting a new conversation with a fresh context window for each system.
