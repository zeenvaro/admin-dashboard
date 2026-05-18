'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useEffect, useState } from 'react';
import { getProducts, getBundles } from '@/lib/db';
import { Link } from '@/i18n/routing';
import { motion } from 'framer-motion';
import { Package, Gift, Star, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';

function ProductCard({ item, locale, index, isBundle = false }: { item: any; locale: string; index: number; isBundle?: boolean }) {
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const name = item[`name_${locale}`] || item.name_en || item.name || (isBundle ? 'Bundle' : 'Product');
  const desc = item[`description_${locale}`] || item[`short_description_${locale}`] || item[`description_en`] || item[`short_description_en`] || '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: 'easeOut' }}
    >
      <Link href={isBundle ? `/bundles/${item.slug}` : `/products/${item.slug}`} className="group block h-full">
        <div className="bg-white rounded-3xl border border-[#E8E2DC] overflow-hidden flex flex-col h-full transition-all duration-500 hover:shadow-[0_20px_60px_rgba(15,61,46,0.12)] hover:-translate-y-1">
          {/* Image */}
          <div className="relative aspect-square bg-[#FAF8F5] overflow-hidden">
            {/* Badges */}
            {item.badge ? (
              <div className="absolute top-4 left-4 z-10 bg-[#C7A86B] text-[#0F3D2E] text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-1.5 rounded-full shadow-sm">
                {item.badge}
              </div>
            ) : (
              <>
                {isBundle && (
                  <div className="absolute top-4 left-4 z-10 bg-[#C7A86B] text-[#0F3D2E] text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-1.5 rounded-full shadow-sm">
                    {t('best_value')}
                  </div>
                )}
                {!isBundle && item.compare_price > item.price && (
                  <div className="absolute top-4 left-4 z-10 bg-[#0F3D2E] text-white text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-1.5 rounded-full">
                    {t('sale')}
                  </div>
                )}
              </>
            )}
            {item.stock <= 0 && !isBundle && (
              <div className="absolute top-4 right-4 z-10 bg-[#6B6B6B] text-white text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-1.5 rounded-full">
                {t('out_of_stock')}
              </div>
            )}

            {item.image ? (
              <img
                src={item.image}
                alt={name}
                className="w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                {isBundle ? <Gift size={56} className="text-[#E8E2DC]" /> : <Package size={56} className="text-[#E8E2DC]" />}
              </div>
            )}

            {/* Quick action overlay */}
            <div className="absolute inset-x-4 bottom-4 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
              <div className="w-full h-11 bg-[#0F3D2E] text-[#F5EDE4] rounded-xl flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.15em] shadow-lg shadow-[#0F3D2E]/30">
                <ShoppingBag size={14} />
                {isBundle ? t('view_bundle') : t('quick_add')}
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-5 flex flex-col flex-1">
            {/* Stars */}
            <div className="flex items-center gap-1 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={10} fill="#C7A86B" className="text-[#C7A86B]" />
              ))}
              <span className="text-[10px] text-[#6B6B6B] ml-1.5 font-medium">(4.9)</span>
            </div>

            <h3 className="font-heading font-bold text-xl text-[#0F3D2E] tracking-tight leading-tight mb-1.5 flex-1">
              {name}
            </h3>

            {desc && (
              <p className="text-[13px] text-[#6B6B6B] leading-relaxed line-clamp-2 mb-3">{desc}</p>
            )}

            {/* Bundle items preview */}
            {isBundle && item.bundle_items?.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap mb-3">
                {item.bundle_items.slice(0, 3).map((bi: any, i: number) => (
                  <span key={i} className="text-[10px] font-semibold bg-[#F5EDE4] text-[#0F3D2E] px-2.5 py-1 rounded-full border border-[#E8E2DC]">
                    {bi.products?.[`name_${locale}`] || bi.products?.name_en || bi.product_id}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-col pt-3 border-t border-[#F0EBE4] mt-auto">
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-bold text-xl text-[#0F3D2E]">
                    {item.discount_price || item.price}
                  </span>
                  <span className="text-[10px] font-bold text-[#6B6B6B] tracking-widest uppercase">{tCommon('currency')}</span>
                  {(item.compare_price > item.price || item.price > item.discount_price) && (
                    <span className="text-xs text-[#9A9A9A] line-through ml-1">
                      {item.compare_price || item.price}
                    </span>
                  )}
                </div>
                <div className="text-[#C7A86B] group-hover:text-[#0F3D2E] transition-colors">
                  <ArrowRight size={16} />
                </div>
              </div>

              {((item.compare_price > item.price) || (item.price > item.discount_price)) && (
                <div className="mt-2 self-start bg-[#0F3D2E] text-white px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Sparkles size={8} fill="currentColor" />
                  {tCommon('save_amount', { amount: (item.compare_price || item.price) - (item.discount_price || item.price), currency: tCommon('currency') })}
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function ProductsClient() {
  const t = useTranslations('products');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const [products, setProducts] = useState<any[]>([]);
  const [bundles, setBundles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'all' | 'bundles'>('all');

  useEffect(() => {
    async function loadData() {
      const [productsData, bundlesData] = await Promise.all([getProducts(), getBundles()]);
      setProducts(productsData.filter((p: any) => p.status !== 'archived' && p.status !== 'draft'));
      setBundles(bundlesData.filter((b: any) => b.status !== 'archived' && b.status !== 'draft'));
      setLoading(false);
    }
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-[#F5EDE4]">
      {/* Page Hero */}
      <div className="bg-[#FAF8F5] border-b border-[#E8E2DC]">
        <div className="container-custom py-14 md:py-20">
          <div className="max-w-2xl">
            <span className="label-eyebrow block mb-3">{t('collection_eyebrow')}</span>
            <h1 className="font-heading font-bold text-4xl md:text-6xl text-[#0F3D2E] tracking-tight leading-tight mb-4">
              {t('title')}
            </h1>
            <p className="text-[#6B6B6B] text-base leading-relaxed max-w-md">
              {t('collection_desc')}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 bg-white/95 backdrop-blur-xl border-b border-[#E8E2DC] z-20">
        <div className="container-custom">
          <div className="flex items-center gap-1 py-3">
            {[
              { key: 'all', label: t('all_products'), icon: Sparkles },
              { key: 'bundles', label: t('bundles_and_packs'), icon: Gift },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key as 'all' | 'bundles')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-200 ${
                  tab === key
                    ? 'bg-[#0F3D2E] text-[#F5EDE4]'
                    : 'text-[#6B6B6B] hover:text-[#0F3D2E] hover:bg-[#F5EDE4]'
                }`}
              >
                <Icon size={12} />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container-custom py-12 md:py-16">
        {loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-3xl border border-[#E8E2DC] overflow-hidden">
                <div className="aspect-square skeleton" />
                <div className="p-5 space-y-3">
                  <div className="skeleton h-3 w-20 rounded" />
                  <div className="skeleton h-6 w-40 rounded" />
                  <div className="skeleton h-4 w-full rounded" />
                  <div className="skeleton h-4 w-3/4 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Bundles section */}
            {(tab === 'all' || tab === 'bundles') && bundles.length > 0 && (
              <div className="mb-16">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="font-heading font-bold text-2xl md:text-3xl text-[#0F3D2E] tracking-tight">
                      {t('bundles_and_packs')}
                    </h2>
                    <p className="text-[#6B6B6B] text-sm mt-1">{t('bundles_desc')}</p>
                  </div>
                </div>
                <div className="product-grid">
                  {bundles.map((b, i) => (
                    <ProductCard key={b.id} item={b} locale={locale} index={i} isBundle />
                  ))}
                </div>
              </div>
            )}

            {/* Products section */}
            {(tab === 'all') && products.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="font-heading font-bold text-2xl md:text-3xl text-[#0F3D2E] tracking-tight">
                      {t('individual_rituals')}
                    </h2>
                    <p className="text-[#6B6B6B] text-sm mt-1">{t('count_premium_blends', { count: products.length })}</p>
                  </div>
                </div>
                <div className="product-grid">
                  {products.map((p, i) => (
                    <ProductCard key={p.id} item={p} locale={locale} index={i} />
                  ))}
                </div>
              </div>
            )}

            {/* Empty */}
            {products.length === 0 && bundles.length === 0 && (
              <div className="text-center py-24">
                <Package size={48} className="text-[#E8E2DC] mx-auto mb-4" />
                <p className="text-[#6B6B6B] text-lg font-medium">{t('coming_soon')}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
