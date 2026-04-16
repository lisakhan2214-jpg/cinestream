import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, Moon, Search, Settings, Sun, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useTheme } from "../hooks/useTheme";
import { AdPlaceholder } from "./AdPlaceholder";

interface LayoutProps {
  children: ReactNode;
}

function NavLinks({ onClick }: { onClick?: () => void }) {
  return (
    <>
      <Link
        to="/"
        className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
        onClick={onClick}
        data-ocid="nav.home_link"
      >
        Home
      </Link>
      <Link
        to="/browse"
        className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
        onClick={onClick}
        data-ocid="nav.browse_link"
      >
        Browse
      </Link>
      <Link
        to="/pricing"
        className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
        onClick={onClick}
        data-ocid="nav.pricing_link"
      >
        API Pricing
      </Link>
    </>
  );
}

export function Layout({ children }: LayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Banner Ad */}
      <div className="flex justify-center py-2 bg-card border-b border-border">
        <AdPlaceholder zone="top-banner" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-card-dark">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0"
            data-ocid="nav.logo_link"
          >
            <div className="w-8 h-8 rounded-sm bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-display font-black text-sm">
                C
              </span>
            </div>
            <span className="font-display font-bold text-lg text-foreground tracking-tight hidden sm:block">
              Cine<span className="text-primary">Stream</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6">
            <NavLinks />
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => void navigate({ to: "/browse" })}
              aria-label="Search movies"
              data-ocid="nav.search_button"
              className="text-foreground/70 hover:text-foreground"
            >
              <Search className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              data-ocid="nav.theme_toggle"
              className="text-foreground/70 hover:text-foreground"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </Button>

            <Link
              to="/admin"
              className="hidden md:block"
              data-ocid="nav.admin_link"
            >
              <Button
                variant="ghost"
                size="icon"
                aria-label="Admin dashboard"
                className="text-foreground/70 hover:text-foreground"
              >
                <Settings className="w-5 h-5" />
              </Button>
            </Link>

            {/* Mobile hamburger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden text-foreground/70 hover:text-foreground"
                  aria-label="Open menu"
                  data-ocid="nav.mobile_menu_button"
                >
                  {mobileOpen ? (
                    <X className="w-5 h-5" />
                  ) : (
                    <Menu className="w-5 h-5" />
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-72 bg-card border-border pt-12"
              >
                <nav className="flex flex-col gap-6 px-2">
                  <NavLinks onClick={() => setMobileOpen(false)} />
                  <Link
                    to="/admin"
                    className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                    onClick={() => setMobileOpen(false)}
                    data-ocid="nav.admin_mobile_link"
                  >
                    Admin Dashboard
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 bg-background">{children}</main>

      {/* Footer */}
      <footer className="bg-card border-t border-border">
        <div className="flex justify-center py-3 border-b border-border/50">
          <AdPlaceholder zone="footer" />
        </div>
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-sm bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-display font-black text-xs">
                  C
                </span>
              </div>
              <span className="font-display font-bold text-foreground">
                Cine<span className="text-primary">Stream</span>
              </span>
            </div>
            <nav className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-foreground transition-colors">
                Home
              </Link>
              <Link
                to="/browse"
                className="hover:text-foreground transition-colors"
              >
                Browse
              </Link>
              <Link
                to="/pricing"
                className="hover:text-foreground transition-colors"
              >
                API Pricing
              </Link>
              <Link
                to="/admin"
                className="hover:text-foreground transition-colors"
              >
                Admin
              </Link>
            </nav>
            <p className="text-xs text-muted-foreground text-center">
              © {new Date().getFullYear()}.{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                Built with love using caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>

      <Toaster />
    </div>
  );
}
