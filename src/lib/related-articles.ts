import type { Post } from '@/content/posts';

type Article = Pick<Post, 'slug' | 'title' | 'date' | 'tags'>;

// Broad topics are useful matches, but specific technologies carry more weight.
const broadTags = new Set([
  'command-line',
  'deployment',
  'networking',
  'payments',
]);
const weight = (tag: string) => (broadTags.has(tag) ? 1 : 3);

export function getRelatedArticles(articles: readonly Article[], slug: string) {
  const current = articles.find((article) => article.slug === slug);
  if (!current) return [];
  const currentTags = new Set(current.tags);

  return articles
    .filter((article) => article.slug !== slug)
    .map((article) => {
      const sharedTags = [...new Set(article.tags)]
        .filter((tag) => currentTags.has(tag))
        .sort((a, b) => weight(b) - weight(a) || a.localeCompare(b));
      return {
        article,
        sharedTags,
        score: sharedTags.reduce((total, tag) => total + weight(tag), 0),
      };
    })
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.article.date.localeCompare(a.article.date) ||
        a.article.slug.localeCompare(b.article.slug),
    )
    .slice(0, 3)
    .map(({ article, sharedTags }) => ({ article, tag: sharedTags[0] }));
}
