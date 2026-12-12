import { CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';

const POLICY_POINTS = [
  {
    titleBn: 'পণ্য দেখে বুঝে নেওয়ার সুবিধা',
    descBn:
      'ডেলিভারিম্যানের উপস্থিতিতে প্যাকেট খুলে পণ্যের ধরন, সিল এবং ওজন যাচাই করে নিতে পারবেন।',
  },
  {
    titleBn: 'তাৎক্ষণিক রিটার্ন ও রিপ্লেসমেন্ট',
    descBn:
      'ভুল পণ্য, ভাঙা/ক্ষতিগ্রস্ত জার বা ওজনে কোনো অমিল থাকলে ডেলিভারিম্যানের সামনেই আমাদের জানালে কোনো অতিরিক্ত চার্জ ছাড়াই রিটার্ন বা রিপ্লেসমেন্ট করা হবে।',
  },
  {
    titleBn: 'সহজ রিফান্ড নিশ্চয়তা',
    descBn:
      'অর্ডারকৃত পণ্য সরবরাহে কোনো সমস্যা হলে বা রিটার্ন অনুমোদিত হলে অগ্রিম পেমেন্ট (যদি থাকে) দ্রুত রিফান্ড করা হবে।',
  },
];

export function ReturnPolicySection() {
  return (
    <section id="return-policy" className="scroll-mt-20 bg-background py-12 sm:py-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
            Return &amp; Refund Policy
          </p>
          <h2 className="mt-1 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
            সহজ রিটার্ন ও রিফান্ড পলিসি
          </h2>
          <p className="mt-2 text-base text-muted-foreground">
            ক্রেতার শতভাগ আস্থা নিশ্চিত করতে আমাদের রয়েছে স্বচ্ছ রিটার্ন ও রিফান্ড নীতিমালা।
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {POLICY_POINTS.map((point) => (
            <div
              key={point.titleBn}
              className="rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#14532D]/10 text-[#14532D] dark:bg-[#4ADE80]/15 dark:text-[#4ADE80]">
                <RefreshCw className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-[#14532D] dark:text-foreground">
                {point.titleBn}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-muted-foreground">{point.descBn}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-[#65A30D]/30 bg-card px-5 py-4 text-sm text-foreground">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#65A30D]" />
          <span>
            <strong>শর্তাবলি:</strong> রিটার্ন বা এক্সচেঞ্জের জন্য পণ্যটি অক্ষত ও মূল প্যাকেজিংয়ে থাকতে হবে
            এবং পণ্য গ্রহণের ২৪ ঘণ্টার মধ্যে আমাদের WhatsApp বা ফোনে জানাতে হবে।
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#14532D] dark:text-[#4ADE80]">
            <CheckCircle2 className="h-4 w-4 text-[#65A30D]" />
            ক্রেতাবান্ধব সহায়তা
          </span>
        </div>
      </div>
    </section>
  );
}
