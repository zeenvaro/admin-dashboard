'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState } from 'react';
import { getProducts } from '@/lib/db';
import { motion } from 'framer-motion';
import { ShoppingBag, Star, Package, ArrowRight, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { Link } from '@/i18n/routing';

function ProductCard({ product, locale, index }: { product: any; locale: string; index: number }) {
  const t = useTranslations('home.products');
  const tProd = useTranslations('products');
  const tCommon = useTranslations('common');
  const name = product[`name_${locale}`] || product.name_en || product.name || 'Product';
  const desc = product[`short_description_${locale}`] || product[`short_description_en`] || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.12, duration: 0.65, ease: 'easeOut' }}
    >
      <Link href={`/products/${product.slug}`} className="group block">
        <div className="bg-white rounded-3xl border border-[#E8E2DC] overflow-hidden transition-all duration-500 hover:shadow-[0_20px_60px_rgba(15,61,46,0.12)] hover:-translate-y-1">
          {/* Image */}
          <div className="relative aspect-square bg-[#FAF8F5] overflow-hidden">
            {/* Badge */}
            {product.stock <= 5 && product.stock > 0 && (
              <div className="absolute top-4 left-4 z-10 bg-[#C7A86B] text-[#0F3D2E] text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-1 rounded-full">
                {t('low_stock')}
              </div>
            )}
            {product.stock <= 0 && (
              <div className="absolute top-4 left-4 z-10 bg-[#6B6B6B] text-white text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-1 rounded-full">
                {tProd('out_of_stock')}
              </div>
            )}

            {product.image ? (
              <Image
                src={product.image}
                alt={name}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover scale-100 group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package size={56} className="text-[#E8E2DC]" />
              </div>
            )}

            {/* Quick Add overlay */}
            <div className="absolute inset-x-4 bottom-4 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
              <button
                className="w-full h-11 bg-[#0F3D2E] text-[#F5EDE4] rounded-xl flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] hover:bg-[#1a5c45] transition-colors shadow-lg shadow-[#0F3D2E]/30"
                onClick={(e) => { e.preventDefault(); /* add to cart logic */ }}
              >
                <ShoppingBag size={14} />
                {tProd('quick_add')}
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="p-5">
            {/* Stars */}
            <div className="flex items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={10} fill="#C7A86B" className="text-[#C7A86B]" />
              ))}
              <span className="text-[10px] text-[#6B6B6B] ml-1.5 font-medium">(24)</span>
            </div>

            <h3 className="font-heading font-bold text-xl text-[#0F3D2E] tracking-tight leading-tight mb-1">
              {name}
            </h3>

            {desc && (
              <p className="text-[13px] text-[#6B6B6B] leading-relaxed line-clamp-1 mb-3">{desc}</p>
            )}

            <div className="flex flex-col pt-3 border-t border-[#F0EBE4]">
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-bold text-xl text-[#0F3D2E]">
                    {product.price}
                  </span>
                  <span className="text-[10px] font-bold text-[#6B6B6B] tracking-widest uppercase">{tCommon('currency')}</span>
                  {product.compare_price > product.price && (
                    <span className="text-xs text-[#9A9A9A] line-through ml-1">{product.compare_price}</span>
                  )}
                </div>
                <div className="text-[#C7A86B] group-hover:text-[#0F3D2E] transition-colors">
                  <ArrowRight size={16} />
                </div>
              </div>
              
              {product.compare_price > product.price && (
                <div className="mt-2 self-start bg-[#0F3D2E] text-white px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Sparkles size={8} fill="currentColor" />
                  {tCommon('save_amount', { amount: product.compare_price - product.price, currency: tCommon('currency') })}
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function FeaturedProducts() {
  const t = useTranslations('home.products');
  const locale = useLocale();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts().then((data) => {
      setProducts(data.slice(0, 3));
      setLoading(false);
    });
  }, []);

  return (
    <section className="py-20 md:py-28 bg-[#FAF8F5]">
      <div className="container-custom">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-lg">
            <span className="label-eyebrow">{t('eyebrow')}</span>
            <h2 className="font-heading font-bold text-4xl md:text-5xl text-[#0F3D2E] tracking-tight leading-tight">
              {t('title')}
            </h2>
            <p className="text-[#6B6B6B] text-base leading-relaxed">
              {t('desc')}
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0F3D2E] hover:text-[#C7A86B] transition-colors group shrink-0"
          >
            {t('view_all')}
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="product-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-3xl border border-[#E8E2DC] overflow-hidden">
                <div className="aspect-square skeleton" />
                <div className="p-5 space-y-3">
                  <div className="skeleton h-3 w-24 rounded" />
                  <div className="skeleton h-6 w-48 rounded" />
                  <div className="skeleton h-4 w-full rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="product-grid">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} locale={locale} index={i} />
            ))}
          </div>
        ) : (
          <p className="text-center text-[#6B6B6B] py-12">{t('no_products')}</p>
        )}
      </div>
    </section>
  );
}
