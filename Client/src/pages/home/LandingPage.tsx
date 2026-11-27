import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  Download,
  Fingerprint,
  Radio,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { MarketingFooter, MarketingHeader } from "../../components/layout/Marketing";
import { Hero } from "./sections/Hero";
import { Stats, UseCases } from "./sections/Proof";
import { Features } from "./sections/Features";
import { HowItWorks } from "./sections/HowItWorks";
import { Realtime } from "./sections/Realtime";
import { Sparkline } from "../../components/poll";
import { Button } from "../../components/ui/button";
import { useDocumentTitle } from "../../lib/hooks";
import { cn, modKey } from "../../lib/utils";

export default function LandingPage() {
  useDocumentTitle("Real-time polls");
  return (
    <div className="min-h-screen">
      <MarketingHeader />
      <Hero />
      <UseCases />
      <Stats />
      <Features />
      <HowItWorks />
      <Realtime />
      <FinalCta />
      <MarketingFooter />
    </div>
  );
}

function FinalCta() {
  return (
    <section className="px-5 pb-24">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-2xl bg-primary px-8 py-16 text-center text-primary-foreground sm:py-20">
        <div className="pointer-events-none absolute -bottom-40 left-1/2 h-72 w-[640px] -translate-x-1/2 rounded-full bg-brand/40 blur-3xl" />
        <h2 className="relative text-3xl font-semibold tracking-tight text-primary-foreground sm:text-4xl">
          Your next question deserves a live answer.
        </h2>
        <p className="relative mx-auto mt-4 max-w-md text-primary-foreground/70">
          Create a poll in seconds. Free for personal use.
        </p>
        <Button asChild size="lg" variant="brand" className="relative mt-8">
          <Link to="/register">
            Get started <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
