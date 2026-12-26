import type { Metadata } from 'next';
import { Suspense } from 'react';
import Script from 'next/script';
import { Geist_Mono, Inter, Noto_Serif_Bengali } from 'next/font/google';
import { TrackingScripts } from '@/components/analytics/tracking-scripts';
import { analyticsConfig } from '@/config/analytics';
import { ScrollManager } from '@/components/layout/scroll-manager';
import { SkipLink } from '@/components/layout/skip-link';
import { StorefrontRealtimeSync } from '@/components/realtime/storefront-realtime-sync';
import { siteConfig } from '@/config/site';
import { OrderProvider } from '@/context/order-context';
import { LanguageProvider } from '@/context/language-context';
import './globals.css';

const notoSerifBengali = Noto_Serif_Bengali({
  variable: '--font-noto-serif-bengali',
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: `${siteConfig.brandName} — ${siteConfig.primarySlogan} | Natural & Nutritious Foods`,
  description: siteConfig.descriptionEn,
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
    icon: '/icon.svg',
    apple: '/images/nutriharvest-logo.jpg',
  },
  alternates: {
    canonical: siteConfig.siteUrl,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.siteUrl,
    siteName: siteConfig.brandName,
    title: `${siteConfig.brandName} — ${siteConfig.supportingEnglishLine}`,
    description: siteConfig.descriptionEn,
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
    description: siteConfig.descriptionEn,
    images: ['/images/nutriharvest-banner-ref.jpg'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: siteConfig.brandName,
  slogan: siteConfig.primarySlogan,
  description: siteConfig.descriptionEn,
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
      className={`${notoSerifBengali.variable} ${inter.variable} ${geistMono.variable} h-full scroll-smooth antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('nutriharvest_theme');var d=t==='dark'||((!t||t==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');}}catch(e){}`,
          }}
        />
        {analyticsConfig.isMetaPixelEnabled && (
          <Script
            id="meta-pixel-init"
            strategy="beforeInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${analyticsConfig.metaPixelId}');
                fbq('track', 'PageView');
              `,
            }}
          />
        )}
      </head>
      <body
        suppressHydrationWarning
        className="min-h-full bg-background font-sans text-foreground flex flex-col"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <LanguageProvider>
          <SkipLink />
          <TrackingScripts />
          <StorefrontRealtimeSync enabled={process.env.VERCEL === '1'} />
          <Suspense fallback={null}>
            <ScrollManager />
          </Suspense>
          <OrderProvider>{children}</OrderProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
