'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Plus, Minus, ShoppingCart } from 'lucide-react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';

import { useTranslations } from 'next-intl';

interface Props {
  name: string;
  price: number;
  productId?: string;
  image?: string;
  /** If true, renders inline add-to-cart controls (not a sticky bar) */
  inlineMode?: boolean;
  disabled?: boolean;
}

export default function StickyAddToCart({
  name,
  price,
  productId,
  image,
  inlineMode = false,
  disabled = false,
}: Props) {
  const t = useTranslations('common');
  const tProducts = useTranslations('products');
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (inlineMode) return;
    const handleScroll = () => setIsVisible(window.scrollY > 600);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [inlineMode]);

  const handleAddToCart = () => {
    if (disabled) return;
    addToCart({
      id: productId || name,
      name,
      price,
      quantity: qty,
      image: image || '',
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  /* ---- Inline Mode ---- */
  if (inlineMode) {
    return (
      <div className="flex items-center gap-4">
        {/* Qty selector */}
        <div className="flex items-center border border-[#E8E2DC] rounded-2xl overflow-hidden bg-white">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={disabled}
            className="w-11 h-12 flex items-center justify-center text-[#0F3D2E] hover:bg-[#F5EDE4] transition-colors disabled:opacity-40"
          >
            <Minus size={14} />
          </button>
          <span className="w-10 text-center font-bold text-[#0F3D2E] text-sm">{qty}</span>
          <button
            onClick={() => setQty((q) => q + 1)}
            disabled={disabled}
            className="w-11 h-12 flex items-center justify-center text-[#0F3D2E] hover:bg-[#F5EDE4] transition-colors disabled:opacity-40"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          disabled={disabled}
          className={`flex-1 h-12 rounded-2xl flex items-center justify-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-300 ${
            added
              ? 'bg-green-600 text-white'
              : disabled
              ? 'bg-[#E8E2DC] text-[#9A9A9A] cursor-not-allowed'
              : 'bg-[#0F3D2E] text-[#F5EDE4] hover:bg-[#1a5c45] hover:shadow-lg hover:shadow-[#0F3D2E]/25 hover:-translate-y-0.5'
          }`}
        >
          <ShoppingBag size={15} />
          {added ? t('added') : disabled ? tProducts('out_of_stock') : t('add_to_cart')}
        </button>
      </div>
    );
  }

  /* ---- Sticky Bar Mode (mobile only) ---- */
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          exit={{ y: 100 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
        >
          <div className="bg-white border-t border-[#E8E2DC] px-4 py-3 shadow-[0_-8px_32px_rgba(0,0,0,0.08)]">
            <div className="flex items-center gap-3">
              {image && (
                <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-[#E8E2DC] shrink-0">
                  <Image src={image} alt={name} fill sizes="48px" className="object-cover" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-medium text-[#6B6B6B] truncate">{name}</p>
                <p className="text-sm font-bold text-[#0F3D2E]">{price} {t('currency')}</p>
              </div>
              <button
                onClick={handleAddToCart}
                disabled={disabled}
                className={`h-11 px-6 rounded-2xl flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.12em] shrink-0 transition-all duration-300 ${
                  added
                    ? 'bg-green-600 text-white'
                    : disabled
                    ? 'bg-[#E8E2DC] text-[#9A9A9A] cursor-not-allowed'
                    : 'bg-[#0F3D2E] text-[#F5EDE4] active:scale-95'
                }`}
              >
                <ShoppingCart size={14} />
                {added ? t('added') : t('add_to_cart')}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
