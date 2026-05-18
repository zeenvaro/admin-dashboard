import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Mail, MessageCircle, MapPin } from 'lucide-react';
import { Metadata } from 'next';



export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contact_info' });

  return {
    title: t('title') + ' | ZEENVARO',
  };
}

export default function ContactPage() {
  const t = useTranslations('contact_info');

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-20">
      <div className="container-custom max-w-5xl space-y-16">
        <div className="text-center space-y-4">
           <h1 className="font-heading text-5xl font-bold text-[#0F3D2E]">{t('title')}</h1>
           <p className="text-[#6B6B6B] max-w-2xl mx-auto text-lg">{t('desc')}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
           <div className="bg-white p-8 rounded-[24px] border border-[#E8E2DC] shadow-sm space-y-4 text-center">
              <div className="w-16 h-16 bg-[#F5EDE4] rounded-full flex items-center justify-center mx-auto text-[#C7A86B]">
                 <MessageCircle size={32} />
              </div>
              <h3 className="text-xl font-bold font-heading text-[#0F3D2E]">{t('whatsapp')}</h3>
              <p className="text-sm text-[#6B6B6B]">{t('whatsapp_desc')}</p>
              <button className="w-full bg-[#25D366] text-white py-3 rounded-full font-bold mt-2 shadow-md hover:bg-[#128C7E] transition-colors">
                 {t('chat_now')}
              </button>
           </div>

           <div className="bg-white p-8 rounded-[24px] border border-[#E8E2DC] shadow-sm space-y-4 text-center">
              <div className="w-16 h-16 bg-[#F5EDE4] rounded-full flex items-center justify-center mx-auto text-[#C7A86B]">
                 <Mail size={32} />
              </div>
              <h3 className="text-xl font-bold font-heading text-[#0F3D2E]">{t('email')}</h3>
              <p className="text-sm text-[#6B6B6B]">{t('email_desc')}</p>
              <a href={`mailto:${t('email_val')}`} className="block text-[#0F3D2E] font-bold hover:text-[#C7A86B] pt-3">
                 {t('email_val')}
              </a>
           </div>

           <div className="bg-white p-8 rounded-[24px] border border-[#E8E2DC] shadow-sm space-y-4 text-center">
              <div className="w-16 h-16 bg-[#F5EDE4] rounded-full flex items-center justify-center mx-auto text-[#C7A86B]">
                 <MapPin size={32} />
              </div>
              <h3 className="text-xl font-bold font-heading text-[#0F3D2E]">{t('address')}</h3>
              <p className="text-sm text-[#6B6B6B] pt-3 font-medium">{t('address_val')}</p>
           </div>
        </div>

        <div className="bg-[#0F3D2E] text-white p-12 rounded-[32px] shadow-lg space-y-4 text-center max-w-3xl mx-auto">
           <h2 className="text-2xl font-bold font-heading">{t('data_deletion_title')}</h2>
           <p className="text-[#E8E2DC] leading-relaxed">
              {t('data_deletion_desc')}
           </p>
        </div>
      </div>
    </div>
  );
}