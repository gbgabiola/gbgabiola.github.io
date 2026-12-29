import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import remarkGfm from 'remark-gfm';
import articleLayout from './src/lib/article-layout.ts';
import { siteUrl } from './src/config/site-url.ts';
export default defineConfig({
  site: siteUrl,
  output: 'static',
  fonts: [
    {
      name: 'Source Serif 4',
      cssVariable: '--font-serif',
      provider: fontProviders.fontsource(),
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      name: 'Source Sans 3',
      cssVariable: '--font-sans-text',
      provider: fontProviders.fontsource(),
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
  vite: { plugins: [tailwindcss()] },
  trailingSlash: 'never',
  build: { format: 'file' },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkGfm],
      rehypePlugins: [articleLayout],
      smartypants: false,
    }),
    syntaxHighlight: false,
  },
});
