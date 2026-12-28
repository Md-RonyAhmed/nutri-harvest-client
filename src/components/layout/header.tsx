'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { LanguageToggle } from '@/components/layout/language-toggle';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';
import { useOrder } from '@/context/order-context';
import { useLanguage } from '@/context/language-context';

export function Header() {
  const { totalCount, openDrawer } = useOrder();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navLinks = [
    { href: '/', label: t('হোম', 'Home') },
    { href: '/products', label: t('সকল পণ্য', 'All Products') },
    { href: '/products?combo=true', label: t('কম্বো প্যাক', 'Combo Packs') },
    { href: '/track-order', label: t('অর্ডার ট্র্যাক', 'Track Order') },
    { href: '/about', label: t('আমাদের সম্পর্কে', 'About Us') },
    { href: '/contact', label: t('যোগাযোগ', 'Contact') },
  ];
  const mobileNavLinks = [...navLinks, { href: '/#faq', label: t('প্রশ্নোত্তর', 'FAQs') }];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 max-[380px]:gap-1 max-[380px]:px-2 sm:px-6 lg:px-8">
        <Link
          href="/"
          prefetch={true}
          className="flex min-w-0 items-center gap-2 max-[380px]:gap-1.5 focus-visible:outline-2 focus-visible:outline-[#14532D]"
        >
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#65A30D]/30 bg-[#FAF8EF] max-[380px]:h-8 max-[380px]:w-8 sm:h-11 sm:w-11">
            <Image
              src="/images/nutriharvest-logo.jpg"
              alt={`${siteConfig.brandName} Official Logo`}
              fill
              sizes="44px"
              className="object-contain"
              priority
            />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-lg font-bold tracking-tight text-[#14532D] max-[380px]:text-base dark:text-[#4ADE80] sm:text-xl">
              Nutri<span className="text-[#9A6B00] dark:text-[#FBBF24]">Harvest</span>
            </span>
            <span className="hidden truncate text-xs font-medium text-muted-foreground sm:block">
              {siteConfig.primarySlogan}
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-3 lg:flex xl:gap-5">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              prefetch={true}
              className="text-sm font-medium text-foreground transition-colors hover:text-[#14532D] dark:hover:text-[#4ADE80] xl:text-base"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 max-[380px]:gap-1 sm:gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <Button
            onClick={() => openDrawer('header')}
            aria-label={totalCount > 0 ? `${t('কার্ট', 'Cart')}, ${totalCount} ${t('টি পণ্য', 'items')}` : t('কার্ট', 'Cart')}
            className="relative bg-[#14532D] px-2.5 text-sm font-semibold text-white hover:bg-[#166534] sm:px-4 sm:text-base cursor-pointer max-[380px]:h-8 max-[380px]:w-8 max-[380px]:p-0"
          >
            <ShoppingBag className="mr-1.5 h-4 w-4 max-[380px]:mr-0" />
            <span className="max-[380px]:sr-only">{t('কার্ট', 'Cart')}</span>
            {totalCount > 0 && (
              <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D99A00] px-1.5 text-xs font-bold text-[#1F2937] max-[380px]:absolute max-[380px]:-top-1 max-[380px]:-right-1 max-[380px]:ml-0">
                {totalCount}
              </span>
            )}
          </Button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? t('মেনু বন্ধ করুন', 'Close menu') : t('মেনু খুলুন', 'Open menu')}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-secondary lg:hidden cursor-pointer max-[380px]:h-8 max-[380px]:w-8"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-border bg-card px-4 py-3 lg:hidden"
        >
          <ul className="space-y-1">
            {mobileNavLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  prefetch={true}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block break-words rounded-lg px-3 py-2 text-base font-medium text-foreground hover:bg-secondary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
