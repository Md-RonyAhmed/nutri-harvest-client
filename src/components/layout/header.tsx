'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Button } from '@/components/ui/button';
import { siteConfig } from '@/config/site';
import { useOrder } from '@/context/order-context';

const NAV_LINKS = [
  { href: '/', label: 'হোম' },
  { href: '/products', label: 'সকল পণ্য' },
  { href: '/products?combo=true', label: 'কম্বো প্যাক' },
  { href: '/track-order', label: 'অর্ডার ট্র্যাক' },
  { href: '/about', label: 'আমাদের সম্পর্কে' },
  { href: '/contact', label: 'যোগাযোগ' },
];

const MOBILE_NAV_LINKS = [
  ...NAV_LINKS,
  { href: '/#faq', label: 'প্রশ্নোত্তর' },
];

export function Header() {
  const { totalCount, openDrawer } = useOrder();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#14532D]"
        >
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#65A30D]/30 bg-[#FAF8EF] sm:h-11 sm:w-11">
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
            <span className="block truncate text-lg font-bold tracking-tight text-[#14532D] dark:text-[#4ADE80] sm:text-xl">
              Nutri<span className="text-[#D99A00]">Harvest</span>
            </span>
            <span className="hidden truncate text-xs font-medium text-muted-foreground sm:block">
              {siteConfig.primarySlogan}
            </span>
          </div>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-3 lg:flex xl:gap-5">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-foreground transition-colors hover:text-[#14532D] dark:hover:text-[#4ADE80] xl:text-base"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Button
            onClick={() => openDrawer('header')}
            className="relative bg-[#14532D] px-2.5 text-sm font-semibold text-white hover:bg-[#166534] sm:px-4 sm:text-base cursor-pointer"
          >
            <ShoppingBag className="mr-1.5 h-4 w-4" />
            <span>কার্ট</span>
            {totalCount > 0 && (
              <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D99A00] px-1.5 text-xs font-bold text-white">
                {totalCount}
              </span>
            )}
          </Button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-secondary lg:hidden cursor-pointer"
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
            {MOBILE_NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 text-base font-medium text-foreground hover:bg-secondary"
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
