'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { FAQ_ITEMS } from '@/data/faq';
import { useLanguage } from '@/context/language-context';

export function FaqSection() {
  const { t } = useLanguage();
  return (
    <section
      id="faq"
      className="scroll-mt-20 border-t border-border bg-card py-12 sm:py-16"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="text-sm font-bold uppercase tracking-wider text-[#65A30D] dark:text-[#A3E635]">
            Frequently Asked Questions
          </p>
          <h2 className="mt-1 text-3xl font-bold text-[#14532D] dark:text-[#4ADE80] sm:text-4xl">
            {t('সাধারণ প্রশ্ন ও উত্তর', 'Frequently Asked Questions')}
          </h2>
        </div>

        <Accordion className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <AccordionItem
              key={item.id}
              value={item.id}
              className="rounded-xl border border-border bg-background px-4"
            >
              <AccordionTrigger className="py-4 text-left text-base font-semibold text-[#14532D] hover:no-underline dark:text-foreground cursor-pointer">
                {t(item.questionBn, item.questionEn)}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-base leading-relaxed text-muted-foreground">
                {t(item.answerBn, item.answerEn)}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
