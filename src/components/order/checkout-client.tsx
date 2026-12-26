'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MessengerLink } from '@/components/layout/messenger-link';
import { WhatsAppIcon } from '@/components/icons/brand-icons';
import { buildCallHref, buildWhatsAppUrl, contactConfig } from '@/config/contact';
import { useOrder } from '@/context/order-context';
import { BD_DISTRICTS, getDistrictLabel } from '@/data/districts';
import { trackEvent } from '@/lib/analytics';
import { getMediaUrl } from '@/lib/media';
import { formatBdt, normalizeBdPhone, validateOrderForm } from '@/lib/order';
import { getStoredUtmParams } from '@/lib/utm';
import { OrderFormInput, OrderValidationErrors } from '@/types/order';
import { useLanguage } from '@/context/language-context';
import { getAnalyticsVisitorId, getGaClientContext } from '@/lib/analytics';
import { CheckoutSkeleton } from '@/components/order/checkout-skeleton';

const CHECKOUT_DRAFT_STORAGE_KEY = 'nutriharvest_checkout_draft_v1';
const EMPTY_CHECKOUT_FORM: OrderFormInput = {
  customerName: '',
  phone: '',
  district: BD_DISTRICTS[0],
  address: '',
  email: '',
  note: '',
};

interface CheckoutDraftSnapshot {
  form: OrderFormInput;
  hydrated: boolean;
}

const EMPTY_CHECKOUT_DRAFT_SNAPSHOT: CheckoutDraftSnapshot = {
  form: EMPTY_CHECKOUT_FORM,
  hydrated: false,
};
const checkoutDraftListeners = new Set<() => void>();
let cachedDraftRaw: string | null | undefined;
let cachedDraftSnapshot = EMPTY_CHECKOUT_DRAFT_SNAPSHOT;
let checkoutDraftStorageUnavailable = false;

function isCheckoutDraft(value: unknown): value is OrderFormInput {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const draft = value as Record<string, unknown>;
  return (
    typeof draft.customerName === 'string' &&
    typeof draft.phone === 'string' &&
    typeof draft.district === 'string' &&
    BD_DISTRICTS.includes(draft.district) &&
    typeof draft.address === 'string' &&
    (draft.email === undefined || typeof draft.email === 'string') &&
    (draft.note === undefined || typeof draft.note === 'string')
  );
}

