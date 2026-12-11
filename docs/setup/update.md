---
title: Update
parent: Install & maintain
nav_order: 2
description: Keep every component of the Shopware AI SDK current.
---

# Update
{: .no_toc }

The four components update on different schedules.
{: .fs-6 .fw-300 }

| What | How it updates |
| --- | --- |
| [Agentic Harness](../components/agentic-harness.md): skills, sub-agents, permission rules, MCP registrations | Re-run `install` at `@latest` |
| [Dev Knowledgebase](../components/knowledge-base.md) and `playwright`, the MCP servers | By themselves. They are registered at `@latest`, so your agent fetches the newest build the next time it starts one |
| [Specs Editor](../components/specs-editor.md), [Tender Discovery Tool](../components/tender-discovery-tool.md) | `sw-setup`, by re-running each package's own `install-skill` at `@latest` |

## Update the Agentic Harness

```bash
npx -y @execuro-sw-ecosystem/sw-ecosystem-agentic-harness@latest install
```

Re-running `install` is safe at any time:

- it rewrites only the files it owns;
- it leaves anything you edited alone and reports it as drift;
- it records the new version in the lock file;
- it prints one line when there is nothing to change.

It reuses the coding agents recorded in the lock file, so no `--agent` is
needed. Restart your coding agent afterwards: every agent reads its
configuration at startup.

{: .warning }
Keep `@latest`. Without it, `npx` can reuse a copy already in its cache or in
the project's `node_modules`, and you would silently keep running the version
you first installed.

### Look before you update

```bash
npx -y @execuro-sw-ecosystem/sw-ecosystem-agentic-harness@latest status
npx -y @execuro-sw-ecosystem/sw-ecosystem-agentic-harness@latest plan
```

`status` reports the installed version, any drift and each agent's
`skills_dir`. `plan` prints the exact diff the update would apply. Neither
writes anything.

### Let `sw-setup` check for you

The `sw-setup` readiness table has a **Package updates** row. It compares the
installed Agentic Harness version with the newest one on npm and, if you answer yes,
runs the update together with the rest of the environment. Being out of date
never blocks readiness, and with no network the row just says it could not
check. The editors are covered by their own row (see below).

## Update the optional editors

`sw-setup` updates them by re-running the same command it installed them with:

```bash
npx -y @execuro-sw-ecosystem/sw-specs-editor@latest install-skill --target <skills dir>
npx -y @execuro-sw-ecosystem/sw-tender-discovery-tool@latest install-skill --target <skills dir>
```

`<skills dir>` is the `skills_dir` that `status --json` reports for each agent.

- A current copy prints `already up to date`.
- An older copy prints `a different copy is already installed`. Replace it with
  `--force`.

There is no version to match between the editors and the Agentic Harness: each editor
updates on its own.

## Update the MCP servers

Nothing to run. `ShopwareDevKnowledgeBase` and `playwright` are registered at
`@latest`, so a restart of your coding agent picks up the newest published
build.

## Upgrading from older versions

The [changelog](https://github.com/execuro/sw-ecosystem-agentic-harness/blob/master/CHANGELOG.md)
records every change. Notes that affect an existing install:

- **Lock file location.** An install recorded at the old `.sw-ai-sdk/` path is
  moved to `var/sw-ai-sdk/` on the next `install`, which also removes the
  `.gitignore` line it no longer needs. Nothing is reinstalled and no declined
  rule is forgotten.
- **Router block.** A block written by an earlier release is upgraded in place.
- **0.1.17.** `uninstall` no longer accepts `--agent`. See
  [Uninstallation](uninstallation.md#upgrading-from-older-versions).
