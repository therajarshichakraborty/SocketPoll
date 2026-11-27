import * as React from "react";
import { useRef } from "react";
import { cn } from "../lib/utils";
import { useCountUp, useInView, usePrefersReducedMotion } from "../lib/motion";

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={cn(
        "transition-[opacity,transform,filter] duration-700 ease-out-expo",
        inView ? "translate-y-0 opacity-100 blur-0" : "translate-y-5 opacity-0 blur-[3px]",
        className,
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export function CountUp({
  value,
  prefix,
  suffix,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const current = useCountUp(value, inView);
  return (
    <span ref={ref} className={cn("tabular", className)}>
      {prefix}
      {current.toLocaleString()}
      {suffix}
    </span>
  );
}

function setPointerVars(el: HTMLElement, e: React.PointerEvent) {
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--x", `${e.clientX - rect.left}px`);
  el.style.setProperty("--y", `${e.clientY - rect.top}px`);
  return rect;
}

export function SpotlightCard({
  children,
  className,
  glow = "hsl(var(--brand) / 0.08)",
}: {
  children: React.ReactNode;
  className?: string;
  glow?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      onPointerMove={(e) => ref.current && setPointerVars(ref.current, e)}
      className={cn(
        "group/spot relative overflow-hidden rounded-2xl border border-border bg-card transition-[border-color,box-shadow,transform] duration-300 ease-out-expo hover:-translate-y-0.5 hover:border-border-strong hover:shadow-elevated",
        className,
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{
          background: `radial-gradient(380px circle at var(--x, 50%) var(--y, 50%), ${glow}, transparent 45%)`,
        }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

export function Tilt({
  children,
  className,
  max = 5,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || reduced || e.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1200px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
  };
  const reset = () => {
    if (ref.current) ref.current.style.transform = "perspective(1200px) rotateX(0) rotateY(0)";
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={cn(
        "transition-transform duration-500 ease-out-expo will-change-transform",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Magnetic({
  children,
  className,
  strength = 0.25,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  return (
    <div
      ref={ref}
      className={cn("inline-flex transition-transform duration-300 ease-out-expo", className)}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || reduced || e.pointerType !== "mouse") return;
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * strength;
        const dy = (e.clientY - rect.top - rect.height / 2) * strength;
        el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "translate(0, 0)";
      }}
    >
      {children}
    </div>
  );
}

export function Marquee({
  children,
  className,
  duration = 40,
}: {
  children: React.ReactNode;
  className?: string;
  duration?: number;
}) {
  return (
    <div
      className={cn("group/marquee relative flex overflow-hidden", className)}
      style={{
        maskImage: "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
      }}
    >
      <div
        className="flex w-max shrink-0 animate-marquee items-center gap-3 pr-3 group-hover/marquee:[animation-play-state:paused]"
        style={{ animationDuration: `${duration}s` }}
      >
        {children}
        <div aria-hidden className="flex items-center gap-3">
          {children}
        </div>
      </div>
    </div>
  );
}
