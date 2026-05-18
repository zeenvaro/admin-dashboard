import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';



export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'about' });

  return {
    title: t('title') + ' | ZEENVARO',
  };
}

export default function AboutPage() {
  const t = useTranslations('about');

  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <header className="py-24 text-center border-b border-[#E8E2DC] bg-white">
        <div className="container-custom max-w-4xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#C7A86B] mb-4 block">Zeenvaro</span>
          <h1 className="text-4xl md:text-6xl font-heading font-bold text-[#0F3D2E] leading-tight mb-8">{t('title')}</h1>
          <p className="text-xl text-[#6B6B6B] leading-relaxed max-w-2xl mx-auto italic">
            &ldquo;{t('story')}&rdquo;
          </p>
        </div>
      </header>

      <section className="py-20">
        <div className="container-custom max-w-5xl">
          <div className="grid md:grid-cols-2 gap-12 text-left rtl:text-right">
            <div className="space-y-4 bg-white p-10 rounded-[32px] border border-[#E8E2DC]">
              <h2 className="text-2xl font-bold font-heading text-[#0F3D2E]">{t('mission_title')}</h2>
              <p className="text-[#6B6B6B] leading-relaxed">
                {t('mission_desc')}
              </p>
            </div>
            <div className="space-y-4 bg-[#0F3D2E] text-white p-10 rounded-[32px] shadow-lg">
              <h2 className="text-2xl font-bold font-heading text-[#F5EDE4]">{t('quality_title')}</h2>
              <p className="text-[#E8E2DC] leading-relaxed">
                {t('quality_desc')}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}