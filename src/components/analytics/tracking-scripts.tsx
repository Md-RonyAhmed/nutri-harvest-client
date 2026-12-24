'use client';

import { useEffect } from 'react';
import { Suspense } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { GoogleAnalytics } from '@next/third-parties/google';
import { analyticsConfig } from '@/config/analytics';
import { trackEvent } from '@/lib/analytics';
import { captureUtmParams } from '@/lib/utm';

function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname && !pathname.startsWith('/admin')) {
      trackEvent.pageView();
    }
  }, [pathname]);

  return null;
}

export function TrackingScripts() {
  useEffect(() => {
    captureUtmParams();
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
      {analyticsConfig.isGaEnabled && (
        <GoogleAnalytics gaId={analyticsConfig.gaMeasurementId} />
      )}

      {analyticsConfig.isMetaPixelEnabled && (
        <Script
          id="meta-pixel-init"
          strategy="lazyOnload"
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
    </>
  );
}
