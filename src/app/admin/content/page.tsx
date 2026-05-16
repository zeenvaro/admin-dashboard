'use client';

import { useEffect, useState, useMemo } from 'react';
import { getContent, updateContent } from '@/lib/db';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { toast } from 'react-hot-toast';
import { 
  Save, Globe, Layout, Type, HelpCircle, 
  AlertCircle, Sparkles, MessageSquare, Info,
  Search, Filter, CheckCircle2, RefreshCw, Eye
} from 'lucide-react';

type Locale = 'en' | 'fr' | 'ar';

export default function AdminContentPage() {
  const [content, setContent] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeLang, setActiveLang] = useState<Locale>('en');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'home' | 'products' | 'common'>('all');

  useEffect(() => {
    async function load() {
      try {
        const data = await getContent();
        setContent(data || {});
      } catch (error) {
        toast.error('Failed to load content');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleChange = (key: string, value: string) => {
    setContent(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateContent(content);
      toast.success('All changes saved and live!');
    } catch (error) {
      toast.error('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const sections = [
    {
      id: 'topbar',
      tab: 'common',
      title: 'Announcement Bar',
      description: 'The rotating messages at the very top of the site.',
      icon: <AlertCircle size={20} />,
      fields: [
        { key: 'topbar_message', label: 'Primary Announcement', type: 'text' },
        { key: 'topbar_free_shipping', label: 'Free Shipping Message', type: 'text' },
        { key: 'topbar_promo', label: 'Promotion Text', type: 'text' },
      ]
    },
    {
      id: 'hero',
      tab: 'home',
      title: 'Hero Section',
      description: 'The first impression on the homepage.',
      icon: <Layout size={20} />,
      fields: [
        { key: 'hero_headline', label: 'Main Headline', type: 'textarea' },
        { key: 'hero_subheadline', label: 'Sub-headline / Description', type: 'textarea' },
        { key: 'hero_cta_text', label: 'Primary CTA Button', type: 'text' },
      ]
    },
    {
      id: 'trust',
      tab: 'common',
      title: 'Trust & Badges',
      description: 'Small trust indicators shown across the site.',
      icon: <CheckCircle2 size={20} />,
      fields: [
        { key: 'trust_1', label: 'Natural/Organic Badge', type: 'text' },
        { key: 'trust_2', label: 'Moroccan Quality Badge', type: 'text' },
        { key: 'trust_3', label: 'Secure Payment Badge', type: 'text' },
      ]
    },
    {
      id: 'benefits',
      tab: 'home',
      title: 'Benefits & Features',
      description: 'Detailed benefits of the Zeenvaro ritual.',
      icon: <Sparkles size={20} />,
      fields: [
        { key: 'benefits_title', label: 'Section Title', type: 'text' },
        { key: 'benefit_1_title', label: 'Benefit 1 Headline', type: 'text' },
        { key: 'benefit_1_desc', label: 'Benefit 1 Description', type: 'textarea' },
        { key: 'benefit_2_title', label: 'Benefit 2 Headline', type: 'text' },
        { key: 'benefit_2_desc', label: 'Benefit 2 Description', type: 'textarea' },
      ]
    },
    {
      id: 'faq',
      tab: 'common',
      title: 'FAQ Section',
      description: 'Helpful answers for your customers.',
      icon: <HelpCircle size={20} />,
      fields: [
        { key: 'faq_title', label: 'FAQ Headline', type: 'text' },
        { key: 'faq_subtitle', label: 'FAQ Sub-headline', type: 'textarea' },
      ]
    },
    {
      id: 'footer',
      tab: 'common',
      title: 'Footer Content',
      description: 'Company information and social hooks.',
      icon: <Globe size={20} />,
      fields: [
        { key: 'footer_about', label: 'About Company Short', type: 'textarea' },
        { key: 'cta_headline', label: 'Final Footer CTA Headline', type: 'text' },
      ]
    }
  ];

  const filteredSections = useMemo(() => {
    return sections.filter(s => {
      const matchesTab = activeTab === 'all' || s.tab === activeTab;
      const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           s.fields.some(f => f.label.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesTab && matchesSearch;
    });
  }, [activeTab, searchQuery]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <RefreshCw className="animate-spin text-primary" size={40} />
        <p className="text-muted font-bold tracking-widest uppercase text-sm">Synchronizing Content Library...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 bg-white p-8 rounded-[40px] shadow-sm border border-gray-100">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary text-white rounded-2xl shadow-lg shadow-primary/20">
              <Type size={24} />
            </div>
            <h1 className="text-4xl font-heading font-bold text-dark tracking-tight">Content Master</h1>
          </div>
          <p className="text-muted text-lg max-w-xl">
            Architect your brand voice. Manage headlines, descriptions, and multilingual rituals from one central command.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            className="rounded-full px-6 border-gray-200 text-dark hover:bg-gray-50 h-12"
            onClick={() => window.open(`/${activeLang}`, '_blank')}
          >
            <Eye size={18} className="mr-2" /> Live Preview
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={saving} 
            className="rounded-full px-8 bg-[#0F3D2E] text-[#F5EDE4] h-12 shadow-xl shadow-[#0F3D2E]/20 hover:scale-105 transition-all group"
          >
            {saving ? <RefreshCw className="animate-spin mr-2" size={18} /> : <Save size={18} className="mr-2 group-hover:rotate-12 transition-transform" />}
            Save All Changes
          </Button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
        {/* Tabs */}
        <div className="flex gap-1 p-1.5 bg-gray-100 rounded-[24px] w-full lg:w-fit overflow-x-auto no-scrollbar">
          {(['all', 'home', 'products', 'common'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-[0.15em] transition-all whitespace-nowrap ${
                activeTab === tab 
                  ? 'bg-white text-[#0F3D2E] shadow-md scale-105' 
                  : 'text-muted hover:text-dark hover:bg-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Language & Search */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-fit">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
            <input 
              type="text"
              placeholder="Filter keys..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-full text-sm focus:border-primary outline-none transition-all shadow-sm"
            />
          </div>

          <div className="flex gap-1 p-1 bg-[#0F3D2E] rounded-full shadow-lg">
            {(['en', 'fr', 'ar'] as const).map(lang => (
              <button
                key={lang}
                onClick={() => setActiveLang(lang)}
                className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeLang === lang 
                    ? 'bg-[#C7A86B] text-[#0F3D2E] shadow-inner' 
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Sections */}
      <div className="grid md:grid-cols-2 gap-8" dir={activeLang === 'ar' ? 'rtl' : 'ltr'}>
        {filteredSections.map(section => (
          <Card key={section.id} className="group relative p-0 border-none shadow-[0_20px_50px_rgba(0,0,0,0.04)] bg-white rounded-[40px] overflow-hidden hover:shadow-[0_30px_60px_rgba(15,61,46,0.08)] transition-all duration-500">
            <div className="p-8 space-y-6">
              <div className="flex items-start justify-between border-b border-gray-100 pb-6">
                <div className="flex items-center gap-4">
                  <div className="p-3.5 bg-primary/5 text-primary rounded-[20px] group-hover:bg-primary group-hover:text-white transition-all duration-500">
                    {section.icon}
                  </div>
                  <div>
                    <h2 className="text-xl font-heading font-bold text-dark">{section.title}</h2>
                    <p className="text-xs text-muted font-medium mt-0.5">{section.description}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                {section.fields.map(field => {
                  const key = `${field.key}_${activeLang}`;
                  return (
                    <div key={key} className="space-y-2 group/field">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-black text-dark uppercase tracking-[0.18em] opacity-60 group-hover/field:opacity-100 transition-opacity">
                          {field.label}
                        </label>
                        <span className="text-[9px] font-mono text-muted uppercase px-2 py-0.5 bg-gray-50 rounded italic">
                          {field.key}
                        </span>
                      </div>
                      
                      {field.type === 'textarea' ? (
                        <textarea 
                          value={content[key] || ''}
                          onChange={e => handleChange(key, e.target.value)}
                          className="w-full h-32 rounded-2xl border border-gray-100 bg-gray-50/30 p-4 text-sm focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all resize-none shadow-inner"
                          placeholder={`Enter ${field.label.toLowerCase()} in ${activeLang === 'ar' ? 'Arabic' : activeLang === 'fr' ? 'French' : 'English'}...`}
                        />
                      ) : (
                        <input 
                          type="text"
                          value={content[key] || ''}
                          onChange={e => handleChange(key, e.target.value)}
                          className="w-full h-14 rounded-2xl border border-gray-100 bg-gray-50/30 px-4 text-sm focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/5 outline-none transition-all shadow-inner"
                          placeholder={`Enter ${field.label.toLowerCase()}...`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>
        ))}

        {filteredSections.length === 0 && (
          <div className="col-span-full py-32 text-center bg-white rounded-[40px] border-2 border-dashed border-gray-100">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="text-gray-300" size={32} />
            </div>
            <h3 className="text-xl font-bold text-dark">No matching sections found</h3>
            <p className="text-muted mt-2">Try adjusting your search or tab filters.</p>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-8 bg-primary/5 rounded-[40px] border border-primary/10 flex flex-col md:flex-row items-center gap-6 justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm">
            <Info size={24} />
          </div>
          <div className="text-center md:text-left">
            <p className="text-sm font-bold text-dark">SEO & Performance Tip</p>
            <p className="text-xs text-muted">Headlines should contain your primary keywords to improve search engine rankings.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-primary bg-white px-4 py-2 rounded-full shadow-sm">
          <Globe size={12} /> Live Sync Active
        </div>
      </div>
    </div>
  );
}
