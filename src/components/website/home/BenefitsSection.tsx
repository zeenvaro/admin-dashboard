'use client';

import { useTranslations } from 'next-intl';
import { CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { motion } from 'framer-motion';

export default function BenefitsSection() {
  const t = useTranslations('home.benefits');

  const benefits = [
    t('point1'),
    t('point2'),
    t('point3'),
    t('point4'),
    t('point5'),
    t('point6'),
  ];



  return (
    <section className="py-20 md:py-28 bg-[#F5EDE4]">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">

          {/* Image mosaic */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="order-2 lg:order-1"
          >
            <div className="grid grid-cols-2 grid-rows-2 gap-4 h-[480px] md:h-[560px]">
              {/* Tall left image */}
              <div className="row-span-2 relative rounded-3xl overflow-hidden bg-[#E8E2DC]">
                <Image
                  src="/images/lifestyle/wellness.jpg"
                  alt="Natural wellness"
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              {/* Top right */}
              <div className="relative rounded-3xl overflow-hidden bg-[#E8E2DC]">
                <Image
                  src="/images/lifestyle/routine-jar-spoon.jpg"
                  alt="Daily routine"
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              {/* Bottom right */}
              <div className="relative rounded-3xl overflow-hidden bg-[#E8E2DC]">
                <Image
                  src="/images/lifestyle/habitudes-system.jpg"
                  alt="The system"
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            </div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.15, ease: 'easeOut' }}
            className="order-1 lg:order-2 space-y-8"
          >
            <div className="space-y-4">
              <span className="label-eyebrow">{t('eyebrow')}</span>
              <h2 className="font-heading font-bold text-4xl md:text-5xl text-[#0F3D2E] tracking-tight leading-tight">
                {t('title')}
              </h2>
              <p className="text-[#6B6B6B] text-base leading-relaxed max-w-lg">
                {t('description')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {benefits.map((benefit, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.07, duration: 0.5 }}
                  className="flex items-center gap-3 bg-white rounded-2xl px-4 py-3 border border-[#E8E2DC]"
                >
                  <CheckCircle2 size={17} className="text-[#C7A86B] shrink-0" strokeWidth={2} />
                  <span className="text-[13px] font-medium text-[#1F1F1F]">{benefit}</span>
                </motion.div>
              ))}
            </div>

            {/* Certifications */}
            <div className="flex items-center gap-4 pt-2 flex-wrap">
              {[
                t('lab_tested'),
                t('natural'),
                t('cruelty_free'),
                t('halal')
              ].map((cert) => (
                <span key={cert} className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#6B6B6B] border border-[#E8E2DC] rounded-full px-3 py-1.5">
                  {cert}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
