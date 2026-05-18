'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { useAppContent } from '@/context/ContentContext';
import { ArrowRight, Star, Leaf, Shield } from 'lucide-react';
import Image from 'next/image';
import { Link } from '@/i18n/routing';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.75, delay, ease: 'easeOut' as const },
});

export default function Hero() {
  const t = useTranslations('home.hero');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const content = useAppContent();
  const isRtl = locale === 'ar';

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-[#F5EDE4]">
      {/* Organic background shape */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-[#0F3D2E]/[0.025] clip-right hidden lg:block pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full bg-[#C7A86B]/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-[#0F3D2E]/5 blur-[100px] pointer-events-none" />

      <div className="container-custom relative z-10 pt-28 pb-16 md:pt-36 md:pb-24">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

          {/* Left: Content */}
          <div className={`space-y-8 ${isRtl ? 'text-right' : 'text-left'} text-center lg:text-${isRtl ? 'right' : 'left'}`}>

            {/* Eyebrow tag */}
            <motion.div {...fadeUp(0.1)} className={`flex ${isRtl ? 'justify-center lg:justify-end' : 'justify-center lg:justify-start'}`}>
              <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-white/80 backdrop-blur-sm border border-[#E8E2DC] rounded-full shadow-sm">
                <div className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C7A86B] opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#C7A86B]" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#0F3D2E]">
                  {t('eyebrow')}
                </span>
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1 {...fadeUp(0.2)} className="font-heading font-bold text-[#0F3D2E] leading-[0.92] tracking-tight text-5xl md:text-6xl lg:text-7xl xl:text-[82px]">
              {content[`hero_headline_${locale}`] || t('title')}
            </motion.h1>

            {/* Subheadline */}
            <motion.p {...fadeUp(0.3)} className="text-[#6B6B6B] text-lg leading-relaxed max-w-lg mx-auto lg:mx-0 font-light">
              {content[`hero_subheadline_${locale}`] || t('subtitle')}
            </motion.p>

            {/* CTAs */}
            <motion.div {...fadeUp(0.4)} className={`flex flex-col sm:flex-row gap-4 ${isRtl ? 'justify-center lg:justify-end' : 'justify-center lg:justify-start'}`}>
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-3 h-14 px-8 bg-[#0F3D2E] text-[#F5EDE4] font-semibold text-[11px] uppercase tracking-[0.18em] rounded-full transition-all duration-300 hover:bg-[#1a5c45] hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#0F3D2E]/25 group"
              >
                {content[`hero_cta_text_${locale}`] || t('cta')}
                <ArrowRight size={14} className={`transition-transform group-hover:translate-x-1 ${isRtl ? 'rotate-180 group-hover:-translate-x-1 group-hover:translate-x-0' : ''}`} />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-3 h-14 px-8 bg-transparent text-[#0F3D2E] font-semibold text-[11px] uppercase tracking-[0.18em] rounded-full border-2 border-[#0F3D2E]/25 transition-all duration-300 hover:border-[#0F3D2E] hover:-translate-y-0.5"
              >
                {t('secondary_cta')}
              </Link>
            </motion.div>

            {/* Trust microcopy */}
            <motion.p {...fadeUp(0.5)} className="text-[11px] font-medium text-[#6B6B6B] tracking-wide">
              {t('trust_microcopy')}
            </motion.p>

            {/* Social proof stats */}
            <motion.div {...fadeUp(0.6)} className={`flex items-center gap-10 ${isRtl ? 'justify-center lg:justify-end' : 'justify-center lg:justify-start'}`}>
              <div>
                <p className="font-heading font-bold text-3xl text-[#0F3D2E]">{t('stat1_value')}</p>
                <p className="text-[10px] font-semibold text-[#6B6B6B] uppercase tracking-[0.2em] mt-0.5">{t('stat1_label')}</p>
              </div>
              <div className="w-px h-10 bg-[#E8E2DC]" />
              <div>
                <p className="font-heading font-bold text-3xl text-[#0F3D2E]">{t('stat2_value')}</p>
                <p className="text-[10px] font-semibold text-[#6B6B6B] uppercase tracking-[0.2em] mt-0.5">{t('stat2_label')}</p>
              </div>
              <div className="w-px h-10 bg-[#E8E2DC]" />
              <div>
                <p className="font-heading font-bold text-3xl text-[#0F3D2E]">{t('stat3_value')}</p>
                <p className="text-[10px] font-semibold text-[#6B6B6B] uppercase tracking-[0.2em] mt-0.5">{t('stat3_label')}</p>
              </div>
            </motion.div>
          </div>

          {/* Right: Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.2, ease: 'easeOut' }}
            className="relative"
          >
            {/* Main image card - Improved for 3-product visibility */}
            <div className="relative aspect-square rounded-[64px] overflow-hidden bg-white shadow-[0_80px_120px_-40px_rgba(15,61,46,0.12)] border border-[#E8E2DC]/50 p-6 sm:p-10 md:p-16 group">
              <div className="relative w-full h-full">
                <Image
                  src="/images/lifestyle/full-pack.png"
                  alt="Zeenvaro Premium Ritual Bundle"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain group-hover:scale-105 transition-transform duration-1000"
                />
              </div>

              {/* Subtle overlay for depth */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/5 via-transparent to-transparent pointer-events-none" />

              {/* Product card overlay */}
              <div className="absolute bottom-6 left-6 right-6">
                <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-xl border border-[#E8E2DC]/50 flex items-center gap-4">
                  <div className="w-11 h-11 bg-[#0F3D2E] rounded-xl flex items-center justify-center text-[#F5EDE4] font-heading text-lg font-bold shrink-0 shadow-lg shadow-[#0F3D2E]/20">
                    Z
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#0F3D2E] text-[13px] tracking-tight truncate">{t('overlay_product')}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={10} fill="#C7A86B" className="text-[#C7A86B]" />
                      ))}
                      <span className="text-[10px] text-[#6B6B6B] ml-1 font-bold">{t('stat2_value')}/5</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-[#0F3D2E] text-[15px]">449 {tCommon('currency')}</p>
                    <p className="text-[9px] text-[#C7A86B] font-bold uppercase tracking-wider">{tCommon('free_shipping')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badge */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-4 top-16 bg-white rounded-2xl p-4 shadow-xl border border-[#E8E2DC] hidden md:block"
            >
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 bg-[#C7A86B]/10 rounded-xl flex items-center justify-center">
                  <Leaf size={18} className="text-[#C7A86B]" />
                </div>
                <p className="text-[9px] font-bold text-[#0F3D2E] uppercase tracking-widest text-center leading-tight">
                  {t('floating_natural').split(' ').join('\n')}
                </p>
              </div>
            </motion.div>

            {/* Trust badge */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -left-4 top-1/2 bg-white rounded-2xl p-4 shadow-xl border border-[#E8E2DC] hidden md:block"
            >
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-10 h-10 bg-[#0F3D2E]/5 rounded-xl flex items-center justify-center">
                  <Shield size={18} className="text-[#0F3D2E]" />
                </div>
                <p className="text-[9px] font-bold text-[#0F3D2E] uppercase tracking-widest text-center leading-tight">
                  {t('floating_certified').split(' ').join('\n')}
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
