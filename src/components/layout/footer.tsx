'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FacebookIcon } from '@/components/icons/brand-icons';
import { ContactChannelButton } from '@/components/layout/contact-actions';
import { contactConfig } from '@/config/contact';
import { siteConfig } from '@/config/site';
import { useLanguage } from '@/context/language-context';

export function Footer() {
  const { language, t } = useLanguage();
  return (
    <footer className="border-t border-[#166534] bg-[#14532D] pb-24 text-[#FAF8EF] dark:border-border dark:bg-[#0B120E] md:pb-12">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-full bg-[#FAF8EF] p-0.5">
                <Image
                  src="/images/nutriharvest-logo.jpg"
                  alt={`${siteConfig.brandName} Logo`}
                  fill
                  sizes="48px"
                  className="object-contain"
                />
              </div>
              <div>
                <p className="text-xl font-bold text-white">
                  Nutri<span className="text-[#FBBF24]">Harvest</span>
                </p>
                <p className="text-xs font-medium text-[#FAF8EF]/85">{siteConfig.primarySlogan}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#FAF8EF]/85">
              {language === 'bn'
                ? siteConfig.supportingBengaliLine
                : 'Your trusted destination for good food — NutriHarvest!'}
            </p>
            <p className="text-xs text-[#FAF8EF]/70">
              {t('প্রাকৃতিক ও পুষ্টিকর খাদ্যপণ্য—সঠিক নেট ওজন ও স্বচ্ছ তথ্যের প্রতিশ্রুতিসহ সারাদেশে হোম ডেলিভারি।', 'Natural and nutritious foods delivered nationwide with accurate net weights and transparent product information.')}
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#FBBF24]">
              {t('দ্রুত লিংক', 'Quick Links')}
            </h2>
            <ul className="space-y-2 text-base text-[#FAF8EF]/85">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  {t('হোম', 'Home')}
                </Link>
              </li>
              <li>
                <Link href="/products?combo=true" className="hover:text-white hover:underline">
                  {t('নিউট্রিশন ও কম্বো প্যাক', 'Nutrition & Combo Packs')}
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-white hover:underline">
                  {t('সকল পণ্যসমূহ', 'All Products')}
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-white hover:underline">
                  {t('অর্ডার ট্র্যাক করুন', 'Track Order')}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white hover:underline">
                  {t('আমাদের সম্পর্কে', 'About Us')}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:underline">
                  {t('যোগাযোগ', 'Contact')}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white hover:underline">
                  {t('গোপনীয়তা নীতি', 'Privacy Policy')}
                </Link>
              </li>
              <li>
                <Link href="/#delivery" className="hover:text-white hover:underline">
                  {t('ফ্রি ডেলিভারি ও তথ্য', 'Free Delivery & Information')}
                </Link>
              </li>
              <li>
                <Link href="/#return-policy" className="hover:text-white hover:underline">
                  {t('রিটার্ন ও রিফান্ড পলিসি', 'Returns & Refunds')}
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-white hover:underline">
                  {t('সাধারণ প্রশ্নোত্তর', 'FAQs')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#FBBF24]">
              {t('সরাসরি যোগাযোগ', 'Contact Us')}
            </h2>
            <p className="text-xs text-[#FAF8EF]/80">
              {t('অর্ডার বা যেকোনো পণ্যের তথ্যের জন্য নিচের যেকোনো মাধ্যমে যোগাযোগ করুন:', 'For orders or product information, contact us through any of the following:')}
            </p>
            <div className="flex flex-wrap gap-2">
              <ContactChannelButton
                channel="whatsapp"
                location="footer"
                label="WhatsApp"
                className="bg-white text-[#14532D] hover:bg-[#FAF8EF]"
              />
              <ContactChannelButton
                channel="messenger"
                location="footer"
                label="Messenger"
                className="border border-white/30 bg-white/10 text-white hover:bg-white/20"
              />
              <ContactChannelButton
                channel="call"
                location="footer"
                label="Call Now"
                className="bg-[#D99A00] text-[#1F2937] hover:bg-[#c28900]"
              />
            </div>
            {contactConfig.hasFacebook && (
              <a
                href={contactConfig.facebookPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('আমাদের অফিশিয়াল Facebook পেজ ভিজিট করুন', 'Visit our official Facebook page')}
                className="inline-flex items-center gap-1.5 text-xs text-[#FAF8EF]/80 underline hover:text-white"
              >
                <FacebookIcon className="h-4 w-4 shrink-0" />
                {t('আমাদের অফিশিয়াল Facebook পেজ ভিজিট করুন', 'Visit our official Facebook page')}
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-center text-xs text-[#FAF8EF]/70">
          <p>
            © 2026 {siteConfig.brandName} — {siteConfig.primarySlogan}. All rights reserved.
          </p>
          <p className="mt-1">
            {t('বিঃদ্রঃ আমাদের পণ্যসমূহ প্রাকৃতিক খাদ্যপণ্য; কোনো রোগের চিকিৎসা বা ওষুধের বিকল্প হিসেবে উপস্থাপিত নয়.', 'Note: Our products are natural foods and are not presented as treatment for any disease or as a substitute for medicine.')}
          </p>
        </div>
      </div>
    </footer>
  );
}
