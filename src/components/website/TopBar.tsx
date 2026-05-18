'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useCart } from '@/context/CartContext';
import { useAppSettings } from '@/context/SettingsContext';
import { Truck, ArrowRight, Zap, ShieldCheck, Heart } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { motion, AnimatePresence } from 'framer-motion';

export default function TopBar() {
  const t = useTranslations('topbar');
  const locale = useLocale();
  const pathname = usePathname();
  const { cart, subtotal } = useCart();
  const settings = useAppSettings();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showBehaviorMsg, setShowBehaviorMsg] = useState<string | null>(null);

  // Normalize path by removing locale prefix
  const path = pathname.replace(`/${locale}`, '') || '/';
  const threshold = Number(settings?.free_shipping_threshold) || 249;

  // Rotating messages for fallback
  const rotatingMessages: Array<{ text: string; icon: React.ReactNode; cta?: string; link?: string }> = useMemo(() => [
    { text: t('rotating.0'), icon: <Truck size={14} /> },
    { text: t('rotating.1'), icon: <Heart size={14} /> },
    { text: t('rotating.2'), icon: <Zap size={14} /> },
    { text: t('rotating.3'), icon: <ShieldCheck size={14} /> }
  ], [t]);

  // Handle message rotation
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % rotatingMessages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [rotatingMessages.length]);

  // Handle behavior messages
  useEffect(() => {
    // Returning visitor logic
    const isReturning = localStorage.getItem('zeenvaro_returning');
    if (isReturning && path === '/') {
      setTimeout(() => setShowBehaviorMsg('welcome'), 0);
      setTimeout(() => setShowBehaviorMsg(null), 8000);
    }
    localStorage.setItem('zeenvaro_returning', 'true');

    // Scroll behavior on products page
    const handleScroll = () => {
      if (path === '/products' && !showBehaviorMsg) {
        const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
        if (scrollPercent > 50) {
          setShowBehaviorMsg('leave');
          window.removeEventListener('scroll', handleScroll);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [path, showBehaviorMsg]);

  // Cycle between contextual messages and rotating messages
  const activeMessages = useMemo(() => {
    // 1. Behavior messages take absolute priority (manual override)
    if (showBehaviorMsg === 'welcome') return [{ text: t('behavior_welcome'), icon: <Heart size={14} /> }] as Array<{ text: string; icon: React.ReactNode; cta?: string; link?: string }>;
    if (showBehaviorMsg === 'leave') return [{ text: t('behavior_leave'), icon: <Zap size={14} />, cta: t('cta_shop'), link: '/products' }] as Array<{ text: string; icon: React.ReactNode; cta?: string; link?: string }>;

    const msgs: Array<{ text: string; icon: React.ReactNode; cta?: string; link?: string }> = [...rotatingMessages];
    
    // 2. Add behavior messages (Cart value, etc.)
    if (showBehaviorMsg && cart.length > 0) {
      if (subtotal >= threshold) {
        msgs.unshift({ 
          text: t('free_shipping_unlocked'), 
          icon: <Zap size={14} />, 
          cta: t('cta_checkout'), 
          link: '/checkout' 
        });
      } else {
        msgs.unshift({ 
          text: t('cart_away', { amount: (threshold - subtotal).toFixed(0) }), 
          icon: <Truck size={14} />, 
          cta: t('cta_checkout'), 
          link: '/checkout' 
        });
      }
    }

    // 3. Add Page specific context to the start of the rotation
    if (path === '/') msgs.unshift({ text: t('home'), icon: <Zap size={14} />, cta: t('cta_shop'), link: '/products' });
    else if (path === '/products') msgs.unshift({ text: t('products'), icon: <Zap size={14} />, cta: t('cta_products'), link: '/products' });
    else if (path.startsWith('/products/')) msgs.unshift({ text: t('product_detail'), icon: <Truck size={14} />, cta: t('cta_shop'), link: '/products' });
    else if (path === '/checkout') msgs.unshift({ text: t('checkout'), icon: <ShieldCheck size={14} />, cta: t('cta_order'), link: '#' });
    else if (path === '/thank-you') msgs.unshift({ text: t('thank_you'), icon: <Zap size={14} />, cta: undefined, link: undefined });
    else if (path === '/blog') msgs.unshift({ text: t('blog'), icon: <Heart size={14} />, cta: t('cta_explore'), link: '/products' });

    return msgs;
  }, [rotatingMessages, showBehaviorMsg, path, cart.length, subtotal, threshold, t]);

  const activeContent = activeMessages[currentIndex % activeMessages.length];

  return (
    <div className="bg-[#0F3D2E] text-white py-2 sm:py-2.5 relative z-[60] overflow-hidden border-b border-white/5">
      <div className="container-custom relative flex items-center justify-center min-h-[20px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeContent.text}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex items-center justify-center gap-2 sm:gap-4 px-8"
          >
            <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] text-center">
              <span className="text-[#C7A86B] shrink-0">
                {activeContent.icon}
              </span>
              <span className="line-clamp-1">{activeContent.text}</span>
            </div>

            {activeContent.cta && (
              <Link 
                href={activeContent.link || '/'}
                className="hidden sm:flex items-center gap-1 text-[9px] font-black uppercase tracking-[0.15em] bg-[#C7A86B] text-[#0F3D2E] px-3 py-1 rounded-full hover:bg-white transition-colors group whitespace-nowrap"
              >
                {activeContent.cta}
                <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform rtl:rotate-180" />
              </Link>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#0F3D2E] via-transparent to-[#0F3D2E] opacity-20" />
    </div>
  );
}

