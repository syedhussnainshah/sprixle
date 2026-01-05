import { Hero, Features } from "@/components";
import { EarlySupportCircle } from "@/components/layout/EarlySupportCircle";
import { FrequentlyQuestions } from "@/components/layout/FrequentlyQuestions";
import PricingSection from "@/components/layout/PricingSection";
import { TestimonialWildcrafted } from "@/components/layout/TestimonialWildcrafted";
import MomentumQuoteSection from "@/components/layout/MomentumQuoteSection";
import WhyPeopleChooseSprixle from "@/components/layout/WhyPeopleChooseSprixle";
import SeeSprixleInAction from "@/components/layout/SeeSprixleInAction";
import WhyPeopleBenefit from "@/components/layout/WhyPeopleBenefit";


export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Hero />
      <Features />
      <WhyPeopleBenefit />
      <SeeSprixleInAction />
      <WhyPeopleChooseSprixle />
      <MomentumQuoteSection />
      <PricingSection />
      <TestimonialWildcrafted />
      <EarlySupportCircle />
      <FrequentlyQuestions />
    </div>
  );
}
