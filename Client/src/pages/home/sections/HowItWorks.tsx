import { useEffect, useState } from "react";
import { Check, Copy, Link2, Mail, MessageSquare, Plus, Presentation } from "lucide-react";
import { ProductPreview } from "../../../components/ProductPreview";
import { Reveal } from "../../../components/motion";
import { useInView, usePrefersReducedMotion } from "../../../lib/motion";
import { cn } from "../../../lib/utils";

const STEP_MS = 6000;

const STEPS = [
  {
    title: "Write your question",
    body: "Add up to 20 questions with up to 10 options each, and preview exactly what voters will see.",
  },
  {
    title: "Share the link",
    body: "Drop it in a chat, a slide or an email. Voters open it on any device with no app and no sign-up.",
  },
  {
    title: "Watch it come in",
    body: "Bars move as votes land. Close it when you are done, export the results and move on.",
  },
];

const QUESTION = "Where should the team offsite be?";
const OPTIONS = ["Goa", "Manali", "Pondicherry"];

function useTyped(text: string, active: boolean, speed = 45) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    setCount(0);
    const id = setInterval(() => setCount((c) => (c >= text.length ? c : c + 1)), speed);
    return () => clearInterval(id);
  }, [text, active, speed]);
  return text.slice(0, count);
}

function BuilderVisual({ active }: { active: boolean }) {
  const typed = useTyped(QUESTION, active);
  const done = typed.length === QUESTION.length;
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-elevated">
      <p className="text-xs font-medium text-muted-foreground">Question 1</p>
      <div className="mt-2 flex h-11 items-center rounded-lg border border-ring/50 px-3 text-sm ring-4 ring-ring/10">
        {typed}
        <span className="ml-px inline-block h-4 w-px animate-blink bg-foreground" />
      </div>
      <div className="mt-4 space-y-2">
        {OPTIONS.map((o, i) => (
          <div
            key={o}
            className={cn(
              "flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm transition-[opacity,transform] duration-500 ease-out-expo",
              done ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
            )}
            style={{ transitionDelay: done ? `${i * 140}ms` : "0ms" }}
          >
            <span className="size-4 rounded-full border border-border-strong" />
            {o}
          </div>
        ))}
        <div
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground transition-opacity delay-500 duration-500",
            done ? "opacity-100" : "opacity-0",
          )}
        >
          <Plus className="size-4" /> Add option
        </div>
      </div>
    </div>
  );
}

function ShareVisual({ active }: { active: boolean }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!active) return;
    setCopied(false);
    const id = setTimeout(() => setCopied(true), 1200);
    return () => clearTimeout(id);
  }, [active]);
  const targets = [
    { icon: MessageSquare, label: "Team chat" },
    { icon: Presentation, label: "Slides" },
    { icon: Mail, label: "Email" },
  ];
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-elevated">
      <p className="text-sm font-medium">Your poll is live</p>
      <p className="mt-1 text-xs text-muted-foreground">Anyone with this link can vote.</p>
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-muted/40 p-1.5 pl-3">
        <Link2 className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate font-mono text-xs">
          socketpoll.app/poll/team-offsite
        </span>
        <button
          type="button"
          onClick={() => setCopied(true)}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-300",
            copied ? "bg-success text-white" : "bg-primary text-primary-foreground",
          )}
        >
          {copied ? (
            <>
              <Check className="size-3.5 animate-pop" strokeWidth={3} /> Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5" /> Copy
            </>
          )}
        </button>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {targets.map(({ icon: Icon, label }, i) => (
          <div
            key={label}
            className={cn(
              "flex flex-col items-center gap-2 rounded-lg border border-border py-3 text-xs text-muted-foreground transition-[opacity,transform] duration-500 ease-out-expo",
              copied ? "translate-y-0 opacity-100" : "translate-y-2 opacity-40",
            )}
            style={{ transitionDelay: `${i * 100}ms` }}
          >
            <Icon className="size-4 text-foreground" />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function HowItWorks() {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, threshold: 0.3 });
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0);
  const reduced = usePrefersReducedMotion();

  const select = (i: number) => {
    setActive(i);
    setCycle((c) => c + 1);
  };

  return (
    <section id="how" className="scroll-mt-8 border-t border-border">
      <div ref={ref} className="mx-auto max-w-6xl px-5 py-24">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">How it works</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-[42px] sm:leading-[1.1]">
            Live in under a minute.
          </h2>
        </Reveal>

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <ol className="space-y-2">
            {STEPS.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={() => select(i)}
                    className={cn(
                      "relative w-full overflow-hidden rounded-xl border p-5 text-left transition-[background-color,border-color,box-shadow] duration-300",
                      on
                        ? "border-border bg-card shadow-card"
                        : "border-transparent hover:bg-muted/50",
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs transition-colors duration-300",
                          on
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground",
                        )}
                      >
                        {i + 1}
                      </span>
                      <div>
                        <h3
                          className={cn(
                            "text-base font-semibold transition-colors",
                            !on && "text-muted-foreground",
                          )}
                        >
                          {s.title}
                        </h3>
                        <div
                          className={cn(
                            "grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo",
                            on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                          )}
                        >
                          <p className="overflow-hidden text-sm leading-relaxed text-muted-foreground">
                            <span className="block pt-1.5">{s.body}</span>
                          </p>
                        </div>
                      </div>
                    </div>
                    {on && !reduced && (
                      <span className="absolute inset-x-0 bottom-0 h-0.5 bg-muted">
                        <span
                          key={cycle}
                          className="block h-full origin-left animate-progress bg-brand"
                          style={{
                            animationDuration: `${STEP_MS}ms`,
                            animationPlayState: inView ? "running" : "paused",
                          }}
                          onAnimationEnd={() => select((active + 1) % STEPS.length)}
                        />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="relative min-h-[380px]">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={cn(
                  "absolute inset-0 flex items-center transition-[opacity,transform,filter] duration-500 ease-out-expo",
                  i === active
                    ? "translate-y-0 opacity-100 blur-0"
                    : "pointer-events-none translate-y-3 opacity-0 blur-[2px]",
                )}
                aria-hidden={i !== active}
              >
                <div className="w-full">
                  {i === 0 && <BuilderVisual active={active === 0 && inView} />}
                  {i === 1 && <ShareVisual active={active === 1 && inView} />}
                  {i === 2 && <ProductPreview compact />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
