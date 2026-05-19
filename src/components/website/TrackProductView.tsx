'use client';

import { useEffect } from 'react';
import { trackEvent } from '@/components/Tracking';

export default function TrackProductView({ product }: { product: any }) {
  useEffect(() => {
    if (product) {
      trackEvent('ViewContent', {
        content_name: product.name_en || product.name,
        content_ids: [product.id || product.slug],
        content_type: 'product',
        value: product.price,
        currency: 'MAD'
      });
    }
  }, [product]);

  return null;
}
