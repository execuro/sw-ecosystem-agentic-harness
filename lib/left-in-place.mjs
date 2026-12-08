// What `uninstall` found on disk that this CLI never wrote and never deletes:
// the editor skills `sw-setup` installs through their own packages, the
// `.gitignore` lines and test/wiki scaffolds `sw-setup` writes by hand, and
// shared config another agent still uses. Read-only; existing paths only.

import { readTextMaybe, abs, isDir } from './fsx.mjs';
import { SKILL_DIR } from './hosts.mjs';

const SCOPE = '@execuro-sw-ecosystem';
const EDITORS = ['sw-specs-editor', 'sw-tender-discovery-tool'];

// The lines `sw-setup` row 11 appends, each under a short owner comment.
const GITIGNORE_LINES = [
  '/specs/.editor/',
  '/specs/.rfp/',
  'tests/acceptance/node_modules/',
  'tests/acceptance/.env',
  'tests/acceptance/test-results/',
  'var/verification-screenshots/',
];

/** `shared` is the config entries other agents still own: `{target, reason}`. */
export function leftInPlace({ root, scope }, shared = []) {
  // A user-scope root is the home directory: its tests and wikis are not a project's.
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
  const ignore = readTextMaybe(abs(root, '.gitignore'));
  const present = ignore ? GITIGNORE_LINES.filter((l) => ignore.text.split(/\r?\n/).some((x) => x.trim() === l)) : [];
  if (present.length) items.push({ kind: 'gitignore', path: '.gitignore', lines: present });
  if (isDir(abs(root, 'tests/acceptance'))) items.push({ kind: 'acceptance-tests', path: 'tests/acceptance/' });
  if (isDir(abs(root, 'docs/project-wiki'))) items.push({ kind: 'project-wiki', path: 'docs/project-wiki/' });
  for (const s of new Map(shared.map((x) => [x.target, x])).values()) items.push({ kind: 'shared-config', path: s.target, reason: s.reason });
  return items;
}
