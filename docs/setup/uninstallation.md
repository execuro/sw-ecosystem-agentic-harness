---
title: Uninstallation
parent: Install & maintain
nav_order: 3
description: Remove the Shopware AI SDK from a project with one command, and what uninstall removes and keeps.
---

# Uninstallation
{: .no_toc }

One command removes the whole SDK, for every coding agent at once.
{: .fs-6 .fw-300 }

<details open markdown="block">
  <summary>On this page</summary>
  {: .text-delta }
1. TOC
{:toc}
</details>

## Remove the SDK

From the root of the project:

```bash
npx -y @execuro-sw-ecosystem/sw-ecosystem-agentic-harness@latest uninstall --yes
```

It covers all four components: the
[Agentic Harness](../components/agentic-harness.md) files, the
[Dev Knowledgebase](../components/knowledge-base.md) registration and the skills
of the [Specs Editor](../components/specs-editor.md) and the
[Tender Discovery Tool](../components/tender-discovery-tool.md).

A successful run prints a one-line summary, for example
"Removed the Shopware agentic harness", with how many files were removed and
how many config blocks were reverted. Then **restart your coding agents** so
they drop the removed configuration.

`uninstall` takes `--yes` (required), `--scope`, `--root`, `--json` and
`--verbose`. It does not take `--agent`: it always covers every agent.

{: .warning }
`uninstall` needs the lock file, `var/sw-ai-sdk/harness.lock.json` (or
`.sw-ai-sdk/harness.lock.json` in a project with no `var/` folder). Without a
lock it removes nothing.

If you installed with `--scope user`, uninstall with the same scope:

```bash
npx -y @execuro-sw-ecosystem/sw-ecosystem-agentic-harness@latest uninstall --yes --scope user
```

## What it removes and what it keeps

![What uninstall removes and what it keeps](../assets/diagrams/uninstall.svg)

### Removed

For every agent at once, **even if you edited them**:

- the `sw-*` skill and sub-agent folders the install created, whole, including
  anything you added inside them;
- the files and config entries it wrote into shared folders: MCP server
  registrations, permission rules, the hook registration, the router block in
  your entry files;
- the skills of the two optional editors, Specs Editor and Tender Discovery
  Tool;
- the tool state and temp files: `specs/.editor/`, `specs/.rfp/`,
  `var/verification-screenshots/` and `var/sw-ai-sdk/tender/`;
- on a run without errors, the lock file, the target agents file and
  `sw-setup`'s note.

A shared folder the install created is removed only once it is empty. The
top-level `.agents`, `.claude`, `.codex`, `.cursor`, `.github` and `.vscode`
folders are never removed.

### Kept

These stay, and the output lists them under **Kept** (`kept` in `--json`):

- anything at or under a symlink; a `sw-*` folder that holds a symlink stays
  whole;
- a file that was already there before the install;
- a config file that is no longer valid JSON, or now uses JSONC.

### Never touched

Your project's own work stays exactly where it is. The output lists what
exists of it under `left_in_place`:

- the documents in `specs/` (PRDs, tech specs, tender analyses);
- the project wiki in `docs/project-wiki/`;
- the acceptance-test project in `tests/acceptance/`;
- plugin code and its test scaffolds;
- `.gitignore` lines, including the ones `sw-setup` added;
- your own content in entry files and config files;
- anything else under `var/`.

Remove these by hand if you no longer want them.

## If something fails

After an error the lock keeps only what could not be removed. Fix the cause
reported in the output and run the same command again: it resumes where it
stopped.

## Check that it is gone

```bash
npx -y @execuro-sw-ecosystem/sw-ecosystem-agentic-harness@latest status
```

With nothing left, `status` reports that no coding agent is set up in the
project.

## Upgrading from older versions

- **Locks from 0.1.16 or older** do not record the folders the install
  created. Removing such an install can leave empty top-level folders
  (`.agents`, `.codex`, `.cursor`, `.vscode`) and an empty `"deny": []` in
  `.claude/settings.json`. Remove them by hand.
- **Projects that ran `uninstall --agent` with an earlier version.** That run
  dropped the other agents' files from the lock, so `uninstall --yes` cannot
  find them. To remove everything, delete by hand:
  - the `sw-*` skill folders under `.claude/skills/`, `.agents/skills/`,
    `.github/skills/` and `.cursor/skills/`;
  - the `sw-*` agent files (`.md`, `.toml` or `.agent.md`) under
    `.claude/agents/`, `.codex/agents/`, `.github/agents/` and
    `.cursor/agents/`;
  - `.claude/hooks/sw-knowledge-routing.mjs`,
    `.codex/hooks/sw-knowledge-routing.mjs` and
    `.cursor/rules/sw-shopware-knowledge.mdc`.
- A router block that an older version wrote through a symlinked `CLAUDE.md`
  is kept on uninstall. Remove it by hand.
