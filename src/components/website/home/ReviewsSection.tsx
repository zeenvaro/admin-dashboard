'use client';

import { useTranslations } from 'next-intl';
import { Star, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { getReviews } from '@/lib/db';

const fallbackReviews = [
  {
    id: '1',
    customer_name: 'Sarah K.',
    role: 'Wellness Enthusiast',
    comment: 'ZEENVARO has completely transformed my morning routine. I feel more focused and calm throughout the entire day.',
    rating: 5,
  },
  {
    id: '2',
    customer_name: 'Ahmed M.',
    role: 'Professional Athlete',
    comment: 'The quality is unmatched — you can truly tell these are pure, premium ingredients. IMMUNO has been a game changer.',
    rating: 5,
  },
  {
    id: '3',
    customer_name: 'Elena R.',
    role: 'Skincare Specialist',
    comment: 'Premium packaging and even better results. CALMA is my new bedtime essential. A true sanctuary in a jar.',
    rating: 5,
  },
];

export default function ReviewsSection() {
  const t = useTranslations('home.reviews');
  const [reviews, setReviews] = useState(fallbackReviews);

  useEffect(() => {
    getReviews().then((data) => {
      if (data && data.length > 0) {
        const formatted = data.slice(0, 3).map((r: any) => ({
          id: r.id,
          customer_name: r.customer_name,
          role: t('verified'),
          comment: r.comment,
          rating: r.rating,
        }));
        setReviews(formatted);
      }
    });
  }, []);

  return (
    <section className="py-20 md:py-28 bg-[#0F3D2E] overflow-hidden relative">
      {/* Background texture */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none overflow-hidden flex items-center justify-center">
        <p className="text-[30rem] font-heading font-black leading-none text-white">Z</p>
      </div>

      <div className="container-custom relative z-10">
        {/* Header */}
        <div className="text-center mb-14 space-y-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#C7A86B]">{t('eyebrow')}</span>
          <h2 className="font-heading font-bold text-4xl md:text-5xl text-[#F5EDE4] tracking-tight leading-tight">
            {t('title')}
          </h2>
          {/* Rating summary */}
          <div className="flex items-center justify-center gap-2 pt-2">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} fill="#C7A86B" className="text-[#C7A86B]" />
              ))}
            </div>
            <span className="text-[#F5EDE4]/70 text-sm font-medium">
              {t('summary', { rating: '4.9', count: '12,000' })}
            </span>
          </div>
        </div>

        {/* Review cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {reviews.map((r, i) => (
            <motion.div
              key={r.id || i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.7 }}
              className="bg-white/8 backdrop-blur-sm border border-white/10 rounded-3xl p-8 space-y-6 hover:bg-white/12 hover:border-white/20 transition-all duration-500"
            >
              {/* Stars */}
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} size={13} fill={idx < r.rating ? '#C7A86B' : 'none'} className={idx < r.rating ? 'text-[#C7A86B]' : 'text-white/20'} />
                ))}
              </div>

              {/* Quote */}
              <blockquote className="text-[#F5EDE4]/90 text-base leading-relaxed font-light italic">
                &ldquo;{r.comment}&rdquo;
              </blockquote>

              {/* Author */}
              <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                <div className="w-10 h-10 rounded-full bg-[#C7A86B]/20 border border-[#C7A86B]/30 flex items-center justify-center text-[#C7A86B] font-bold text-sm font-heading">
                  {r.customer_name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-[#F5EDE4] text-sm tracking-tight">{r.customer_name}</p>
                    <CheckCircle2 size={12} className="text-[#C7A86B]" />
                  </div>
                  <p className="text-[10px] font-medium text-[#F5EDE4]/40 uppercase tracking-widest">{t('verified')}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Social proof strip */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/8 border border-white/10 rounded-full">
            <div className="flex -space-x-2.5">
              {[1,2,3,4,5].map((i) => (
                <div key={i} className="w-7 h-7 rounded-full border-2 border-[#0F3D2E] bg-[#C7A86B]/30" />
              ))}
            </div>
            <p className="text-[#F5EDE4]/80 text-xs font-medium">
              {t.rich('join', {
                count: '12,000',
                span: (chunks) => <span className="text-[#C7A86B] font-semibold">{chunks}</span>
              })}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
