---
title: Tender Discovery Tool
parent: Components
nav_order: 4
description: An optional local page to turn a client tender into confirmed Shopware scope, and export the answers to the client's workbook.
---

# Tender Discovery Tool
{: .no_toc }

Work through a client tender on one live page: confirm scope, answer the
client's questions and export the response workbook. Optional.
{: .fs-6 .fw-300 }

- npm: `@execuro-sw-ecosystem/sw-tender-discovery-tool`
- Source: [execuro/sw-tender-discovery-tool](https://github.com/execuro/sw-tender-discovery-tool)

<details open markdown="block">
  <summary>On this page</summary>
  {: .text-delta }
1. TOC
{:toc}
</details>

## What it is

The `sw-discover-tender` skill turns a client's RFI, RFP, RFQ or project plan
into confirmed Shopware scope, in one working document:
`specs/rfp-NNNN-slug-analysis.md`. The Tender Discovery Tool renders that
document as a page on `127.0.0.1` and applies what you do there.

- An agent extracts every requirement into three fixed tabs: **Functional**,
  **Non-functional** and **Project & services**, plus a Project information
  table.
- Each scope item gets a Requirement Coverage (OOTB, Configuration, Extension,
  ISV or Custom), a confidence, an effort figure, assumptions for you to accept,
  and a Client Response.
- You confirm items, answer questions and edit responses in place. Larger
  changes go to the agent as one batch.
- The document is **Ready** when every scope item is confirmed.

It covers scope and effort only: never costs, prices, licence fees or budgets.
It does not design the solution: that is `sw-design-solution`.

## Installation

The Tender Discovery Tool is an optional add-on. The `sw-setup` skill offers
it, and if you accept, installs its skill into each of your coding agents:

```bash
npx -y @execuro-sw-ecosystem/sw-tender-discovery-tool@latest install-skill --target <skills dir>
```

`<skills dir>` is the `skills_dir` that `status --json` of the installer reports
for each agent. There is nothing else to install: the tool runs through `npx`
and has no dependencies.

Declining it is a supported setup. Without it, `--editor` and the `.xlsx`
import on `sw-discover-tender` stop with one line saying so.

{: .note }
Requires Node **20.15** or later, a little newer than the rest of the SDK: it
uses `zlib.crc32` to write the response workbook.

## Use it

Start `sw-discover-tender` with `--editor` and the client's source document:

```text
/sw-discover-tender specs/rfp-0001-acme.xlsx --editor
```

The tool accepts an `.xlsx` or `.csv` workbook or a PDF. It reads the source,
an agent sorts the requirements into the tabs, intake confirms itself and the
analysis starts automatically, in chunks.

| Tab | What it shows |
| --- | --- |
| Overview | Totals, confidence, the export gate, open questions and anything not taken over from the source |
| Project information | 18 fixed rows, editable in place |
| Functional, Non-functional, Project & services | The scope items, one row each: tick to confirm, edit Client Response and Internal note in place |
| Integrations, Glossary, Log | The integrations found, the glossary terms and the log of every run and export |

Notes, chat and decisions on proposed assumptions collect in the **Queued**
block of the Agent panel and go to the agent as one batch.

### Export the response

Ask for it from the page, or from your coding agent:

```text
/sw-discover-tender specs/rfp-0001-acme-analysis.md --export
```

- For an `.xlsx` source, the answers are written into a **copy** of the client's
  own workbook. Styles and dropdowns stay exactly the client's.
- For a CSV or PDF source, the tool builds its own workbook with one tab per
  scope tab.
- Every export writes a new `<base>-response-v<n>.xlsx` and never overwrites an
  existing file. The page can filter the items changed since the last export.

## Where things are written

| Path | What it holds |
| --- | --- |
| `specs/rfp-NNNN-slug-analysis.md` | The working document. Yours, committed with the project |
| `specs/.rfp/<slug>/` | Side files: proposals memory, re-estimate queue. Ignored by git |
| `specs/.editor/` | Page session state. Ignored by git |
| `var/sw-ai-sdk/tender/partner-profile.md` | Your partner profile, shared by every tender of this project |

The tool binds only to `127.0.0.1`. `sw-setup` adds the side folders to
`.gitignore`.

## Update and uninstall

- **Update:** `sw-setup` re-runs `install-skill` at `@latest`. A current copy
  prints `already up to date`; a different copy is replaced only with
  `--force`. See [Update](../setup/update.md).
- **Uninstall:** `uninstall` of the SDK removes the tool's skill, `specs/.rfp/`,
  `specs/.editor/` and `var/sw-ai-sdk/tender/`. Your analysis documents and
  exported workbooks stay. To remove only the tool, run `uninstall-skill` with
  the same `--target`:

```bash
npx -y @execuro-sw-ecosystem/sw-tender-discovery-tool@latest uninstall-skill --target <skills dir>
```

It keeps a copy of the skill you have edited.
