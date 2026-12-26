import { Product } from '@/types/product';

export type ProductGuidance = {
  nutritionBn: string[];
  nutritionEn: string[];
  howToBn: string[];
  howToEn: string[];
  noteBn?: string;
  noteEn?: string;
};

// General nutrition and preparation guidance; not a promise to prevent or treat disease.
// Reference basis: Harvard Nutrition Source (oats, chia, almonds), American Heart Association
// (nuts/seeds portions), NHS (dried-fruit portions), CDC (honey under 12 months), MedlinePlus
// (black seed evidence). Product-pack directions take precedence where they differ.
const GUIDANCE_BY_PRODUCT: Record<string, ProductGuidance> = {
  'combo-quaker-nutrition': {
    nutritionBn: ['ওটস হোলগ্রেইন ও দ্রবণীয় ফাইবার বিটা-গ্লুকানের উৎস।', 'চিয়া সিডস ফাইবার, উদ্ভিজ্জ প্রোটিন ও ALA ওমেগা-৩ দেয়; নাটসও প্রোটিন ও অসম্পৃক্ত ফ্যাট যোগ করে।'],
    nutritionEn: ['Oats are a whole grain and a source of soluble beta-glucan fibre.', 'Chia adds fibre, plant protein and ALA omega-3; nuts also add protein and unsaturated fats.'],
    howToBn: ['প্যাকেটের নির্দেশনা মেনে ওটস রান্না করুন; সঙ্গে প্রায় ১ ছোট মুঠো (২৮ গ্রাম) নাটস দিন।', 'চিয়া ১ টেবিল-চামচ তরল/দুধ/দইয়ে ভিজিয়ে নরম হলে মেশান।'],
    howToEn: ['Prepare the oats as directed on the pack and add a small handful (about 28 g) of nuts.', 'Soak 1 tablespoon of chia in liquid, milk or yogurt until softened, then mix in.'],
    noteBn: 'নাটসে অ্যালার্জি থাকলে এড়িয়ে চলুন। মধু এই কম্বোতে নেই; তবুও ছোট শিশুকে পুরো নাটস দিলে choking-এর ঝুঁকি মাথায় রাখুন।',
    noteEn: 'Avoid if you have a nut allergy. This combo does not contain honey; whole nuts can still be a choking hazard for young children.',
  },
  'combo-nutrition-2': {
    nutritionBn: ['রোল্ড ওটস হোলগ্রেইন ও দ্রবণীয় ফাইবার বিটা-গ্লুকানের উৎস।', 'চিয়া ও মিক্সড নাটস খাবারে ফাইবার, উদ্ভিজ্জ প্রোটিন ও অসম্পৃক্ত ফ্যাট যোগ করে।'],
    nutritionEn: ['Rolled oats are a whole grain and a source of soluble beta-glucan fibre.', 'Chia and mixed nuts add fibre, plant protein and unsaturated fats to the meal.'],
    howToBn: ['ওটস প্যাকেটের নিয়মে রান্না করুন; চাইলে প্রায় ১ ছোট মুঠো নাটস দিন।', '১ টেবিল-চামচ চিয়া তরলে ভিজিয়ে নরম করে নাস্তায় মেশান।'],
    howToEn: ['Cook the oats according to the pack; add a small handful of nuts if desired.', 'Soak 1 tablespoon of chia in liquid until soft and stir into breakfast.'],
    noteBn: 'নাটসে অ্যালার্জি থাকলে খাবেন না। ছোট শিশুর জন্য পুরো নাটস choking hazard হতে পারে।',
    noteEn: 'Avoid if you have a nut allergy. Whole nuts may be a choking hazard for young children.',
  },
  'combo-energy-honey': {
    nutritionBn: ['নাটস উদ্ভিজ্জ প্রোটিন, ফাইবার ও অসম্পৃক্ত ফ্যাটের উৎস।', 'মধুতে প্রাকৃতিক শর্করা থাকে; এটি পুষ্টি-চিকিৎসা বা ওষুধের বিকল্প নয়।'],
    nutritionEn: ['Nuts are a source of plant protein, fibre and unsaturated fats.', 'Honey contains natural sugars; it is not a medical treatment or a substitute for medicine.'],
    howToBn: ['একবারে অল্প নাটস—প্রায় ১ ছোট মুঠো (২৮ গ্রাম)—নাস্তা হিসেবে নিন।', 'মধু অল্প করে ওটস বা দইয়ে মেশান এবং দিনের মোট free sugar হিসাবেও ধরুন।'],
    howToEn: ['Have a small handful of nuts (about 28 g) as a snack.', 'Use a little honey in oats or yogurt and count it toward daily free sugars.'],
    noteBn: '১২ মাসের কম শিশুকে মধু দেবেন না। নাটসে অ্যালার্জি থাকলে এড়িয়ে চলুন; পুরো নাটস ছোট শিশুর জন্য choking hazard।',
    noteEn: 'Do not give honey to children under 12 months. Avoid if allergic to nuts; whole nuts can be a choking hazard for young children.',
  },
  'combo-quaker-2kg': {
    nutritionBn: ['ওটস হোলগ্রেইন ও দ্রবণীয় ফাইবার বিটা-গ্লুকানের উৎস; ফাইবার হজমের স্বাভাবিকতায় সহায়তা করে।', 'নির্দিষ্ট পুষ্টিমান ও serving size প্যাকেটের nutrition label অনুযায়ী দেখুন।'],
    nutritionEn: ['Oats are a whole grain and a source of soluble beta-glucan fibre; fibre supports normal digestion.', 'Check the pack nutrition label for the exact nutrient values and serving size.'],
    howToBn: ['প্রতি বারের পরিমাণ ও রান্নার নিয়ম প্যাকেটের নির্দেশনা অনুযায়ী নিন।', 'পানি বা দুধে রান্না করে ফল/দইয়ের সঙ্গে খেতে পারেন; অতিরিক্ত মিষ্টি প্রয়োজন না হলে যোগ করবেন না।'],
    howToEn: ['Follow the pack for serving size and cooking instructions.', 'Cook with water or milk and serve with fruit or yogurt; avoid adding extra sweetener unless needed.'],
  },
  'combo-foodcare-1kg': {
    nutritionBn: ['রোল্ড ওটস হোলগ্রেইন ও ফাইবারের উৎস। পণ্যের বিবরণে added sugar নেই বলা আছে; উপাদান যাচাইয়ে প্যাকেটের label দেখুন।', 'ফাইবারসহ খাবার নাস্তায় রাখলে খাবারে বৈচিত্র্য আসে; ফল ব্যক্তিভেদে আলাদা।'],
    nutritionEn: ['Rolled oats are a whole grain and a source of fibre. The product listing says no added sugar; check the pack label for ingredients.', 'Including fibre-containing foods adds variety to breakfast; individual effects vary.'],
    howToBn: ['প্যাকেটের নির্দেশনা অনুযায়ী পানি বা দুধে রান্না করুন।', 'ফল, দই বা অল্প নাটস দিয়ে পরিবেশন করা যায়।'],
    howToEn: ['Cook with water or milk according to the pack directions.', 'Serve with fruit, yogurt or a small amount of nuts.'],
  },
  'honey-nuts': {
    nutritionBn: ['বাদাম ও বীজ উদ্ভিজ্জ প্রোটিন, ফাইবার ও অসম্পৃক্ত ফ্যাটের উৎস; মধু শর্করা যোগ করে।', 'পরিমাণ ও পুষ্টিমান এই মিশ্রণের উপাদান অনুপাতে বদলায়—প্যাকেটের label দেখুন।'],
    nutritionEn: ['Nuts and seeds provide plant protein, fibre and unsaturated fats; honey adds sugars.', 'The nutrient amounts depend on the blend; check the product label.'],
    howToBn: ['অল্প পরিমাণে (প্রায় ২০–৩০ গ্রাম) নাস্তা হিসেবে বা দই/ওটসের topping হিসেবে নিন।', 'মধু থাকায় দিনের মোট free sugar-এর সঙ্গে হিসাব করুন।'],
    howToEn: ['Have a small portion (about 20–30 g) as a snack or topping for yogurt/oats.', 'Because it contains honey, count it toward daily free sugars.'],
    noteBn: '১২ মাসের কম শিশুকে দেবেন না। নাটস/বীজে অ্যালার্জি থাকলে খাবেন না।',
    noteEn: 'Do not give to children under 12 months. Avoid if allergic to nuts or seeds.',
  },
  'mixed-nuts': {
    nutritionBn: ['বাদাম ও বীজ সাধারণত উদ্ভিজ্জ প্রোটিন, ফাইবার ও অসম্পৃক্ত ফ্যাট দেয়; কিসমিস প্রাকৃতিক শর্করা যোগ করে।', 'মিশ্রণের নির্দিষ্ট পুষ্টিমান উপাদানের অনুপাত ও প্যাকেটের label-এর ওপর নির্ভরশীল।'],
    nutritionEn: ['Nuts and seeds generally provide plant protein, fibre and unsaturated fats; raisins add natural sugars.', 'Exact nutrition depends on the blend and its product label.'],
    howToBn: ['একবারে ছোট মুঠো—প্রায় ২৮ গ্রাম—নিন; নাস্তা, ওটস বা সালাদে যোগ করা যায়।', 'শুকনো ফল থাকলে দাঁতের সুবিধায় খাবারের সঙ্গে খাওয়াই ভালো।'],
    howToEn: ['Use a small handful (about 28 g) per serving as a snack or add to oats/salad.', 'If it contains dried fruit, having it with a meal is better for teeth.'],
    noteBn: 'নাটস/বীজে অ্যালার্জি থাকলে খাবেন না; ছোট শিশুকে পুরো নাটস দেবেন না।',
    noteEn: 'Avoid if allergic to nuts or seeds; do not give whole nuts to young children.',
  },
  'chia-seeds': {
    nutritionBn: ['চিয়া সিডস ফাইবার, উদ্ভিজ্জ প্রোটিন ও ALA ধরনের উদ্ভিজ্জ ওমেগা-৩-এর উৎস।', 'ফাইবার তৃপ্তি ও স্বাভাবিক হজমে সহায়তা করতে পারে; একা কোনো রোগ সারায় বা ওজন কমায় না।'],
    nutritionEn: ['Chia seeds are a source of fibre, plant protein and plant-based ALA omega-3.', 'Fibre can support fullness and normal digestion; chia alone does not cure disease or cause weight loss.'],
    howToBn: ['শুরুতে ১ টেবিল-চামচ তরল, দুধ বা দইয়ে ভিজিয়ে নরম হলে খান; সহ্য হলে পরিমাণ বাড়াতে পারেন।', 'শুকনো চিয়া এক চামচ করে গিলবেন না; পর্যাপ্ত তরলে মিশিয়ে নিন।'],
    howToEn: ['Start with 1 tablespoon soaked in liquid, milk or yogurt; increase only as tolerated.', 'Do not swallow a spoonful dry; mix with enough liquid first.'],
  },
  'mini-honey-nuts': {
    nutritionBn: ['বাদাম/বীজ থাকলে সেগুলো প্রোটিন ও অসম্পৃক্ত ফ্যাট দেয়; মধু প্রাকৃতিক শর্করা যোগ করে।', 'এটি ২০ গ্রামের ছোট প্যাক, তবে ১২টি উপাদানের সঠিক পুষ্টিমান প্যাকেটের label-এ যাচাই করুন।'],
    nutritionEn: ['Nuts/seeds, if present in the blend, provide protein and unsaturated fats; honey adds natural sugars.', 'This is a 20 g mini pack; check the label for the exact nutrition of its 12 ingredients.'],
    howToBn: ['প্রাপ্তবয়স্কদের জন্য একটি ২০ গ্রামের প্যাককে এক serving ধরে নাস্তা হিসেবে খেতে পারেন।', 'মধু থাকায় ১২ মাসের কম শিশুকে দেবেন না; অ্যালার্জেনের জন্য label দেখুন।'],
    howToEn: ['For adults, one 20 g pack can be used as a snack serving.', 'Do not give to children under 12 months if it contains honey; check the label for allergens.'],
  },
  'litchi-flower-honey': {
    nutritionBn: ['মধু মূলত শর্করা; এতে চিনি থাকায় একে free sugar হিসেবে ধরতে হবে।', 'মধুর স্বাদ/সুবাস খাবারে মিষ্টতা যোগ করে, কিন্তু এর কোনো চিকিৎসামূলক ফল নিশ্চিত নয়।'],
    nutritionEn: ['Honey is mostly sugars and should be counted as a free sugar.', 'Its flavour and aroma add sweetness to food, but it has no guaranteed medicinal effect.'],
    howToBn: ['চা, দই বা ওটসে অল্প (যেমন ১ চা-চামচ) দিয়ে শুরু করুন; অতিরিক্ত চিনি না দেওয়াই ভালো।', 'দিনের মোট free sugar-এর মধ্যে মধুটিও হিসাব করুন।'],
    howToEn: ['Start with a small amount (for example, 1 teaspoon) in tea, yogurt or oats; avoid adding extra sugar.', 'Count the honey toward total daily free sugars.'],
    noteBn: '১২ মাসের কম শিশুকে মধু দেবেন না। ডায়াবেটিস বা বিশেষ খাদ্যনিয়ন্ত্রণ থাকলে নিজের চিকিৎসক/ডায়েটিশিয়ানের পরামর্শ নিন।',
    noteEn: 'Never give honey to a child under 12 months. If you have diabetes or a specific diet plan, follow your clinician/dietitian’s advice.',
  },
  walnut: {
    nutritionBn: ['আখরোট ALA উদ্ভিজ্জ ওমেগা-৩, ফাইবার ও অসম্পৃক্ত ফ্যাটের উৎস।', 'ব্যালান্সড খাবারের অংশ হিসেবে অন্য কম পুষ্টিকর স্ন্যাকের বদলে খেলে উপকারী পুষ্টি যোগ হয়।'],
    nutritionEn: ['Walnuts are a source of plant-based ALA omega-3, fibre and unsaturated fats.', 'They add useful nutrients when used as part of a balanced diet in place of a less nutritious snack.'],
    howToBn: ['প্রায় ১ ছোট মুঠো (২৮ গ্রাম) নিন; সরাসরি বা ওটস/সালাদে কুচি করে দিন।', 'এনার্জি বেশি হওয়ায় বড় পরিমাণে না খেয়ে serving মেপে নিন।'],
    howToEn: ['Have about a small handful (28 g), whole or chopped into oats/salad.', 'Measure a serving rather than eating large amounts, as nuts are energy-dense.'],
    noteBn: 'গাছের বাদামে অ্যালার্জি থাকলে খাবেন না। ছোট শিশুর জন্য পুরো আখরোট choking hazard।',
    noteEn: 'Avoid if you have a tree-nut allergy. Whole walnuts can be a choking hazard for young children.',
  },
  'cashew-nut': {
    nutritionBn: ['কাজুবাদাম উদ্ভিজ্জ প্রোটিন ও অসম্পৃক্ত ফ্যাটের উৎস।', 'বিভিন্ন পুষ্টির পাশাপাশি এতে শক্তিও বেশি—পরিমিত serving রাখুন।'],
    nutritionEn: ['Cashews are a source of plant protein and unsaturated fats.', 'They provide nutrients and are energy-dense, so keep to a moderate serving.'],
    howToBn: ['প্রায় ১ ছোট মুঠো (২৮ গ্রাম) নাস্তা হিসেবে বা রান্না/মিষ্টান্নে ব্যবহার করুন।', 'প্যাকেটে লবণ বা অন্য উপাদান থাকলে label অনুযায়ী serving ঠিক করুন।'],
    howToEn: ['Use about a small handful (28 g) as a snack or in cooking/desserts.', 'Adjust the serving to the label if salt or other ingredients are added.'],
    noteBn: 'কাজুবাদামে অ্যালার্জি থাকলে খাবেন না; ছোট শিশুর জন্য পুরো বাদাম choking hazard।',
    noteEn: 'Avoid if allergic to cashews; whole nuts can be a choking hazard for young children.',
  },
  'kath-badam': {
    nutritionBn: ['কাঠবাদাম ভিটামিন ই, ফাইবার, উদ্ভিজ্জ প্রোটিন ও অসম্পৃক্ত ফ্যাটের উৎস।', 'সুষম খাদ্যের অংশ হিসেবে অন্য স্ন্যাকের বদলে নিলে পুষ্টিকর বিকল্প হতে পারে।'],
    nutritionEn: ['Almonds are a source of vitamin E, fibre, plant protein and unsaturated fats.', 'As part of a balanced diet, they can replace a less nutritious snack.'],
    howToBn: ['প্রায় ১ ছোট মুঠো (২৮ গ্রাম) নিন; ওটস, দই বা সালাদে কুচি করে মেশাতে পারেন।', 'অ্যালার্জি থাকলে এড়িয়ে চলুন; serving label দেখুন।'],
    howToEn: ['Have about a small handful (28 g); chop into oats, yogurt or salad.', 'Avoid if allergic and check the pack serving guidance.'],
    noteBn: 'বাদামে অ্যালার্জি থাকলে খাবেন না। ছোট শিশুকে পুরো বাদাম দিলে choking-এর ঝুঁকি থাকে।',
    noteEn: 'Avoid if you have a nut allergy. Whole nuts are a choking hazard for young children.',
  },
  'black-raisins': {
    nutritionBn: ['কিসমিসে প্রাকৃতিক শর্করা থাকে; অল্প ফাইবারও পাওয়া যায়।', 'শুকনো ফলের চিনি ঘন থাকে, তাই serving ছোট রাখুন।'],
    nutritionEn: ['Raisins contain natural sugars and some fibre.', 'Sugar is concentrated in dried fruit, so keep the serving modest.'],
    howToBn: ['এক serving প্রায় ৩০ গ্রাম (এক heaped tablespoon-এর কাছাকাছি); ওটস বা খাবারের সঙ্গে নিন।', 'দাঁতের জন্য শুকনো ফল খাবারের সঙ্গে খাওয়া ভালো, বারবার snack হিসেবে নয়।'],
    howToEn: ['A serving is about 30 g (roughly one heaped tablespoon); add to oats or a meal.', 'For dental health, have dried fruit with a meal rather than grazing on it between meals.'],
  },
  'golden-raisins': {
    nutritionBn: ['গোল্ডেন কিসমিসে প্রাকৃতিক শর্করা থাকে এবং অল্প ফাইবার পাওয়া যায়।', 'এটি শুকনো ফল, তাই একই পরিমাণ তাজা ফলের তুলনায় চিনি বেশি ঘন হতে পারে।'],
    nutritionEn: ['Golden raisins contain natural sugars and some fibre.', 'As a dried fruit, their sugars are more concentrated than in the same weight of fresh fruit.'],
    howToBn: ['এক serving প্রায় ৩০ গ্রাম; ওটস, পোলাও বা পায়েসে মেপে যোগ করুন।', 'দাঁতের সুবিধায় খাবারের সঙ্গে খান; diabetes থাকলে carbohydrate পরিকল্পনায় ধরুন।'],
    howToEn: ['A serving is about 30 g; measure it into oats, pilaf or rice pudding.', 'Have with a meal for dental health; include it in carbohydrate planning if you have diabetes.'],
  },
  'china-badam': {
    nutritionBn: ['চীনাবাদাম উদ্ভিজ্জ প্রোটিন, ফাইবার ও অসম্পৃক্ত ফ্যাটের উৎস।', 'লবণ/তেল যোগ করা থাকলে পুষ্টিমান ও sodium বাড়তে পারে—প্যাকেটের label দেখুন।'],
    nutritionEn: ['Peanuts are a source of plant protein, fibre and unsaturated fats.', 'Added salt or oil can change the nutrient and sodium content; check the pack label.'],
    howToBn: ['প্রায় ১ ছোট মুঠো (২৮ গ্রাম) নাস্তা হিসেবে নিন বা রান্নায় যোগ করুন।', 'লবণযুক্ত হলে অতিরিক্ত লবণ না দিন।'],
    howToEn: ['Have about a small handful (28 g) as a snack or add to cooking.', 'If salted, avoid adding extra salt to the meal.'],
    noteBn: 'চীনাবাদাম অ্যালার্জির সাধারণ কারণ—অ্যালার্জি থাকলে খাবেন না। ছোট শিশুকে পুরো বাদাম দেবেন না।',
    noteEn: 'Peanuts are a common allergen; avoid if allergic. Do not give whole peanuts to young children.',
  },
  'thai-badam': {
    nutritionBn: ['এই পণ্যের নির্দিষ্ট উপাদান ও nutrition label code-এ নেই, তাই নির্দিষ্ট পুষ্টি বা স্বাস্থ্য-উপকারের দাবি করা যাচ্ছে না।', 'যা উপাদান তালিকায় আছে, তার ভিত্তিতেই খাদ্যতথ্য যাচাই করা উচিত।'],
    nutritionEn: ['The exact ingredients and nutrition label are not available in the product data, so specific nutrient or health claims cannot be verified.', 'Nutrition information should be based on the ingredients listed on the pack.'],
    howToBn: ['প্যাকেটের serving size অনুসরণ করে নাস্তা হিসেবে খান।', 'উপাদান/অ্যালার্জেনের তথ্য নিশ্চিত না হলে অ্যালার্জি থাকা ব্যক্তি খাবেন না।'],
    howToEn: ['Use as a snack according to the serving size on the pack.', 'If ingredients/allergens are not confirmed, anyone with food allergies should avoid it.'],
  },
  'khurma-khejur': {
    nutritionBn: ['খেজুরে প্রাকৃতিক শর্করা ও ফাইবার থাকে; আকারভেদে প্রতি পিসের পরিমাণ বদলায়।', 'শুকনো ফলের শর্করা ঘন, তাই মোট পরিমাণে খেয়াল রাখুন।'],
    nutritionEn: ['Dates contain natural sugars and fibre; the amount per fruit varies by size.', 'Sugars are concentrated in dried fruit, so be mindful of the total portion.'],
    howToBn: ['প্রায় ৩০ গ্রাম শুকনো ফলের serving দিয়ে শুরু করুন; খেজুরের আকার অনুযায়ী পিসের সংখ্যা বদলাবে।', 'ওটস/দই বা খাবারের সঙ্গে খান; দাঁতের জন্য সারাদিনে বারবার না খাওয়াই ভালো।'],
    howToEn: ['Start with about a 30 g dried-fruit serving; the number of dates depends on their size.', 'Have with oats, yogurt or a meal; avoid frequent grazing for dental health.'],
  },
  'pumpkin-seeds': {
    nutritionBn: ['কুমড়ার বীজ প্রোটিন, ফাইবার ও অসম্পৃক্ত ফ্যাটের উৎস।', 'বীজ শক্তি-ঘন খাবার, তাই ছোট serving-ও পুষ্টি যোগ করে।'],
    nutritionEn: ['Pumpkin seeds are a source of protein, fibre and unsaturated fats.', 'Seeds are energy-dense, so a small serving can add nutrients.'],
    howToBn: ['প্রায় ১ ছোট মুঠো (২৮ গ্রাম) অথবা কম দিয়ে শুরু করুন; সালাদ/ওটসে ছড়িয়ে দিন।', 'লবণ দেওয়া থাকলে label দেখে serving ও sodium বিবেচনা করুন।'],
    howToEn: ['Start with a small handful (about 28 g) or less; sprinkle over salad/oats.', 'If salted, check the label and consider the serving and sodium.'],
  },
  'sunflower-seeds': {
    nutritionBn: ['সূর্যমুখীর বীজ ভিটামিন ই, প্রোটিন ও অসম্পৃক্ত ফ্যাটের উৎস।', 'বিভিন্ন খাবারে অল্প যোগ করে বীজের পুষ্টি পাওয়া যায়।'],
    nutritionEn: ['Sunflower seeds are a source of vitamin E, protein and unsaturated fats.', 'A small amount can add seed nutrients to everyday meals.'],
    howToBn: ['প্রায় ১ ছোট মুঠো (২৮ গ্রাম) বা কম সালাদ, ওটস কিংবা দইয়ে যোগ করুন।', 'প্যাকেটে লবণ থাকলে label অনুযায়ী পরিমাণ নিন।'],
    howToEn: ['Add a small handful (about 28 g) or less to salads, oats or yogurt.', 'If salted, follow the pack label for portions.'],
  },
  'white-sesame-seeds': {
    nutritionBn: ['তিল প্রোটিন, অসম্পৃক্ত ফ্যাট ও কিছু খনিজের উৎস; ক্যালসিয়ামের পরিমাণ তিলের ধরন/প্রক্রিয়ায় বদলায়।', 'এখানে নির্দিষ্ট nutrition label নেই, তাই নির্দিষ্ট ক্যালসিয়াম পরিমাণ বলা হচ্ছে না।'],
    nutritionEn: ['Sesame provides protein, unsaturated fats and minerals; calcium content varies with the type and processing.', 'A product nutrition label is not available, so no exact calcium amount is stated.'],
    howToBn: ['১–২ চা-চামচ দিয়ে রুটি, সালাদ বা রান্নায় ছড়িয়ে শুরু করুন।', 'তিলে অ্যালার্জি থাকলে খাবেন না; প্যাকেটের serving নির্দেশনা মানুন।'],
    howToEn: ['Start with 1–2 teaspoons sprinkled on bread, salad or cooked dishes.', 'Avoid if allergic to sesame and follow the pack serving guidance.'],
    noteBn: 'তিল একটি খাদ্য-অ্যালার্জেন।',
    noteEn: 'Sesame is a food allergen.',
  },
  'black-seeds': {
    nutritionBn: ['কালোজিরা (Nigella sativa) রান্নায় ব্যবহৃত মসলা/বীজ; রোগ সারানো বা immunity বাড়ানোর প্রমাণিত দাবি করা ঠিক নয়।', 'এ পণ্যের নির্দিষ্ট nutrition label নেই, তাই নির্দিষ্ট nutrient পরিমাণ দেওয়া হচ্ছে না।'],
    nutritionEn: ['Black seed (Nigella sativa) is used as a culinary spice; it should not be promoted as a proven cure or immunity booster.', 'A product nutrition label is not available, so exact nutrient amounts are not stated.'],
    howToBn: ['অল্প চিমটি মসলা হিসেবে রুটি, ভর্তা বা রান্নায় দিন; প্যাকেটের নির্দেশনা মানুন।', 'খাবারের মসলার বাইরে supplement/তেল হিসেবে চিকিৎসার জন্য নেবেন না; সে বিষয়ে চিকিৎসকের পরামর্শ নিন।'],
    howToEn: ['Use a small pinch as a seasoning in bread, mashed dishes or cooking; follow the pack directions.', 'Do not use it as a medicinal supplement or oil without professional advice.'],
  },
};

export function getProductGuidance(product: Product): ProductGuidance {
  return GUIDANCE_BY_PRODUCT[product.id] ?? {
    nutritionBn: ['নির্দিষ্ট পুষ্টিমান জানতে প্যাকেটের উপাদান ও nutrition label দেখুন।', 'সুষম খাদ্যের অংশ হিসেবে পরিমিত পরিমাণে ব্যবহার করুন।'],
    nutritionEn: ['Check the ingredient list and nutrition label for exact nutrient information.', 'Use a moderate portion as part of a balanced diet.'],
    howToBn: ['প্যাকেটের serving ও প্রস্তুত প্রণালীর নির্দেশনা অনুসরণ করুন।'],
    howToEn: ['Follow the serving and preparation directions on the pack.'],
  };
}
