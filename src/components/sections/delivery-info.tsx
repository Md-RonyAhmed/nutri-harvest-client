import { Banknote, Gift, MapPin, Truck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { siteConfig } from '@/config/site';
import { formatBdt } from '@/lib/order';

export function DeliveryInfoSection() {
  const { dhakaCharge, outsideDhakaCharge } = siteConfig.delivery;

  return (
    <section
      id="delivery"
      className="scroll-mt-20 border-y border-border bg-card py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
              Nationwide Delivery
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
              সারাদেশে দ্রুত ও নির্ভরযোগ্য ডেলিভারি
            </h2>
            <p className="mt-2 text-base text-muted-foreground">
              ঢাকা সিটিসহ বাংলাদেশের ৬৪ জেলায় সুরক্ষিত প্যাকেজিংয়ে পণ্য পৌঁছে দেওয়া হয়।
            </p>
          </div>

          <Badge className="w-fit border border-[#D99A00]/40 bg-[#D99A00]/15 px-3.5 py-1.5 text-sm font-bold text-[#9A6B00] dark:text-[#FBBF24]">
            সীমিত সময়ের জন্য ফ্রি ডেলিভারি অফার (শর্ত প্রযোজ্য)
          </Badge>
        </div>

        <div className="mb-6 rounded-2xl border-2 border-[#65A30D]/40 bg-background p-5">
          <div className="flex items-start gap-3">
            <Gift className="mt-0.5 h-6 w-6 shrink-0 text-[#D99A00]" />
            <div>
              <h3 className="text-lg font-bold text-[#14532D] dark:text-foreground">
                সারাদেশে ফ্রি হোম ডেলিভারি অফার (সীমিত সময়ের জন্য • শর্ত প্রযোজ্য)
              </h3>
              <p className="mt-1 text-base leading-relaxed text-muted-foreground">
                নির্ধারিত কম্বো প্যাক এবং ১ কেজি বা তার বেশি পরিমাণের পণ্যে সারাদেশে ফ্রি ডেলিভারি
                সুবিধা প্রযোজ্য। অফারটি সীমিত সময়ের জন্য—অন্যান্য নিয়মিত অর্ডারে এলাকাভেদে
                ডেলিভারি চার্জ প্রযোজ্য হতে পারে।
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-background p-5">
            <MapPin className="h-6 w-6 text-[#14532D] dark:text-[#4ADE80]" />
            <h3 className="mt-3 text-lg font-bold text-[#14532D] dark:text-foreground">
              ঢাকা সিটি ডেলিভারি
            </h3>
            <p className="mt-1 text-base text-muted-foreground">
              ঢাকার ভেতরে দ্রুত সরাসরি হোম ডেলিভারি সুবিধা।
            </p>
            <p className="mt-3 text-sm font-semibold text-[#166534] dark:text-[#86EFAC]">
              ডেলিভারি চার্জ:{' '}
              {dhakaCharge !== null
                ? formatBdt(dhakaCharge)
                : 'অফার অনুযায়ী ফ্রি / কনফার্মেশনের সময় নির্ধারিত'}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-background p-5">
            <Truck className="h-6 w-6 text-[#14532D] dark:text-[#4ADE80]" />
            <h3 className="mt-3 text-lg font-bold text-[#14532D] dark:text-foreground">
              সারাদেশে (৬৪ জেলা)
            </h3>
            <p className="mt-1 text-base text-muted-foreground">
              দেশের যেকোনো জেলা ও উপজেলায় বিশ্বস্ত কুরিয়ারের মাধ্যমে হোম ডেলিভারি।
            </p>
            <p className="mt-3 text-sm font-semibold text-[#166534] dark:text-[#86EFAC]">
              ডেলিভারি চার্জ:{' '}
              {outsideDhakaCharge !== null
                ? formatBdt(outsideDhakaCharge)
                : 'অফার অনুযায়ী ফ্রি / এলাকাভেদে কনফার্মযোগ্য'}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-background p-5">
            <Banknote className="h-6 w-6 text-[#D99A00]" />
            <h3 className="mt-3 text-lg font-bold text-[#14532D] dark:text-foreground">
              ক্যাশ অন ডেলিভারি (COD)
            </h3>
            <p className="mt-1 text-base text-muted-foreground">
              আগে কোনো অনলাইন পেমেন্টের ঝামেলা ছাড়াই পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।
            </p>
            <p className="mt-3 text-sm font-semibold text-[#166534] dark:text-[#86EFAC]">
              ডেলিভারিম্যানের সামনে দেখে নেওয়ার সুবিধা
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
