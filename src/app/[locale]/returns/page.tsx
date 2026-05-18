import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';



export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'legal.returns' });

  return {
    title: t('title') + ' | ZEENVARO',
  };
}

export default function LegalPage() {
  const t = useTranslations('legal.returns');

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-20">
      <div className="container-custom max-w-3xl space-y-12">
        <h1 className="text-4xl md:text-5xl font-heading font-bold text-[#0F3D2E] text-center">{t('title')}</h1>
        <div className="bg-white p-8 md:p-12 rounded-[32px] border border-[#E8E2DC] shadow-sm space-y-6 text-[#6B6B6B] leading-relaxed">
           <p className="text-lg italic">&ldquo;{t('content')}&rdquo;</p>
           
           <div className="grid md:grid-cols-2 gap-8 pt-8">
              <div className="p-8 bg-[#F5EDE4] rounded-[24px] space-y-3">
                 <h3 className="font-bold font-heading text-[#0F3D2E] text-xl">{t('eligibility_title')}</h3>
                 <p className="text-sm">{t('eligibility_desc')}</p>
              </div>
              <div className="p-8 bg-[#FAF8F5] border border-[#E8E2DC] rounded-[24px] space-y-3">
                 <h3 className="font-bold font-heading text-[#0F3D2E] text-xl">{t('process_title')}</h3>
                 <p className="text-sm">{t('process_desc')}</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}