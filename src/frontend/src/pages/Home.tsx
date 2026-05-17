import { Layout } from "@/components/Layout";
import { CategoriesGrid } from "@/components/home/CategoriesGrid";
import { CreatorsShowcase } from "@/components/home/CreatorsShowcase";
import { CtaBanner } from "@/components/home/CtaBanner";
import { HeroSection } from "@/components/home/HeroSection";
import { PricingPreview } from "@/components/home/PricingPreview";
import { StatsBar } from "@/components/home/StatsBar";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { TrendingCarousel } from "@/components/home/TrendingCarousel";

export default function HomePage() {
  return (
    <Layout fullBleed>
      {/* Hero — full viewport dark cinematic */}
      <HeroSection />

      {/* Stats — animated counters */}
      <StatsBar />

      {/* Trending carousel */}
      <TrendingCarousel />

      {/* Categories grid */}
      <CategoriesGrid />

      {/* Popular creators */}
      <CreatorsShowcase />

      {/* Testimonials */}
      <TestimonialsSection />

      {/* Pricing preview */}
      <PricingPreview />

      {/* Final CTA */}
      <CtaBanner />
    </Layout>
  );
}
