'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { trackOrderByQuery } from '@/lib/tracking';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Truck, CheckCircle, Package, Calendar, Clock, AlertCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppSettings } from '@/context/SettingsContext';

export default function TrackOrderPage() {
  const t = useTranslations('tracking');
  const tCommon = useTranslations('common');
  const settings = useAppSettings();
  
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState(false);
  
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setError(false);
    
    const result = await trackOrderByQuery(query.trim());
    
    if (result) {
      setOrder(result);
    } else {
      setOrder(null);
      setError(true);
    }
    
    setLoading(false);
  };
  
  const getStatusIndex = (status: string) => {
    const statuses = ['pending', 'preparing', 'confirmed', 'shipped', 'out_for_delivery', 'delivered'];
    const lower = status?.toLowerCase() || 'pending';
    return statuses.indexOf(lower);
  };
  
  const statusSteps = [
    { id: 'pending', icon: Clock },
    { id: 'preparing', icon: Package },
    { id: 'shipped', icon: Truck },
    { id: 'delivered', icon: CheckCircle }
  ];
  
  return (
    <div className="min-h-[80vh] bg-[#F9F6F0] py-16 px-4">
      <div className="max-w-3xl mx-auto space-y-10">
        
        {/* Header section */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-[#0F3D2E]">{t('title')}</h1>
          <p className="text-lg text-[#0F3D2E]/60 max-w-xl mx-auto">{t('subtitle')}</p>
        </div>
        
        {/* Search Box */}
        <Card className="p-2 md:p-3 shadow-xl shadow-[#0F3D2E]/5 rounded-2xl md:rounded-full bg-white border-none flex flex-col md:flex-row gap-2">
          <form onSubmit={handleSearch} className="flex-1 flex flex-col md:flex-row gap-2 w-full">
            <div className="relative flex-1 flex items-center">
              <Search className="absolute left-4 md:left-6 text-[#0F3D2E]/40" size={20} />
              <Input 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('placeholder')}
                className="w-full h-14 pl-12 md:pl-14 border-none bg-transparent shadow-none focus-visible:ring-0 text-base md:text-lg text-[#0F3D2E] placeholder:text-[#0F3D2E]/40"
              />
            </div>
            <Button 
              type="submit" 
              disabled={loading || !query.trim()}
              className="h-14 px-8 rounded-xl md:rounded-full bg-[#0F3D2E] text-[#C7A86B] hover:bg-[#0a2a20] transition-colors font-bold text-sm tracking-widest uppercase w-full md:w-auto shrink-0"
            >
              {loading ? <div className="w-5 h-5 border-2 border-[#C7A86B]/30 border-t-[#C7A86B] rounded-full animate-spin" /> : t('search')}
            </Button>
          </form>
        </Card>
        
        <AnimatePresence mode="wait">
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-50 border border-red-100 text-red-600 p-6 rounded-2xl flex items-start gap-4"
            >
              <AlertCircle className="shrink-0 mt-0.5" />
              <p className="font-medium">{t('not_found')}</p>
            </motion.div>
          )}
          
          {order && !error && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Main Status Card */}
              <Card className="p-8 border-none shadow-2xl shadow-[#0F3D2E]/5 rounded-[32px] overflow-hidden relative">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#C7A86B]/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
                
                <div className="flex flex-col md:flex-row justify-between md:items-end gap-6 mb-10 relative z-10">
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#C7A86B]">Order #{order.id.slice(0,8).toUpperCase()}</span>
                    <h2 className="text-2xl font-bold text-[#0F3D2E]">{t(`statuses.${(order.shipping_tracking?.shipping_status || order.status).toLowerCase()}`)}</h2>
                  </div>
                  
                  {order.shipping_tracking && (
                    <div className="bg-[#0F3D2E]/5 px-5 py-3 rounded-2xl">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#0F3D2E]/50 mb-1">{t('company')}</p>
                      <p className="font-bold text-[#0F3D2E]">{order.shipping_tracking.shipping_company}</p>
                      {order.shipping_tracking.tracking_number && (
                        <p className="text-xs text-[#0F3D2E]/70 mt-0.5">{order.shipping_tracking.tracking_number}</p>
                      )}
                      {order.shipping_tracking.tracking_url && (
                        <a href={order.shipping_tracking.tracking_url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#C7A86B] hover:text-[#0F3D2E] underline mt-2 block transition-colors">
                           {t('tracking_number')}
                        </a>
                      )}
                    </div>
                  )}
                </div>
                
                {/* Visual Timeline */}
                <div className="relative z-10 pt-8 pb-4">
                  <div className="absolute left-8 md:left-1/2 top-10 bottom-10 w-0.5 bg-[#E8E2DC] md:-translate-x-1/2 hidden md:block" />
                  
                  <div className="flex justify-between relative">
                    {/* Horizontal Line for Mobile/Desktop */}
                    <div className="absolute top-6 left-6 right-6 h-1 bg-[#E8E2DC] -z-10 rounded-full" />
                    
                    {/* Active Progress Line */}
                    <motion.div 
                      className="absolute top-6 left-6 h-1 bg-[#0F3D2E] -z-10 rounded-full"
                      initial={{ width: '0%' }}
                      animate={{ 
                        width: `${Math.min(100, Math.max(0, (getStatusIndex(order.shipping_tracking?.shipping_status || order.status) / 3) * 100))}%` 
                      }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                    
                    {statusSteps.map((step, index) => {
                      const isActive = getStatusIndex(order.shipping_tracking?.shipping_status || order.status) >= index;
                      const Icon = step.icon;
                      
                      return (
                        <div key={step.id} className="flex flex-col items-center gap-3 relative">
                          <motion.div 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2 + index * 0.1 }}
                            className={`w-12 h-12 rounded-full flex items-center justify-center border-4 border-white transition-colors duration-500 ${
                              isActive ? 'bg-[#0F3D2E] text-[#C7A86B]' : 'bg-[#E8E2DC] text-[#0F3D2E]/30'
                            }`}
                          >
                            <Icon size={20} />
                          </motion.div>
                          <span className={`text-xs md:text-sm font-bold tracking-wide transition-colors duration-500 ${
                            isActive ? 'text-[#0F3D2E]' : 'text-[#0F3D2E]/40'
                          }`}>
                            {t(`statuses.${step.id}`)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
              
              {/* Delivery Info */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6 border-none shadow-lg shadow-[#0F3D2E]/5 rounded-3xl bg-white flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#0F3D2E]/5 flex items-center justify-center text-[#0F3D2E] shrink-0">
                    <MapPin />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F3D2E] mb-1">Delivery Address</h3>
                    <p className="text-sm text-[#0F3D2E]/70">{order.address}</p>
                    <p className="text-sm text-[#0F3D2E]/70">{order.city}, {tCommon('morocco')}</p>
                  </div>
                </Card>
                
                <Card className="p-6 border-none shadow-lg shadow-[#0F3D2E]/5 rounded-3xl bg-white flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#C7A86B]/10 flex items-center justify-center text-[#C7A86B] shrink-0">
                    <Calendar />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0F3D2E] mb-1">{t('estimated')}</h3>
                    <p className="text-sm text-[#0F3D2E]/70">
                      {order.shipping_tracking?.estimated_delivery 
                        ? new Date(order.shipping_tracking.estimated_delivery).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                        : order.delivery_time || '24h - 48h'}
                    </p>
                  </div>
                </Card>
              </div>

              {/* Detailed Logistics Timeline */}
              {order.order_timeline && order.order_timeline.length > 0 && (
                <Card className="p-8 border-none shadow-xl shadow-[#0F3D2E]/5 rounded-[32px] bg-white space-y-6">
                  <h3 className="text-lg font-bold text-[#0F3D2E] flex items-center gap-2">
                    <Clock className="text-[#C7A86B]" size={20} />
                    {t('timeline')}
                  </h3>
                  
                  <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:-translate-x-px before:h-full before:w-0.5 before:bg-[#E8E2DC]">
                    {order.order_timeline.map((event: any, i: number) => (
                      <div key={event.id || i} className="relative flex items-start pl-8 group">
                        {/* Dot indicator */}
                        <div className="absolute left-0 mt-1.5 w-7 flex items-center justify-center">
                          <div className={`w-3.5 h-3.5 rounded-full border-2 border-white transition-all duration-300 ${
                            i === 0 ? 'bg-[#C7A86B] ring-4 ring-[#C7A86B]/20 scale-110' : 'bg-[#E8E2DC]'
                          }`} />
                        </div>
                        
                        {/* Event content */}
                        <div className="space-y-1">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
                            <span className="font-bold text-[#0F3D2E] text-sm capitalize">
                              {t(`statuses.${event.status.toLowerCase()}`) || event.status}
                            </span>
                            <span className="text-[10px] font-semibold text-[#0F3D2E]/40 font-mono">
                              {new Date(event.created_at).toLocaleString()}
                            </span>
                          </div>
                          {event.description && (
                            <p className="text-xs text-[#0F3D2E]/60 leading-relaxed max-w-xl mt-0.5">
                              {event.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* WhatsApp Help Button */}
              <div className="text-center pt-4">
                <a 
                  href={`https://wa.me/${(settings?.whatsapp_number || '212600000000').replace(/\D/g, '')}?text=${encodeURIComponent(t('whatsapp_template').replace('#{order_id}', order.id.slice(0,8).toUpperCase()))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#25D366]/10 text-[#0F3D2E] hover:bg-[#25D366] hover:text-white transition-all rounded-full text-sm font-bold tracking-wide"
                >
                  <img src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg" alt="WhatsApp" className="w-5 h-5" />
                  {t('whatsapp_support')}
                </a>
              </div>
              
            </motion.div>
          )}
        </AnimatePresence>
        
      </div>
    </div>
  );
}
