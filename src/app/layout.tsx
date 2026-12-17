import type { Metadata, Viewport } from 'next';
import './globals.css';
import { fontVariables } from '@/styles/fonts';
import { ThemeProvider, themeNoFlashScript } from '@/components/providers/ThemeProvider';
import { SiteChrome } from '@/components/chrome/SiteChrome';
import { SITE, SKILL_GROUPS, SOCIALS } from '@/lib/site';
import { pageMetadata } from '@/lib/metadata';

const TITLE = `${SITE.name}, software engineer (backend and cloud)`;

export const metadata: Metadata = {
  ...pageMetadata({ title: TITLE, description: SITE.description, path: '/' }),
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: `%s · ${SITE.name}` },
  applicationName: `${SITE.shortName} Portfolio`,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    // --bg per mode (src/styles/tokens.css); metadata cannot read CSS variables.
    { media: '(prefers-color-scheme: dark)', color: '#0B0912' },
    { media: '(prefers-color-scheme: light)', color: '#EFEBE4' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const jsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE.url}/#person`,
      name: SITE.name,
      url: SITE.url,
      jobTitle: SITE.headline.split(' · ')[0],
      worksFor: { '@type': 'Organization', name: 'HashiCorp' },
      sameAs: SOCIALS.map((s) => s.url),
      knowsAbout: SKILL_GROUPS.flatMap((g) => g.items),
    },
    { '@type': 'WebSite', '@id': `${SITE.url}/#website`, url: SITE.url, name: SITE.name, publisher: { '@id': `${SITE.url}/#person` } },
  ],
}).replace(/</g, '\\u003c');

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeNoFlashScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </head>
      <body>
        <ThemeProvider>
          <SiteChrome>{children}</SiteChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
