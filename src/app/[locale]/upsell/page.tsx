'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Link, useRouter } from '@/i18n/routing';
import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { trackEvent } from '@/components/Tracking';

function CountdownTimer({ initialSeconds }: { initialSeconds: number }) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  const m = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const s = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="flex items-center justify-center gap-3">
      <div className="flex flex-col items-center bg-red-50 border border-red-100 rounded-2xl px-5 py-3 min-w-[72px]">
        <span className="text-3xl font-heading font-bold text-red-600 tabular-nums">{m}</span>
        <span className="text-[10px] text-red-400 uppercase tracking-widest font-bold mt-1">Min</span>
      </div>
      <span className="text-3xl font-bold text-red-400 pb-4">:</span>
      <div className="flex flex-col items-center bg-red-50 border border-red-100 rounded-2xl px-5 py-3 min-w-[72px]">
        <span className="text-3xl font-heading font-bold text-red-600 tabular-nums">{s}</span>
        <span className="text-[10px] text-red-400 uppercase tracking-widest font-bold mt-1">Sec</span>
      </div>
    </div>
  );
}

export default function UpsellPage() {
  const t = useTranslations('upsell');
  const tCommon = useTranslations('common');
  const router = useRouter();

  const handleAcceptUpsell = () => {
    trackEvent('UpsellAccepted', {
      value: 263.0,
      currency: 'MAD',
      content_name: 'ZEENVARO METABO',
      content_ids: ['metabo'],
      content_type: 'product'
    });
    
    const savedTotal = localStorage.getItem('last_order_total');
    const savedItems = localStorage.getItem('last_order_items');
    
    if (savedTotal && savedItems) {
      try {
        const currentTotal = parseFloat(savedTotal);
        localStorage.setItem('last_order_total', String(currentTotal + 263.0));
        
        const items = JSON.parse(savedItems);
        items.push({
          id: 'metabo',
          name: 'ZEENVARO METABO',
          price: 263.0,
          quantity: 1,
          image: '/images/products/metabo-jar.png'
        });
        localStorage.setItem('last_order_items', JSON.stringify(items));
      } catch (e) {
        console.error('Error updating order details for upsell', e);
      }
    }
    
    router.push('/thank-you');
  };

  return (
    <div className="bg-[#F5EDE4]/30 min-h-screen py-12 md:py-20">
      <div className="container-custom max-w-4xl space-y-12">

        {/* Header */}
        <div className="text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#C7A86B]/20 text-[#C7A86B] border border-[#C7A86B]/30 rounded-full text-xs font-bold uppercase tracking-widest"
          >
            <Sparkles size={14} />
            {t('one_time_offer')}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl font-heading font-bold text-[#0F3D2E] leading-tight tracking-tight"
          >
            {t('title')}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-[#0F3D2E]/60 max-w-xl mx-auto leading-relaxed"
          >
            {t('subtitle')}
          </motion.p>

          {/* Countdown */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="space-y-3"
          >
            <p className="text-xs font-bold text-red-500 uppercase tracking-[0.2em]">
              This exclusive offer expires in
            </p>
            <CountdownTimer initialSeconds={599} />
          </motion.div>
        </div>

        {/* Product Card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Card className="p-0 overflow-hidden border border-[#E8E2DC] shadow-2xl bg-white rounded-[40px]">
            <div className="grid md:grid-cols-2">

              {/* Product Image */}
              <div className="relative bg-gradient-to-br from-[#F5EDE4] to-[#EDE5DA] flex items-center justify-center p-12 md:border-r border-[#E8E2DC]">
                <div className="relative w-full aspect-square max-w-[300px] mx-auto">
                  <Image
                    src="/images/products/metabo-jar.png"
                    alt="ZEENVARO METABO"
                    fill
                    className="object-contain drop-shadow-2xl"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority
                  />
                </div>
                {/* Discount badge */}
                <div className="absolute top-6 left-6 bg-red-500 text-white px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg shadow-red-500/30 animate-pulse">
                  −20% OFF
                </div>
              </div>

              {/* Details */}
              <div className="p-10 flex flex-col justify-center space-y-7">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-2xl font-heading font-bold text-[#0F3D2E]">{t('product_title')}</h2>
                    <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                      {t('off')}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-heading font-bold text-[#0F3D2E]">
                      263.00 <span className="text-base font-semibold">{tCommon('currency')}</span>
                    </span>
                    <span className="text-base text-[#0F3D2E]/35 line-through">
                      329.00 {tCommon('currency')}
                    </span>
                  </div>
                  <p className="text-[#0F3D2E]/60 text-sm leading-relaxed">
                    {t('product_desc')}
                  </p>
                </div>

                {/* Benefits */}
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <CheckCircle2 size={18} className="text-[#C7A86B] flex-shrink-0" />
                      <span className="font-medium text-[#0F3D2E]">{t(`benefit${i}`)}</span>
                    </div>
                  ))}
                </div>

                {/* CTAs */}
                <div className="flex flex-col gap-3 pt-2">
                  <Button
                    size="lg"
                    onClick={handleAcceptUpsell}
                    className="w-full h-16 text-base rounded-2xl bg-[#0F3D2E] hover:bg-[#0a2a1f] text-[#C7A86B] font-bold shadow-xl shadow-[#0F3D2E]/20 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    {t('cta')}
                  </Button>
                  <Link
                    href="/thank-you"
                    className="text-center text-sm text-[#0F3D2E]/35 hover:text-[#0F3D2E]/60 transition-colors py-2"
                  >
                    {t('skip')}
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
