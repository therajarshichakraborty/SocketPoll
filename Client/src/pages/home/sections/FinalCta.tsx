import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Github } from "lucide-react";
import { Magnetic, Reveal } from "../../../components/motion";
import { Button } from "../../../components/ui/button";
import { REPO_URL } from "../../../components/layout/Marketing";

export function FinalCta() {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  return (
    <section className="px-5 pb-24 pt-4">
      <Reveal className="mx-auto max-w-6xl">
        <div
          ref={ref}
          onPointerMove={onMove}
          className="group relative overflow-hidden rounded-3xl bg-primary px-8 py-20 text-center text-primary-foreground sm:py-24"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(520px circle at var(--x, 50%) var(--y, 50%), hsl(var(--brand) / 0.28), transparent 50%)",
            }}
          />
          <div className="pointer-events-none absolute -bottom-48 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-brand/30 blur-3xl transition-transform duration-700 ease-out-expo group-hover:scale-110" />

          <div className="relative mx-auto mb-8 flex w-fit items-center gap-2 rounded-full bg-white/[0.06] px-3 py-1 text-xs text-primary-foreground/80 ring-1 ring-inset ring-white/10">
            <span className="relative inline-flex size-1.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-brand" />
              <span className="relative size-1.5 rounded-full bg-brand" />
            </span>
            Free for personal use
          </div>
          <h2 className="relative mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-primary-foreground sm:text-5xl sm:leading-[1.08]">
            Your next question deserves a live answer.
          </h2>
          <p className="relative mx-auto mt-5 max-w-md text-primary-foreground/65">
            Create a poll in seconds, share one link, and watch the room decide in real time.
          </p>
          <div className="relative mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Magnetic>
              <Button
                asChild
                size="lg"
                variant="brand"
                className="group/btn h-12 rounded-full px-6"
              >
                <Link to="/register">
                  Get started free
                  <ArrowRight className="transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-1" />
                </Link>
              </Button>
            </Magnetic>
            <Button
              asChild
              size="lg"
              className="h-12 rounded-full bg-white/[0.06] px-6 text-primary-foreground ring-1 ring-inset ring-white/15 hover:bg-white/10"
            >
              <a href={REPO_URL} target="_blank" rel="noreferrer">
                <Github /> View source
              </a>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
