import type { Post } from '@/content/posts';

type Article = Pick<Post, 'slug' | 'title' | 'date'>;

export function getAdjacentArticles(articles: readonly Article[], slug: string) {
  const ordered = [...articles].sort((a, b) =>
    a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug),
  );
  const index = ordered.findIndex((article) => article.slug === slug);
  if (index < 0) return {};
  return { previous: ordered[index - 1], next: ordered[index + 1] };
}
