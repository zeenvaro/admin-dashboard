'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Link } from '@/i18n/routing';
import { CheckCircle, MessageSquare, Truck, Instagram, ShoppingBag, ArrowRight, Facebook, Youtube } from 'lucide-react';
import { useAppSettings } from '@/context/SettingsContext';
import { motion } from 'framer-motion';
import { trackEvent } from '@/components/Tracking';

export default function ThankYouPage() {
  const t = useTranslations('thank_you');
  const settings = useAppSettings();
  
  const [orderId, setOrderId] = useState('48293');

  useEffect(() => {
    const savedId = localStorage.getItem('last_order_id');
    const savedTotal = localStorage.getItem('last_order_total');
    const savedItems = localStorage.getItem('last_order_items');
    
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedId) setOrderId(savedId);

    if (savedId && savedTotal && savedItems && !sessionStorage.getItem(`purchase_tracked_${savedId}`)) {
      try {
        const items = JSON.parse(savedItems);
        trackEvent('Purchase', {
          transaction_id: savedId,
          value: parseFloat(savedTotal),
          currency: 'MAD',
          content_ids: items.map((i: any) => i.id),
          contents: items.map((i: any) => ({ id: i.id, quantity: i.quantity, price: i.price }))
        });
        sessionStorage.setItem(`purchase_tracked_${savedId}`, 'true');
      } catch (e) {
        console.error('Error tracking purchase', e);
      }
    }
  }, []);
  const whatsappNumber = settings.whatsapp_number || '212600000000';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t('whatsapp_msg'))}`;

  return (
    <div className="bg-[#F5EDE4]/30 min-h-screen py-16 md:py-24 font-sans overflow-hidden">
      <div className="container-custom max-w-3xl space-y-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-center space-y-8"
        >
          <div className="relative w-24 h-24 mx-auto">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 20 }}
              className="absolute inset-0 bg-[#0F3D2E] rounded-full flex items-center justify-center shadow-xl z-10"
            >
              <CheckCircle size={40} className="text-[#C7A86B]" />
            </motion.div>
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ delay: 0.4, duration: 1.5, repeat: Infinity }}
              className="absolute inset-0 bg-[#0F3D2E]/20 rounded-full z-0"
            />
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-heading font-bold tracking-tight text-[#0F3D2E]">{t('title')}</h1>
            <p className="text-lg text-[#0F3D2E]/70 font-medium max-w-lg mx-auto">{t('order_confirmed')}</p>
            <div className="inline-block bg-white px-6 py-2 rounded-full border border-[#E8E2DC] shadow-sm mt-4">
              <p className="text-xs text-[#0F3D2E] font-bold uppercase tracking-[0.2em]">
                {t('order_number', { number: orderId })}
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-8">
          {/* Main Actions */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <Card className="p-8 md:p-10 border border-[#E8E2DC] bg-white shadow-xl rounded-3xl space-y-8 text-center relative overflow-hidden">
              {/* Decorative accent */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#C7A86B] to-transparent opacity-50" />
              
              <p className="text-[#0F3D2E]/80 leading-relaxed text-lg max-w-xl mx-auto">
                {t('desc')}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button size="lg" className="w-full h-16 bg-[#25D366] hover:bg-[#20bd5a] border-none text-white shadow-lg shadow-[#25D366]/20 rounded-xl transition-all hover:-translate-y-1 font-bold text-base">
                    <MessageSquare className="mr-3" size={22} fill="currentColor" />
                    {t('whatsapp_confirm')}
                  </Button>
                </a>
                <Link href="/" className="flex-1">
                  <Button variant="outline" size="lg" className="w-full h-16 border-2 border-[#0F3D2E] text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-[#C7A86B] rounded-xl transition-all font-bold text-base group">
                    {t('social_title')}
                    <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform rtl:rotate-180" size={18} />
                  </Button>
                </Link>
              </div>
            </Card>
          </motion.div>

          {/* Logistics */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="grid md:grid-cols-2 gap-6"
          >
            <Card className="p-6 md:p-8 border border-[#E8E2DC] bg-white shadow-sm rounded-2xl flex items-start gap-5 hover:border-[#C7A86B]/30 transition-colors">
              <div className="w-12 h-12 bg-[#F5EDE4] text-[#0F3D2E] rounded-full flex items-center justify-center flex-shrink-0">
                <Truck size={24} />
              </div>
              <div className="space-y-1.5 pt-1">
                <h3 className="font-bold text-[#0F3D2E]">{t('fast_delivery')}</h3>
                <p className="text-sm text-[#0F3D2E]/60 leading-relaxed">{t('delivery_desc')}</p>
              </div>
            </Card>
            <Card className="p-6 md:p-8 border border-[#E8E2DC] bg-white shadow-sm rounded-2xl flex items-start gap-5 hover:border-[#C7A86B]/30 transition-colors">
              <div className="w-12 h-12 bg-[#F5EDE4] text-[#0F3D2E] rounded-full flex items-center justify-center flex-shrink-0">
                <ShoppingBag size={24} />
              </div>
              <div className="space-y-1.5 pt-1">
                <h3 className="font-bold text-[#0F3D2E]">{t('secure_package')}</h3>
                <p className="text-sm text-[#0F3D2E]/60 leading-relaxed">{t('secure_package_desc')}</p>
              </div>
            </Card>
          </motion.div>

          {/* Social Proof / Community */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 1 }}
            className="text-center pt-12 pb-8"
          >
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#0F3D2E]/60 mb-8">{t('community_title')}</h3>
            <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 max-w-2xl mx-auto">
               {[
                 { id: 'instagram', icon: <Instagram size={24} className="mb-2 z-10 transition-transform group-hover:scale-110" />, label: '@zeenvaro', url: settings.instagram_url || '#' },
                 { id: 'facebook', icon: <Facebook size={24} className="mb-2 z-10 transition-transform group-hover:scale-110" />, label: 'Facebook', url: '#' },
                 { id: 'tiktok', icon: (
                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2 z-10 transition-transform group-hover:scale-110">
                     <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>
                   </svg>
                 ), label: 'TikTok', url: '#' },
                 { id: 'x', icon: (
                   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2 z-10 transition-transform group-hover:scale-110">
                     <path d="M4 4l16 16M4 20L20 4"/>
                   </svg>
                 ), label: 'X', url: '#' },
                 { id: 'youtube', icon: <Youtube size={24} className="mb-2 z-10 transition-transform group-hover:scale-110" />, label: 'YouTube', url: '#' }
               ].map(social => (
                 <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer" className="group flex-1 min-w-[100px] max-w-[120px]">
                   <div className="aspect-square bg-white rounded-2xl border border-[#E8E2DC] flex flex-col items-center justify-center text-[#0F3D2E]/30 group-hover:text-[#C7A86B] group-hover:border-[#C7A86B]/50 transition-all duration-500 overflow-hidden relative">
                     {social.icon}
                     <span className="text-[10px] sm:text-xs font-semibold z-10">{social.label}</span>
                     {/* Subtle background glow on hover */}
                     <div className="absolute inset-0 bg-[#C7A86B]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                   </div>
                 </a>
               ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
