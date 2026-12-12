export const siteConfig = {
  brandName: 'NutriHarvest',
  primarySlogan: 'Pure Food. Better Living.',
  supportingBengaliLine: 'ভালো খাবারের খোঁজে, আস্থার নতুন ঠিকানা – NutriHarvest!',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://nutriharvest.example.com',
  descriptionBn:
    'প্রাকৃতিক ও পুষ্টিকর খাদ্যপণ্য—Chia Seeds, Rolled Oats, খাঁটি মধু, Mixed Nuts, লাল চাল, কালো চাল, লাল আটা ও সরিষার তেল। সঠিক নেট ওজন ও সারাদেশে হোম ডেলিভারি।',
  delivery: {
    dhakaCharge: process.env.NEXT_PUBLIC_DELIVERY_CHARGE_DHAKA
      ? Number(process.env.NEXT_PUBLIC_DELIVERY_CHARGE_DHAKA)
      : null,
    outsideDhakaCharge: process.env.NEXT_PUBLIC_DELIVERY_CHARGE_OUTSIDE
      ? Number(process.env.NEXT_PUBLIC_DELIVERY_CHARGE_OUTSIDE)
      : null,
  },
} as const;
