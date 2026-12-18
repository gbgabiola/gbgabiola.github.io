/**
 * Frontmatter rules for blog posts. posts.ts applies them on load, so the
 * build, dev server, smoke checks, and browser tests share one rule set.
 */
export type PostEntry = {
  /** Filename in src/content/blog; the slug is the name without `.md`. */
  filename: string;
  data: Record<string, unknown>;
  body: string;
};

const filenamePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
// Article URLs sit beside these blog routes.
const reservedSlugs = new Set(['search', 'tags']);

export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return (
    !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
  );
}

export function validatePosts(
  entries: readonly PostEntry[],
  blogTags: Readonly<Record<string, string>>,
): string[] {
  const errors: string[] = [];

  for (const { filename, data, body } of entries) {
    const label = JSON.stringify(filename);
    const { title, date, summary, tags } = data;

    if (!filenamePattern.test(filename)) {
      errors.push(
        label +
          ': use lowercase letters, digits, single hyphens, and a .md extension',
      );
    } else if (reservedSlugs.has(filename.slice(0, -3))) {
      errors.push(label + ': reserved article slug');
    }

    if (!body.trim()) errors.push(label + ': Markdown body is blank');
    if (typeof title !== 'string' || !title.trim())
      errors.push(label + ': title must be a nonblank string');
    if (typeof summary !== 'string' || !summary.trim())
      errors.push(label + ': summary must be a nonblank string');
    if (!isCalendarDate(date)) {
      const shown =
        date instanceof Date ? 'an unquoted date' : JSON.stringify(date);
      errors.push(
        label + ': ' + shown + ' is not a valid quoted "YYYY-MM-DD" date',
      );
    }

    if (!Array.isArray(tags)) {
      errors.push(label + ': tags must be an array');
      continue;
    }
    if (!tags.length) errors.push(label + ': add at least one tag');
    const seen = new Set<unknown>();
    for (const tag of tags) {
      if (typeof tag !== 'string' || !Object.hasOwn(blogTags, tag))
        errors.push(
          label +
            ': unknown tag ' +
            JSON.stringify(tag) +
            '; register it in src/content/posts.ts',
        );
      if (seen.has(tag))
        errors.push(label + ': duplicate tag ' + JSON.stringify(tag));
      seen.add(tag);
    }
  }

  return errors;
}
