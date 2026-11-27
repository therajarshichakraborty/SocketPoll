import { useEffect, useState } from "react";
import { BarChart3, Link2, MousePointerClick, Users } from "lucide-react";
import { ResultBars, Sparkline } from "./poll";
import { cn } from "../lib/utils";
import { useInterval } from "../lib/motion";
import type { QuestionResult } from "../lib/types";

const OPTIONS = ["Ship it Friday", "Wait for QA sign-off", "Feature-flag rollout", "Next sprint"];
const WEIGHTS = [0.22, 0.18, 0.46, 0.14];
const VOTERS = [
  "Aarav",
  "Maya",
  "Kenji",
  "Sofia",
  "Ishaan",
  "Lena",
  "Omar",
  "Priya",
  "Noah",
  "Zara",
];

function pct(votes: number[]) {
  const total = votes.reduce((a, b) => a + b, 0) || 1;
  const raw = votes.map((v) => (v / total) * 100);
  const fl = raw.map(Math.floor);
  let r = 100 - fl.reduce((a, b) => a + b, 0);
  raw
    .map((x, i) => ({ i, f: x - Math.floor(x) }))
    .sort((a, b) => b.f - a.f)
    .forEach(({ i }) => r-- > 0 && fl[i]++);
  return fl;
}

function pickWeighted() {
  const r = Math.random();
  let acc = 0;
  const i = WEIGHTS.findIndex((w) => (acc += w) >= r);
  return i < 0 ? 2 : i;
}

interface ActivityItem {
  id: number;
  name: string;
  option: string;
  you?: boolean;
}

export function ProductPreview({
  className,
  compact,
  interactive,
}: {
  className?: string;
  compact?: boolean;
  interactive?: boolean;
}) {
  const [votes, setVotes] = useState([31, 24, 58, 17]);
  const [spark, setSpark] = useState([3, 5, 4, 7, 6, 9, 8, 12, 10, 14, 13, 17]);
  const [viewers, setViewers] = useState(42);
  const [mine, setMine] = useState<number | null>(null);
  const [activity, setActivity] = useState<ActivityItem | null>(null);
  const [bump, setBump] = useState(0);

  useInterval(() => {
    const i = pickWeighted();
    setVotes((v) => v.map((x, j) => (j === i ? x + 1 : x)));
    setSpark((s) => [
      ...s.slice(1),
      Math.max(2, s[s.length - 1] + Math.round(Math.random() * 6 - 2.6)),
    ]);
    setViewers((n) => Math.max(30, n + Math.round(Math.random() * 4 - 2)));
    setActivity({
      id: Date.now(),
      name: VOTERS[Math.floor(Math.random() * VOTERS.length)],
      option: OPTIONS[i],
    });
  }, 1400);

  useEffect(() => {
    if (!bump) return;
    const id = setTimeout(() => setBump(0), 700);
    return () => clearTimeout(id);
  }, [bump]);

  const vote = (optionId: string) => {
    const i = Number(optionId);
    if (mine === i) return;
    setVotes((v) => v.map((x, j) => (j === i ? x + 1 : j === mine ? Math.max(0, x - 1) : x)));
    setMine(i);
    setBump(Date.now());
    setActivity({ id: Date.now(), name: "You", option: OPTIONS[i], you: true });
  };

  const p = pct(votes);
  const top = Math.max(...votes);
  const total = votes.reduce((a, b) => a + b, 0);
  const question: QuestionResult = {
    questionId: "demo",
    question: "How should we ship the new billing flow?",
    order: 0,
    isRequired: true,
    totalAnswers: total,
    options: OPTIONS.map((text, i) => ({
      optionId: String(i),
      text,
      order: i,
      votes: votes[i],
      percentage: p[i],
      isLeading: votes[i] === top,
    })),
  };

  return (
    <div className={cn("overflow-hidden rounded-2xl bg-card shadow-elevated", className)}>
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 font-mono text-2xs text-muted-foreground">
          <Link2 className="size-3" /> socketpoll.app/poll/q3-launch
        </div>
        <span className="inline-flex items-center gap-1.5 text-2xs font-medium text-muted-foreground">
          <span className="relative inline-flex size-1.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-brand" />
            <span className="relative size-1.5 rounded-full bg-brand" />
          </span>
          Live
        </span>
      </div>

      <div className="p-5">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Q3 launch sync</p>
            <h3 className="mt-1 text-[15px] font-semibold leading-snug">{question.question}</h3>
          </div>
          {interactive && (
            <span
              className={cn(
                "hidden shrink-0 items-center gap-1 rounded-full border border-border px-2 py-0.5 text-2xs text-muted-foreground transition-opacity duration-500 sm:inline-flex",
                mine !== null && "opacity-0",
              )}
            >
              <MousePointerClick className="size-3" /> Try voting
            </span>
          )}
        </div>
        <ResultBars
          question={question}
          highlightOptionId={mine === null ? (interactive ? undefined : "2") : String(mine)}
          onSelect={interactive ? vote : undefined}
        />

        {!compact && (
          <>
            <div className="mt-5 grid grid-cols-3 divide-x divide-border rounded-xl border border-border">
              <div className="p-3">
                <p className="flex items-center gap-1.5 text-2xs text-muted-foreground">
                  <BarChart3 className="size-3" /> Responses
                </p>
                <p
                  className={cn(
                    "tabular mt-1 text-lg font-semibold transition-colors duration-500",
                    bump ? "text-brand" : "text-foreground",
                  )}
                >
                  {total}
                </p>
              </div>
              <div className="p-3">
                <p className="flex items-center gap-1.5 text-2xs text-muted-foreground">
                  <Users className="size-3" /> Watching
                </p>
                <p className="tabular mt-1 text-lg font-semibold">{viewers}</p>
              </div>
              <div className="flex flex-col justify-between p-3">
                <p className="text-2xs text-muted-foreground">Last 12 min</p>
                <Sparkline values={spark} />
              </div>
            </div>
            <div className="mt-3 flex h-7 items-center overflow-hidden text-xs text-muted-foreground">
              {activity && (
                <p key={activity.id} className="flex animate-fade-up items-center gap-2 truncate">
                  <span
                    className={cn(
                      "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-2xs font-semibold",
                      activity.you
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground",
                    )}
                  >
                    {activity.name[0]}
                  </span>
                  <span className="truncate">
                    <span className="font-medium text-foreground">{activity.name}</span>{" "}
                    {activity.you ? "voted" : "voted for"}{" "}
                    <span className="text-foreground">{activity.option}</span>
                  </span>
                  <span className="shrink-0 text-muted-foreground/70">just now</span>
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
