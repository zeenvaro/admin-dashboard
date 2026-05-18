'use client';

import { useTranslations } from 'next-intl';
import { Package, Sparkles, Repeat } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HowItWorks() {
  const t = useTranslations('home.how_it_works');

  const steps = [
    {
      icon: Package,
      step: '01',
      title: t('step1'),
      desc: t('step1_desc'),
    },
    {
      icon: Sparkles,
      step: '02',
      title: t('step2'),
      desc: t('step2_desc'),
    },
    {
      icon: Repeat,
      step: '03',
      title: t('step3'),
      desc: t('step3_desc'),
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-white">
      <div className="container-custom">
        {/* Header */}
        <div className="max-w-2xl mx-auto text-center mb-16 space-y-4">
          <span className="label-eyebrow">{t('eyebrow')}</span>
          <h2 className="font-heading font-bold text-4xl md:text-5xl text-[#0F3D2E] tracking-tight leading-tight">
            {t('title')}
          </h2>
          <p className="text-[#6B6B6B] text-base leading-relaxed">
            {t('desc')}
          </p>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Desktop connector */}
          <div className="hidden md:block absolute top-10 left-[calc(16.67%+32px)] right-[calc(16.67%+32px)] h-px bg-gradient-to-r from-transparent via-[#E8E2DC] to-transparent z-0" />

          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.6, ease: 'easeOut' }}
              className="relative z-10 flex flex-col items-center text-center space-y-5 group"
            >
              {/* Icon circle */}
              <div className="relative w-20 h-20 rounded-2xl bg-[#FAF8F5] border border-[#E8E2DC] flex items-center justify-center text-[#0F3D2E] transition-all duration-500 group-hover:bg-[#0F3D2E] group-hover:border-[#0F3D2E] group-hover:shadow-lg group-hover:shadow-[#0F3D2E]/20">
                <step.icon size={28} strokeWidth={1.5} className="transition-colors duration-500 group-hover:text-[#F5EDE4]" />
                {/* Step number */}
                <span className="absolute -top-2.5 -right-2.5 w-6 h-6 bg-[#C7A86B] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {i + 1}
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-heading font-bold text-xl text-[#0F3D2E] tracking-tight">
                  {step.title}
                </h3>
                <p className="text-[14px] text-[#6B6B6B] leading-relaxed max-w-[220px] mx-auto">
                  {step.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
