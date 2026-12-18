import { name, version } from '../../package.json';
import { profile } from '@/content/profile';
import { siteUrl } from './site-url';

export const site = {
  brand: name,
  establishedYear: 2018,
  version,
  url: siteUrl,
  supportUrl: 'https://buymeacoffee.com/gbgabiola',
  // Google Search Console ownership token, rendered on the home page only.
  googleSiteVerification: 'A1Y6KsjstUDK-LCkO7AEIHVkJ6JUwfo1zVITylyYAf4',
  title: `${profile.nickname} - ${profile.role}`,
  description: `Portfolio of ${profile.nickname}, a software engineer and full stack developer working across web interfaces and backend APIs.`,
  navigation: [
    { href: '/about', label: 'About' },
    { href: '/works', label: 'Works' },
    { href: '/blog', label: 'Articles' },
    { href: '/contact', label: 'Contact' },
  ],
};
