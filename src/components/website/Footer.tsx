'use client';

import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { Instagram, Facebook, MessageCircle, Send, MapPin, Mail } from 'lucide-react';
import { useAppContent } from '@/context/ContentContext';
import { useAppSettings } from '@/context/SettingsContext';
import { useState } from 'react';

export default function Footer() {
  const t = useTranslations('common');
  const year = new Date().getFullYear();
  const locale = useLocale();
  const content = useAppContent();
  const settings = useAppSettings();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) setSubscribed(true);
  };

  const shopLinks = [
    { label: t('home'), href: '/' },
    { label: t('shop'), href: '/products' },
    { label: t('bundles'), href: '/products' },
    { label: t('best_sellers'), href: '/products' },
  ];

  const infoLinks = [
    { label: t('about'), href: '/about' },
    { label: t('contact'), href: '/contact' },
    { label: t('shipping_policy'), href: '/shipping' },
    { label: t('returns'), href: '/returns' },
  ];

  const legalLinks = [
    { label: t('privacy_policy'), href: '/privacy-policy' },
    { label: t('terms'), href: '/terms' },
    { label: t('data_deletion'), href: '/data-deletion' },
  ];

  return (
    <footer className="bg-[#0F3D2E] text-[#F5EDE4]">
      {/* Main footer content */}
      <div className="container-custom pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 mb-14">

          {/* Brand */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-block">
              <span className="font-heading font-bold text-3xl tracking-tight text-[#F5EDE4]">
                {settings.store_name || 'ZEENVARO'}
              </span>
            </Link>
            <p className="text-[#F5EDE4]/55 text-sm leading-relaxed max-w-xs">
              {content[`footer_about_${locale}`] || t('description')}
            </p>

            {/* Contact */}
            <div className="space-y-2.5">
              {settings.contact_email && (
                <div className="flex items-center gap-2.5 text-[#F5EDE4]/50">
                  <Mail size={13} strokeWidth={1.75} />
                  <a href={`mailto:${settings.contact_email}`} className="text-[12px] hover:text-[#C7A86B] transition-colors">
                    {settings.contact_email}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-2.5 text-[#F5EDE4]/50">
                <MapPin size={13} strokeWidth={1.75} />
                <span className="text-[12px]">{t('morocco')}</span>
              </div>
            </div>

            {/* Socials */}
            <div className="flex items-center gap-3">
              {settings.social_instagram && (
                <a href={settings.social_instagram} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl border border-white/15 flex items-center justify-center text-[#F5EDE4]/50 hover:text-[#F5EDE4] hover:border-white/30 hover:bg-white/5 transition-all duration-300">
                  <Instagram size={15} strokeWidth={1.75} />
                </a>
              )}
              {settings.social_facebook && (
                <a href={settings.social_facebook} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl border border-white/15 flex items-center justify-center text-[#F5EDE4]/50 hover:text-[#F5EDE4] hover:border-white/30 hover:bg-white/5 transition-all duration-300">
                  <Facebook size={15} strokeWidth={1.75} />
                </a>
              )}
              {settings.whatsapp_number && (
                <a href={`https://wa.me/${settings.whatsapp_number}`} target="_blank" rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl border border-white/15 flex items-center justify-center text-[#F5EDE4]/50 hover:text-[#F5EDE4] hover:border-white/30 hover:bg-white/5 transition-all duration-300">
                  <MessageCircle size={15} strokeWidth={1.75} />
                </a>
              )}
            </div>
          </div>

          {/* Shop links */}
          <div className="lg:col-span-2">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F5EDE4]/40 mb-6">{t('shop')}</h4>
            <ul className="space-y-3">
              {shopLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="text-[13px] text-[#F5EDE4]/60 hover:text-[#C7A86B] transition-colors font-medium">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info links */}
          <div className="lg:col-span-2">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F5EDE4]/40 mb-6">{t('contact')}</h4>
            <ul className="space-y-3">
              {infoLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="text-[13px] text-[#F5EDE4]/60 hover:text-[#C7A86B] transition-colors font-medium">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4 space-y-6">
            <div>
            <div>
              <h4 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F5EDE4]/40 mb-1">{t('newsletter_title')}</h4>
              <p className="text-[13px] text-[#F5EDE4]/50 leading-relaxed mt-2">
                {t('newsletter_desc')}
              </p>
            </div>
            </div>
            {subscribed ? (
              <div className="bg-white/10 border border-white/15 rounded-2xl px-5 py-4 text-[13px] text-[#C7A86B] font-semibold text-center">
                {t('newsletter_success')}
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('newsletter_placeholder')}
                  className="w-full h-12 bg-white/8 border border-white/15 rounded-2xl px-5 pr-14 text-[13px] text-[#F5EDE4] placeholder:text-[#F5EDE4]/30 focus:outline-none focus:border-[#C7A86B]/60 transition-colors"
                  required
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-[#C7A86B] rounded-xl flex items-center justify-center hover:bg-[#D4B97D] transition-colors text-[#0F3D2E]"
                >
                  <Send size={14} />
                </button>
              </form>
            )}

            {/* Certifications */}
            <div className="flex flex-wrap gap-2">
              {[t('lab_tested'), t('natural'), t('halal')].map((cert) => (
                <span key={cert} className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#F5EDE4]/40 border border-white/15 rounded-full px-3 py-1">
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[11px] text-[#F5EDE4]/35 font-medium">
            © {year} {settings.store_name || 'ZEENVARO'}. {t('all_rights_reserved')}
          </p>
          <div className="flex items-center gap-5">
            {legalLinks.map((link) => (
              <Link key={link.href} href={link.href} className="text-[10px] text-[#F5EDE4]/30 hover:text-[#F5EDE4]/60 font-medium tracking-wide transition-colors">
                {link.label}
              </Link>
            ))}
          </div>
          {/* Payment icons placeholder */}
          <div className="flex items-center gap-2 opacity-30">
            {['VISA', 'MC', 'COD'].map((p) => (
              <span key={p} className="text-[9px] font-bold border border-white/30 rounded px-2 py-1 text-[#F5EDE4]">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
