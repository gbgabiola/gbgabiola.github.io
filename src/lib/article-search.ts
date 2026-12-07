function normalize(value: string) {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
}

export function matchesArticle(text: string, query: string) {
  const normalized = normalize(text);
  return normalize(query)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => normalized.includes(term));
}
