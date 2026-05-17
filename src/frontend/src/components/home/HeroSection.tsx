import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";

const ORBS = [
  { size: 600, x: "10%", y: "20%", color: "#00d4ff", delay: 0, duration: 8 },
  { size: 500, x: "70%", y: "60%", color: "#b44dff", delay: 1.5, duration: 10 },
  { size: 400, x: "85%", y: "10%", color: "#00d4ff", delay: 0.8, duration: 7 },
  { size: 350, x: "30%", y: "80%", color: "#b44dff", delay: 2, duration: 9 },
];

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: `${Math.floor((i * 37 + 5) % 95)}%`,
  y: `${Math.floor((i * 53 + 10) % 90)}%`,
  size: 2 + (i % 3),
  delay: (i * 0.4) % 3,
  duration: 3 + (i % 4),
}));

export function HeroSection() {
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // No-op, particles handled via motion
  }, []);

  return (
    <section
      data-ocid="hero.section"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #0f0f0f 0%, #0a0a1a 40%, #0f0a1f 70%, #0f0f0f 100%)",
      }}
    >
      {/* Hero background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
        style={{
          backgroundImage:
            "url('/assets/generated/hero-background.dim_1600x900.jpg')",
        }}
        aria-hidden="true"
      />

      {/* Animated neon orbs */}
      {ORBS.map((orb) => (
        <motion.div
          key={`orb-${orb.color}-${orb.delay}`}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: orb.size,
            height: orb.size,
            left: orb.x,
            top: orb.y,
            background: `radial-gradient(circle, ${orb.color}18 0%, ${orb.color}05 50%, transparent 70%)`,
            filter: "blur(60px)",
          }}
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.6, 1, 0.6],
            x: [0, 30, -20, 0],
            y: [0, -20, 15, 0],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Number.POSITIVE_INFINITY,
            ease: "easeInOut",
          }}
          aria-hidden="true"
        />
      ))}

      {/* Floating particles */}
      <div
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        {PARTICLES.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: p.x,
              top: p.y,
              width: p.size,
              height: p.size,
              background: p.id % 2 === 0 ? "#00d4ff" : "#b44dff",
            }}
            animate={{ opacity: [0.2, 0.8, 0.2], scale: [0.8, 1.2, 0.8] }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Gradient overlay for readability */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom, transparent 0%, rgba(15,15,15,0.3) 50%, rgba(15,15,15,0.8) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-body font-semibold uppercase tracking-widest mb-8"
            style={{
              background: "linear-gradient(135deg, #00d4ff15, #b44dff15)",
              border: "1px solid #00d4ff30",
              color: "#00d4ff",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            10,000+ Premium Templates
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display font-bold text-foreground leading-tight mb-6"
          style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)" }}
        >
          Create Viral Reels <br className="hidden sm:block" />
          <span className="gradient-text">in Seconds</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="font-body text-muted-foreground mb-10 max-w-2xl mx-auto"
          style={{ fontSize: "clamp(1rem, 2vw, 1.25rem)" }}
        >
          Premium Motion Templates for Modern Creators. Reel transitions,
          cinematic overlays, viral presets — all in one place.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <Link
            to="/browse"
            search={{ q: undefined, category: undefined, sort: undefined }}
            data-ocid="hero.browse_button"
          >
            <Button
              size="lg"
              className="font-display font-semibold px-8 py-6 text-base rounded-xl glow-hover"
              style={{
                background: "linear-gradient(135deg, #00d4ff, #b44dff)",
                border: "none",
                color: "#0f0f0f",
              }}
            >
              Browse Templates
            </Button>
          </Link>
          <Link to="/pricing" data-ocid="hero.pricing_button">
            <Button
              size="lg"
              variant="outline"
              className="font-display font-semibold px-8 py-6 text-base rounded-xl glass"
              style={{
                borderColor: "#00d4ff40",
                color: "#e8e8e8",
              }}
            >
              Start Free →
            </Button>
          </Link>
        </motion.div>

        {/* Social proof */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs font-body text-muted-foreground"
        >
          {[
            "✓ No credit card required",
            "✓ 5 free downloads/month",
            "✓ Cancel anytime",
          ].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{
          duration: 1.8,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        aria-hidden="true"
      >
        <div
          className="w-6 h-10 rounded-full flex items-start justify-center pt-1.5"
          style={{ border: "2px solid #00d4ff40" }}
        >
          <div
            className="w-1 h-3 rounded-full"
            style={{
              background: "linear-gradient(to bottom, #00d4ff, transparent)",
            }}
          />
        </div>
      </motion.div>
    </section>
  );
}
