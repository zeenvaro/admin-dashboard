'use client';

import { useEffect, useState } from 'react';
import { getSettings, updateSettings } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'react-hot-toast';
import { 
  Save, MessageCircle, Settings, ShieldAlert, 
  Languages, Send, Smartphone, Info, ArrowLeft,
  CheckCircle, ToggleLeft, ToggleRight, Loader2, Sparkles
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export default function WhatsAppSettingsPage() {
  const { hasPermission } = useAdmin();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedLang, setSelectedLang] = useState<'ar' | 'fr' | 'en'>('fr');
  const [selectedTemplate, setSelectedTemplate] = useState<'confirmation' | 'preparing' | 'shipped' | 'delivered'>('confirmation');
  
  // Test State
  const [testPhone, setTestPhone] = useState('');
  const [testType, setTestType] = useState<'confirmation' | 'preparing' | 'shipped' | 'delivered'>('confirmation');
  const [sendingTest, setSendingTest] = useState(false);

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
    try {
      await updateSettings(settings);
      toast.success('WhatsApp configurations successfully committed!');
    } catch (err) {
      toast.error('Failed to save configurations');
    } finally {
      setSaving(false);
    }
  };

  const handleSendTest = async () => {
    if (!testPhone) {
      toast.error('Please enter a phone number for testing');
      return;
    }
    setSendingTest(true);
    
    // Create a mock order for testing
    toast.promise(
      fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: 'MOCK-TEST-ORDER', // The endpoint will use mock or fallbacks gracefully
          messageType: testType,
          customMessage: testType === 'confirmation' ? undefined : `Test manual trigger for: ${testType}`
        })
      }).then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Test send failed');
        return data;
      }),
      {
        loading: 'Dispatching WhatsApp test message...',
        success: 'Test message triggered successfully (logged in DB!)',
        error: (err) => `Dispatch failed: ${err.message}`
      }
    ).finally(() => setSendingTest(false));
  };

  // Preview simulations based on selected template and language
  const getPreviewText = () => {
    const templateKey = `whatsapp_template_${selectedTemplate}_${selectedLang}`;
    const template = settings[templateKey] || '';
    if (!template) {
      return 'Template is empty. Please edit the template text below.';
    }
    return template
      .replace(/{customer_name}/g, 'Sarah Alami')
      .replace(/{order_number}/g, 'ZNV-8492')
      .replace(/{order_total}/g, '450')
      .replace(/{shipping_company}/g, 'Amana Express')
      .replace(/{tracking_number}/g, 'AM827103982MA')
      .replace(/{tracking_url}/g, 'https://zeenvaro.com/track-order?q=ZNV-8492');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted font-medium tracking-widest uppercase text-xs">Synchronizing Automation Node...</p>
      </div>
    );
  }

  const isEnabled = settings.whatsapp_enabled === 'true';

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Link href="/admin/settings" className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-primary transition-colors uppercase tracking-widest">
            <ArrowLeft size={12} /> Back to Settings
          </Link>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-600/20">
              <MessageCircle size={24} />
            </div>
            <h1 className="text-4xl font-heading font-bold text-primary tracking-tight">WhatsApp Automation</h1>
          </div>
          <p className="text-muted text-lg">Manage transactional customer notifications, template wording, and API gateways.</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={saving || !hasPermission('settings', 'edit')} 
          className="bg-primary text-white hover:bg-primary/90 h-12 px-8 rounded-xl font-bold uppercase tracking-widest text-xs shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
        >
          <Save size={18} className="mr-2" /> 
          {saving ? 'Committing...' : 'Commit Settings'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Toggle Card */}
          <Card className="p-8 bg-white border-none shadow-sm rounded-[32px] overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-50 pb-5 mb-6">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-primary flex items-center gap-3">
                  <Settings className="text-emerald-600" size={22} />
                  System Toggle & Credentials
                </h2>
                <p className="text-xs text-muted">Global switch to turn on/off automatic notifications.</p>
              </div>
              <button 
                onClick={() => handleChange('whatsapp_enabled', isEnabled ? 'false' : 'true')}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isEnabled ? 'bg-emerald-600' : 'bg-gray-200'
                }`}
              >
                <span className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isEnabled ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">API Provider</label>
                <select 
                  value={settings.whatsapp_provider || 'mock'}
                  onChange={e => handleChange('whatsapp_provider', e.target.value)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm font-medium focus:ring-2 ring-primary/20 outline-none"
                >
                  <option value="mock">Sandbox / Simulated Logs (Safe testing)</option>
                  <option value="whatsapp_cloud">WhatsApp Cloud API (Official Facebook)</option>
                  <option value="twilio">Twilio WhatsApp API</option>
                  <option value="custom">Custom Webhook Integration</option>
                </select>
              </div>

              {settings.whatsapp_provider === 'whatsapp_cloud' && (
                <>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">Phone Number ID</label>
                    <Input 
                      value={settings.whatsapp_phone_number_id || ''} 
                      onChange={e => handleChange('whatsapp_phone_number_id', e.target.value)}
                      placeholder="e.g. 109273827183921"
                      className="h-12 bg-gray-50 border-gray-100 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">Permanent Access Token (System User)</label>
                    <Input 
                      type="password"
                      value={settings.whatsapp_access_token || ''} 
                      onChange={e => handleChange('whatsapp_access_token', e.target.value)}
                      placeholder="EAAGzDk..."
                      className="h-12 bg-gray-50 border-gray-100 rounded-xl font-mono text-xs"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">Webhook Verify Token</label>
                    <Input 
                      value={settings.whatsapp_verify_token || ''} 
                      onChange={e => handleChange('whatsapp_verify_token', e.target.value)}
                      placeholder="Arbitrary verify string"
                      className="h-12 bg-gray-50 border-gray-100 rounded-xl"
                    />
                  </div>
                </>
              )}

              {settings.whatsapp_provider === 'twilio' && (
                <>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">Twilio Account SID</label>
                    <Input 
                      value={settings.twilio_account_sid || ''} 
                      onChange={e => handleChange('twilio_account_sid', e.target.value)}
                      placeholder="AC..."
                      className="h-12 bg-gray-50 border-gray-100 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">Twilio Auth Token</label>
                    <Input 
                      type="password"
                      value={settings.twilio_auth_token || ''} 
                      onChange={e => handleChange('twilio_auth_token', e.target.value)}
                      placeholder="Auth token..."
                      className="h-12 bg-gray-50 border-gray-100 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">Twilio From Number</label>
                    <Input 
                      value={settings.twilio_from_number || '+14155238886'} 
                      onChange={e => handleChange('twilio_from_number', e.target.value)}
                      placeholder="+14155238886 (sandbox default)"
                      className="h-12 bg-gray-50 border-gray-100 rounded-xl"
                    />
                  </div>
                </>
              )}

              {settings.whatsapp_provider === 'custom' && (
                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">Custom Webhook API URL</label>
                  <Input 
                    value={settings.whatsapp_custom_url || ''} 
                    onChange={e => handleChange('whatsapp_custom_url', e.target.value)}
                    placeholder="https://api.yourbrand.com/whatsapp/send"
                    className="h-12 bg-gray-50 border-gray-100 rounded-xl"
                  />
                </div>
              )}
            </div>
          </Card>

          {/* Workflow Event Automation Toggles */}
          <Card className="p-8 bg-white border-none shadow-sm rounded-[32px]">
            <h2 className="text-xl font-bold text-primary flex items-center gap-3 border-b border-gray-50 pb-5 mb-6">
              <Sparkles className="text-[#C7A86B]" size={22} />
              Automation Flow Governance
            </h2>
            <div className="space-y-4">
              {[
                { key: 'whatsapp_toggle_confirmation', label: 'Order Confirmation Message', desc: 'Dispatched immediately when an order is completed at checkout.' },
                { key: 'whatsapp_toggle_preparing', label: 'Fulfillment Started (Preparing)', desc: 'Sent when order fulfillment status shifts to "preparing".' },
                { key: 'whatsapp_toggle_shipped', label: 'Fulfillment Handover (Shipped)', desc: 'Sent automatically when order goes out with carrier. Attaches tracking links.' },
                { key: 'whatsapp_toggle_delivered', label: 'Delivery Handover (Delivered)', desc: 'Delivered trigger. Appends customer review and feedback form links.' }
              ].map(item => {
                const isActive = settings[item.key] !== 'false';
                return (
                  <div key={item.key} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/50 border border-gray-50 hover:bg-gray-50 transition-colors">
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-primary">{item.label}</p>
                      <p className="text-xs text-muted leading-relaxed">{item.desc}</p>
                    </div>
                    <button 
                      onClick={() => handleChange(item.key, isActive ? 'false' : 'true')}
                      className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isActive ? 'bg-primary' : 'bg-gray-200'
                      }`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        isActive ? 'translate-x-4' : 'translate-x-0'
                      }`} />
                    </button>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Multilingual Template Editor */}
          <Card className="p-8 bg-white border-none shadow-sm rounded-[32px]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-50 pb-5 mb-6">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-primary flex items-center gap-3">
                  <Languages className="text-[#C7A86B]" size={22} />
                  Message Template Studio
                </h2>
                <p className="text-xs text-muted">Customize transactional wording with localized dynamics.</p>
              </div>
              <div className="flex gap-1.5 p-1 bg-gray-100 rounded-xl shrink-0 self-start sm:self-center">
                {([
                  { id: 'ar', label: 'العربية' },
                  { id: 'fr', label: 'Français' },
                  { id: 'en', label: 'English' }
                ] as const).map(lang => (
                  <button
                    key={lang.id}
                    onClick={() => setSelectedLang(lang.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all uppercase ${
                      selectedLang === lang.id ? 'bg-primary text-white shadow-sm' : 'text-muted hover:text-dark'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mb-6 overflow-x-auto pb-2 border-b border-gray-50">
              {([
                { id: 'confirmation', label: 'Confirmation' },
                { id: 'preparing', label: 'Preparing' },
                { id: 'shipped', label: 'Shipped' },
                { id: 'delivered', label: 'Delivered' }
              ] as const).map(tType => (
                <button
                  key={tType.id}
                  onClick={() => setSelectedTemplate(tType.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shrink-0 transition-all ${
                    selectedTemplate === tType.id ? 'bg-emerald-50 text-emerald-700 border-b-2 border-emerald-600' : 'text-muted hover:text-dark bg-gray-50/50'
                  }`}
                >
                  {tType.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted ml-1">Template Content Body</label>
                <textarea
                  value={settings[`whatsapp_template_${selectedTemplate}_${selectedLang}`] || ''}
                  onChange={e => handleChange(`whatsapp_template_${selectedTemplate}_${selectedLang}`, e.target.value)}
                  rows={8}
                  dir={selectedLang === 'ar' ? 'rtl' : 'ltr'}
                  className="w-full p-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white text-sm font-medium focus:ring-2 ring-primary/20 outline-none resize-none"
                  placeholder="Type localized template..."
                />
              </div>

              <div className="p-4 bg-amber-50 text-amber-700 rounded-2xl text-[11px] leading-relaxed flex items-start gap-2.5">
                <Info size={16} className="shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold uppercase tracking-wider">Dynamic Placeholders Sandbox:</p>
                  <p>You can use the following variables which will be dynamically replaced when sending:</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {['{customer_name}', '{order_number}', '{order_total}', '{shipping_company}', '{tracking_number}', '{tracking_url}'].map(v => (
                      <code key={v} className="bg-amber-100 px-2 py-0.5 rounded text-[10px] font-mono font-bold">{v}</code>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Live Simulation Phone Preview and Testing */}
        <div className="space-y-8">
          
          {/* Phone Simulation Preview */}
          <Card className="p-6 bg-primary border-none shadow-xl rounded-[40px] text-white relative overflow-hidden group">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-accent flex items-center gap-1.5 mb-6">
              <Smartphone size={16} /> Live Ritual Simulation
            </h3>
            
            {/* Phone Screen Mockup */}
            <div className="bg-gray-100 text-dark rounded-[32px] p-4 min-h-[380px] shadow-inner relative flex flex-col justify-between overflow-hidden">
              {/* Phone Header */}
              <div className="flex justify-between items-center border-b border-gray-200 pb-2 mb-3 text-[10px] font-bold text-muted uppercase tracking-widest">
                <span>WhatsApp Concierge</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Live</span>
              </div>
              
              {/* Text Bubble */}
              <div className="flex-1 flex flex-col justify-end">
                <div 
                  dir={selectedLang === 'ar' ? 'rtl' : 'ltr'}
                  className={`p-4 rounded-2xl max-w-[90%] text-xs shadow-sm leading-relaxed whitespace-pre-wrap relative ${
                    selectedLang === 'ar' ? 'bg-[#d9fdd3] mr-auto rounded-tr-none' : 'bg-white ml-auto rounded-tl-none border border-gray-200'
                  }`}
                >
                  {getPreviewText()}
                  <span className="block text-[8px] text-muted text-right mt-1.5 font-mono">18:24</span>
                </div>
              </div>

              {/* Input Area */}
              <div className="border-t border-gray-200 pt-3 mt-3 flex items-center justify-between text-muted text-[10px] font-medium">
                <span>⚡ Real-Time Render Simulation</span>
              </div>
            </div>
          </Card>

          {/* Test Dispatch Sandbox */}
          <Card className="p-8 bg-white border-none shadow-sm rounded-[32px] space-y-6">
            <div className="space-y-1">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-primary flex items-center gap-2">
                <Send size={16} className="text-emerald-600" /> API Test Sandbox
              </h3>
              <p className="text-xs text-muted">Dispatch a safe automated trial notification.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Test Target Phone</label>
                <Input 
                  value={testPhone} 
                  onChange={e => setTestPhone(e.target.value)}
                  placeholder="e.g. 0612345678" 
                  className="h-12 bg-gray-50 border-gray-100 rounded-xl focus:ring-primary/10"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted">Template Trigger</label>
                <select 
                  value={testType}
                  onChange={e => setTestType(e.target.value as any)}
                  className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-sm font-medium"
                >
                  <option value="confirmation">Order Confirmation</option>
                  <option value="preparing">Preparing Ritual</option>
                  <option value="shipped">Fulfillment Handover (Shipped)</option>
                  <option value="delivered">Delivery Completed</option>
                </select>
              </div>

              <Button 
                onClick={handleSendTest}
                disabled={sendingTest || !testPhone}
                className="w-full h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-widest text-xs shadow-lg shadow-emerald-600/10"
              >
                {sendingTest ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send size={14} className="mr-2" />}
                Trigger Test Send
              </Button>
            </div>
          </Card>

        </div>
      </div>
    </div>
  );
}
