'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { ShoppingCart, Menu } from 'lucide-react';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import MobileMenu from './MobileMenu';
import { useAppSettings } from '@/context/SettingsContext';
import { useCart } from '@/context/CartContext';

export default function Header() {
  const t = useTranslations('common');
  const settings = useAppSettings();
  const { totalItems } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: t('home'), href: '/' },
    { label: t('shop'), href: '/products' },
    { label: t('bundles'), href: '/products' },
    { label: t('track_order'), href: '/track-order' },
    { label: t('about'), href: '/about' },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ease-out ${
          isScrolled
            ? 'bg-[#F5EDE4]/95 backdrop-blur-2xl shadow-sm border-b border-[#E8E2DC] py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="container-custom flex items-center justify-between gap-4">

          {/* Mobile: Hamburger */}
          <div className="flex-1 flex lg:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="w-10 h-10 flex items-center justify-center text-[#0F3D2E] hover:bg-[#0F3D2E]/5 rounded-xl transition-colors"
              aria-label={t('open_menu')}
            >
              <Menu size={22} strokeWidth={1.5} />
            </button>
          </div>

          {/* Desktop Nav — Left */}
          <div className="hidden lg:flex items-center gap-8 flex-1">
            {navLinks.slice(0, 2).map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1F1F1F]/70 hover:text-[#0F3D2E] transition-colors duration-300 relative group"
              >
                {link.label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-[#C7A86B] group-hover:w-full transition-all duration-400" />
              </Link>
            ))}
          </div>

          {/* Center: Logo */}
          <div className="flex justify-center shrink-0">
            <Link href="/" className="group transition-all duration-300">
              {settings.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={settings.store_name || 'ZEENVARO'}
                  className={`w-auto transition-all duration-500 ${isScrolled ? 'h-7' : 'h-9'}`}
                />
              ) : (
                <span
                  className={`font-heading font-bold tracking-[-0.04em] text-[#0F3D2E] transition-all duration-500 ${
                    isScrolled ? 'text-xl' : 'text-2xl md:text-3xl'
                  }`}
                >
                  {settings.store_name || 'ZEENVARO'}
                </span>
              )}
            </Link>
          </div>

          {/* Desktop Nav — Right */}
          <div className="hidden lg:flex items-center gap-8 flex-1 justify-end">
            {navLinks.slice(2).map((link) => (
              <Link
                key={link.href + link.label}
                href={link.href}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1F1F1F]/70 hover:text-[#0F3D2E] transition-colors duration-300 relative group"
              >
                {link.label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-[#C7A86B] group-hover:w-full transition-all duration-400" />
              </Link>
            ))}

            <LanguageSwitcher />

            {/* Cart */}
            <Link
              href="/cart"
              className="relative w-10 h-10 flex items-center justify-center text-[#0F3D2E] hover:bg-[#0F3D2E]/5 rounded-xl transition-colors"
              aria-label={t('cart')}
            >
              <ShoppingCart size={20} strokeWidth={1.5} />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#C7A86B] text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          {/* Mobile: Language Switcher + Cart Icon */}
          <div className="flex lg:hidden items-center gap-1 flex-1 justify-end">
            <LanguageSwitcher />
            <Link
              href="/cart"
              className="relative w-10 h-10 flex items-center justify-center text-[#0F3D2E] hover:bg-[#0F3D2E]/5 rounded-xl transition-colors"
              aria-label={t('cart')}
            >
              <ShoppingCart size={20} strokeWidth={1.5} />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#C7A86B] text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </>
  );
}
