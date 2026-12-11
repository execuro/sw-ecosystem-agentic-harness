---
title: Specs Editor
parent: Components
nav_order: 3
description: An optional local page to review a PRD or a tech spec with your coding agent, instead of in a wall of chat.
---

# Specs Editor
{: .no_toc }

Review a PRD or a tech spec on a local page instead of in a wall of chat.
Optional.
{: .fs-6 .fw-300 }

- npm: `@execuro-sw-ecosystem/sw-specs-editor`
- Source: [execuro/sw-specs-editor](https://github.com/execuro/sw-specs-editor)

<details open markdown="block">
  <summary>On this page</summary>
  {: .text-delta }
1. TOC
{:toc}
</details>

## What it is

Your coding agent starts a small server on `127.0.0.1` and gives you the URL.
On the page you select any block and attach a note, answer open questions, see
the status of requirements and acceptance criteria, and edit Excalidraw
diagrams. When you send a batch of notes, the agent does the work and posts its
reply back onto the page. Nothing runs until you send something.

**One page, one document.** A path ending in `-spec.md` opens a tech-spec
session, anything else a PRD session. The other document of the pair is
available to the agent read-only. A PRD and its spec are separate sessions, and
both can be open at once.

## Installation

The Specs Editor is an optional add-on. The `sw-setup` skill offers it, and if
you accept, installs its skill into each of your coding agents:

```bash
npx -y @execuro-sw-ecosystem/sw-specs-editor@latest install-skill --target <skills dir>
```

`<skills dir>` is the `skills_dir` that `status --json` of the installer reports
for each agent. The command writes one file, `sw-specs-editor/SKILL.md`. There
is nothing else to install: the editor itself runs through `npx`. Reload your
agent session afterwards.

Declining it is a supported setup. Without it, `--editor` on the design skills
stops with one line saying so.

Requires Node 20 or later.

## Use it

Add `--editor` to a design skill:

```text
/sw-design-requirements specs/0007-cart-upsell.md --editor
/sw-design-solution specs/0007-cart-upsell-spec.md --editor
```

`sw-design-solution --editor` on a PRD path opens the matching spec, and
creates it from the template if it does not exist yet.

| Area of the page | What you do |
| --- | --- |
| Overview | Status, confidence, open questions, and the weakest dimension (PRD) or AC coverage and open ADRs (spec) |
| Open questions | Pick an option (one is marked recommended) or type your own answer |
| Annotate | Press `A`, then click a block or highlight text to attach a comment |
| Agent | Chat with the agent; free text counts as a note on this document |
| Queued | Everything not yet sent; **Send** ships it as one batch |
| Diagrams | An Excalidraw canvas for each linked diagram |
| Phase band | Design requirements, Design solution, Implement, with the current phase highlighted |

When a PRD is ready for specification, or a spec is ready for implementation,
the page shows the next command to run.

### What happens when you send

1. The page posts the batch, locks the document and shows **agent working**.
2. The session runs its own design skill on the batch: it applies the answers
   and notes, removes answered questions and rescores the document.
3. The reply lands in the chat with links to the changed blocks.

A long run is never cut off by a timer. If its agent is gone for good,
**Abort run** ends it and applies what you changed in the meantime.

## Where things are written

Session state goes to `specs/.editor/<slug>-prd/` or `<slug>-spec/` in the
project, never to your home directory. The `sw-setup` skill adds that folder to
`.gitignore`.

The CLI and the server never reach the network. `npx` fetches the package the
first time, and the browser fetches the Excalidraw bundle from a pinned CDN when
you open a diagram; offline, the page shows the stored SVG instead. No
telemetry, and no binding beyond `127.0.0.1`.

## Update and uninstall

- **Update:** `sw-setup` re-runs `install-skill` at `@latest`. A current copy
  prints `already up to date`; a different copy is replaced only with
  `--force`. See [Update](../setup/update.md).
- **Uninstall:** `uninstall` of the SDK removes the editor's skill and its
  session folders `specs/.editor/`. Your PRDs and specs stay. To remove only the
  editor, run `uninstall-skill` with the same `--target`:

```bash
npx -y @execuro-sw-ecosystem/sw-specs-editor@latest uninstall-skill --target <skills dir>
```

It removes the one file and keeps a copy you have edited.
