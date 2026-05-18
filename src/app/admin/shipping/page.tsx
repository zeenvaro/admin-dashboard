'use client';

import { useEffect, useState, useMemo } from 'react';
import { 
  getShippingZones, saveShippingZone, deleteShippingZone,
  getShippingCities, saveShippingCity, deleteShippingCity,
  getSettings, updateSettings, initializeShippingData
} from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'react-hot-toast';
import { 
  Plus, Trash2, Edit2, Truck, CheckCircle, XCircle, 
  Settings, Globe, MapPin, Search, Filter, 
  Save, AlertCircle, Info, ArrowUpRight,
  PlusCircle, LayoutGrid, List, Layers, Languages,
  ChevronRight, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminShippingPage() {
  const [activeTab, setActiveTab] = useState<'cities' | 'zones' | 'settings'>('cities');
  const [zones, setZones] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [globalSettings, setGlobalSettings] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals / Forms
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [cityForm, setCityForm] = useState({
    name_en: '', name_fr: '', name_ar: '',
    zone_id: '', delivery_fee: 0, 
    estimated_delivery_time: '', active: true,
    notes_en: '', notes_fr: '', notes_ar: ''
  });
  const [zoneForm, setZoneForm] = useState({
    name_en: '', name_fr: '', name_ar: '', active: true
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [zonesData, citiesData, settingsData] = await Promise.all([
        getShippingZones(),
        getShippingCities(),
        getSettings()
      ]);
      setZones(zonesData || []);
      setCities(citiesData || []);
      setGlobalSettings(settingsData || {});
    } catch (error) {
      toast.error('Failed to load shipping data');
    } finally {
      setLoading(false);
    }
  }

  const handleInitialize = async () => {
    if (!confirm('This will reset shipping settings and seed the database with Moroccan cities. Continue?')) return;
    setLoading(true);
    try {
      await initializeShippingData();
      toast.success('Shipping system initialized successfully');
      loadData();
    } catch (error) {
      toast.error('Initialization failed');
    } finally {
      setLoading(false);
    }
  };

  const filteredCities = useMemo(() => {
    return cities.filter(c => 
      c.name_en?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.name_fr?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.name_ar?.includes(searchQuery)
    );
  }, [cities, searchQuery]);

  const handleSaveCity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveShippingCity(editingItem ? { ...cityForm, id: editingItem.id } : cityForm);
      toast.success(`City ${editingItem ? 'updated' : 'added'}`);
      setIsCityModalOpen(false);
      setEditingItem(null);
      loadData();
    } catch (error) {
      toast.error('Failed to save city');
    }
  };

  const handleSaveZone = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveShippingZone(editingItem ? { ...zoneForm, id: editingItem.id } : zoneForm);
      toast.success(`Zone ${editingItem ? 'updated' : 'added'}`);
      setIsZoneModalOpen(false);
      setEditingItem(null);
      loadData();
    } catch (error) {
      toast.error('Failed to save zone');
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings(globalSettings);
      toast.success('Settings updated');
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  const openCityModal = (city?: any) => {
    if (city) {
      setEditingItem(city);
      setCityForm({
        name_en: city.name_en || '', name_fr: city.name_fr || '', name_ar: city.name_ar || '',
        zone_id: city.zone_id || '', delivery_fee: city.delivery_fee || 0,
        estimated_delivery_time: city.estimated_delivery_time || '', active: city.active ?? true,
        notes_en: city.notes_en || '', notes_fr: city.notes_fr || '', notes_ar: city.notes_ar || ''
      });
    } else {
      setEditingItem(null);
      setCityForm({
        name_en: '', name_fr: '', name_ar: '',
        zone_id: zones[0]?.id || '', delivery_fee: 30,
        estimated_delivery_time: '24h-48h', active: true,
        notes_en: '', notes_fr: '', notes_ar: ''
      });
    }
    setIsCityModalOpen(true);
  };

  const openZoneModal = (zone?: any) => {
    if (zone) {
      setEditingItem(zone);
      setZoneForm({
        name_en: zone.name_en || '', name_fr: zone.name_fr || '', name_ar: zone.name_ar || '', active: zone.active ?? true
      });
    } else {
      setEditingItem(null);
      setZoneForm({ name_en: '', name_fr: '', name_ar: '', active: true });
    }
    setIsZoneModalOpen(true);
  };

  if (loading && cities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-[#0F3D2E]/20 border-t-[#C7A86B] rounded-full animate-spin" />
        <p className="text-[#0F3D2E]/60 font-medium animate-pulse tracking-widest uppercase text-xs">Architecting Logistics...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#0F3D2E] text-[#C7A86B] rounded-2xl shadow-lg">
              <Truck size={24} />
            </div>
            <h1 className="text-4xl font-heading font-bold text-[#0F3D2E] tracking-tight">Shipping Ecosystem</h1>
          </div>
          <p className="text-[#0F3D2E]/60 text-lg ml-1">Manage delivery zones, city fees, and global thresholds.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            onClick={handleInitialize}
            className="border-[#E8E2DC] text-[#0F3D2E] hover:bg-[#F5EDE4] rounded-xl h-12 px-6"
          >
            <Sparkles size={18} className="mr-2 text-[#C7A86B]" />
            Initialize System
          </Button>
          <Button 
            onClick={() => activeTab === 'cities' ? openCityModal() : openZoneModal()}
            className="bg-[#0F3D2E] text-white hover:bg-[#0a2a20] rounded-xl h-12 px-6 shadow-xl shadow-[#0F3D2E]/10"
            disabled={activeTab === 'settings'}
          >
            <Plus size={18} className="mr-2" />
            Add {activeTab === 'cities' ? 'City' : 'Zone'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-[#F5EDE4]/50 rounded-2xl w-fit border border-[#E8E2DC]">
        {[
          { id: 'cities', label: 'Delivery Cities', icon: <MapPin size={16} /> },
          { id: 'zones', label: 'Shipping Zones', icon: <Layers size={16} /> },
          { id: 'settings', label: 'Global Settings', icon: <Settings size={16} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === tab.id 
              ? 'bg-white text-[#0F3D2E] shadow-md border border-[#E8E2DC]' 
              : 'text-[#0F3D2E]/40 hover:text-[#0F3D2E] hover:bg-white/50'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'cities' && (
          <motion.div 
            key="cities"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Filter Bar */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0F3D2E]/30" size={18} />
                <Input 
                  placeholder="Search city by name (AR/FR/EN)..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 bg-white border-[#E8E2DC] rounded-xl focus:ring-[#C7A86B]/20 focus:border-[#C7A86B]"
                />
              </div>
              <div className="flex items-center gap-3 text-sm text-[#0F3D2E]/60 font-medium">
                <Filter size={16} />
                <span>Showing {filteredCities.length} cities</span>
              </div>
            </div>

            {/* Cities Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCities.map(city => (
                <Card 
                  key={city.id} 
                  className={`p-6 border-none shadow-sm hover:shadow-xl transition-all duration-300 rounded-3xl bg-white group relative overflow-hidden ${!city.active ? 'opacity-70 grayscale' : ''}`}
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold text-[#0F3D2E]">{city.name_en}</h3>
                        <span className="text-xs font-medium text-[#0F3D2E]/40 px-2 py-0.5 bg-[#F5EDE4] rounded-md uppercase tracking-tighter">
                          {city.shipping_zones?.name_en || 'Standard'}
                        </span>
                      </div>
                      <p className="text-sm font-arabic font-bold text-[#0F3D2E]/60 text-right md:text-left" dir="rtl">{city.name_ar}</p>
                    </div>
                    <div className={`p-2 rounded-full ${city.active ? 'bg-green-50 text-green-500' : 'bg-red-50 text-red-500'}`}>
                      {city.active ? <CheckCircle size={20} /> : <XCircle size={20} />}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-4 bg-[#F5EDE4]/30 rounded-2xl border border-[#E8E2DC]/50">
                      <p className="text-[10px] uppercase font-bold text-[#0F3D2E]/40 tracking-widest mb-1">Fee</p>
                      <p className="text-lg font-bold text-[#0F3D2E]">{city.delivery_fee} <span className="text-xs font-normal">MAD</span></p>
                    </div>
                    <div className="p-4 bg-[#F5EDE4]/30 rounded-2xl border border-[#E8E2DC]/50">
                      <p className="text-[10px] uppercase font-bold text-[#0F3D2E]/40 tracking-widest mb-1">Time</p>
                      <p className="text-lg font-bold text-[#0F3D2E]">{city.estimated_delivery_time || '--'}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#E8E2DC]/50">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => openCityModal(city)}
                        className="p-2.5 text-[#0F3D2E]/60 hover:text-[#0F3D2E] hover:bg-[#F5EDE4] rounded-xl transition-all"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={async () => {
                          if (confirm('Delete city?')) {
                            await deleteShippingCity(city.id);
                            loadData();
                          }
                        }}
                        className="p-2.5 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <button 
                      onClick={async () => {
                        await saveShippingCity({ ...city, active: !city.active });
                        loadData();
                      }}
                      className="text-xs font-bold uppercase tracking-widest text-[#C7A86B] hover:text-[#0F3D2E] transition-colors"
                    >
                      {city.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'zones' && (
          <motion.div 
            key="zones"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {zones.map(zone => (
              <Card key={zone.id} className="p-8 bg-white rounded-[40px] border-none shadow-sm hover:shadow-xl transition-all group">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-[#F5EDE4] text-[#0F3D2E] rounded-3xl group-hover:bg-[#0F3D2E] group-hover:text-[#C7A86B] transition-colors">
                      <Layers size={24} />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-[#0F3D2E]">{zone.name_en}</h3>
                      <p className="text-sm font-medium text-[#0F3D2E]/40" dir="rtl">{zone.name_ar}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openZoneModal(zone)} className="p-3 bg-[#F5EDE4] text-[#0F3D2E] rounded-2xl hover:bg-[#E8E2DC]">
                      <Edit2 size={20} />
                    </button>
                    <button onClick={async () => { if(confirm('Delete zone?')) { await deleteShippingZone(zone.id); loadData(); } }} className="p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#0F3D2E]/60 font-medium">Linked Cities</span>
                    <span className="font-bold text-[#0F3D2E]">{cities.filter(c => c.zone_id === zone.id).length} Cities</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#0F3D2E]/60 font-medium">Status</span>
                    <span className={`font-bold ${zone.active ? 'text-green-500' : 'text-red-500'}`}>{zone.active ? 'ACTIVE' : 'INACTIVE'}</span>
                  </div>
                </div>
              </Card>
            ))}
          </motion.div>
        )}

        {activeTab === 'settings' && (
          <motion.div 
            key="settings"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-3xl mx-auto"
          >
            <Card className="p-10 bg-white rounded-[40px] border-none shadow-xl border border-[#E8E2DC]">
              <div className="flex items-center gap-4 mb-10 border-b border-[#E8E2DC] pb-6">
                <div className="p-4 bg-[#F5EDE4] text-[#0F3D2E] rounded-3xl">
                  <Globe size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-[#0F3D2E]">Logistics Policy</h2>
                  <p className="text-[#0F3D2E]/40">Set global thresholds and default fees.</p>
                </div>
              </div>

              <form onSubmit={handleUpdateSettings} className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/70 ml-1">Default Shipping Fee (MAD)</label>
                    <Input 
                      type="number" 
                      value={globalSettings.default_shipping_fee} 
                      onChange={e => setGlobalSettings({...globalSettings, default_shipping_fee: e.target.value})}
                      className="h-14 bg-[#F5EDE4]/30 border-[#E8E2DC] rounded-2xl text-lg font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/70 ml-1">Free Shipping Threshold (MAD)</label>
                    <Input 
                      type="number" 
                      value={globalSettings.free_shipping_threshold} 
                      onChange={e => setGlobalSettings({...globalSettings, free_shipping_threshold: e.target.value})}
                      className="h-14 bg-[#F5EDE4]/30 border-[#E8E2DC] rounded-2xl text-lg font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="font-bold text-[#0F3D2E] flex items-center gap-2">
                    <Languages size={18} className="text-[#C7A86B]" />
                    Free Shipping Messages
                  </h3>
                  <div className="grid gap-4">
                    <div className="relative">
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#0F3D2E]/20 uppercase">EN</span>
                      <Input 
                        value={globalSettings.free_shipping_message_en} 
                        onChange={e => setGlobalSettings({...globalSettings, free_shipping_message_en: e.target.value})}
                        className="h-12 bg-[#F5EDE4]/10 border-[#E8E2DC] rounded-xl pr-12"
                        placeholder="English message..."
                      />
                    </div>
                    <div className="relative">
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#0F3D2E]/20 uppercase">FR</span>
                      <Input 
                        value={globalSettings.free_shipping_message_fr} 
                        onChange={e => setGlobalSettings({...globalSettings, free_shipping_message_fr: e.target.value})}
                        className="h-12 bg-[#F5EDE4]/10 border-[#E8E2DC] rounded-xl pr-12"
                        placeholder="French message..."
                      />
                    </div>
                    <div className="relative">
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#0F3D2E]/20 uppercase">AR</span>
                      <Input 
                        value={globalSettings.free_shipping_message_ar} 
                        onChange={e => setGlobalSettings({...globalSettings, free_shipping_message_ar: e.target.value})}
                        className="h-12 bg-[#F5EDE4]/10 border-[#E8E2DC] rounded-xl pr-12 font-arabic text-right"
                        placeholder="الرسالة بالعربية..."
                        dir="rtl"
                      />
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full h-16 bg-[#0F3D2E] text-white hover:bg-[#0a2a20] rounded-2xl text-lg font-bold shadow-xl shadow-[#0F3D2E]/20">
                  <Save size={20} className="mr-2" />
                  Save Logistics Policy
                </Button>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* City Modal */}
      <AnimatePresence>
        {isCityModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsCityModalOpen(false)}
              className="absolute inset-0 bg-[#0F3D2E]/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 bg-[#0F3D2E] text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <PlusCircle size={24} className="text-[#C7A86B]" />
                  <h2 className="text-2xl font-heading font-bold">{editingItem ? 'Edit City' : 'Add New City'}</h2>
                </div>
                <button onClick={() => setIsCityModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <XCircle size={24} />
                </button>
              </div>

              <form onSubmit={handleSaveCity} className="p-8 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/50">Zone</label>
                    <select 
                      value={cityForm.zone_id} 
                      onChange={e => setCityForm({...cityForm, zone_id: e.target.value})}
                      className="w-full h-12 bg-[#F5EDE4]/30 border-[#E8E2DC] rounded-xl px-4 font-bold text-[#0F3D2E]"
                    >
                      {zones.map(z => <option key={z.id} value={z.id}>{z.name_en}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/50">Status</label>
                    <div className="flex items-center gap-4 h-12">
                      <button 
                        type="button"
                        onClick={() => setCityForm({...cityForm, active: !cityForm.active})}
                        className={`px-6 h-full rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${cityForm.active ? 'bg-green-500 text-white shadow-lg shadow-green-500/20' : 'bg-gray-100 text-gray-400'}`}
                      >
                        {cityForm.active ? 'Active' : 'Inactive'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/50">Names (Multilingual)</label>
                  <div className="grid md:grid-cols-3 gap-4">
                    <Input placeholder="English" value={cityForm.name_en} onChange={e => setCityForm({...cityForm, name_en: e.target.value})} className="h-12 bg-[#F5EDE4]/20 border-[#E8E2DC] rounded-xl" />
                    <Input placeholder="French" value={cityForm.name_fr} onChange={e => setCityForm({...cityForm, name_fr: e.target.value})} className="h-12 bg-[#F5EDE4]/20 border-[#E8E2DC] rounded-xl" />
                    <Input placeholder="Arabic" value={cityForm.name_ar} onChange={e => setCityForm({...cityForm, name_ar: e.target.value})} className="h-12 bg-[#F5EDE4]/20 border-[#E8E2DC] rounded-xl text-right font-arabic" dir="rtl" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/50">Delivery Fee (MAD)</label>
                    <Input type="number" value={cityForm.delivery_fee} onChange={e => setCityForm({...cityForm, delivery_fee: parseFloat(e.target.value)})} className="h-12 bg-[#F5EDE4]/20 border-[#E8E2DC] rounded-xl font-bold" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/50">Est. Time</label>
                    <Input placeholder="e.g. 24h-48h" value={cityForm.estimated_delivery_time} onChange={e => setCityForm({...cityForm, estimated_delivery_time: e.target.value})} className="h-12 bg-[#F5EDE4]/20 border-[#E8E2DC] rounded-xl" />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E8E2DC] flex gap-4">
                  <Button type="button" variant="outline" onClick={() => setIsCityModalOpen(false)} className="flex-1 h-14 rounded-2xl">Cancel</Button>
                  <Button type="submit" className="flex-1 h-14 bg-[#0F3D2E] text-white rounded-2xl font-bold shadow-lg shadow-[#0F3D2E]/20">
                    {editingItem ? 'Update City' : 'Create City'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Zone Modal */}
      <AnimatePresence>
        {isZoneModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsZoneModalOpen(false)} className="absolute inset-0 bg-[#0F3D2E]/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} className="relative w-full max-w-lg bg-white rounded-[40px] shadow-2xl overflow-hidden" >
              <div className="p-8 bg-[#C7A86B] text-[#0F3D2E] flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Layers size={24} />
                  <h2 className="text-2xl font-heading font-bold">{editingItem ? 'Edit Zone' : 'Add New Zone'}</h2>
                </div>
                <button onClick={() => setIsZoneModalOpen(false)} className="p-2 hover:bg-black/5 rounded-full transition-colors">
                  <XCircle size={24} />
                </button>
              </div>

              <form onSubmit={handleSaveZone} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/50">English Name</label>
                    <Input value={zoneForm.name_en} onChange={e => setZoneForm({...zoneForm, name_en: e.target.value})} className="h-12 bg-[#F5EDE4]/20 border-[#E8E2DC] rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/50">French Name</label>
                    <Input value={zoneForm.name_fr} onChange={e => setZoneForm({...zoneForm, name_fr: e.target.value})} className="h-12 bg-[#F5EDE4]/20 border-[#E8E2DC] rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#0F3D2E]/50">Arabic Name</label>
                    <Input value={zoneForm.name_ar} onChange={e => setZoneForm({...zoneForm, name_ar: e.target.value})} className="h-12 bg-[#F5EDE4]/20 border-[#E8E2DC] rounded-xl text-right font-arabic" dir="rtl" />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input type="checkbox" id="zone-active" checked={zoneForm.active} onChange={e => setZoneForm({...zoneForm, active: e.target.checked})} className="w-5 h-5 accent-[#0F3D2E]" />
                    <label htmlFor="zone-active" className="font-bold text-[#0F3D2E]">Zone is Active</label>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <Button type="button" variant="outline" onClick={() => setIsZoneModalOpen(false)} className="flex-1 h-14 rounded-2xl">Cancel</Button>
                  <Button type="submit" className="flex-1 h-14 bg-[#0F3D2E] text-white rounded-2xl font-bold shadow-lg shadow-[#0F3D2E]/20">
                    {editingItem ? 'Update Zone' : 'Create Zone'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
