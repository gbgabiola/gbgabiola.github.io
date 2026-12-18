import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getRelatedArticles } from '../src/lib/related-articles.ts';

const article = (slug, tags, date = '2026-12-05') => ({
  slug,
  title: slug,
  tags,
  date,
});

test('specific tag matches outrank broad matches and never suggest the current article', () => {
  const articles = [
    article('checkout', ['nestjs', 'deployment']),
    article('hosting', ['deployment']),
    article('payments', ['nestjs'], '2026-10-10'),
    article('unrelated', ['windows']),
  ];
  const before = structuredClone(articles);
  assert.deepEqual(
    getRelatedArticles(articles, 'checkout').map(({ article, tag }) => [
      article.slug,
      tag,
    ]),
    [
      ['payments', 'nestjs'],
      ['hosting', 'deployment'],
    ],
  );
  assert.deepEqual(articles, before);
});

test('more shared specific tags rank first and the result is capped at three', () => {
  const articles = [
    article('checkout', ['nestjs', 'prisma', 'postgresql']),
    article('one', ['nestjs']),
    article('two', ['nestjs', 'prisma']),
    article('three', ['nestjs', 'prisma', 'postgresql']),
  ];
  assert.deepEqual(
    getRelatedArticles(articles, 'checkout').map(({ article }) => article.slug),
    ['three', 'two', 'one'],
  );
});

test('equally relevant matches prefer newer dates then stable slug order', () => {
  const articles = [
    article('current', ['git']),
    article('older', ['git'], '2026-10-10'),
    article('z', ['git']),
    article('a', ['git']),
  ];
  assert.deepEqual(
    getRelatedArticles(articles, 'current').map(({ article }) => article.slug),
    ['a', 'z', 'older'],
  );
});

test('zero or one match returns only relevant articles without unrelated fallback', () => {
  assert.deepEqual(getRelatedArticles([], 'missing'), []);
  assert.deepEqual(getRelatedArticles([article('a', ['git'])], 'missing'), []);
  assert.deepEqual(
    getRelatedArticles([article('a', ['git']), article('b', ['windows'])], 'a'),
    [],
  );
  const articles = [
    article('a', ['git']),
    article('b', ['git']),
    article('c', ['windows']),
  ];
  assert.deepEqual(
    getRelatedArticles(articles, 'a').map(({ article }) => article.slug),
    ['b'],
  );
});

test('repeated candidate tags cannot inflate relevance', () => {
  const articles = [
    article('current', ['nestjs', 'prisma']),
    article('duplicate', ['nestjs', 'nestjs', 'nestjs']),
    article('both', ['nestjs', 'prisma']),
  ];
  assert.deepEqual(
    getRelatedArticles(articles, 'current').map(({ article }) => article.slug),
    ['both', 'duplicate'],
  );
});
