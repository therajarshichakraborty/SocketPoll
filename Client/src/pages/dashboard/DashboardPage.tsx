import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, BarChart3, FileText, Plus, Radio, Search, Vote } from "lucide-react";
import { PageHeader } from "../../components/layout/AppShell";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardHeader,
  EmptyState,
  Input,
  Kbd,
  Segmented,
  Skeleton,
} from "../../components/ui/index";
import { Delta, Stat, StatusDot } from "../../components/poll";
import { TimelineChart } from "../../components/charts";
import { PollActionsMenu } from "../../components/PollActions";
import { api, errorMessage } from "../../lib/api";
import { useDebounced, useDocumentTitle, useHotkey, useNow } from "../../lib/hooks";
import { cn, formatCompact, formatDate, formatNumber, timeAgo } from "../../lib/utils";
import { useAuthStore } from "../../store/auth.store";
import { toast } from "../../components/ui/toast";
import type { Overview, PollListItem, PollStatus } from "../../lib/types";

type Filter = "all" | "live" | "draft" | "closed";
const PAGE = 20;

function greeting() {
  const h = new Date().getHours();
  return h < 5
    ? "Good evening"
    : h < 12
      ? "Good morning"
      : h < 18
        ? "Good afternoon"
        : "Good evening";
}

