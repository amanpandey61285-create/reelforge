import { Link } from "@tanstack/react-router";

const FOOTER_LINKS = [
  { label: "Browse", href: "/browse" },
  { label: "Pricing", href: "/pricing" },
  { label: "Support", href: "/browse" },
  { label: "Privacy", href: "/browse" },
  { label: "Terms", href: "/browse" },
];

export function Footer() {
  const year = new Date().getFullYear();
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "reelforge")}`;

  return (
    <footer
      data-ocid="footer"
      className="border-t border-border/50 bg-card/60 backdrop-blur-xl mt-auto"
    >
      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-display font-bold text-xl gradient-text">
              ReelForge
            </span>
            <p className="text-xs text-muted-foreground">
              Premium motion templates for modern creators
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.href + link.label}
                to={link.href}
                data-ocid={`footer.${link.label.toLowerCase()}_link`}
                className="text-sm text-muted-foreground hover:text-foreground transition-smooth"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-border/30 text-center">
          <p className="text-xs text-muted-foreground">
            © {year}. Built with love using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
