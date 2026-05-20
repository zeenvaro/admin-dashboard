'use client';

import { useEffect, useRef } from 'react';
import { trackTraffic } from '@/lib/db';

function generateId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export default function TrafficTracker() {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;

    try {
      // Get or create Visitor ID
      let visitorId = localStorage.getItem('znv_visitor_id');
      if (!visitorId) {
        visitorId = generateId();
        localStorage.setItem('znv_visitor_id', visitorId);
      }

      // Get or create Session ID
      let sessionId = sessionStorage.getItem('znv_session_id');
      if (!sessionId) {
        sessionId = generateId();
        sessionStorage.setItem('znv_session_id', sessionId);
        
        // Only track if it's a new session!
        const params = new URLSearchParams(window.location.search);
        const utmSource = params.get('utm_source');
        const utmMedium = params.get('utm_medium');
        const utmCampaign = params.get('utm_campaign');
        const utmContent = params.get('utm_content');
        const utmTerm = params.get('utm_term');
        const referrer = document.referrer;
        const landingPage = window.location.href;
        
        const isMobile = /Mobi|Android/i.test(navigator.userAgent);
        const device = isMobile ? 'Mobile' : 'Desktop';

        // Fire and forget
        trackTraffic({
          session_id: sessionId,
          visitor_id: visitorId,
          utm_source: utmSource,
          utm_medium: utmMedium,
          utm_campaign: utmCampaign,
          utm_content: utmContent,
          utm_term: utmTerm,
          referrer: referrer || null,
          landing_page: landingPage,
          current_page: landingPage,
          device: device,
          browser: navigator.userAgent.substring(0, 200)
        });
      }
    } catch (e) {
      console.error('Failed to run traffic tracker', e);
    }
  }, []);

  return null;
}
