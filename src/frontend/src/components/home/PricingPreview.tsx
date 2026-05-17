import { Button } from "@/components/ui/button";
import { PRICING_PLANS } from "@/lib/constants";
import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useRef } from "react";

export function PricingPreview() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section data-ocid="pricing.section" ref={ref} className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p
            className="text-xs font-body font-semibold uppercase tracking-widest mb-2"
            style={{ color: "#00d4ff" }}
          >
            Pricing
          </p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground">
            Simple, Transparent Plans
          </h2>
          <p className="font-body text-muted-foreground mt-2 text-sm">
            Start free, upgrade when you're ready
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRICING_PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              data-ocid={`pricing.item.${i + 1}`}
              className="relative rounded-2xl p-6 flex flex-col"
              style={{
                background: plan.highlighted
                  ? "linear-gradient(135deg, #00d4ff0f, #b44dff0f)"
                  : "rgba(255,255,255,0.03)",
                border: plan.highlighted
                  ? "1px solid #00d4ff40"
                  : "1px solid rgba(255,255,255,0.08)",
                boxShadow: plan.highlighted
                  ? "0 0 40px #00d4ff18, 0 0 80px #b44dff10"
                  : "none",
              }}
            >
              {plan.highlighted && (
                <div
                  className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-display font-bold uppercase tracking-wider"
                  style={{
                    background: "linear-gradient(135deg, #00d4ff, #b44dff)",
                    color: "#0f0f0f",
                  }}
                >
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="font-display font-bold text-lg text-foreground">
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mt-2">
                  <span
                    className="font-display font-bold text-3xl"
                    style={{ color: plan.highlighted ? "#00d4ff" : "#e8e8e8" }}
                  >
                    {plan.price}
                  </span>
                  {plan.priceMonthly && (
                    <span className="font-body text-sm text-muted-foreground">
                      {plan.priceMonthly}
                    </span>
                  )}
                </div>
                <p className="font-body text-xs text-muted-foreground mt-1">
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-2.5 flex-1 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check
                      className="w-4 h-4 flex-shrink-0 mt-0.5"
                      style={{
                        color: plan.highlighted ? "#00d4ff" : "#b44dff",
                      }}
                    />
                    <span className="font-body text-xs text-foreground/80">
                      {f}
                    </span>
                  </li>
                ))}
              </ul>

              <Link to="/pricing" data-ocid={`pricing.cta.${i + 1}`}>
                <Button
                  className="w-full font-display font-semibold rounded-xl"
                  style={
                    plan.highlighted
                      ? {
                          background:
                            "linear-gradient(135deg, #00d4ff, #b44dff)",
                          border: "none",
                          color: "#0f0f0f",
                        }
                      : {
                          background: "transparent",
                          border: "1px solid rgba(255,255,255,0.15)",
                          color: "#e8e8e8",
                        }
                  }
                >
                  {plan.cta}
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
