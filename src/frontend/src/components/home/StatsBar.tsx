import { motion, useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";

interface Stat {
  value: number;
  suffix: string;
  label: string;
  color: string;
}

const STATS: Stat[] = [
  { value: 10000, suffix: "+", label: "Premium Templates", color: "#00d4ff" },
  { value: 50000, suffix: "+", label: "Active Creators", color: "#b44dff" },
  { value: 2000000, suffix: "+", label: "Downloads", color: "#00d4ff" },
];

function AnimatedCounter({
  value,
  suffix,
  color,
}: Pick<Stat, "value" | "suffix" | "color">) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    const duration = 1800;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + increment, value);
      setCount(Math.floor(current));
      if (current >= value) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isInView, value]);

  const formatted =
    value >= 1000000
      ? `${(count / 1000000).toFixed(1)}M`
      : value >= 1000
        ? `${(count / 1000).toFixed(0)}K`
        : count.toString();

  return (
    <span
      ref={ref}
      className="font-display font-bold text-4xl md:text-5xl"
      style={{ color }}
    >
      {formatted}
      {suffix}
    </span>
  );
}

export function StatsBar() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      data-ocid="stats.section"
      ref={ref}
      className="py-16 px-4"
      style={{ background: "rgba(255,255,255,0.02)" }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.15 }}
              className="flex flex-col items-center gap-2 p-6 rounded-2xl glass glow-hover text-center"
              style={{
                borderColor: `${stat.color}25`,
                boxShadow: `0 0 30px ${stat.color}12`,
              }}
            >
              <AnimatedCounter
                value={stat.value}
                suffix={stat.suffix}
                color={stat.color}
              />
              <span className="font-body text-sm text-muted-foreground">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
