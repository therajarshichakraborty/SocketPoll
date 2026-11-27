import { useState } from "react";
import { Database, Monitor, Radio, Server, Smartphone } from "lucide-react";
import { Reveal } from "../../../components/motion";
import { cn } from "../../../lib/utils";

const NODES = [
  { icon: Smartphone, title: "Voter", sub: "Any browser" },
  { icon: Server, title: "Express API", sub: "Validates with Zod" },
  { icon: Database, title: "PostgreSQL", sub: "Unique vote index" },
  { icon: Radio, title: "Socket.IO", sub: "Coalesced every 250ms" },
  { icon: Monitor, title: "Every viewer", sub: "Results re-render" },
];

const STACK = [
  "React 18",
  "TypeScript",
  "Vite",
  "Tailwind CSS",
  "Zustand",
  "Socket.IO",
  "Express 5",
  "Drizzle ORM",
  "PostgreSQL",
  "Zod",
  "JWT",
  "Bun",
];

const SNIPPETS = {
  client: [
    ["kw", "const "],
    ["", "socket = io(API_URL, { auth: { token } });\n\n"],
    ["", "socket."],
    ["fn", "emit"],
    ["", "("],
    ["str", '"join_poll"'],
    ["", ", pollId);\n\n"],
    ["", "socket."],
    ["fn", "on"],
    ["", "("],
    ["str", '"vote_update"'],
    ["", ", ({ results, totalVotes }) => {\n  "],
    ["fn", "render"],
    ["", "(results);\n});\n\n"],
    ["", "socket."],
    ["fn", "on"],
    ["", "("],
    ["str", '"presence"'],
    ["", ", ({ viewers }) => "],
    ["fn", "setViewers"],
    ["", "(viewers));"],
  ],
  server: [
    ["kw", "const "],
    ["", "COALESCE_MS = "],
    ["num", "250"],
    ["", ";\n\n"],
    ["kw", "export function "],
    ["fn", "emitVoteUpdate"],
    ["", "(pollId: string) {\n  "],
    ["kw", "if "],
    ["", "(pending."],
    ["fn", "has"],
    ["", "(pollId)) "],
    ["kw", "return"],
    ["", ";\n  pending."],
    ["fn", "set"],
    ["", "(pollId, "],
    ["fn", "setTimeout"],
    ["", "("],
    ["kw", "async "],
    ["", "() => {\n    pending."],
    ["fn", "delete"],
    ["", "(pollId);\n    "],
    ["kw", "const "],
    ["", "{ results } = "],
    ["kw", "await "],
    ["fn", "getPollResults"],
    ["", "(pollId);\n    "],
    ["fn", "getIO"],
    ["", "().to(pollRoom(pollId))."],
    ["fn", "emit"],
    ["", "("],
    ["str", '"vote_update"'],
    ["", ", { pollId, results });\n  }, COALESCE_MS));\n}"],
  ],
} as const;

const TONES: Record<string, string> = {
  kw: "text-[#c678dd]",
  fn: "text-[#61afef]",
  str: "text-[#98c379]",
  num: "text-[#d19a66]",
  "": "text-white/80",
};

function Pipeline() {
  return (
    <div className="relative">
      <div className="grid gap-3 md:grid-cols-5 md:gap-0">
        {NODES.map(({ icon: Icon, title, sub }, i) => (
          <div key={title} className="relative flex items-center md:flex-col">
            <Reveal delay={i * 90} className="relative z-10 w-full md:px-4">
              <div className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 shadow-xs transition-[transform,box-shadow,border-color] duration-300 ease-out-expo hover:-translate-y-1 hover:border-border-strong hover:shadow-elevated md:flex-col md:text-center">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground transition-colors duration-300 group-hover:bg-brand-soft group-hover:text-brand">
                  <Icon className="size-[18px]" />
                </span>
                <span>
                  <span className="block text-sm font-medium">{title}</span>
                  <span className="block text-xs text-muted-foreground">{sub}</span>
                </span>
              </div>
            </Reveal>
            {i < NODES.length - 1 && (
              <span className="pointer-events-none absolute left-[calc(100%-16px)] top-1/2 z-0 hidden h-px w-8 -translate-y-1/2 bg-border-strong md:block">
                <span
                  className="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 animate-packet rounded-full bg-brand shadow-[0_0_8px_hsl(var(--brand))]"
                  style={{ animationDelay: `${i * 0.6}s` }}
                />
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function CodeCard() {
  const [tab, setTab] = useState<keyof typeof SNIPPETS>("client");
  return (
    <div className="overflow-hidden rounded-2xl bg-[#16161a] shadow-elevated ring-1 ring-black/5">
      <div className="flex items-center justify-between border-b border-white/10 px-4">
        <div className="flex">
          {(["client", "server"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "relative px-3 py-3 font-mono text-xs transition-colors",
                tab === t ? "text-white" : "text-white/45 hover:text-white/75",
              )}
            >
              {t === "client" ? "client/hooks.ts" : "server/poll.event.ts"}
              <span
                className={cn(
                  "absolute inset-x-3 bottom-0 h-px bg-brand transition-transform duration-300 ease-out-expo",
                  tab === t ? "scale-x-100" : "scale-x-0",
                )}
              />
            </button>
          ))}
        </div>
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
          <span className="size-2.5 rounded-full bg-white/15" />
        </span>
      </div>
      <pre
        key={tab}
        className="min-h-[260px] animate-fade-in overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.7]"
      >
        <code>
          {SNIPPETS[tab].map(([tone, text], i) => (
            <span key={i} className={TONES[tone]}>
              {text}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

export function Realtime() {
  return (
    <section id="realtime" className="scroll-mt-8 border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-24">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">Under the hood</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-[42px] sm:leading-[1.1]">
            From one tap to every screen.
          </h2>
          <p className="mt-4 text-muted-foreground">
            A vote is validated, written once to PostgreSQL, then fanned out to everyone in the poll
            room over Socket.IO. Bursts are batched so a thousand votes a second is still one smooth
            update.
          </p>
        </Reveal>

        <div className="mt-14">
          <Pipeline />
        </div>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <Reveal>
            <CodeCard />
          </Reveal>
          <Reveal delay={120}>
            <h3 className="text-lg font-semibold">Built on a boring, reliable stack</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Type-safe end to end, from the Zod request schema to the Drizzle query to the React
              component that renders the result.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {STACK.map((t, i) => (
                <li
                  key={t}
                  className="animate-fade-up rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-[color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:text-foreground"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
