---
title: Concepts
nav_order: 6
description: The ideas behind the Shopware AI SDK and a glossary of the words the skills use.
---

# Concepts
{: .no_toc }

The few ideas that explain how the SDK behaves, and a glossary of the words you
will meet in its documents and reports.
{: .fs-6 .fw-300 }

<details open markdown="block">
  <summary>On this page</summary>
  {: .text-delta }
1. TOC
{:toc}
</details>

## How it works

**Skills do the work, sub-agents bring the expertise.** A skill is a procedure
your coding agent follows, such as `sw-design-solution`. Inside it, the skill
hands specialist tasks to sub-agents: a product manager, an architect, a QA
engineer, a storefront, backend or administration developer.

**Documents are the contract between steps.** Each step reads the previous
document and writes its own, all in `specs/` of your project. The PRD says what
to build, the spec says how, the verification report says whether it was done.
Because they are plain Markdown files in the repository, you can review them,
edit them and commit them like code.

**Readiness gates.** A step only hands over to the next when its document is
ready: a PRD at 90% confidence, a spec at 5 of 5 criteria. Below that, the agent
keeps asking you questions instead of guessing.

**Look it up, do not guess.** Agents answer questions about stock Shopware from
the Dev Knowledgebase, questions about your features from the project wiki, and
questions about architecture from guidelines and ADRs. A short block in each
agent's entry file, and a hook for research sub-agents, enforce this even
outside the skills.

**Shopware's own tools.** Every console command and build goes through
`shopware-cli`, and code is checked with Shopware's own linters and static
analysis as it is written.

## Glossary

| Term | Meaning |
| --- | --- |
| **AC** (acceptance criterion) | One testable condition a feature must meet, written as Given/When/Then. Numbered `AC-1`, `AC-2`... Each AC gets its own tests |
| **ADR** (architecture decision record) | A file that records one decision affecting the whole project, such as a storage strategy. `proposed` until you accept it, then promoted to the project wiki once built |
| **Briefing** | Your starting point for a feature: a sentence, a ticket, a file, notes or screenshots |
| **Coding agent** | The AI tool you work in: Claude Code, OpenAI Codex, GitHub Copilot or Cursor |
| **Confidence** | How complete a document is. For a PRD, a weighted score in percent; ready at 90%. For a spec, the share of its 5 readiness criteria that are met; ready at 5 of 5 |
| **Conflict** | The installer found a file it did not write at a path it wants. It leaves the file alone and tells you how to resolve it |
| **Continue mode** | Running a design skill on an existing document. It keeps the ID and moves the document forward |
| **Drift** | You edited a file the installer wrote. The installer leaves it alone from then on |
| **Editor mode** | Working on a PRD, spec or tender on a local page instead of in the chat, with `--editor` |
| **Entry file** | The instructions file a coding agent reads at the start of every session: `AGENTS.md`, `CLAUDE.md` or `.github/copilot-instructions.md` |
| **FR** (functional requirement) | One sentence describing a behaviour the feature must have. Numbered `FR-1`, `FR-2`... |
| **ID** | The feature's identifier, from your ticket key (`SHOP-412`) or the next free number (`0008`). It starts every file name of the feature and never changes |
| **Knowledge base, KB** | The Dev Knowledgebase MCP server: Shopware's documentation, rewritten for agents |
| **Lock file** | `var/sw-ai-sdk/harness.lock.json`: what the installer wrote, so it can update or remove exactly that |
| **MCP server** | A tool server your coding agent starts to get extra abilities, here the knowledge base and the Playwright browser |
| **OOTB / Extend / Custom** | How a requirement is met: by stock Shopware out of the box, by extending an existing plugin, or by new code |
| **PRD** (product requirements document) | The what and the why of one feature, in business language. `specs/<id>-<slug>.md` |
| **Project wiki** | Your project's own documentation in `docs/project-wiki/`, written by `sw-document-feature` |
| **Readiness table** | The checklist `sw-setup` prints, one line per part of the environment |
| **Recommended option** | The answer the agent advises for a question, with its reasons. You can always pick another or write your own |
| **Router** | The short block the installer adds to each entry file: which source answers which kind of question |
| **Skill** | A procedure your coding agent follows, invoked by name: `sw-design-requirements`, `sw-setup`... |
| **Spec, tech spec** | The how of one feature: architecture, data, an implementation plan and tests for every AC. `specs/<id>-<slug>-spec.md` |
| **Sub-agent** | A specialist agent a skill delegates to, such as `sw-shopware-architect` |
| **Surface** | Where a feature shows: `storefront` or `administration`. The wiki has one page per surface |
| **Tender** | A client's RFI, RFP or RFQ. `sw-discover-tender` turns it into confirmed Shopware scope |
| **Verification report** | `specs/<id>-<slug>-verification.md`: `pass`, `partly` or `not pass` for every AC |
