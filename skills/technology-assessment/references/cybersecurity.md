# Cybersecurity

This skill creates a cybersecurity risk score by combining risk exposure * likelihood. 

## Exposure:

1. What is the criticality of the technology:

Critical: Halts core operations, major financial/regulatory harm, or threatens safety. Immediate response, high availability. Major: Disrupts key workflows or large user groups; short-term workarounds tolerable. Moderate: Limited or localized disruption with manageable workarounds. Minor: Minimal impact; can wait for standard support windows.

2. Data sensitivity: what is the most sensitive data it holds.
Public: No harm if released. Protected A: Harm to a person or organization. Protected B: Serious harm. Protected C: Extremely grave harm, e.g. to life or safety.


## Likelyhood

If there **is** access to the software codebase. To run a cybersecurity check, look for whichever official cybersecurity skill is available (Chatgpt Daybreak, Claude security scan, etc). If it is not available, do a web search and help the user learn about the relevant capability.

Use the results to mark the risk likelyhood:

4. Critical: Exploitable over the network by anyone, with no login, no action by a victim, and no special conditions. It lets the attacker both read and change data.

3. High: Serious impact, but short of Critical: the attacker needs a login or a victim's action, or the damage is partial (for example, data can be read but not changed).

2. Medium: Limited impact (for example, a small amount of non-sensitive data), with one realistic precondition such as a login.

1. Low: Limited impact, and needs a login or network proximity plus special conditions outside the attacker’s control.


If there is no access to the codebase to scan, research the technology using these heuristics to find the most likely risk level:


1 — Low Risk	The vendor holds a clean SOC 2 Type II or ISO 27001 report (<12 months old), executes a custom DPA with ≤48-hour breach SLAs, supports full BYOK/CMEK encryption, ships documented monthly or better updates, and maintains ≥99.9% historical uptime with transparent post-mortems.
2 — Moderate Risk	The vendor has SOC 2 Type II or ISO 27001 compliance, has some breach terms in EULA, enforces strongest level encryption, maintains at minimum quarterly releases, and documents ≥99.5% uptime.
3 — Elevated Risk The vendor has no up to date security audit level, offers limited security guarantee, lacks documented security controls or ships sporadic updates (6+ months apart), and exhibits <99.0% uptime or no public status history, but shows some evidence of security consciousness such as enforcing MFA.
4 — High Risk	The vendor has no independent security audits or attestations, disclaims data-protection liability or insufficient information, shows any evidence of outdated approaches to security (no MFA, bad password standards), ships updates only 12+ months (stagnant software), and suffers chronic outages or no evidence of active system status monitoring.


