export function parseSiteUrl(value: string) {
  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  ) {
    throw new Error(
      'SITE_URL must be an HTTPS origin without a path, query, or credentials.',
    );
  }
  return url.origin;
}

export const siteUrl = parseSiteUrl(
  process.env.SITE_URL || 'https://gbgabiola.vercel.app',
);