export default function DashboardPage() {
  useDocumentTitle("Overview");
  useNow(60_000);
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const [overview, setOverview] = useState<Overview | null>(null);
  const [polls, setPolls] = useState<PollListItem[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const q = useDebounced(query.trim(), 250);
  const [loadingMore, setLoadingMore] = useState(false);

  useHotkey("/", () => document.getElementById("poll-search")?.focus());

  const loadOverview = useCallback(() => {
    api.analytics
      .overview(14)
      .then(setOverview)
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    let cancelled = false;
    setPolls(null);
    api.polls
      .mine({ status: filter, q: q || undefined, page: 1, limit: PAGE })
      .then((r) => {
        if (cancelled) return;
        setPolls(r.items);
        setTotal(r.pagination.total);
        setPage(1);
      })
      .catch((err) => !cancelled && (toast.error(errorMessage(err)), setPolls([])));
    return () => {
      cancelled = true;
    };
  }, [filter, q]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const r = await api.polls.mine({
        status: filter,
        q: q || undefined,
        page: page + 1,
        limit: PAGE,
      });
      setPolls((p) => [...(p ?? []), ...r.items]);
      setPage((n) => n + 1);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  };

  const patchPoll = (id: string, patch: Partial<PollListItem>) => {
    setPolls((ps) => ps?.map((p) => (p.id === id ? { ...p, ...patch } : p)) ?? null);
    loadOverview();
  };
  const dropPoll = (id: string) => {
    setPolls((ps) => ps?.filter((p) => p.id !== id) ?? null);
    setTotal((t) => t - 1);
    loadOverview();
  };

  const t = overview?.totals;
  const spark = useMemo(() => overview?.timeline.map((p) => p.votes) ?? [], [overview]);
  const isEmptyAccount = t?.polls === 0;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title={`${greeting()}, ${user?.name.split(" ")[0] ?? ""}`}
        description="Here's what's happening across your polls."
        actions={
          <Button onClick={() => navigate("/polls/create")}>
            <Plus /> New poll
          </Button>
        }
      />

      {/* KPIs */}
      <Card className="grid grid-cols-2 gap-px overflow-hidden bg-border lg:grid-cols-4 [&>*]:bg-card">
        {!t ? (
          [0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-3 p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-7 w-16" />
              <Skeleton className="h-3 w-28" />
            </div>
          ))
        ) : (
          <>
            <Stat
              label="Responses · 14d"
              icon={<Vote />}
              value={formatCompact(t.responsesThisPeriod)}
              sub={
                <Delta
                  current={t.responsesThisPeriod}
                  previous={t.responsesPrevPeriod}
                  suffix="vs prior 14d"
                />
              }
            />
            <Stat
              label="All-time responses"
              icon={<Activity />}
              value={formatCompact(t.responses)}
              sub={
                t.polls ? `${formatNumber(Math.round(t.responses / t.polls))} avg per poll` : "—"
              }
            />
            <Stat
              label="Live polls"
              icon={<Radio />}
              value={t.live}
              sub={t.live ? "Accepting responses now" : "None running"}
            />
            <Stat
              label="Total polls"
              icon={<FileText />}
              value={t.polls}
              sub={`${t.drafts} in draft`}
            />
          </>
        )}
      </Card>

      {/* Activity + top polls */}
      {!isEmptyAccount && (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="pb-3">
            <CardHeader
              title="Response activity"
              description="Daily responses across all polls, last 14 days"
              action={
                spark.length > 0 && (
                  <span className="tabular text-sm font-medium">
                    {formatNumber(spark.reduce((a, b) => a + b, 0))}
                  </span>
                )
              }
            />
            <div className="px-3 pt-4">
              {overview ? (
                <TimelineChart points={overview.timeline} granularity="day" height={200} />
              ) : (
                <Skeleton className="mx-2 h-[200px]" />
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Top polls" description="By total responses" />
            <div className="px-2 pb-2 pt-3">
              {!overview ? (
                <div className="space-y-2 px-3 py-2">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-8" />
                  ))}
                </div>
              ) : overview.topPolls.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                  No responses yet. Share a poll to get started.
                </p>
              ) : (
                <ol>
                  {overview.topPolls.map((p, i) => {
                    const max = overview.topPolls[0].responses || 1;
                    return (
                      <li key={p.pollId}>
                        <Link
                          to={`/polls/${p.pollId}/analytics`}
                          className="group flex items-center gap-3 rounded-md px-3 py-2 transition-colors hover:bg-muted"
                        >
                          <span className="tabular w-4 text-xs text-muted-foreground">{i + 1}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm">{p.title}</span>
                            <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted group-hover:bg-background">
                              <span
                                className={cn(
                                  "block h-full rounded-full",
                                  i === 0 ? "bg-brand" : "bg-foreground/25",
                                )}
                                style={{ width: `${(p.responses / max) * 100}%` }}
                              />
                            </span>
                          </span>
                          <span className="tabular text-sm font-medium">
                            {formatCompact(p.responses)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Poll table */}
      <div className="mt-10">
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold">Polls</h2>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="poll-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search polls"
                className="h-8 w-full pl-8 pr-8 sm:w-56"
              />
              <Kbd className="absolute right-2 top-1/2 -translate-y-1/2">/</Kbd>
            </div>
            <Segmented<Filter>
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "live", label: "Live" },
                { value: "draft", label: "Drafts" },
                { value: "closed", label: "Closed" },
              ]}
            />
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="hidden grid-cols-[minmax(0,1fr)_110px_90px_130px_44px] items-center gap-4 border-b border-border bg-muted/40 px-4 py-2 text-xs font-medium text-muted-foreground md:grid">
            <span>Poll</span>
            <span className="text-right">Responses</span>
            <span className="text-right">Questions</span>
            <span>Last activity</span>
            <span />
          </div>

          {polls === null ? (
            <div className="divide-y divide-border">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4 px-4 py-4">
                  <Skeleton className="size-2 rounded-full" />
                  <Skeleton className="h-4 flex-1 max-w-sm" />
                  <Skeleton className="ml-auto h-4 w-12" />
                </div>
              ))}
            </div>
          ) : polls.length === 0 ? (
            q || filter !== "all" ? (
              <EmptyState
                icon={<Search />}
                title="No polls match"
                description="Try a different search or filter."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => (setQuery(""), setFilter("all"))}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState
                icon={<BarChart3 />}
                title="Create your first poll"
                description="Write a question, add a few options, and share the link. Results stream in live."
                action={
                  <Button onClick={() => navigate("/polls/create")}>
                    <Plus /> New poll
                  </Button>
                }
              />
            )
          ) : (
            <ul className="divide-y divide-border">
              {polls.map((p) => (
                <PollRow
                  key={p.id}
                  poll={p}
                  onPatch={(patch) => patchPoll(p.id, patch)}
                  onDelete={() => dropPoll(p.id)}
                />
              ))}
            </ul>
          )}
        </Card>

        {polls && polls.length < total && (
          <div className="mt-4 flex justify-center">
            <Button variant="outline" size="sm" onClick={loadMore} loading={loadingMore}>
              Load more · {total - polls.length} remaining
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

const STATUS_LABEL: Record<PollStatus, string> = {
  live: "Live",
  draft: "Draft",
  closed: "Closed",
  expired: "Expired",
};

function PollRow({
  poll,
  onPatch,
  onDelete,
}: {
  poll: PollListItem;
  onPatch: (p: Partial<PollListItem>) => void;
  onDelete: () => void;
}) {
  const navigate = useNavigate();
  const open = () => navigate(`/polls/${poll.id}/analytics`);
  return (
    <li
      role="link"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => e.key === "Enter" && open()}
      className="group grid cursor-pointer grid-cols-[minmax(0,1fr)_44px] items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none md:grid-cols-[minmax(0,1fr)_110px_90px_130px_44px]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <StatusDot status={poll.status} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{poll.title}</p>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <span>{STATUS_LABEL[poll.status]}</span>
            <span className="text-border-strong">·</span>
            <span>Created {formatDate(poll.createdAt)}</span>
            {poll.expiresAt && poll.status === "live" && (
              <>
                <span className="text-border-strong">·</span>
                <span>Ends {timeAgo(poll.expiresAt)}</span>
              </>
            )}
            <span className="md:hidden">
              <span className="text-border-strong"> · </span>
              {formatNumber(poll.responseCount)} responses
            </span>
          </p>
        </div>
      </div>
      <span className="tabular hidden text-right text-sm font-medium md:block">
        {formatNumber(poll.responseCount)}
      </span>
      <span className="tabular hidden text-right text-sm text-muted-foreground md:block">
        {poll.questionCount}
      </span>
      <span className="hidden text-sm text-muted-foreground md:block">
        {poll.lastResponseAt ? timeAgo(poll.lastResponseAt) : "—"}
      </span>
      <div className="flex justify-end" onClick={(e) => e.stopPropagation()}>
        <PollActionsMenu poll={poll} onChange={onPatch} onDeleted={onDelete} />
      </div>
    </li>
  );
}
