// What `uninstall` found on disk that this CLI never wrote and never deletes:
// the editor skills `sw-setup` installs through their own packages, the
// `.gitignore` lines and test/wiki scaffolds `sw-setup` writes by hand.
// Read-only; existing paths only.

import { readTextMaybe, abs, isDir } from './fsx.mjs';
import { SKILL_DIR } from './hosts.mjs';

const SCOPE = '@execuro-sw-ecosystem';
const EDITORS = ['sw-specs-editor', 'sw-tender-discovery-tool'];

// The lines `sw-setup` row 11 may have appended, each under a short owner comment.
const GITIGNORE_LINES = [
  '/specs/.editor/',
  '/specs/.rfp/',
  'tests/acceptance/node_modules/',
  'tests/acceptance/.env',
  'tests/acceptance/test-results/',
  'var/verification-screenshots/',
];

/**
 * Read-only. Under `--scope user` the root is the home directory, not a
 * project, so the list is empty; the no-lock path also returns `[]` without
 * detecting, because without a lock there is no install to report against.
 */
export function leftInPlace({ root, scope }) {
  if (scope === 'user') return [];
  const items = [];
  for (const dir of new Set(Object.values(SKILL_DIR))) {
    for (const name of EDITORS) {
      if (!isDir(abs(root, `${dir}/${name}`))) continue;
      items.push({
        kind: 'editor-skill', path: `${dir}/${name}`,
        command: `npx -y ${SCOPE}/${name}@latest uninstall-skill --target ${dir}`,
      });
    }
  }
  projectItems(root, items);
  return items;
}

function projectItems(root, items) {
  const ignore = readTextMaybe(abs(root, '.gitignore'));
  const present = ignore ? GITIGNORE_LINES.filter((l) => ignore.text.split(/\r?\n/).some((x) => x.trim() === l)) : [];
  if (present.length) items.push({ kind: 'gitignore', path: '.gitignore', lines: present });
  if (isDir(abs(root, 'tests/acceptance'))) items.push({ kind: 'acceptance-tests', path: 'tests/acceptance/' });
  if (isDir(abs(root, 'docs/project-wiki'))) items.push({ kind: 'project-wiki', path: 'docs/project-wiki/' });
}
