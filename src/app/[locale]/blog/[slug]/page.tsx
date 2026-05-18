import { notFound } from 'next/navigation';
import { getBlogPostBySlug } from '@/lib/db';
import { Link } from '@/i18n/routing';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  try {
    const { slug, locale } = await params;
    const post = await getBlogPostBySlug(slug);

    if (!post) {
      return { title: 'Post Not Found | ZEENVARO' };
    }

    const title = post[`title_${locale}`] || post[`title_ar`] || post[`title_en`] || post.title;
    const excerpt = post[`excerpt_${locale}`] || post[`excerpt_ar`] || post[`excerpt_en`] || post.excerpt;

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://zeenvaro.com';
    const alternates = {
      canonical: `${baseUrl}/${locale}/blog/${slug}`,
      languages: {
        'ar-MA': `${baseUrl}/ar/blog/${slug}`,
        'fr-MA': `${baseUrl}/fr/blog/${slug}`,
        'en-MA': `${baseUrl}/en/blog/${slug}`,
        'x-default': `${baseUrl}/ar/blog/${slug}`
      }
    };

    return {
      title: `${title} | ZEENVARO Journal`,
      description: excerpt,
      alternates,
      openGraph: {
        title: title,
        description: excerpt,
        images: [post.image],
        locale: locale === 'ar' ? 'ar_MA' : locale === 'fr' ? 'fr_MA' : 'en_US',
      },
    };
  } catch (error) {
    return {
      title: 'Journal | ZEENVARO',
    };
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ locale: string, slug: string }> }) {
  const { slug, locale } = await params;
  const post = await getBlogPostBySlug(slug);
  const t = await getTranslations({ locale, namespace: 'blog' });

  if (!post) {
    notFound();
  }

  function getLocalizedField(field: string) {
    // Priority: Current Locale -> Arabic (Root) -> English -> Empty String
    return post[`${field}_${locale}`] || post[`${field}_ar`] || post[`${field}_en`] || '';
  }

  const title = getLocalizedField('title');
  const excerpt = getLocalizedField('excerpt');
  const content = getLocalizedField('content');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.seo_title || title,
    description: post.meta_description || excerpt,
    image: post.image,
    datePublished: post.created_at,
    author: {
      '@type': 'Organization',
      name: 'ZEENVARO'
    }
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-custom py-8">
        <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-[#6B6B6B] hover:text-[#0F3D2E] transition-colors uppercase tracking-widest">
          {locale === 'ar' ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          {t('back_to_blog')}
        </Link>
      </div>

      <article className="container-custom max-w-3xl space-y-12">
        <header className="space-y-6 text-center">
          <div className="space-y-4">
            <span className="text-xs font-bold text-accent uppercase tracking-widest">{post.category} • {new Date(post.created_at).toLocaleDateString()}</span>
            <h1 className="text-4xl md:text-6xl font-bold text-dark leading-tight">{title}</h1>
            <p className="text-xl text-muted italic max-w-2xl mx-auto">{excerpt}</p>
          </div>
          {post.image && (
            <div className="aspect-video w-full rounded-card overflow-hidden">
              <img src={post.image} alt={title} className="w-full h-full object-cover" />
            </div>
          )}
        </header>

        <div className="prose prose-lg md:prose-xl prose-stone mx-auto">
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>
      </article>
    </div>
  );
}
