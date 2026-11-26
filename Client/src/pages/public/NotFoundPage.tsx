import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Logo } from "../../components/brand";
import { useDocumentTitle } from "../../lib/hooks";

export default function NotFoundPage() {
  useDocumentTitle("Not found");
  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute inset-0 bg-grid mask-radial" />
      <header className="relative mx-auto flex h-14 w-full max-w-6xl items-center px-5">
        <Logo />
      </header>
      <main className="relative flex flex-1 flex-col items-center justify-center px-5 pb-24 text-center">
        <p className="font-mono text-sm text-brand">404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">This page doesn't exist</h1>
        <p className="mt-3 max-w-sm text-muted-foreground">
          The link may be broken, or the page may have been moved.
        </p>
        <Button asChild variant="outline" className="mt-8">
          <Link to="/">
            <ArrowLeft /> Back home
          </Link>
        </Button>
      </main>
    </div>
  );
}
