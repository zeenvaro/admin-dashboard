'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, Instagram, Facebook, MessageCircle, ShoppingBag } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import LanguageSwitcher from '@/components/LanguageSwitcher';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const t = useTranslations('common');
  const locale = useLocale();
  const isRtl = locale === 'ar';

  const navLinks = [
    { name: t('home'), href: '/' },
    { name: t('shop'), href: '/products' },
    { name: t('bundles'), href: '/products' },
    { name: t('track_order'), href: '/track-order' },
    { name: t('about'), href: '/about' },
    { name: t('contact'), href: '/contact' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0F3D2E]/40 backdrop-blur-sm z-[100] lg:hidden"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: isRtl ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '100%' : '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className={`fixed top-0 bottom-0 ${isRtl ? 'right-0' : 'left-0'} w-[85vw] max-w-[340px] bg-[#FAF8F5] z-[101] lg:hidden shadow-2xl flex flex-col`}
          >
            {/* Header */}
            <div className="px-6 py-5 flex items-center justify-between border-b border-[#E8E2DC]">
              <span className="font-heading font-bold text-2xl text-[#0F3D2E] tracking-tight">
                ZEENVARO
              </span>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#0F3D2E]/5 flex items-center justify-center text-[#0F3D2E]/60 hover:text-[#0F3D2E] hover:bg-[#0F3D2E]/10 transition-all duration-200"
              >
                <X size={18} />
              </button>
            </div>

            {/* Nav Links */}
            <div className="flex-1 overflow-y-auto">
              <nav className="px-6 py-8 space-y-1">
                {navLinks.map((item, i) => (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, x: isRtl ? 16 : -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + i * 0.06 }}
                  >
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="flex items-center justify-between py-4 text-[#1F1F1F] hover:text-[#0F3D2E] transition-colors group border-b border-[#E8E2DC]/60"
                    >
                      <span className="text-base font-semibold tracking-tight">{item.name}</span>
                      <ChevronRight
                        size={16}
                        className={`text-[#C7A86B] opacity-0 group-hover:opacity-100 transition-all ${isRtl ? 'rotate-180' : ''}`}
                      />
                    </Link>
                  </motion.div>
                ))}
              </nav>

              {/* CTA */}
              <div className="px-6 pb-6">
                <Link
                  href="/products"
                  onClick={onClose}
                  className="flex items-center justify-center gap-3 w-full h-13 bg-[#0F3D2E] text-[#F5EDE4] rounded-2xl text-[11px] font-bold uppercase tracking-[0.15em] hover:bg-[#1a5c45] transition-colors"
                  style={{ height: '52px' }}
                >
                  <ShoppingBag size={16} />
                  {t('shop')}
                </Link>
              </div>

              {/* Language */}
              <div className="px-6 pt-4 border-t border-[#E8E2DC]">
                <p className="text-[10px] font-bold text-[#6B6B6B] uppercase tracking-[0.2em] mb-4">
                  {t('language')}
                </p>
                <LanguageSwitcher />
              </div>

              {/* Social */}
              <div className="px-6 pt-8 pb-4">
                <p className="text-[10px] font-bold text-[#6B6B6B] uppercase tracking-[0.2em] mb-4">
                  {t('follow_us')}
                </p>
                <div className="flex items-center gap-4">
                  {[Instagram, Facebook, MessageCircle].map((Icon, i) => (
                    <button
                      key={i}
                      className="w-9 h-9 rounded-full border border-[#E8E2DC] flex items-center justify-center text-[#6B6B6B] hover:text-[#0F3D2E] hover:border-[#0F3D2E] transition-all duration-200"
                    >
                      <Icon size={16} strokeWidth={1.5} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer links */}
            <div className="px-6 py-5 border-t border-[#E8E2DC] flex items-center gap-6">
              <Link href="/privacy-policy" onClick={onClose} className="text-[10px] text-[#6B6B6B] hover:text-[#0F3D2E] font-medium uppercase tracking-widest transition-colors">
                {t('privacy')}
              </Link>
              <Link href="/terms" onClick={onClose} className="text-[10px] text-[#6B6B6B] hover:text-[#0F3D2E] font-medium uppercase tracking-widest transition-colors">
                {t('terms_short')}
              </Link>
              <Link href="/shipping" onClick={onClose} className="text-[10px] text-[#6B6B6B] hover:text-[#0F3D2E] font-medium uppercase tracking-widest transition-colors">
                {t('shipping')}
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
