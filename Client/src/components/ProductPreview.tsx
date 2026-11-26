import { useEffect, useState } from "react";
import { BarChart3, Link2, Users } from "lucide-react";
import { ResultBars, Sparkline } from "./poll";
import { cn } from "../lib/utils";
import type { QuestionResult } from "../lib/types";

const OPTIONS = ["Ship it Friday", "Wait for QA sign-off", "Feature-flag rollout", "Next sprint"];
const WEIGHTS = [0.22, 0.18, 0.46, 0.14];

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

/** Self-running demo of a live poll — votes trickle in so the product explains itself. */
export function ProductPreview({ className, compact }: { className?: string; compact?: boolean }) {
  const [votes, setVotes] = useState([31, 24, 58, 17]);
  const [spark, setSpark] = useState([3, 5, 4, 7, 6, 9, 8, 12, 10, 14, 13, 17]);
  const [viewers, setViewers] = useState(42);

  useEffect(() => {
    const id = setInterval(() => {
      const r = Math.random();
      let acc = 0;
      const i = WEIGHTS.findIndex((w) => (acc += w) >= r);
      setVotes((v) => v.map((x, j) => (j === (i < 0 ? 2 : i) ? x + 1 : x)));
      setSpark((s) => [
        ...s.slice(1),
        Math.max(2, s[s.length - 1] + Math.round(Math.random() * 6 - 2.6)),
      ]);
      setViewers((n) => Math.max(30, n + Math.round(Math.random() * 4 - 2)));
    }, 1100);
    return () => clearInterval(id);
  }, []);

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
    <div className={cn("overflow-hidden rounded-xl bg-card shadow-elevated", className)}>
      {/* Window chrome */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
        </div>
        <div className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 font-mono text-2xs text-muted-foreground">
          <Link2 className="size-3" /> socketpoll.app/poll/q3-launch
        </div>
        <span className="inline-flex items-center gap-1.5 text-2xs font-medium text-muted-foreground">
          <span className="relative inline-flex size-1.5">
            <span className="absolute inset-0 rounded-full bg-brand animate-ping" />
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
        </div>
        <ResultBars question={question} highlightOptionId="2" />

        {!compact && (
          <div className="mt-5 grid grid-cols-3 divide-x divide-border rounded-lg border border-border">
            <div className="p-3">
              <p className="flex items-center gap-1.5 text-2xs text-muted-foreground">
                <BarChart3 className="size-3" /> Responses
              </p>
              <p className="tabular mt-1 text-lg font-semibold">{total}</p>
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
        )}
      </div>
    </div>
  );
}
