import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, Clock, Lock, Users, AlertCircle, Wifi, WifiOff, Check, Share2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Separator,
} from "../../components/ui/index";
import { api } from "../../lib/api";
import { toast } from "../../components/ui/toast";
import { formatDate, copyToClipboard } from "../../lib/utils";
import { cn } from "../../lib/utils";
import { getSocket, joinPollRoom, leavePollRoom } from "../../lib/socket";

const COLORS = [
  "from-indigo-500 to-indigo-600",
  "from-violet-500 to-violet-600",
  "from-pink-500 to-pink-600",
  "from-teal-500 to-teal-600",
  "from-amber-500 to-amber-600",
  "from-blue-500 to-blue-600",
  "from-emerald-500 to-emerald-600",
  "from-rose-500 to-rose-600",
];

interface Option {
  id: string;
  text: string;
  votes: number;
}
interface Question {
  id: string;
  question: string;
  isRequired: boolean;
  order: number;
  options: Option[];
}
interface Poll {
  id: string;
  title: string;
  description?: string;
  isPublished: boolean;
  isClosed: boolean;
  isAnonymous: boolean;
  requireAuth: boolean;
  expiresAt?: string;
  questions: Question[];
}

export default function VotePage() {
  const { pollId } = useParams<{ pollId: string }>();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live Results State
  const [results, setResults] = useState<any[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [liveConnected, setLiveConnected] = useState(false);
  const [userVotedAnswers, setUserVotedAnswers] = useState<Record<string, string>>({});

  // Helper to get or create a persistent anonymous ID
  const getAnonymousId = () => {
    let anonymousId = localStorage.getItem("socketpoll_anonymous_id");
    if (!anonymousId) {
      anonymousId = `anon-${Math.random().toString(36).slice(2)}-${Date.now()}`;
      localStorage.setItem("socketpoll_anonymous_id", anonymousId);
    }
    return anonymousId;
  };

  useEffect(() => {
    fetchPoll();
  }, [pollId]);

  const fetchPoll = async () => {
    try {
      const anonymousId = getAnonymousId();
      const { data } = await api.get(`/polls/${pollId}`, { params: { anonymousId } });
      setPoll(data.data);
      
      const localVoted = localStorage.getItem(`socketpoll_voted_${pollId}`) === "true";
      if (data.data.hasVoted || localVoted) {
        setSubmitted(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Poll not found");
    } finally {
      setLoading(false);
    }
  };

  // Socket connection effect for results view
  useEffect(() => {
    if (!submitted || !pollId) return;

    // Load user's voted answers from local storage to highlight their choices
    const storedAnswers = localStorage.getItem(`socketpoll_answers_${pollId}`);
    if (storedAnswers) {
      try {
        setUserVotedAnswers(JSON.parse(storedAnswers));
      } catch (e) {
        console.error("Error parsing stored answers:", e);
      }
    }

    const fetchResults = async () => {
      try {
        const { data } = await api.get(`/polls/${pollId}/results`);
        setResults(data.data);
        const total = data.data.reduce((sum: number, q: any) => sum + q.totalAnswers, 0);
        setTotalVotes(total);
      } catch (err) {
        console.error("Failed to fetch results:", err);
      }
    };

    fetchResults();

    const socket = getSocket();
    joinPollRoom(pollId);
    setLiveConnected(socket.connected);

    const onConnect = () => setLiveConnected(true);
    const onDisconnect = () => setLiveConnected(false);
    const onJoinedPoll = () => setLiveConnected(true);
    const onVoteUpdate = (data: { pollId: string; totalVotes: number; results: any[] }) => {
      if (data.pollId === pollId) {
        setResults(data.results);
        setTotalVotes(data.totalVotes);
        toast.info("New response received!");
      }
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("joined_poll", onJoinedPoll);
    socket.on("vote_update", onVoteUpdate);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("joined_poll", onJoinedPoll);
      socket.off("vote_update", onVoteUpdate);
      leavePollRoom(pollId);
    };
  }, [submitted, pollId]);

  const handleSelect = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    if (!poll) return;
    const required = poll.questions.filter((q) => q.isRequired);
    const missing = required.filter((q) => !answers[q.id]);
    if (missing.length > 0)
      return toast.error(`Please answer: ${missing.map((q) => q.question).join(", ")}`);

    setSubmitting(true);
    try {
      const anonymousId = getAnonymousId();
      await api.post(`/polls/${pollId}/vote`, {
        answers,
        anonymousId: poll.isAnonymous ? anonymousId : undefined,
      });
      localStorage.setItem(`socketpoll_voted_${pollId}`, "true");
      localStorage.setItem(`socketpoll_answers_${pollId}`, JSON.stringify(answers));
      setSubmitted(true);
      toast.success("Response submitted!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 flex items-center justify-center h-screen">
        <Card className="p-12 text-center">
          <AlertCircle className="h-12 w-12 mx-auto text-destructive/60 mb-4" />
          <h1 className="font-bold text-xl mb-2">OOPs ... 😟</h1>
          <h2 className="font-semibold text-xl mb-2"> The poll is unavailable!</h2> 
          <p className="text-muted-foreground">{error}</p>
        </Card>
      </div>
    );
  }

  const isExpired = !!poll?.expiresAt && Date.now() > new Date(poll.expiresAt).getTime();

  const canVote = poll?.isPublished && !poll?.isClosed && !isExpired;

  // ── Submitted / Already Voted results state ───────────────────────────────
  if (submitted) {
    return (
      <div className="min-h-screen bg-background relative flex items-center justify-center p-4">
        {/* Background Animated Blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="blob bg-primary/20 w-[500px] h-[500px] top-[-10%] left-[-10%] animate-float" />
          <div className="blob bg-violet-500/20 w-[400px] h-[400px] bottom-[10%] right-[-5%] animate-float-delayed" />
        </div>

        <div className="w-full max-w-2xl animate-fade-in relative z-10 py-10">
          <Card className="glass-card shadow-2xl border-white/20 p-6 sm:p-8">
            
            {/* Header Success / Connection Status */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold">Response Submitted!</h2>
                  <p className="text-xs text-muted-foreground">Thank you for voting.</p>
                </div>
              </div>

              <div
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border border-white/10 shadow-sm transition-all duration-300",
                  liveConnected 
                    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                    : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                )}
              >
                {liveConnected ? (
                  <>
                    <Wifi className="h-3 w-3 animate-pulse text-emerald-600" />
                    <span>Live results connected</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3 text-amber-600" />
                    <span>Connecting live updates...</span>
                  </>
                )}
              </div>
            </div>

            <Separator className="mb-6 opacity-30" />

            {/* Poll Title */}
            <div className="mb-8">
              <h1 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                {poll?.title}
              </h1>
              {poll?.description && (
                <p className="text-muted-foreground mt-2 text-base">{poll.description}</p>
              )}
              
              <div className="flex flex-wrap items-center gap-2 mt-4 text-xs text-muted-foreground">
                <span className="font-medium bg-secondary/50 px-2.5 py-1 rounded-md">
                  {totalVotes} {totalVotes === 1 ? "response" : "responses"} total
                </span>
                {poll?.expiresAt && (
                  <span className="font-medium bg-secondary/50 px-2.5 py-1 rounded-md">
                    Expires {formatDate(poll.expiresAt)}
                  </span>
                )}
              </div>
            </div>

            {/* Live Changing Bar Charts */}
            <div className="space-y-8">
              {results.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground animate-pulse">
                  Loading live results...
                </div>
              ) : (
                results
                  .sort((a, b) => a.order - b.order)
                  .map((q, qi) => (
                    <div
                      key={q.questionId}
                      className="space-y-4 animate-fade-in"
                      style={{ animationDelay: `${qi * 80}ms` }}
                    >
                      <div className="flex items-start gap-3 justify-between">
                        <div className="flex items-start gap-3">
                          <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                            {qi + 1}
                          </span>
                          <h3 className="text-lg font-semibold leading-snug">{q.question}</h3>
                        </div>
                        <span className="text-xs font-medium text-muted-foreground whitespace-nowrap bg-muted px-2 py-0.5 rounded">
                          {q.totalAnswers} {q.totalAnswers === 1 ? "vote" : "votes"}
                        </span>
                      </div>

                      <div className="space-y-3.5 pl-9">
                        {q.options
                          .sort((a: any, b: any) => a.order - b.order)
                          .map((opt: any, index: number) => {
                            const isUserSelection = userVotedAnswers[q.questionId] === opt.optionId;
                            return (
                              <div
                                key={opt.optionId}
                                className={cn(
                                  "group relative overflow-hidden rounded-xl border-2 p-4 transition-all duration-300",
                                  isUserSelection
                                    ? "border-primary bg-primary/5 shadow-md"
                                    : "border-border/30 bg-background/30 hover:border-border/60"
                                )}
                              >
                                {/* Background fill indicator */}
                                <div
                                  className={cn(
                                    "absolute inset-y-0 left-0 bg-gradient-to-r opacity-10 transition-all duration-1000 ease-out",
                                    COLORS[index % COLORS.length]
                                  )}
                                  style={{ width: `${opt.percentage}%` }}
                                />

                                <div className="relative z-10 flex items-center justify-between gap-4">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-medium truncate text-foreground">
                                      {opt.text}
                                    </span>
                                    {isUserSelection && (
                                      <span className="flex items-center gap-0.5 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                                        <Check className="h-2.5 w-2.5" />
                                        Your Choice
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-sm font-semibold text-foreground">
                                      {opt.percentage}%
                                    </span>
                                    <span className="text-xs text-muted-foreground font-medium">
                                      ({opt.votes} {opt.votes === 1 ? "vote" : "votes"})
                                    </span>
                                  </div>
                                </div>

                                {/* Custom beautiful progress bar at the bottom */}
                                <div className="relative mt-2.5 h-1.5 w-full rounded-full bg-secondary/50 overflow-hidden">
                                  <div
                                    className={cn(
                                      "h-full rounded-full bg-gradient-to-r transition-all duration-1000 ease-out",
                                      COLORS[index % COLORS.length]
                                    )}
                                    style={{ width: `${opt.percentage}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  ))
              )}
            </div>

            <Separator className="my-8 opacity-30" />

            {/* Footer / Sharing */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Live results update automatically as other users vote.
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  copyToClipboard(`${window.location.origin}/poll/${pollId}`);
                  toast.success("Poll link copied to clipboard!");
                }}
                className="w-full sm:w-auto shadow-sm gap-2"
              >
                <Share2 className="h-4 w-4" /> Share Poll Link
              </Button>
            </div>

          </Card>
        </div>
      </div>
    );
  }

  console.log("POLL:", poll);
  console.log("EXPIRES:", poll?.expiresAt);
  console.log("NOW:", new Date());
  console.log(
    "EXPIRED CHECK:",
    !!poll?.expiresAt && Date.now() > new Date(poll.expiresAt).getTime(),
  );
  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center p-4">
      {/* Background Animated Blobs for public pages */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob bg-primary/20 w-[500px] h-[500px] top-[-10%] left-[-10%] animate-float" />
        <div className="blob bg-violet-500/20 w-[400px] h-[400px] bottom-[10%] right-[-5%] animate-float-delayed" />
      </div>

      <div className="w-full max-w-2xl animate-fade-in relative z-10 py-10">
        <Card className="glass-card shadow-2xl border-white/20 p-6 sm:p-8">
          {/* Poll header */}
          <div className="mb-6 animate-fade-in">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {poll?.isClosed && (
                <Badge variant="secondary" className="shadow-sm">
                  Closed
                </Badge>
              )}

              {isExpired && (
                <Badge variant="warning" className="shadow-sm">
                  Expired
                </Badge>
              )}
              {poll?.isPublished && !poll?.isClosed && !isExpired && (
                <Badge
                  variant="success"
                  className="shadow-sm bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                >
                  Live
                </Badge>
              )}
              {poll?.isAnonymous ? (
                <Badge variant="outline" className="bg-background/50 backdrop-blur-sm">
                  <Users className="h-3.5 w-3.5 mr-1.5 opacity-70" />
                  Anonymous
                </Badge>
              ) : (
                <Badge variant="outline" className="bg-background/50 backdrop-blur-sm">
                  <Lock className="h-3.5 w-3.5 mr-1.5 opacity-70" />
                  Auth required
                </Badge>
              )}
              {poll?.expiresAt && (
                <Badge variant="outline" className="bg-background/50 backdrop-blur-sm">
                  <Clock className="h-3.5 w-3.5 mr-1.5 opacity-70" />
                  Expires {formatDate(poll.expiresAt)}
                </Badge>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              {poll?.title}
            </h1>
            {poll?.description && (
              <p className="text-muted-foreground mt-3 text-lg">{poll.description}</p>
            )}
          </div>

          <Separator className="mb-8 opacity-50" />

          {/* Questions */}
          <div className="space-y-6">
            {poll?.questions
              .sort((a, b) => a.order - b.order)
              .map((q, qi) => (
                <div
                  key={q.id}
                  className={cn("animate-fade-in space-y-4", !canVote && "opacity-70")}
                  style={{ animationDelay: `${qi * 80}ms` }}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0 mt-0.5">
                      {qi + 1}
                    </span>
                    <div>
                      <h3 className="text-lg font-medium leading-snug">{q.question}</h3>
                      {q.isRequired && (
                        <span className="text-xs font-medium text-destructive mt-1 inline-block">
                          * Required
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 pl-9">
                    {q.options.map((opt) => (
                      <button
                        key={opt.id}
                        disabled={!canVote}
                        onClick={() => handleSelect(q.id, opt.id)}
                        className={cn(
                          "w-full text-left px-5 py-4 rounded-xl border-2 text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                          answers[q.id] === opt.id
                            ? "border-primary bg-primary/5 text-foreground shadow-[0_0_15px_rgba(99,102,241,0.15)]"
                            : "border-border/50 bg-background/50 hover:border-primary/40 hover:bg-primary/5 hover:shadow-md",
                          !canVote && "cursor-not-allowed",
                        )}
                      >
                        <div className="flex items-center gap-4 relative z-10">
                          <div
                            className={cn(
                              "h-5 w-5 rounded-full border-2 shrink-0 transition-all flex items-center justify-center",
                              answers[q.id] === opt.id
                                ? "border-primary"
                                : "border-muted-foreground/40 group-hover:border-primary/40",
                            )}
                          >
                            {answers[q.id] === opt.id && (
                              <div className="h-2.5 w-2.5 rounded-full bg-primary animate-scale-in" />
                            )}
                          </div>
                          <span
                            className={cn(
                              "text-base transition-colors",
                              answers[q.id] === opt.id
                                ? "font-semibold"
                                : "text-muted-foreground group-hover:text-foreground",
                            )}
                          >
                            {opt.text}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
          </div>

          {canVote ? (
            <div className="mt-10 pt-6 border-t border-white/10">
              <Button
                className="w-full sm:w-auto min-w-[200px] h-12 text-base shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:-translate-y-0.5"
                size="lg"
                onClick={handleSubmit}
                loading={submitting}
              >
                Submit response
              </Button>
            </div>
          ) : (
            <div className="mt-8 p-5 text-center rounded-xl bg-muted/50 border border-white/10">
              <p className="text-sm font-medium text-muted-foreground flex items-center justify-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {poll?.isClosed
                  ? "This poll has been closed by the creator."
                  : isExpired
                    ? "This poll has expired and is no longer accepting responses."
                    : "This poll is not currently accepting responses."}
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
