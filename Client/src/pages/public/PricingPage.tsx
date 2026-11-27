import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { MarketingFooter, MarketingHeader } from "../../components/layout/Marketing";
import { Button } from "../../components/ui/button";
import { Segmented } from "../../components/ui/index";
import { useDocumentTitle } from "../../lib/hooks";
import { cn } from "../../lib/utils";

type Billing = "monthly" | "annual";

const TIERS = [
  {
    name: "Free",
    blurb: "For trying it out and personal use.",
    price: { monthly: "₹0", annual: "₹0" },
    unit: "forever",
    cta: "Get started",
    features: [
      "Up to 5 active polls",
      "Unlimited responses",
      "Live results & presence",
      "Response timeline",
    ],
  },
  {
    name: "Individual",
    blurb: "For creators, educators and team leads.",
    price: { monthly: "₹200", annual: "₹160" },
    unit: "per month",
    cta: "Start with Individual",
    featured: true,
    features: [
      "Up to 200 polls per month",
      "Everything in Free",
      "CSV export",
      "Scheduled auto-close",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    blurb: "For organisations with security and scale needs.",
    price: { monthly: "Custom", annual: "Custom" },
    unit: "billed annually",
    cta: "Contact sales",
    features: [
      "Unlimited active polls",
      "Custom branding & domains",
      "SSO & advanced security",
      "Dedicated success manager",
    ],
  },
];

const FAQ = [
  {
    q: "Do people need an account to vote?",
    a: "No. By default anyone with the link can respond, and each browser gets one vote. If you need one vote per person, turn on “Require sign-in” when creating the poll.",
  },
  {
    q: "How real-time is “real-time”?",
    a: "Votes are pushed over WebSockets. Bursts are batched into a single update every ~250ms, so results feel instant without hammering your audience's devices.",
  },
  {
    q: "Can I see who voted for what?",
    a: "Anonymous polls never link a response to an account. For signed-in polls, results are still shown in aggregate in the dashboard.",
  },
  {
    q: "Can I change my plan later?",
    a: "Yes — upgrade, downgrade or cancel any time. Your polls and results stay intact.",
  },
];

export default function PricingPage() {
  useDocumentTitle("Pricing");
  const [billing, setBilling] = useState<Billing>("monthly");
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="min-h-screen">
      <MarketingHeader />

      <section className="relative overflow-hidden">
        <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-16 text-center sm:pt-24">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-brand">Pricing</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            Simple, predictable pricing
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
            Start free. Upgrade when your polls outgrow the basics. Voters never pay, and never need
            an account.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Segmented<Billing>
              value={billing}
              onChange={setBilling}
              options={[
                { value: "monthly", label: "Monthly" },
                { value: "annual", label: "Annual" },
              ]}
            />
            <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
              Save 20%
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {TIERS.map((t) => (
            <div
              key={t.name}
              className={cn(
                "relative flex flex-col rounded-xl bg-card p-6 shadow-card",
                t.featured && "shadow-elevated ring-1 ring-foreground/80",
              )}
            >
              {t.featured && (
                <span className="absolute right-5 top-5 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">
                  Popular
                </span>
              )}
              <h2 className="text-base font-semibold">{t.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.blurb}</p>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="tabular text-4xl font-semibold tracking-tight">
                  {t.price[billing]}
                </span>
                <span className="text-sm text-muted-foreground">{t.unit}</span>
              </div>
              <Button asChild variant={t.featured ? "primary" : "outline"} className="mt-6 w-full">
                <Link to="/register">
                  {t.cta} {t.featured && <ArrowRight />}
                </Link>
              </Button>
              <ul className="mt-6 space-y-2.5 border-t border-border pt-6 text-sm">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        t.featured ? "text-brand" : "text-muted-foreground",
                      )}
                    />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-24 max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight">Questions</h2>
          <div className="mt-6 divide-y divide-border border-y border-border">
            {FAQ.map((f, i) => (
              <div key={f.q}>
                <button
                  className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-medium"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                >
                  {f.q}
                  {open === i ? (
                    <Minus className="size-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <Plus className="size-4 shrink-0 text-muted-foreground" />
                  )}
                </button>
                <div
                  className={cn(
                    "grid transition-[grid-template-rows] duration-300 ease-out-expo",
                    open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <p className="overflow-hidden pb-0 text-sm leading-relaxed text-muted-foreground [&:not(:empty)]:mb-4">
                    {f.a}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
