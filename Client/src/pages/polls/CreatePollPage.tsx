import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Copy,
  Eye,
  Globe,
  Lock,
  Plus,
  Trash2,
  UserRound,
  X,
  AlertCircle,
  Clock,
} from "lucide-react";
import { PageHeader } from "../../components/layout/AppShell";
import { Button } from "../../components/ui/button";
import { Card, Field, Input, Kbd, Switch, Textarea, Segmented } from "../../components/ui/index";
import { Tooltip } from "../../components/ui/overlay";
import { toast } from "../../components/ui/toast";
import { api, errorMessage } from "../../lib/api";
import { useDocumentTitle } from "../../lib/hooks";
import { cn, modKey } from "../../lib/utils";
import { usePollsIndex } from "../../store/polls.store";

const MAX_OPTIONS = 10;
const MAX_QUESTIONS = 20;
const uid = () => crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);

interface OptionDraft {
  id: string;
  text: string;
}
interface QuestionDraft {
  id: string;
  question: string;
  isRequired: boolean;
  options: OptionDraft[];
}

const newQuestion = (): QuestionDraft => ({
  id: uid(),
  question: "",
  isRequired: true,
  options: [
    { id: uid(), text: "" },
    { id: uid(), text: "" },
  ],
});

type Expiry = "none" | "1h" | "24h" | "7d" | "custom";
const EXPIRY_MS: Record<Exclude<Expiry, "none" | "custom">, number> = {
  "1h": 3_600_000,
  "24h": 86_400_000,
  "7d": 604_800_000,
};
const letter = (i: number) => String.fromCharCode(65 + i);

/** Local "YYYY-MM-DDTHH:mm" for <input type="datetime-local"> */
const toLocalInput = (d: Date) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

