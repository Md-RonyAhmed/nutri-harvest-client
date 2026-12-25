export interface FaqItem {
  id: string;
  questionBn: string;
  answerBn: string;
  questionEn: string;
  answerEn: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'how-to-order',
    questionBn: 'ওয়েবসাইট থেকে অর্ডার করবো কীভাবে?',
    questionEn: 'How do I place an order on the website?',
    answerBn:
      'পছন্দের কম্বো প্যাক বা পণ্য এবং পরিমাণ সিলেক্ট করে "অর্ডারে যোগ করুন" বাটনে ক্লিক করুন। এরপর চেকআউট ফর্মে আপনার নাম, মোবাইল নম্বর, জেলা ও সম্পূর্ণ ঠিকানা দিয়ে "অর্ডার কনফার্ম করুন" চাপুন—আপনার অর্ডারটি ওয়েবসাইটে জমা হবে এবং কনফার্মেশন পেজে অর্ডারের বিস্তারিত দেখতে পাবেন। চাইলে চেকআউট পেজের "WhatsApp অর্ডার" বাটনে ক্লিক করে তৈরি মেসেজ WhatsApp-এ পাঠিয়েও সরাসরি অর্ডার করতে পারেন।',
    answerEn:
      'Choose a product or combo pack and its quantity, then click “Add to Order.” On the checkout page, enter your name, mobile number, district, and full address, then click “Confirm Order.” Your order will be submitted on the website, and you can view its details on the confirmation page. Alternatively, click “Order via WhatsApp” on checkout to send the prepared message directly through WhatsApp.',
  },
  {
    id: 'free-delivery',
    questionBn: 'ফ্রি ডেলিভারি অফারের শর্ত কী?',
    questionEn: 'What are the terms for free delivery?',
    answerBn:
      'সীমিত সময়ের জন্য নির্ধারিত কম্বো প্যাক এবং ১ কেজি বা তার বেশি অর্ডারে সারাদেশে ফ্রি ডেলিভারি সুবিধা পাওয়া যাচ্ছে (শর্ত প্রযোজ্য)। বিস্তারিত জানতে অর্ডার কনফার্মেশনের সময় আমাদের টিমের সাথে কথা বলে নিতে পারেন।',
    answerEn:
      'Free delivery is currently available nationwide on selected combo packs and orders of 1 kg or more (conditions apply). Contact our team during order confirmation for details.',
  },
  {
    id: 'return-refund',
    questionBn: 'রিটার্ন ও রিফান্ড পলিসি কী?',
    questionEn: 'What is the return and refund policy?',
    answerBn:
      'ডেলিভারিম্যানের উপস্থিতিতে প্যাকেট খুলে পণ্য ও ওজন যাচাই করার সুবিধা রয়েছে। ভুল পণ্য, ওজনে কম বা ক্ষতিগ্রস্ত পণ্য পেলে ডেলিভারিম্যানের সামনেই আমাদের জানালে কোনো অতিরিক্ত চার্জ ছাড়াই রিটার্ন, রিপ্লেসমেন্ট অথবা রিফান্ডের ব্যবস্থা করা হয়।',
    answerEn:
      'You can inspect the product and weight in front of the delivery person. If an item is incorrect, underweight, or damaged, report it immediately to arrange a return, replacement, or refund at no extra charge.',
  },
  {
    id: 'product-authenticity',
    questionBn: 'NutriHarvest-এর পণ্যের মান ও ওজন কীভাবে নিশ্চিত করা হয়?',
    questionEn: 'How does NutriHarvest ensure product quality and weight?',
    answerBn:
      'প্রতিটি পণ্য বাছাই, পরিষ্কার এবং ফুড-গ্রেড এয়ারটাইট প্যাকেজিংয়ের আগে ওজন যাচাই করা হয়। আমরা পণ্যের আসল বিবরণ ও সঠিক নেট ওজন বজায় রাখতে প্রতিশ্রুতিবদ্ধ।',
    answerEn:
      'Each product is selected and weighed before being placed in food-grade airtight packaging. We are committed to accurate product descriptions and net weights.',
  },
  {
    id: 'delivery-coverage',
    questionBn: 'বাংলাদেশের কোন কোন এলাকায় ডেলিভারি পাওয়া যায়?',
    questionEn: 'Where in Bangladesh do you deliver?',
    answerBn:
      'ঢাকা সিটিসহ বাংলাদেশের ৬৪টি জেলাতেই আমাদের হোম ডেলিভারি ও কুরিয়ার ডেলিভারি সুবিধা রয়েছে।',
    answerEn:
      'We offer home and courier delivery in all 64 districts of Bangladesh, including Dhaka city.',
  },
  {
    id: 'payment-method',
    questionBn: 'পেমেন্ট কীভাবে করতে হবে?',
    questionEn: 'How can I pay?',
    answerBn:
      'ক্যাশ অন ডেলিভারি (Cash on Delivery) সুবিধা রয়েছে। পণ্য হাতে পেয়ে ডেলিভারিম্যানের কাছে মূল্য পরিশোধ করতে পারবেন।',
    answerEn:
      'Cash on delivery is available. Pay the delivery person after you receive your products.',
  },
];
