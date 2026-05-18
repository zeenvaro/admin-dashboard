'use client';

import { useLocale, useTranslations } from 'next-intl';
import { ChevronDown, Check, Languages } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

const languages = [
  { code: 'ar', name: 'العربية', flag: '🇲🇦', label: 'AR', dir: 'rtl' },
  { code: 'fr', name: 'Français', flag: '🇫🇷', label: 'FR', dir: 'ltr' },
  { code: 'en', name: 'English', flag: '🇬🇧', label: 'EN', dir: 'ltr' }
];

export default function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Inject shimmer keyframe once on mount
  useEffect(() => {
    if (document.getElementById('lang-shimmer-style')) return;
    const style = document.createElement('style');
    style.id = 'lang-shimmer-style';
    style.textContent = `@keyframes shimmer { 0% { left: -100%; } 100% { left: 100%; } }`;
    document.head.appendChild(style);
  }, []);

  const switchLanguage = (newLocale: string) => {
    if (newLocale === locale) {
      setIsOpen(false);
      return;
    }
    // Build the new path by replacing the locale segment reliably
    const currentPath = window.location.pathname;
    const segments = currentPath.split('/');
    // segments[1] is the current locale (e.g. 'ar', 'fr', 'en')
    const knownLocales = ['ar', 'fr', 'en'];
    if (knownLocales.includes(segments[1])) {
      segments[1] = newLocale;
    } else {
      segments.splice(1, 0, newLocale);
    }
    const newPath = segments.join('/');
    setIsOpen(false);
    router.push(newPath);
  };

  const currentLanguage = languages.find((l) => l.code === locale) || languages[0];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Premium Pill Trigger */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`group relative flex items-center gap-3 pl-3 pr-4 py-2.5 rounded-full transition-all duration-500 ease-out border shadow-sm ${
          isOpen 
            ? 'bg-[#0F3D2E] border-[#0F3D2E] text-white shadow-[#0F3D2E]/20 shadow-lg' 
            : 'bg-white/80 backdrop-blur-md border-[#E8E2DC] text-[#1F1F1F] hover:border-[#0F3D2E]/30 hover:bg-white'
        }`}
        aria-label="Toggle Language Selection"
      >
        {/* Animated Icon Container */}
        <div className={`flex items-center justify-center w-6 h-6 rounded-full transition-all duration-500 ${
          isOpen ? 'bg-white/20' : 'bg-[#0F3D2E]/5 group-hover:bg-[#0F3D2E] group-hover:text-white'
        }`}>
          <Languages size={13} strokeWidth={2.5} className={isOpen ? 'text-white' : ''} />
        </div>

        {/* Current Locale Label */}
        <span className="text-[10px] font-bold tracking-[0.2em] uppercase">
          {currentLanguage.label}
        </span>

        {/* Directional Chevron */}
        <ChevronDown 
          size={12} 
          strokeWidth={3}
          className={`transition-all duration-500 ease-in-out ${
            isOpen ? 'rotate-180 text-white' : 'text-[#C7A86B] group-hover:text-[#0F3D2E]'
          }`} 
        />
        
        {/* Subtle Shimmer Effect */}
        <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
          <div className={`absolute top-0 -left-[100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-25deg] ${isOpen ? 'animate-[shimmer_2s_infinite]' : ''}`} />
        </div>
      </motion.button>

      {/* Elegant Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.95, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 10, scale: 0.95, filter: 'blur(10px)' }}
            transition={{ 
              type: 'spring', 
              damping: 25, 
              stiffness: 400,
              opacity: { duration: 0.2 }
            }}
            className="absolute top-full mt-4 right-0 lg:right-auto lg:left-0 min-w-[220px] origin-top-right lg:origin-top-left z-50"
          >
            {/* Glass Container */}
            <div className="relative bg-white/95 backdrop-blur-3xl rounded-[32px] border border-white/60 shadow-[0_25px_60px_-15px_rgba(15,61,46,0.15)] overflow-hidden p-2.5">
              
              {/* Header Label */}
              <div className="px-4 pt-3 pb-2">
                <p className="text-[9px] font-black text-[#9A9A9A] uppercase tracking-[0.25em]">Choose Language</p>
              </div>

              <div className="space-y-1.5">
                {languages.map((lang) => {
                  const isActive = locale === lang.code;
                  return (
                    <button
                      key={lang.code}
                      onClick={() => switchLanguage(lang.code)}
                      className={`relative w-full group flex items-center justify-between px-4 py-4 rounded-[22px] transition-all duration-500 ${
                        isActive 
                          ? 'bg-[#0F3D2E] text-white shadow-md shadow-[#0F3D2E]/10' 
                          : 'hover:bg-[#F5EDE4]/50 text-[#1F1F1F] hover:text-[#0F3D2E]'
                      }`}
                      dir={lang.dir as "rtl" | "ltr"}
                    >
                      <div className="flex items-center gap-3.5">
                        {/* Flag Orb */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg shadow-sm border ${
                          isActive ? 'bg-white/10 border-white/20' : 'bg-white border-[#E8E2DC]'
                        }`}>
                          {lang.flag}
                        </div>
                        
                        <div className="flex flex-col items-start gap-0.5">
                          <span className={`text-[13px] font-bold tracking-tight ${isActive ? 'text-white' : 'text-[#1F1F1F]'}`}>
                            {lang.name}
                          </span>
                          {!isActive && (
                            <span className="text-[9px] font-medium text-[#6B6B6B] uppercase tracking-wider opacity-60">
                              {lang.label}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Active Indicator */}
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="w-5 h-5 rounded-full bg-[#C7A86B] flex items-center justify-center shadow-inner"
                        >
                          <Check size={10} className="text-[#0F3D2E]" strokeWidth={4} />
                        </motion.div>
                      )}
                      
                      {/* Hover Pill Background */}
                      {!isActive && (
                        <div className="absolute inset-0 bg-[#0F3D2E]/5 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out rounded-[22px] -z-10" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Bottom Decoration */}
              <div className="mt-2 px-4 py-3 bg-[#0F3D2E]/5 rounded-[22px] flex items-center justify-center gap-2">
                <div className="w-1 h-1 rounded-full bg-[#C7A86B]" />
                <span className="text-[8px] font-bold text-[#0F3D2E]/40 uppercase tracking-[0.3em]">Zeenvaro Premium</span>
                <div className="w-1 h-1 rounded-full bg-[#C7A86B]" />
              </div>
            </div>

            {/* Pointer / Tip */}
            <div className="absolute -top-1.5 right-6 lg:right-auto lg:left-6 w-3 h-3 bg-white rotate-45 border-t border-l border-white/60 -z-10" />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
