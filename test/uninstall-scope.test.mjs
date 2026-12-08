// What `uninstall` owns, what it leaves, and what it reports as left.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ALL_AGENT_FLAGS, ALL_MARKERS, cleanup, exists, parse, readJson, readLock, readText, run,
  shopwareRepo, snapshot,
} from './helpers.mjs';

const two = ['--agent', 'claude-code', '--agent', 'codex'];

function install(root, flags) {
  assert.equal(run(['install', ...flags, '--root', root]).code, 0);
}

function uninstall(root, flags = []) {
  return parse(run(['uninstall', '--yes', ...flags, '--root', root]));
}

test('a round trip leaves nothing but the empty top-level directories', () => {
  const root = shopwareRepo({ dirs: ALL_MARKERS });
  try {
    const before = snapshot(root);
    install(root, ALL_AGENT_FLAGS);
    uninstall(root);
    assert.deepEqual(snapshot(root), before);
    assert.equal(exists(root, 'var/sw-ai-sdk'), false);
  } finally { cleanup(root); }
});

test('--agent codex keeps the config claude-code still uses; --agent claude-code then removes it', () => {
  const root = shopwareRepo({ dirs: ['.claude', '.codex'] });
  try {
    install(root, two);
    const body = uninstall(root, ['--agent', 'codex']);
    assert.equal(body.summary.failed, 0);
    assert.ok(readJson(root, '.mcp.json').mcpServers, '.mcp.json entries stay');
    const settings = readJson(root, '.claude/settings.json');
    assert.ok(settings.permissions?.allow?.length, 'settings rules stay');
    assert.ok(settings.hooks, 'the hook registration stays');
    assert.match(readText(root, 'AGENTS.md'), /sw-ecosystem-agentic-harness|harness/i);
    assert.ok(readText(root, 'AGENTS.md').includes('<!--'), 'the router fence stays');
    assert.equal(exists(root, '.codex/agents/sw-qa-engineer.toml'), false);
    assert.equal(exists(root, '.agents/skills/sw-setup/SKILL.md'), false);
    assert.equal(exists(root, '.codex/config.toml'), false, 'the Codex fences are gone');
    assert.ok(body.left_in_place.some((i) => i.kind === 'shared-config' && /claude-code/.test(i.reason)));
    for (const e of readLock(root).fences) assert.deepEqual(e.agents, ['claude-code']);

    uninstall(root, ['--agent', 'claude-code']);
    assert.equal(exists(root, '.mcp.json'), false);
    assert.equal(exists(root, '.claude/settings.json'), false);
    assert.equal(exists(root, 'AGENTS.md'), false);
    assert.equal(exists(root, '.claude/agents/sw-qa-engineer.md'), false);
  } finally { cleanup(root); }
});

test('an agent added later joins an entry that was already written', () => {
  const root = shopwareRepo({ dirs: ['.claude', '.github/agents'] });
  try {
    install(root, ['--agent', 'claude-code']);
    install(root, ['--agent', 'copilot']);
    uninstall(root, ['--agent', 'claude-code']);
    assert.ok(readJson(root, '.mcp.json').mcpServers, 'copilot still reads .mcp.json');
    assert.equal(exists(root, '.claude/agents/sw-qa-engineer.md'), false);
  } finally { cleanup(root); }
});

test('a lock without agents on its shared entries is kept and reported under --agent', () => {
  const root = shopwareRepo({ dirs: ['.claude', '.codex'] });
  try {
    install(root, two);
    const file = join(root, 'var', 'sw-ai-sdk', 'harness.lock.json');
    const lock = readLock(root);
    for (const list of [lock.json_pointers, lock.rules, lock.fences]) for (const e of list) delete e.agents;
    writeFileSync(file, JSON.stringify(lock, null, 2));

    const body = uninstall(root, ['--agent', 'claude-code']);
    assert.ok(readJson(root, '.mcp.json').mcpServers, 'legacy entries are not guessed at');
    assert.ok(body.left_in_place.some((i) => i.kind === 'shared-config' && /older version/.test(i.reason)));
    assert.ok(readLock(root).json_pointers.length > 0);

    uninstall(root);
    assert.equal(exists(root, '.mcp.json'), false, 'a full uninstall still removes them');
  } finally { cleanup(root); }
});

