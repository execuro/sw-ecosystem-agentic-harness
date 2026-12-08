// What `uninstall` owns, what it leaves, and what it reports as left.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ALL_AGENT_FLAGS, ALL_MARKERS, cleanup, exists, parse, readLock, run, shopwareRepo, snapshot,
} from './helpers.mjs';

function install(root, flags = ALL_AGENT_FLAGS) {
  assert.equal(run(['install', ...flags, '--root', root]).code, 0);
}

function uninstall(root, flags = []) {
  return parse(run(['uninstall', '--yes', ...flags, '--root', root]));
}

function plant(root) {
  for (const [dir, file] of [
    ['.claude/skills/sw-specs-editor', 'SKILL.md'],
    ['.agents/skills/sw-tender-discovery-tool', 'SKILL.md'],
    ['tests/acceptance', 'package.json'],
    ['docs/project-wiki', 'index.md'],
  ]) {
    mkdirSync(join(root, ...dir.split('/')), { recursive: true });
    writeFileSync(join(root, ...dir.split('/'), file), 'mine\n');
  }
  writeFileSync(join(root, '.gitignore'), '# acceptance\ntests/acceptance/.env\n');
}

test('a round trip leaves nothing but the empty top-level directories', () => {
  const root = shopwareRepo({ dirs: ALL_MARKERS });
  try {
    const before = snapshot(root);
    install(root);
    uninstall(root);
    assert.deepEqual(snapshot(root), before);
    assert.equal(exists(root, 'var/sw-ai-sdk'), false);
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

test('left_in_place lists the four kinds and touches none of them', () => {
  const root = shopwareRepo({ dirs: ['.claude', '.codex'] });
  try {
    install(root, ['--agent', 'claude-code', '--agent', 'codex']);
    plant(root);
    const before = snapshot(root);
    const body = uninstall(root);
    const after = snapshot(root);
    for (const path of Object.keys(before)) {
      if (/^(tests|docs)\/|sw-specs-editor|sw-tender-discovery-tool|\.gitignore$/.test(path)) assert.equal(after[path], before[path], path);
    }
    const items = body.left_in_place;
    assert.deepEqual(items.filter((i) => i.kind === 'editor-skill').map((i) => [i.path, i.command]), [
      ['.claude/skills/sw-specs-editor', 'npx -y @execuro-sw-ecosystem/sw-specs-editor@latest uninstall-skill --target .claude/skills'],
      ['.agents/skills/sw-tender-discovery-tool', 'npx -y @execuro-sw-ecosystem/sw-tender-discovery-tool@latest uninstall-skill --target .agents/skills'],
    ]);
    assert.deepEqual(items.find((i) => i.kind === 'gitignore').lines, ['tests/acceptance/.env']);
    assert.ok(items.some((i) => i.kind === 'acceptance-tests'));
    assert.ok(items.some((i) => i.kind === 'project-wiki'));
    assert.equal(exists(root, '.claude/skills/sw-setup'), false);
    assert.match(run(['uninstall', '--yes', '--root', root], { json: false }).stdout, /nothing|Nothing/);
  } finally { cleanup(root); }
});

test('the human summary has a "Left in place" heading', () => {
  const root = shopwareRepo({ dirs: ['.claude'] });
  try {
    install(root, ['--agent', 'claude-code']);
    plant(root);
    const r = run(['uninstall', '--yes', '--root', root], { json: false });
    assert.equal(r.code, 0);
    assert.match(r.stdout, /Left in place/);
    assert.match(r.stdout, /uninstall-skill --target/);
  } finally { cleanup(root); }
});

test('--scope user returns an empty left_in_place', () => {
  const home = shopwareRepo({ dirs: ['.claude'] });
  try {
    plant(home);
    const r = run(['uninstall', '--yes', '--scope', 'user'], { env: { ...process.env, HOME: home, USERPROFILE: home } });
    assert.equal(r.code, 0);
    assert.deepEqual(parse(r).left_in_place, []);
    assert.equal(exists(home, 'tests/acceptance/package.json'), true);
  } finally { cleanup(home); }
});

test('the no-lock path has the same shape and an empty left_in_place', () => {
  const root = shopwareRepo({ dirs: ['.claude'] });
  try {
    plant(root);
    const body = uninstall(root);
    assert.equal(body.ok, true);
    assert.deepEqual(body.left_in_place, []);
    assert.deepEqual(body.kept, []);
    assert.deepEqual(body.errors, []);
  } finally { cleanup(root); }
});

test('reinstall after uninstall works', () => {
  const root = shopwareRepo({ dirs: ALL_MARKERS });
  try {
    install(root);
    uninstall(root);
    install(root);
    assert.ok(readLock(root));
    assert.ok(exists(root, '.claude/agents/sw-qa-engineer.md'));
    assert.ok(exists(root, '.codex/agents/sw-qa-engineer.toml'));
  } finally { cleanup(root); }
});
