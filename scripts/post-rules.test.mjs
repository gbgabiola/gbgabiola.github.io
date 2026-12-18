import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validatePosts } from '../src/content/post-rules.ts';

const tags = { git: 'Git' };
const data = {
  title: 'First post',
  date: '2024-02-29',
  summary: 'Notes on publishing.',
  tags: ['git'],
};
const entry = (overrides = {}, filename = 'first-post.md') => ({
  filename,
  data: { ...data, ...overrides },
  body: '## Intro',
});

test('accepts a post with valid frontmatter and a leap day', () => {
  assert.deepEqual(validatePosts([entry()], tags), []);
});

test('rejects unsafe filenames and reserved slugs', () => {
  assert.deepEqual(
    validatePosts(
      [
        entry({}, 'First_Post.md'),
        entry({}, 'first-post.MD'),
        entry({}, 'search.md'),
        entry({}, 'tags.md'),
      ],
      tags,
    ),
    [
      '"First_Post.md": use lowercase letters, digits, single hyphens, and a .md extension',
      '"first-post.MD": use lowercase letters, digits, single hyphens, and a .md extension',
      '"search.md": reserved article slug',
      '"tags.md": reserved article slug',
    ],
  );
});

test('rejects impossible dates, blank metadata, and invalid tags', () => {
  assert.deepEqual(
    validatePosts(
      [
        entry({
          date: '2026-02-30',
          title: ' ',
          summary: '',
          tags: ['toString', 'git', 'git'],
        }),
      ],
      tags,
    ),
    [
      '"first-post.md": title must be a nonblank string',
      '"first-post.md": summary must be a nonblank string',
      '"first-post.md": "2026-02-30" is not a valid quoted "YYYY-MM-DD" date',
      '"first-post.md": unknown tag "toString"; register it in src/content/posts.ts',
      '"first-post.md": duplicate tag "git"',
    ],
  );
});

test('requires zero-padded quoted dates and at least one tag', () => {
  assert.deepEqual(
    validatePosts(
      [
        entry({ date: '2024-2-29', tags: [] }),
        entry({ date: new Date('2024-02-29') }),
      ],
      tags,
    ),
    [
      '"first-post.md": "2024-2-29" is not a valid quoted "YYYY-MM-DD" date',
      '"first-post.md": add at least one tag',
      '"first-post.md": an unquoted date is not a valid quoted "YYYY-MM-DD" date',
    ],
  );
});

test('reports malformed frontmatter and blank bodies without throwing', () => {
  assert.deepEqual(
    validatePosts(
      [
        {
          ...entry({ title: undefined, summary: 42, date: null, tags: 'git' }),
          body: '  \n',
        },
      ],
      tags,
    ),
    [
      '"first-post.md": Markdown body is blank',
      '"first-post.md": title must be a nonblank string',
      '"first-post.md": summary must be a nonblank string',
      '"first-post.md": null is not a valid quoted "YYYY-MM-DD" date',
      '"first-post.md": tags must be an array',
    ],
  );
});
