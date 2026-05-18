import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Hero from '@/components/website/home/Hero';
import TrustBar from '@/components/website/home/TrustBar';
import ProblemSection from '@/components/website/home/ProblemSection';
import SolutionSection from '@/components/website/home/SolutionSection';
import FeaturedProducts from '@/components/website/home/FeaturedProducts';
import HowItWorks from '@/components/website/home/HowItWorks';
import BenefitsSection from '@/components/website/home/BenefitsSection';
import ReviewsSection from '@/components/website/home/ReviewsSection';
import FAQSection from '@/components/website/home/FAQSection';
import FinalCTA from '@/components/website/home/FinalCTA';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo.home' });

  return {
    title: t('title'),
    description: t('description'),
    openGraph: {
      title: t('title'),
      description: t('description'),
    }
  };
}

export default function HomePage() {
  return (
    <div className="flex flex-col overflow-x-hidden">
      <Hero />
      <TrustBar />
      <ProblemSection />
      <SolutionSection />
      <FeaturedProducts />
      <HowItWorks />
      <BenefitsSection />
      <ReviewsSection />
      <FAQSection />
      <FinalCTA />
    </div>
  );
}
