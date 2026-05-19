'use client';

import { trackEvent } from '@/components/Tracking';
import { useAppSettings } from '@/context/SettingsContext';

export default function ContactWhatsAppButton({ label }: { label: string }) {
  const settings = useAppSettings();
  const whatsappNumber = settings.whatsapp_number || '212600000000';
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=Hello`;

  const handleClick = () => {
    trackEvent('Lead', { method: 'whatsapp' });
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <button 
      onClick={handleClick}
      className="w-full bg-[#25D366] text-white py-3 rounded-full font-bold mt-2 shadow-md hover:bg-[#128C7E] transition-colors"
    >
      {label}
    </button>
  );
}
