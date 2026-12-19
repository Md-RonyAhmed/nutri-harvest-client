import Image from 'next/image';
import Link from 'next/link';
import { FacebookIcon } from '@/components/icons/brand-icons';
import { ContactChannelButton } from '@/components/layout/contact-actions';
import { contactConfig } from '@/config/contact';
import { siteConfig } from '@/config/site';

export function Footer() {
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
                  Nutri<span className="text-[#D99A00]">Harvest</span>
                </p>
                <p className="text-xs font-medium text-[#FAF8EF]/85">{siteConfig.primarySlogan}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#FAF8EF]/85">
              {siteConfig.supportingBengaliLine}
            </p>
            <p className="text-xs text-[#FAF8EF]/70">
              প্রাকৃতিক ও পুষ্টিকর খাদ্যপণ্য—সঠিক নেট ওজন ও স্বচ্ছ তথ্যের প্রতিশ্রুতিসহ সারাদেশে হোম ডেলিভারি।
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#D99A00]">
              দ্রুত লিংক
            </h3>
            <ul className="space-y-2 text-base text-[#FAF8EF]/85">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  হোম
                </Link>
              </li>
              <li>
                <Link href="/products?combo=true" className="hover:text-white hover:underline">
                  নিউট্রিশন ও কম্বো প্যাক
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-white hover:underline">
                  সকল পণ্যসমূহ
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-white hover:underline">
                  অর্ডার ট্র্যাক করুন
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white hover:underline">
                  আমাদের সম্পর্কে
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white hover:underline">
                  যোগাযোগ
                </Link>
              </li>
              <li>
                <Link href="/#delivery" className="hover:text-white hover:underline">
                  ফ্রি ডেলিভারি ও তথ্য
                </Link>
              </li>
              <li>
                <Link href="/#return-policy" className="hover:text-white hover:underline">
                  রিটার্ন ও রিফান্ড পলিসি
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="hover:text-white hover:underline">
                  সাধারণ প্রশ্নোত্তর
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#D99A00]">
              সরাসরি যোগাযোগ
            </h3>
            <p className="text-xs text-[#FAF8EF]/80">
              অর্ডার বা যেকোনো পণ্যের তথ্যের জন্য নিচের যেকোনো মাধ্যমে যোগাযোগ করুন:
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
                className="bg-[#D99A00] text-white hover:bg-[#c28900]"
              />
            </div>
            {contactConfig.hasFacebook && (
              <a
                href={contactConfig.facebookPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="আমাদের অফিশিয়াল Facebook পেজ ভিজিট করুন"
                className="inline-flex items-center gap-1.5 text-xs text-[#FAF8EF]/80 underline hover:text-white"
              >
                <FacebookIcon className="h-4 w-4 shrink-0" />
                আমাদের অফিশিয়াল Facebook পেজ ভিজিট করুন
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-center text-xs text-[#FAF8EF]/70">
          <p>
            © 2026 {siteConfig.brandName} — {siteConfig.primarySlogan}. All rights reserved.
          </p>
          <p className="mt-1">
            বিঃদ্রঃ আমাদের পণ্যসমূহ প্রাকৃতিক খাদ্যপণ্য; কোনো রোগের চিকিৎসা বা ওষুধের বিকল্প হিসেবে উপস্থাপিত নয়।
          </p>
        </div>
      </div>
    </footer>
  );
}
