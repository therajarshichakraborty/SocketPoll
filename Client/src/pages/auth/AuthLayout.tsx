import { Logo, ThemeToggle } from "../../components/brand";
import { ProductPreview } from "../../components/ProductPreview";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-[360px] flex-1 flex-col justify-center py-12 animate-fade-up">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-8 text-sm text-muted-foreground">{footer}</div>
        </div>

        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} SocketPoll</p>
      </div>

      <div className="relative hidden overflow-hidden border-l border-border bg-muted/50 lg:block dark:bg-card/40">
        <div className="absolute inset-0 bg-dots mask-fade-b" />
        <div className="absolute -right-24 -top-24 size-[420px] rounded-full bg-brand/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-center px-12 xl:px-20">
          <div className="max-w-md">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">
              Realtime by default
            </p>
            <h2 className="mt-3 text-[28px] font-semibold leading-tight tracking-tight">
              Ask a question.
              <br />
              <span className="text-muted-foreground">Watch the room answer.</span>
            </h2>
          </div>
          <ProductPreview className="mt-10 max-w-lg" />
        </div>
      </div>
    </div>
  );
}
