import { notFound } from 'next/navigation';
import { getProductBySlug, getReviews } from '@/lib/db';
import StickyAddToCart from '@/components/website/StickyAddToCart';
import TrackProductView from '@/components/website/TrackProductView';
import {
  Star, CheckCircle2, Info, Beaker, Zap, AlertCircle, Sparkles,
  Shield, Leaf, Truck, ArrowLeft, Package, Heart, Sun, Moon, ArrowRight, Clock, Award
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';


export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  try {
    const { slug, locale } = await params;
    const product = await getProductBySlug(slug);

    if (!product) {
      return { title: 'Product Not Found | ZEENVARO' };
    }

    const localizedName = product[`name_${locale}`] || product[`name_ar`] || product[`name_en`] || product.name;
    const localizedDesc = product[`description_${locale}`] || product[`description_ar`] || product[`description_en`] || product.description;

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeenvaro.com';
    const alternates = {
      canonical: `${baseUrl}/${locale}/products/${slug}`,
      languages: {
        'ar-MA': `${baseUrl}/ar/products/${slug}`,
        'fr-MA': `${baseUrl}/fr/products/${slug}`,
        'en-MA': `${baseUrl}/en/products/${slug}`,
        'x-default': `${baseUrl}/ar/products/${slug}`
      }
    };

    return {
      title: `${localizedName} | ZEENVARO`,
      description: localizedDesc,
      alternates,
      openGraph: {
        title: localizedName,
        description: localizedDesc,
        images: [product.image],
        locale: locale === 'ar' ? 'ar_MA' : locale === 'fr' ? 'fr_MA' : 'en_US',
      },
    };
  } catch (error) {
    return {
      title: 'Product | ZEENVARO',
    };
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug, locale } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const allReviews = await getReviews(product.id);
  const approvedReviews = allReviews.filter(
    (r: any) => r.status === 'approved' && (r.language === locale || r.language === 'en')
  );

  const messages = await import(`@/messages/${locale}.json`).then(
    (m) => m.default.product_detail
  );
  
  const commonMessages = await import(`@/messages/${locale}.json`).then(
    (m) => m.default.common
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

  const productMessages = await import(`@/messages/${locale}.json`).then(
    (m) => m.default.products
  );
  const tProducts = (key: string, values?: any) => {
    let msg = productMessages[key] || key;
    if (values) {
      Object.keys(values).forEach((v) => {
        msg = msg.replace(`{${v}}`, values[v]);
      });
    }
    return msg;
  };

  const prodData = messages[slug];
  const hasRichData = !!prodData;

  function getLocalizedField(field: string) {
    return product[`${field}_${locale}`] || product[`${field}_ar`] || product[`${field}_en`] || '';
  }

  const isOutOfStock = product.stock <= 0;
  const hasDiscount = product.compare_price > product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
    : 0;

  const avgRating =
    approvedReviews.length > 0
      ? approvedReviews.reduce((s: number, r: any) => s + r.rating, 0) / approvedReviews.length
      : 5;

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: getLocalizedField('name'),
    image: product.image || '',
    description: getLocalizedField('description'),
    sku: product.sku || product.id,
    brand: { '@type': 'Brand', name: 'ZEENVARO' },
    offers: {
      '@type': 'Offer',
      url: `https://zeenvaro.com/${locale}/products/${product.slug}`,
      priceCurrency: 'MAD',
      price: product.price,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating: approvedReviews.length > 0
      ? { '@type': 'AggregateRating', ratingValue: avgRating.toFixed(1), reviewCount: approvedReviews.length }
      : undefined,
  };

  return (
    <div className="bg-[#FAF8F5] pb-24">
      <TrackProductView product={product} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      <div className="bg-white border-b border-[#E8E2DC]">
        <div className="container-custom py-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
              <Link href={`/${locale}`} className="hover:text-primary transition-colors">
                {tCommon('home')}
              </Link>
              <span>/</span>
              <Link href={`/${locale}/products`} className="hover:text-primary transition-colors">
                {tCommon('shop')}
              </Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">{getLocalizedField('name')}</span>
            </div>
        </div>
      </div>

      <section className="py-10 md:py-16">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
            <div className="space-y-4">
              <div className="relative aspect-square bg-white rounded-[32px] overflow-hidden border border-[#E8E2DC] shadow-sm">
                {isOutOfStock && (
                  <div className="absolute top-4 right-4 z-10 bg-[#6B6B6B] text-white text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-1.5 rounded-full">
                    {tProducts('out_of_stock')}
                  </div>
                )}
                {hasDiscount && !isOutOfStock && (
                  <div className="absolute top-4 left-4 z-10 bg-[#0F3D2E] text-white text-[9px] font-bold uppercase tracking-[0.15em] px-3 py-1.5 rounded-full">
                    -{discountPct}% {tProducts('off')}
                  </div>
                )}
                {product.image ? (
                  <Image
                    src={product.image}
                    alt={getLocalizedField('name')}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#E8E2DC] gap-3">
                    <Package size={64} strokeWidth={1} />
                    <p className="text-[11px] font-bold text-[#9A9A9A] uppercase tracking-widest">{tProducts('placeholder')}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-7">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      size={15}
                      fill={i <= Math.round(avgRating) ? '#C7A86B' : 'none'}
                      className="text-[#C7A86B]"
                    />
                  ))}
                </div>
                <span className="text-[12px] text-[#6B6B6B] font-medium">
                  {avgRating.toFixed(1)} ({approvedReviews.length} {tCommon('reviews_label')})
                </span>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#C7A86B] mb-2">{tCommon('brand_tagline')}</p>
                <h1 className="font-heading font-bold text-4xl md:text-5xl text-[#0F3D2E] leading-tight tracking-tight">
                  {hasRichData && prodData.intro_title ? prodData.intro_title : getLocalizedField('name')}
                </h1>
                {getLocalizedField('short_description') && (
                  <p className="mt-3 text-base text-[#6B6B6B] leading-relaxed italic">
                    {getLocalizedField('short_description')}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-3 pt-1">
                <div className="flex items-end gap-3">
                  <span className="font-heading font-bold text-4xl md:text-5xl text-[#0F3D2E]">
                    {product.price}
                    <span className="text-xl font-bold ml-1.5 text-[#6B6B6B]">{tCommon('currency')}</span>
                  </span>
                  {hasDiscount && (
                    <span className="text-2xl text-[#9A9A9A] line-through mb-1 font-medium">
                      {product.compare_price}
                    </span>
                  )}
                </div>
                {hasDiscount && (
                  <div className="inline-flex self-start items-center bg-[#0F3D2E] text-white px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.1em] shadow-lg shadow-[#0F3D2E]/20 animate-bounce-subtle">
                    <Sparkles size={12} className="mr-2" fill="currentColor" />
                    {tCommon('save_amount', { amount: product.compare_price - product.price, currency: tCommon('currency') })}
                  </div>
                )}
              </div>

              <p className="text-[#6B6B6B] text-[15px] leading-relaxed border-l-2 border-[#C7A86B] pl-4">
                {hasRichData && prodData.intro_desc ? prodData.intro_desc : getLocalizedField('description')}
              </p>

              <div className="space-y-4 pt-2">
                <StickyAddToCart
                  name={getLocalizedField('name')}
                  price={product.price}
                  productId={product.id}
                  image={product.image}
                  inlineMode
                  disabled={isOutOfStock}
                />

                <div className="grid grid-cols-2 gap-3">
                  <div className={`flex items-center gap-2 text-[12px] font-medium ${isOutOfStock ? 'text-red-500' : 'text-[#6B6B6B]'}`}>
                    {isOutOfStock ? <AlertCircle size={14} /> : <CheckCircle2 size={14} className="text-[#C7A86B]" />}
                    {isOutOfStock ? tProducts('out_of_stock') : tProducts('in_stock')}
                  </div>
                  <div className="flex items-center gap-2 text-[12px] font-medium text-[#6B6B6B]">
                    <Truck size={14} className="text-[#C7A86B]" />
                    {tProducts('fast_delivery_morocco')}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {hasRichData && prodData.why_love && (
        <section className="py-16 md:py-24">
          <div className="container-custom max-w-5xl">
            <div className="text-center mb-12 space-y-2">
                <h2 className="text-2xl font-serif text-gray-900 mb-8 text-center md:text-start">
                  {messages?.sections?.why_love_it}
                </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {prodData.why_love.map((item: any, i: number) => (
                <div key={i} className="bg-white p-6 rounded-[24px] border border-[#E8E2DC] text-center space-y-3">
                  <Heart size={24} className="text-[#C7A86B] mx-auto" strokeWidth={1.5} />
                  <h4 className="font-bold text-[#0F3D2E] text-sm uppercase tracking-wide">{item.title}</h4>
                  <p className="text-[13px] text-[#6B6B6B] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {hasRichData && prodData.how_to && (
        <section className="py-16 bg-white border-y border-[#E8E2DC]">
          <div className="container-custom max-w-5xl">
            <div className="text-center mb-12 space-y-2">
                <h2 className="text-2xl font-serif text-gray-900 mb-6 text-center md:text-start">
                  {messages?.sections?.how_to_use}
                </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6 relative">
              <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-[1px] bg-[#E8E2DC] z-0"></div>
              {prodData.how_to.map((item: any, i: number) => (
                <div key={i} className="relative z-10 flex flex-col items-center text-center space-y-4">
                  <div className="w-16 h-16 bg-[#FAF8F5] rounded-full border border-[#C7A86B] flex items-center justify-center font-heading font-bold text-2xl text-[#0F3D2E]">
                    {item.step}
                  </div>
                  <div>
                    <h4 className="font-bold text-[#0F3D2E] text-lg mb-2">{item.title}</h4>
                    <p className="text-[14px] text-[#6B6B6B] leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {hasRichData && (prodData.ritual_morning || prodData.ritual_evening) && (
        <section className="py-20 bg-[#0F3D2E] text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-serif mb-6">
                  {messages?.sections?.daily_ritual}
                </h2>
                {prodData.ritual_morning && (
                  <div className="flex gap-4 items-start mb-6">
                    <Sun size={24} className="text-[#C7A86B] shrink-0 mt-1" />
                    <p className="text-[#E8E2DC] leading-relaxed">{prodData.ritual_morning}</p>
                  </div>
                )}
                {prodData.ritual_evening && (
                  <div className="flex gap-4 items-start">
                    <Moon size={24} className="text-[#C7A86B] shrink-0 mt-1" />
                    <p className="text-[#E8E2DC] leading-relaxed">{prodData.ritual_evening}</p>
                  </div>
                )}
              </div>
              <div className="relative aspect-[4/3] rounded-[24px] overflow-hidden">
                <Image src={product.image || '/images/lifestyle/image.png'} alt="Ritual" fill className="object-cover" />
              </div>
            </div>
          </div>
        </section>
      )}

      {hasRichData && prodData.ingredients_list && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-serif text-center mb-16 text-[#0F3D2E]">
              {messages?.sections?.ingredients}
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {prodData.ingredients_list.map((ing: any, i: number) => (
                <div key={i} className="bg-[#FAF8F5] p-6 rounded-2xl border border-[#E8E2DC] space-y-3">
                  <Leaf size={20} className="text-[#C7A86B] mx-auto" />
                  <h4 className="font-bold text-[#0F3D2E] text-sm uppercase">{ing.name}</h4>
                  <p className="text-[13px] text-[#6B6B6B]">{ing.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {hasRichData && prodData.transformation && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-serif text-center mb-16 text-[#0F3D2E]">
              {messages?.sections?.transformation}
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white p-8 rounded-[24px] border border-[#E8E2DC] space-y-4">
                <span className="text-[10px] font-bold uppercase text-[#6B6B6B] tracking-[0.2em]">{tProducts('before')}</span>
                <p className="text-[#6B6B6B] leading-relaxed italic">&ldquo;{prodData.transformation.before}&rdquo;</p>
              </div>
              <div className="bg-[#0F3D2E] text-white p-8 rounded-[24px] shadow-lg space-y-4 relative">
                <div className="hidden md:flex absolute top-1/2 -left-6 -translate-y-1/2 w-12 h-12 bg-[#C7A86B] rounded-full items-center justify-center border-4 border-[#FAF8F5] z-10">
                  <ArrowRight size={20} className="text-white" />
                </div>
                <span className="text-[10px] font-bold uppercase text-[#C7A86B] tracking-[0.2em]">{tProducts('after')}</span>
                <p className="text-[#F5EDE4] leading-relaxed italic font-medium">&ldquo;{prodData.transformation.after}&rdquo;</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {approvedReviews.length > 0 && (
        <section className="py-20 bg-[#F9F6F2]">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-serif mb-8 text-[#0F3D2E]">
              {messages?.sections?.social_proof}
            </h2>
            <div className="flex items-center justify-center gap-2 pt-1 mb-12">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} size={13} fill="#C7A86B" className="text-[#C7A86B]" />
                ))}
              </div>
              <span className="text-[12px] text-[#6B6B6B]">
                {avgRating.toFixed(1)} {tCommon('out_of_5')} ({approvedReviews.length} {tCommon('reviews_label')})
              </span>
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {approvedReviews.map((review: any) => (
                <div key={review.id} className="bg-white rounded-3xl border border-[#E8E2DC] p-6 space-y-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} size={12} fill={i <= review.rating ? '#C7A86B' : 'none'} className={i <= review.rating ? 'text-[#C7A86B]' : 'text-[#E8E2DC]'} />
                    ))}
                  </div>
                  <p className="text-[#1F1F1F] text-[14px] leading-relaxed italic">&ldquo;{review.comment || review.content}&rdquo;</p>
                  <div className="flex items-center gap-2.5 pt-2 border-t border-[#E8E2DC]">
                    <div className="w-8 h-8 rounded-full bg-[#C7A86B]/15 flex items-center justify-center text-[#C7A86B] font-bold text-sm font-heading">
                      {(review.customer_name || 'A').charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-[#0F3D2E] text-[13px]">{review.customer_name}</p>
                      <p className="text-[10px] text-[#9A9A9A] font-medium">{tProducts('verified_customer')}</p>
                    </div>
                    <CheckCircle2 size={13} className="text-[#C7A86B] ml-auto" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {(hasRichData && prodData.faq) || messages?.generic_faq ? (
        <section className="py-20 bg-white">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-3xl font-serif text-center mb-12 text-[#0F3D2E]">
              {messages?.sections?.faq}
            </h2>
            <div className="space-y-4">
              {[...(hasRichData && prodData.faq ? prodData.faq : []), ...(messages?.generic_faq || [])].map((faq: any, i: number) => (
                <div key={i} className="bg-[#FAF8F5] p-6 rounded-[24px] shadow-sm border border-[#E8E2DC]">
                  <h4 className="font-bold text-[#0F3D2E] text-[15px] mb-2 flex items-center gap-2">
                    <Info size={16} className="text-[#C7A86B]" />
                    {faq.q}
                  </h4>
                  <p className="text-[#6B6B6B] text-[14px] leading-relaxed ml-6">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Bundle Recommendation */}
      {messages?.generic_bundle_recommendation && (
        <section className="py-16 bg-white">
          <div className="container-custom max-w-4xl text-center space-y-6">
            <h2 className="font-heading font-bold text-3xl text-[#0F3D2E] tracking-tight">
              {messages.generic_bundle_recommendation.title}
            </h2>
            <p className="text-[#6B6B6B] max-w-xl mx-auto">
              {messages.generic_bundle_recommendation.desc}
            </p>
            <Link 
              href={`/${locale}/products`} 
              className="inline-flex items-center gap-2 bg-[#0F3D2E] text-white px-8 py-4 rounded-full font-bold hover:bg-[#1A4D3D] transition-colors shadow-lg"
            >
              {tProducts('explore_bundles')} <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      )}

      {/* Sticky CTA for mobile */}
      {!isOutOfStock && (
        <StickyAddToCart
          name={getLocalizedField('name')}
          price={product.price}
          productId={product.id}
          image={product.image}
        />
      )}
    </div>
  );
}
