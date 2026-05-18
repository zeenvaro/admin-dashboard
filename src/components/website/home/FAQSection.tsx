'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContent } from '@/context/ContentContext';
import { Link } from '@/i18n/routing';

export default function FAQSection() {
  const t = useTranslations('home.faq');
  const locale = useLocale();
  const content = useAppContent();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    { q: t('q1'), a: t('a1') },
    { q: t('q2'), a: t('a2') },
    { q: t('q3'), a: t('a3') },
    { q: t('q4'), a: t('a4') },
  ];

  return (
    <section className="py-20 md:py-28 bg-white">
      <div className="container-custom max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 space-y-3">
          <span className="label-eyebrow">{t('eyebrow')}</span>
          <h2 className="font-heading font-bold text-4xl md:text-5xl text-[#0F3D2E] tracking-tight leading-tight">
            {content[`faq_title_${locale}`] || t('title')}
          </h2>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                openIndex === i
                  ? 'border-[#0F3D2E]/20 bg-[#FAF8F5]'
                  : 'border-[#E8E2DC] bg-white hover:border-[#0F3D2E]/15'
              }`}
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-5 text-left"
              >
                <span className={`text-base font-semibold tracking-tight pr-4 transition-colors ${openIndex === i ? 'text-[#0F3D2E]' : 'text-[#1F1F1F]'}`}>
                  {faq.q}
                </span>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                  openIndex === i
                    ? 'bg-[#0F3D2E] text-white'
                    : 'bg-[#F5EDE4] text-[#6B6B6B]'
                }`}>
                  {openIndex === i ? <Minus size={13} /> : <Plus size={13} />}
                </div>
              </button>
              <AnimatePresence initial={false}>
                {openIndex === i && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <p className="px-6 pb-5 text-[#6B6B6B] text-[15px] leading-relaxed">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <p className="text-center text-[#6B6B6B] text-sm mt-10">
          {t('still_questions')}{' '}
          <Link href="/contact" className="text-[#0F3D2E] font-semibold underline underline-offset-4 hover:text-[#C7A86B] transition-colors">
            {t('contact_us')}
          </Link>
        </p>
      </div>
    </section>
  );
}
