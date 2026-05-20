import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, Clock, Lock, Users, AlertCircle } from "lucide-react";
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
import { formatDate } from "../../lib/utils";
import { cn } from "../../lib/utils";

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

  useEffect(() => {
    fetchPoll();
  }, [pollId]);

  const fetchPoll = async () => {
    try {
      const { data } = await api.get(`/polls/${pollId}`);
      setPoll(data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Poll not found");
    } finally {
      setLoading(false);
    }
  };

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
      const anonymousId = `anon-${Math.random().toString(36).slice(2)}-${Date.now()}`;
      await api.post(`/polls/${pollId}/vote`, {
        answers,
        anonymousId: poll.isAnonymous ? anonymousId : undefined,
      });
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

  // ── Submitted state ───────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 flex items-center justify-center h-screen">
        <Card className="p-12 text-center animate-scale-in">
          <div className="h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          </div>
          <h2 className="font-display text-2xl font-semibold mb-2">Response submitted!</h2>
          <p className="text-muted-foreground">Thank you for participating in this poll.</p>
        </Card>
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
