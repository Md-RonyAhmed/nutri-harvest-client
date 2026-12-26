const gaId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '').trim();
const metaPixelId = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '').trim();

export const analyticsConfig = {
  gaMeasurementId: gaId,
  metaPixelId,
  isGaEnabled: /^G-[A-Z0-9]{8,}$/i.test(gaId),
  isMetaPixelEnabled: /^\d{8,20}$/.test(metaPixelId),
} as const;
