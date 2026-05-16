'use client';

import { useEffect, useState } from 'react';
import { getPaymentMethods, updatePaymentMethod, getPaymentSettings } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { toast } from 'react-hot-toast';
import { 
  CreditCard, XCircle, Edit2, 
  Settings, Truck, Building2, Send, Wallet, Plus,
  ShieldCheck, Globe, AlertCircle,
  LayoutGrid, List, Trash2,
  MessageSquare
} from 'lucide-react';
import { initializePaymentMethods } from '@/lib/db';
import { motion, AnimatePresence } from 'framer-motion';

type PaymentMethod = {
  id: string;
  slug: string;
  name_en: string;
  name_fr: string;
  name_ar: string;
  description_en: string;
  description_fr: string;
  description_ar: string;
  instructions_en: string;
  instructions_fr: string;
  instructions_ar: string;
  active: boolean;
  display_order: number;
  fee: number;
  min_order?: number;
  max_order?: number;
};

const SUPPORTED_SLUGS = [
  { slug: 'cod', icon: <Truck size={20} />, color: 'bg-green-500' },
  { slug: 'paypal', icon: <CreditCard size={20} />, color: 'bg-blue-500' },
  { slug: 'card', icon: <CreditCard size={20} />, color: 'bg-indigo-500' },
  { slug: 'cashplus', icon: <Plus size={20} />, color: 'bg-orange-500' },
  { slug: 'wafacash', icon: <Building2 size={20} />, color: 'bg-yellow-600' },
  { slug: 'baridcash', icon: <Building2 size={20} />, color: 'bg-blue-600' },
  { slug: 'transfer', icon: <Send size={20} />, color: 'bg-gray-700' },
];

