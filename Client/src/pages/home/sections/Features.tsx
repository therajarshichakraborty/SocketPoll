import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarClock,
  Check,
  Download,
  FileSpreadsheet,
  Fingerprint,
  Globe2,
  Lock,
  Radio,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Reveal, SpotlightCard } from "../../../components/motion";
import { Spinner } from "../../../components/ui/button";
import { useInView, useInterval } from "../../../lib/motion";
import { cn, modKey } from "../../../lib/utils";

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
    <SpotlightCard className={cn("flex flex-col", className)}>
      <div className="flex h-full flex-col p-6">
        <div className="flex size-9 items-center justify-center rounded-lg border border-border bg-muted/60 text-foreground transition-[transform,color,border-color] duration-500 ease-out-expo group-hover/spot:-rotate-6 group-hover/spot:scale-110 group-hover/spot:border-brand/30 group-hover/spot:text-brand [&_svg]:size-4">
          {icon}
        </div>
        <h3 className="mt-5 text-[15px] font-semibold">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
        {children && <div className="mt-6 flex flex-1 flex-col justify-end">{children}</div>}
      </div>
    </SpotlightCard>
  );
}

const LIVE_OPTIONS = ["Feature-flag rollout", "Ship it Friday", "Wait for QA sign-off"];

function LiveBars() {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false });
  const [values, setValues] = useState([46, 22, 18]);
  useInterval(
    () =>
      setValues((v) => {
        const next = v.map((x) =>
          Math.max(8, Math.min(70, x + Math.round(Math.random() * 14 - 7))),
        );
        const total = next.reduce((a, b) => a + b, 0);
        return next.map((x) => Math.round((x / total) * 100));
      }),
    inView ? 1600 : null,
  );
  const lead = values.indexOf(Math.max(...values));
  return (
    <div ref={ref} className="space-y-2">
      {LIVE_OPTIONS.map((t, i) => (
        <div
          key={t}
          className="relative overflow-hidden rounded-lg border border-border px-3 py-2 text-sm"
        >
          <div
            className={cn(
              "absolute inset-y-0 left-0 transition-[width,background-color] duration-700 ease-out-expo",
              i === lead ? "bg-brand/[0.14]" : "bg-muted",
            )}
            style={{ width: `${values[i]}%` }}
          />
          <div className="relative flex justify-between">
            <span className={cn("transition-[font-weight]", i === lead && "font-medium")}>{t}</span>
            <span className="tabular font-medium">{values[i]}%</span>
          </div>
        </div>
      ))}
    </div>
  );
}

const LOG = [
  { code: "201", tone: "text-success", text: "POST /api/polls/q3/vote" },
  { code: "409", tone: "text-warning", text: "POST /api/polls/q3/vote" },
  { code: "", tone: "", text: "already responded to this poll" },
];

function IntegrityLog() {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false });
  const [step, setStep] = useState(0);
  useInterval(() => setStep((s) => (s + 1) % (LOG.length + 2)), inView ? 900 : null);
  return (
    <div
      ref={ref}
      className="rounded-lg border border-border bg-muted/40 p-3 font-mono text-2xs leading-relaxed text-muted-foreground"
    >
      {LOG.map((line, i) => (
        <div
          key={i}
          className={cn(
            "transition-[opacity,transform] duration-300 ease-out-expo",
            step > i ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0",
          )}
        >
          {line.code ? (
            <>
              <span className={line.tone}>{line.code}</span> {line.text}
            </>
          ) : (
            <span className="text-foreground">&rarr; {line.text}</span>
          )}
        </div>
      ))}
      <span className="inline-block h-3 w-1.5 translate-y-0.5 animate-blink bg-foreground/60" />
    </div>
  );
}

function AccessToggle() {
  const [locked, setLocked] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setLocked((l) => !l)}
      className="group/toggle flex w-full items-center justify-between rounded-lg border border-border bg-card px-3 py-2.5 text-left text-sm transition-colors hover:border-border-strong"
      aria-pressed={locked}
    >
      <span className="flex items-center gap-2">
        <span className="relative flex size-6 items-center justify-center overflow-hidden rounded-md bg-muted">
          <Globe2
            className={cn(
              "absolute size-3.5 transition-all duration-300 ease-out-expo",
              locked ? "-translate-y-5 opacity-0" : "translate-y-0 opacity-100",
            )}
          />
          <Lock
            className={cn(
              "absolute size-3.5 transition-all duration-300 ease-out-expo",
              locked ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0",
            )}
          />
        </span>
        {locked ? "Signed-in voters only" : "Anyone with the link"}
      </span>
      <span
        className={cn(
          "relative h-5 w-9 rounded-full transition-colors duration-300",
          locked ? "bg-primary" : "bg-border-strong",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-out-expo",
            locked ? "translate-x-[18px]" : "translate-x-0.5",
          )}
        />
      </span>
    </button>
  );
}

const SPARK = [2, 4, 3, 6, 5, 9, 7, 12, 10, 15, 13, 18];

