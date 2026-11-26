import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Lock,
  Rocket,
  Unlock,
  UserRound,
  Clock,
  CalendarDays,
  Users,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardHeader, EmptyState, Segmented, Skeleton } from "../../components/ui/index";
import { LiveIndicator, ResultBars, Stat, StatusBadge } from "../../components/poll";
import { TimelineChart } from "../../components/charts";
import { PollActionsMenu, usePollMutations } from "../../components/PollActions";
import { toast } from "../../components/ui/toast";
import { api, errorMessage, errorStatus } from "../../lib/api";
import { useDocumentTitle, useNow, usePollRoom } from "../../lib/hooks";
import {
  copyToClipboard,
  csvEscape,
  downloadFile,
  formatDateTime,
  formatNumber,
  pluralize,
  pollUrl,
  timeAgo,
} from "../../lib/utils";
import type { Poll, PollSummary, TimelinePoint } from "../../lib/types";

type Range = "hour" | "day";

export default function AnalyticsPage() {
  const { pollId = "" } = useParams();
  const navigate = useNavigate();
  useNow(30_000);

  const [poll, setPoll] = useState<Poll | null>(null);
  const [summary, setSummary] = useState<PollSummary | null>(null);
  const [range, setRange] = useState<Range>("hour");
  const [timeline, setTimeline] = useState<TimelinePoint[] | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);

  useDocumentTitle(poll?.title ?? "Analytics");

  useEffect(() => {
    setPoll(null);
    setSummary(null);
    setNotFound(false);
    Promise.all([api.polls.get(pollId), api.polls.summary(pollId)])
      .then(([p, s]) => {
        setPoll(p);
        setSummary(s);
      })
      .catch((err) => {
        if ([403, 404].includes(errorStatus(err) ?? 0)) setNotFound(true);
        else toast.error(errorMessage(err, "Couldn't load analytics"));
      });
  }, [pollId]);

  const loadTimeline = useCallback(() => {
    api.polls
      .timeline(pollId, range)
      .then((t) => setTimeline(t.points))
      .catch(() => setTimeline([]));
  }, [pollId, range]);
  useEffect(() => {
    setTimeline(null);
    loadTimeline();
  }, [loadTimeline]);

  const { connected, viewers } = usePollRoom(pollId, {
    onVote: (e) => {
      if (!summary) return;
      // Updaters stay pure (StrictMode runs them twice); the delta is computed once here.
      const delta = Math.max(0, e.totalVotes - summary.totalResponses);
      if (delta > 0) {
        setTimeline((t) =>
          t && t.length
            ? [...t.slice(0, -1), { ...t[t.length - 1], votes: t[t.length - 1].votes + delta }]
            : t,
        );
      }
      setSummary((s) => {
        if (!s) return s;
        return {
          ...s,
          totalResponses: e.totalVotes,
          results: e.results,
          responsesLastHour: summary.responsesLastHour + delta,
          lastResponseAt: e.at,
          firstResponseAt: s.firstResponseAt ?? e.at,
        };
      });
    },
    onStatus: (status) => setPoll((p) => (p ? { ...p, status, isClosed: status === "closed" } : p)),
  });

  const mutations = usePollMutations((patch) => {
    if (patch) setPoll((p) => (p ? { ...p, ...patch } : p));
    else navigate("/dashboard", { replace: true });
  });

  const copy = async () => {
    if (await copyToClipboard(pollUrl(pollId))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } else toast.error("Couldn't access clipboard");
  };

  const exportCsv = () => {
    if (!summary || !poll) return;
    const rows = [["Question", "Option", "Votes", "Percentage"]];
    summary.results.forEach((q) =>
      q.options.forEach((o) =>
        rows.push([q.question, o.text, String(o.votes), `${o.percentage}%`]),
      ),
    );
    const slug = poll.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48);
    downloadFile(
      `${slug || "poll"}-results.csv`,
      rows.map((r) => r.map(csvEscape).join(",")).join("\n"),
    );
    toast.success("Exported results");
  };

  if (notFound) {
    return (
      <Card>
        <EmptyState
          title="Poll not found"
          description="It may have been deleted, or it belongs to another account."
          action={
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              <ArrowLeft /> Back to overview
            </Button>
          }
        />
      </Card>
    );
  }

  if (!poll || !summary) return <AnalyticsSkeleton />;

  const target = {
    id: poll.id,
    title: poll.title,
    status: poll.status,
    responseCount: summary.totalResponses,
  };
  const hasResponses = summary.totalResponses > 0;

  return (
    <div className="animate-fade-up">
      {/* Header */}
      <div className="mb-8 space-y-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Overview
        </Link>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={poll.status} />
              {poll.status === "live" && <LiveIndicator connected={connected} viewers={viewers} />}
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">{poll.title}</h1>
            {poll.description && (
              <p className="max-w-2xl text-sm text-muted-foreground">{poll.description}</p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="outline" onClick={exportCsv} disabled={!hasResponses}>
              <Download /> Export
            </Button>
            {poll.status === "draft" && (
              <Button onClick={() => mutations.publish(target)}>
                <Rocket /> Publish
              </Button>
            )}
            {poll.status === "live" && (
              <Button variant="outline" onClick={() => mutations.close(target)}>
                <Lock /> Close poll
              </Button>
            )}
            {poll.status === "closed" && (
              <Button variant="outline" onClick={() => mutations.reopen(target)}>
                <Unlock /> Reopen
              </Button>
            )}
            <PollActionsMenu
              poll={target}
              showAnalytics={false}
              onChange={(patch) => setPoll((p) => (p ? { ...p, ...patch } : p))}
              onDeleted={() => navigate("/dashboard", { replace: true })}
            />
          </div>
        </div>
      </div>

      {/* KPIs */}
      <Card className="grid grid-cols-2 gap-px overflow-hidden bg-border lg:grid-cols-4 [&>*]:bg-card">
        <Stat
          label="Responses"
          value={formatNumber(summary.totalResponses)}
          sub={pluralize(poll.questions.length, "question")}
        />
        <Stat
          label="Last hour"
          value={formatNumber(summary.responsesLastHour)}
          sub={poll.status === "live" ? "Updating in real time" : "Poll not accepting votes"}
        />
        <Stat
          label="Completion"
          value={summary.completionRate === null ? "—" : `${summary.completionRate}%`}
          sub="Questions answered per response"
        />
        <Stat
          label="Last response"
          value={summary.lastResponseAt ? timeAgo(summary.lastResponseAt) : "—"}
          sub={
            summary.firstResponseAt
              ? `First ${timeAgo(summary.firstResponseAt)}`
              : "Waiting for the first vote"
          }
        />
      </Card>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          {/* Timeline */}
          <Card className="pb-3">
            <CardHeader
              title="Responses over time"
              description={range === "hour" ? "Hourly, last 24 hours" : "Daily, last 14 days"}
              action={
                <Segmented<Range>
                  size="xs"
                  value={range}
                  onChange={setRange}
                  options={[
                    { value: "hour", label: "24h" },
                    { value: "day", label: "14d" },
                  ]}
                />
              }
            />
            <div className="px-3 pt-4">
              {timeline ? (
                <TimelineChart points={timeline} granularity={range} height={200} />
              ) : (
                <Skeleton className="mx-2 h-[200px]" />
              )}
            </div>
          </Card>

          {/* Results */}
          {summary.results.map((q, qi) => {
            const leader = q.options.find((o) => o.isLeading);
            return (
              <Card key={q.questionId} className="p-5">
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Question {qi + 1}
                      {!q.isRequired && (
                        <span className="ml-2 normal-case tracking-normal">· Optional</span>
                      )}
                    </p>
                    <h3 className="mt-1.5 text-[15px] font-medium leading-snug">{q.question}</h3>
                  </div>
                  <span className="tabular shrink-0 text-sm text-muted-foreground">
                    {pluralize(q.totalAnswers, "answer")}
                  </span>
                </div>
                <ResultBars question={q} />
                {leader && q.totalAnswers > 0 && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Leading: <span className="font-medium text-foreground">{leader.text}</span> with{" "}
                    {leader.percentage}% of answers
                  </p>
                )}
              </Card>
            );
          })}
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <Card className="p-5">
            <h3 className="text-sm font-medium">Share</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {poll.status === "draft"
                ? "Publish the poll to start collecting responses."
                : poll.status === "live"
                  ? "Anyone with this link can respond."
                  : "Voting is closed. The link shows final results."}
            </p>
            <div className="mt-4 flex items-center gap-1 rounded-lg border border-border bg-muted/50 p-1 pl-3">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
                {pollUrl(poll.id).replace(/^https?:\/\//, "")}
              </span>
              <Button
                size="xs"
                variant={copied ? "secondary" : "primary"}
                onClick={copy}
                aria-label="Copy link"
              >
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <Button asChild variant="ghost" size="sm" className="mt-2 -ml-2 w-fit">
              <a href={`/poll/${poll.id}`} target="_blank" rel="noopener">
                <ExternalLink /> Open voting page
              </a>
            </Button>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-medium">Details</h3>
            <dl className="mt-4 space-y-3 text-sm">
              <Detail
                icon={<UserRound />}
                label="Responses"
                value={poll.isAnonymous ? "Anonymous" : "Linked to accounts"}
              />
              <Detail
                icon={poll.requireAuth ? <Lock /> : <Globe />}
                label="Who can vote"
                value={poll.requireAuth ? "Signed-in users" : "Anyone with link"}
              />
              <Detail
                icon={<Clock />}
                label="Closes"
                value={poll.expiresAt ? formatDateTime(poll.expiresAt) : "Manually"}
              />
              <Detail
                icon={<CalendarDays />}
                label="Created"
                value={formatDateTime(poll.createdAt)}
              />
              {poll.status === "live" && (
                <Detail
                  icon={<Users />}
                  label="Watching now"
                  value={connected ? String(viewers) : "—"}
                />
              )}
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Detail({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="flex items-center gap-2 text-muted-foreground [&_svg]:size-3.5">
        {icon}
        {label}
      </dt>
      <dd className="truncate text-right font-medium">{value}</dd>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-8 w-80" />
      </div>
      <Skeleton className="h-[108px] rounded-xl" />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <Skeleton className="h-[280px] rounded-xl" />
          <Skeleton className="h-[220px] rounded-xl" />
        </div>
        <Skeleton className="h-[200px] rounded-xl" />
      </div>
    </div>
  );
}
