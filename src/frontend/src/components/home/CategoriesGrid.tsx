import { CATEGORY_META } from "@/lib/constants";
import { Link } from "@tanstack/react-router";
import { motion, useInView } from "motion/react";
import { useRef } from "react";

const TEMPLATE_COUNTS: Record<string, number> = {
  ReelTransitions: 1240,
  MotionGraphics: 875,
  PaperEffects: 342,
  TextAnimations: 620,
  ViralPresets: 490,
  SoundFX: 1800,
  CinematicPacks: 530,
  YouTubeAssets: 410,
  CapCutTemplates: 765,
  PremiereProTemplates: 389,
  AfterEffectsPacks: 297,
};

export function CategoriesGrid() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      data-ocid="categories.section"
      ref={ref}
      className="py-16 px-4"
      style={{ background: "rgba(255,255,255,0.015)" }}
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p
            className="text-xs font-body font-semibold uppercase tracking-widest mb-2"
            style={{ color: "#b44dff" }}
          >
            Explore
          </p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground">
            Browse by Category
          </h2>
          <p className="font-body text-muted-foreground mt-2 text-sm">
            Find exactly what you need for your next project
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {CATEGORY_META.map((cat, i) => (
            <motion.div
              key={cat.key as string}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.05 }}
            >
              <Link
                to="/browse"
                search={{
                  category: cat.key as string,
                  q: undefined,
                  sort: undefined,
                }}
                data-ocid={`categories.item.${i + 1}`}
                className="group block p-5 rounded-2xl glass glow-hover text-center transition-smooth"
                style={{
                  borderColor: `${cat.color}25`,
                  background: `linear-gradient(135deg, ${cat.color}08, transparent)`,
                }}
              >
                <div
                  className="text-3xl mb-3 transition-transform duration-300 group-hover:scale-110 inline-block"
                  aria-hidden="true"
                >
                  {cat.icon}
                </div>
                <h3 className="font-display font-semibold text-sm text-foreground group-hover:text-white transition-colors line-clamp-1">
                  {cat.label}
                </h3>
                <p
                  className="font-body text-xs mt-1"
                  style={{ color: cat.color }}
                >
                  {(TEMPLATE_COUNTS[cat.key as string] ?? 200).toLocaleString()}{" "}
                  templates
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
