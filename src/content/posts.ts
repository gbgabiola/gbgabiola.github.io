import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { validatePosts, type PostEntry } from './post-rules.ts';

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

const entries: PostEntry[] = readdirSync(directory, { withFileTypes: true })
  .filter((entry) => entry.isFile() && /\.md$/i.test(entry.name))
  .map(({ name }) => {
    const { data, content } = matter(
      readFileSync(join(directory, name), 'utf8'),
    );
    return { filename: name, data, body: content };
  });

// Fail on load so the build, dev server, and tests reject the same mistakes.
const errors = validatePosts(entries, blogTags);
if (errors.length) {
  throw new Error(
    ['Blog validation failed:', ...errors.map((error) => '- ' + error)].join(
      '\n',
    ),
  );
}

export const posts: readonly Post[] = entries.map(
  ({ filename, data }) => ({ ...data, slug: filename.slice(0, -3) }) as Post,
);

export function latestPosts(count: number) {
  return [...posts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, count);
}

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
