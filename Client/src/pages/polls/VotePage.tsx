import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowRight, Check, CheckCircle2, Clock, Lock, Share2, Users } from "lucide-react";
import { Logo, ThemeToggle } from "../../components/brand";
import { Button } from "../../components/ui/button";
import { Card, Skeleton } from "../../components/ui/index";
import { LiveIndicator, ResultBars, StatusBadge } from "../../components/poll";
import { toast } from "../../components/ui/toast";
import { api, errorMessage, errorStatus } from "../../lib/api";
import { useDocumentTitle, useNow, usePollRoom } from "../../lib/hooks";
import { cn, copyToClipboard, getAnonymousId, pluralize, pollUrl, timeAgo } from "../../lib/utils";
import { useAuthStore } from "../../store/auth.store";
import type { Poll, PollResults } from "../../lib/types";

const answersKey = (id: string) => `socketpoll_answers_${id}`;

export default function VotePage() {
  const { pollId = "" } = useParams();
  const location = useLocation();
  const authStatus = useAuthStore((s) => s.status);
  useNow(30_000);

  const [poll, setPoll] = useState<Poll | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [voted, setVoted] = useState(false);
  const [myAnswers, setMyAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<PollResults | null>(null);
  const [attempted, setAttempted] = useState(false);

  useDocumentTitle(poll?.title ?? "Poll");

  // Wait for auth to settle so the server sees the right voter identity.
  useEffect(() => {
    if (authStatus === "idle" || authStatus === "loading") return;
    api.polls
      .get(pollId, getAnonymousId())
      .then((p) => {
        setPoll(p);
        if (p.hasVoted) {
          setVoted(true);
          try {
            setMyAnswers(JSON.parse(localStorage.getItem(answersKey(pollId)) ?? "{}"));
          } catch {
            /* ignore corrupt storage */
          }
        }
      })
      .catch((err) =>
        setError(
          errorStatus(err) === 404
            ? "This poll doesn't exist or isn't published yet."
            : errorMessage(err),
        ),
      );
  }, [pollId, authStatus]);

  const showResults = voted || poll?.status === "closed" || poll?.status === "expired";

  useEffect(() => {
    if (!showResults || !poll) return;
    api.polls
      .results(pollId)
      .then(setResults)
      .catch(() => {});
  }, [showResults, poll, pollId]);

  const { connected, viewers } = usePollRoom(
    pollId,
    {
      onVote: (e) => setResults({ totalResponses: e.totalVotes, results: e.results }),
      onStatus: (status) => {
        setPoll((p) => (p ? { ...p, status } : p));
        if (status === "closed") toast.info("This poll was just closed");
      },
      onDeleted: () => setError("This poll has been removed by its creator."),
    },
    !!poll,
  );

  const required = useMemo(() => poll?.questions.filter((q) => q.isRequired) ?? [], [poll]);
  const answeredCount = poll ? poll.questions.filter((q) => answers[q.id]).length : 0;
  const missing = required.filter((q) => !answers[q.id]);

  const submit = async () => {
    if (!poll) return;
    setAttempted(true);
    if (missing.length) {
      document
        .getElementById(`question-${missing[0].id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return toast.error(
        missing.length === 1
          ? "One required question left"
          : `${missing.length} required questions left`,
      );
    }
    setSubmitting(true);
    try {
      await api.polls.vote(
        pollId,
        answers,
        authStatus === "authenticated" ? undefined : getAnonymousId(),
      );
      localStorage.setItem(answersKey(pollId), JSON.stringify(answers));
      setMyAnswers(answers);
      setVoted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      if (errorStatus(err) === 409) {
        setVoted(true);
        toast.info("You've already responded — here are the results");
      } else toast.error(errorMessage(err, "Couldn't submit your response"));
    } finally {
      setSubmitting(false);
    }
  };

  const share = async () => {
    const url = pollUrl(pollId);
    if (navigator.share) {
      try {
        await navigator.share({ title: poll?.title, url });
        return;
      } catch {
        /* user cancelled — fall through to copy */
      }
    }
    (await copyToClipboard(url)) ? toast.success("Link copied") : toast.error("Couldn't copy link");
  };

  const needsSignIn = poll?.requireAuth && authStatus !== "authenticated" && !showResults;

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-dots mask-fade-b opacity-70" />

      <header className="relative mx-auto flex h-14 max-w-2xl items-center justify-between px-5">
        <Logo />
        <div className="flex items-center gap-2">
          {poll && poll.status === "live" && (
            <LiveIndicator
              connected={connected}
              viewers={viewers}
              className="hidden sm:inline-flex"
            />
          )}
          <ThemeToggle />
        </div>
      </header>

      <main className="relative mx-auto max-w-2xl px-5 pb-28 pt-6 sm:pt-10">
        {error ? (
          <Card className="px-6 py-16 text-center animate-fade-up">
            <p className="font-mono text-sm text-brand">Unavailable</p>
            <h1 className="mt-2 text-xl font-semibold">We couldn't open this poll</h1>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button asChild variant="outline" className="mt-6">
              <Link to="/">Go to SocketPoll</Link>
            </Button>
          </Card>
        ) : !poll ? (
          <div className="space-y-4">
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="mt-8 h-56 rounded-xl" />
          </div>
        ) : (
          <div className="animate-fade-up">
            {/* Poll header */}
            <div className="mb-8">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <StatusBadge status={poll.status} />
                {poll.expiresAt && poll.status === "live" && (
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3" /> Closes {timeAgo(poll.expiresAt)}
                  </span>
                )}
              </div>
              <h1 className="text-[28px] font-semibold leading-tight tracking-tight sm:text-[32px]">
                {poll.title}
              </h1>
              {poll.description && (
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  {poll.description}
                </p>
              )}
              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                {poll.creator?.name && <span>by {poll.creator.name}</span>}
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3.5" />
                  {pluralize(results?.totalResponses ?? poll.responseCount, "response")}
                </span>
                {poll.isAnonymous && <span>Anonymous</span>}
              </p>
            </div>

            {showResults ? (
              <ResultsView
                poll={poll}
                results={results}
                myAnswers={myAnswers}
                justVoted={voted && Object.keys(myAnswers).length > 0}
                onShare={share}
              />
            ) : needsSignIn ? (
              <Card className="flex flex-col items-center px-6 py-12 text-center">
                <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-muted">
                  <Lock className="size-4 text-muted-foreground" />
                </div>
                <h2 className="mt-4 text-base font-semibold">Sign in to respond</h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  The creator asked for one response per account on this poll.
                </p>
                <Button asChild className="mt-6">
                  <Link to={`/login?next=${encodeURIComponent(location.pathname)}`}>
                    Sign in to vote <ArrowRight />
                  </Link>
                </Button>
              </Card>
            ) : (
              <>
                {/* Ballot */}
                <div className="space-y-4">
                  {poll.questions.map((q, qi) => {
                    const invalid = attempted && q.isRequired && !answers[q.id];
                    return (
                      <Card
                        key={q.id}
                        id={`question-${q.id}`}
                        className={cn(
                          "p-5 transition-shadow sm:p-6",
                          invalid && "ring-1 ring-destructive/50",
                        )}
                      >
                        <fieldset>
                          <legend className="mb-4 flex w-full items-start justify-between gap-3">
                            <span className="text-[15px] font-medium leading-snug">
                              <span className="tabular mr-2 text-muted-foreground">{qi + 1}.</span>
                              {q.question}
                            </span>
                            <span className="shrink-0 pt-0.5 text-xs text-muted-foreground">
                              {q.isRequired ? (
                                invalid ? (
                                  <span className="text-destructive">Required</span>
                                ) : (
                                  "Required"
                                )
                              ) : (
                                "Optional"
                              )}
                            </span>
                          </legend>
                          <div role="radiogroup" className="space-y-2">
                            {q.options.map((o) => {
                              const checked = answers[q.id] === o.id;
                              return (
                                <label
                                  key={o.id}
                                  className={cn(
                                    "flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-[border-color,background-color,box-shadow] duration-150",
                                    "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/30",
                                    checked
                                      ? "border-foreground/80 bg-muted/60 shadow-xs"
                                      : "border-border hover:border-border-strong hover:bg-muted/40",
                                  )}
                                >
                                  <input
                                    type="radio"
                                    name={q.id}
                                    value={o.id}
                                    checked={checked}
                                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                                    className="sr-only"
                                  />
                                  <span
                                    className={cn(
                                      "flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                                      checked
                                        ? "border-primary bg-primary"
                                        : "border-border-strong",
                                    )}
                                  >
                                    {checked && (
                                      <Check
                                        className="size-2.5 text-primary-foreground"
                                        strokeWidth={3.5}
                                      />
                                    )}
                                  </span>
                                  <span className={cn(checked && "font-medium")}>{o.text}</span>
                                </label>
                              );
                            })}
                          </div>
                          {!q.isRequired && answers[q.id] && (
                            <button
                              type="button"
                              onClick={() =>
                                setAnswers((a) => {
                                  const { [q.id]: _removed, ...rest } = a;
                                  return rest;
                                })
                              }
                              className="mt-3 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            >
                              Clear selection
                            </button>
                          )}
                        </fieldset>
                      </Card>
                    );
                  })}
                </div>

                {/* Submit bar */}
                <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/85 backdrop-blur-md sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:backdrop-blur-none">
                  <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-5 py-3 sm:px-0 sm:py-0">
                    <div className="min-w-0 flex-1">
                      <p className="tabular text-sm text-muted-foreground">
                        {answeredCount} of {poll.questions.length} answered
                      </p>
                      <div className="mt-1.5 h-1 max-w-[200px] overflow-hidden rounded-full bg-border">
                        <div
                          className="h-full rounded-full bg-brand transition-[width] duration-500 ease-out-expo"
                          style={{ width: `${(answeredCount / poll.questions.length) * 100}%` }}
                        />
                      </div>
                    </div>
                    <Button size="lg" onClick={submit} loading={submitting}>
                      Submit response <ArrowRight />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        <p className="mt-16 text-center text-xs text-muted-foreground">
          Powered by{" "}
          <Link to="/" className="font-medium text-foreground underline-offset-4 hover:underline">
            SocketPoll
          </Link>{" "}
          ·{" "}
          <Link to="/register" className="underline-offset-4 hover:text-foreground hover:underline">
            Create your own poll
          </Link>
        </p>
      </main>
    </div>
  );
}

function ResultsView({
  poll,
  results,
  myAnswers,
  justVoted,
  onShare,
}: {
  poll: Poll;
  results: PollResults | null;
  myAnswers: Record<string, string>;
  justVoted: boolean;
  onShare: () => void;
}) {
  return (
    <div className="space-y-4">
      <Card className="flex items-center gap-3 p-4">
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full",
            poll.status === "live"
              ? "bg-success-soft text-success"
              : "bg-muted text-muted-foreground",
          )}
        >
          {poll.status === "live" ? (
            <CheckCircle2 className="size-[18px]" />
          ) : (
            <Lock className="size-4" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            {poll.status === "live"
              ? justVoted
                ? "Thanks — your response is in"
                : "You've already responded"
              : "This poll is closed"}
          </p>
          <p className="text-sm text-muted-foreground">
            {poll.status === "live"
              ? "Results update live as others vote."
              : "These are the final results."}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onShare}>
          <Share2 /> Share
        </Button>
      </Card>

      {!results
        ? [0, 1].map((i) => <Skeleton key={i} className="h-48 rounded-xl" />)
        : results.results.map((q, qi) => (
            <Card key={q.questionId} className="p-5 sm:p-6">
              <div className="mb-4 flex items-start justify-between gap-3">
                <h3 className="text-[15px] font-medium leading-snug">
                  <span className="tabular mr-2 text-muted-foreground">{qi + 1}.</span>
                  {q.question}
                </h3>
                <span className="tabular shrink-0 pt-0.5 text-xs text-muted-foreground">
                  {pluralize(q.totalAnswers, "vote")}
                </span>
              </div>
              <ResultBars question={q} highlightOptionId={myAnswers[q.questionId]} />
            </Card>
          ))}
    </div>
  );
}