function getCheckoutDraftSnapshot(): CheckoutDraftSnapshot {
  if (typeof window === 'undefined') return EMPTY_CHECKOUT_DRAFT_SNAPSHOT;
  if (checkoutDraftStorageUnavailable) {
    return cachedDraftSnapshot;
  }

  let rawDraft: string | null;
  try {
    rawDraft = window.localStorage.getItem(CHECKOUT_DRAFT_STORAGE_KEY);
  } catch (error) {
    checkoutDraftStorageUnavailable = true;
    cachedDraftSnapshot = { form: EMPTY_CHECKOUT_FORM, hydrated: true };
    console.error(
      'Could not restore checkout draft:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return cachedDraftSnapshot;
  }
  if (rawDraft === cachedDraftRaw && cachedDraftSnapshot.hydrated) {
    return cachedDraftSnapshot;
  }

  let form = EMPTY_CHECKOUT_FORM;
  if (rawDraft) {
    try {
      const parsed: unknown = JSON.parse(rawDraft);
      if (isCheckoutDraft(parsed)) {
        form = { ...EMPTY_CHECKOUT_FORM, ...parsed };
      }
    } catch (error) {
      console.error(
        'Could not parse saved checkout draft:',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }
  cachedDraftRaw = rawDraft;
  cachedDraftSnapshot = { form, hydrated: true };
  return cachedDraftSnapshot;
}

function subscribeToCheckoutDraft(listener: () => void): () => void {
  checkoutDraftListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== CHECKOUT_DRAFT_STORAGE_KEY) return;
    cachedDraftRaw = undefined;
    checkoutDraftStorageUnavailable = false;
    checkoutDraftListeners.forEach((notify) => notify());
  };
  window.addEventListener('storage', onStorage);
  return () => {
    checkoutDraftListeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function saveCheckoutDraft(form: OrderFormInput): void {
  const nextSnapshot = { form, hydrated: true };
  const serialized = JSON.stringify(form);
  try {
    window.localStorage.setItem(CHECKOUT_DRAFT_STORAGE_KEY, serialized);
    cachedDraftRaw = serialized;
  } catch (error) {
    checkoutDraftStorageUnavailable = true;
    console.error(
      'Could not save checkout draft:',
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
  cachedDraftSnapshot = nextSnapshot;
  checkoutDraftListeners.forEach((notify) => notify());
}

export function CheckoutClient() {
  const { language, t } = useLanguage();
  const router = useRouter();
  const {
    items,
    isHydrated: cartHydrated,
    totalCount,
    subtotal,
    hasUnpricedItems,
    updateQuantity,
    removeItem,
    clearCart,
  } = useOrder();

  const draftSnapshot = useSyncExternalStore(
    subscribeToCheckoutDraft,
    getCheckoutDraftSnapshot,
    () => EMPTY_CHECKOUT_DRAFT_SNAPSHOT
  );
  const form = draftSnapshot.form;

  const [districtOpen, setDistrictOpen] = useState(false);
  const [districtSearch, setDistrictSearch] = useState('');
  const districtRef = useRef<HTMLDivElement>(null);

  const [errors, setErrors] = useState<OrderValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const trackedCheckoutRef = useRef(false);
  const followUpSavedRef = useRef(false);
  const idempotencyRef = useRef<{ fingerprint: string; key: string } | null>(null);
  const [followUpStatus, setFollowUpStatus] = useState<
    'idle' | 'saving' | 'saved' | 'error'
  >('idle');
  const followUpRequestRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (totalCount > 0 && !trackedCheckoutRef.current) {
      trackedCheckoutRef.current = true;
      trackEvent.beginCheckout(
        items.map((item) => ({
          productId: item.productId,
          name: item.nameEn,
          variant: item.variantLabel,
          quantity: item.quantity,
          price: item.unitPrice,
        })),
        subtotal
      );
    }
  }, [items, totalCount, subtotal]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (districtRef.current && !districtRef.current.contains(e.target as Node)) {
        setDistrictOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const filteredDistricts = useMemo(() => {
    const q = districtSearch.trim().toLowerCase();
    if (!q) return BD_DISTRICTS;
    return BD_DISTRICTS.filter((d) => d.toLowerCase().includes(q));
  }, [districtSearch]);

  const updateFollowUpContact = useCallback(async () => {
    const name = form.customerName.trim();
    const phone = normalizeBdPhone(form.phone);
    if (name.length < 2 || name.length > 120 || !/^01[3-9]\d{8}$/.test(phone)) return;
    setFollowUpStatus('saving');

    const visitorId = getAnalyticsVisitorId();
    if (!visitorId) {
      setFollowUpStatus('error');
      return;
    }
    followUpSavedRef.current = true;
    const gaContext = await getGaClientContext();

    const request = followUpRequestRef.current.then(async () => {
      for (let attempt = 1; attempt <= 2; attempt += 1) {
        let response: Response;
        try {
          response = await fetch('/api/analytics/abandoned-checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            keepalive: true,
            body: JSON.stringify({
              action: 'capture',
              visitorId,
              customerName: name,
              phone,
              gaClientId: gaContext?.clientId,
              gaSessionId: gaContext?.sessionId,
            }),
          });
        } catch (error) {
          if (attempt === 2) throw error;
          await new Promise((resolve) => window.setTimeout(resolve, 300));
          continue;
        }
        if (response.ok) return;
        if (response.status < 500 || attempt === 2) {
          throw new Error(`Follow-up details update failed (${response.status}).`);
        }
        await new Promise((resolve) => window.setTimeout(resolve, 300));
      }
    });
    followUpRequestRef.current = request.catch(() => undefined);

    try {
      await request;
      setFollowUpStatus('saved');
    } catch (error) {
      followUpSavedRef.current = false;
      console.error(
        'Could not update incomplete checkout details:',
        error instanceof Error ? error.message : 'Unknown error'
      );
      setFollowUpStatus('error');
    }
  }, [form.customerName, form.phone]);

  const clearSavedFollowUpContact = useCallback(async () => {
    const visitorId = getAnalyticsVisitorId();
    if (!visitorId) return;
    const request = followUpRequestRef.current.then(async () => {
      const response = await fetch('/api/analytics/abandoned-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ action: 'clear', visitorId }),
      });
      if (!response.ok) {
        throw new Error(`Follow-up details clear failed (${response.status}).`);
      }
    });
    followUpRequestRef.current = request.catch(() => undefined);
    try {
      await request;
    } catch (error) {
      console.error(
        'Could not clear incomplete checkout details:',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }, []);

  useEffect(() => {
    const name = form.customerName.trim();
    const phone = normalizeBdPhone(form.phone);
    if (name.length < 2 || name.length > 120 || !/^01[3-9]\d{8}$/.test(phone)) {
      if (followUpSavedRef.current) {
        followUpSavedRef.current = false;
        void clearSavedFollowUpContact();
      }
      return;
    }

    const timer = window.setTimeout(() => {
      void updateFollowUpContact();
    }, 350);
    return () => window.clearTimeout(timer);
  }, [clearSavedFollowUpContact, form.customerName, form.phone, updateFollowUpContact]);

  useEffect(() => {
    const saveFollowUpOnPageExit = () => {
      void updateFollowUpContact();
    };
    window.addEventListener('pagehide', saveFollowUpOnPageExit);
    return () => window.removeEventListener('pagehide', saveFollowUpOnPageExit);
  }, [updateFollowUpContact]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    const validationErrors = validateOrderForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setServerError(null);
    setSubmitting(true);

    try {
      const utm = getStoredUtmParams();
      const gaContext = await getGaClientContext();
      const orderPayload = {
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        district: form.district,
        address: form.address.trim(),
        email: form.email?.trim() || undefined,
        note: form.note?.trim() || undefined,
        items: items.map((it) => ({
          productId: it.productId,
          variantId: it.variantId,
          quantity: it.quantity,
        })),
        visitorId: getAnalyticsVisitorId() ?? undefined,
        gaClientId: gaContext?.clientId,
        gaSessionId: gaContext?.sessionId,
        utm,
      };
      const fingerprint = JSON.stringify(orderPayload);
      if (idempotencyRef.current?.fingerprint !== fingerprint) {
        idempotencyRef.current = { fingerprint, key: crypto.randomUUID() };
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...orderPayload,
          idempotencyKey: idempotencyRef.current.key,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(
          language === 'en'
            ? 'Unable to submit your order. Please try again.'
            : data.error || t('অর্ডার জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।', 'Unable to submit your order. Please try again.')
        );
        setSubmitting(false);
        return;
      }

      trackEvent.orderSubmittedLead(
        data.orderId,
        items.map((item) => ({
          productId: item.productId,
          name: item.nameEn,
          variant: item.variantLabel,
          quantity: item.quantity,
          price: item.unitPrice,
        })),
        subtotal
      );
      idempotencyRef.current = null;
      clearCart();
      try {
        window.localStorage.removeItem(CHECKOUT_DRAFT_STORAGE_KEY);
        cachedDraftRaw = null;
        cachedDraftSnapshot = { form: EMPTY_CHECKOUT_FORM, hydrated: true };
        checkoutDraftListeners.forEach((notify) => notify());
      } catch (error) {
        checkoutDraftStorageUnavailable = true;
        console.error(
          'Could not clear submitted checkout draft:',
          error instanceof Error ? error.message : 'Unknown error'
        );
      }
      router.push(`/order-success/${encodeURIComponent(data.orderId)}`);
    } catch {
      setServerError(t('নেটওয়ার্ক সমস্যা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।', 'A network error occurred. Please try again shortly.'));
      setSubmitting(false);
    }
  };

  if (!cartHydrated || !draftSnapshot.hydrated) {
    return <CheckoutSkeleton />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-dashed border-border bg-card p-10">
          <ShoppingBag className="mx-auto h-14 w-14 text-[#65A30D]/70" />
          <h1 className="mt-4 text-2xl font-bold text-foreground">{t('আপনার কার্ট এখনো খালি', 'Your cart is empty')}</h1>
          <p className="mt-2 text-base text-muted-foreground">
            {t('চেকআউট করার আগে অনুগ্রহ করে পছন্দের পণ্য বা কম্বো প্যাক কার্টে যোগ করুন।', 'Please add products or combo packs to your cart before checkout.')}
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-[#14532D] px-6 text-base font-semibold text-white hover:bg-[#166534]"
          >
            {t('সকল পণ্য দেখুন', 'View All Products')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
          Checkout
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-3xl">
          {t('অর্ডার সম্পন্ন করুন', 'Complete Your Order')}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground sm:text-base">
          {t('সঠিক ডেলিভারি তথ্য দিন। সারা বাংলাদেশে ফ্রি ডেলিভারি ও ক্যাশ অন ডেলিভারি (COD) সুবিধা।', 'Enter accurate delivery information. Free delivery and cash on delivery (COD) are available across Bangladesh.')}
        </p>
      </div>

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Customer Delivery Form */}
        <form
          onSubmit={handleSubmit}
          onChangeCapture={trackEvent.checkoutFormStarted}
          noValidate
          className="order-2 min-w-0 space-y-5 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-7 lg:order-none lg:col-span-7"
        >
          <h2 className="text-xl font-bold text-foreground">{t('ডেলিভারি ও যোগাযোগের তথ্য', 'Delivery & Contact Information')}</h2>
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-3.5 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="checkout-name" className="text-sm font-semibold">
              {t('আপনার পুরো নাম', 'Full Name')} <span className="text-destructive">*</span>
            </Label>
            <Input
              id="checkout-name"
              value={form.customerName}
              onChange={(e) => saveCheckoutDraft({ ...form, customerName: e.target.value })}
              onBlur={() => void updateFollowUpContact()}
              placeholder={t('আপনার নাম লিখুন...', 'Enter your name...')}
              aria-invalid={Boolean(errors.customerName)}
              aria-describedby={errors.customerName ? 'checkout-name-error' : undefined}
              className="h-11 bg-background"
            />
            {errors.customerName && (
              <p id="checkout-name-error" className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5" />
                {language === 'en' ? 'Please enter your full name.' : errors.customerName}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="checkout-phone" className="text-sm font-semibold">
                {t('মোবাইল নম্বর', 'Mobile Number')} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="checkout-phone"
                type="tel"
                inputMode="tel"
                value={form.phone}
                onChange={(e) => saveCheckoutDraft({ ...form, phone: e.target.value })}
                onBlur={() => void updateFollowUpContact()}
                placeholder="01XXXXXXXXX"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                className="h-11 bg-background"
              />
              {errors.phone && (
                <p id="checkout-phone-error" className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {language === 'en'
                    ? 'Enter a valid 11-digit Bangladesh mobile number (e.g. 017XXXXXXXX).'
                    : errors.phone}
                </p>
              )}
              {followUpStatus === 'saved' && (
                <p role="status" className="text-xs font-medium text-[#14532D] dark:text-[#4ADE80]">
                  {t('নাম ও নম্বর ফলো-আপের জন্য সংরক্ষিত হয়েছে।', 'Name and phone saved for follow-up.')}
                </p>
              )}
              {followUpStatus === 'saving' && (
                <p role="status" className="text-xs text-muted-foreground">
                  {t('তথ্য সংরক্ষণ হচ্ছে…', 'Saving your details…')}
                </p>
              )}
              {followUpStatus === 'error' && (
                <p role="alert" className="text-xs text-destructive">
                  {t('তথ্য সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।', 'Could not save your details. Please try again.')}
                </p>
              )}
            </div>

            <div className="space-y-1.5" ref={districtRef}>
              <Label htmlFor="checkout-district-btn" className="text-sm font-semibold">
                {t('জেলা (৬৪ জেলা)', 'District (64 districts)')} <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <button
                  id="checkout-district-btn"
                  type="button"
                  onClick={() => setDistrictOpen((o) => !o)}
                  aria-expanded={districtOpen}
                  aria-describedby={errors.district ? 'checkout-district-error' : undefined}
                  className="flex h-11 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                >
                  <span className="truncate">{getDistrictLabel(form.district, language)}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>

                {districtOpen && (
                  <div className="absolute z-30 mt-1.5 w-full rounded-xl border border-border bg-popover p-2 shadow-lg">
                    <div className="relative mb-2">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={districtSearch}
                        onChange={(e) => setDistrictSearch(e.target.value)}
                        placeholder={t('জেলা খুঁজুন (যেমন: Dhaka, ঢাকা)...', 'Search district (e.g. Dhaka)...')}
                        className="h-9 pl-8 text-sm bg-background"
                        autoFocus
                      />
                    </div>
                    <ul className="max-h-56 overflow-y-auto space-y-0.5">
                      {filteredDistricts.length === 0 ? (
                        <li className="px-3 py-2 text-xs text-muted-foreground">{t('কোনো জেলা পাওয়া যায়নি', 'No district found')}</li>
                      ) : (
                        filteredDistricts.map((dist) => (
                          <li key={dist}>
                            <button
                              type="button"
                              onClick={() => {
                                saveCheckoutDraft({ ...form, district: dist });
                                setDistrictOpen(false);
                                setDistrictSearch('');
                              }}
                              className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                                form.district === dist
                                  ? 'bg-[#14532D] font-semibold text-white'
                                  : 'text-foreground hover:bg-secondary'
                              }`}
                            >
                              {getDistrictLabel(dist, language)}
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                )}
              </div>
              {errors.district && (
                <p id="checkout-district-error" className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {language === 'en' ? 'Please select your district.' : errors.district}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="checkout-address" className="text-sm font-semibold">
              {t('সম্পূর্ণ ডেলিভারি ঠিকানা', 'Full Delivery Address')} <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="checkout-address"
              rows={3}
              value={form.address}
              onChange={(e) => saveCheckoutDraft({ ...form, address: e.target.value })}
              placeholder={t('আপনার সম্পূর্ণ ঠিকানা লিখুন...', 'Enter your full address...')}
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? 'checkout-address-error' : undefined}
              className="bg-background"
            />
            {errors.address && (
              <p id="checkout-address-error" className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="h-3.5 w-3.5" />
                {language === 'en'
                  ? 'Please enter a detailed delivery address (house, road and area).'
                  : errors.address}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="checkout-email" className="text-sm font-semibold">
                {t('ইমেইল (ঐচ্ছিক)', 'Email (Optional)')}
              </Label>
              <Input
                id="checkout-email"
                type="email"
                value={form.email ?? ''}
                onChange={(e) => saveCheckoutDraft({ ...form, email: e.target.value })}
                placeholder="example@email.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                className="h-11 bg-background"
              />
              {errors.email && (
                <p id="checkout-email-error" className="flex items-center gap-1 text-xs text-destructive">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {language === 'en' ? 'Please enter a valid email address.' : errors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="checkout-note" className="text-sm font-semibold">
                {t('অর্ডার নোট (ঐচ্ছিক)', 'Order Note (Optional)')}
              </Label>
              <Input
                id="checkout-note"
                value={form.note ?? ''}
                onChange={(e) => saveCheckoutDraft({ ...form, note: e.target.value })}
                placeholder={t('যদি কোনো বিশেষ নির্দেশনা থাকে, এখানে লিখুন...', 'Add any special instructions...')}
                className="h-11 bg-background"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#65A30D]/35 bg-[#EEF5E6] p-4 dark:bg-[#1E2E26]">
            <p className="flex items-center gap-2 text-sm font-bold text-[#14532D] dark:text-[#86EFAC]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{t('পেমেন্ট পদ্ধতি: ক্যাশ অন ডেলিভারি (Cash on Delivery)', 'Payment Method: Cash on Delivery')}</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t('পণ্য হাতে পেয়ে যাচাই করে ডেলিভারি ম্যানের কাছে মূল্য পরিশোধ করবেন।', 'Inspect your products and pay the delivery person upon receipt.')}
            </p>
          </div>

          {/* Mobile order summary, placed immediately before the confirm button */}
          <div className="space-y-3 rounded-xl border border-border bg-background p-3 lg:hidden">
            <h3 className="text-base font-bold text-foreground">{t('অর্ডার সামারি', 'Order Summary')} ({totalCount} {t('টি পণ্য', 'items')})</h3>

            <div className="divide-y divide-border">
              {items.map((item) => (
                <div
                  key={`mobile-${item.productId}-${item.variantId}`}
                  className="flex items-start justify-between gap-3 py-3 max-[380px]:flex-col"
                >
                  <div className="flex min-w-0 items-center gap-2.5 max-[380px]:w-full">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-card p-1">
                      <Image
                        src={getMediaUrl(item.image)}
                        alt={t(item.nameBn, item.nameEn)}
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">{t(item.nameBn, item.nameEn)}</p>
                      <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
                      <div className="mt-1.5 inline-flex items-center rounded-lg border border-border bg-card">
                        <button
                          type="button"
                          aria-label={t('পরিমাণ কমান', 'Decrease quantity')}
                          onClick={() => updateQuantity(item.productId, item.variantId, -1)}
                          className="inline-flex h-7 w-7 items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={t('পরিমাণ বাড়ান', 'Increase quantity')}
                          onClick={() => updateQuantity(item.productId, item.variantId, 1)}
                          disabled={item.quantity >= 50}
                          className="inline-flex h-7 w-7 items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5 max-[380px]:w-full max-[380px]:flex-row max-[380px]:items-center max-[380px]:justify-between">
                    <span className="text-sm font-bold text-foreground">
                      {item.unitPrice !== null ? formatBdt(item.unitPrice * item.quantity, language) : t('কনফার্মযোগ্য', 'To be confirmed')}
                    </span>
                    <button
                      type="button"
                      aria-label={t('পণ্য মুছুন', 'Remove item')}
                      onClick={() => removeItem(item.productId, item.variantId)}
                      className="text-xs text-destructive hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-base font-bold text-foreground">
              <span>{t('সর্বমোট পরিশোধযোগ্য', 'Total Payable')}</span>
              <span className="shrink-0 text-lg text-[#14532D] dark:text-[#4ADE80]">{formatBdt(subtotal, language)}</span>
            </div>
          </div>

          <Button
            type="submit"
            disabled={submitting || hasUnpricedItems}
            className="h-12 w-full rounded-xl bg-[#14532D] text-base font-bold text-white shadow-sm hover:bg-[#166534] cursor-pointer"
          >
            {submitting ? t('অর্ডার কনফার্ম হচ্ছে...', 'Confirming Order...') : t('অর্ডার কনফার্ম করুন', 'Confirm Order')}
          </Button>

          {/* Direct Order Channels: WhatsApp, Call Now, Messenger */}
          <div className="space-y-2.5 border-t border-border pt-4">
            <p className="text-center text-xs font-semibold text-muted-foreground">
              {t('অথবা সরাসরি নিচের মাধ্যমে অর্ডার করুন:', 'Or place your order directly through:')}
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {(() => {
                const lines = [
                  language === 'bn' ? '*NutriHarvest — নতুন অর্ডার*' : '*NutriHarvest — New Order*',
                  ...items.map(
                    (it, idx) =>
                      `${idx + 1}. ${language === 'bn' ? it.nameBn : it.nameEn} (${it.variantLabel}) × ${it.quantity} = ${formatBdt(
                        it.unitPrice !== null ? it.unitPrice * it.quantity : null,
                        language
                      )}`
                  ),
                  language === 'bn'
                    ? `মোট: ${formatBdt(subtotal, language)} (সারা দেশে ফ্রি ডেলিভারি)`
                    : `Total: ${formatBdt(subtotal, language)} (Free nationwide delivery)`,
                  form.customerName.trim()
                    ? `${language === 'bn' ? 'নাম' : 'Name'}: ${form.customerName.trim()}`
                    : '',
                  form.phone.trim()
                    ? `${language === 'bn' ? 'মোবাইল' : 'Mobile'}: ${form.phone.trim()}`
                    : '',
                  form.district
                    ? `${language === 'bn' ? 'জেলা' : 'District'}: ${getDistrictLabel(form.district, language)}`
                    : '',
                  form.address.trim()
                    ? `${language === 'bn' ? 'সম্পূর্ণ ঠিকানা' : 'Full address'}: ${form.address.trim()}`
                    : '',
                ].filter(Boolean);
                const waHref = buildWhatsAppUrl(lines.join('\n'));
                const callHref = buildCallHref();

                return (
                  <>
                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackEvent.contactClick('whatsapp', 'checkout_page')}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#166534]/30 bg-[#166534]/10 px-3 text-sm font-semibold text-[#14532D] hover:bg-[#166534]/20 dark:text-[#4ADE80]"
                      >
                        <WhatsAppIcon className="h-4 w-4 shrink-0" />
                        <span>{t('WhatsApp অর্ডার', 'Order via WhatsApp')}</span>
                      </a>
                    )}
                    {callHref && (
                      <a
                        href={callHref}
                        onClick={() => trackEvent.contactClick('call', 'checkout_page')}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D99A00]/40 bg-[#D99A00]/15 px-3 text-sm font-semibold text-[#9A6B00] hover:bg-[#D99A00]/25 dark:text-[#FBBF24]"
                      >
                        <Phone className="h-4 w-4 shrink-0" />
                        <span>{t('কল করুন', 'Call Us')}</span>
                      </a>
                    )}
                    {contactConfig.hasMessenger && (
                      <MessengerLink
                        href={contactConfig.messengerUrl}
                        location="checkout_page"
                        label="Messenger"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-secondary"
                      />
                    )}
                  </>
                );
              })()}
            </div>
          </div>
        </form>

        {/* Right: Order Summary */}
        <aside className="order-1 hidden min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6 lg:order-none lg:block lg:col-span-5">
          <h2 className="text-xl font-bold text-foreground">{t('অর্ডার সামারি', 'Order Summary')} ({totalCount} {t('টি পণ্য', 'items')})</h2>

          <div className="divide-y divide-border">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex items-start justify-between gap-3 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-background p-1">
                    <Image
                      src={getMediaUrl(item.image)}
                      alt={t(item.nameBn, item.nameEn)}
                      fill
                      sizes="56px"
                      className="object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">{t(item.nameBn, item.nameEn)}</p>
                    <p className="text-xs text-muted-foreground">{item.variantLabel}</p>
                    <div className="mt-1.5 inline-flex items-center rounded-lg border border-border bg-background">
                      <button
                        type="button"
                        aria-label={t('পরিমাণ কমান', 'Decrease quantity')}
                        onClick={() => updateQuantity(item.productId, item.variantId, -1)}
                        className="inline-flex h-7 w-7 items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-7 text-center text-xs font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={t('পরিমাণ বাড়ান', 'Increase quantity')}
                        onClick={() => updateQuantity(item.productId, item.variantId, 1)}
                        disabled={item.quantity >= 50}
                        className="inline-flex h-7 w-7 items-center justify-center text-foreground hover:bg-secondary cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="text-sm font-bold text-foreground">
                    {item.unitPrice !== null ? formatBdt(item.unitPrice * item.quantity, language) : t('কনফার্মযোগ্য', 'To be confirmed')}
                  </span>
                  <button
                    type="button"
                    aria-label={t('পণ্য মুছুন', 'Remove item')}
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="text-xs text-destructive hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>{t('সাবটোটাল', 'Subtotal')}</span>
              <span className="font-semibold text-foreground">{formatBdt(subtotal, language)}</span>
            </div>
            <div className="flex items-center justify-between text-[#166534] dark:text-[#86EFAC]">
              <span className="flex items-center gap-1.5 font-medium">
                <Truck className="h-4 w-4" />
                <span>{t('সারা বাংলাদেশে ফ্রি ডেলিভারি', 'Free Delivery Across Bangladesh')}</span>
              </span>
              <span className="font-bold">{t('ফ্রি (৳০)', 'Free (৳0)')}</span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-base font-bold text-foreground sm:text-lg">
              <span>{t('সর্বমোট বিল', 'Grand Total')}</span>
              <span className="shrink-0 text-xl text-[#14532D] dark:text-[#4ADE80] sm:text-2xl">{formatBdt(subtotal, language)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
