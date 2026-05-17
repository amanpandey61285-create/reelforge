import { Star } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useRef } from "react";

interface Testimonial {
  name: string;
  role: string;
  platform: string;
  quote: string;
  rating: number;
  initials: string;
  color: string;
  followers: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Sofia Martinez",
    role: "Instagram Creator",
    platform: "7.2M Followers",
    quote:
      "ReelForge completely transformed my content game. I went from 100K to 2M followers in 6 months just by using their transition packs. The quality is unmatched.",
    rating: 5,
    initials: "SM",
    color: "#00d4ff",
    followers: "7.2M",
  },
  {
    name: "Tyler Brooks",
    role: "YouTube Editor",
    platform: "1.1M Subscribers",
    quote:
      "The After Effects packs alone are worth the lifetime subscription. Every template is production-ready and saves me hours of work. My clients love the cinematic quality.",
    rating: 5,
    initials: "TB",
    color: "#b44dff",
    followers: "1.1M",
  },
  {
    name: "Priya Kapoor",
    role: "Short-Form Editor",
    platform: "TikTok Pro",
    quote:
      "The CapCut templates are genuinely the best on the internet. I get DMs asking how I make my edits and I always credit ReelForge. Worth every penny of the Pro plan.",
    rating: 5,
    initials: "PK",
    color: "#ff6b9d",
    followers: "3.8M",
  },
  {
    name: "Marcus Lee",
    role: "Video Agency Owner",
    platform: "Creative Director",
    quote:
      "We've saved over 200 hours per month using these assets across client projects. The commercial license is a huge plus. Best investment our agency has made.",
    rating: 5,
    initials: "ML",
    color: "#ffd93d",
    followers: "Agency",
  },
];

export function TestimonialsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section
      data-ocid="testimonials.section"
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
            Social Proof
          </p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground">
            Creators Love ReelForge
          </h2>
          <p className="font-body text-muted-foreground mt-2 text-sm">
            Trusted by 50,000+ creators worldwide
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30, x: i % 2 === 0 ? -20 : 20 }}
              animate={isInView ? { opacity: 1, y: 0, x: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              data-ocid={`testimonials.item.${i + 1}`}
              className="p-6 rounded-2xl glass"
              style={{ borderColor: `${t.color}20` }}
            >
              {/* Stars */}
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }, (_, si) => (
                  <Star
                    // biome-ignore lint/suspicious/noArrayIndexKey: star index has no stable id
                    key={`star-${si}`}
                    className="w-4 h-4 fill-current"
                    style={{ color: "#ffd93d" }}
                  />
                ))}
              </div>

              {/* Quote */}
              <p className="font-body text-sm leading-relaxed text-foreground/85 mb-6">
                &ldquo;{t.quote}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-sm flex-shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${t.color}30, ${t.color}10)`,
                    border: `2px solid ${t.color}40`,
                    color: t.color,
                  }}
                >
                  {t.initials}
                </div>
                <div className="min-w-0">
                  <p className="font-display font-semibold text-sm text-foreground truncate">
                    {t.name}
                  </p>
                  <p className="font-body text-xs text-muted-foreground">
                    {t.role} · {t.platform}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