export default function CreatePollPage() {
  useDocumentTitle("New poll");
  const navigate = useNavigate();
  const refreshIndex = usePollsIndex((s) => s.refresh);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [requireAuth, setRequireAuth] = useState(false);
  const [expiry, setExpiry] = useState<Expiry>("none");
  const [customExpiry, setCustomExpiry] = useState(() =>
    toLocalInput(new Date(Date.now() + 86_400_000)),
  );
  const [questions, setQuestions] = useState<QuestionDraft[]>([newQuestion()]);
  const [submitting, setSubmitting] = useState<"draft" | "publish" | null>(null);
  const [showErrors, setShowErrors] = useState(false);

  const focusNext = useRef<string | null>(null);
  useEffect(() => {
    if (!focusNext.current) return;
    document.getElementById(focusNext.current)?.focus();
    focusNext.current = null;
  });

  // ── Mutators ────────────────────────────────────────────────────────────────
  const patchQ = (qid: string, patch: Partial<QuestionDraft>) =>
    setQuestions((qs) => qs.map((q) => (q.id === qid ? { ...q, ...patch } : q)));

  const addQuestion = () => {
    if (questions.length >= MAX_QUESTIONS)
      return toast.error(`Up to ${MAX_QUESTIONS} questions per poll`);
    const q = newQuestion();
    focusNext.current = `q-${q.id}`;
    setQuestions((qs) => [...qs, q]);
  };
  const duplicateQuestion = (qid: string) => {
    if (questions.length >= MAX_QUESTIONS)
      return toast.error(`Up to ${MAX_QUESTIONS} questions per poll`);
    setQuestions((qs) => {
      const i = qs.findIndex((q) => q.id === qid);
      const src = qs[i];
      const copy: QuestionDraft = {
        ...src,
        id: uid(),
        question: src.question ? `${src.question} (copy)` : "",
        options: src.options.map((o) => ({ ...o, id: uid() })),
      };
      focusNext.current = `q-${copy.id}`;
      return [...qs.slice(0, i + 1), copy, ...qs.slice(i + 1)];
    });
  };
  const removeQuestion = (qid: string) =>
    setQuestions((qs) => (qs.length > 1 ? qs.filter((q) => q.id !== qid) : qs));
  const moveQuestion = (qid: string, dir: -1 | 1) =>
    setQuestions((qs) => {
      const i = qs.findIndex((q) => q.id === qid);
      const j = i + dir;
      if (j < 0 || j >= qs.length) return qs;
      const next = [...qs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const addOption = (qid: string, afterIndex?: number) => {
    const q = questions.find((x) => x.id === qid)!;
    if (q.options.length >= MAX_OPTIONS)
      return toast.error(`Up to ${MAX_OPTIONS} options per question`);
    const opt = { id: uid(), text: "" };
    const at = afterIndex === undefined ? q.options.length : afterIndex + 1;
    focusNext.current = `o-${opt.id}`;
    patchQ(qid, { options: [...q.options.slice(0, at), opt, ...q.options.slice(at)] });
  };
  const removeOption = (qid: string, oid: string, focusPrev = false) => {
    const q = questions.find((x) => x.id === qid)!;
    if (q.options.length <= 2) return;
    const i = q.options.findIndex((o) => o.id === oid);
    if (focusPrev && i > 0) focusNext.current = `o-${q.options[i - 1].id}`;
    patchQ(qid, { options: q.options.filter((o) => o.id !== oid) });
  };
  const setOption = (qid: string, oid: string, text: string) => {
    const q = questions.find((x) => x.id === qid)!;
    patchQ(qid, { options: q.options.map((o) => (o.id === oid ? { ...o, text } : o)) });
  };

  // ── Validation ──────────────────────────────────────────────────────────────
  const expiresAt = useMemo(() => {
    if (expiry === "none") return undefined;
    if (expiry === "custom") return customExpiry ? new Date(customExpiry) : undefined;
    return new Date(Date.now() + EXPIRY_MS[expiry]);
  }, [expiry, customExpiry]);

  const issues = useMemo(() => {
    const list: { id: string; message: string }[] = [];
    if (title.trim().length < 5)
      list.push({ id: "title", message: "Title needs at least 5 characters" });
    questions.forEach((q, qi) => {
      if (q.question.trim().length < 3)
        list.push({ id: `q-${q.id}`, message: `Question ${qi + 1} needs text` });
      const filled = q.options.map((o) => o.text.trim().toLowerCase());
      if (filled.some((t) => !t))
        list.push({ id: `q-${q.id}`, message: `Question ${qi + 1} has empty options` });
      else if (new Set(filled).size !== filled.length)
        list.push({ id: `q-${q.id}`, message: `Question ${qi + 1} has duplicate options` });
    });
    const qs = questions.map((q) => q.question.trim().toLowerCase()).filter(Boolean);
    if (new Set(qs).size !== qs.length)
      list.push({ id: "questions", message: "Two questions have the same text" });
    if (expiry === "custom" && (!expiresAt || expiresAt <= new Date()))
      list.push({ id: "expiry", message: "Expiry must be in the future" });
    return list;
  }, [title, questions, expiry, expiresAt]);

  const errorFor = (id: string) =>
    showErrors ? issues.find((i) => i.id === id)?.message : undefined;

  // ── Submit ──────────────────────────────────────────────────────────────────
  const submit = async (publish: boolean) => {
    if (submitting) return;
    if (issues.length) {
      setShowErrors(true);
      document.getElementById(issues[0].id)?.focus();
      return toast.error(issues[0].message);
    }
    setSubmitting(publish ? "publish" : "draft");
    try {
      const poll = await api.polls.create({
        title: title.trim(),
        description: description.trim() || undefined,
        isAnonymous,
        requireAuth,
        // Presets are relative to the moment of submission, not when they were picked.
        expiresAt:
          expiry === "none"
            ? undefined
            : expiry === "custom"
              ? expiresAt?.toISOString()
              : new Date(Date.now() + EXPIRY_MS[expiry]).toISOString(),
        publish,
        questions: questions.map((q, qi) => ({
          question: q.question.trim(),
          isRequired: q.isRequired,
          order: qi,
          options: q.options.map((o, oi) => ({ text: o.text.trim(), order: oi })),
        })),
      });
      refreshIndex();
      toast.success(
        publish ? "Poll is live" : "Draft saved",
        publish ? "Share the link to start collecting responses." : undefined,
      );
      navigate(`/polls/${poll.id}/analytics`, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't create the poll"));
    } finally {
      setSubmitting(null);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        submit(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow={
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> Overview
          </Link>
        }
        title="New poll"
        description="Write your questions, choose who can vote, and publish when you're ready."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => submit(false)}
              loading={submitting === "draft"}
              disabled={!!submitting}
            >
              Save draft
            </Button>
            <Button
              onClick={() => submit(true)}
              loading={submitting === "publish"}
              disabled={!!submitting}
            >
              Publish{" "}
              <Kbd className="ml-1 border-white/15 bg-white/10 text-primary-foreground/70 dark:border-black/10 dark:bg-black/5">
                {modKey} ↵
              </Kbd>
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          {/* Details */}
          <Card className="space-y-5 p-5">
            <Field
              label="Title"
              htmlFor="title"
              error={errorFor("title")}
              trailing={
                <span className="tabular text-xs text-muted-foreground">{title.length}/120</span>
              }
            >
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="e.g. Q3 planning — what should we prioritise?"
                className="h-10 text-[15px] font-medium"
                aria-invalid={!!errorFor("title")}
                autoFocus
              />
            </Field>
            <Field
              label="Description"
              htmlFor="description"
              optional
              hint="Shown under the title on the voting page."
            >
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
                placeholder="Add context for respondents…"
                rows={2}
              />
            </Field>
          </Card>

          {/* Questions */}
          {questions.map((q, qi) => {
            const qErr = errorFor(`q-${q.id}`);
            return (
              <Card
                key={q.id}
                className={cn("p-5 transition-shadow", qErr && "ring-1 ring-destructive/40")}
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Question {qi + 1}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <Tooltip content="Move up">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => moveQuestion(q.id, -1)}
                        disabled={qi === 0}
                        aria-label="Move up"
                      >
                        <ArrowUp />
                      </Button>
                    </Tooltip>
                    <Tooltip content="Move down">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => moveQuestion(q.id, 1)}
                        disabled={qi === questions.length - 1}
                        aria-label="Move down"
                      >
                        <ArrowDown />
                      </Button>
                    </Tooltip>
                    <Tooltip content="Duplicate">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => duplicateQuestion(q.id)}
                        aria-label="Duplicate"
                      >
                        <Copy />
                      </Button>
                    </Tooltip>
                    <Tooltip content="Delete question">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => removeQuestion(q.id)}
                        disabled={questions.length === 1}
                        className="hover:text-destructive"
                        aria-label="Delete question"
                      >
                        <Trash2 />
                      </Button>
                    </Tooltip>
                  </div>
                </div>

                <Input
                  id={`q-${q.id}`}
                  value={q.question}
                  onChange={(e) => patchQ(q.id, { question: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      document.getElementById(`o-${q.options[0].id}`)?.focus();
                    }
                  }}
                  maxLength={300}
                  placeholder="Ask a question"
                  className="h-10 font-medium"
                  aria-invalid={!!qErr}
                />

                <ul className="mt-3 space-y-2">
                  {q.options.map((o, oi) => (
                    <li key={o.id} className="group flex items-center gap-2">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-muted/60 font-mono text-xs text-muted-foreground">
                        {letter(oi)}
                      </span>
                      <Input
                        id={`o-${o.id}`}
                        value={o.text}
                        onChange={(e) => setOption(q.id, o.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            const next = q.options[oi + 1];
                            if (next) document.getElementById(`o-${next.id}`)?.focus();
                            else addOption(q.id, oi);
                          } else if (e.key === "Backspace" && !o.text && q.options.length > 2) {
                            e.preventDefault();
                            removeOption(q.id, o.id, true);
                          }
                        }}
                        maxLength={200}
                        placeholder={`Option ${letter(oi)}`}
                      />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeOption(q.id, o.id)}
                        disabled={q.options.length <= 2}
                        className="opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 disabled:opacity-0"
                        aria-label={`Remove option ${letter(oi)}`}
                        tabIndex={-1}
                      >
                        <X />
                      </Button>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => addOption(q.id)}
                    disabled={q.options.length >= MAX_OPTIONS}
                    className="-ml-2"
                  >
                    <Plus /> Add option
                    <span className="tabular text-muted-foreground/70">
                      {q.options.length}/{MAX_OPTIONS}
                    </span>
                  </Button>
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                    Required
                    <Switch
                      checked={q.isRequired}
                      onCheckedChange={(v) => patchQ(q.id, { isRequired: v })}
                    />
                  </label>
                </div>
                {qErr && <p className="mt-3 text-xs text-destructive">{qErr}</p>}
              </Card>
            );
          })}

          <button
            type="button"
            onClick={addQuestion}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong py-4 text-sm font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:bg-card hover:text-foreground"
          >
            <Plus className="size-4" /> Add question
          </button>

          {/* Settings */}
          <Card className="divide-y divide-border">
            <div className="px-5 py-4">
              <h3 className="text-sm font-medium">Settings</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Voting rules are locked once the poll is published.
              </p>
            </div>
            <SettingRow
              icon={<UserRound />}
              title="Anonymous responses"
              description="Don't link responses to respondent accounts."
            >
              <Switch checked={isAnonymous} onCheckedChange={setIsAnonymous} />
            </SettingRow>
            <SettingRow
              icon={<Lock />}
              title="Require sign-in to vote"
              description="One response per account. Otherwise, one per browser."
            >
              <Switch checked={requireAuth} onCheckedChange={setRequireAuth} />
            </SettingRow>
            <div className="px-5 py-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 text-muted-foreground [&_svg]:size-4">
                  <Clock />
                </span>
                <div className="flex-1 space-y-3">
                  <div>
                    <p className="text-sm font-medium">Close automatically</p>
                    <p className="text-sm text-muted-foreground">
                      Stop accepting responses after a set time.
                    </p>
                  </div>
                  <Segmented<Expiry>
                    value={expiry}
                    onChange={setExpiry}
                    options={[
                      { value: "none", label: "Never" },
                      { value: "1h", label: "1 hour" },
                      { value: "24h", label: "24 hours" },
                      { value: "7d", label: "7 days" },
                      { value: "custom", label: "Custom" },
                    ]}
                  />
                  {expiry === "custom" && (
                    <Input
                      id="expiry"
                      type="datetime-local"
                      value={customExpiry}
                      min={toLocalInput(new Date())}
                      onChange={(e) => setCustomExpiry(e.target.value)}
                      className="max-w-xs"
                      aria-invalid={!!errorFor("expiry")}
                    />
                  )}
                  {errorFor("expiry") && (
                    <p className="text-xs text-destructive">{errorFor("expiry")}</p>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Live preview */}
        <aside className="space-y-4 lg:sticky lg:top-8">
          <div className="flex items-center justify-between">
            <p className="inline-flex items-center gap-1.5 text-sm font-medium">
              <Eye className="size-4 text-muted-foreground" /> Preview
            </p>
            <span className="text-xs text-muted-foreground">What respondents see</span>
          </div>
          <Card className="overflow-hidden">
            <div className="border-b border-border bg-muted/40 px-4 py-2 font-mono text-2xs text-muted-foreground">
              {window.location.host}/poll/…
            </div>
            <div className="max-h-[60vh] space-y-5 overflow-y-auto p-5 scrollbar-thin">
              <div>
                <h3
                  className={cn(
                    "text-base font-semibold leading-snug",
                    !title && "text-muted-foreground/60",
                  )}
                >
                  {title || "Your poll title"}
                </h3>
                {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
              </div>
              {questions.map((q, qi) => (
                <div key={q.id} className="space-y-2">
                  <p
                    className={cn("text-sm font-medium", !q.question && "text-muted-foreground/60")}
                  >
                    {qi + 1}. {q.question || "Question"}
                    {!q.isRequired && (
                      <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                        Optional
                      </span>
                    )}
                  </p>
                  {q.options.map((o, oi) => (
                    <div
                      key={o.id}
                      className="flex items-center gap-2.5 rounded-md border border-border px-3 py-2 text-sm"
                    >
                      <span className="size-3.5 shrink-0 rounded-full border border-border-strong" />
                      <span className={cn("truncate", !o.text && "text-muted-foreground/60")}>
                        {o.text || `Option ${letter(oi)}`}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border px-5 py-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                {requireAuth ? <Lock className="size-3" /> : <Globe className="size-3" />}
                {requireAuth ? "Sign-in required" : "Anyone with the link"}
              </span>
              {expiresAt && expiry !== "custom" && <span>Closes in {expiry}</span>}
              {expiry === "custom" && expiresAt && <span>Closes {expiresAt.toLocaleString()}</span>}
            </div>
          </Card>

          {showErrors && issues.length > 0 && (
            <Card className="p-4 animate-fade-in">
              <p className="flex items-center gap-2 text-sm font-medium text-destructive">
                <AlertCircle className="size-4" /> {issues.length}{" "}
                {issues.length === 1 ? "issue" : "issues"} to fix
              </p>
              <ul className="mt-2 space-y-1">
                {issues.map((i, idx) => (
                  <li key={idx}>
                    <button
                      className="text-left text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      onClick={() => document.getElementById(i.id)?.focus()}
                    >
                      {i.message}
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <ul className="hidden space-y-1.5 text-xs text-muted-foreground lg:block">
            <li className="flex items-center gap-2">
              <Kbd>Enter</Kbd> next option
            </li>
            <li className="flex items-center gap-2">
              <Kbd>Backspace</Kbd> on an empty option removes it
            </li>
            <li className="flex items-center gap-2">
              <Kbd>{modKey}</Kbd>
              <Kbd>Enter</Kbd> publish
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

function SettingRow({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 px-5 py-4">
      <span className="mt-0.5 text-muted-foreground [&_svg]:size-4">{icon}</span>
      <span className="flex-1">
        <span className="block text-sm font-medium">{title}</span>
        <span className="block text-sm text-muted-foreground">{description}</span>
      </span>
      {children}
    </label>
  );
}