export default function AdminPaymentsPage() {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeLang, setActiveLang] = useState<'en' | 'fr' | 'ar'>('en');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [methodsData] = await Promise.all([
        getPaymentMethods(),
        getPaymentSettings()
      ]);
      setMethods(methodsData || []);
    } catch (error) {
      toast.error('Failed to load payment data');
    } finally {
      setLoading(false);
    }
  }

  const toggleStatus = async (method: PaymentMethod) => {
    try {
      await updatePaymentMethod(method.id, { active: !method.active });
      toast.success(`${method.name_en} ${!method.active ? 'activated' : 'deactivated'}`);
      setMethods(prev => prev.map(m => m.id === method.id ? { ...m, active: !m.active } : m));
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleEdit = (method: PaymentMethod) => {
    setEditingMethod({ ...method });
  };

  const handleSaveMethod = async () => {
    if (!editingMethod) return;
    setSaving(true);
    try {
      await updatePaymentMethod(editingMethod.id, editingMethod);
      toast.success('Payment method updated successfully');
      setMethods(prev => prev.map(m => m.id === editingMethod.id ? editingMethod : m));
      setEditingMethod(null);
    } catch (error) {
      toast.error('Failed to save payment method');
    } finally {
      setSaving(false);
    }
  };

  const getIcon = (slug: string) => {
    const found = SUPPORTED_SLUGS.find(s => s.slug === slug);
    return found?.icon || <Wallet size={20} />;
  };

  const getColor = (slug: string) => {
    const found = SUPPORTED_SLUGS.find(s => s.slug === slug);
    return found?.color || 'bg-gray-400';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-muted font-bold tracking-widest uppercase text-xs">Architecting Payment Gateways...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary text-white rounded-2xl shadow-lg shadow-primary/20">
              <ShieldCheck size={24} />
            </div>
            <h1 className="text-3xl font-bold text-dark tracking-tight">Payment Ecosystem</h1>
          </div>
          <p className="text-muted">Configure your premium checkout experience and secure gateways.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white text-primary shadow-sm' : 'text-muted hover:text-dark'}`}
            >
              <LayoutGrid size={18} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white text-primary shadow-sm' : 'text-muted hover:text-dark'}`}
            >
              <List size={18} />
            </button>
          </div>
          <Button variant="outline" className="rounded-xl border-gray-200 gap-2 h-11">
            <Settings size={18} /> Global Settings
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid lg:grid-cols-12 gap-8">
        {/* Methods List */}
        <div className={`space-y-6 ${editingMethod ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          <div className={viewMode === 'grid' ? 'grid md:grid-cols-2 gap-6' : 'space-y-4'}>
            {methods.length === 0 ? (
              <div className="col-span-full py-20 text-center bg-white rounded-[40px] border-2 border-dashed border-gray-100">
                <AlertCircle className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="text-xl font-bold text-dark">No Payment Methods Initialized</h3>
                <p className="text-muted mt-2 mb-6">Start your fintech integration by adding your first method.</p>
                <Button 
                   onClick={async () => {
                    setLoading(true);
                    await initializePaymentMethods();
                    await loadData();
                    toast.success('Fintech System Initialized');
                  }}
                  className="rounded-full px-8 bg-primary shadow-xl shadow-primary/20"
                >
                  <Plus size={18} className="mr-2" /> Initialize System
                </Button>
              </div>
            ) : (
              methods.map(method => (
                <Card 
                  key={method.id} 
                  className={`group relative overflow-hidden p-6 border-none transition-all duration-500 rounded-[32px] ${
                    method.active 
                    ? 'bg-white shadow-[0_15px_40px_rgba(0,0,0,0.03)] hover:shadow-[0_25px_60px_rgba(0,0,0,0.06)] ring-1 ring-gray-100' 
                    : 'bg-gray-50/50 opacity-60 shadow-none grayscale border border-gray-100'
                  } ${editingMethod?.id === method.id ? 'ring-2 ring-primary scale-[1.02]' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg transition-all duration-500 group-hover:scale-110 ${getColor(method.slug)}`}>
                        {getIcon(method.slug)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-dark text-lg">{method.name_en}</h3>
                          {method.fee > 0 && (
                            <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-black uppercase rounded-full">
                              +{method.fee} Fee
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted font-medium mt-0.5 line-clamp-1">{method.description_en}</p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => toggleStatus(method)} 
                      className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${method.active ? 'bg-primary' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${method.active ? 'right-1' : 'left-1'}`} />
                    </button>
                  </div>

                  <div className="mt-8 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      <div className="w-8 h-8 rounded-full bg-white border-2 border-gray-100 flex items-center justify-center text-[10px] font-bold text-dark">EN</div>
                      <div className="w-8 h-8 rounded-full bg-white border-2 border-gray-100 flex items-center justify-center text-[10px] font-bold text-dark">FR</div>
                      <div className="w-8 h-8 rounded-full bg-white border-2 border-gray-100 flex items-center justify-center text-[10px] font-bold text-dark text-primary">AR</div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="rounded-xl h-9 px-4 text-muted hover:text-primary hover:bg-primary/5 font-bold text-xs uppercase tracking-widest"
                        onClick={() => handleEdit(method)}
                      >
                        <Edit2 size={14} className="mr-2" /> Configure
                      </Button>
                      <button className="p-2 text-gray-300 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Order Constraints Info */}
                  {(method.min_order || method.max_order) && (
                    <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-4 text-[10px] font-bold text-muted uppercase tracking-wider">
                      {method.min_order && <span>Min: {method.min_order} MAD</span>}
                      {method.max_order && <span>Max: {method.max_order} MAD</span>}
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Edit Panel */}
        <AnimatePresence mode="wait">
          {editingMethod && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="lg:col-span-5"
            >
              <Card className="sticky top-8 p-0 border-none shadow-[0_30px_70px_rgba(15,61,46,0.1)] bg-white rounded-[40px] overflow-hidden">
                <div className={`p-8 ${getColor(editingMethod.slug)} text-white`}>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                        {getIcon(editingMethod.slug)}
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold tracking-tight">Configure Method</h2>
                        <p className="text-white/70 text-sm font-medium uppercase tracking-widest">{editingMethod.slug}</p>
                      </div>
                    </div>
                    <button onClick={() => setEditingMethod(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                      <XCircle size={24} />
                    </button>
                  </div>

                  <div className="flex gap-1 p-1 bg-white/10 backdrop-blur-md rounded-full w-fit">
                    {(['en', 'fr', 'ar'] as const).map(lang => (
                      <button
                        key={lang}
                        onClick={() => setActiveLang(lang)}
                        className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.15em] transition-all ${
                          activeLang === lang ? 'bg-white text-dark shadow-lg' : 'text-white/60 hover:text-white'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-8 space-y-8 max-h-[calc(100vh-350px)] overflow-y-auto no-scrollbar" dir={activeLang === 'ar' ? 'rtl' : 'ltr'}>
                  {/* Basic Info */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-dark/40 uppercase tracking-widest">Method Name ({activeLang})</label>
                      <input 
                        type="text"
                        value={editingMethod[`name_${activeLang}` as keyof PaymentMethod] as string}
                        onChange={e => setEditingMethod({...editingMethod, [`name_${activeLang}`]: e.target.value})}
                        className="w-full h-12 rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm focus:border-primary focus:bg-white outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-dark/40 uppercase tracking-widest">Public Description ({activeLang})</label>
                      <input 
                        type="text"
                        value={editingMethod[`description_${activeLang}` as keyof PaymentMethod] as string}
                        onChange={e => setEditingMethod({...editingMethod, [`description_${activeLang}`]: e.target.value})}
                        className="w-full h-12 rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm focus:border-primary focus:bg-white outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Instructions Editor */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-black text-dark/40 uppercase tracking-widest">Payment Instructions ({activeLang})</label>
                      <div className="p-1 bg-primary/5 text-primary rounded-lg">
                        <MessageSquare size={14} />
                      </div>
                    </div>
                    <textarea 
                      value={editingMethod[`instructions_${activeLang}` as keyof PaymentMethod] as string}
                      onChange={e => setEditingMethod({...editingMethod, [`instructions_${activeLang}`]: e.target.value})}
                      className="w-full h-40 rounded-2xl border border-gray-100 bg-gray-50 p-4 text-sm focus:border-primary focus:bg-white outline-none transition-all resize-none shadow-inner"
                      placeholder={`Enter step-by-step instructions for ${activeLang}...`}
                    />
                    <p className="text-[10px] text-muted italic">These instructions appear after the customer selects this method in checkout.</p>
                  </div>

                  {/* Financial Constraints */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-dark/40 uppercase tracking-widest">Extra Fee (MAD)</label>
                      <input 
                        type="number"
                        value={editingMethod.fee}
                        onChange={e => setEditingMethod({...editingMethod, fee: parseFloat(e.target.value)})}
                        className="w-full h-12 rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm focus:border-primary focus:bg-white outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-dark/40 uppercase tracking-widest">Display Order</label>
                      <input 
                        type="number"
                        value={editingMethod.display_order}
                        onChange={e => setEditingMethod({...editingMethod, display_order: parseInt(e.target.value)})}
                        className="w-full h-12 rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm focus:border-primary focus:bg-white outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-dark/40 uppercase tracking-widest">Min Order (MAD)</label>
                      <input 
                        type="number"
                        value={editingMethod.min_order || ''}
                        onChange={e => setEditingMethod({...editingMethod, min_order: e.target.value ? parseFloat(e.target.value) : undefined})}
                        className="w-full h-12 rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm focus:border-primary focus:bg-white outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-dark/40 uppercase tracking-widest">Max Order (MAD)</label>
                      <input 
                        type="number"
                        value={editingMethod.max_order || ''}
                        onChange={e => setEditingMethod({...editingMethod, max_order: e.target.value ? parseFloat(e.target.value) : undefined})}
                        className="w-full h-12 rounded-xl border border-gray-100 bg-gray-50 px-4 text-sm focus:border-primary focus:bg-white outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="p-8 bg-gray-50 border-t border-gray-100 flex gap-4">
                  <Button 
                    onClick={handleSaveMethod} 
                    disabled={saving} 
                    className="flex-1 h-14 rounded-2xl bg-[#0F3D2E] text-[#F5EDE4] shadow-xl shadow-[#0F3D2E]/20 hover:scale-[1.02] transition-all"
                  >
                    {saving ? 'Syncing...' : 'Save Configuration'}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setEditingMethod(null)}
                    className="h-14 px-6 rounded-2xl border-gray-200 text-muted hover:text-dark"
                  >
                    Cancel
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Ecosystem Map */}
      {!editingMethod && (
        <div className="p-10 bg-[#0F3D2E] rounded-[40px] text-white flex flex-col lg:flex-row items-center justify-between gap-10 overflow-hidden relative">
          <div className="relative z-10 space-y-4 max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight">Fintech Strategy & Rules</h2>
            <p className="text-white/70 text-lg">
              Each payment method is a conversion pillar. Ensure your instructions are clear, 
              localized, and provide trust signals to maximize order completion rates.
            </p>
            <div className="flex gap-4 pt-2">
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest border border-white/10">
                <Globe size={14} /> Geo-Fencing Enabled
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest border border-white/10">
                <ShieldCheck size={14} /> SSL Secured
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
            {SUPPORTED_SLUGS.map(s => (
              <div key={s.slug} className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-[#C7A86B] hover:border-[#C7A86B]/30 transition-all duration-500 hover:bg-white/10">
                {s.icon}
              </div>
            ))}
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] rounded-full -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#C7A86B]/10 blur-[100px] rounded-full -ml-32 -mb-32" />
        </div>
      )}
    </div>
  );
}
