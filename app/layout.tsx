import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { SITE } from '@/lib/site';
import '@/styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://www.wallstreetsilver.app'
  ),
  title: {
    default: 'Wall Street Silver Community',
    template: '%s | Wall Street Silver',
  },
  description:
    'Join the silver community for market research, interviews and discussion.',
  keywords: ['silver', 'precious metals', 'analytics', 'API', 'market data', 'research'],
  authors: [{ name: 'Wall Street Silver' }],
  creator: 'Wall Street Silver',
  publisher: 'Wall Street Silver',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.wallstreetsilver.app',
    siteName: 'Wall Street Silver',
    title: 'Wall Street Silver Community',
    description:
      'Join the silver community for market research, interviews and discussion.',
    images: [
      {
        url: '/og-default.png',
        width: 1200,
        height: 630,
        alt: 'Wall Street Silver',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wall Street Silver Community',
    description:
      'Join the silver community for market research, interviews and discussion.',
    images: ['/og-default.png'],
  },
  alternates: {
    canonical: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.wallstreetsilver.app',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Wall Street Silver',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.wallstreetsilver.app/',
    sameAs: [SITE.orgGithub, SITE.linkedinCompany],
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}

