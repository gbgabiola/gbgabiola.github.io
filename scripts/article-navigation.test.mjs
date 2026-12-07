import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAdjacentArticles } from '../src/lib/article-navigation.ts';

const articles = [
  { slug: 'latest', title: 'Latest article', date: '2026-12-05' },
  { slug: 'oldest', title: 'Oldest article', date: '2026-10-10' },
  { slug: 'middle', title: 'Middle article', date: '2026-11-21' },
];

test('previous means older and next means newer without mutating the catalog', () => {
  const before = structuredClone(articles);
  assert.deepEqual(getAdjacentArticles(articles, 'middle'), {
    previous: articles[1], next: articles[0],
  });
  assert.deepEqual(articles, before);
});

test('first, last, single, and missing articles never wrap around', () => {
  assert.deepEqual(getAdjacentArticles(articles, 'oldest'), { previous: undefined, next: articles[2] });
  assert.deepEqual(getAdjacentArticles(articles, 'latest'), { previous: articles[2], next: undefined });
  assert.deepEqual(getAdjacentArticles([articles[0]], 'latest'), { previous: undefined, next: undefined });
  assert.deepEqual(getAdjacentArticles(articles, 'missing'), {});
  assert.deepEqual(getAdjacentArticles([], 'missing'), {});
});

test('same-date articles use slug order consistently', () => {
  const sameDay = [
    { slug: 'b', title: 'B', date: '2026-12-05' },
    { slug: 'a', title: 'A', date: '2026-12-05' },
  ];
  assert.deepEqual(getAdjacentArticles(sameDay, 'a'), { previous: undefined, next: sameDay[0] });
});
