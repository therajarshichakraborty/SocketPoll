import { MarketingFooter, MarketingHeader } from "../../components/layout/Marketing";
import { useDocumentTitle } from "../../lib/hooks";
import { Features } from "./sections/Features";
import { FinalCta } from "./sections/FinalCta";
import { Hero } from "./sections/Hero";
import { HowItWorks } from "./sections/HowItWorks";
import { Stats, UseCases } from "./sections/Proof";
import { Realtime } from "./sections/Realtime";

export default function LandingPage() {
  useDocumentTitle("Real-time polls");
  return (
    <div className="min-h-screen bg-background">
      <MarketingHeader />
      <main>
        <Hero />
        <UseCases />
        <Stats />
        <Features />
        <HowItWorks />
        <Realtime />
        <FinalCta />
      </main>
      <MarketingFooter />
    </div>
  );
}
