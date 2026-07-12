import Hero from "@/components/Hero";
import CategoryCircles from "@/components/CategoryCircles";
import BenefitsStrip from "@/components/BenefitsStrip";
import BestSellers from "@/components/BestSellers";
import Categories from "@/components/Categories";
import ViralSection from "@/components/ViralSection";
import KitsSection from "@/components/KitsSection";
import SocialProof from "@/components/SocialProof";
import StoreSection from "@/components/StoreSection";
import InstagramFeed from "@/components/InstagramFeed";
import Newsletter from "@/components/Newsletter";

export default function Home() {
  return (
    <>
      <Hero />
      <CategoryCircles />
      <BenefitsStrip />
      <BestSellers />
      <Categories />
      <ViralSection />
      <KitsSection />
      <SocialProof />
      <StoreSection />
      <InstagramFeed />
      <Newsletter />
    </>
  );
}
