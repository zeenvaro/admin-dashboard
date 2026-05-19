'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Script from 'next/script';
import { useAppSettings } from '@/context/SettingsContext';

export default function Tracking() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const settings = useAppSettings();

  const gaId = settings.google_analytics_enabled === 'true' ? (settings.google_analytics_id || process.env.NEXT_PUBLIC_GA_ID) : null;
  const metaId = settings.meta_pixel_enabled === 'true' ? (settings.meta_pixel_id || process.env.NEXT_PUBLIC_META_PIXEL_ID) : null;
  const tiktokId = settings.tiktok_pixel_enabled === 'true' ? (settings.tiktok_pixel_id || process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID) : null;
  const clarityId = settings.clarity_enabled === 'true' ? (settings.clarity_id || process.env.NEXT_PUBLIC_CLARITY_ID) : null;
  const hotjarId = settings.hotjar_enabled === 'true' ? (settings.hotjar_id || process.env.NEXT_PUBLIC_HOTJAR_ID) : null;

  useEffect(() => {
    // track pageview
    if (typeof window !== 'undefined') {
      if ((window as any).fbq && metaId) {
        (window as any).fbq('track', 'PageView');
      }
      if ((window as any).gtag && gaId) {
        (window as any).gtag('config', gaId, {
          page_path: pathname,
        });
      }
      if ((window as any).ttq && tiktokId) {
        (window as any).ttq.page();
      }
    }
  }, [pathname, searchParams, gaId, metaId, tiktokId]);

  return (
    <>
      {/* Google Analytics */}
      {gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}');
            `}
          </Script>
        </>
      )}

      {/* Meta Pixel */}
      {metaId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${metaId}');
          `}
        </Script>
      )}

      {/* TikTok Pixel */}
      {tiktokId && (
        <Script id="tiktok-pixel" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
              ttq.load('${tiktokId}');
            }(window, document, 'ttq');
          `}
        </Script>
      )}

      {/* Microsoft Clarity */}
      {clarityId && (
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${clarityId}");
          `}
        </Script>
      )}

      {/* Hotjar */}
      {hotjarId && (
        <Script id="hotjar" strategy="afterInteractive">
          {`
            (function(h,o,t,j,a,r){
                h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
                h._hjSettings={hjid:${hotjarId},hjsv:6};
                a=o.getElementsByTagName('head')[0];
                r=o.createElement('script');r.async=1;
                r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
                a.appendChild(r);
            })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
          `}
        </Script>
      )}
    </>
  );
}

export const trackEvent = (eventName: string, params?: any) => {
  if (typeof window !== 'undefined') {
    if ((window as any).fbq) {
      (window as any).fbq('track', eventName, params);
    }
    if ((window as any).gtag) {
      (window as any).gtag('event', eventName, params);
    }
    if ((window as any).ttq) {
      (window as any).ttq.track(eventName, params);
    }
  }
};
