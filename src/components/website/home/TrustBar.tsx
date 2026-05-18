'use client';

import { useTranslations } from 'next-intl';
import { Truck, Leaf, ShieldCheck, RefreshCw } from 'lucide-react';

const trustItems = [
  { icon: Truck, label: 'trust.fast_delivery' },
  { icon: Leaf, label: 'trust.premium_blends' },
  { icon: RefreshCw, label: 'trust.simple_routine' },
  { icon: ShieldCheck, label: 'trust.secure_checkout' },
];

export default function TrustBar() {
  const t = useTranslations('home');

  return (
    <div className="bg-white border-y border-[#E8E2DC]">
      <div className="container-custom py-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-0 md:divide-x md:divide-[#E8E2DC]">
          {trustItems.map(({ icon: Icon, label }, i) => (
            <div
              key={i}
              className="flex items-center justify-center gap-2.5 px-4 py-2 group"
            >
              <div className="w-8 h-8 rounded-lg bg-[#0F3D2E]/5 flex items-center justify-center shrink-0 group-hover:bg-[#C7A86B]/10 transition-colors duration-300">
                <Icon size={15} className="text-[#0F3D2E] group-hover:text-[#C7A86B] transition-colors duration-300" strokeWidth={1.75} />
              </div>
              <span className="text-[11px] font-semibold text-[#1F1F1F]/70 uppercase tracking-[0.12em] leading-tight">
                {t(label)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
