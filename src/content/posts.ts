import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';

export const blogTags = {
  accessibility: 'Accessibility',
  astro: 'Astro',
  cloudflare: 'Cloudflare',
  'command-line': 'Command line',
  deployment: 'Deployment',
  dotfiles: 'Dotfiles',
  git: 'Git',
  github: 'GitHub',
  'github-pages': 'GitHub Pages',
  idempotency: 'Idempotency',
  linux: 'Linux',
  nestjs: 'NestJS',
  networking: 'Networking',
  nextjs: 'Next.js',
  payments: 'Payments',
  paymongo: 'PayMongo',
  postgresql: 'PostgreSQL',
  prisma: 'Prisma',
  search: 'Search',
  ssh: 'SSH',
  theming: 'Theming',
  windows: 'Windows',
  wsl: 'WSL',
} as const;

export type Post = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: readonly (keyof typeof blogTags)[];
};

const directory = join(process.cwd(), 'src/content/blog');

export const posts: readonly Post[] = readdirSync(directory)
  .filter((name) => name.endsWith('.md'))
  .map((name) => {
    const { data } = matter(readFileSync(join(directory, name), 'utf8'));
    return { ...data, slug: name.slice(0, -3) } as Post;
  });

/** Metadata matched by article search: title, summary, tag keys, and tag labels. */
export function postSearchText(post: Pick<Post, 'title' | 'summary' | 'tags'>) {
  return [
    post.title,
    post.summary,
    ...post.tags,
    ...post.tags.map((tag) => blogTags[tag]),
  ].join(' ');
}

const dateFormatter = new Intl.DateTimeFormat('en', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

export function formatPostDate(date: string) {
  return dateFormatter.format(new Date(date));
}
