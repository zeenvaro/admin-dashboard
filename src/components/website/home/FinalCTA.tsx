'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { ArrowRight, Truck, RefreshCw, ShieldCheck } from 'lucide-react';
import { useAppContent } from '@/context/ContentContext';
import { Link } from '@/i18n/routing';

export default function FinalCTA() {
  const t = useTranslations('home.final_cta');
  const locale = useLocale();
  const content = useAppContent();

  return (
    <section className="py-16 md:py-20 bg-[#FAF8F5]">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          className="relative bg-[#0F3D2E] rounded-[40px] overflow-hidden"
        >
          {/* Decorative gradients */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#C7A86B]/15 rounded-full blur-[80px] -translate-y-1/3 translate-x-1/3 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#C7A86B]/10 rounded-full blur-[80px] translate-y-1/3 -translate-x-1/3 pointer-events-none" />

          <div className="relative z-10 text-center py-16 md:py-24 px-8 md:px-16">
            <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#C7A86B] block mb-5">
              {t('eyebrow')}
            </span>

            <h2 className="font-heading font-bold text-4xl md:text-6xl lg:text-7xl text-[#F5EDE4] max-w-3xl mx-auto leading-tight tracking-tight mb-6">
              {content[`cta_headline_${locale}`] || t('title')}
            </h2>

            <p className="text-[#F5EDE4]/60 text-base md:text-lg max-w-xl mx-auto mb-10 leading-relaxed">
              {t('subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-3 h-14 px-10 bg-[#C7A86B] text-[#0F3D2E] font-bold text-[11px] uppercase tracking-[0.18em] rounded-full hover:bg-[#D4B97D] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#C7A86B]/30 group"
              >
                {t('cta')}
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-3 h-14 px-10 bg-white/10 border border-white/20 text-[#F5EDE4] font-semibold text-[11px] uppercase tracking-[0.18em] rounded-full hover:bg-white/15 transition-all duration-300 hover:-translate-y-0.5"
              >
                {t('browse')}
              </Link>
            </div>

            {/* Trust row */}
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
              {[
                { icon: Truck, text: t('free_delivery') },
                { icon: ShieldCheck, text: t('secure_payment') },
                { icon: RefreshCw, text: t('easy_returns') },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-[#F5EDE4]/50">
                  <Icon size={13} strokeWidth={1.75} />
                  <span className="text-[11px] font-medium tracking-wide">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
