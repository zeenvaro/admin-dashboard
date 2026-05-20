'use client';

import { useEffect, useState } from 'react';
import { getSettings, updateSettings } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'react-hot-toast';
import { 
  Save, Settings2, Image as ImageIcon, 
  DollarSign, Globe, Truck, ShieldCheck, 
  Lock, Activity, ArrowRight, Share2, Info
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import Link from 'next/link';
import { motion } from 'framer-motion';

export default function AdminSettingsPage() {
  const { hasPermission } = useAdmin();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await getSettings();
      setSettings(data || {});
      setLoading(false);
    }
    load();
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!hasPermission('settings', 'edit')) {
      toast.error('You do not have permission to modify settings');
      return;
    }

    setSaving(true);
    toast.promise(updateSettings(settings), {
      loading: 'Saving configuration...',
      success: 'Store configuration updated',
      error: 'Failed to save configuration'
    });
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-muted font-medium tracking-widest uppercase text-xs">Synchronizing Settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary text-accent rounded-2xl shadow-lg shadow-primary/20">
              <Settings2 size={24} />
            </div>
            <h1 className="text-4xl font-heading font-bold text-primary tracking-tight">System Configuration</h1>
          </div>
          <p className="text-muted text-lg ml-1">Centralized control center for ZEENVARO store logic and governance.</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={saving || !hasPermission('settings', 'edit')} 
          className="bg-primary text-white hover:bg-primary/90 h-12 px-8 rounded-xl font-bold uppercase tracking-widest text-xs shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
        >
          <Save size={18} className="mr-2" /> 
          Commit Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          {/* General Section */}
          <Card className="p-8 bg-white border-none shadow-sm rounded-[32px] overflow-hidden">
            <h2 className="text-xl font-bold text-primary flex items-center gap-3 mb-8 border-b border-gray-50 pb-5">
              <Globe className="text-accent" size={22} />
              Global Store Identity
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Official Store Name</label>
                <Input 
                  value={settings.store_name || ''} 
                  onChange={e => handleChange('store_name', e.target.value)}
                  className="h-12 bg-gray-50 border-gray-100 rounded-xl focus:ring-primary/10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Administrative Email</label>
                <Input 
                  type="email" 
                  value={settings.contact_email || ''} 
                  onChange={e => handleChange('contact_email', e.target.value)}
                  className="h-12 bg-gray-50 border-gray-100 rounded-xl focus:ring-primary/10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Operations WhatsApp</label>
                <Input 
                  placeholder="e.g. 212600000000"
                  value={settings.whatsapp_number || ''} 
                  onChange={e => handleChange('whatsapp_number', e.target.value)}
                  className="h-12 bg-gray-50 border-gray-100 rounded-xl focus:ring-primary/10"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">System Currency</label>
                <Input 
                  value={settings.currency || 'MAD'} 
                  onChange={e => handleChange('currency', e.target.value)}
                  className="h-12 bg-gray-50 border-gray-100 rounded-xl focus:ring-primary/10"
                />
              </div>
            </div>
          </Card>

          {/* Logistics Section */}
          <Card className="p-8 bg-white border-none shadow-sm rounded-[32px] overflow-hidden">
            <h2 className="text-xl font-bold text-primary flex items-center gap-3 mb-8 border-b border-gray-50 pb-5">
              <Truck className="text-accent" size={22} />
              E-commerce Fulfillment
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Free Shipping Goal (MAD)</label>
                <div className="relative">
                  <Input 
                    type="number" 
                    value={settings.free_shipping_threshold || '249'} 
                    onChange={e => handleChange('free_shipping_threshold', e.target.value)}
                    className="h-12 bg-gray-50 border-gray-100 rounded-xl pl-12 focus:ring-primary/10"
                  />
                  <DollarSign size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Default Base Logistics Fee</label>
                <div className="relative">
                  <Input 
                    type="number" 
                    value={settings.default_shipping_fee || '49'} 
                    onChange={e => handleChange('default_shipping_fee', e.target.value)}
                    className="h-12 bg-gray-50 border-gray-100 rounded-xl pl-12 focus:ring-primary/10"
                  />
                  <Truck size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                </div>
              </div>
            </div>
            <div className="mt-8 p-4 bg-primary/5 rounded-2xl flex items-start gap-4">
              <Info size={18} className="text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-primary/70 leading-relaxed font-medium">
                Logistics fees can also be managed per-city in the 
                <Link href="/admin/shipping" className="underline font-bold mx-1 hover:text-primary transition-colors">Shipping Dashboard</Link>. 
                Base fees only apply if no city-specific rate is defined.
              </p>
            </div>
          </Card>

          {/* Branding Section */}
          <Card className="p-8 bg-white border-none shadow-sm rounded-[32px] overflow-hidden">
            <h2 className="text-xl font-bold text-primary flex items-center gap-3 mb-8 border-b border-gray-50 pb-5">
              <ImageIcon className="text-accent" size={22} />
              Visual Assets & Social
            </h2>
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Master Logo URL</label>
                  <Input 
                    value={settings.logo_url || ''} 
                    onChange={e => handleChange('logo_url', e.target.value)}
                    className="h-12 bg-gray-50 border-gray-100 rounded-xl focus:ring-primary/10"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Brand Favicon URL</label>
                  <Input 
                    value={settings.favicon_url || ''} 
                    onChange={e => handleChange('favicon_url', e.target.value)}
                    className="h-12 bg-gray-50 border-gray-100 rounded-xl focus:ring-primary/10"
                  />
                </div>
              </div>
              
              <div className="pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2 mb-6">
                  <Share2 size={16} className="text-accent" />
                  <span className="text-xs font-black uppercase tracking-[0.2em] text-primary">Social Connectivity</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {['instagram', 'facebook', 'tiktok'].map(platform => (
                    <div key={platform} className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">{platform}</label>
                      <Input 
                        placeholder="https://..."
                        value={settings[`social_${platform}`] || ''} 
                        onChange={e => handleChange(`social_${platform}`, e.target.value)}
                        className="h-11 bg-gray-50 border-gray-100 rounded-xl focus:ring-primary/10"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Tracking & Pixels Section */}
          <Card className="p-8 bg-white border-none shadow-sm rounded-[32px] overflow-hidden">
            <h2 className="text-xl font-bold text-primary flex items-center gap-3 mb-8 border-b border-gray-50 pb-5">
              <Activity className="text-accent" size={22} />
              Tracking & Pixels
            </h2>
            <div className="space-y-8">
              {/* Google Analytics */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 bg-gray-50/50 rounded-2xl border border-gray-50">
                <div className="space-y-1 max-w-md">
                  <h3 className="text-sm font-bold text-primary">Google Analytics 4</h3>
                  <p className="text-xs text-muted leading-relaxed">
                    Track website traffic, user journeys, and e-commerce conversions using Google Analytics 4.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-wider text-muted">Measurement ID</label>
                    <Input 
                      placeholder="G-XXXXXXXXXX"
                      value={settings.google_analytics_id || ''} 
                      onChange={e => handleChange('google_analytics_id', e.target.value)}
                      disabled={settings.google_analytics_enabled !== 'true'}
                      className="h-10 w-48 bg-white border-gray-100 rounded-xl focus:ring-primary/10 text-xs font-mono"
                    />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer mt-4 sm:mt-0">
                    <input 
                      type="checkbox" 
                      checked={settings.google_analytics_enabled === 'true'} 
                      onChange={e => handleChange('google_analytics_enabled', e.target.checked ? 'true' : 'false')}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              {/* Meta Pixel */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 bg-gray-50/50 rounded-2xl border border-gray-50">
                <div className="space-y-1 max-w-md">
                  <h3 className="text-sm font-bold text-primary">Meta Pixel</h3>
                  <p className="text-xs text-muted leading-relaxed">
                    Track visitor actions, optimize ad campaigns, and build custom audiences for Facebook/Instagram ads.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-wider text-muted">Pixel ID</label>
                    <Input 
                      placeholder="e.g. 1234567890"
                      value={settings.meta_pixel_id || ''} 
                      onChange={e => handleChange('meta_pixel_id', e.target.value)}
                      disabled={settings.meta_pixel_enabled !== 'true'}
                      className="h-10 w-48 bg-white border-gray-100 rounded-xl focus:ring-primary/10 text-xs font-mono"
                    />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer mt-4 sm:mt-0">
                    <input 
                      type="checkbox" 
                      checked={settings.meta_pixel_enabled === 'true'} 
                      onChange={e => handleChange('meta_pixel_enabled', e.target.checked ? 'true' : 'false')}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              {/* TikTok Pixel */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 bg-gray-50/50 rounded-2xl border border-gray-50">
                <div className="space-y-1 max-w-md">
                  <h3 className="text-sm font-bold text-primary">TikTok Pixel</h3>
                  <p className="text-xs text-muted leading-relaxed">
                    Measure campaign performance, track user actions on your store, and optimize TikTok ad delivery.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-wider text-muted">Pixel ID</label>
                    <Input 
                      placeholder="e.g. ABC123XYZ"
                      value={settings.tiktok_pixel_id || ''} 
                      onChange={e => handleChange('tiktok_pixel_id', e.target.value)}
                      disabled={settings.tiktok_pixel_enabled !== 'true'}
                      className="h-10 w-48 bg-white border-gray-100 rounded-xl focus:ring-primary/10 text-xs font-mono"
                    />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer mt-4 sm:mt-0">
                    <input 
                      type="checkbox" 
                      checked={settings.tiktok_pixel_enabled === 'true'} 
                      onChange={e => handleChange('tiktok_pixel_enabled', e.target.checked ? 'true' : 'false')}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              {/* Microsoft Clarity */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 bg-gray-50/50 rounded-2xl border border-gray-50">
                <div className="space-y-1 max-w-md">
                  <h3 className="text-sm font-bold text-primary">Microsoft Clarity</h3>
                  <p className="text-xs text-muted leading-relaxed">
                    Record sessions, view heatmaps, and analyze user behavior on your site with Clarity.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-wider text-muted">Project ID</label>
                    <Input 
                      placeholder="e.g. abc123xyz"
                      value={settings.clarity_id || ''} 
                      onChange={e => handleChange('clarity_id', e.target.value)}
                      disabled={settings.clarity_enabled !== 'true'}
                      className="h-10 w-48 bg-white border-gray-100 rounded-xl focus:ring-primary/10 text-xs font-mono"
                    />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer mt-4 sm:mt-0">
                    <input 
                      type="checkbox" 
                      checked={settings.clarity_enabled === 'true'} 
                      onChange={e => handleChange('clarity_enabled', e.target.checked ? 'true' : 'false')}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>

              {/* Hotjar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 bg-gray-50/50 rounded-2xl border border-gray-50">
                <div className="space-y-1 max-w-md">
                  <h3 className="text-sm font-bold text-primary">Hotjar</h3>
                  <p className="text-xs text-muted leading-relaxed">
                    Understand user needs and feedback with heatmaps, session recordings, and surveys.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-wider text-muted">Site ID</label>
                    <Input 
                      placeholder="e.g. 1234567"
                      value={settings.hotjar_id || ''} 
                      onChange={e => handleChange('hotjar_id', e.target.value)}
                      disabled={settings.hotjar_enabled !== 'true'}
                      className="h-10 w-48 bg-white border-gray-100 rounded-xl focus:ring-primary/10 text-xs font-mono"
                    />
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer mt-4 sm:mt-0">
                    <input 
                      type="checkbox" 
                      checked={settings.hotjar_enabled === 'true'} 
                      onChange={e => handleChange('hotjar_enabled', e.target.checked ? 'true' : 'false')}
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar Controls */}
        <div className="space-y-8">
          {/* Governance Card */}
          <Card className="p-8 bg-primary text-white border-none shadow-xl shadow-primary/20 rounded-[40px] relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
            <h2 className="text-xl font-bold flex items-center gap-3 mb-6 relative z-10">
              <ShieldCheck className="text-accent" size={24} />
              Governance
            </h2>
            <div className="space-y-4 relative z-10">
              <Link 
                href="/admin/users"
                className="flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all group"
              >
                <div className="flex items-center gap-3">
                  <Lock size={18} className="text-accent" />
                  <div className="text-left">
                    <p className="text-xs font-bold uppercase tracking-widest leading-none">Admin Directory</p>
                    <p className="text-[10px] text-white/60 mt-1">Manage roles & access</p>
                  </div>
                </div>
                <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              </Link>
              
              <Link 
                href="/admin/users?tab=activity"
                className="flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all group"
              >
                <div className="flex items-center gap-3">
                  <Activity size={18} className="text-accent" />
                  <div className="text-left">
                    <p className="text-xs font-bold uppercase tracking-widest leading-none">Security Audit</p>
                    <p className="text-[10px] text-white/60 mt-1">Track admin activity</p>
                  </div>
                </div>
                <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              </Link>

              <Link 
                href="/admin/settings/whatsapp"
                className="flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all group"
              >
                <div className="flex items-center gap-3">
                  <Share2 size={18} className="text-accent" />
                  <div className="text-left">
                    <p className="text-xs font-bold uppercase tracking-widest leading-none">WhatsApp Automation</p>
                    <p className="text-[10px] text-white/60 mt-1">Configure APIs and templates</p>
                  </div>
                </div>
                <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              </Link>
            </div>
          </Card>

          {/* System Info */}
          <Card className="p-8 bg-white border-none shadow-sm rounded-[32px] space-y-6">
            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary">Deployment Status</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-xs font-bold text-muted uppercase tracking-widest">Environment</span>
                <span className="px-2 py-1 bg-green-50 text-green-600 rounded text-[10px] font-black uppercase tracking-tighter">Production</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-xs font-bold text-muted uppercase tracking-widest">Region</span>
                <span className="text-xs font-bold text-primary">Morocco (MA)</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-50">
                <span className="text-xs font-bold text-muted uppercase tracking-widest">Language</span>
                <span className="text-xs font-bold text-primary">Multi-Tier (AR/FR/EN)</span>
              </div>
            </div>
            <div className="pt-4">
              <p className="text-[10px] text-muted/60 leading-relaxed font-medium">
                ZEENVARO System v2.4.0 <br />
                Last synchronized: {new Date().toLocaleDateString()}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
