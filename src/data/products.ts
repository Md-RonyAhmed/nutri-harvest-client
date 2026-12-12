import { Product, ProductCategory } from '@/types/product';

export const PRODUCT_CATEGORIES: { id: 'all' | ProductCategory; labelBn: string }[] = [
  { id: 'all', labelBn: 'সব পণ্য' },
  { id: 'nuts', labelBn: 'নাটস ও হানি নাটস' },
  { id: 'seeds-oats', labelBn: 'চিয়া সিডস' },
  { id: 'honey-oil', labelBn: 'খাঁটি মধু' },
];

/**
 * Only products and combos with verified uploaded product photography are listed.
 */
export const PRODUCTS: Product[] = [
  // ================= COMBO PACKS (FIRST PRIORITY) =================
  {
    id: 'combo-quaker-nutrition',
    slug: 'super-healthy-nutrition-combo-pack',
    nameBn: 'সুপার হেলদি নিউট্রিশন কম্বো প্যাক (Quaker Oats)',
    nameEn: 'Super Healthy Nutrition Combo Pack',
    category: 'combo',
    shortDescBn:
      'Quaker Oats (1kg), Mixed Nuts (400g) ও Chia Seeds (200g) — সাথে ১টি গোল্ডেন চামচ একদম ফ্রি!',
    longDescBn:
      'প্রতিদিনের সকালের নাস্তা ও পরিবারের পুষ্টি চাহিদা পূরণে তৈরি আমাদের সেরা নিউট্রিশন কম্বো প্যাক। এতে থাকছে আসল Quaker Oats (1kg), বাছাইকৃত Mixed Nuts (400g), প্রিমিয়াম Chia Seeds (200g) এবং উপহার হিসেবে ১টি গোল্ডেন চামচ সম্পূর্ণ ফ্রি। সীমিত সময়ের জন্য সারাদেশে ফ্রি হোম ডেলিভারি (শর্ত প্রযোজ্য)।',
    highlightsBn: [
      '১টি গোল্ডেন চামচ ফ্রি',
      'সীমিত সময়ে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)',
      'সঠিক নেট ওজন ও এয়ারটাইট প্যাক',
    ],
    badgeBn: 'চামচ ফ্রি',
    image: '/images/products/combo-quaker-nutrition.jpg',
    freeGoldenSpoon: true,
    freeDeliveryNoteBn: 'সীমিত সময়ের জন্য সারাদেশে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)',
    isCombo: true,
    isFeatured: true,
    comboItemsBn: [
      'Quaker Oats (1 kg)',
      'Mixed Nuts (400g)',
      'Chia Seeds (200g)',
      '১টি গোল্ডেন চামচ একদম ফ্রি!',
    ],
    variants: [
      { id: 'combo-quaker-nutrition-std', label: 'Full Combo Pack', price: 1190, regularPrice: 1449 },
    ],
  },
  {
    id: 'combo-nutrition-2',
    slug: 'super-healthy-nutrition-combo-2',
    nameBn: 'সুপার হেলদি নিউট্রিশন কম্বো ২',
    nameEn: 'Super Healthy Nutrition Combo 2',
    category: 'combo',
    shortDescBn:
      'Oats (500g), Mixed Nuts (400g) ও Chia Seeds (200g)-এর সাশ্রয়ী কম্বো প্যাক—সাথে ফ্রি গোল্ডেন চামচ!',
    longDescBn:
      'যারা প্রথমবার স্বাস্থ্যকর নাস্তা শুরু করতে চান, তাদের জন্য আদর্শ প্যাক। Oats (500g), Mixed Nuts (400g) এবং Chia Seeds (200g)-এর সাথে পাচ্ছেন ১টি গোল্ডেন চামচ একদম ফ্রি এবং সারাদেশে ফ্রি ডেলিভারি (সীমিত সময়ের অফার, শর্ত প্রযোজ্য)।',
    highlightsBn: [
      '১টি গোল্ডেন চামচ ফ্রি',
      'সীমিত সময়ে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)',
      'সাশ্রয়ী অফার মূল্য',
    ],
    badgeBn: 'চামচ ফ্রি',
    image: '/images/products/combo-nutrition-2.jpg',
    freeGoldenSpoon: true,
    freeDeliveryNoteBn: 'সীমিত সময়ের জন্য সারাদেশে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)',
    isCombo: true,
    isFeatured: true,
    comboItemsBn: [
      'Oats (500g)',
      'Mixed Nuts (400g)',
      'Chia Seeds (200g)',
      '১টি গোল্ডেন চামচ একদম ফ্রি!',
    ],
    variants: [
      { id: 'combo-nutrition-2-std', label: 'Combo 2 Pack', price: 1090, regularPrice: 1349 },
    ],
  },
  {
    id: 'combo-energy-honey',
    slug: 'energy-and-honey-combo-pack',
    nameBn: 'হেলদি স্টার্ট কম্বো — পুষ্টি ও মধুর সম্ভার',
    nameEn: 'Energy & Honey Combo Pack',
    category: 'combo',
    shortDescBn:
      '১/২ কেজি লিচু ফুলের খাঁটি মধু + ৪০০ গ্রাম মিক্সড নাটস—সারাদিনের প্রাকৃতিক শক্তির দারুণ সমন্বয়।',
    longDescBn:
      'প্রাকৃতিক ও খাঁটি খাবারের অনন্য যুগলবন্দী। এতে থাকছে ৫০০ গ্রাম লিচু ফুলের খাঁটি মধু এবং ৪০০ গ্রাম বাছাইকৃত প্রিমিয়াম মিক্সড নাটস। পরিবারের সবার সকালের নাস্তা বা গিফটের জন্য চমৎকার পছন্দ।',
    highlightsBn: [
      'প্রাকৃতিক ও খাঁটি উপাদান',
      'সীমিত সময়ে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)',
      'গিফট প্যাকিং উপযোগী',
    ],
    badgeBn: 'স্পেশাল অফার',
    image: '/images/products/combo-energy-honey.jpg',
    freeDeliveryNoteBn: 'সীমিত সময়ের জন্য সারাদেশে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)',
    isCombo: true,
    isFeatured: true,
    comboItemsBn: ['লিচু ফুলের খাঁটি মধু (৫০০ গ্রাম / ১/২ কেজি)', 'মিক্সড নাটস (৪০০ গ্রাম)'],
    variants: [
      { id: 'combo-energy-honey-std', label: 'Energy & Honey Pack', price: 999, regularPrice: 1150 },
    ],
  },
  {
    id: 'combo-quaker-2kg',
    slug: 'quaker-oats-2kg-combo-offer',
    nameBn: 'Quaker Oats 2 kg কম্বো অফার',
    nameEn: 'Quaker Oats 2 kg Combo Offer',
    category: 'combo',
    shortDescBn:
      '১০০% হোলগ্রেইন ও ফাইবারসমৃদ্ধ ২ কেজি Quaker Oats কম্বো প্যাক—সাথে থাকছে ফ্রি গোল্ডেন চামচ!',
    longDescBn:
      'পরিবারের নিয়মিত নাস্তার জন্য ২ কেজি (১ কেজি × ২ প্যাক) Quaker Oats কম্বো অফার। মাত্র ৩ মিনিটে রান্না করা যায় এবং এর সাথে পাচ্ছেন ১টি গোল্ডেন চামচ সম্পূর্ণ ফ্রি!',
    highlightsBn: [
      '১টি গোল্ডেন চামচ ফ্রি',
      '১০০% হোলগ্রেইন ওটস',
      '১ কেজি × ২টি সাশ্রয়ী প্যাক',
    ],
    badgeBn: 'চামচ ফ্রি',
    image: '/images/products/combo-quaker-2kg.jpg',
    freeGoldenSpoon: true,
    freeDeliveryNoteBn: 'সীমিত সময়ের জন্য ফ্রি ডেলিভারি অফার (শর্ত প্রযোজ্য)',
    isCombo: true,
    isFeatured: true,
    comboItemsBn: ['Quaker Oats (2 kg — ২টি প্যাক)', '১টি গোল্ডেন চামচ ফ্রি!'],
    variants: [
      { id: 'combo-quaker-2kg-std', label: '2 kg Combo', price: 1080, regularPrice: 1300 },
    ],
  },

  // ================= INDIVIDUAL PRODUCTS (ONLY WITH IMAGES) =================
  {
    id: 'honey-nuts',
    slug: 'premium-honey-nuts',
    nameBn: 'নিউট্রিহারভেস্ট প্রিমিয়াম হানি নাটস',
    nameEn: 'Premium Honey Nuts',
    category: 'nuts',
    shortDescBn: 'খাঁটি মধুর সাথে বাছাইকৃত বাদাম ও বীজের সেরা স্বাদ ও পুষ্টি।',
    longDescBn:
      'খাঁটি প্রাকৃতিক মধুর মধ্যে ডুবানো বাছাইকৃত কাজুবাদাম, কাঠবাদাম, আখরোট, পেস্তা ও স্বাস্থ্যকর বীজ। ১ কেজি বা তার বেশি অর্ডারে সারাদেশে ফ্রি ডেলিভারি (সীমিত সময়ের অফার, শর্ত প্রযোজ্য)।',
    highlightsBn: ['হাইজেনিক ফুড-গ্রেড জার', '১ কেজিতে ফ্রি ডেলিভারি', 'সঠিক নেট ওজন'],
    badgeBn: 'স্পেশাল অফার',
    image: '/images/products/honey-nuts.jpg',
    freeDeliveryNoteBn: '১ কেজি বা তার বেশি অর্ডারে সারাদেশে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)',
    isFeatured: true,
    variants: [
      { id: 'honey-nuts-500g', label: '500g (1/2 kg)', price: 599, regularPrice: 650 },
      { id: 'honey-nuts-1kg', label: '1 kg', price: 1099, regularPrice: 1250 },
    ],
  },
  {
    id: 'mixed-nuts',
    slug: 'energy-booster-mix-nuts-and-seeds',
    nameBn: 'এনার্জি বুস্টার — মিক্সড নাটস অ্যান্ড সিডস',
    nameEn: 'Energy Booster Mix Nuts & Seeds',
    category: 'nuts',
    shortDescBn: 'সুস্থ জীবনযাপনের জন্য কাঠবাদাম, কাজুবাদাম, আখরোট ও প্রাকৃতিক বীজের সুষম মিশ্রণ।',
    longDescBn:
      'বাছাইকৃত প্রিমিয়াম মানের বাদাম, কিসমিস ও পুষ্টিকর বীজের মিশ্রণ। ১ কেজি বা তার বেশি অর্ডারে সারাদেশে ফ্রি ডেলিভারি (সীমিত সময়ের অফার, শর্ত প্রযোজ্য)।',
    highlightsBn: ['প্রিমিয়াম গ্রেড নাটস ও সিডস', '১ কেজিতে ফ্রি ডেলিভারি', 'এয়ারটাইট জার'],
    badgeBn: 'জনপ্রিয়',
    image: '/images/products/mixed-nuts-energy-booster.jpg',
    freeDeliveryNoteBn: '১ কেজি বা তার বেশি অর্ডারে সারাদেশে ফ্রি ডেলিভারি (শর্ত প্রযোজ্য)',
    isFeatured: true,
    variants: [
      { id: 'mixed-nuts-500g', label: '500g (1/2 kg)', price: 590, regularPrice: 645 },
      { id: 'mixed-nuts-1kg', label: '1 kg', price: 1049, regularPrice: 1290 },
    ],
  },
  {
    id: 'chia-seeds',
    slug: 'paraguay-premium-chia-seeds',
    nameBn: 'প্যারাগুয়ের প্রিমিয়াম চিয়া সিডস',
    nameEn: "Paraguay's Premium Chia Seeds",
    category: 'seeds-oats',
    shortDescBn: 'ওমেগা-৩, ফাইবার ও প্রোটিনসমৃদ্ধ প্যারাগুয়ের চিয়া সিডস—সাথে ১টি গোল্ডেন চামচ একদম ফ্রি!',
    longDescBn:
      'প্যারাগুয়ে থেকে সংগৃহীত ১০০% প্রিমিয়াম কোয়ালিটির পরিষ্কার ও ধুলোমুক্ত চিয়া সিডস। প্রতিদিনের স্মুদি, ওটস বা পানির সাথে সহজেই খাওয়া যায়। সাথে পাচ্ছেন ১টি গোল্ডেন চামচ একদম ফ্রি!',
    highlightsBn: ['১টি গোল্ডেন চামচ ফ্রি', 'ওমেগা-৩ ও ফাইবারসমৃদ্ধ', 'এয়ারটাইট জার'],
    badgeBn: 'চামচ ফ্রি',
    image: '/images/products/chia-seeds.jpg',
    freeGoldenSpoon: true,
    isFeatured: true,
    variants: [
      { id: 'chia-250g', label: '250g', price: null },
      { id: 'chia-500g', label: '500g', price: null },
      { id: 'chia-1kg', label: '1 kg', price: null },
    ],
  },
  {
    id: 'mini-honey-nuts',
    slug: 'premium-mini-honey-nuts',
    nameBn: 'প্রিমিয়াম মিনি হানি নাটস (১১টি উপাদান)',
    nameEn: 'Premium Mini Honey Nuts',
    category: 'nuts',
    shortDescBn: '৪০ গ্রাম± মিনি প্যাক—১১টি প্রিমিয়াম বাদাম, বীজ ও খাঁটি মধুর তাৎক্ষণিক শক্তির উৎস।',
    longDescBn:
      'অফিস, ভ্রমণ বা বাচ্চাদের টিফিনের জন্য সুবিধাজনক ৪০ গ্রাম± মিনি প্যাক। এতে রয়েছে ১১টি বাছাইকৃত প্রিমিয়াম বাদাম, বীজ ও খাঁটি মধু।',
    highlightsBn: ['১১টি প্রিমিয়াম উপাদান', '৪০ গ্রাম± হ্যান্ডি প্যাক', 'ভ্রমণ ও টিফিনের উপযোগী'],
    badgeBn: 'স্পেশাল অফার',
    image: '/images/products/mini-honey-nuts.jpg',
    isFeatured: true,
    variants: [{ id: 'mini-honey-nuts-40g', label: '40g± Mini Pack', price: null }],
  },
  {
    id: 'litchi-flower-honey',
    slug: 'litchi-flower-pure-honey',
    nameBn: 'লিচু ফুলের খাঁটি মধু',
    nameEn: 'Litchi Flower Pure Honey',
    category: 'honey-oil',
    shortDescBn: 'মৌসুমি লিচু বাগান থেকে সংগৃহীত প্রাকৃতিক সুবাসযুক্ত খাঁটি মধু (১/২ কেজি, ১ কেজি, ২ কেজি)।',
    longDescBn:
      'সরাসরি লিচু বাগান থেকে সংগৃহীত প্রাকৃতিক ও সুবাসযুক্ত খাঁটি মধু। ফুড-গ্রেড সুরক্ষিত বোতলে ১/২ কেজি, ১ কেজি ও ২ কেজি পরিমাণে পাওয়া যাচ্ছে।',
    highlightsBn: ['প্রাকৃতিক স্বাদ ও ঘ্রাণ', 'ফুড-গ্রেড বোতল', 'সঠিক নেট ওজন'],
    badgeBn: 'বেস্টসেলার',
    image: '/images/products/litchi-honey.jpg',
    isFeatured: true,
    variants: [
      { id: 'litchi-honey-500g', label: '500g (1/2 kg)', price: null },
      { id: 'litchi-honey-1kg', label: '1 kg', price: null },
      { id: 'litchi-honey-2kg', label: '2 kg', price: null },
    ],
  },
];

export const COMBO_PRODUCTS = PRODUCTS.filter((p) => p.isCombo);
export const REGULAR_PRODUCTS = PRODUCTS.filter((p) => !p.isCombo);

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
