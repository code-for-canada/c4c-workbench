# Digital sovereignty

Scores two inventory fields, separately: **Sovereignty risk** and **Exit difficulty**.

The lens comes from the [Digital Sovereignty Playbook](https://codefor.ca/digital-sovereignty). It asks whether we can choose our technology, keep it running, control who reaches our data, leave, and keep improving it.

## Sovereignty risk

Could a foreign government or vendor reach our data, cut off service or updates, or limit our choices?

| Level | Looks like |
|---|---|
| Low | Fully Canadian-controlled, or custom software source we could run ourselves. |
| Medium | Foreign vendor with little reach into our data: we hold the keys (still risks shut off), or it runs on our infrastructure and keeps working without the vendor. |
| High | Foreign vendor can reach our data or cut off service or updates. For example, a U.S. company subject to the CLOUD Act or FISA. |
| Critical | High, with no safeguards: the vendor holds all the knowledge, data, and access, there's no tested way to export our data, and there is no legal protection against foreign access. |

**How to score:** find who ultimately owns the vendor, who holds the keys, and whether the system keeps running if the vendor stops. Take the highest level that fits. Hosting the data in Canada doesn't lower the level on its own.

## Exit difficulty

| Level | Time or cost to move to an alternative |
|---|---|
| Low | Under 3 months or $50k |
| Medium | 3–12 months or $50k–$250k |
| High | 1–2 years or $250k–$1M |
| Critical | Over 2 years or over $1M |

**How to score:** estimate what it takes to move the data, rebuild integrations and retrain staff. Use whichever of time or cost is worse.

## Gathering it

Search the web thoroughly before asking anything. Run several searches per question, prefer the vendor's own documents, and cite a source URL for every finding.

1. **Ownership:** the vendor's ultimate parent company and its headquarters. A Canadian subsidiary of a foreign company is still foreign-controlled.
2. **Hosting:** which cloud it runs on, which regions, and whether a Canadian region is offered or in use.
3. **Sub-processors:** the vendor's published sub-processor list, and where each is based.
4. **Foreign access:** its transparency report on government data requests, its stated response to CLOUD Act or FISA orders, and any sovereign-cloud offering.
5. **Keys:** whether customers can be sole custodian of their encryption keys.
6. **Export:** documented bulk export, non-proprietary data formats and APIs, and whether the product is open source.
7. **Alternatives:** open-source or Canadian products that do the same job. These inform Exit difficulty.

Then ask the owner only what's still unknown: usually contract end and exit terms, which key option is actually in use, how many systems connect to it, and whether anyone has tested an export.
