---
title: Joining a project
parent: Get started
nav_order: 3
description: What to do when you clone a Shopware project where a colleague already set up the SDK.
---

# Joining a project
{: .no_toc }

A colleague already set up the SDK and you just cloned the project. Here is
what is shared through git, what is yours to set up, and the three steps to get
going.
{: .fs-6 .fw-300 }

<details open markdown="block">
  <summary>On this page</summary>
  {: .text-delta }
1. TOC
{:toc}
</details>

## What comes with the repository, and what does not

| Comes with git, if your team commits it | Stays on each developer's machine |
| --- | --- |
| The skills and sub-agents (`.claude/`, `.agents/`, `.codex/`, `.github/`) | The installer's lock and target agents in `var/sw-ai-sdk/`, because Shopware ignores `var/` |
| The router block in `AGENTS.md`, `CLAUDE.md` or `.github/copilot-instructions.md` | `tests/acceptance/.env`, with the test credentials |
| The MCP and permission configuration | Playwright browsers, Node, `shopware-cli`, Docker |
| The documents in `specs/` and the wiki in `docs/project-wiki/` | Editor sessions in `specs/.editor/` and `specs/.rfp/` |
| The acceptance-test project in `tests/acceptance/` | Trust and hook approvals in your coding agent |

## Get going in three steps

### 1. Run the installer once on your machine

```bash
npx -y @execuro-sw-ecosystem/sw-ecosystem-agentic-harness@latest install --agent claude-code
```

Name the coding agents you use with `--agent` (repeatable). Your clone has no
lock file yet, so without `--agent` the installer asks, or, without a terminal,
stops and prints the four commands to choose from.

Files your colleague committed that match the current version are left as they
are. The installer adds only what your machine is missing, such as an agent your
colleague did not install, and records what it wrote in your own lock file.

{: .warning-title }
> Known limitations, verified with version 0.1.18
>
> **1. Machine path in the MCP configuration.** The installer writes the absolute
> path of the project wiki on the machine that ran it into `.mcp.json`,
> `.codex/config.toml`, `.vscode/mcp.json` and `.cursor/mcp.json`. If those files
> were committed from another machine, your install reports a **conflict** on
> `.mcp.json` and rewrites the path in `.codex/config.toml`. To fix the conflict,
> remove the `ShopwareDevKnowledgeBase` entry from `.mcp.json` and run `install`
> again.
>
> **2. Your lock records only your own writes.** Files a colleague installed and
> committed are not recorded in your lock file, so `update` and `uninstall` on
> your machine do not touch them. Let one person update or remove the SDK for the
> project and commit the result.

### 2. Restart and approve

- Restart your coding agent so it reads the new configuration.
- **Claude Code** runs the project hook only in a trusted workspace: trust it
  when asked.
- **Codex** asks every developer to approve the hook once: run `/hooks` and
  approve it. The project must be trusted too.

### 3. Run `sw-setup`

```text
/sw-setup
```

It checks the parts that live on your machine: Node, `shopware-cli`, the
Playwright browsers, `tests/acceptance/.env` and the optional editors. It asks
once, fixes what it can and asks you for the test credentials. Host tools such
as Node or Docker are reported with install advice, never installed.

## Then

- See where every feature stands: `sw-feature-status`.
- Continue a feature a colleague started: pass its existing file, for example
  `/sw-design-solution specs/SHOP-412-delivery-date-spec.md`. The skill continues
  from where the document is.
- New to the workflow? Start with [Your first feature](your-first-feature.md).

## Two people, one feature

The documents in `specs/` are plain files: two people editing the same PRD or
spec at the same time get an ordinary git merge conflict. Agree who owns each
document while it is being designed.

Feature IDs come from your ticket keys, so they do not collide. Without
tickets, the skills use the next free number, and two people working in
parallel can pick the same one: rename one of the files by hand.
