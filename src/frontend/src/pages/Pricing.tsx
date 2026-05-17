import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { PRICING_PLANS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  ChevronDown,
  Crown,
  Infinity as InfinityIcon,
  ShieldCheck,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

// ─── Comparison Table Data ─────────────────────────────────────────────────
const FEATURES_TABLE = [
  { feature: "Free templates", free: true, pro: true, lifetime: true },
  {
    feature: "Premium templates (5,000+)",
    free: false,
    pro: true,
    lifetime: true,
  },
  {
    feature: "Monthly downloads",
    free: "5",
    pro: "Unlimited",
    lifetime: "Unlimited",
  },
  {
    feature: "4K & RAW asset downloads",
    free: false,
    pro: true,
    lifetime: true,
  },
  {
    feature: "Upload & sell templates",
    free: false,
    pro: true,
    lifetime: true,
  },
  {
    feature: "Creator profile & portfolio",
    free: false,
    pro: true,
    lifetime: true,
  },
  { feature: "Download analytics", free: false, pro: true, lifetime: true },
  { feature: "Priority support", free: false, pro: true, lifetime: true },
  { feature: "Commercial license", free: false, pro: true, lifetime: true },
  {
    feature: "Early access to new releases",
    free: false,
    pro: true,
    lifetime: true,
  },
  {
    feature: "Early access to AI features",
    free: false,
    pro: false,
    lifetime: true,
  },
  {
    feature: "All future packs included",
    free: false,
    pro: false,
    lifetime: true,
  },
  {
    feature: "Lifetime access — pay once",
    free: false,
    pro: false,
    lifetime: true,
  },
];

// ─── FAQ Data ──────────────────────────────────────────────────────────────
const FAQ_ITEMS = [
  {
    q: "Can I cancel my Pro subscription anytime?",
    a: "Yes, absolutely. You can cancel your Pro subscription at any time from your dashboard. You'll continue to have Pro access until the end of your billing period, and you'll revert to the Free plan after that.",
  },
  {
    q: "What's included in the Lifetime plan?",
    a: "The Lifetime plan gives you permanent access to every feature in Pro — plus all future template packs, AI-powered tools, and early access features we ship over time. You pay once, you own it forever.",
  },
  {
    q: "Is there a free trial for Pro?",
    a: "The Free plan lets you explore the platform with 5 downloads/month and 50+ free templates — no credit card required. When you're ready to go unlimited, upgrading to Pro is instant.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit and debit cards including Visa, Mastercard, American Express, and also support Apple Pay and Google Pay via Stripe's secure checkout.",
  },
  {
    q: "Do you offer refunds?",
    a: "Yes. We offer a 7-day money-back guarantee on Pro and Lifetime plans — no questions asked. Just contact our support team within 7 days of your purchase.",
  },
  {
    q: "Can I use downloaded assets commercially?",
    a: "Pro and Lifetime subscribers receive a full commercial license for all downloaded assets. You can use them in client work, YouTube videos, Instagram Reels, advertisements, and more.",
  },
];

// ─── PlanCard ──────────────────────────────────────────────────────────────
interface PlanCardProps {
  planId: string;
  name: string;
  icon: React.ReactNode;
  price: string;
  priceAnnual?: string;
  period?: string;
  description: string;
  features: string[];
  isPopular?: boolean;
  isPurple?: boolean;
  cta: string;
  ctaAction: () => void;
  isCurrent?: boolean;
  isAnnual: boolean;
  index: number;
}

function PlanCard({
  planId,
  name,
  icon,
  price,
  priceAnnual,
  period,
  description,
  features,
  isPopular,
  isPurple,
  cta,
  ctaAction,
  isCurrent,
  isAnnual,
  index,
}: PlanCardProps) {
  const displayPrice = isAnnual && priceAnnual ? priceAnnual : price;

  const cardGlow = isPopular
    ? "border-primary/60 shadow-[0_0_40px_rgba(0,212,255,0.18)]"
    : isPurple
      ? "border-secondary/50 shadow-[0_0_40px_rgba(180,77,255,0.15)]"
      : "border-border/30";

  const ctaStyle = isPopular
    ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_rgba(0,212,255,0.4)]"
    : isPurple
      ? "border border-secondary/70 text-secondary hover:bg-secondary/10 hover:shadow-[0_0_20px_rgba(180,77,255,0.4)]"
      : "border border-border/50 text-foreground hover:bg-muted/60";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
      className={cn(
        "relative rounded-2xl border bg-card/60 backdrop-blur-sm p-7 flex flex-col gap-6 transition-all duration-300",
        cardGlow,
        isPopular && "ring-1 ring-primary/30",
        isCurrent && "ring-2 ring-secondary",
      )}
      data-ocid={`pricing.${planId.toLowerCase()}_card`}
    >
      {isPopular && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <Badge className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 shadow-[0_0_12px_rgba(0,212,255,0.5)]">
            <Sparkles className="w-3 h-3 mr-1" />
            Most Popular
          </Badge>
        </div>
      )}
      {isCurrent && (
        <div className="absolute -top-3.5 right-5">
          <Badge className="bg-secondary text-secondary-foreground text-xs font-semibold px-3 py-1">
            Current Plan
          </Badge>
        </div>
      )}

      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <span
            className={cn(
              "text-sm font-semibold uppercase tracking-widest",
              isPopular
                ? "text-primary"
                : isPurple
                  ? "text-secondary"
                  : "text-muted-foreground",
            )}
          >
            {name}
          </span>
        </div>
        <div className="flex items-end gap-1">
          <span
            className={cn(
              "text-5xl font-display font-bold tracking-tight",
              isPopular
                ? "gradient-text"
                : isPurple
                  ? "text-secondary"
                  : "text-foreground",
            )}
          >
            {displayPrice}
          </span>
          {period && (
            <span className="text-muted-foreground text-sm mb-2">{period}</span>
          )}
        </div>
        {isAnnual && priceAnnual && price !== "$0" && (
          <p className="text-xs text-muted-foreground">
            Save 30% — billed annually
          </p>
        )}
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>

      {/* CTA */}
      <Button
        type="button"
        onClick={ctaAction}
        disabled={isCurrent}
        className={cn(
          "w-full font-semibold transition-all duration-300",
          ctaStyle,
          isCurrent && "opacity-70 cursor-not-allowed",
        )}
        data-ocid={`pricing.${planId.toLowerCase()}_cta`}
      >
        {isCurrent ? "Current Plan" : cta}
      </Button>

      {/* Features */}
      <ul className="space-y-3 flex-1">
        {features.map((feat) => (
          <li key={feat} className="flex items-start gap-2.5 text-sm">
            <CheckCircle2
              className={cn(
                "w-4 h-4 mt-0.5 shrink-0",
                isPopular
                  ? "text-primary"
                  : isPurple
                    ? "text-secondary"
                    : "text-muted-foreground",
              )}
            />
            <span className="text-foreground/80 leading-snug">{feat}</span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

// ─── FAQ Item ──────────────────────────────────────────────────────────────
function FaqItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className="border border-border/40 rounded-xl overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex justify-between items-center px-6 py-4 text-left bg-card/40 hover:bg-card/60 transition-colors"
        data-ocid={`faq.item.${index + 1}`}
      >
        <span className="font-medium text-foreground pr-4">{q}</span>
        <ChevronDown
          className={cn(
            "w-5 h-5 text-muted-foreground shrink-0 transition-transform duration-300",
            open && "rotate-180",
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="px-6 py-4 text-sm text-muted-foreground leading-relaxed border-t border-border/30 bg-card/20">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── FeatureCell ───────────────────────────────────────────────────────────
function FeatureCell({ value }: { value: boolean | string }) {
  if (typeof value === "string") {
    return <span className="text-sm font-medium text-foreground">{value}</span>;
  }
  return value ? (
    <CheckCircle2 className="w-5 h-5 text-primary mx-auto" />
  ) : (
    <XCircle className="w-5 h-5 text-muted-foreground/40 mx-auto" />
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default function PricingPage() {
  const { isAuthenticated } = useAuth();
  const [isAnnual, setIsAnnual] = useState(false);

  // Simulated current plan — in real app would come from user profile
  const currentPlan: string | null = isAuthenticated ? "Free" : null;

  const handleProCheckout = () => {
    window.location.href = "/checkout?plan=pro";
  };

  const handleLifetimeCheckout = () => {
    window.location.href = "/checkout?plan=lifetime";
  };

  const handleFreeSignup = () => {
    window.location.href = "/browse";
  };

  const plansMeta = [
    {
      planId: "Free",
      name: "Free",
      icon: <Zap className="w-5 h-5 text-muted-foreground" />,
      price: "$0",
      period: "/month",
      description: PRICING_PLANS[0].description,
      features: PRICING_PLANS[0].features,
      isPopular: false,
      isPurple: false,
      cta: "Get Started Free",
      ctaAction: handleFreeSignup,
    },
    {
      planId: "Pro",
      name: "Pro",
      icon: <Sparkles className="w-5 h-5 text-primary" />,
      price: "$9.99",
      priceAnnual: "$6.99",
      period: "/month",
      description: PRICING_PLANS[1].description,
      features: [
        "Access 5,000+ premium templates",
        "Unlimited downloads",
        "Upload & sell templates",
        "Priority support",
        "Download analytics",
        "Commercial license",
      ],
      isPopular: true,
      isPurple: false,
      cta: "Start Pro",
      ctaAction: handleProCheckout,
    },
    {
      planId: "Lifetime",
      name: "Lifetime",
      icon: <Crown className="w-5 h-5 text-secondary" />,
      price: "$79",
      period: "one-time",
      description: PRICING_PLANS[2].description,
      features: PRICING_PLANS[2].features,
      isPopular: false,
      isPurple: true,
      cta: "Get Lifetime Access",
      ctaAction: handleLifetimeCheckout,
    },
  ];

  return (
    <Layout fullBleed>
      {/* Hero */}
      <section className="relative pt-28 pb-16 text-center px-4 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute top-10 left-1/3 w-[300px] h-[300px] bg-secondary/8 rounded-full blur-[100px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-3xl mx-auto"
        >
          <Badge className="mb-5 bg-primary/10 text-primary border-primary/30 text-xs tracking-widest uppercase">
            Pricing Plans
          </Badge>
          <h1 className="text-5xl md:text-6xl font-display font-bold tracking-tight mb-5">
            Simple, <span className="gradient-text">Transparent</span>
            <br />
            Pricing
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Start free, upgrade when you're ready. No hidden fees, no complexity
            — just the tools creators love.
          </p>

          {/* Billing Toggle */}
          <div
            className="flex items-center justify-center gap-4 mt-8"
            data-ocid="pricing.billing_toggle"
          >
            <span
              className={cn(
                "text-sm font-medium transition-colors",
                !isAnnual ? "text-foreground" : "text-muted-foreground",
              )}
            >
              Monthly
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isAnnual}
              onClick={() => setIsAnnual(!isAnnual)}
              className={cn(
                "relative w-12 h-6 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                isAnnual
                  ? "bg-primary shadow-[0_0_12px_rgba(0,212,255,0.4)]"
                  : "bg-muted",
              )}
              data-ocid="pricing.annual_toggle"
            >
              <span
                className={cn(
                  "absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300",
                  isAnnual ? "left-7" : "left-1",
                )}
              />
            </button>
            <span
              className={cn(
                "text-sm font-medium transition-colors",
                isAnnual ? "text-foreground" : "text-muted-foreground",
              )}
            >
              Annual
            </span>
            <AnimatePresence>
              {!isAnnual && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  className="inline-flex items-center gap-1 bg-secondary/15 text-secondary text-xs font-semibold px-2.5 py-1 rounded-full border border-secondary/30"
                >
                  Save 30% →
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </section>

      {/* Plan Cards */}
      <section className="px-4 pb-20 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {plansMeta.map((plan, i) => (
            <PlanCard
              key={plan.planId}
              {...plan}
              isAnnual={isAnnual}
              isCurrent={currentPlan === plan.planId}
              index={i}
            />
          ))}
        </div>

        {/* Money Back Guarantee */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-10 flex items-center justify-center gap-3 text-sm text-muted-foreground"
          data-ocid="pricing.guarantee_badge"
        >
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span>
            <span className="font-semibold text-foreground">
              7-day money-back guarantee
            </span>{" "}
            — no questions asked. Cancel anytime.
          </span>
        </motion.div>
      </section>

      {/* Feature Comparison Table */}
      <section className="bg-muted/20 border-y border-border/30 py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-display font-bold mb-3">
              Compare <span className="gradient-text">all features</span>
            </h2>
            <p className="text-muted-foreground">
              See exactly what's included in every plan.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="overflow-hidden rounded-2xl border border-border/40"
            data-ocid="pricing.comparison_table"
          >
            <table className="w-full">
              <thead>
                <tr className="bg-card/80 border-b border-border/40">
                  <th className="text-left px-6 py-4 text-sm font-semibold text-muted-foreground w-1/2">
                    Feature
                  </th>
                  <th className="px-4 py-4 text-center text-sm font-semibold text-foreground w-1/6">
                    Free
                  </th>
                  <th className="px-4 py-4 text-center text-sm font-semibold text-primary w-1/6">
                    Pro
                  </th>
                  <th className="px-4 py-4 text-center text-sm font-semibold text-secondary w-1/6">
                    Lifetime
                  </th>
                </tr>
              </thead>
              <tbody>
                {FEATURES_TABLE.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={cn(
                      "border-b border-border/20 transition-colors hover:bg-card/30",
                      i % 2 === 0 ? "bg-transparent" : "bg-card/20",
                    )}
                  >
                    <td className="px-6 py-3.5 text-sm text-foreground/80">
                      {row.feature}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <FeatureCell value={row.free} />
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <FeatureCell value={row.pro} />
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <FeatureCell value={row.lifetime} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-display font-bold mb-3">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>
            <p className="text-muted-foreground">
              Everything you need to know about ReelForge pricing.
            </p>
          </motion.div>

          <div className="space-y-3" data-ocid="pricing.faq_section">
            {FAQ_ITEMS.map((item, i) => (
              <FaqItem key={item.q} {...item} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="relative py-20 px-4 overflow-hidden bg-muted/10 border-t border-border/30">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-primary/8 rounded-full blur-[100px]" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative z-10 text-center max-w-xl mx-auto"
        >
          <InfinityIcon className="w-10 h-10 text-secondary mx-auto mb-4 opacity-80" />
          <h2 className="text-3xl font-display font-bold mb-3">
            Ready to go <span className="gradient-text">unlimited?</span>
          </h2>
          <p className="text-muted-foreground mb-8">
            Join 40,000+ creators who already use ReelForge to power their
            editing workflows.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Button
              type="button"
              onClick={handleProCheckout}
              className="bg-primary text-primary-foreground font-semibold px-7 py-2.5 shadow-[0_0_20px_rgba(0,212,255,0.3)] hover:shadow-[0_0_30px_rgba(0,212,255,0.5)] transition-all duration-300"
              data-ocid="pricing.bottom_pro_cta"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Start Pro — $9.99/mo
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleLifetimeCheckout}
              className="border-secondary/50 text-secondary hover:bg-secondary/10 font-semibold px-7 py-2.5 transition-all duration-300"
              data-ocid="pricing.bottom_lifetime_cta"
            >
              <Crown className="w-4 h-4 mr-2" />
              Get Lifetime — $79
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-primary" />
            7-day money-back guarantee · Cancel anytime · Secure checkout via
            Stripe
          </p>
        </motion.div>
      </section>
    </Layout>
  );
}
