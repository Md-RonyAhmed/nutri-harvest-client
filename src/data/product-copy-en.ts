import { Product } from '@/types/product';

type EnglishProductCopy = {
  shortDesc: string;
  longDesc: string;
  highlights: string[];
  badge?: string;
  freeDeliveryNote?: string;
  comboItems?: string[];
};

const PRODUCT_COPY_EN: Record<string, EnglishProductCopy> = {
  'combo-quaker-nutrition': {
    shortDesc: 'Quaker Rolled Oats (1 kg), Mixed Nuts (400 g) and Chia Seeds (200 g), with a free golden spoon and free nationwide delivery.',
    longDesc: 'A complete breakfast and family nutrition bundle featuring authentic Quaker Rolled Oats (1 kg), selected Mixed Nuts (400 g), premium Chia Seeds (200 g), and a complimentary golden spoon. Free home delivery across Bangladesh.',
    highlights: ['Free golden spoon', 'Free nationwide delivery', 'Save ৳350 • Accurate net weight'],
    badge: 'Save ৳350',
    freeDeliveryNote: 'Free delivery across Bangladesh',
    comboItems: ['Quaker Rolled Oats (1 kg)', 'Mixed Nuts (400 g)', 'Chia Seeds (200 g)', 'One complimentary golden spoon'],
  },
  'combo-nutrition-2': {
    shortDesc: 'FoodCare Rolled Oats (500 g), Mixed Nuts (400 g) and Chia Seeds (200 g), with a free golden spoon and nationwide delivery.',
    longDesc: 'A wholesome breakfast bundle with 100% Australian FoodCare Rolled Oats (500 g), Mixed Nuts (400 g) and Chia Seeds (200 g). Includes one complimentary golden spoon and free delivery across Bangladesh.',
    highlights: ['Free golden spoon', 'Free nationwide delivery', 'Save ৳350 • Special price'],
    badge: 'Save ৳350',
    freeDeliveryNote: 'Free delivery across Bangladesh',
    comboItems: ['FoodCare Rolled Oats (500 g)', 'Mixed Nuts (400 g)', 'Chia Seeds (200 g)', 'One complimentary golden spoon'],
  },
  'combo-energy-honey': {
    shortDesc: '500 g pure litchi flower honey and 400 g Mixed Nuts, with a free golden spoon and nationwide delivery.',
    longDesc: 'A delicious pairing of natural foods featuring 500 g of pure litchi flower honey, 400 g of selected premium Mixed Nuts and one complimentary golden spoon. Free delivery nationwide.',
    highlights: ['Free golden spoon', 'Free nationwide delivery', 'Save ৳401 • Natural ingredients'],
    badge: 'Save ৳401',
    freeDeliveryNote: 'Free delivery across Bangladesh',
    comboItems: ['Pure litchi flower honey (500 g)', 'Mixed Nuts (400 g)', 'One complimentary golden spoon'],
  },
  'combo-quaker-2kg': {
    shortDesc: 'A 2 kg Quaker Oats bundle (2 × 1 kg), made with 100% whole grains and fibre, with a free golden spoon and delivery.',
    longDesc: 'Stock up on breakfast favourites with two 1 kg bags of Quaker Oats. Ready in about three minutes, this family pack includes one complimentary golden spoon and free delivery across Bangladesh.',
    highlights: ['Free golden spoon', '100% whole-grain oats (2 × 1 kg)', 'Free nationwide delivery • Save ৳200'],
    badge: 'Save ৳200',
    freeDeliveryNote: 'Free delivery across Bangladesh',
    comboItems: ['Quaker Oats (2 × 1 kg bags)', 'One complimentary golden spoon'],
  },
  'combo-foodcare-1kg': {
    shortDesc: 'Two 500 g jars of 100% Australian rolled oats (1 kg total), high in fibre with no added sugar, plus free delivery.',
    longDesc: 'A 1 kg bundle of FoodCare High Fiber Rolled Oats, made from 100% Australian grain. With no added sugar, it is a convenient choice for a wholesome breakfast. Free delivery across Bangladesh.',
    highlights: ['100% Australian rolled oats', 'High in fibre with no added sugar', 'Free nationwide delivery'],
    freeDeliveryNote: 'Free delivery across Bangladesh',
    comboItems: ['FoodCare Rolled Oats (2 × 500 g jars = 1 kg)'],
  },
  'honey-nuts': {
    shortDesc: 'Selected nuts and seeds blended with pure honey, with a free golden spoon and nationwide delivery.',
    longDesc: 'Selected cashews, almonds, walnuts, pistachios and wholesome seeds immersed in pure natural honey. The 500 g (৳599) and 1 kg (৳1,099) packs include a complimentary golden spoon and free delivery nationwide.',
    highlights: ['Free golden spoon', 'Free nationwide delivery', 'Hygienic food-grade jar'],
    badge: 'Special Offer',
    freeDeliveryNote: 'Free nationwide delivery with a complimentary golden spoon',
  },
  'mixed-nuts': {
    shortDesc: 'A premium mix of 13 selected ingredients, blended using our own recipe.',
    longDesc: 'Our Premium Mix contains 13 selected ingredients: dates, sunflower seeds, pumpkin seeds, white sesame, Thai peanuts, prunes, dried figs, peanuts, golden raisins, black raisins, cashews, almonds and walnuts. Each ingredient is selected separately, blended using our own recipe and hygienically packed in a transparent jar. Free nationwide delivery is available on both the 500 g and 1 kg packs.',
    highlights: ['13 selected premium ingredients', 'Individually selected and blended using our own recipe', 'Hygienically packed in a transparent jar'],
    badge: 'Popular',
    freeDeliveryNote: 'Free nationwide delivery on both 500 g and 1 kg packs',
  },
  'chia-seeds': {
    shortDesc: 'Premium chia seeds from Paraguay, rich in omega-3, fibre and protein, with a complimentary golden spoon.',
    longDesc: 'Clean, dust-free, premium-quality chia seeds sourced from Paraguay. Enjoy them with smoothies, oats or water. Includes one complimentary golden spoon.',
    highlights: ['Complimentary golden spoon', 'Rich in omega-3 and fibre', 'Airtight jar'],
    badge: 'Free Spoon',
  },
  'mini-honey-nuts': {
    shortDesc: 'A 20 g mini pack with 12 premium ingredients. ৳20 each; minimum order: 15 pieces.',
    longDesc: 'A convenient 20 g snack pack for the office, travel or lunchboxes. Each pack contains 12 selected premium nuts, seeds and pure honey. ৳20 per piece; minimum order is 15 pieces (৳300).',
    highlights: ['12 premium ingredients', '20 g net weight per piece', '৳20 each (15-piece minimum)'],
    badge: '12 Ingredients',
  },
  'litchi-flower-honey': {
    shortDesc: '100% natural, pure and fragrant litchi flower honey, with free nationwide delivery.',
    longDesc: 'Pure, 100% natural and aromatic honey collected directly from litchi orchards. Available in a 500 g jar (৳499), 1 kg bottle (৳850) and 2 kg bottle (৳1,350). Free nationwide delivery and a complimentary golden spoon on orders up to 1 kg.',
    highlights: ['100% natural, pure honey', 'Free golden spoon on orders up to 1 kg', 'Free nationwide delivery'],
    badge: 'Mega Discount',
    freeDeliveryNote: 'Free nationwide delivery • Free golden spoon on orders up to 1 kg',
  },
  walnut: {
    shortDesc: 'Selected premium walnuts, hygienically packed in an airtight food-grade jar.',
    longDesc: 'Selected premium walnuts from NutriHarvest, stored in a food-grade airtight jar. Accurate net weight and home delivery across Bangladesh.',
    highlights: ['Selected premium quality', 'Airtight food-grade jar', 'Accurate net weight'],
  },
  'cashew-nut': {
    shortDesc: 'Selected large-kernel premium cashews, packed in an airtight jar.',
    longDesc: 'Selected premium cashews from NutriHarvest, ideal for snacking, cooking and desserts.',
    highlights: ['Large-kernel cashews', 'Airtight food-grade jar', 'Accurate net weight'],
  },
  'kath-badam': {
    shortDesc: 'Natural, carefully selected almonds—an easy addition to your daily diet.',
    longDesc: 'Selected premium almonds from NutriHarvest, stored in a food-grade airtight jar with accurate net weight.',
    highlights: ['Selected premium almonds', 'Airtight jar', 'Accurate net weight'],
  },
  'black-raisins': {
    shortDesc: 'Selected premium black raisins with natural sweetness.',
    longDesc: 'Selected black raisins from NutriHarvest, cleaned and packed in a hygienic airtight jar.',
    highlights: ['Clean and carefully selected', 'Airtight food-grade jar', 'Accurate net weight'],
  },
  'golden-raisins': {
    shortDesc: 'Selected golden raisins, stored in an airtight jar.',
    longDesc: 'Selected golden raisins from NutriHarvest. Enjoy them on their own or add them to rice pudding, pilaf and oats.',
    highlights: ['Quality golden raisins', 'Airtight food-grade jar', 'Accurate net weight'],
  },
  'china-badam': {
    shortDesc: 'Clean, carefully selected peanuts in a hygienic airtight jar.',
    longDesc: 'Selected premium peanuts from NutriHarvest, a convenient everyday snack.',
    highlights: ['Clean and carefully selected', 'Airtight food-grade jar', 'Accurate net weight'],
  },
  'thai-badam': {
    shortDesc: 'Crunchy, carefully selected Thai peanuts, stored in an airtight jar.',
    longDesc: 'Selected Thai peanuts from NutriHarvest, packed in a food-grade airtight jar with accurate net weight.',
    highlights: ['Selected Thai peanuts', 'Airtight food-grade jar', 'Accurate net weight'],
  },
  'khurma-khejur': {
    shortDesc: 'Selected premium Khurma dates, a naturally satisfying snack.',
    longDesc: 'Selected Khurma dates from NutriHarvest, stored in a hygienic food-grade airtight jar.',
    highlights: ['Selected Khurma dates', 'Airtight food-grade jar', 'Accurate net weight'],
  },
  'pumpkin-seeds': {
    shortDesc: 'Clean, selected pumpkin seeds for salads, oats and snacks.',
    longDesc: 'Selected pumpkin seeds from NutriHarvest, stored in a food-grade airtight jar.',
    highlights: ['Clean, selected seeds', 'Airtight food-grade jar', 'Accurate net weight'],
  },
  'sunflower-seeds': {
    shortDesc: 'Selected, hulled sunflower seeds in a hygienic airtight jar.',
    longDesc: 'Selected sunflower seeds from NutriHarvest, suitable for snacks, smoothies and salads.',
    highlights: ['Clean, selected seeds', 'Airtight food-grade jar', 'Accurate net weight'],
  },
  'white-sesame-seeds': {
    shortDesc: 'Carefully selected white sesame seeds.',
    longDesc: 'Clean, carefully selected white sesame seeds.',
    highlights: [],
  },
  'black-seeds': {
    shortDesc: 'Carefully selected black seeds (Nigella sativa).',
    longDesc: 'Clean, carefully selected black seeds (Nigella sativa).',
    highlights: [],
  },
};

export function getEnglishProductCopy(product: Product): EnglishProductCopy {
  return PRODUCT_COPY_EN[product.id] ?? {
    shortDesc: 'A quality product selected by NutriHarvest.',
    longDesc: 'Carefully selected and packed by NutriHarvest. Contact us for more product information.',
    highlights: [],
  };
}
