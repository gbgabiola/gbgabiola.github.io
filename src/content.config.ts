import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { blogTags } from './content/posts';
import { isCalendarDate } from './content/post-rules.ts';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    // Importing posts.ts above already enforces post-rules.ts; this schema types the entries.
    title: z.string().min(1),
    date: z.string().refine(isCalendarDate, 'Use a valid YYYY-MM-DD date'),
    summary: z.string().min(1),
    tags: z
      .array(
        z.enum(
          Object.keys(blogTags) as [
            keyof typeof blogTags,
            ...(keyof typeof blogTags)[],
          ],
        ),
      )
      .min(1),
  }),
});
export const collections = { blog };
