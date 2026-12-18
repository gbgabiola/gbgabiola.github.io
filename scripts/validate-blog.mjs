// Loading posts.ts runs the shared frontmatter rules in src/content/post-rules.ts.
const { posts } = await import('../src/content/posts.ts');
console.log('Validated ' + posts.length + ' blog posts.');