function DrawnSparkline() {
  const [ref, inView] = useInView<SVGSVGElement>();
  const w = 100;
  const h = 32;
  const max = Math.max(...SPARK);
  const pts = SPARK.map((v, i) => [(i / (SPARK.length - 1)) * w, h - (v / max) * (h - 4) - 2]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg ref={ref} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-14 w-full">
      <path
        d={`${d} L${w},${h} L0,${h} Z`}
        className={cn(
          "fill-brand/10 transition-opacity delay-500 duration-700",
          inView ? "opacity-100" : "opacity-0",
        )}
      />
      <path
        d={d}
        pathLength={1}
        className="fill-none stroke-brand transition-[stroke-dashoffset] duration-[1600ms] ease-out-expo"
        strokeWidth={1.75}
        strokeDasharray={1}
        strokeDashoffset={inView ? 0 : 1}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function CloseTimer() {
  const total = 60;
  const [ref, inView] = useInView<HTMLDivElement>({ once: false });
  const [left, setLeft] = useState(total);
  useInterval(() => setLeft((s) => (s <= 0 ? total : s - 1)), inView ? 1000 : null);
  const r = 15;
  const c = 2 * Math.PI * r;
  const closed = left === 0;
  return (
    <div ref={ref} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5">
      <svg viewBox="0 0 36 36" className="size-9 -rotate-90">
        <circle cx="18" cy="18" r={r} className="fill-none stroke-muted" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r={r}
          className="fill-none stroke-brand transition-[stroke-dashoffset] duration-1000 ease-linear"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - left / total)}
        />
      </svg>
      <div className="text-sm">
        <p className="font-medium">{closed ? "Poll closed" : "Closes automatically"}</p>
        <p className="tabular font-mono text-xs text-muted-foreground">
          {closed ? "No more votes accepted" : `00:${String(left).padStart(2, "0")} remaining`}
        </p>
      </div>
    </div>
  );
}

function ExportButton() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const id = setTimeout(
      () => setState(state === "busy" ? "done" : "idle"),
      state === "busy" ? 900 : 1800,
    );
    return () => clearTimeout(id);
  }, [state]);
  return (
    <button
      type="button"
      onClick={() => state === "idle" && setState("busy")}
      className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm transition-colors hover:border-border-strong hover:bg-muted/40"
    >
      <span className="flex items-center gap-2">
        <FileSpreadsheet className="size-4 text-success" />
        <span className="font-mono text-xs">q3-launch-results.csv</span>
      </span>
      <span className="flex size-6 items-center justify-center">
        {state === "idle" && <Download className="size-4 text-muted-foreground" />}
        {state === "busy" && <Spinner className="size-4 text-muted-foreground" />}
        {state === "done" && <Check className="size-4 animate-pop text-success" strokeWidth={3} />}
      </span>
    </button>
  );
}

const KEYS = [["Enter"], [modKey, "Enter"]];

function KeyboardDemo() {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false });
  const [active, setActive] = useState(-1);
  useInterval(() => setActive((a) => (a + 1) % (KEYS.length + 1)), inView ? 1100 : null);
  const labels = ["Add an option", "Publish the poll"];
  return (
    <div ref={ref} className="space-y-2">
      {KEYS.map((combo, i) => (
        <div
          key={i}
          className={cn(
            "flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors duration-300",
            active === i ? "border-brand/30 bg-brand-soft/60" : "border-border",
          )}
        >
          <span className={cn(active === i ? "text-foreground" : "text-muted-foreground")}>
            {labels[i]}
          </span>
          <span className="flex gap-1">
            {combo.map((k) => (
              <kbd
                key={k}
                className={cn(
                  "inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-border bg-card px-1.5 font-mono text-2xs font-medium shadow-[0_1px_0_0_hsl(var(--border-strong))] transition-transform duration-150",
                  active === i && "translate-y-px shadow-none",
                )}
              >
                {k}
              </kbd>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

export function Features() {
  return (
    <section id="features" className="scroll-mt-8">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">Product</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-[42px] sm:leading-[1.1]">
            Everything a live poll needs. Nothing it does not.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Built for stand-ups, all-hands, lectures and streams, anywhere you need a quick and
            honest read of the room. Hover and click around, every tile is live.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          <Reveal className="md:col-span-2">
            <Tile
              className="h-full"
              icon={<Radio />}
              title="Results that move"
              body="Every vote is broadcast over WebSockets to everyone watching. Bursts are coalesced into a single update every 250ms, so a busy poll stays smooth for viewers and cheap for the database."
            >
              <LiveBars />
            </Tile>
          </Reveal>
          <Reveal delay={80}>
            <Tile
              className="h-full"
              icon={<ShieldCheck />}
              title="One person, one vote"
              body="Duplicate ballots are rejected by a unique index in PostgreSQL, not just a client check, so results hold up under concurrent submits."
            >
              <IntegrityLog />
            </Tile>
          </Reveal>
          <Reveal>
            <Tile
              className="h-full"
              icon={<Fingerprint />}
              title="Anonymous or signed-in"
              body="Open a poll to anyone with the link, or require sign-in for one response per account."
            >
              <AccessToggle />
            </Tile>
          </Reveal>
          <Reveal delay={80}>
            <Tile
              className="h-full"
              icon={<BarChart3 />}
              title="Analytics you will actually read"
              body="Hourly and daily response timelines, completion rate and live presence."
            >
              <DrawnSparkline />
            </Tile>
          </Reveal>
          <Reveal delay={160}>
            <Tile
              className="h-full"
              icon={<CalendarClock />}
              title="Closes itself"
              body="Set an expiry and the poll stops accepting votes on time, or close and reopen it by hand."
            >
              <CloseTimer />
            </Tile>
          </Reveal>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Reveal>
            <Tile
              className="h-full"
              icon={<Download />}
              title="Export in one click"
              body="Download results as CSV for the board deck, the retro doc or your own analysis."
            >
              <ExportButton />
            </Tile>
          </Reveal>
          <Reveal delay={80}>
            <Tile
              className="h-full"
              icon={<Zap />}
              title="Fast to make"
              body="A keyboard-first builder with a live preview of exactly what voters will see."
            >
              <KeyboardDemo />
            </Tile>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
