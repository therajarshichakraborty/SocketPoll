import {
  Briefcase,
  Code2,
  GraduationCap,
  Megaphone,
  MonitorPlay,
  Presentation,
  RefreshCcw,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { CountUp, Marquee, Reveal } from "../../../components/motion";

const USE_CASES = [
  { icon: Users, label: "Daily stand-ups" },
  { icon: Presentation, label: "All-hands" },
  { icon: GraduationCap, label: "Lectures" },
  { icon: MonitorPlay, label: "Livestreams" },
  { icon: RefreshCcw, label: "Sprint retros" },
  { icon: Code2, label: "Hackathons" },
  { icon: Briefcase, label: "Client workshops" },
  { icon: Megaphone, label: "Town halls" },
  { icon: Trophy, label: "Quiz nights" },
  { icon: Sparkles, label: "Product launches" },
];

const STATS = [
  { value: 250, suffix: "ms", label: "Vote to every connected screen" },
  { value: 20, label: "Questions in a single poll" },
  { value: 10, label: "Options per question" },
  { value: 0, label: "Installs needed for voters" },
];

export function UseCases() {
  return (
    <section className="pb-6">
      <Reveal className="mx-auto max-w-6xl px-5">
        <p className="text-center text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
          Made for every kind of room
        </p>
        <Marquee className="mt-6">
          {USE_CASES.map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
            >
              <Icon className="size-4" /> {label}
            </span>
          ))}
        </Marquee>
      </Reveal>
    </section>
  );
}

export function Stats() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 80} className="bg-card">
            <div className="group p-6 sm:p-8">
              <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
                <CountUp value={s.value} />
                {s.suffix && (
                  <span className="ml-0.5 text-2xl text-muted-foreground sm:text-3xl">
                    {s.suffix}
                  </span>
                )}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{s.label}</p>
              <span className="mt-5 block h-px w-8 bg-brand transition-[width] duration-500 ease-out-expo group-hover:w-16" />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
