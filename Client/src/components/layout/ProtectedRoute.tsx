import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";
import { LogoMark } from "../brand";

export function FullPageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <LogoMark className="size-8 animate-pulse" />
    </div>
  );
}

/** Gate for signed-in routes; remembers where you were headed. */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status === "idle" || status === "loading") return <FullPageLoader />;
  if (status === "anonymous") {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  return <>{children}</>;
}

/** Login/register: bounce signed-in users straight to the app. */
export function GuestRoute({ children }: { children: React.ReactNode }) {
  const status = useAuthStore((s) => s.status);
  const [params] = useSearchParams();
  if (status === "idle" || status === "loading") return <FullPageLoader />;
  if (status === "authenticated") {
    const next = params.get("next");
    const to = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    return <Navigate to={to} replace />;
  }
  return <>{children}</>;
}