test('a full uninstall removes the editor note, the anchor and var/sw-ai-sdk', () => {
  const root = shopwareRepo({ dirs: ['.claude'] });
  try {
    install(root, ['--agent', 'claude-code']);
    writeFileSync(join(root, 'var', 'sw-ai-sdk', 'sw-setup-editors.json'), '{"sw-specs-editor":"declined"}\n');
    uninstall(root);
    assert.equal(exists(root, 'var/sw-ai-sdk'), false);
    assert.equal(exists(root, 'var'), true);
  } finally { cleanup(root); }
});

test('what the CLI does not own is untouched and listed under left_in_place', () => {
  const root = shopwareRepo({ dirs: ['.claude'] });
  try {
    install(root, ['--agent', 'claude-code']);
    for (const [dir, file] of [
      ['.claude/skills/sw-specs-editor', 'SKILL.md'],
      ['tests/acceptance', 'package.json'],
      ['docs/project-wiki', 'index.md'],
    ]) {
      mkdirSync(join(root, ...dir.split('/')), { recursive: true });
      writeFileSync(join(root, ...dir.split('/'), file), 'mine\n');
    }
    writeFileSync(join(root, '.gitignore'), '# acceptance\ntests/acceptance/.env\n');
    const before = snapshot(root);
    const body = uninstall(root);
    const after = snapshot(root);
    for (const path of Object.keys(before)) {
      if (/^(tests|docs)\/|sw-specs-editor|\.gitignore$/.test(path)) assert.equal(after[path], before[path], path);
    }
    const kinds = Object.fromEntries(body.left_in_place.map((i) => [i.kind, i]));
    assert.equal(
      kinds['editor-skill'].command,
      'npx -y @execuro-sw-ecosystem/sw-specs-editor@latest uninstall-skill --target .claude/skills',
    );
    assert.deepEqual(kinds.gitignore.lines, ['tests/acceptance/.env']);
    assert.ok(kinds['acceptance-tests']);
    assert.ok(kinds['project-wiki']);
    assert.equal(exists(root, '.claude/skills/sw-setup'), false);
  } finally { cleanup(root); }
});

function stripAgents(root) {
  const file = join(root, 'var', 'sw-ai-sdk', 'harness.lock.json');
  const lock = readLock(root);
  for (const list of [lock.json_pointers, lock.rules, lock.fences]) for (const e of list) delete e.agents;
  writeFileSync(file, JSON.stringify(lock, null, 2));
}

test('a legacy lock gets its true owners on the next apply', () => {
  const root = shopwareRepo({ dirs: ['.claude', '.codex'] });
  try {
    install(root, two);
    stripAgents(root);
    install(root, two);
    uninstall(root, ['--agent', 'claude-code']);
    assert.equal(exists(root, '.claude/settings.json'), false, 'only claude-code used it');
    assert.equal(exists(root, '.mcp.json'), false, 'only claude-code used it');
    assert.ok(readText(root, 'AGENTS.md').includes('<!--'), 'codex still reads the router block');
    assert.equal(exists(root, '.claude/hooks/sw-knowledge-routing.mjs'), false);
  } finally { cleanup(root); }
});

test('a hook script stays while its legacy registration stays', () => {
  const root = shopwareRepo({ dirs: ['.claude', '.codex'] });
  try {
    install(root, two);
    stripAgents(root);
    const body = uninstall(root, ['--agent', 'claude-code']);
    assert.ok(readJson(root, '.claude/settings.json').hooks);
    assert.ok(exists(root, '.claude/hooks/sw-knowledge-routing.mjs'));
    assert.ok(body.left_in_place.some((i) => i.path === '.claude/hooks/sw-knowledge-routing.mjs'));
    const paths = body.left_in_place.filter((i) => i.kind === 'shared-config').map((i) => i.path);
    assert.equal(new Set(paths).size, paths.length, 'one item per path');
  } finally { cleanup(root); }
});

test('an agent that never used the shared config is not told it stays', () => {
  const root = shopwareRepo({ dirs: ['.claude', '.codex'] });
  try {
    install(root, ['--agent', 'claude-code']);
    const body = uninstall(root, ['--agent', 'codex']);
    assert.deepEqual(body.left_in_place.filter((i) => i.kind === 'shared-config'), []);
    assert.ok(readJson(root, '.mcp.json').mcpServers);
  } finally { cleanup(root); }
});
