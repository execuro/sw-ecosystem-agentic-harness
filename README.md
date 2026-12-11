# Shopware Ecosystem Agentic Harness

The `sw-*` skills and sub-agents for Shopware 6 projects: they turn a briefing
into a PRD, a PRD into a technical spec, a spec into tested code, and tested
code into a project wiki page.

It ships as **one npm package carrying an installer**. The installer copies the
skills and agents into whichever coding agents your repository uses and
registers the MCP servers and permission rules they depend on.

- Published by Execuro UG (haftungsbeschränkt) under the MIT licence.
- Installs into **Claude Code, OpenAI Codex, GitHub Copilot and Cursor**.
- Zero runtime dependencies, and no install hooks: nothing executes on your
  machine except the CLI you invoke yourself.

This package is the entry point of the **Shopware AI SDK**: one install sets up
all four of its components (this harness, the Dev Knowledgebase MCP server and
the two optional editors).

**Documentation of the whole SDK: <https://execuro.github.io/sw-ecosystem-agentic-harness/>**
(source in [`docs/`](docs/)).

## Quick start

```bash
npx -y @execuro-sw-ecosystem/sw-ecosystem-agentic-harness@latest install
```

Then restart your coding agent and run the `sw-setup` skill in it: it checks and
completes the rest of the environment and is done when every row of its
readiness table is ticked.

Want to look first? `status` is read-only and `plan` prints the exact diff;
neither writes anything.

