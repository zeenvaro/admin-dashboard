'use client';

import { useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Link, useRouter } from '@/i18n/routing';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, CreditCard, Wallet, Truck, ShoppingBag, ArrowLeft, Ticket, ShieldCheck, LockKeyhole, Send, Building2, Info } from 'lucide-react';
import { createOrder, validateCoupon, getShippingZones, getPaymentMethods, getShippingCities } from '@/lib/db';
import { useAppSettings } from '@/context/SettingsContext';
import { useEffect, useRef } from 'react';
import { trackEvent } from '@/components/Tracking';

export default function CheckoutPage() {
  const t = useTranslations('checkout');
  const tc = useTranslations('cart');
  const tCommon = useTranslations('common');
  const { cart, subtotal, clearCart } = useCart();
  const router = useRouter();
  const locale = useLocale();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '',
    address: '',
    paymentMethod: 'cod'
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const settings = useAppSettings();
  const [shippingZones, setShippingZones] = useState<any[]>([]);
  const [shippingCities, setShippingCities] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

  // Cart Recovery Tracking
  const [recoveryToken, setRecoveryToken] = useState<string | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const trackedInitiateCheckout = useRef(false);

  useEffect(() => {
    if (!trackedInitiateCheckout.current && cart.length > 0) {
      trackEvent('InitiateCheckout', {
        value: subtotal,
        currency: 'MAD',
        content_ids: cart.map(item => item.id),
        contents: cart.map(item => ({ id: item.id, quantity: item.quantity, price: item.price }))
      });
      trackedInitiateCheckout.current = true;
    }
  }, [cart, subtotal]);

  useEffect(() => {
    async function load() {
      const [zones, cities, methods] = await Promise.all([
        getShippingZones(),
        getShippingCities(),
        getPaymentMethods()
      ]);
      setShippingZones(zones || []);
      setShippingCities(cities?.filter(c => c.active) || []);
      setPaymentMethods(methods?.filter(m => m.active) || []);
    }
    load();
  }, []);

  useEffect(() => {
    if (cart.length === 0) return;
    if (formData.email.length < 4 && formData.phone.length < 5) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      try {
        const payload = {
          recovery_token: recoveryToken,
          customer_name: formData.fullName,
          customer_email: formData.email,
          customer_phone: formData.phone,
          cart_items: cart,
          total: subtotal,
          status: 'pending'
        };

        const res = await fetch('/api/checkout/abandoned', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          const data = await res.json();
          if (data.recovery_token && !recoveryToken) {
            setRecoveryToken(data.recovery_token);
          }
        }
      } catch (err) {
        console.error('Failed to track cart:', err);
      }
    }, 1500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [formData.email, formData.phone, formData.fullName, cart]);


  const handleApplyCoupon = async () => {
    setCouponError('');
    setCouponSuccess('');
    if (!couponCode) return;
    
    const result = await validateCoupon(couponCode, subtotal);
    if (!result.valid) {
      setCouponError(result.message || t('coupon_invalid'));
      setDiscountAmount(0);
    } else {
      const c = result.coupon;
      const discount = c.discount_type === 'percentage' 
        ? (subtotal * c.discount_value) / 100 
        : c.discount_value;
      setDiscountAmount(discount);
      setCouponSuccess(`${t('coupon_applied')} -${discount.toFixed(2)} ${tCommon('currency')}`);
      
      trackEvent('CouponApplied', {
        coupon: couponCode,
        discount_amount: discount,
        currency: 'MAD'
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName) newErrors.fullName = t('error_required');
    if (!formData.phone) newErrors.phone = t('error_required');
    if (!formData.city) newErrors.city = t('error_required');
    if (!formData.address) newErrors.address = t('error_required');
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const orderData = {
        customer_name: formData.fullName,
        customer_email: formData.email,
        customer_phone: formData.phone,
        city: formData.city,
        address: formData.address,
        total: total,
        shipping_fee: shipping,
        delivery_time: selectedCity?.estimated_delivery_time || settings.delivery_time_default || '24h-72h',
        free_shipping_applied: shipping === 0,
        payment_method: formData.paymentMethod.toUpperCase(),
        status: 'pending',
        session_id: sessionStorage.getItem('znv_session_id') || undefined,
        visitor_id: localStorage.getItem('znv_visitor_id') || undefined,
        locale: locale
      };

      const result = await createOrder(orderData, cart, discountAmount > 0 ? couponCode : undefined);
      
      // Trigger WhatsApp confirmation workflow (non-blocking)
      try {
        fetch('/api/whatsapp/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: result.id,
            messageType: 'confirmation'
          })
        }).catch(waErr => console.error('Non-blocking WhatsApp confirmation background catch:', waErr));
      } catch (waErr) {
        console.error('Non-blocking WhatsApp confirmation trigger failed:', waErr);
      }
      
      // Store order info in session/local for thank you page if needed
      localStorage.setItem('last_order_id', result.id || 'order-preview');
      localStorage.setItem('last_order_total', total.toString());
      localStorage.setItem('last_order_items', JSON.stringify(cart));
      
      // Clear cart and redirect to thank you page
      clearCart();
      router.push('/thank-you');
    } catch (error) {
      setIsSubmitting(false);
      console.error('Checkout failed:', error);
      alert(t('error_generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 space-y-6">
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }} 
          className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center"
        >
          <CheckCircle size={60} />
        </motion.div>
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-primary">{t('success_title')}</h1>
          <p className="text-muted text-lg">{t('success_desc')}</p>
        </div>
        <Link href="/">
          <Button size="lg" className="px-12">{t('return_home')}</Button>
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <h2 className="text-2xl font-bold">{tc('empty')}</h2>
        <Link href="/products">
          <Button>{tc('continue_shopping')}</Button>
        </Link>
      </div>
    );
  }

  // Use dynamic payment methods, but we need icons
  const getPaymentIcon = (slug: string) => {
    const s = slug.toLowerCase();
    if (s.includes('card')) return <CreditCard size={20} />;
    if (s.includes('paypal')) return <CreditCard size={20} />;
    if (s.includes('cod') || s.includes('cash')) return <Truck size={20} />;
    if (s.includes('transfer')) return <Send size={20} />;
    if (s.includes('plus') || s.includes('wafacash')) return <Building2 size={20} />;
    return <Wallet size={20} />;
  };

  // Filter and sort payment methods based on constraints
  const availableMethods = paymentMethods
    .filter(pm => {
      const min = pm.min_order || 0;
      const max = pm.max_order || Infinity;
      return subtotal >= min && subtotal <= max;
    })
    .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

  // Get selected method for fee calculation
  const selectedMethod = availableMethods.find(pm => pm.id === formData.paymentMethod || pm.slug === formData.paymentMethod);
  const paymentFee = selectedMethod?.fee || 0;

  const freeThreshold = parseFloat(settings.free_shipping_threshold || '249');
  let defaultShipping = parseFloat(settings.shipping_fee || settings.default_shipping_fee || '49');

  // Find selected city for shipping fee
  const selectedCity = shippingCities.find(c => c.name_en === formData.city || c.id === formData.city);
  
  if (selectedCity) {
    defaultShipping = selectedCity.delivery_fee;
  } else if (formData.city) {
    // Fallback if city exists but not in our list (shouldn't happen with dropdown)
    const zoneMatch = shippingZones.find(z => z.city?.toLowerCase() === formData.city.toLowerCase().trim());
    if (zoneMatch) defaultShipping = zoneMatch.fee;
  }

  const shipping = subtotal >= freeThreshold ? 0 : defaultShipping;
  const total = Math.max(0, subtotal + shipping + paymentFee - discountAmount);

  return (
    <div className="bg-[#F5EDE4]/30 min-h-screen pb-24 pt-8 font-sans">
      <div className="container-custom max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link href="/cart" className="p-2.5 bg-white shadow-sm hover:bg-gray-50 rounded-full transition-colors text-[#0F3D2E]">
              <ArrowLeft size={20} className="rtl-mirror" />
            </Link>
            <h1 className="text-3xl lg:text-4xl font-heading font-bold tracking-tight text-[#0F3D2E]">{t('title')}</h1>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#0F3D2E]/60">
            <LockKeyhole size={14} />
            Secure Checkout
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-8">
            {/* Contact & Shipping */}
            <Card className="p-8 space-y-8 bg-white border border-[#E8E2DC] shadow-sm rounded-2xl">
              <div className="border-b border-[#E8E2DC] pb-4">
                <h2 className="text-xl font-heading font-bold text-[#0F3D2E] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#C7A86B]/10 flex items-center justify-center text-[#C7A86B] text-sm font-semibold">1</div>
                  {t('shipping_info')}
                </h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-x-6 gap-y-5">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/70 ml-1">{t('full_name')}</label>
                  <Input 
                    placeholder={t('placeholder_name')}
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    className="h-14 bg-[#F5EDE4]/30 border-[#E8E2DC] focus:border-[#C7A86B] focus:ring-[#C7A86B]/20 rounded-xl"
                  />
                  {errors.fullName && <p className="text-xs text-red-500 ml-1">{errors.fullName}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/70 ml-1">{t('phone')}</label>
                  <Input 
                    placeholder={t('placeholder_phone')}
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="h-14 bg-[#F5EDE4]/30 border-[#E8E2DC] focus:border-[#C7A86B] focus:ring-[#C7A86B]/20 rounded-xl"
                    dir="ltr"
                  />
                  {errors.phone && <p className="text-xs text-red-500 ml-1">{errors.phone}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/70 ml-1">{t('city')}</label>
                  <select 
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    className="w-full h-14 bg-[#F5EDE4]/30 border-[#E8E2DC] focus:border-[#C7A86B] focus:ring-[#C7A86B]/20 rounded-xl px-4 font-medium text-[#0F3D2E] appearance-none"
                  >
                    <option value="">{t('placeholder_city')}</option>
                    {shippingCities.map(city => (
                      <option key={city.id} value={city.name_en}>
                        {city[`name_${locale}`] || city.name_en} ({city.delivery_fee} MAD - {city.estimated_delivery_time})
                      </option>
                    ))}
                  </select>
                  {errors.city && <p className="text-xs text-red-500 ml-1">{errors.city}</p>}
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/70 ml-1">{t('address')}</label>
                  <Input 
                    placeholder={t('placeholder_address')}
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    className="h-14 bg-[#F5EDE4]/30 border-[#E8E2DC] focus:border-[#C7A86B] focus:ring-[#C7A86B]/20 rounded-xl"
                  />
                  {errors.address && <p className="text-xs text-red-500 ml-1">{errors.address}</p>}
                </div>
              </div>
            </Card>

            {/* Payment Method */}
            <Card className="p-8 space-y-6 bg-white border border-[#E8E2DC] shadow-sm rounded-2xl">
              <div className="border-b border-[#E8E2DC] pb-4">
                <h2 className="text-xl font-heading font-bold text-[#0F3D2E] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#C7A86B]/10 flex items-center justify-center text-[#C7A86B] text-sm font-semibold">2</div>
                  {t('payment_method')}
                </h2>
              </div>
              <div className="grid gap-4">
                {availableMethods.map((pm) => {
                  const pmId = pm.slug || pm.id;
                  const isSelected = formData.paymentMethod === pmId;
                  const name = pm[`name_${locale}`] || pm.name_en || pm.name;
                  const desc = pm[`description_${locale}`] || pm.description_en;
                  const inst = pm[`instructions_${locale}`] || pm.instructions_en || pm.instructions;

                  return (
                    <div key={pm.id} className="space-y-2">
                      <label 
                        className={`relative p-5 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-4 ${
                          isSelected 
                          ? 'border-[#0F3D2E] bg-[#0F3D2E]/5 shadow-sm' 
                          : 'border-[#E8E2DC] hover:border-[#0F3D2E]/30 bg-white'
                        }`}
                      >
                        <input 
                          type="radio" 
                          name="payment" 
                          className="hidden" 
                          checked={isSelected}
                          onChange={() => setFormData({...formData, paymentMethod: pmId})}
                        />
                        <div className={`p-3 rounded-full flex-shrink-0 transition-colors ${isSelected ? 'bg-[#0F3D2E] text-[#C7A86B]' : 'bg-[#F5EDE4] text-[#0F3D2E]/60'}`}>
                          {getPaymentIcon(pmId)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold tracking-wide text-[#0F3D2E] text-sm md:text-base">{name}</span>
                            {pm.fee > 0 && (
                              <span className="text-[10px] font-black bg-[#C7A86B]/20 text-[#0F3D2E] px-2 py-0.5 rounded-full uppercase">
                                +{pm.fee} {tCommon('currency')}
                              </span>
                            )}
                          </div>
                          {desc && <p className="text-xs text-[#0F3D2E]/50 mt-0.5">{desc}</p>}
                        </div>
                        
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                          isSelected ? 'border-[#0F3D2E] bg-[#0F3D2E]' : 'border-[#E8E2DC] bg-transparent'
                        }`}>
                          {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                      </label>
                      <AnimatePresence>
                        {isSelected && inst && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="text-sm text-[#0F3D2E]/70 bg-[#F5EDE4]/30 border border-[#E8E2DC] p-5 rounded-xl ml-2 mr-2 mb-2 leading-relaxed whitespace-pre-line">
                              <div className="flex items-start gap-3">
                                <Info size={16} className="mt-1 text-[#C7A86B] shrink-0" />
                                <div>{inst}</div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Button 
              type="submit" 
              size="lg" 
              className="w-full h-16 text-lg rounded-xl shadow-xl hover:shadow-2xl hover:bg-[#0a2a20] transition-all"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  {t('processing')}
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <LockKeyhole size={18} />
                  {t('place_order')}
                </div>
              )}
            </Button>
            
            <div className="flex flex-wrap items-center justify-center gap-6 text-[#0F3D2E]/60 text-xs font-semibold uppercase tracking-widest pt-4">
              <div className="flex items-center gap-2"><ShieldCheck size={16} /> Secure Payment</div>
              <div className="flex items-center gap-2"><Truck size={16} /> Fast Delivery</div>
            </div>
          </form>

          {/* Desktop & Mobile Summary */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="p-6 md:p-8 sticky top-28 space-y-6 bg-[#0F3D2E] text-white border-none shadow-2xl rounded-2xl">
              <h2 className="text-xl font-heading font-bold text-white flex items-center gap-3 border-b border-white/10 pb-4">
                <ShoppingBag size={20} className="text-[#C7A86B]" />
                {t('order_summary')}
              </h2>
              
              <div className="space-y-5 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                {cart.map(item => (
                  <div key={item.id} className="flex gap-4 items-center group">
                    <div className="w-16 h-16 bg-white/5 rounded-xl flex-shrink-0 relative overflow-hidden border border-white/10 group-hover:border-[#C7A86B]/50 transition-colors">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/20">
                          <ShoppingBag size={24} />
                        </div>
                      )}
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-[#C7A86B] text-[#0F3D2E] rounded-full flex items-center justify-center text-xs font-bold shadow-md z-10">
                        {item.quantity}
                      </div>
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-bold text-white line-clamp-2 leading-snug">{item.name}</p>
                      {item.variant && <p className="text-white/60 text-xs mt-0.5">{item.variant}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-white">{(item.price * item.quantity).toFixed(2)}</p>
                      <p className="text-[10px] uppercase tracking-widest text-[#C7A86B]">{tCommon('currency')}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Section */}
              <div className="pt-6 border-t border-white/10 space-y-3">
                <div className="flex gap-2">
                  <Input 
                    placeholder={t('discount_placeholder')} 
                    value={couponCode} 
                    onChange={e => setCouponCode(e.target.value)}
                    className="flex-1 h-12 bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-[#C7A86B] focus:ring-[#C7A86B]/20"
                  />
                  <Button type="button" onClick={handleApplyCoupon} variant="outline" className="px-6 text-sm h-12 border-white/20 text-white hover:bg-white hover:text-[#0F3D2E]">
                    {t('apply')}
                  </Button>
                </div>
                <AnimatePresence>
                  {couponError && (
                    <motion.p initial={{opacity: 0, height: 0}} animate={{opacity: 1, height: 'auto'}} exit={{opacity: 0, height: 0}} className="text-xs text-red-400 flex items-center gap-1.5 pt-1"><Ticket size={14} /> {couponError}</motion.p>
                  )}
                  {couponSuccess && (
                    <motion.p initial={{opacity: 0, height: 0}} animate={{opacity: 1, height: 'auto'}} exit={{opacity: 0, height: 0}} className="text-xs text-[#C7A86B] flex items-center gap-1.5 pt-1"><CheckCircle size={14} /> {couponSuccess}</motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="space-y-4 pt-6 border-t border-white/10">
                <div className="flex justify-between text-white/70 text-sm">
                  <span>{t('subtotal')}</span>
                  <span className="text-white font-medium">{subtotal.toFixed(2)} {tCommon('currency')}</span>
                </div>
                <div className="flex justify-between text-white/70 text-sm">
                  <span>{t('shipping')}</span>
                  <span className={shipping === 0 ? 'text-[#C7A86B] font-bold tracking-wide' : 'text-white font-medium'}>
                    {shipping === 0 ? tc('free_shipping') : `${shipping.toFixed(2)} ${tCommon('currency')}`}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#C7A86B] text-sm font-bold">
                    <span>{t('discount')} ({couponCode.toUpperCase()})</span>
                    <span>-{discountAmount.toFixed(2)} {tCommon('currency')}</span>
                  </div>
                )}
                
                <div className="pt-5 mt-2 border-t border-white/10 flex justify-between items-end">
                  <div className="space-y-1">
                    <span className="text-sm uppercase tracking-widest text-white/60">{t('total')}</span>
                    <p className="text-xs text-white/40">Includes taxes</p>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-heading font-bold text-white leading-none">{total.toFixed(2)}</span>
                    <span className="text-sm text-[#C7A86B] font-bold ml-1">{tCommon('currency')}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
