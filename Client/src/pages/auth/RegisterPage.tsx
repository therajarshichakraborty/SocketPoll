import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Field, Input } from "../../components/ui/index";
import { useAuthStore } from "../../store/auth.store";
import { toast } from "../../components/ui/toast";
import { errorMessage } from "../../lib/api";
import { useDocumentTitle } from "../../lib/hooks";
import { cn } from "../../lib/utils";
import { AuthLayout } from "./AuthLayout";
import { safeNext } from "./LoginPage";

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const STRENGTH = ["Too short", "Weak", "Fair", "Good", "Strong"];

export default function RegisterPage() {
  useDocumentTitle("Create account");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const register = useAuthStore((s) => s.register);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const score = useMemo(() => strength(password), [password]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password must be at least 8 characters");
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
      toast.success("Account created", "Let's make your first poll.");
      navigate(safeNext(params.get("next") ?? "/polls/create"), { replace: true });
    } catch (err) {
      setError(errorMessage(err, "Could not create your account"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Free forever for personal use. No card required."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5" noValidate>
        <Field label="Full name" htmlFor="name">
          <Input
            id="name"
            autoComplete="name"
            placeholder="Ada Lovelace"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
          />
        </Field>
        <Field label="Work email" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>
        <Field
          label="Password"
          htmlFor="password"
          trailing={
            password && (
              <span
                className={cn("text-xs", score >= 3 ? "text-success" : "text-muted-foreground")}
              >
                {STRENGTH[score]}
              </span>
            )
          }
        >
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="grid grid-cols-4 gap-1 pt-1" aria-hidden>
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={cn(
                  "h-1 rounded-full transition-colors duration-300",
                  score >= i ? (score >= 3 ? "bg-success" : "bg-warning") : "bg-border",
                )}
              />
            ))}
          </div>
        </Field>

        {error && (
          <div className="rounded-lg border border-destructive/20 bg-destructive-soft px-3 py-2.5 text-sm text-destructive animate-fade-in">
            {error}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={loading}
          disabled={!name.trim() || !email || !password}
        >
          Create account <ArrowRight />
        </Button>

        <ul className="space-y-1.5 pt-1 text-xs text-muted-foreground">
          {[
            "Unlimited polls & responses",
            "Live results over WebSockets",
            "Anonymous or sign-in voting",
          ].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Check className="size-3.5 text-brand" /> {t}
            </li>
          ))}
        </ul>
      </form>
    </AuthLayout>
  );
}
