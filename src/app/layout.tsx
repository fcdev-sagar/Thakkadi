import type { Metadata } from 'next';
import Script from 'next/script';
import { Fraunces, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import Header from '@/components/shared/Header';
import Footer from '@/components/shared/Footer';
import JsonLd from '@/components/seo/JsonLd';
import { buildOrganizationSchema, buildWebSiteSchema } from '@/lib/seo/json-ld';
import { PRIVATE_LINK_SCRIPT } from '@/lib/url-params/private-link';

const fraunces = Fraunces({ subsets: ['latin'], axes: ['opsz'], variable: '--font-fraunces', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://thakkadi.in'),
  title: {
    default: 'Thakkadi — Legal Calculator Suite',
    template: '%s | Thakkadi',
  },
  description:
    'Free legal calculators for Indian lawyers — limitation period calculator, Karnataka court fee calculator, and stamp duty calculator. No login required, no data stored. 100% client-side.',
  keywords: [
    'legal calculator',
    'limitation period calculator',
    'court fee calculator',
    'stamp duty calculator Karnataka',
    'Karnataka Court Fees Act 1958',
    'Karnataka Stamp Act 1957',
    'Limitation Act 1963',
    'appeal deadline India',
    'SLP limitation period',
    'Indian law calculator',
    'court fee Karnataka',
    'property registration fee Karnataka',
    'Thakkadi',
  ],
  authors: [{ name: 'Thakkadi' }],
  creator: 'Thakkadi',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'Thakkadi',
    title: 'Thakkadi — Free Legal Calculators for Indian Lawyers',
    description:
      'Calculate limitation periods, Karnataka court fees, and stamp duty. Free, open-source, no login, no data stored.',
    images: [{ url: '/opengraph-image', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Thakkadi — Free Legal Calculators for Indian Lawyers',
    description:
      'Calculate limitation periods, Karnataka court fees, and stamp duty. Free, open-source, no login, no data stored.',
    images: ['/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: 'https://thakkadi.in',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        {/* Must run before any analytics script: moves calculator inputs out of the address. */}
        <script dangerouslySetInnerHTML={{ __html: PRIVATE_LINK_SCRIPT }} />
        <JsonLd data={buildOrganizationSchema()} />
        <JsonLd data={buildWebSiteSchema()} />
      </head>
      <Script
        src="https://cloud.umami.is/script.js"
        data-website-id="adc22b09-8042-41e9-9998-6b2ba6452de9"
        strategy="afterInteractive"
      />
      <body className="antialiased min-h-screen flex flex-col">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Header />
        <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
        <Footer />
        <Script
          id="cloudflare-web-analytics"
          type="module"
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon='{"token":"7ab5d82b81d04b91970c6d30b1c9968b"}'
          strategy="afterInteractive"
        />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-4271G5KQKY"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-4271G5KQKY');
          `}
        </Script>
      </body>
    </html>
  );
}
