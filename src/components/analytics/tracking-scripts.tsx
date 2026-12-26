'use client';

import { useEffect } from 'react';
import { Suspense } from 'react';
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

    </>
  );
}
