import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock3, Play, Zap } from "lucide-react";
import { ProductPreview } from "../../../components/ProductPreview";
import { Magnetic, Tilt } from "../../../components/motion";
import { Button } from "../../../components/ui/button";
import { useInterval } from "../../../lib/motion";

const AUDIENCES = ["the room", "your team", "the class", "your stream", "the hackathon"];

function RotatingWord() {
  const [index, setIndex] = useState(0);
  useInterval(() => setIndex((i) => (i + 1) % AUDIENCES.length), 2600);
  return (
    <span className="relative inline-block overflow-hidden pb-[0.08em] align-bottom">
      <span key={index} className="inline-block animate-word-in text-brand">
        {AUDIENCES[index]}
      </span>
    </span>
  );
}

function Countdown() {
  const [seconds, setSeconds] = useState(299);
  useInterval(() => setSeconds((s) => (s <= 0 ? 299 : s - 1)), 1000);
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  return (
    <span className="tabular font-mono">
      {mm}:{ss}
    </span>
  );
}

function LatencyChip() {
  const [ms, setMs] = useState(212);
  useInterval(() => setMs(180 + Math.round(Math.random() * 70)), 1400);
  return <span className="tabular font-mono">{ms}ms</span>;
}

function FloatingChip({
  className,
  delay = 0,
  children,
}: {
  className?: string;
  delay?: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`pointer-events-none absolute z-10 hidden animate-fade-up xl:block ${className ?? ""}`}
      style={{ animationDelay: `${600 + delay}ms` }}
    >
      <div
        className="flex animate-float items-center gap-2.5 rounded-xl border border-border bg-card/95 px-3 py-2 text-xs shadow-elevated backdrop-blur"
        style={{ animationDelay: `${delay}ms` }}
      >
        {children}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 32%, hsl(var(--brand) / 0.07), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl px-5 pb-24 pt-14 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <Link
            to="/register"
            className="group relative inline-flex animate-fade-up items-center gap-2 overflow-hidden rounded-full border border-border bg-card py-1 pl-1 pr-3 text-xs font-medium shadow-xs transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-card"
          >
            <span
              className="pointer-events-none absolute inset-0 animate-shine opacity-60"
              style={{
                backgroundImage:
                  "linear-gradient(110deg, transparent 40%, hsl(var(--brand) / 0.12) 50%, transparent 60%)",
                backgroundSize: "200% 100%",
              }}
            />
            <span className="relative inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-brand">
              <Zap className="size-3" /> Realtime
            </span>
            <span className="relative sm:hidden">Live results, zero refresh</span>
            <span className="relative hidden sm:inline">
              Results stream to every screen as votes land
            </span>
            <ArrowRight className="relative size-3 text-muted-foreground transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
          </Link>

          <h1 className="mt-8 animate-fade-up text-[42px] font-semibold leading-[1.04] tracking-[-0.04em] [animation-delay:80ms] sm:text-[68px]">
            Ask <RotatingWord />.
            <br />
            <span className="text-muted-foreground">Watch it answer, live.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-muted-foreground [animation-delay:160ms] sm:text-[17px]">
            SocketPoll turns a question into a shareable link in seconds. Every vote is pushed over
            WebSockets the moment it is cast, so nobody ever has to hit refresh.
          </p>

          <div className="mt-10 flex animate-fade-up flex-col items-center justify-center gap-3 [animation-delay:240ms] sm:flex-row">
            <Magnetic className="w-full sm:w-auto">
              <Button asChild size="lg" className="group h-12 w-full rounded-full px-6 sm:w-auto">
                <Link to="/register">
                  Create a free poll
                  <ArrowRight className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
                </Link>
              </Button>
            </Magnetic>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="group h-12 w-full rounded-full px-6 sm:w-auto"
            >
              <a href="#how">
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-out-expo group-hover:scale-110">
                  <Play className="!size-2.5 translate-x-px fill-current" />
                </span>
                See how it works
              </a>
            </Button>
          </div>

          <ul className="mt-6 flex animate-fade-up flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground [animation-delay:320ms]">
            {["No credit card", "Voters need no account", "Open source"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-success" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto mt-16 max-w-3xl animate-fade-up [animation-delay:400ms]">
              <FloatingChip className="-left-60 top-28">
                <span className="flex size-7 items-center justify-center rounded-lg bg-success-soft text-success">
                  <CheckCircle2 className="size-4" />
                </span>
                <span>
                  <span className="block font-medium">Vote delivered</span>
                  <span className="text-muted-foreground">
                    to 42 screens in <LatencyChip />
                  </span>
                </span>
              </FloatingChip>
              <FloatingChip className="-right-60 top-56" delay={1200}>
                <span className="flex -space-x-1.5">
                  {["A", "M", "K"].map((l, i) => (
                    <span
                      key={l}
                      className="flex size-6 items-center justify-center rounded-full border-2 border-card bg-muted text-2xs font-semibold"
                      style={{ zIndex: 3 - i }}
                    >
                      {l}
                    </span>
                  ))}
                </span>
                <span>
                  <span className="block font-medium">Live presence</span>
                  <span className="text-muted-foreground">See who is watching</span>
                </span>
              </FloatingChip>
              <FloatingChip className="-left-56 bottom-20" delay={2400}>
                <span className="flex size-7 items-center justify-center rounded-lg bg-warning-soft text-warning">
                  <Clock3 className="size-4" />
                </span>
                <span>
                  <span className="block font-medium">Auto-closes</span>
                  <span className="text-muted-foreground">
                    in <Countdown />
                  </span>
                </span>
              </FloatingChip>
          <div className="absolute -inset-4 rounded-[28px] border border-border bg-muted/40 sm:-inset-6" />
          <Tilt className="relative">
            <ProductPreview interactive />
          </Tilt>
        </div>
      </div>
    </section>
  );
}
