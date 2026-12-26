'use client';

import { Footer } from '@/components/layout/footer';
import { Header } from '@/components/layout/header';
import { MobileStickyBar } from '@/components/layout/mobile-sticky-bar';
import { OrderDrawer } from '@/components/order/order-drawer';
import { useLanguage } from '@/context/language-context';

export default function PrivacyPage() {
  const { t } = useLanguage();

  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="scroll-mt-20 flex-1 bg-background">
        <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <header className="mb-8 border-b border-border pb-6">
            <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
              NutriHarvest
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
              {t('গোপনীয়তা নীতি', 'Privacy Policy')}
            </h1>
          </header>

          <div className="space-y-8 text-sm leading-7 text-foreground sm:text-base">
            <section>
              <h2 className="text-xl font-bold">
                {t('আমরা কী তথ্য সংগ্রহ করি', 'Information We Collect')}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t(
                  'অর্ডার সম্পন্ন করার জন্য চেকআউটে আপনি যে তথ্য দেন তা আমরা অর্ডার পরিচালনায় ব্যবহার করি। আপনি চেকআউটে বৈধ নাম ও বাংলাদেশি মোবাইল নম্বর দিলে, কিন্তু অর্ডার জমা না দিলে, অসম্পন্ন অর্ডার সম্পর্কে ফোন বা WhatsApp-এ যোগাযোগের জন্য আমরা শুধু আপনার নাম ও ফোন নম্বর একটি ফলো-আপ রেকর্ডে রাখতে পারি। এই ফলো-আপ রেকর্ডে আপনার ঠিকানা, ইমেইল বা অর্ডার নোট রাখা হয় না।',
                  'We use the information you provide at checkout to process your order. If you enter a valid name and Bangladesh mobile number but do not submit the order, we may keep only your name and phone number in a follow-up record so we can contact you by phone or WhatsApp about the incomplete checkout. The follow-up record does not contain your address, email, or order note.'
                )}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold">
                {t('চেকআউট তথ্য পুনরুদ্ধার', 'Restoring Checkout Details')}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t(
                  'পেজ রিলোড হলে চেকআউট চালিয়ে যেতে সহায়তার জন্য আপনার দেওয়া ফর্মের তথ্য এই ব্রাউজারের স্থানীয় স্টোরেজে রাখা হয়। এতে নাম, ফোন নম্বর, জেলা, ঠিকানা, ইমেইল এবং অর্ডার নোট থাকতে পারে। অর্ডার সফলভাবে জমা হলে সাইট এই সংরক্ষিত খসড়া মুছে দেয়। এই তথ্য আপনার ডিভাইসের ব্রাউজারেই থাকে; অর্ডার জমা না দিলে বা ফলো-আপের জন্য বৈধ নাম ও ফোন নম্বর না থাকলে এটি অসম্পন্ন অর্ডার ফলো-আপ রেকর্ডে পাঠানো হয় না। শেয়ার করা ডিভাইস হলে চেকআউটের তথ্য ব্যক্তিগতভাবে ব্যবহার করুন।',
                  'To help you resume checkout after a page reload, the form details you enter are stored in this browser’s local storage. This may include your name, phone number, district, address, email, and order note. The site removes this saved draft after an order is submitted successfully. These details remain in your browser on your device; they are not sent to the incomplete-checkout follow-up record unless you enter a valid name and phone number and do not submit the order. Take care when using checkout on a shared device.'
                )}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold">
                {t('ফলো-আপ তথ্য কীভাবে ব্যবহার হয়', 'How Follow-up Information Is Used')}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t(
                  'এই তথ্য শুধু অসম্পন্ন অর্ডার সম্পর্কে যোগাযোগ এবং অর্ডার সম্পন্ন করতে সহায়তার জন্য ব্যবহার করা হয়। চেকআউটে এই ব্যবহারের বিষয়টি জানানো হয়।',
                  'We use these details only to contact you about the incomplete checkout and help you complete your order. This use is disclosed in the checkout form.'
                )}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold">
                {t('সংরক্ষণ ও মুছে ফেলা', 'Retention and Deletion')}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t(
                  'ফলো-আপ তথ্য অর্ডার জমা দেওয়া হলে বা আমাদের ড্যাশবোর্ডে ফলো-আপ সম্পন্ন হিসেবে চিহ্নিত করা হলে মুছে ফেলা হয়। এর কোনোটিই না হলে শেষবার তথ্য হালনাগাদের ৩০ দিনের মধ্যে স্বয়ংক্রিয়ভাবে মুছে যায়।',
                  'Follow-up details are deleted when an order is submitted or when the follow-up is marked complete in our dashboard. If neither happens, the details are automatically deleted within 30 days of the last update.'
                )}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold">
                {t('ওয়েবসাইট ব্যবহারের পরিসংখ্যান', 'Storefront Usage Metrics')}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t(
                  'আমাদের নিজস্ব ড্যাশবোর্ডের পরিসংখ্যানের জন্য পেজ দেখা, কার্টে যোগ করা এবং চেকআউট শুরু হওয়ার মতো ইভেন্ট একটি র‍্যান্ডম, ট্যাব-ভিত্তিক আইডির সঙ্গে গণনা করি। এই ইভেন্টে নাম, ফোন, ইমেইল বা পেজের URL রাখা হয় না এবং রেকর্ড ৩০ দিন পর মুছে যায়। Google Analytics 4 চালু থাকলে Google পেজ দেখা ও সাইটের ব্যবহারসংক্রান্ত ইভেন্ট এবং একটি ছদ্মনামি client/session ID পেতে পারে। অর্ডার জমা দেওয়ার পর অ্যাডমিন নিশ্চিত করলে purchase ইভেন্টে অর্ডারের পণ্য, মূল্য ও ওই ID পাঠানো হয়; নাম, ফোন, ঠিকানা বা ইমেইল পাঠানো হয় না।',
                  'For our own dashboard metrics, we count page views, add-to-cart actions, and checkout starts using a random, tab-scoped identifier. These events do not contain names, phone numbers, email addresses, or page URLs, and our metric records are deleted after 30 days. If Google Analytics 4 is enabled, Google may receive page-view and site-usage events along with a pseudonymous client/session ID. After an order is submitted and an admin confirms it, a purchase event with the order items and value may be sent with that ID. The purchase event does not include a name, phone number, address, or email address.'
                )}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold">
                {t('যোগাযোগ', 'Contact Us')}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t(
                  'এই গোপনীয়তা নীতি বা আপনার তথ্য সম্পর্কে প্রশ্ন থাকলে আমাদের যোগাযোগ পৃষ্ঠায় দেওয়া মাধ্যমে যোগাযোগ করুন।',
                  'If you have questions about this policy or your information, contact us through the channels listed on our Contact page.'
                )}
              </p>
            </section>
          </div>
        </article>
      </main>
      <Footer />
      <MobileStickyBar />
      <OrderDrawer />
    </>
  );
}
