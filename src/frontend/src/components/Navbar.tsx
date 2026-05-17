import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { useCallerProfile, useIsAdmin } from "@/hooks/use-backend";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Shield,
  Upload,
  User,
  X,
} from "lucide-react";
import { useState } from "react";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, login, logout, loginStatus, principalText } =
    useAuth();
  const { data: profile } = useCallerProfile();
  const { data: isAdmin } = useIsAdmin();

  const isLoggingIn = loginStatus === "logging-in";

  return (
    <header
      data-ocid="navbar"
      className="sticky top-0 z-50 w-full border-b border-border/50 bg-card/80 backdrop-blur-xl"
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link
          to="/"
          data-ocid="navbar.logo_link"
          className="flex items-center gap-2 shrink-0"
        >
          <div
            className="h-8 w-8 rounded-lg flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #00d4ff, #b44dff)" }}
          >
            <svg
              viewBox="0 0 24 24"
              fill="white"
              className="h-4 w-4"
              role="img"
              aria-label="ReelForge logo"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <span className="font-display font-bold text-lg gradient-text">
            ReelForge
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              data-ocid={`navbar.${link.label.toLowerCase()}_link`}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-body font-medium text-muted-foreground",
                "hover:text-foreground hover:bg-muted/50 transition-smooth",
              )}
              activeProps={{ className: "text-foreground bg-muted/50" }}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Search */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              navigate({
                to: "/browse",
                search: { q: undefined, category: undefined, sort: undefined },
              })
            }
            data-ocid="navbar.search_button"
            className="text-muted-foreground hover:text-foreground"
            type="button"
          >
            <Search className="h-4 w-4" />
          </Button>

          {isAuthenticated ? (
            <>
              {/* Upload */}
              <Button
                variant="outline"
                size="sm"
                data-ocid="navbar.upload_button"
                onClick={() => navigate({ to: "/upload" })}
                className="hidden md:flex gap-1.5 border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/60"
                type="button"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload
              </Button>

              {/* User menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    data-ocid="navbar.avatar_button"
                    aria-label="Open user menu"
                    className="rounded-full ring-2 ring-border hover:ring-primary/60 transition-smooth focus-visible:outline-none focus-visible:ring-primary"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={profile?.avatarUrl} />
                      <AvatarFallback className="bg-primary/20 text-primary text-xs font-display">
                        {profile?.username?.[0]?.toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-52 bg-card border-border/60 backdrop-blur-xl"
                >
                  <div className="px-3 py-2">
                    <p className="text-sm font-display font-semibold text-foreground truncate">
                      {profile?.username ?? "Creator"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {profile?.role ?? "Free"}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    data-ocid="navbar.dashboard_link"
                    onClick={() => navigate({ to: "/dashboard" })}
                    className="cursor-pointer"
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    data-ocid="navbar.profile_link"
                    onClick={() =>
                      principalText &&
                      navigate({
                        to: "/profile/$id",
                        params: { id: principalText },
                      })
                    }
                    className="cursor-pointer"
                  >
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem
                      data-ocid="navbar.admin_link"
                      onClick={() => navigate({ to: "/admin" })}
                      className="cursor-pointer text-primary"
                    >
                      <Shield className="mr-2 h-4 w-4" />
                      Admin Panel
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    data-ocid="navbar.logout_button"
                    onClick={logout}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button
              data-ocid="navbar.login_button"
              onClick={() => login()}
              disabled={isLoggingIn}
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              type="button"
            >
              {isLoggingIn ? "Connecting…" : "Sign In"}
            </Button>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            data-ocid="navbar.mobile_menu_button"
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-smooth"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border/50 bg-card/95 backdrop-blur-xl px-4 py-3 space-y-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              data-ocid={`navbar.mobile_${link.label.toLowerCase()}_link`}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2 rounded-lg text-sm font-body text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-smooth"
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated && (
            <Link
              to="/upload"
              data-ocid="navbar.mobile_upload_link"
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2 rounded-lg text-sm font-body text-primary hover:bg-primary/10 transition-smooth"
            >
              Upload Template
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
