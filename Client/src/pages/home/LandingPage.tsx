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
      <FinalCta />
      <MarketingFooter />
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: "01",
      t: "Write your question",
      d: "Add up to 20 questions with up to 10 options each. Preview exactly what voters will see.",
    },
    {
      n: "02",
      t: "Share the link",
      d: "Drop it in Slack, a slide or a chat. Voters open it on any device — no app, no sign-up.",
    },
    {
      n: "03",
      t: "Watch it come in",
      d: "Bars move as votes land. Close it when you're done, export the results, move on.",
    },
  ];
  return (
    <section id="how" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">How it works</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Live in under a minute.
        </h2>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl bg-border shadow-card md:grid-cols-3">
          {steps.map((s) => (
            <li key={s.n} className="bg-card p-7">
              <span className="font-mono text-sm text-muted-foreground">{s.n}</span>
              <h3 className="mt-6 text-base font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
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
