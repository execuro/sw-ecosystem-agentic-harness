---
title: Home
layout: home
nav_order: 1
description: The Shopware AI SDK, its four components and how they fit together.
permalink: /
---

# Shopware AI SDK
{: .fs-9 }

Agentic development for Shopware 6 projects. Skills and sub-agents for your
coding agent turn a briefing into a PRD, a PRD into a technical spec, a spec
into tested code, and tested code into a project wiki page.
{: .fs-6 .fw-300 }

[Quick start](quick-start.md){: .btn .btn-primary .fs-5 .mb-4 .mb-md-0 .mr-2 }
[Installation & setup](installation.md){: .btn .fs-5 .mb-4 .mb-md-0 }

---

## One install, four components

The SDK is made of four npm packages, but you install it **once**. The Agentic
Harness is the entry point: its installer sets up your coding agent, and its
`sw-setup` skill brings in the rest.

![The four components of the Shopware AI SDK and how they reach a project](assets/diagrams/sdk-components.svg)

| Component | What it does | How it reaches your project |
| --- | --- | --- |
| [Agentic Harness](components/agentic-harness.md) | The `sw-*` skills and sub-agents, and the installer | `npx ... install` |
| [Dev Knowledgebase](components/knowledge-base.md) | Read-only MCP server with Shopware developer and merchant documentation | Registered by the installer; your agent fetches it at `@latest` |
| [Specs Editor](components/specs-editor.md) | Optional local page to review a PRD or a tech spec | Offered and installed by `sw-setup` |
| [Tender Discovery Tool](components/tender-discovery-tool.md) | Optional local page to work through a client tender | Offered and installed by `sw-setup` |

Works with **Claude Code, OpenAI Codex, GitHub Copilot and Cursor**. Every
package has zero runtime dependencies and no install hooks, and is published by
Execuro UG (haftungsbeschränkt) under the MIT licence.

## From briefing to wiki page

| Step | Skill | Produces |
| --- | --- | --- |
| Set up | `sw-setup` | One readiness table for the development and test environment |
| Discover | `sw-discover-tender` | Confirmed Shopware scope from a client RFI, RFP or RFQ, in `specs/rfp-NNNN-slug-analysis.md` |
| Requirements | `sw-design-requirements` | A business-only PRD, in `specs/<id>-slug.md` |
| Solution | `sw-design-solution` | A technical spec, in `specs/<id>-slug-spec.md` |
| Implement | `sw-implement-feature` | Tested code, test first for each acceptance criterion |
| Verify | `sw-verify-feature` | One per-AC report from three parallel verifiers: tests, architecture, code quality |
| Document | `sw-document-feature` | A feature page in the project wiki, `docs/project-wiki/` |
| Track | `sw-feature-status` | One read-only table of where every feature stands |

While they work, the agents look up Shopware behaviour in the
[Dev Knowledgebase](components/knowledge-base.md) instead of guessing. With
`--editor`, the design and discovery skills open a review page from the
[Specs Editor](components/specs-editor.md) or the
[Tender Discovery Tool](components/tender-discovery-tool.md).

## Where to go next

- [Quick start](quick-start.md): install in one command and check it worked.
- [Your first feature](your-first-feature.md): the daily loop, from a briefing
  to tested code and a wiki page.
- [Installation & setup](installation.md): prerequisites, the install and how
  `sw-setup` completes the environment.
- [Joining a project](joining-a-project.md): a colleague already set it up.
- [Concepts](concepts.md): how it works, and a glossary.
- [Components](components/index.md): what each of the four packages does.
- [Security & data](security.md): what runs, what is allowed, what goes over
  the network.
- [Update](update.md): keep every component current.
- [Uninstallation](uninstallation.md): remove the SDK from a project.
- [Troubleshooting](troubleshooting.md): conflicts, drift and manual steps.
- [Reference](reference.md): every command, flag and file the installer writes.
