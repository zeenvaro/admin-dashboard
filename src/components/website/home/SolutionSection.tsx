'use client';

import { useTranslations } from 'next-intl';
import { Droplets, Heart, Sun, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Link } from '@/i18n/routing';

export default function SolutionSection() {
  const t = useTranslations('home.solution');

  const features = [
    {
      icon: Droplets,
      title: t('feature1_title'),
      desc: t('feature1_desc'),
    },
    {
      icon: Heart,
      title: t('feature2_title'),
      desc: t('feature2_desc'),
    },
    {
      icon: Sun,
      title: t('feature3_title'),
      desc: t('feature3_desc'),
    },
  ];

  return (
    <section className="py-20 md:py-28 bg-[#0F3D2E] overflow-hidden relative">
      {/* Subtle watermark */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden flex items-center justify-center opacity-[0.025]">
        <p className="text-[28rem] font-heading font-black leading-none text-white tracking-tight">ZEEN</p>
      </div>

      {/* Gradient orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-[#C7A86B]/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-[#C7A86B]/8 blur-[100px] pointer-events-none" />

      <div className="container-custom relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-center">

          {/* Left: content */}
          <div className="lg:col-span-5 space-y-10">
            <div className="space-y-5">
              <motion.span
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#C7A86B] block"
              >
                {t('eyebrow')}
              </motion.span>
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="font-heading font-bold text-4xl md:text-5xl lg:text-6xl text-[#F5EDE4] leading-[1.0] tracking-tight"
              >
                {t('title')}
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="text-base text-[#F5EDE4]/60 leading-relaxed"
              >
                {t('subtitle')}
              </motion.p>
            </div>

            {/* Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="relative aspect-[3/2] md:aspect-video rounded-3xl overflow-hidden shadow-2xl shadow-black/30"
            >
              <Image
                src="/images/lifestyle/before-after.jpg"
                alt={t('title')}
                fill
                sizes="(max-width: 1024px) 100vw, 41vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/30 to-transparent" />
            </motion.div>

            {/* CTA */}
            <Link
              href="/products"
              className="inline-flex items-center gap-3 h-14 px-8 bg-[#C7A86B] text-[#0F3D2E] font-bold text-[11px] uppercase tracking-[0.18em] rounded-full hover:bg-white transition-all duration-300 hover:-translate-y-0.5 group"
            >
              {t('cta')}
              <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Right: feature cards */}
          <div className="lg:col-span-7 space-y-5">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.65, ease: 'easeOut' }}
                className="group flex items-start gap-6 p-7 border border-white/10 rounded-3xl bg-white/5 hover:bg-white/10 hover:border-[#C7A86B]/30 transition-all duration-500"
              >
                <div className="w-14 h-14 bg-[#C7A86B]/15 rounded-2xl flex items-center justify-center shrink-0 group-hover:bg-[#C7A86B]/25 transition-colors duration-400">
                  <f.icon size={24} strokeWidth={1.5} className="text-[#C7A86B]" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-heading font-bold text-xl text-[#F5EDE4] tracking-tight">{f.title}</h3>
                  <p className="text-[14px] text-[#F5EDE4]/55 leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
