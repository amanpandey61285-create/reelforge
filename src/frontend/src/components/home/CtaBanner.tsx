import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { motion, useInView } from "motion/react";
import { useRef } from "react";

export function CtaBanner() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      data-ocid="cta.section"
      ref={ref}
      className="py-24 px-4 relative overflow-hidden"
    >
      {/* Background gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 50%, #00d4ff10 0%, #b44dff08 40%, transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, transparent, #00d4ff06 30%, #b44dff06 70%, transparent)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.7 }}
        >
          <p
            className="text-xs font-body font-semibold uppercase tracking-widest mb-4"
            style={{ color: "#00d4ff" }}
          >
            Get Started Today
          </p>
          <h2
            className="font-display font-bold text-foreground mb-4 leading-tight"
            style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
          >
            Start Creating <span className="gradient-text">Today</span>
          </h2>
          <p className="font-body text-muted-foreground mb-10 text-base md:text-lg">
            Join 50,000+ creators already making viral content with ReelForge.
            <br className="hidden sm:block" />
            No credit card required. Start free in seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/pricing" data-ocid="cta.get_started_button">
              <Button
                size="lg"
                className="font-display font-bold px-10 py-6 text-base rounded-xl glow-hover"
                style={{
                  background: "linear-gradient(135deg, #00d4ff, #b44dff)",
                  border: "none",
                  color: "#0f0f0f",
                }}
              >
                Get Started Free
              </Button>
            </Link>
            <Link
              to="/browse"
              search={{ q: undefined, category: undefined, sort: undefined }}
              data-ocid="cta.browse_button"
            >
              <Button
                size="lg"
                variant="outline"
                className="font-display font-semibold px-10 py-6 text-base rounded-xl glass"
                style={{ borderColor: "#b44dff40", color: "#e8e8e8" }}
              >
                Browse Templates
              </Button>
            </Link>
          </div>

          <p className="mt-6 font-body text-xs text-muted-foreground">
            ✓ 5 free downloads/month &nbsp;·&nbsp; ✓ No credit card
            &nbsp;·&nbsp; ✓ Cancel anytime
          </p>
        </motion.div>
      </div>
    </section>
  );
}