| Guide | What it covers |
| --- | --- |
| [Quick start](https://execuro.github.io/sw-ecosystem-agentic-harness/get-started/quick-start.html) | Install in one command and check it worked |
| [Your first feature](https://execuro.github.io/sw-ecosystem-agentic-harness/get-started/your-first-feature.html) | The daily loop, from a briefing to tested code and a wiki page |
| [Installation & setup](https://execuro.github.io/sw-ecosystem-agentic-harness/setup/installation.html) | Prerequisites, the install, `sw-setup` |
| [Update](https://execuro.github.io/sw-ecosystem-agentic-harness/setup/update.html) | Keeping the harness, the MCP servers and the optional editors current |
| [Uninstallation](https://execuro.github.io/sw-ecosystem-agentic-harness/setup/uninstallation.html) | What `uninstall` removes and what it keeps |
| [Components](https://execuro.github.io/sw-ecosystem-agentic-harness/components/) | The four packages of the SDK, one page each |
| [Troubleshooting](https://execuro.github.io/sw-ecosystem-agentic-harness/setup/troubleshooting.html) | Conflicts, drift and manual steps |
| [Installer CLI](https://execuro.github.io/sw-ecosystem-agentic-harness/reference/installer.html) | Every command, flag and file the installer writes |

## What it ships

| Component | Where | Contents |
| --- | --- | --- |
| Skills | `skills/` | 11 `sw-*` skills: `sw-setup`, `sw-discover-tender`, `sw-design-requirements`, `sw-design-solution`, `sw-implement-feature`, `sw-document-feature`, `sw-feature-status`, `sw-verify-feature` and its three verifiers (`-ac-tests`, `-architecture`, `-code-quality`) |
| Sub-agents | `agents/` | `sw-storefront-developer`, `sw-php-backend-developer`, `sw-admin-frontend-developer`, `sw-qa-engineer`, `sw-shopware-architect`, `sw-product-manager`, `sw-tender-editor`, `sw-editor-batch` |
| Codex adapters | `adapters/codex/` | The eight agents as Codex TOML roles, written into `.codex/agents/` |
| Copilot adapters | `adapters/copilot/` | The same eight as `.agent.md`, with Claude tool names mapped to Copilot's |
| Project files | `project/` | The router, the hook, the Cursor rule, permission rules and MCP servers; see `project/README.md` |
| Installer | `bin/`, `lib/` | The `sw-ecosystem-agentic-harness` CLI |

The knowledge-base MCP server (`@execuro-sw-ecosystem/sw-dev-knowledge-base-mcp`)
and the two optional visual editors (`@execuro-sw-ecosystem/sw-specs-editor`,
`@execuro-sw-ecosystem/sw-tender-discovery-tool`) are separate npm packages.
This installer registers the knowledge base as an MCP server; `sw-setup` offers,
installs and updates the editors.

## Commands

| Command | What it does |
| --- | --- |
| `install` | Installs into the resolved coding agents; the same as `apply --yes` |
| `agents` | Shows, or with `--agent` anchors, the coding agents this project targets |
| `status` | Read-only: the target agents, what is installed, what drifted |
| `plan` | The exact changes, written as a diff; writes nothing |
| `apply --yes` | Performs them |
| `uninstall --yes` | Removes the harness for every agent at once |
| `guide` | The install protocol, the single source of truth for skills |

Flags: `--agent claude-code|codex|copilot|cursor` (repeatable), `--scope
project|user`, `--root <path>`, `--yes`, `--json`, `--verbose`. Details in
[Installer CLI](https://execuro.github.io/sw-ecosystem-agentic-harness/reference/installer.html#commands).

## Uninstall

```bash
npx -y @execuro-sw-ecosystem/sw-ecosystem-agentic-harness@latest uninstall --yes
```

It needs the lock file the install wrote, and never touches your `specs/`
documents, project wiki, acceptance tests or plugin code. See
[Uninstallation](https://execuro.github.io/sw-ecosystem-agentic-harness/setup/uninstallation.html).

## Working on the package

```bash
# regenerate every host adapter after editing an agent or a skill
npm run gen

# what CI checks
npm run gen:check
npm test                        # the full suite, zero dependencies
node scripts/check-pack.mjs     # the tarball matches the files allow-list
claude plugin validate .claude-plugin/plugin.json --strict
claude plugin validate .claude-plugin/marketplace.json --strict
claude plugin validate skills --strict
claude plugin validate agents --strict
```

`claude plugin validate <dir>` resolves a directory to one manifest and returns
`contents: []`, so it is not a sufficient gate on its own: hence the four
explicit targets.

`scripts/` is developer tooling, run by hand and by CI. It is not in the
published tarball and never runs on a user's machine.

Every adapter is generated from `agents/*.md` at build time, committed, and
diff-checked in CI, so a bad mapping is a red build here, never a broken
install on your machine.

### The plugin manifests

`plugin.json`, `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`
are kept valid in CI although nothing reads them today. Distribution is the
installer, not a plugin marketplace. **The marketplace manifest in this
repository is development-only.**

### Every `SKILL.md` is capped at 8 KB

Codex's effective skill-body limit is the smallest of the four coding agents',
so it is the budget every skill is written to. Overflow lives in
`reference/*.md` beside each `SKILL.md`, loaded on demand. A test enforces the
cap, so the gate is mechanical rather than a review habit.

### The documentation site

The site in `docs/` documents the whole Shopware AI SDK and lives here until
the `sw-ai-sdk-suite` monorepo exists. It is built by GitHub Pages with the
[just-the-docs](https://just-the-docs.com) theme. Preview it locally with
Ruby 3.3 (the `github-pages` gem does not run on Ruby 4):

```bash
cd docs && bundle install && bundle exec jekyll build --baseurl "" && ruby -run -e httpd _site -p 4000
```

Then open <http://localhost:4000/>. Use `jekyll
build` rather than `jekyll serve`: in our tests `serve` left the links between
pages pointing at `.md` files.

Diagrams live in `docs/assets/diagrams/` as an editable `.excalidraw` source
next to the `.svg` the pages embed. Both are generated from the layouts in
`docs/_diagrams/diagrams.mjs` with `node docs/_diagrams/generate.mjs`. A
diagram refined by hand in Excalidraw is exported to SVG under the same name
and removed from `diagrams.mjs`, so a later run does not overwrite it.

To move the site into `sw-ai-sdk-suite`, copy `docs/` as it is. The
repository's name and address appear only in `docs/_config.yml` (`baseurl`,
`aux_links`, `gh_edit_repository`, `footer_content`) and in a few links to this
repository's issues, changelog and security policy
(`grep -rn "github.com/execuro" docs`). Update those, and the pages that name
the `@execuro-sw-ecosystem/*` packages once they are published under the new
scope.

## Licence

MIT, see [LICENSE](LICENSE). Copyright (c) 2026 Execuro UG
(haftungsbeschränkt).
