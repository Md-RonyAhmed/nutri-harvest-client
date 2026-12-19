import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Geist_Mono, Hind_Siliguri, Plus_Jakarta_Sans } from 'next/font/google';
import { TrackingScripts } from '@/components/analytics/tracking-scripts';
import { ScrollManager } from '@/components/layout/scroll-manager';
import { StorefrontRealtimeSync } from '@/components/realtime/storefront-realtime-sync';
import { siteConfig } from '@/config/site';
import { OrderProvider } from '@/context/order-context';
import './globals.css';

const hindSiliguri = Hind_Siliguri({
  variable: '--font-hind-siliguri',
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: `${siteConfig.brandName} — ${siteConfig.primarySlogan} | প্রাকৃতিক ও পুষ্টিকর খাদ্যপণ্য`,
  description: siteConfig.descriptionBn,
  keywords: [
    'NutriHarvest',
    'Pure Food Better Living',
    'Chia Seeds Bangladesh',
    'Rolled Oats Bangladesh',
    'Pure Honey Bangladesh',
    'Litchi Flower Honey',
    'Mixed Nuts',
    'Red Rice',
    'Mustard Oil',
    'Healthy Food Bangladesh',
  ],
  icons: {
    icon: '/images/nutriharvest-logo.jpg',
    apple: '/images/nutriharvest-logo.jpg',
  },
  alternates: {
    canonical: siteConfig.siteUrl,
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    url: siteConfig.siteUrl,
    siteName: siteConfig.brandName,
    title: `${siteConfig.brandName} — ${siteConfig.supportingBengaliLine}`,
    description: siteConfig.descriptionBn,
    images: [
      {
        url: '/images/nutriharvest-banner-ref.jpg',
        width: 1200,
        height: 675,
        alt: `${siteConfig.brandName} — ${siteConfig.primarySlogan}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.brandName} — ${siteConfig.primarySlogan}`,
    description: siteConfig.descriptionBn,
    images: ['/images/nutriharvest-banner-ref.jpg'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: siteConfig.brandName,
  slogan: siteConfig.primarySlogan,
  description: siteConfig.descriptionBn,
  url: siteConfig.siteUrl,
  logo: `${siteConfig.siteUrl}/images/nutriharvest-logo.jpg`,
  areaServed: {
    '@type': 'Country',
    name: 'Bangladesh',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="bn"
      suppressHydrationWarning
      className={`${hindSiliguri.variable} ${plusJakarta.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('nutriharvest_theme');var d=t==='dark'||((!t||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');}}catch(e){}`,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full bg-background font-sans text-foreground flex flex-col"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <TrackingScripts />
        <StorefrontRealtimeSync />
        <Suspense fallback={null}>
          <ScrollManager />
        </Suspense>
        <OrderProvider>{children}</OrderProvider>
      </body>
    </html>
  );
}
