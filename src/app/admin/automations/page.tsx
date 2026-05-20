'use client';

import { useEffect, useState } from 'react';
import { getSettings, updateSettings, supabase } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { toast } from 'react-hot-toast';
import { 
  Save, MessageCircle, Mail, Settings, ShieldAlert, Cpu, 
  Languages, Send, Smartphone, Info, RefreshCw,
  CheckCircle, ToggleLeft, ToggleRight, Loader2, Sparkles,
  Search, Sliders, Users, ClipboardList, AlertCircle, Play, Eye
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { motion, AnimatePresence } from 'framer-motion';

// Defined types
type TabName = 'whatsapp' | 'email' | 'status' | 'segments' | 'logs';

import styles from './automations.module.css';

export default function AutomationsDashboardPage() {
  const { hasPermission } = useAdmin();
  const [activeTab, setActiveTab] = useState<TabName>('whatsapp');
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // WhatsApp Tab State
  const [selectedWaTemplate, setSelectedWaTemplate] = useState<'confirmation' | 'reminder' | 'shipped' | 'delivered' | 'recovery'>('confirmation');
  const [selectedWaLang, setSelectedWaLang] = useState<'ar' | 'fr' | 'en'>('ar');
  const [waTemplates, setWaTemplates] = useState<any[]>([]);
  const [testPhone, setTestPhone] = useState('');
  const [sendingWaTest, setSendingWaTest] = useState(false);

  // Email Tab State
  const [selectedEmTemplate, setSelectedEmTemplate] = useState<'confirmation' | 'payment_confirmed' | 'shipped' | 'delivered' | 'recovery' | 'admin_new_order'>('confirmation');
  const [selectedEmLang, setSelectedEmLang] = useState<'ar' | 'fr' | 'en'>('ar');
  const [emailTemplates, setEmailTemplates] = useState<any[]>([]);
  const [testEmail, setTestEmail] = useState('');
  const [sendingEmTest, setSendingEmTest] = useState(false);

  // Status Tab State
  const [statusHistory, setStatusHistory] = useState<any[]>([]);
  const [loadingStatusHistory, setLoadingStatusHistory] = useState(false);

  // Segments Tab State
  const [segmentStats, setSegmentStats] = useState<{ segment: string; count: number }[]>([]);
  const [loadingSegments, setLoadingSegments] = useState(false);

  // Logs Tab State
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logSearch, setLogSearch] = useState('');
  const [logTypeFilter, setLogTypeFilter] = useState('all');
  const [logStatusFilter, setLogStatusFilter] = useState('all');
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);

  // Load configuration settings
  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getSettings();
        setSettings(data || {});
        
        // Fetch WhatsApp Templates
        const { data: waT } = await supabase.from('whatsapp_templates').select('*');
        setWaTemplates(waT || []);

        // Fetch Email Templates
        const { data: emT } = await supabase.from('email_templates').select('*');
        setEmailTemplates(emT || []);
      } catch (err) {
        console.error('Failed to load automation configurations:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Fetch tab specific dynamic data
  useEffect(() => {
    if (activeTab === 'logs') {
      fetchLogs();
    } else if (activeTab === 'status') {
      fetchStatusHistory();
    } else if (activeTab === 'segments') {
      fetchSegmentStats();
    }
  }, [activeTab]);

  const fetchLogs = async () => {
    setLoadingLogs(true);
    try {
      const { data, error } = await supabase
        .from('automation_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      setLogs(data || []);
    } catch (err) {
      console.error('Failed to fetch logs:', err);
      toast.error('Could not fetch logs');
    } finally {
      setLoadingLogs(false);
    }
  };

  const fetchStatusHistory = async () => {
    setLoadingStatusHistory(true);
    try {
      const { data, error } = await supabase
        .from('order_status_history')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      setStatusHistory(data || []);
    } catch (err) {
      console.error('Failed to fetch status history:', err);
    } finally {
      setLoadingStatusHistory(false);
    }
  };

  const fetchSegmentStats = async () => {
    setLoadingSegments(true);
    try {
      const { data, error } = await supabase
        .from('customer_segments')
        .select('segment');
      if (error) throw error;
      
      const counts: Record<string, number> = {};
      data?.forEach((row: any) => {
        counts[row.segment] = (counts[row.segment] || 0) + 1;
      });

      const stats = Object.keys(counts).map(key => ({
        segment: key,
        count: counts[key]
      })).sort((a, b) => b.count - a.count);

      setSegmentStats(stats);
    } catch (err) {
      console.error('Failed to fetch segment stats:', err);
    } finally {
      setLoadingSegments(false);
    }
  };

  const handleSettingChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = async () => {
    if (!hasPermission('settings', 'edit')) {
      toast.error('You do not have permission to modify configurations');
      return;
    }
    setSaving(true);
    try {
      await updateSettings(settings);

      // Save modified WhatsApp templates
      for (const t of waTemplates) {
        await supabase
          .from('whatsapp_templates')
          .update({
            content_ar: t.content_ar,
            content_fr: t.content_fr,
            content_en: t.content_en,
            enabled: t.enabled
          })
          .eq('id', t.id);
      }

      // Save modified Email templates
      for (const t of emailTemplates) {
        await supabase
          .from('email_templates')
          .update({
            subject_ar: t.subject_ar,
            subject_fr: t.subject_fr,
            subject_en: t.subject_en,
            content_ar: t.content_ar,
            content_fr: t.content_fr,
            content_en: t.content_en,
            enabled: t.enabled
          })
          .eq('id', t.id);
      }

      toast.success('All automation updates and templates committed!');
    } catch (err) {
      console.error('Error saving settings:', err);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  // WhatsApp template change helpers
  const getWaTemplateContent = () => {
    const template = waTemplates.find(t => t.type === selectedWaTemplate);
    if (!template) return '';
    return selectedWaLang === 'ar' ? template.content_ar || '' : selectedWaLang === 'fr' ? template.content_fr || '' : template.content_en || '';
  };

  const handleWaTemplateChange = (val: string) => {
    setWaTemplates(prev => prev.map(t => {
      if (t.type === selectedWaTemplate) {
        return {
          ...t,
          [selectedWaLang === 'ar' ? 'content_ar' : selectedWaLang === 'fr' ? 'content_fr' : 'content_en']: val
        };
      }
      return t;
    }));
  };

  // Email template change helpers
  const getEmTemplateContent = () => {
    const template = emailTemplates.find(t => t.type === selectedEmTemplate);
    if (!template) return { subject: '', content: '' };
    return {
      subject: selectedEmLang === 'ar' ? template.subject_ar || '' : selectedEmLang === 'fr' ? template.subject_fr || '' : template.subject_en || '',
      content: selectedEmLang === 'ar' ? template.content_ar || '' : selectedEmLang === 'fr' ? template.content_fr || '' : template.content_en || ''
    };
  };

  const handleEmTemplateSubjectChange = (val: string) => {
    setEmailTemplates(prev => prev.map(t => {
      if (t.type === selectedEmTemplate) {
        return {
          ...t,
          [selectedEmLang === 'ar' ? 'subject_ar' : selectedEmLang === 'fr' ? 'subject_fr' : 'subject_en']: val
        };
      }
      return t;
    }));
  };

  const handleEmTemplateContentChange = (val: string) => {
    setEmailTemplates(prev => prev.map(t => {
      if (t.type === selectedEmTemplate) {
        return {
          ...t,
          [selectedEmLang === 'ar' ? 'content_ar' : selectedEmLang === 'fr' ? 'content_fr' : 'content_en']: val
        };
      }
      return t;
    }));
  };

  // Test dispatches
  const handleSendWaTest = async () => {
    if (!testPhone) {
      toast.error('Please enter a phone number for the test');
      return;
    }
    setSendingWaTest(true);
    toast.promise(
      fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: 'ABANDONED-CART-MOCK',
          messageType: selectedWaTemplate,
          cartContext: {
            name: 'Test Customer',
            phone: testPhone,
            locale: selectedWaLang,
            cartId: 'test-cart-123'
          }
        })
      }).then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'WhatsApp test send failed');
        return data;
      }),
      {
        loading: 'Dispatching WhatsApp test message...',
        success: 'Test message sent and logged!',
        error: (err) => `Failed: ${err.message}`
      }
    ).finally(() => setSendingWaTest(false));
  };

  const handleSendEmTest = async () => {
    if (!testEmail) {
      toast.error('Please enter an email address for the test');
      return;
    }
    setSendingEmTest(true);
    toast.promise(
      fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: 'ABANDONED-CART-MOCK',
          emailType: selectedEmTemplate,
          cartContext: {
            name: 'Test Customer',
            email: testEmail,
            locale: selectedEmLang,
            cartId: 'test-cart-123'
          }
        })
      }).then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Email test send failed');
        return data;
      }),
      {
        loading: 'Dispatching Email test message...',
        success: 'Test email sent and logged!',
        error: (err) => `Failed: ${err.message}`
      }
    ).finally(() => setSendingEmTest(false));
  };

  // Log retry/manual resend logic
  const handleRetryLog = async (log: any) => {
    setRetryingLogId(log.id);
    const endpoint = log.type === 'whatsapp' ? '/api/whatsapp/send' : '/api/email/send';
    const payload = log.type === 'whatsapp' 
      ? { orderId: log.order_id || 'ABANDONED-CART-MOCK', messageType: 'confirmation' }
      : { orderId: log.order_id || 'ABANDONED-CART-MOCK', emailType: 'confirmation' };

    toast.promise(
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Manual retry dispatch failed');
        return data;
      }),
      {
        loading: `Re-dispatching ${log.type}...`,
        success: `Message successfully re-queued!`,
        error: (err) => `Retry failed: ${err.message}`
      }
    ).then(() => {
      fetchLogs();
    }).finally(() => {
      setRetryingLogId(null);
    });
  };

  const getWaMockupPreview = () => {
    const text = getWaTemplateContent();
    if (!text) return 'Template text empty.';
    return text
      .replace(/{customer_name}/g, 'Amine Bennani')
      .replace(/{order_number}/g, 'ZNV-8291')
      .replace(/{order_total}/g, '340')
      .replace(/{shipping_company}/g, 'Amana Express')
      .replace(/{tracking_number}/g, 'AM09826315MA')
      .replace(/{tracking_url}/g, 'https://zeenvaro.com/track-order?q=ZNV-8291')
      .replace(/{recovery_url}/g, 'https://zeenvaro.com/checkout?recovery=cart-129');
  };

  const getEmMockupPreview = () => {
    const { subject, content } = getEmTemplateContent();
    if (!content) return { subject: 'No Subject', html: '<p>Template empty.</p>' };

    const parsedSubject = subject
      .replace(/{customer_name}/g, 'Amine Bennani')
      .replace(/{order_number}/g, 'ZNV-8291')
      .replace(/{order_total}/g, '340');

    const parsedContent = content
      .replace(/{customer_name}/g, 'Amine Bennani')
      .replace(/{order_number}/g, 'ZNV-8291')
      .replace(/{order_total}/g, '340')
      .replace(/{shipping_company}/g, 'Amana Express')
      .replace(/{tracking_number}/g, 'AM09826315MA')
      .replace(/{tracking_url}/g, 'https://zeenvaro.com/track-order?q=ZNV-8291')
      .replace(/{recovery_url}/g, 'https://zeenvaro.com/checkout?recovery=cart-129');

    return { subject: parsedSubject, html: parsedContent };
  };

  // Filter logs list
  const filteredLogs = logs.filter(log => {
    const matchesSearch = !logSearch || 
      (log.order_id && log.order_id.toLowerCase().includes(logSearch.toLowerCase())) ||
      (log.message && log.message.toLowerCase().includes(logSearch.toLowerCase())) ||
      (log.error && log.error.toLowerCase().includes(logSearch.toLowerCase()));

    const matchesType = logTypeFilter === 'all' || log.type === logTypeFilter;
    const matchesStatus = logStatusFilter === 'all' || log.status === logStatusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted font-bold tracking-widest uppercase text-[10px]">Synchronizing Automation Node...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-primary">Automations Suite</h1>
          <p className="text-xs text-muted font-bold uppercase tracking-wider mt-1">Configure WhatsApp, Email, Order status cascades, and segments</p>
        </div>

        <Button 
          onClick={handleSaveSettings} 
          disabled={saving}
          className={`bg-primary hover:bg-primary-dark text-white rounded-2xl px-6 py-3 font-bold text-xs uppercase tracking-widest flex items-center gap-2 self-start md:self-auto ${styles.glowButton}`}
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? 'Saving...' : 'Save All Configurations'}
        </Button>
      </div>

      {/* Navigation tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-gray-100 pb-2 custom-scrollbar">
        {[
          { id: 'whatsapp', label: 'WhatsApp Automation', icon: MessageCircle },
          { id: 'email', label: 'Email Automation', icon: Mail },
          { id: 'status', label: 'Order Status Rules', icon: Sliders },
          { id: 'segments', label: 'Customer Segmentation', icon: Users },
          { id: 'logs', label: 'Automation Audit Logs', icon: ClipboardList }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as TabName)}
            className={`flex items-center gap-2.5 px-6 py-3.5 rounded-t-2xl font-bold text-xs uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${
              activeTab === tab.id
              ? 'bg-white border-t border-x border-gray-100 text-primary shadow-[0_-5px_15px_-5px_rgba(0,0,0,0.05)]'
              : 'text-muted hover:text-primary hover:bg-gray-50'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Tab Views */}
      <div className="min-h-[50vh]">
        <AnimatePresence mode="wait">
          {activeTab === 'whatsapp' && (
            <motion.div
              key="whatsapp"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 xl:grid-cols-3 gap-8"
            >
              {/* WhatsApp Config Card */}
              <div className="xl:col-span-2 space-y-8">
                <Card className={`${styles.glassCard} p-8 space-y-6`}>
                  <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
                        <MessageCircle size={22} />
                      </div>
                      <div>
                        <h2 className="font-heading text-lg font-bold text-primary">WhatsApp Provider Configuration</h2>
                        <p className="text-[10px] text-muted font-bold uppercase tracking-widest">Connect Meta API or Twilio credentials</p>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleSettingChange('whatsapp_enabled', settings.whatsapp_enabled === 'true' ? 'false' : 'true')}
                      className="focus:outline-none"
                    >
                      {settings.whatsapp_enabled === 'true' ? (
                        <ToggleRight className="w-12 h-12 text-emerald-600 cursor-pointer" />
                      ) : (
                        <ToggleLeft className="w-12 h-12 text-gray-300 cursor-pointer" />
                      )}
                    </button>
                  </div>

                  {settings.whatsapp_enabled === 'true' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted uppercase tracking-wider">SMS Provider</label>
                        <select 
                          value={settings.whatsapp_provider || 'mock'} 
                          onChange={(e) => handleSettingChange('whatsapp_provider', e.target.value)}
                          className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-4 py-3.5 text-xs font-bold text-primary uppercase tracking-widest focus:outline-none focus:border-primary transition-all duration-300"
                        >
                          <option value="mock">Mock Sandbox (Log-only)</option>
                          <option value="whatsapp_cloud">Meta WhatsApp Cloud API</option>
                          <option value="twilio">Twilio SMS API</option>
                        </select>
                      </div>

                      {settings.whatsapp_provider === 'whatsapp_cloud' && (
                        <>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Phone Number ID</label>
                            <Input 
                              value={settings.whatsapp_phone_number_id || ''} 
                              onChange={(e) => handleSettingChange('whatsapp_phone_number_id', e.target.value)}
                              placeholder="e.g. 1092837482"
                              className="rounded-2xl"
                            />
                          </div>
                          <div className="space-y-2 md:col-span-2">
                            <label className="text-[10px] font-bold text-muted uppercase tracking-wider">System Access Token (Permanent)</label>
                            <Input 
                              type="password"
                              value={settings.whatsapp_access_token || ''} 
                              onChange={(e) => handleSettingChange('whatsapp_access_token', e.target.value)}
                              placeholder="EAAGz..."
                              className="rounded-2xl font-mono"
                            />
                          </div>
                        </>
                      )}

                      {settings.whatsapp_provider === 'twilio' && (
                        <>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Twilio Account SID</label>
                            <Input 
                              value={settings.twilio_account_sid || ''} 
                              onChange={(e) => handleSettingChange('twilio_account_sid', e.target.value)}
                              placeholder="AC..."
                              className="rounded-2xl"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Twilio Auth Token</label>
                            <Input 
                              type="password" 
                              value={settings.twilio_auth_token || ''} 
                              onChange={(e) => handleSettingChange('twilio_auth_token', e.target.value)}
                              placeholder="Token"
                              className="rounded-2xl"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Twilio Registered Sender Phone</label>
                            <Input 
                              value={settings.twilio_from_number || '+14155238886'} 
                              onChange={(e) => handleSettingChange('twilio_from_number', e.target.value)}
                              placeholder="+1XXXXXXXXXX"
                              className="rounded-2xl"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </Card>

                {/* Template Studio Card */}
                <Card className={`${styles.glassCard} p-8 space-y-6`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-50 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                        <Cpu size={22} />
                      </div>
                      <div>
                        <h2 className="font-heading text-lg font-bold text-primary">WhatsApp Notification Templates</h2>
                        <p className="text-[10px] text-muted font-bold uppercase tracking-widest">Customize variables & localization</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {(['ar', 'fr', 'en'] as const).map(lang => (
                        <button
                          key={lang}
                          onClick={() => setSelectedWaLang(lang)}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                            selectedWaLang === lang
                            ? 'bg-primary text-white'
                            : 'bg-gray-50 hover:bg-gray-100 text-muted'
                          }`}
                        >
                          {lang === 'ar' ? 'العربية' : lang.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gray-50">
                    {[
                      { id: 'confirmation', label: 'Checkout Confirmation' },
                      { id: 'reminder', label: 'Payment Reminder' },
                      { id: 'shipped', label: 'Package Shipped' },
                      { id: 'delivered', label: 'Delivered Follow-up' },
                      { id: 'recovery', label: 'Cart Abandoned' }
                    ].map(tpl => (
                      <button
                        key={tpl.id}
                        onClick={() => setSelectedWaTemplate(tpl.id as any)}
                        className={`px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all duration-300 shrink-0 ${
                          selectedWaTemplate === tpl.id
                          ? 'bg-primary/10 text-primary'
                          : 'hover:bg-gray-50 text-muted'
                        }`}
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>

                  {/* Variables Guide */}
                  <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-[10px] font-medium text-muted grid grid-cols-2 md:grid-cols-4 gap-2">
                    <div><span className="font-bold text-primary">{'{customer_name}'}</span> Customer Name</div>
                    <div><span className="font-bold text-primary">{'{order_number}'}</span> Order reference</div>
                    <div><span className="font-bold text-primary">{'{order_total}'}</span> Total price</div>
                    <div><span className="font-bold text-primary">{'{tracking_number}'}</span> Carrier track key</div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Template Text Content</label>
                    <textarea
                      rows={6}
                      value={getWaTemplateContent()}
                      onChange={(e) => handleWaTemplateChange(e.target.value)}
                      className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl p-4 text-xs font-semibold focus:outline-none focus:border-primary transition-all duration-300"
                      placeholder="Template copy..."
                    />
                  </div>

                  {/* Test Box */}
                  <div className="p-6 border border-emerald-50 bg-emerald-50/30 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="md:col-span-2 space-y-1.5">
                      <h4 className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                        <Send size={14} /> Send Live Test Message
                      </h4>
                      <Input
                        value={testPhone}
                        onChange={(e) => setTestPhone(e.target.value)}
                        placeholder="e.g. 06XXXXXXXX or +212XXXXXXXXX"
                        className="rounded-xl border-emerald-100 bg-white"
                      />
                    </div>
                    <Button
                      onClick={handleSendWaTest}
                      disabled={sendingWaTest}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-3 text-[10px] font-bold tracking-widest uppercase transition-all duration-300"
                    >
                      {sendingWaTest ? <Loader2 className="animate-spin" /> : 'Send Test Notification'}
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Chat bubble Preview Mockup */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-1.5 pl-2">
                  <Eye size={12} /> Live Device Chat Mockup
                </h3>
                <div className="bg-[#efeae2] border border-[#e5ddd5] rounded-[2.5rem] p-4 shadow-xl max-w-sm mx-auto h-[550px] relative overflow-hidden flex flex-col">
                  {/* Phone Notch */}
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-20 flex items-center justify-around px-4">
                    <span className="w-1.5 h-1.5 bg-gray-900 rounded-full" />
                    <span className="w-8 h-1 bg-gray-900 rounded-full" />
                  </div>

                  {/* Phone Header */}
                  <div className="bg-[#075e54] text-white p-6 pt-8 pb-3 -mx-4 flex items-center gap-3">
                    <Smartphone size={20} className="opacity-80" />
                    <div>
                      <h4 className="text-[11px] font-bold">ZEENVARO Wellness</h4>
                      <p className="text-[8px] opacity-75">Online (Automation Node)</p>
                    </div>
                  </div>

                  {/* Message Container */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                    <div className="flex justify-center">
                      <span className="bg-[#d1e4fc] text-[8px] font-bold text-gray-700 px-2 py-0.5 rounded-md uppercase tracking-wider">
                        Today
                      </span>
                    </div>

                    <div className={`flex flex-col max-w-[85%] rounded-2xl p-3 shadow-sm text-xs relative ${
                      selectedWaLang === 'ar' 
                      ? 'bg-white self-end ml-auto rounded-tr-none' 
                      : 'bg-white self-start mr-auto rounded-tl-none'
                    }`}>
                      <p 
                        dir={selectedWaLang === 'ar' ? 'rtl' : 'ltr'} 
                        className="whitespace-pre-line text-[11px] font-medium leading-relaxed text-gray-800"
                      >
                        {getWaMockupPreview()}
                      </p>
                      <span className="text-[8px] text-gray-400 self-end mt-1">19:15</span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="bg-[#f0f0f0] p-3 -mx-4 -mb-4 flex items-center gap-2">
                    <div className="flex-1 bg-white rounded-full px-3 py-1.5 text-[10px] text-gray-400">
                      Message...
                    </div>
                    <div className="w-7 h-7 bg-[#075e54] rounded-full flex items-center justify-center text-white">
                      <Send size={12} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'email' && (
            <motion.div
              key="email"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 xl:grid-cols-3 gap-8"
            >
              {/* Email Config Card */}
              <div className="xl:col-span-2 space-y-8">
                <Card className={`${styles.glassCard} p-8 space-y-6`}>
                  <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                        <Mail size={22} />
                      </div>
                      <div>
                        <h2 className="font-heading text-lg font-bold text-primary">Email Dispatcher Configuration</h2>
                        <p className="text-[10px] text-muted font-bold uppercase tracking-widest">Configure SMTP, Resend or Brevo credentials</p>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleSettingChange('email_enabled', settings.email_enabled === 'true' ? 'false' : 'true')}
                      className="focus:outline-none"
                    >
                      {settings.email_enabled === 'true' ? (
                        <ToggleRight className="w-12 h-12 text-emerald-600 cursor-pointer" />
                      ) : (
                        <ToggleLeft className="w-12 h-12 text-gray-300 cursor-pointer" />
                      )}
                    </button>
                  </div>

                  {settings.email_enabled === 'true' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Email Provider</label>
                        <select 
                          value={settings.email_provider || 'mock'} 
                          onChange={(e) => handleSettingChange('email_provider', e.target.value)}
                          className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-4 py-3.5 text-xs font-bold text-primary uppercase tracking-widest focus:outline-none focus:border-primary transition-all duration-300"
                        >
                          <option value="mock">Mock Sandbox (Log-only)</option>
                          <option value="resend">Resend API (Transactional)</option>
                          <option value="brevo">Brevo SMTP API</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Sender From Address</label>
                        <Input 
                          value={settings.email_from || 'noreply@zeenvaro.com'} 
                          onChange={(e) => handleSettingChange('email_from', e.target.value)}
                          placeholder="e.g. checkout@zeenvaro.com"
                          className="rounded-2xl"
                        />
                      </div>

                      {settings.email_provider === 'resend' && (
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Resend API Key</label>
                          <Input 
                            type="password"
                            value={settings.resend_api_key || ''} 
                            onChange={(e) => handleSettingChange('resend_api_key', e.target.value)}
                            placeholder="re_..."
                            className="rounded-2xl font-mono"
                          />
                        </div>
                      )}

                      {settings.email_provider === 'brevo' && (
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Brevo API Key</label>
                          <Input 
                            type="password"
                            value={settings.brevo_api_key || ''} 
                            onChange={(e) => handleSettingChange('brevo_api_key', e.target.value)}
                            placeholder="xkeysib-..."
                            className="rounded-2xl font-mono"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </Card>

                {/* Email Templates Card */}
                <Card className={`${styles.glassCard} p-8 space-y-6`}>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-50 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                        <Cpu size={22} />
                      </div>
                      <div>
                        <h2 className="font-heading text-lg font-bold text-primary">Email Templates Studio</h2>
                        <p className="text-[10px] text-muted font-bold uppercase tracking-widest">Customize rich transactional HTML messages</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {(['ar', 'fr', 'en'] as const).map(lang => (
                        <button
                          key={lang}
                          onClick={() => setSelectedEmLang(lang)}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${
                            selectedEmLang === lang
                            ? 'bg-primary text-white'
                            : 'bg-gray-50 hover:bg-gray-100 text-muted'
                          }`}
                        >
                          {lang === 'ar' ? 'العربية' : lang.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gray-50">
                    {[
                      { id: 'confirmation', label: 'Order Confirmed' },
                      { id: 'payment_confirmed', label: 'Payment Received' },
                      { id: 'shipped', label: 'Order Shipped' },
                      { id: 'delivered', label: 'Order Delivered' },
                      { id: 'recovery', label: 'Cart Recovery' },
                      { id: 'admin_new_order', label: 'Admin Notification' }
                    ].map(tpl => (
                      <button
                        key={tpl.id}
                        onClick={() => setSelectedEmTemplate(tpl.id as any)}
                        className={`px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all duration-300 shrink-0 ${
                          selectedEmTemplate === tpl.id
                          ? 'bg-primary/10 text-primary'
                          : 'hover:bg-gray-50 text-muted'
                        }`}
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Email Subject</label>
                      <Input
                        value={getEmTemplateContent().subject}
                        onChange={(e) => handleEmTemplateSubjectChange(e.target.value)}
                        className="rounded-2xl"
                        placeholder="Email Subject Line..."
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted uppercase tracking-wider">Email HTML Content</label>
                      <textarea
                        rows={8}
                        value={getEmTemplateContent().content}
                        onChange={(e) => handleEmTemplateContentChange(e.target.value)}
                        className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl p-4 text-xs font-mono focus:outline-none focus:border-primary transition-all duration-300"
                        placeholder="<h1>Title</h1><p>Body...</p>"
                      />
                    </div>
                  </div>

                  {/* Test Box */}
                  <div className="p-6 border border-blue-50 bg-blue-50/30 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div className="md:col-span-2 space-y-1.5">
                      <h4 className="text-xs font-bold text-blue-800 flex items-center gap-1.5">
                        <Send size={14} /> Send Live Test Email
                      </h4>
                      <Input
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        placeholder="e.g. customer@domain.com"
                        className="rounded-xl border-blue-100 bg-white"
                      />
                    </div>
                    <Button
                      onClick={handleSendEmTest}
                      disabled={sendingEmTest}
                      className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 text-[10px] font-bold tracking-widest uppercase transition-all duration-300"
                    >
                      {sendingEmTest ? <Loader2 className="animate-spin" /> : 'Send Test Email'}
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Email Mockup Preview */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-bold text-muted uppercase tracking-widest flex items-center gap-1.5 pl-2">
                  <Eye size={12} /> Email Preview Mockup
                </h3>
                <div className="bg-white border border-gray-100 rounded-[2rem] p-4 shadow-xl max-w-sm mx-auto h-[550px] relative overflow-hidden flex flex-col">
                  {/* Browser top-bar */}
                  <div className="flex items-center gap-1.5 pb-3 border-b border-gray-100">
                    <span className="w-2.5 h-2.5 bg-red-400 rounded-full" />
                    <span className="w-2.5 h-2.5 bg-yellow-400 rounded-full" />
                    <span className="w-2.5 h-2.5 bg-green-400 rounded-full" />
                    <span className="text-[8px] text-gray-400 truncate ml-2 font-mono">
                      Subject: {getEmMockupPreview().subject}
                    </span>
                  </div>

                  {/* Email body container */}
                  <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-gray-50/50">
                    {/* Brand header */}
                    <div className="text-center py-4 border-b border-gray-100 bg-white rounded-t-xl">
                      <h1 className="font-heading text-lg font-bold text-primary tracking-tight">ZEENVARO</h1>
                      <span className="text-[7px] text-accent uppercase tracking-widest font-black">Premium Wellness</span>
                    </div>

                    {/* Dynamic Template Content */}
                    <div 
                      className="p-6 bg-white rounded-b-xl border-x border-b border-gray-100 text-xs text-gray-700 leading-relaxed font-sans"
                      dangerouslySetInnerHTML={{ __html: getEmMockupPreview().html }}
                    />

                    {/* Footer */}
                    <div className="text-center py-6 text-[8px] text-gray-400">
                      <p>© 2026 ZEENVARO. All rights reserved.</p>
                      <p className="mt-1">Unsubscribe | View in browser</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'status' && (
            <motion.div
              key="status"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              {/* Rules Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[
                  { title: 'Checkout Complete', desc: 'Sets status = pending, payment_status = pending (COD), and syncs client record. Auto-triggers Checkout Confirmation WhatsApp & Email.' },
                  { title: 'Payment Confirmed', desc: 'Triggered when order.payment_status = paid. Automatically updates order status to confirmed and shipping status to preparing. Triggers Payment Confirmation Email.' },
                  { title: 'Tracking Added', desc: 'Triggered when tracking number is inserted. Sets shipping_status = shipped. Triggers Shipping details notification via WhatsApp and Email.' },
                  { title: 'Package Delivered', desc: 'Triggered when shipping status is set to delivered. Sets status = delivered and payment_status = paid (completing COD orders). Triggers Delivered Follow-up.' },
                  { title: 'Order Cancelled', desc: 'Triggered when status is set to cancelled. Stops all upcoming automated workflow reminders and abandoned cart recovery scripts.' }
                ].map((rule, idx) => (
                  <Card key={idx} className={`${styles.glassCard} p-6 space-y-2 border-l-4 border-l-primary`}>
                    <h3 className="font-heading font-bold text-primary">{rule.title}</h3>
                    <p className="text-xs text-muted leading-relaxed font-medium">{rule.desc}</p>
                  </Card>
                ))}
              </div>

              {/* Status Change History Table */}
              <Card className={`${styles.glassCard} p-8 space-y-6`}>
                <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
                  <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                    <ClipboardList size={22} />
                  </div>
                  <div>
                    <h2 className="font-heading text-lg font-bold text-primary">Live Status Change Audits</h2>
                    <p className="text-[10px] text-muted font-bold uppercase tracking-widest">Auditing transitions and triggers</p>
                  </div>
                </div>

                {loadingStatusHistory ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  </div>
                ) : statusHistory.length === 0 ? (
                  <div className="text-center py-12 text-muted text-xs font-bold uppercase tracking-wider">
                    No status history logs found.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-gray-100">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Order ID</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Old Status</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">New Status</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Operator</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Note</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody>
                        {statusHistory.map((item) => (
                          <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50 text-xs font-semibold text-gray-700">
                            <td className="p-4 font-mono font-bold text-primary">
                              #{item.order_id?.slice(0, 8).toUpperCase()}
                            </td>
                            <td className="p-4">
                              <span className="px-2 py-1 bg-gray-100 text-[10px] text-gray-600 rounded-md font-bold uppercase">
                                {item.previous_status || 'none'}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className="px-2 py-1 bg-primary/10 text-[10px] text-primary rounded-md font-bold uppercase">
                                {item.new_status}
                              </span>
                            </td>
                            <td className="p-4 text-[11px] font-bold">
                              {item.changed_by || 'system'}
                            </td>
                            <td className="p-4 text-muted leading-relaxed font-medium">
                              {item.note}
                            </td>
                            <td className="p-4 text-muted font-medium text-[11px]">
                              {new Date(item.created_at).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </motion.div>
          )}

          {activeTab === 'segments' && (
            <motion.div
              key="segments"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 xl:grid-cols-3 gap-8"
            >
              {/* Distribution Stats */}
              <div className="xl:col-span-2 space-y-8">
                <Card className={`${styles.glassCard} p-8 space-y-6`}>
                  <div className="flex items-center gap-3 border-b border-gray-50 pb-4">
                    <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                      <Users size={22} />
                    </div>
                    <div>
                      <h2 className="font-heading text-lg font-bold text-primary">Active Customer Segments</h2>
                      <p className="text-[10px] text-muted font-bold uppercase tracking-widest">Real-time segmentation breakdown</p>
                    </div>
                  </div>

                  {loadingSegments ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    </div>
                  ) : segmentStats.length === 0 ? (
                    <div className="text-center py-12 text-muted text-xs font-bold uppercase tracking-wider">
                      No active segments calculated.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {segmentStats.map((stat, idx) => (
                        <div key={idx} className="p-6 border border-gray-50 bg-gray-50/20 rounded-2xl flex items-center justify-between">
                          <div>
                            <h4 className="font-heading font-bold text-primary text-sm">{stat.segment}</h4>
                            <p className="text-[10px] text-muted uppercase font-bold tracking-widest mt-1">Classification Tag</p>
                          </div>
                          <span className="w-10 h-10 bg-primary text-white rounded-full font-bold flex items-center justify-center text-xs shadow-md">
                            {stat.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>

              {/* Rules description Card */}
              <Card className={`${styles.glassCard} p-8 space-y-6 self-start`}>
                <h3 className="font-heading font-bold text-primary text-lg border-b border-gray-50 pb-4">Classification Rules</h3>
                <ul className="space-y-4 text-xs font-medium text-muted leading-relaxed">
                  <li className="flex gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full shrink-0 mt-1.5" />
                    <div>
                      <strong className="text-primary">VIP Customer</strong>: Customer with total spent ≥ 1,000 MAD or ≥ 4 total orders.
                    </div>
                  </li>
                  <li className="flex gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full shrink-0 mt-1.5" />
                    <div>
                      <strong className="text-primary">High Value Customer</strong>: Customers whose order value average is ≥ 300 MAD.
                    </div>
                  </li>
                  <li className="flex gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full shrink-0 mt-1.5" />
                    <div>
                      <strong className="text-primary">At Risk / Inactive</strong>: Customers with no order in the last 60 days (At Risk) or 90 days (Inactive).
                    </div>
                  </li>
                  <li className="flex gap-2">
                    <span className="w-1.5 h-1.5 bg-accent rounded-full shrink-0 mt-1.5" />
                    <div>
                      <strong className="text-primary">Payment Types</strong>: Classification tags like "COD Client" or "Prepaid Client".
                    </div>
                  </li>
                </ul>
              </Card>
            </motion.div>
          )}

          {activeTab === 'logs' && (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Search & Filters */}
              <Card className={`${styles.glassCard} p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-center`}>
                <div className="md:col-span-2 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    placeholder="Search logs by Order ID, message details..."
                    className="pl-11 rounded-2xl bg-gray-50/50 border-gray-100"
                  />
                </div>

                <div>
                  <select
                    value={logTypeFilter}
                    onChange={(e) => setLogTypeFilter(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-4 py-3.5 text-xs font-bold text-primary uppercase tracking-widest focus:outline-none focus:border-primary transition-all duration-300"
                  >
                    <option value="all">All Types</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="status">Status</option>
                    <option value="segmentation">Segmentation</option>
                  </select>
                </div>

                <div>
                  <select
                    value={logStatusFilter}
                    onChange={(e) => setLogStatusFilter(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-4 py-3.5 text-xs font-bold text-primary uppercase tracking-widest focus:outline-none focus:border-primary transition-all duration-300"
                  >
                    <option value="all">All Statuses</option>
                    <option value="success">Success</option>
                    <option value="failed">Failed</option>
                    <option value="skipped">Skipped</option>
                  </select>
                </div>
              </Card>

              {/* Logs Table */}
              <Card className={`${styles.glassCard} p-8 space-y-6`}>
                <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                  <h3 className="font-heading text-lg font-bold text-primary">Execution Audit Log</h3>
                  <button 
                    onClick={fetchLogs}
                    className="p-2 hover:bg-gray-50 rounded-xl transition-all duration-300 text-muted hover:text-primary"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>

                {loadingLogs ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                  </div>
                ) : filteredLogs.length === 0 ? (
                  <div className="text-center py-12 text-muted text-xs font-bold uppercase tracking-wider">
                    No matching logs found.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-gray-100">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Type</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Order ID</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Status</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Details</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider">Timestamp</th>
                          <th className="p-4 text-[10px] font-bold text-muted uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredLogs.map((log) => (
                          <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50/50 text-xs font-semibold text-gray-700">
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase flex items-center gap-1.5 w-fit ${
                                log.type === 'whatsapp' ? 'bg-emerald-50 text-emerald-600' :
                                log.type === 'email' ? 'bg-blue-50 text-blue-600' :
                                log.type === 'status' ? 'bg-purple-50 text-purple-600' :
                                'bg-orange-50 text-orange-600'
                              }`}>
                                {log.type === 'whatsapp' ? <MessageCircle size={10} /> : <Mail size={10} />}
                                {log.type}
                              </span>
                            </td>
                            <td className="p-4 font-mono font-bold text-primary">
                              {log.order_id ? `#${log.order_id.slice(0, 8).toUpperCase()}` : '-'}
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase ${
                                log.status === 'success' ? 'bg-emerald-500/10 text-emerald-600' :
                                log.status === 'failed' ? 'bg-red-500/10 text-red-600' :
                                'bg-gray-500/10 text-gray-500'
                              }`}>
                                {log.status}
                              </span>
                            </td>
                            <td className="p-4 max-w-sm">
                              <p className="truncate font-medium text-gray-800">{log.message}</p>
                              {log.error && (
                                <p className="text-[10px] text-red-500 font-mono mt-0.5 truncate">{log.error}</p>
                              )}
                            </td>
                            <td className="p-4 text-muted font-medium text-[11px]">
                              {new Date(log.created_at).toLocaleString()}
                            </td>
                            <td className="p-4 text-right">
                              {(log.type === 'whatsapp' || log.type === 'email') && (
                                <button
                                  onClick={() => handleRetryLog(log)}
                                  disabled={retryingLogId === log.id}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-50 hover:bg-primary hover:text-white rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all duration-300 text-muted disabled:opacity-50"
                                >
                                  {retryingLogId === log.id ? <Loader2 size={10} className="animate-spin" /> : <Play size={10} />}
                                  Resend
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
