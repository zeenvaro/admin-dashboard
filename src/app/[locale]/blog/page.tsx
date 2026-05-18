import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';



export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'blog' });

  return {
    title: t('title') + ' | ZEENVARO',
  };
}

export default function BlogPage() {
  const t = useTranslations('blog');

  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <header className="bg-[#0F3D2E] text-white py-24 text-center">
        <div className="container-custom max-w-3xl space-y-6">
          <h1 className="text-5xl md:text-6xl font-heading font-bold">{t('title')}</h1>
          <p className="text-[#E8E2DC] text-lg leading-relaxed">
            {t('desc')}
          </p>
        </div>
      </header>
      
      <section className="py-20 text-center">
        <p className="text-[#6B6B6B] italic">{t('empty')}</p>
      </section>

      <section className="py-20 bg-[#F5EDE4]">
        <div className="container-custom max-w-xl text-center space-y-6">
           <h2 className="text-3xl font-heading font-bold text-[#0F3D2E]">{t('newsletter_title')}</h2>
           <p className="text-[#6B6B6B]">{t('newsletter_desc')}</p>
           <form className="flex gap-2 max-w-md mx-auto">
              <input type="email" placeholder={t('newsletter_placeholder')} className="flex-1 px-6 py-3 rounded-full border border-[#E8E2DC] focus:outline-none focus:border-[#C7A86B]" />
              <button type="submit" className="bg-[#0F3D2E] text-white px-8 rounded-full font-bold hover:bg-[#1A4D3D] transition-colors">{t('newsletter_btn')}</button>
           </form>
        </div>
      </section>
    </div>
  );
}