import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatReleaseNotes } from './release-notes.mjs';

const repo = 'https://github.com/owner/site';

test('release notes keep pull request links without author mentions', () => {
  const notes = formatReleaseNotes(`## What's Changed
* fix(blog): correct breadcrumbs by @owner in ${repo}/pull/49
* build(deps): bump the npm group with 3 updates by @dependabot[bot] in ${repo}/pull/43


**Full Changelog**: ${repo}/compare/v1.0.0...v1.0.1`);

  assert.equal(
    notes,
    `## What's Changed
* fix(blog): correct breadcrumbs ([#49](${repo}/pull/49))
* build(deps): bump the npm group with 3 updates ([#43](${repo}/pull/43))

**Full Changelog**: ${repo}/compare/v1.0.0...v1.0.1
`,
  );
  assert.doesNotMatch(notes, /by @/);
});

test('release notes drop the new contributors section', () => {
  const notes = formatReleaseNotes(`## What's Changed
* feat: add search by @owner in ${repo}/pull/2

## New Contributors
* @owner made their first contribution in ${repo}/pull/2

**Full Changelog**: ${repo}/commits/v1.0.0`);

  assert.doesNotMatch(notes, /New Contributors|@owner/);
  assert.match(notes, /\*\*Full Changelog\*\*/);
});

test('titles mentioning "by" keep their wording', () => {
  assert.equal(
    formatReleaseNotes(
      `* feat(blog): recommend articles by shared topics by @owner in ${repo}/pull/5`,
    ),
    `* feat(blog): recommend articles by shared topics ([#5](${repo}/pull/5))\n`,
  );
});

test('notes without generated pull request lines are left intact', () => {
  assert.equal(formatReleaseNotes('Manual note.\r\n'), 'Manual note.\n');
});
