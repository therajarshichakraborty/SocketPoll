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

function Tile({
  icon,
  title,
  body,
  className,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl bg-card p-6 shadow-card",
        className,
      )}
    >
      <div className="flex size-8 items-center justify-center rounded-md border border-border bg-muted/60 text-foreground [&_svg]:size-4">
        {icon}
      </div>
      <h3 className="mt-5 text-[15px] font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
      {children && <div className="mt-6 flex-1">{children}</div>}
    </div>
  );
}

function Features() {
  return (
    <section id="features" className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">Product</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything a live poll needs. Nothing it doesn't.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Built for stand-ups, all-hands, lectures and streams — anywhere you need a quick, honest
            read of the room.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <Tile
            className="md:col-span-2"
            icon={<Radio />}
            title="Results that move"
            body="Every vote is broadcast over WebSockets to everyone watching. Bursts are coalesced, so a viral poll stays smooth for viewers and cheap for the database."
          >
            <div className="space-y-2">
              {[
                ["Feature-flag rollout", 46, true],
                ["Ship it Friday", 22, false],
                ["Wait for QA sign-off", 18, false],
              ].map(([t, p, lead]) => (
                <div
                  key={t as string}
                  className="relative overflow-hidden rounded-md border border-border px-3 py-2 text-sm"
                >
                  <div
                    className={cn(
                      "absolute inset-y-0 left-0",
                      lead ? "bg-brand/[0.14]" : "bg-muted",
                    )}
                    style={{ width: `${p}%` }}
                  />
                  <div className="relative flex justify-between">
                    <span className={cn(lead && "font-medium")}>{t}</span>
                    <span className="tabular font-medium">{p}%</span>
                  </div>
                </div>
              ))}
            </div>
          </Tile>

          <Tile
            icon={<ShieldCheck />}
            title="One person, one vote"
            body="Duplicate ballots are rejected by a unique index — not just a client check — so results hold up even under concurrent submits."
          >
            <div className="rounded-md border border-border bg-muted/40 p-3 font-mono text-2xs leading-relaxed text-muted-foreground">
              <span className="text-success">201</span> POST /polls/…/vote
              <br />
              <span className="text-warning">409</span> POST /polls/…/vote
              <br />
              <span className="text-foreground">↳ already responded</span>
            </div>
          </Tile>

          <Tile
            icon={<Fingerprint />}
            title="Anonymous or signed-in"
            body="Open a poll to anyone with the link, or require sign-in for one response per account."
          />
          <Tile
            icon={<BarChart3 />}
            title="Analytics you'll actually read"
            body="Hourly and daily response timelines, completion rate, and who's watching right now."
          >
            <Sparkline values={[2, 4, 3, 6, 5, 9, 7, 12, 10, 15, 13, 18]} className="h-12" />
          </Tile>
          <Tile
            icon={<CalendarClock />}
            title="Closes itself"
            body="Set an expiry and the poll stops accepting votes on time — or close and reopen it by hand."
          />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Tile
            icon={<Download />}
            title="Export in one click"
            body="Download results as CSV for the board deck, the retro doc or your own analysis."
          />
          <Tile
            icon={<Zap />}
            title="Fast to make"
            body={`Keyboard-first builder with a live preview. Enter adds an option, ${modKey}+Enter publishes.`}
          />
        </div>
      </div>
    </section>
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
