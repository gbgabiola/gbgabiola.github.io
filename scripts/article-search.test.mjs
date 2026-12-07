import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchesArticle } from '../src/lib/article-search.ts';

test('matches all words across titles, summaries, and tags without case sensitivity', () => {
  assert.equal(
    matchesArticle(
      'Checkout with NestJS Retry-safe orders PostgreSQL',
      ' NESTJS   orders ',
    ),
    true,
  );
  assert.equal(
    matchesArticle('Checkout with NestJS', 'nestjs payments'),
    false,
  );
  assert.equal(matchesArticle('Checkout with NestJS', '   '), true);
});

test('normalizes accents and treats special characters as literal text', () => {
  assert.equal(matchesArticle('Café deployment guide', 'cafe'), true);
  assert.equal(matchesArticle('Next.js nextjs', 'next.js'), true);
  assert.equal(matchesArticle('Next.js nextjs', 'nextjs'), true);
  assert.equal(matchesArticle('A normal article', '.*'), false);
  assert.equal(matchesArticle('A normal article', '<script>'), false);
});
