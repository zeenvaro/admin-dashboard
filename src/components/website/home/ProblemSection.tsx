'use client';

import { useTranslations } from 'next-intl';
import { AlertCircle, Moon, Zap, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from '@/i18n/routing';
import Image from 'next/image';

export default function ProblemSection() {
  const t = useTranslations('home.problem');
  
  const points = [
    { 
      icon: <Zap className="text-accent" size={24} />, 
      text: t('point1')
    },
    { 
      icon: <Moon className="text-accent" size={24} />, 
      text: t('point2')
    },
    { 
      icon: <AlertCircle className="text-accent" size={24} />, 
      text: t('point3')
    },
  ];

  return (
    <section className="py-32 bg-[#FAF9F6]">
      <div className="container-custom">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="space-y-10"
          >
            <div className="space-y-6">
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-muted/60">{t('eyebrow')}</span>
              <h2 className="text-5xl md:text-7xl font-heading font-bold text-primary leading-[0.95] tracking-tight">
                {t('title')}
              </h2>
              <p className="text-xl text-muted font-medium leading-relaxed max-w-xl">
                {t('subtitle')}
              </p>
            </div>

            <div className="space-y-4">
              {points.map((p, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12 }}
                  className="flex items-center gap-6 p-6 bg-white rounded-[32px] shadow-sm border border-gray-100 hover:shadow-xl hover:shadow-primary/5 transition-all duration-500 group"
                >
                  <div className="p-4 bg-accent/5 rounded-2xl group-hover:scale-110 transition-transform duration-500">
                    {p.icon}
                  </div>
                  <span className="font-bold text-primary text-lg tracking-tight">{p.text}</span>
                </motion.div>
              ))}
            </div>

            <div className="pt-4">
               <Link href="/products" className="inline-flex items-center gap-4 text-primary font-bold text-sm group">
                 <span className="underline underline-offset-8 decoration-accent">{t('read_more')}</span>
                 <ArrowRight size={18} className="rtl-mirror rtl:group-hover:-translate-x-2 ltr:group-hover:translate-x-2 transition-transform" />
               </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="relative"
          >
            <div className="relative aspect-square rounded-[80px] overflow-hidden shadow-2xl">
               <Image 
                 src="/images/lifestyle/stress-environnement.jpg" 
                 alt={t('title')}
                 fill
                 sizes="(max-width: 768px) 100vw, 50vw"
                 className="object-cover filter grayscale hover:grayscale-0 transition-all duration-1000"
               />
               <div className="absolute inset-0 bg-primary/20 mix-blend-multiply pointer-events-none" />
               <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-transparent to-transparent pointer-events-none" />
               
               <div className="absolute bottom-12 left-12 right-12 text-white space-y-2">
                 <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">{t('status_quo')}</p>
                 <p className="text-3xl font-heading font-bold italic tracking-tight">{t('quote')}</p>
               </div>
            </div>

            {/* Decorative organic shape */}
            <div className="absolute -z-10 -bottom-10 -right-10 w-64 h-64 bg-accent/10 rounded-full blur-3xl" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
