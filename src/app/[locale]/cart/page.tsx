'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useCart } from '@/context/CartContext';
import { useAppSettings } from '@/context/SettingsContext';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag, Shield, Truck, Gift, Package, CheckCircle, Info } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { toast } from 'react-hot-toast';
import { motion } from 'framer-motion';

export default function CartPage() {
  const t = useTranslations('cart');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const { cart, removeFromCart, updateQuantity, replaceCart, subtotal } = useCart();
  const settings = useAppSettings();
  const [coupon, setCoupon] = useState('');
  const searchParams = useSearchParams();

  useEffect(() => {
    const recoveryToken = searchParams.get('recover');
    if (!recoveryToken) return;

    async function recoverCart() {
      try {
        const { data, error } = await supabase
          .from('abandoned_carts')
          .select('*')
          .eq('recovery_token', recoveryToken)
          .single();

        if (error) throw error;

        if (data && data.cart_items && data.cart_items.length > 0) {
          replaceCart(data.cart_items);
          toast.success(t('recovered_success') || 'Your cart has been recovered!');
          
          // Mark as recovered
          await supabase
            .from('abandoned_carts')
            .update({ status: 'recovered', recovered_at: new Date().toISOString() })
            .eq('id', data.id);
        }
      } catch (err) {
        console.error('Failed to recover cart:', err);
      }
    }

    recoverCart();
  }, [searchParams, replaceCart, t]);

  const FREE_SHIPPING_THRESHOLD = Number(settings?.free_shipping_threshold) || 249;
  const DEFAULT_SHIPPING_FEE = Number(settings?.shipping_fee) || Number(settings?.default_shipping_fee) || 49;
  
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE;
  const total = subtotal + shipping;
  const shippingProgress = Math.min((subtotal / FREE_SHIPPING_THRESHOLD) * 100, 100);

  /* ---- Empty state ---- */
  if (cart.length === 0) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center text-center px-6 space-y-7">
        <div className="w-24 h-24 bg-white rounded-full border border-[#E8E2DC] shadow-sm flex items-center justify-center">
          <ShoppingBag size={36} className="text-[#C7A86B]" strokeWidth={1.5} />
        </div>
        <div className="space-y-2">
          <h1 className="font-heading font-bold text-3xl text-[#0F3D2E]">{t('empty')}</h1>
          <p className="text-[#6B6B6B] text-base">{t('empty_subtitle')}</p>
        </div>
        <Link
          href="/products"
          className="inline-flex items-center gap-2.5 h-13 px-8 bg-[#0F3D2E] text-[#F5EDE4] font-bold text-[11px] uppercase tracking-[0.18em] rounded-full hover:bg-[#1a5c45] transition-all duration-300 hover:-translate-y-0.5"
          style={{ height: '52px' }}
        >
          {t('continue_shopping')}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] pt-8 pb-24">
      <div className="container-custom">
        {/* Page header */}
        <div className="flex items-center gap-4 mb-10">
          <Link
            href="/products"
            className="w-10 h-10 rounded-xl border border-[#E8E2DC] flex items-center justify-center text-[#6B6B6B] hover:text-[#0F3D2E] hover:border-[#0F3D2E]/25 transition-all bg-white"
          >
            <ArrowLeft size={18} className="rtl-mirror" />
          </Link>
          <div>
            <h1 className="font-heading font-bold text-3xl text-[#0F3D2E] tracking-tight">
              {t('title')}
            </h1>
            <p className="text-[12px] text-[#6B6B6B] font-medium mt-0.5">
              {t('items_count', { count: cart.length })}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* ---- Cart items ---- */}
          <div className="lg:col-span-8 space-y-4">
            {/* Premium Free shipping progress */}
            <div className="bg-white rounded-3xl border border-[#E8E2DC] px-6 py-6 shadow-sm relative overflow-hidden group">
              {/* Decorative background element */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#F5EDE4]/20 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110 duration-700" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl transition-colors duration-500 ${shippingProgress >= 100 ? 'bg-green-50 text-green-600' : 'bg-[#F5EDE4] text-[#0F3D2E]'}`}>
                      <Truck size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold tracking-[0.1em] text-[#0F3D2E]/40 mb-0.5">Logistics Privilege</p>
                      <h4 className={`text-sm font-bold tracking-tight ${shippingProgress >= 100 ? 'text-green-600' : 'text-[#0F3D2E]'}`}>
                        {shippingProgress >= 100 ? (
                          <span className="flex items-center gap-2">
                            <CheckCircle size={14} />
                            {t('free_shipping_unlocked')}
                          </span>
                        ) : (
                          t('free_shipping_left', { amount: (FREE_SHIPPING_THRESHOLD - subtotal).toFixed(0) })
                        )}
                      </h4>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-heading font-bold text-[#0F3D2E]">{Math.round(shippingProgress)}%</span>
                  </div>
                </div>

                <div className="relative">
                  <div className="h-2.5 bg-[#F5EDE4] rounded-full overflow-hidden shadow-inner">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${shippingProgress}%` }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                      className={`h-full rounded-full relative ${
                        shippingProgress >= 100 
                          ? 'bg-gradient-to-r from-green-500 to-[#0F3D2E]' 
                          : 'bg-gradient-to-r from-[#C7A86B] to-[#0F3D2E]'
                      }`}
                    >
                      {/* Shine effect */}
                      <div className="absolute inset-0 bg-white/20 skew-x-[45deg] animate-pulse" />
                    </motion.div>
                  </div>
                  
                  {/* Goal marker */}
                  <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-5 h-5 bg-white border-2 border-[#E8E2DC] rounded-full flex items-center justify-center shadow-md">
                    <Gift size={10} className={shippingProgress >= 100 ? 'text-green-500' : 'text-[#0F3D2E]/20'} />
                  </div>
                </div>

                {shippingProgress < 100 && (
                  <p className="mt-4 text-[11px] text-[#6B6B6B] font-medium italic flex items-center gap-1.5 justify-center">
                    <Info size={12} className="text-[#C7A86B]" />
                    {t('add_more_for_free_shipping')}
                  </p>
                )}
              </div>
            </div>

            {/* Items */}
            <div className="bg-white rounded-3xl border border-[#E8E2DC] overflow-hidden">
              {cart.map((item, i) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-5 p-5 md:p-6 ${
                    i !== cart.length - 1 ? 'border-b border-[#F0EBE4]' : ''
                  }`}
                >
                  {/* Image */}
                  <div className="w-20 h-20 md:w-24 md:h-24 bg-[#FAF8F5] rounded-2xl border border-[#E8E2DC] shrink-0 overflow-hidden flex items-center justify-center">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package size={28} className="text-[#E8E2DC]" />
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-heading font-bold text-lg text-[#0F3D2E] tracking-tight truncate">
                          {item.name}
                        </h3>
                        <p className="text-[12px] text-[#6B6B6B] font-medium mt-0.5">ZEENVARO</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-[#9A9A9A] hover:text-red-500 hover:bg-red-50 transition-all duration-200 shrink-0"
                        aria-label={t('remove')}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      {/* Qty controls */}
                      <div className="flex items-center border border-[#E8E2DC] rounded-xl overflow-hidden bg-[#FAF8F5]">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-9 h-9 flex items-center justify-center text-[#0F3D2E] hover:bg-[#F5EDE4] transition-colors"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-9 text-center font-bold text-[#0F3D2E] text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-9 h-9 flex items-center justify-center text-[#0F3D2E] hover:bg-[#F5EDE4] transition-colors"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      {/* Line total */}
                      <div className="text-right">
                        <p className="font-bold text-[#0F3D2E] text-base">
                          {(item.price * item.quantity).toFixed(2)} {tCommon('currency')}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-[11px] text-[#9A9A9A]">{item.price} {tCommon('currency')} {t('each')}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ---- Order Summary ---- */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl border border-[#E8E2DC] p-7 sticky top-24 space-y-6">
              <h2 className="font-heading font-bold text-xl text-[#0F3D2E] tracking-tight">{t('order_summary')}</h2>

              {/* Line items */}
              <div className="space-y-3">
                <div className="flex justify-between text-[13px]">
                  <span className="text-[#6B6B6B]">{t('subtotal')}</span>
                  <span className="font-semibold text-[#1F1F1F]">{subtotal.toFixed(2)} {tCommon('currency')}</span>
                </div>
                <div className="flex justify-between text-[13px]">
                  <span className="text-[#6B6B6B]">{t('shipping')}</span>
                  <span
                    className={
                      shipping === 0 ? 'text-green-600 font-bold text-[12px]' : 'font-semibold text-[#1F1F1F]'
                    }
                  >
                    {shipping === 0 ? t('free_shipping') : `${shipping.toFixed(2)} ${tCommon('currency')}`}
                  </span>
                </div>
                <div className="h-px bg-[#F0EBE4]" />
                <div className="flex justify-between items-end pt-1">
                  <span className="font-bold text-[#1F1F1F]">{t('total')}</span>
                  <div className="text-right">
                    <span className="font-heading font-bold text-2xl text-[#0F3D2E]">
                      {total.toFixed(2)}
                    </span>
                    <span className="text-xs font-bold text-[#6B6B6B] ml-1">{tCommon('currency')}</span>
                  </div>
                </div>
              </div>

              {/* Coupon */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder={t('coupon_placeholder') || 'Promo code'}
                  className="flex-1 h-10 bg-[#FAF8F5] border border-[#E8E2DC] rounded-xl px-3 text-[13px] focus:outline-none focus:border-[#0F3D2E]/30 transition-colors"
                />
                <button className="h-10 px-4 bg-[#F5EDE4] text-[#0F3D2E] text-[11px] font-bold uppercase tracking-wide rounded-xl hover:bg-[#E8E2DC] transition-colors">
                  {t('coupon_apply') || 'Apply'}
                </button>
              </div>

              {/* Checkout button */}
              <Link
                href="/checkout"
                className="flex items-center justify-center gap-3 w-full h-13 bg-[#0F3D2E] text-[#F5EDE4] font-bold text-[11px] uppercase tracking-[0.18em] rounded-2xl hover:bg-[#1a5c45] transition-all duration-300 hover:shadow-lg hover:shadow-[#0F3D2E]/25 hover:-translate-y-0.5"
                style={{ height: '52px' }}
              >
                {t('checkout')} · {total.toFixed(0)} {tCommon('currency')}
              </Link>

              {/* Trust row */}
              <div className="flex items-center justify-center gap-4 text-[10px] text-[#9A9A9A] font-medium">
                <div className="flex items-center gap-1">
                  <Shield size={11} />
                  {t('secure')}
                </div>
                <div className="w-px h-3 bg-[#E8E2DC]" />
                <div className="flex items-center gap-1">
                  <Truck size={11} />
                  {t('fast_delivery')}
                </div>
                <div className="w-px h-3 bg-[#E8E2DC]" />
                <div className="flex items-center gap-1">
                  <Gift size={11} />
                  {t('easy_returns')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
