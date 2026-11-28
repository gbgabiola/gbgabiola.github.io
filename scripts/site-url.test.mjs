import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseSiteUrl } from '../src/config/site-url.ts';

test('canonical origin supports a Cloudflare or custom HTTPS hostname', () => {
  assert.equal(
    parseSiteUrl('https://portfolio.example.com/'),
    'https://portfolio.example.com',
  );
  assert.equal(
    parseSiteUrl('https://portfolio.example.workers.dev'),
    'https://portfolio.example.workers.dev',
  );
});

test('canonical origin rejects insecure URLs and values that would lose paths or leak credentials', () => {
  for (const value of [
    'http://example.com',
    'example.com',
    'https://example.com/blog',
    'https://example.com?test=1',
    'https://example.com#home',
    'https://user:password@example.com',
  ]) {
    assert.throws(() => parseSiteUrl(value));
  }
});
