import { notFound } from 'next/navigation';
import { getBundleBySlug, getReviews } from '@/lib/db';
import StickyAddToCart from '@/components/website/StickyAddToCart';
import {
  Star, CheckCircle2, Info, Beaker, Zap, AlertCircle, Sparkles,
  Shield, Leaf, Truck, ArrowLeft, Package, Heart, Sun, Moon, ArrowRight, Clock, Award, Gift,
  Minus, Plus, ShoppingCart, Check
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  try {
    const { slug, locale } = await params;
    const bundle = await getBundleBySlug(slug);

    if (!bundle) {
      return { title: 'Bundle Not Found | ZEENVARO' };
    }

    const localizedName = bundle[`name_${locale}`] || bundle[`name_ar`] || bundle[`name_en`] || bundle.name;
    const localizedDesc = bundle[`description_${locale}`] || bundle[`description_ar`] || bundle[`description_en`] || bundle.description;

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeenvaro.com';
    const alternates = {
      canonical: `${baseUrl}/${locale}/bundles/${slug}`,
      languages: {
        'ar-MA': `${baseUrl}/ar/bundles/${slug}`,
        'fr-MA': `${baseUrl}/fr/bundles/${slug}`,
        'en-MA': `${baseUrl}/en/bundles/${slug}`,
        'x-default': `${baseUrl}/ar/bundles/${slug}`
      }
    };

    return {
      title: `${localizedName} | ZEENVARO`,
      description: localizedDesc,
      alternates,
      openGraph: {
        title: localizedName,
        description: localizedDesc,
        images: [bundle.image],
        locale: locale === 'ar' ? 'ar_MA' : locale === 'fr' ? 'fr_MA' : 'en_US',
      },
    };
  } catch (error) {
    return {
      title: 'Premium Bundle | ZEENVARO',
    };
  }
}

