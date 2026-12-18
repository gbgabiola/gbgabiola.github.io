import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// Vercel serves production and Cloudflare serves staging, while local smoke
// checks read only public/_headers. Keep both header sets identical.
const read = (path) =>
  readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const stagingOnly = 'https://portfolio.gbgabiola.workers.dev/*';

function cloudflareHeaders(text) {
  const rules = {};
  let path;
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      path = line.trim();
      rules[path] = {};
      continue;
    }
    const divider = line.indexOf(':');
    rules[path][line.slice(0, divider).trim().toLowerCase()] = line
      .slice(divider + 1)
      .trim();
  }
  return rules;
}

function vercelHeaders(config) {
  return Object.fromEntries(
    config.headers.map(({ source, headers }) => [
      source.replace(/\(\.\*\)$/, '*'),
      Object.fromEntries(
        headers.map(({ key, value }) => [key.toLowerCase(), value]),
      ),
    ]),
  );
}

test('Vercel and Cloudflare send the same response headers', () => {
  const cloudflare = cloudflareHeaders(read('public/_headers'));
  assert.deepEqual(cloudflare[stagingOnly], { 'x-robots-tag': 'noindex' });
  delete cloudflare[stagingOnly];

  assert.deepEqual(vercelHeaders(JSON.parse(read('vercel.json'))), cloudflare);
});
