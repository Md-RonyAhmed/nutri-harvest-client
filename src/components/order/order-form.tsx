'use client';

import { useState } from 'react';
import { AlertCircle, Check, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { contactConfig } from '@/config/contact';
import { useOrder } from '@/context/order-context';
import { BD_DISTRICTS } from '@/data/districts';
import { trackEvent } from '@/lib/analytics';
import { createOrderWhatsAppHandoff, validateOrderForm } from '@/lib/order';
import { DeliveryZone, OrderFormInput, OrderValidationErrors } from '@/types/order';

interface HandoffResult {
  message: string;
  whatsappUrl: string | null;
}

export function OrderForm() {
  const { items, totalCount, subtotal } = useOrder();

  const [form, setForm] = useState<OrderFormInput>({
    customerName: '',
    phone: '',
    deliveryZone: 'dhaka',
    district: BD_DISTRICTS[0],
    address: '',
    note: '',
  });
  const [errors, setErrors] = useState<OrderValidationErrors>({});
  const [handoff, setHandoff] = useState<HandoffResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateOrderForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const result = createOrderWhatsAppHandoff(items, form);
    setHandoff(result);

    trackEvent.orderHandoffLead(totalCount, subtotal, form.deliveryZone);

    if (result.whatsappUrl) {
      window.open(result.whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleCopy = async () => {
    if (!handoff) return;
    try {
      await navigator.clipboard.writeText(handoff.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  if (handoff) {
    return (
      <div className="space-y-4 rounded-xl border border-[#65A30D]/40 bg-[#FAF8EF] p-4">
        <div className="flex items-start gap-2.5">
          <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#14532D]" />
          <div className="space-y-1">
            <h4 className="text-base font-bold text-[#14532D]">
              আপনার অর্ডার রিকোয়েস্টটি প্রস্তুত!
            </h4>
            <p className="text-sm leading-relaxed text-[#1F2937]">
              অর্ডার রিকোয়েস্টটি সম্পন্ন করতে অনুগ্রহ করে WhatsApp-এ গিয়ে তৈরি হওয়া মেসেজটি{' '}
              <strong>Send</strong> করুন। মেসেজ না পাঠানো পর্যন্ত অর্ডারটি চূড়ান্ত হিসেবে সংরক্ষিত হয় না।
            </p>
          </div>
        </div>

        <div className="max-h-44 overflow-y-auto rounded-lg border border-[#E5E0CE] bg-white p-3 text-sm whitespace-pre-wrap text-[#1F2937]">
          {handoff.message}
        </div>

        <div className="flex flex-col gap-2">
          {handoff.whatsappUrl ? (
            <a
              href={handoff.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-[#166534]"
            >
              <ExternalLink className="h-4 w-4" />
              <span>আবার WhatsApp ওপেন করুন</span>
            </a>
          ) : (
            <div className="flex items-start gap-2 rounded-lg border border-[#D99A00]/40 bg-[#D99A00]/10 p-3 text-sm text-[#1F2937]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D99A00]" />
              <span>
                WhatsApp নম্বর এখনো কনফিগার করা হয়নি। নিচের বাটনে ক্লিক করে অর্ডার মেসেজটি কপি করে আমাদের পেজে পাঠান।
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleCopy} className="h-10 text-sm cursor-pointer">
              {copied ? (
                <>
                  <Check className="mr-1.5 h-4 w-4 text-[#65A30D]" />
                  <span>কপি হয়েছে</span>
                </>
              ) : (
                <>
                  <Copy className="mr-1.5 h-4 w-4" />
                  <span>মেসেজ কপি করুন</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setHandoff(null)}
              className="h-10 text-sm cursor-pointer text-[#14532D]"
            >
              তথ্য পরিবর্তন করুন
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="order-name" className="text-sm font-semibold text-[#1F2937]">
          আপনার নাম <span className="text-red-600">*</span>
        </Label>
        <Input
          id="order-name"
          placeholder="যেমন: আব্দুল করিম"
          value={form.customerName}
          onChange={(e) => setForm((prev) => ({ ...prev, customerName: e.target.value }))}
          aria-invalid={Boolean(errors.customerName)}
          className="h-11 bg-white text-base"
        />
        {errors.customerName && <p className="text-sm text-red-600">{errors.customerName}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="order-phone" className="text-sm font-semibold text-[#1F2937]">
          মোবাইল নম্বর <span className="text-red-600">*</span>
        </Label>
        <Input
          id="order-phone"
          type="tel"
          inputMode="tel"
          placeholder="01XXXXXXXXX"
          value={form.phone}
          onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
          aria-invalid={Boolean(errors.phone)}
          className="h-11 bg-white text-base"
        />
        {errors.phone && <p className="text-sm text-red-600">{errors.phone}</p>}
      </div>

      <div className="space-y-1.5">
        <span className="block text-sm font-semibold text-[#1F2937]">ডেলিভারি এলাকা</span>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: 'dhaka', label: 'ঢাকা সিটি' },
              { id: 'outside-dhaka', label: 'ঢাকার বাইরে (সারাদেশ)' },
            ] as { id: DeliveryZone; label: string }[]
          ).map((zone) => {
            const active = form.deliveryZone === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    deliveryZone: zone.id,
                    district:
                      zone.id === 'dhaka'
                        ? BD_DISTRICTS[0]
                        : prev.district === BD_DISTRICTS[0]
                          ? BD_DISTRICTS[1]
                          : prev.district,
                  }))
                }
                className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#14532D] bg-[#14532D] text-white'
                    : 'border-[#E5E0CE] bg-white text-[#1F2937] hover:border-[#65A30D]'
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="order-district" className="text-sm font-semibold text-[#1F2937]">
          জেলা নির্বাচন করুন
        </Label>
        <select
          id="order-district"
          value={form.district}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              district: e.target.value,
              deliveryZone: e.target.value === BD_DISTRICTS[0] ? 'dhaka' : 'outside-dhaka',
            }))
          }
          className="flex h-11 w-full rounded-md border border-[#D6D0BC] bg-white px-3 py-2 text-base text-[#1F2937] focus:border-[#14532D] focus:outline-none focus:ring-2 focus:ring-[#14532D]/20"
        >
          {BD_DISTRICTS.map((dist) => (
            <option key={dist} value={dist}>
              {dist}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="order-address" className="text-sm font-semibold text-[#1F2937]">
          ডেলিভারি ঠিকানা (ঐচ্ছিক)
        </Label>
        <Textarea
          id="order-address"
          rows={2}
          placeholder="বাসা/হোল্ডিং, রোড, এলাকা বা থানা (চাইলে কনফার্মেশনের সময়ও দিতে পারবেন)"
          value={form.address}
          onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
          className="bg-white text-base"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="order-note" className="text-sm font-semibold text-[#1F2937]">
          অতিরিক্ত নোট (ঐচ্ছিক)
        </Label>
        <Input
          id="order-note"
          placeholder="যেমন: বিকেল ৫টার পর ডেলিভারি দিলে ভালো হয়"
          value={form.note}
          onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
          className="h-11 bg-white text-base"
        />
      </div>

      <Button
        type="submit"
        className="w-full bg-[#14532D] py-6 text-base font-semibold text-white hover:bg-[#166534] cursor-pointer"
      >
        <MessageCircle className="mr-2 h-5 w-5" />
        <span>
          {contactConfig.hasWhatsapp
            ? 'WhatsApp-এ অর্ডার রিকোয়েস্ট পাঠান'
            : 'অর্ডার সামারি তৈরি করুন'}
        </span>
      </Button>

      <p className="text-center text-xs leading-relaxed text-[#4B5563]">
        বাটনে ক্লিক করলে আপনার অর্ডার তথ্যসহ WhatsApp মেসেজ তৈরি হবে—মেসেজ Send করলেই অর্ডার রিকোয়েস্ট সম্পন্ন হবে।
      </p>
    </form>
  );
}
