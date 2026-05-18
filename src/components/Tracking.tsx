'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function Tracking() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // track pageview
    if (typeof window !== 'undefined' && (window as any).fbq) {
      (window as any).fbq('track', 'PageView');
    }
    if (typeof window !== 'undefined' && (window as any).gtag) {
       (window as any).gtag('config', process.env.NEXT_PUBLIC_GA_ID || 'G-XXXXXXXXXX', {
         page_path: pathname,
       });
    }
  }, [pathname, searchParams]);

  return null;
}

export const trackEvent = (eventName: string, params?: any) => {
  if (typeof window !== 'undefined') {
    if ((window as any).fbq) {
      (window as any).fbq('track', eventName, params);
    }
    if ((window as any).gtag) {
      (window as any).gtag('event', eventName, params);
    }
  }
};