export default async function BundleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug, locale } = await params;
  const bundle = await getBundleBySlug(slug);

  if (!bundle) notFound();

  // For bundles, we can show reviews for the products within the bundle or general bundle reviews
  const allReviews = await getReviews(bundle.id);
  const approvedReviews = allReviews.filter(
    (r: any) => r.status === 'approved' && (r.language === locale || r.language === 'en')
  );

  const bundleDetailMessages = await import(`@/messages/${locale}.json`).then(
    (m) => m.default.bundle_detail
  );
  
  const commonMessages = await import(`@/messages/${locale}.json`).then(
    (m) => m.default.common
  );

  const productMessages = await import(`@/messages/${locale}.json`).then(
    (m) => m.default.products
  );

  const tCommon = (key: string, values?: any) => {
    let msg = commonMessages[key] || key;
    if (values) {
      Object.keys(values).forEach((v) => {
        msg = msg.replace(`{${v}}`, values[v]);
      });
    }
    return msg;
  };

  const tBundle = (key: string, values?: any) => {
    let msg = bundleDetailMessages[key] || key;
    if (values) {
      Object.keys(values).forEach((v) => {
        msg = msg.replace(`{${v}}`, values[v]);
      });
    }
    return msg;
  };

  const tProducts = (key: string, values?: any) => {
    let msg = productMessages[key] || key;
    if (values) {
      Object.keys(values).forEach((v) => {
        msg = msg.replace(`{${v}}`, values[v]);
      });
    }
    return msg;
  };

  function getLocalizedField(obj: any, field: string) {
    if (!obj) return '';
    return obj[`${field}_${locale}`] || obj[`${field}_ar`] || obj[`${field}_en`] || obj[field] || '';
  }

  const benefits = getLocalizedField(bundle, 'benefits');
  const benefitsArray = Array.isArray(benefits) 
    ? benefits 
    : (typeof benefits === 'string' ? benefits.split('\n').filter(Boolean) : []);

  const isOutOfStock = bundle.status === 'out_of_stock';
  const originalPrice = bundle.compare_price || bundle.price;
  const currentPrice = bundle.discount_price || bundle.price;
  const hasDiscount = originalPrice > currentPrice;
  const savings = originalPrice - currentPrice;
  const discountPct = Math.round((savings / originalPrice) * 100);

  const avgRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((s: number, r: any) => s + r.rating, 0) / approvedReviews.length
      : 4.9;

  const bundleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: getLocalizedField(bundle, 'name'),
    image: bundle.image || '',
    description: getLocalizedField(bundle, 'description'),
    sku: bundle.sku || bundle.id,
    brand: { '@type': 'Brand', name: 'ZEENVARO' },
    offers: {
      '@type': 'Offer',
      url: `https://zeenvaro.com/${locale}/bundles/${bundle.slug}`,
      priceCurrency: 'MAD',
      price: currentPrice,
      availability: bundle.status !== 'out_of_stock' ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating: approvedReviews.length > 0
      ? { '@type': 'AggregateRating', ratingValue: avgRating.toFixed(1), reviewCount: approvedReviews.length }
      : undefined,
  };

  return (
    <div className="bg-[#FAF8F5] pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(bundleJsonLd) }}
      />

      {/* Breadcrumbs */}
      <div className="bg-white border-b border-[#E8E2DC]">
        <div className="container-custom py-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Link href={`/${locale}`} className="hover:text-[#0F3D2E] transition-colors">
                {tCommon('home')}
              </Link>
              <span>/</span>
              <Link href={`/${locale}/products`} className="hover:text-[#0F3D2E] transition-colors">
                {tCommon('bundles')}
              </Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">{getLocalizedField(bundle, 'name')}</span>
            </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-10 md:py-20 overflow-hidden">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">
            
            {/* Visuals */}
            <div className="space-y-6">
              <div className="relative aspect-[4/5] bg-white rounded-[40px] overflow-hidden border border-[#E8E2DC] shadow-2xl shadow-[#0F3D2E]/5 group">
                {hasDiscount && (
                  <div className="absolute top-6 left-6 z-10 bg-[#C7A86B] text-[#0F3D2E] text-[10px] font-bold uppercase tracking-[0.2em] px-4 py-2 rounded-full shadow-lg border border-white/20">
                    {tProducts('best_value')}
                  </div>
                )}
                {bundle.image ? (
                  <Image
                    src={bundle.image}
                    alt={getLocalizedField(bundle, 'name')}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-1000"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#E8E2DC] gap-4 bg-gradient-to-b from-white to-[#FAF8F5]">
                    <Gift size={80} strokeWidth={1} />
                    <p className="text-[11px] font-bold text-[#9A9A9A] uppercase tracking-[0.3em]">{tCommon('bundles')}</p>
                  </div>
                )}
              </div>

              {/* Bundle Contents Preview (Small thumbnails) */}
              {bundle.bundle_items && bundle.bundle_items.length > 0 && (
                <div className="grid grid-cols-3 gap-4">
                  {bundle.bundle_items.map((item: any, idx: number) => (
                    <div key={idx} className="bg-white rounded-2xl p-2 border border-[#E8E2DC] flex flex-col items-center gap-2 group">
                      <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-[#FAF8F5]">
                        <img src={item.products?.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[#6B6B6B] text-center line-clamp-1">
                        {getLocalizedField(item.products, 'name')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Information */}
            <div className="lg:sticky lg:top-32 space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i <= 5 ? '#C7A86B' : 'none'}
                        className="text-[#C7A86B]"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#6B6B6B] font-bold tracking-widest uppercase">
                    {avgRating.toFixed(1)} | {approvedReviews.length || 12} {tCommon('reviews_label')}
                  </span>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#C7A86B] block">
                    {tCommon('brand_tagline')}
                  </span>
                  <h1 className="font-heading font-bold text-4xl md:text-6xl text-[#0F3D2E] leading-[1.1] tracking-tight">
                    {getLocalizedField(bundle, 'name')}
                  </h1>
                </div>

                <p className="text-lg text-[#6B6B6B] leading-relaxed max-w-lg">
                  {getLocalizedField(bundle, 'description')}
                </p>
              </div>

              {/* Pricing Card */}
              <div className="bg-white p-6 md:p-8 rounded-[32px] border border-[#E8E2DC] shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-[#F5EDE4] pb-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-[#9A9A9A] uppercase tracking-widest">
                      {tCommon('total')}
                    </p>
                    <div className="flex items-baseline gap-3">
                      <span className="font-heading font-bold text-4xl md:text-5xl text-[#0F3D2E]">
                        {currentPrice}
                        <span className="text-xl font-bold ml-2 text-[#6B6B6B]">{tCommon('currency')}</span>
                      </span>
                      {hasDiscount && (
                        <span className="text-2xl text-[#9A9A9A] line-through font-medium">
                          {originalPrice}
                        </span>
                      )}
                    </div>
                  </div>
                  {hasDiscount && (
                    <div className="bg-[#0F3D2E] text-white px-4 py-2 rounded-2xl text-center">
                      <p className="text-[8px] font-bold uppercase tracking-wider opacity-80">{tProducts('off')}</p>
                      <p className="text-lg font-bold">-{discountPct}%</p>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {hasDiscount && (
                    <div className="flex items-center gap-2 text-[#0F3D2E] font-bold text-sm bg-[#C7A86B]/10 p-3 rounded-xl border border-[#C7A86B]/20">
                      <Sparkles size={16} className="text-[#C7A86B]" />
                      {tBundle('savings_badge', { amount: savings, currency: tCommon('currency') })}
                    </div>
                  )}
                  
                  {currentPrice >= 249 && (
                    <div className="flex items-center gap-2 text-[#0F3D2E] font-bold text-sm bg-green-50 p-3 rounded-xl border border-green-100">
                      <Truck size={16} className="text-[#0F3D2E]" />
                      {tBundle('shipping_unlocked')}
                    </div>
                  )}

                  <StickyAddToCart
                    name={getLocalizedField(bundle, 'name')}
                    price={currentPrice}
                    productId={bundle.id}
                    image={bundle.image}
                    inlineMode
                    disabled={isOutOfStock}
                  />
                  
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#6B6B6B]">
                      <Shield size={14} className="text-[#C7A86B]" />
                      {tCommon('secure_checkout')}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#6B6B6B]">
                      <CheckCircle2 size={14} className="text-[#C7A86B]" />
                      {tCommon('morocco')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Strategic Advantage Section */}
      {getLocalizedField(bundle, 'why_bundle') && (
        <section className="py-20 bg-white border-y border-[#E8E2DC]">
          <div className="container-custom max-w-4xl">
            <div className="text-center space-y-4 mb-16">
              <span className="label-eyebrow">{tBundle('why_bundle')}</span>
              <h2 className="font-heading font-bold text-3xl md:text-5xl text-[#0F3D2E] tracking-tight">
                Crafted for Results, Not Just Convenience.
              </h2>
            </div>
            
            <div className="prose prose-lg max-w-none text-[#6B6B6B] leading-[1.8] font-medium italic text-center px-6">
              &ldquo;{getLocalizedField(bundle, 'why_bundle')}&rdquo;
            </div>
          </div>
        </section>
      )}

      {/* Included Products Section */}
      <section className="py-24 bg-[#FAF8F5]">
        <div className="container-custom">
          <div className="mb-16">
            <span className="label-eyebrow">{tBundle('whats_inside')}</span>
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-[#0F3D2E] tracking-tight mt-2">
              The Architecture of Your Ritual
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {bundle.bundle_items?.map((bi: any, i: number) => {
              const prod = bi.products;
              return (
                <div key={i} className="bg-white rounded-[32px] border border-[#E8E2DC] overflow-hidden group shadow-sm hover:shadow-xl transition-all duration-500">
                  <div className="aspect-square relative overflow-hidden bg-[#FAF8F5]">
                    <img 
                      src={prod.image} 
                      alt={getLocalizedField(prod, 'name')} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#E8E2DC] text-[10px] font-bold text-[#0F3D2E] uppercase tracking-widest">
                      {tProducts('individual_rituals')}
                    </div>
                  </div>
                  <div className="p-8 space-y-4">
                    <h3 className="font-heading font-bold text-2xl text-[#0F3D2E] leading-tight">
                      {getLocalizedField(prod, 'name')}
                    </h3>
                    <p className="text-[14px] text-[#6B6B6B] leading-relaxed line-clamp-3">
                      {getLocalizedField(prod, 'description')}
                    </p>
                    <div className="pt-4 flex items-center justify-between border-t border-[#F5EDE4]">
                      <span className="text-[10px] font-bold text-[#C7A86B] uppercase tracking-[0.2em]">{tCommon('brand_tagline')}</span>
                      <div className="w-8 h-8 rounded-full bg-[#0F3D2E] text-white flex items-center justify-center">
                        <Check size={16} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      {getLocalizedField(bundle, 'benefits') && (
        <section className="py-24 bg-[#0F3D2E] text-[#F5EDE4] overflow-hidden">
          <div className="container-custom">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div className="space-y-8">
                <div>
                  <span className="text-[#C7A86B] text-[11px] font-bold uppercase tracking-[0.4em] mb-4 block">
                    The Promise
                  </span>
                  <h2 className="font-heading font-bold text-4xl md:text-5xl text-white leading-tight tracking-tight">
                    Beyond Simple Wellness.
                  </h2>
                </div>
                
                <div className="grid gap-6">
                  {benefitsArray.map((benefit: string, i: number) => (
                    <div key={i} className="flex gap-4 items-start bg-white/5 p-6 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-[#C7A86B] flex items-center justify-center shrink-0">
                        <Sparkles size={18} className="text-[#0F3D2E]" />
                      </div>
                      <p className="text-lg leading-relaxed text-[#E8E2DC] font-medium">{benefit}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="relative aspect-square rounded-[40px] overflow-hidden shadow-3xl">
                <img 
                  src={bundle.image || '/images/lifestyle/image.png'} 
                  alt="Ritual Lifestyle" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/60 to-transparent"></div>
                <div className="absolute bottom-10 left-10 right-10">
                   <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20">
                      <p className="text-xl font-serif italic text-white">&ldquo;The ritual is not just about the products; it&apos;s about the transformation they create together.&rdquo;</p>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      <section className="py-24 bg-white">
        <div className="container-custom max-w-3xl">
          <div className="text-center mb-16 space-y-4">
            <span className="label-eyebrow">{tBundle('faq_title')}</span>
            <h2 className="font-heading font-bold text-3xl md:text-4xl text-[#0F3D2E] tracking-tight">
              Common Inquiries
            </h2>
          </div>
          
          <div className="space-y-4">
            {getLocalizedField(bundle, 'faq')?.split('\n\n').map((faqBlock: string, i: number) => {
              const lines = faqBlock.split('\n');
              const q = lines[0]?.replace('Q: ', '');
              const a = lines[1]?.replace('A: ', '');
              if (!q || !a) return null;
              
              return (
                <div key={i} className="bg-[#FAF8F5] p-8 rounded-[32px] border border-[#E8E2DC] transition-all duration-300 hover:border-[#C7A86B]">
                  <h4 className="font-bold text-[#0F3D2E] text-lg mb-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#C7A86B]/20 flex items-center justify-center shrink-0">
                      <Info size={16} className="text-[#C7A86B]" />
                    </div>
                    {q}
                  </h4>
                  <p className="text-[#6B6B6B] leading-relaxed pl-11">
                    {a}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-24 bg-[#FAF8F5]">
        <div className="container-custom">
          <div className="bg-[#0F3D2E] rounded-[60px] p-12 md:p-24 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#C7A86B] rounded-full blur-[120px]"></div>
              <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#C7A86B] rounded-full blur-[120px]"></div>
            </div>
            
            <div className="relative z-10 max-w-2xl mx-auto space-y-8">
              <div className="space-y-4">
                <span className="text-[#C7A86B] text-[11px] font-bold uppercase tracking-[0.5em]">The Final Step</span>
                <h2 className="font-heading font-bold text-4xl md:text-6xl text-white leading-tight">
                  Secure Your Ritual.
                </h2>
                <p className="text-[#E8E2DC] text-lg opacity-80">
                  Join thousands who have already transformed their daily lives with ZEENVARO.
                </p>
              </div>
              
              <Link 
                href={`/${locale}/products`}
                className="inline-flex items-center gap-3 bg-[#C7A86B] text-[#0F3D2E] px-10 py-5 rounded-full font-bold text-lg hover:bg-white hover:scale-105 transition-all duration-300 shadow-xl shadow-black/20"
              >
                {tCommon('shop')} <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky CTA for mobile */}
      {!isOutOfStock && (
        <StickyAddToCart
          name={getLocalizedField(bundle, 'name')}
          price={currentPrice}
          productId={bundle.id}
          image={bundle.image}
        />
      )}
    </div>
  );
}
