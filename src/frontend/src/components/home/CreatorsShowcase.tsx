import { Link } from "@tanstack/react-router";
import { Download, Star } from "lucide-react";
import { motion, useInView } from "motion/react";
import { useRef } from "react";

interface MockCreator {
  id: string;
  name: string;
  handle: string;
  role: string;
  templates: number;
  downloads: string;
  avatarColor: string;
  initials: string;
  rating: number;
}

const CREATORS: MockCreator[] = [
  {
    id: "1",
    name: "Aria Chen",
    handle: "@ariachen.creates",
    role: "Motion Designer",
    templates: 142,
    downloads: "2.4M",
    avatarColor: "#00d4ff",
    initials: "AC",
    rating: 4.9,
  },
  {
    id: "2",
    name: "Kai Nakamura",
    handle: "@kai.motion",
    role: "Cinematic Editor",
    templates: 98,
    downloads: "1.8M",
    avatarColor: "#b44dff",
    initials: "KN",
    rating: 4.8,
  },
  {
    id: "3",
    name: "Zara Williams",
    handle: "@zaravisuals",
    role: "CapCut Specialist",
    templates: 215,
    downloads: "3.1M",
    avatarColor: "#ff6b9d",
    initials: "ZW",
    rating: 5.0,
  },
  {
    id: "4",
    name: "Dev Patel",
    handle: "@devpro.edits",
    role: "VFX Creator",
    templates: 76,
    downloads: "940K",
    avatarColor: "#ffd93d",
    initials: "DP",
    rating: 4.7,
  },
];

export function CreatorsShowcase() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section data-ocid="creators.section" ref={ref} className="py-16 px-4">
      <div className="max-w-7xl mx-auto">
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
            Community
          </p>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground">
            Popular Creators
          </h2>
          <p className="font-body text-muted-foreground mt-2 text-sm">
            Talented creators building the future of content
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CREATORS.map((creator, i) => (
            <motion.div
              key={creator.id}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <div
                data-ocid={`creators.item.${i + 1}`}
                className="p-6 rounded-2xl glass glow-hover text-center"
                style={{ borderColor: `${creator.avatarColor}25` }}
              >
                {/* Avatar */}
                <div
                  className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center font-display font-bold text-xl"
                  style={{
                    background: `linear-gradient(135deg, ${creator.avatarColor}30, ${creator.avatarColor}10)`,
                    border: `2px solid ${creator.avatarColor}50`,
                    color: creator.avatarColor,
                    boxShadow: `0 0 20px ${creator.avatarColor}20`,
                  }}
                >
                  {creator.initials}
                </div>

                <h3 className="font-display font-semibold text-foreground">
                  {creator.name}
                </h3>
                <p className="font-body text-xs text-muted-foreground mt-0.5">
                  {creator.handle}
                </p>
                <span
                  className="inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-body"
                  style={{
                    background: `${creator.avatarColor}15`,
                    color: creator.avatarColor,
                  }}
                >
                  {creator.role}
                </span>

                <div className="flex items-center justify-center gap-1 mt-3">
                  <Star
                    className="w-3 h-3 fill-current"
                    style={{ color: "#ffd93d" }}
                  />
                  <span className="text-xs font-body text-muted-foreground">
                    {creator.rating}
                  </span>
                </div>

                <div
                  className="flex justify-around mt-4 pt-4"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <div className="text-center">
                    <p className="font-display font-bold text-sm text-foreground">
                      {creator.templates}
                    </p>
                    <p className="text-xs text-muted-foreground">Templates</p>
                  </div>
                  <div className="text-center">
                    <p
                      className="font-display font-bold text-sm"
                      style={{ color: "#00d4ff" }}
                    >
                      <Download className="w-3 h-3 inline mr-0.5" />
                      {creator.downloads}
                    </p>
                    <p className="text-xs text-muted-foreground">Downloads</p>
                  </div>
                </div>

                <Link
                  to="/profile/$id"
                  params={{ id: creator.id }}
                  data-ocid={`creators.view_profile.${i + 1}`}
                  className="block mt-4 py-2 rounded-xl text-xs font-display font-semibold transition-smooth"
                  style={{
                    background: `${creator.avatarColor}15`,
                    border: `1px solid ${creator.avatarColor}30`,
                    color: creator.avatarColor,
                  }}
                >
                  View Profile
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
