import { Product, ProductCategory } from '@/types/product';

export const PRODUCT_CATEGORIES: { id: 'all' | ProductCategory; labelBn: string }[] = [
  { id: 'all', labelBn: 'সব পণ্য' },
  { id: 'nuts', labelBn: 'নাটস ও ড্রাই ফ্রুটস' },
  { id: 'seeds-oats', labelBn: 'সিডস ও ওটস' },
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
    nameBn: 'সুপার হেলদি নিউট্রিশন কম্বো-২ (Quaker Oats)',
    nameEn: 'Super Healthy Nutrition Combo-2',
    category: 'combo',
    shortDescBn:
      'Quaker Rolled Oats (1kg), Mixed Nuts (400g) ও Chia Seeds (200g) — সাথে ১টি গোল্ডেন স্পুন ও সারা দেশে ফ্রি ডেলিভারি!',
    longDescBn:
      'প্রতিদিনের সকালের নাস্তা ও পরিবারের পুষ্টি চাহিদা পূরণে তৈরি আমাদের সেরা নিউট্রিশন কম্বো-২ প্যাক। এতে থাকছে আসল Quaker Rolled Oats (1kg), বাছাইকৃত Mixed Nuts (400g), প্রিমিয়াম Chia Seeds (200g) এবং উপহার হিসেবে ১টি গোল্ডেন স্পুন সম্পূর্ণ ফ্রি। সারা বাংলাদেশে ফ্রি হোম ডেলিভারি।',
    highlightsBn: [
      '১টি গোল্ডেন স্পুন ফ্রি',
      'সারা দেশে ফ্রি ডেলিভারি',
      'সাশ্রয় ৳৩৫০ • সঠিক নেট ওজন',
    ],
    badgeBn: 'সাশ্রয় ৳৩৫০',
    image: '/images/products/quaker-combo-final.jpeg',
    secondaryImage: '/images/products/quaker-combo-ang2.jpeg',
    freeGoldenSpoon: true,
    freeDeliveryNoteBn: 'সারা দেশে ফ্রি ডেলিভারি',
    isCombo: true,
    isFeatured: true,
    comboItemsBn: [
      'Quaker Rolled Oats (1 kg)',
      'Mixed Nuts (400g)',
      'Chia Seeds (200g)',
      '১টি গোল্ডেন স্পুন একদম ফ্রি!',
    ],
    variants: [
      { id: 'combo-quaker-nutrition-std', label: 'Full Combo Pack', price: 1099, regularPrice: 1449 },
    ],
  },
  {
    id: 'combo-nutrition-2',
    slug: 'super-healthy-nutrition-combo-2',
    nameBn: 'সুপার হেলদি নিউট্রিশন কম্বো-১ (FoodCare Oats)',
    nameEn: 'Super Healthy Nutrition Combo-1',
    category: 'combo',
    shortDescBn:
      'FoodCare Rolled Oats (500g), Mixed Nuts (400g) ও Chia Seeds (200g) — সাথে ফ্রি গোল্ডেন স্পুন ও ফ্রি ডেলিভারি!',
    longDescBn:
      'প্রতিদিনের স্বাস্থ্যকর নাস্তার জন্য আদর্শ প্যাক। ১০০% অস্ট্রেলিয়ান FoodCare Rolled Oats (500g), Mixed Nuts (400g) এবং Chia Seeds (200g)-এর সাথে পাচ্ছেন ১টি গোল্ডেন স্পুন একদম ফ্রি এবং সারা দেশে ফ্রি ডেলিভারি।',
    highlightsBn: [
      '১টি গোল্ডেন স্পুন ফ্রি',
      'সারা দেশে ফ্রি ডেলিভারি',
      'সাশ্রয় ৳৩৫০ • অফার মূল্য',
    ],
    badgeBn: 'সাশ্রয় ৳৩৫০',
    image: '/images/products/foodcare-combo-final.jpeg',
    secondaryImage: '/images/products/foodcare-combo-ang2-1-1.jpeg',
    freeGoldenSpoon: true,
    freeDeliveryNoteBn: 'সারা দেশে ফ্রি ডেলিভারি',
    isCombo: true,
    isFeatured: true,
    comboItemsBn: [
      'FoodCare Rolled Oats (500g)',
      'Mixed Nuts (400g)',
      'Chia Seeds (200g)',
      '১টি গোল্ডেন স্পুন একদম ফ্রি!',
    ],
    variants: [
      { id: 'combo-nutrition-2-std', label: 'Combo-1 Pack', price: 999, regularPrice: 1349 },
    ],
  },
  {
    id: 'combo-energy-honey',
    slug: 'energy-and-honey-combo-pack',
    nameBn: 'লিচু মধু ও মিক্সড নাটস কম্বো (500g + 400g)',
    nameEn: 'Lichi Honey + Mixed Nuts Combo',
    category: 'combo',
    shortDescBn:
      '৫০০ গ্রাম লিচু ফুলের খাঁটি মধু + ৪০০ গ্রাম মিক্সড নাটস — সাথে ফ্রি গোল্ডেন স্পুন ও সারা দেশে ফ্রি ডেলিভারি!',
    longDescBn:
      'প্রাকৃতিক ও খাঁটি খাবারের অনন্য যুগলবন্দী। এতে থাকছে ৫০০ গ্রাম লিচু ফুলের খাঁটি মধু, ৪০০ গ্রাম বাছাইকৃত প্রিমিয়াম মিক্সড নাটস এবং ১টি গোল্ডেন স্পুন একদম ফ্রি। সারা দেশে ফ্রি ডেলিভারি।',
    highlightsBn: [
      '১টি গোল্ডেন স্পুন ফ্রি',
      'সারা দেশে ফ্রি ডেলিভারি',
      'সাশ্রয় ৳৪০১ • প্রাকৃতিক উপাদান',
    ],
    badgeBn: 'সাশ্রয় ৳৪০১',
    image: '/images/products/honey-with-mixed-nuts-combo.jpeg',
    secondaryImage: '/images/products/honey-with-nuts-combo-ang2.jpeg',
    freeGoldenSpoon: true,
    freeDeliveryNoteBn: 'সারা দেশে ফ্রি ডেলিভারি',
    isCombo: true,
    isFeatured: true,
    comboItemsBn: [
      'লিচু ফুলের খাঁটি মধু (500g)',
      'মিক্সড নাটস (400g)',
      '১টি গোল্ডেন স্পুন একদম ফ্রি!',
    ],
    variants: [
      { id: 'combo-energy-honey-std', label: 'Honey + Nuts Pack', price: 999, regularPrice: 1400 },
    ],
  },
  {
    id: 'combo-quaker-2kg',
    slug: 'quaker-oats-2kg-combo-offer',
    nameBn: 'Quaker Oats 2 kg কম্বো অফার',
    nameEn: 'Quaker Oats 2 kg Combo Offer',
    category: 'combo',
    shortDescBn:
      '১০০% হোলগ্রেইন ও ফাইবারসমৃদ্ধ ২ কেজি (2 x 1 kg) Quaker Oats কম্বো — সাথে ফ্রি গোল্ডেন স্পুন ও ফ্রি ডেলিভারি!',
    longDescBn:
      'পরিবারের নিয়মিত নাস্তার জন্য ২ কেজি (১ কেজি × ২ ব্যাগ) Quaker Oats কম্বো অফার। মাত্র ৩ মিনিটে রান্না করা যায় এবং এর সাথে পাচ্ছেন ১টি গোল্ডেন স্পুন সম্পূর্ণ ফ্রি ও সারা দেশে ফ্রি ডেলিভারি!',
    highlightsBn: [
      '১টি গোল্ডেন স্পুন ফ্রি',
      '১০০% হোলগ্রেইন ওটস (2 x 1 kg)',
      'সারা দেশে ফ্রি ডেলিভারি • সাশ্রয় ৳২০০',
    ],
    badgeBn: 'সাশ্রয় ৳২০০',
    image: '/images/products/2kg-quaker-combo-final.jpeg',
    secondaryImage: '/images/products/2kg-quaker-ang2.jpeg',
    freeGoldenSpoon: true,
    freeDeliveryNoteBn: 'সারা দেশে ফ্রি ডেলিভারি',
    isCombo: true,
    isFeatured: true,
    comboItemsBn: ['Quaker Oats (2 × 1 kg Bags)', '১টি গোল্ডেন স্পুন ফ্রি!'],
    variants: [
      { id: 'combo-quaker-2kg-std', label: '2 kg Combo (2x 1kg)', price: 1100, regularPrice: 1300 },
    ],
  },
  {
    id: 'combo-foodcare-1kg',
    slug: 'foodcare-oats-1kg-combo-pack',
    nameBn: 'FoodCare Oats 1 kg কম্বো প্যাক',
    nameEn: 'FoodCare Combo 1 kg (2x 500g Rolled Oats)',
    category: 'combo',
    shortDescBn:
      '১০০% অস্ট্রেলিয়ান রোল্ড ওটস (৫০০ গ্রাম × ২ জার = ১ কেজি) — হাই ফাইবার ও চিনিমুক্ত, সাথে সারা দেশে ফ্রি ডেলিভারি!',
    longDescBn:
      '১০০% অস্ট্রেলিয়ান গ্রেইন থেকে তৈরি FoodCare High Fiber Rolled Oats (2x 500g = 1 kg) কম্বো প্যাক। কোনো অতিরিক্ত চিনি নেই, প্রতিদিনের স্বাস্থ্যকর সকালের নাস্তার জন্য আদর্শ। সাথে পাচ্ছেন সারা বাংলাদেশে ফ্রি ডেলিভারি।',
    highlightsBn: [
      '১০০% অস্ট্রেলিয়ান রোল্ড ওটস',
      'হাই ফাইবার ও কোনো চিনি নেই',
      'সারা দেশে ফ্রি ডেলিভারি',
    ],
    badgeBn: 'স্পেশাল অফার',
    image: '/images/products/foodcare-oats-combo.jpeg',
    secondaryImage: '/images/products/foodcare-combo-ang2.jpeg',
    freeDeliveryNoteBn: 'সারা দেশে ফ্রি ডেলিভারি',
    isCombo: true,
    isFeatured: true,
    comboItemsBn: ['FoodCare Rolled Oats (500g × 2 জার = 1 kg)'],
    variants: [
      { id: 'combo-foodcare-1kg-std', label: '1 kg Combo (2x 500g)', price: 700, regularPrice: 760 },
    ],
  },

  // ================= INDIVIDUAL PRODUCTS (ONLY WITH IMAGES) =================
  {
    id: 'honey-nuts',
    slug: 'premium-honey-nuts',
    nameBn: 'নিউট্রিহারভেস্ট প্রিমিয়াম হানি নাটস',
    nameEn: 'Premium Honey Nuts',
    category: 'nuts',
    shortDescBn: 'খাঁটি মধুর সাথে বাছাইকৃত বাদাম ও বীজ — সাথে ফ্রি গোল্ডেন স্পুন ও সারা দেশে ফ্রি ডেলিভারি।',
    longDescBn:
      'খাঁটি প্রাকৃতিক মধুর মধ্যে ডুবানো বাছাইকৃত কাজুবাদাম, কাঠবাদাম, আখরোট, পেস্তা ও স্বাস্থ্যকর বীজ। ৫০০ গ্রাম (৳৫৯৯) ও ১ কেজি (৳১০৯৯) প্যাকের সাথে পাচ্ছেন ফ্রি গোল্ডেন স্পুন ও সারা দেশে ফ্রি ডেলিভারি।',
    highlightsBn: ['ফ্রি গোল্ডেন স্পুন', 'সারা দেশে ফ্রি ডেলিভারি', 'হাইজেনিক ফুড-গ্রেড জার'],
    badgeBn: 'স্পেশাল অফার',
    image: '/images/products/honey-nuts.jpeg',
    secondaryImage: '/images/products/honey-nuts-ang2.jpeg',
    freeGoldenSpoon: true,
    freeDeliveryNoteBn: 'সারা দেশে ফ্রি ডেলিভারি + ফ্রি গোল্ডেন স্পুন',
    isFeatured: true,
    variants: [
      { id: 'honey-nuts-500g', label: '500g', price: 599, regularPrice: 700 },
      { id: 'honey-nuts-1kg', label: '1 kg', price: 1099, regularPrice: 1400 },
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
    image: '/images/products/nuts-combo-final.jpeg',
    secondaryImage: '/images/products/nuts-combo-ang2.jpeg',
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
    image: '/images/products/chia-seeds.jpeg',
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
    nameBn: 'প্রিমিয়াম মিনি হানি নাটস (১২টি উপাদান)',
    nameEn: 'Premium Mini Honey Nuts',
    category: 'nuts',
    shortDescBn: '২০ গ্রাম মিনি প্যাক — ১২টি প্রিমিয়াম উপাদান সমৃদ্ধ। প্রতি পিস ৳২০ (মিনিমাম অর্ডার ১৫ পিস)।',
    longDescBn:
      'অফিস, ভ্রমণ বা বাচ্চাদের টিফিনের জন্য সুবিধাজনক ২০ গ্রাম নেট ওজনের মিনি প্যাক। এতে রয়েছে ১২টি বাছাইকৃত প্রিমিয়াম বাদাম, বীজ ও খাঁটি মধু। প্রতি পিসের মূল্য ৳২০ এবং মিনিমাম অর্ডার ১৫ পিস (৳৩০০)।',
    highlightsBn: ['১২টি প্রিমিয়াম উপাদান', '২০ গ্রাম নেট ওজন প্রতি পিস', 'প্রতি পিস ৳২০ (মিনিমাম ১৫ পিস)'],
    badgeBn: '১২টি উপাদান',
    image: '/images/products/mini-honey-nuts.jpeg',
    weightOrQuantity: '20g per piece (Minimum Order: 15 Pcs)',
    isFeatured: true,
    variants: [{ id: 'mini-honey-nuts-15pcs', label: '15 Pcs Pack (20g × 15)', price: 300 }],
  },
  {
    id: 'litchi-flower-honey',
    slug: 'litchi-flower-pure-honey',
    nameBn: 'লিচু ফুলের খাঁটি মধু',
    nameEn: 'Litchi Flower Pure Honey',
    category: 'honey-oil',
    shortDescBn: '১০০% প্রাকৃতিক ও খাঁটি লিচু মধু (500g ৳৪৯৯, 1kg ৳৮৫০, 2kg ৳১৩৫০) — ১ কেজি পর্যন্ত ফ্রি গোল্ডেন স্পুন!',
    longDescBn:
      'সরাসরি লিচু বাগান থেকে সংগৃহীত ১০০% প্রাকৃতিক ও সুবাসযুক্ত খাঁটি মধু। ৫০০ গ্রাম জার (৳৪৯৯), ১ কেজি বোতল (৳৮৫০) ও ২ কেজি বোতলে (৳১৩৫০) পাওয়া যাচ্ছে। সারা দেশে ফ্রি ডেলিভারি এবং ১ কেজি পর্যন্ত অর্ডারে ফ্রি গোল্ডেন স্পুন।',
    highlightsBn: ['১০০% প্রাকৃতিক ও খাঁটি মধু', '১ কেজি পর্যন্ত ফ্রি গোল্ডেন স্পুন', 'সারা দেশে ফ্রি ডেলিভারি'],
    badgeBn: 'মেগা ডিসকাউন্ট',
    image: '/images/products/honey-final.jpeg',
    secondaryImage: '/images/products/honey-final-ang2.jpeg',
    freeGoldenSpoon: true,
    freeDeliveryNoteBn: 'সারা দেশে ফ্রি ডেলিভারি • ১ কেজি পর্যন্ত ফ্রি গোল্ডেন স্পুন',
    isFeatured: true,
    variants: [
      { id: 'litchi-honey-500g', label: '500g Jar', price: 499, regularPrice: 700 },
      { id: 'litchi-honey-1kg', label: '1 kg Bottle', price: 850, regularPrice: 1400 },
      { id: 'litchi-honey-2kg', label: '2 kg Bottle', price: 1350, regularPrice: 2500 },
    ],
  },
  {
    id: 'walnut',
    slug: 'premium-walnut',
    nameBn: 'প্রিমিয়াম আখরোট (Walnut)',
    nameEn: 'Premium Walnut',
    category: 'nuts',
    shortDescBn: 'বাছাইকৃত প্রিমিয়াম মানের আখরোট—হাইজেনিক এয়ারটাইট জারে প্যাককৃত।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত প্রিমিয়াম আখরোট, যা ফুড-গ্রেড এয়ারটাইট জারে সংরক্ষিত। সঠিক নেট ওজন ও সারা বাংলাদেশে হোম ডেলিভারি সুবিধা।',
    highlightsBn: ['বাছাইকৃত প্রিমিয়াম মান', 'এয়ারটাইট ফুড-গ্রেড জার', 'সঠিক নেট ওজন'],
    image: '/images/products/walnut.jpeg',
    isFeatured: false,
    variants: [
      { id: 'walnut-250g', label: '250g', price: null },
      { id: 'walnut-500g', label: '500g', price: null },
    ],
  },
  {
    id: 'cashew-nut',
    slug: 'premium-cashew-nut',
    nameBn: 'প্রিমিয়াম কাজুবাদাম (Cashew Nut)',
    nameEn: 'Premium Cashew Nut',
    category: 'nuts',
    shortDescBn: 'বাছাইকৃত বড় দানার প্রিমিয়াম কাজুবাদাম—এয়ারটাইট জারে প্যাককৃত।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত প্রিমিয়াম কাজুবাদাম। প্রতিদিনের নাস্তা, রান্না বা মিষ্টান্নে ব্যবহারের জন্য উপযোগী।',
    highlightsBn: ['বড় দানার কাজুবাদাম', 'এয়ারটাইট ফুড-গ্রেড জার', 'সঠিক নেট ওজন'],
    image: '/images/products/cheshaw-nut.jpeg',
    isFeatured: false,
    variants: [
      { id: 'cashew-250g', label: '250g', price: null },
      { id: 'cashew-500g', label: '500g', price: null },
    ],
  },
  {
    id: 'kath-badam',
    slug: 'premium-almonds-kath-badam',
    nameBn: 'প্রিমিয়াম কাঠবাদাম (Almonds)',
    nameEn: 'Premium Almonds (Kath Badam)',
    category: 'nuts',
    shortDescBn: 'প্রাকৃতিক ও বাছাইকৃত কাঠবাদাম—প্রতিদিনের পুষ্টির জন্য আদর্শ।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত প্রিমিয়াম কাঠবাদাম, ফুড-গ্রেড এয়ারটাইট জারে সংরক্ষিত ও সঠিক নেট ওজন নিশ্চিতকৃত।',
    highlightsBn: ['বাছাইকৃত প্রিমিয়াম কাঠবাদাম', 'এয়ারটাইট জার', 'সঠিক নেট ওজন'],
    image: '/images/products/kath-badam.jpeg',
    isFeatured: false,
    variants: [
      { id: 'kath-badam-250g', label: '250g', price: null },
      { id: 'kath-badam-500g', label: '500g', price: null },
    ],
  },
  {
    id: 'black-raisins',
    slug: 'premium-black-raisins',
    nameBn: 'প্রিমিয়াম কালো কিসমিস (Black Raisins)',
    nameEn: 'Premium Black Raisins',
    category: 'nuts',
    shortDescBn: 'বাছাইকৃত প্রিমিয়াম কালো কিসমিস—প্রাকৃতিক মিষ্টতা ও পুষ্টিগুণে ভরপুর।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত কালো কিসমিস, পরিষ্কার ও হাইজেনিক এয়ারটাইট জারে প্যাককৃত।',
    highlightsBn: ['পরিষ্কার ও বাছাইকৃত', 'এয়ারটাইট ফুড-গ্রেড জার', 'সঠিক নেট ওজন'],
    image: '/images/products/black-kichmich.jpeg',
    isFeatured: false,
    variants: [
      { id: 'black-raisins-250g', label: '250g', price: null },
      { id: 'black-raisins-500g', label: '500g', price: null },
    ],
  },
  {
    id: 'golden-raisins',
    slug: 'premium-golden-raisins',
    nameBn: 'প্রিমিয়াম গোল্ডেন কিসমিস (Golden Raisins)',
    nameEn: 'Premium Golden Raisins',
    category: 'nuts',
    shortDescBn: 'বাছাইকৃত সোনালি রঙের গোল্ডেন কিসমিস—এয়ারটাইট জারে সংরক্ষিত।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত গোল্ডেন কিসমিস। পায়েস, পোলাও, ওটস বা সরাসরি খাওয়ার জন্য দারুণ উপযোগী।',
    highlightsBn: ['সোনালি মানের কিসমিস', 'এয়ারটাইট ফুড-গ্রেড জার', 'সঠিক নেট ওজন'],
    image: '/images/products/golden-kichmich.jpeg',
    isFeatured: false,
    variants: [
      { id: 'golden-raisins-250g', label: '250g', price: null },
      { id: 'golden-raisins-500g', label: '500g', price: null },
    ],
  },
  {
    id: 'china-badam',
    slug: 'roasted-peanuts-china-badam',
    nameBn: 'প্রিমিয়াম চীনাবাদাম (Peanuts)',
    nameEn: 'Premium Peanuts (China Badam)',
    category: 'nuts',
    shortDescBn: 'পরিষ্কার ও বাছাইকৃত চীনাবাদাম—হাইজেনিক এয়ারটাইট জারে প্যাককৃত।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত প্রিমিয়াম চীনাবাদাম। প্রতিদিনের নাস্তা ও প্রোটিনের চাহিদা পূরণে সহায়ক।',
    highlightsBn: ['পরিষ্কার ও বাছাইকৃত', 'এয়ারটাইট ফুড-গ্রেড জার', 'সঠিক নেট ওজন'],
    image: '/images/products/china-badam.jpeg',
    isFeatured: false,
    variants: [
      { id: 'china-badam-250g', label: '250g', price: null },
      { id: 'china-badam-500g', label: '500g', price: null },
    ],
  },
  {
    id: 'thai-badam',
    slug: 'premium-thai-badam',
    nameBn: 'প্রিমিয়াম থাই বাদাম (Thai Badam)',
    nameEn: 'Premium Thai Badam',
    category: 'nuts',
    shortDescBn: 'মুচমুচে ও বাছাইকৃত থাই বাদাম—এয়ারটাইট জারে সংরক্ষিত।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত থাই বাদাম, ফুড-গ্রেড এয়ারটাইট জারে প্যাককৃত ও সঠিক নেট ওজন নিশ্চিতকৃত।',
    highlightsBn: ['বাছাইকৃত থাই বাদাম', 'এয়ারটাইট ফুড-গ্রেড জার', 'সঠিক নেট ওজন'],
    image: '/images/products/thai-badam.jpeg',
    isFeatured: false,
    variants: [
      { id: 'thai-badam-250g', label: '250g', price: null },
      { id: 'thai-badam-500g', label: '500g', price: null },
    ],
  },
  {
    id: 'khurma-khejur',
    slug: 'premium-khurma-dates',
    nameBn: 'প্রিমিয়াম খোরমা খেজুর (Khurma Dates)',
    nameEn: 'Premium Khurma Dates',
    category: 'nuts',
    shortDescBn: 'বাছাইকৃত প্রিমিয়াম খোরমা খেজুর—প্রাকৃতিক শক্তির চমৎকার উৎস।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত খোরমা খেজুর, হাইজেনিক ফুড-গ্রেড এয়ারটাইট জারে সংরক্ষিত।',
    highlightsBn: ['বাছাইকৃত খোরমা খেজুর', 'এয়ারটাইট ফুড-গ্রেড জার', 'সঠিক নেট ওজন'],
    image: '/images/products/khurma-khejur.jpeg',
    isFeatured: false,
    variants: [
      { id: 'khurma-250g', label: '250g', price: null },
      { id: 'khurma-500g', label: '500g', price: null },
    ],
  },
  {
    id: 'pumpkin-seeds',
    slug: 'premium-pumpkin-seeds',
    nameBn: 'প্রিমিয়াম মিষ্টি কুমড়ার বীজ (Pumpkin Seeds)',
    nameEn: 'Premium Pumpkin Seeds',
    category: 'seeds-oats',
    shortDescBn: 'পরিষ্কার ও বাছাইকৃত মিষ্টি কুমড়ার বীজ—সালাদ, ওটস ও নাস্তার জন্য দারুণ।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত মিষ্টি কুমড়ার বীজ, ফুড-গ্রেড এয়ারটাইট জারে সংরক্ষিত।',
    highlightsBn: ['বাছাইকৃত ও পরিষ্কার বীজ', 'এয়ারটাইট ফুড-গ্রেড জার', 'সঠিক নেট ওজন'],
    image: '/images/products/pumkin.jpeg',
    isFeatured: false,
    variants: [
      { id: 'pumpkin-250g', label: '250g', price: null },
      { id: 'pumpkin-500g', label: '500g', price: null },
    ],
  },
  {
    id: 'sunflower-seeds',
    slug: 'premium-sunflower-seeds',
    nameBn: 'প্রিমিয়াম সূর্যমুখীর বীজ (Sunflower Seeds)',
    nameEn: 'Premium Sunflower Seeds',
    category: 'seeds-oats',
    shortDescBn: 'বাছাইকৃত ও খোসা ছাড়ানো সূর্যমুখীর বীজ—হাইজেনিক এয়ারটাইট জারে প্যাককৃত।',
    longDescBn:
      'NutriHarvest-এর বাছাইকৃত সূর্যমুখীর বীজ, প্রতিদিনের নাস্তা, স্মুদি বা সালাদে ব্যবহারের উপযোগী।',
    highlightsBn: ['বাছাইকৃত ও পরিষ্কার বীজ', 'এয়ারটাইট ফুড-গ্রেড জার', 'সঠিক নেট ওজন'],
    image: '/images/products/sunflower.jpeg',
    isFeatured: false,
    variants: [
      { id: 'sunflower-250g', label: '250g', price: null },
      { id: 'sunflower-500g', label: '500g', price: null },
    ],
  },
];

export const COMBO_PRODUCTS = PRODUCTS.filter((p) => p.isCombo);
export const REGULAR_PRODUCTS = PRODUCTS.filter((p) => !p.isCombo);

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}
