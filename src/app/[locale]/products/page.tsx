import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ProductsClient from './ProductsClient';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo.products' });

  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
    }
  };
}

export default function ProductsPage() {
  return <ProductsClient />;
}
