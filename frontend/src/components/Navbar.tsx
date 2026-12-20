import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut, Sparkles, ArrowRight, Menu, X } from "lucide-react";
import { useAuth0 } from "@auth0/auth0-react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "@/lib/api";

const Navbar = () => {
  const { loginWithRedirect, isAuthenticated, logout, user } = useAuth0();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const saveUserToBackend = async (u: any) => {
    try {
      await fetch(`${API_URL}/users/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          auth0_id: u.sub,
          name: u.name || u.nickname,
          email: u.email,
          picture: u.picture,
        }),
      });
    } catch (err) {
      console.error("❌ Failed to save user:", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      saveUserToBackend(user);
    }
  }, [isAuthenticated, user]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl hero-gradient flex items-center justify-center shadow-[0_0_24px_-4px_rgba(99,102,241,0.7)] group-hover:scale-105 transition-transform">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-base sm:text-lg tracking-tight text-white">
            LeadGen<span className="text-gradient"> AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-2 py-1">
          <a
            href="#features"
            className="text-xs font-medium text-muted-foreground hover:text-white hover:bg-white/[0.06] px-3.5 py-1.5 rounded-full transition-colors"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="text-xs font-medium text-muted-foreground hover:text-white hover:bg-white/[0.06] px-3.5 py-1.5 rounded-full transition-colors"
          >
            Workflow
          </a>
          <a
            href="#pricing"
            className="text-xs font-medium text-muted-foreground hover:text-white hover:bg-white/[0.06] px-3.5 py-1.5 rounded-full transition-colors"
          >
            Pricing
          </a>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {!isAuthenticated ? (
            <>
              <Button
                size="sm"
                variant="ghost"
                className="text-muted-foreground hover:text-white hover:bg-white/[0.06]"
                onClick={() => loginWithRedirect()}
              >
                Sign in
              </Button>
              <Button
                size="sm"
                className="hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-1.5 rounded-lg"
                onClick={() => loginWithRedirect()}
              >
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                className="hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-1.5 rounded-lg"
                onClick={() => navigate("/dashboard")}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08]"
                onClick={() =>
                  logout({ logoutParams: { returnTo: window.location.origin } })
                }
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{user?.given_name || "Logout"}</span>
              </Button>
            </>
          )}
        </div>

        {/* Mobile Actions + Hamburger */}
        <div className="flex md:hidden items-center gap-2">
          <Button
            size="sm"
            className="hero-gradient text-white border-0 h-8 px-3 text-xs rounded-lg"
            onClick={() => (isAuthenticated ? navigate("/dashboard") : loginWithRedirect())}
          >
            {isAuthenticated ? "Dashboard" : "Start"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="h-9 w-9 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.07] bg-background/95 backdrop-blur-xl px-4 py-4 space-y-3 animate-fade-in">
          <div className="flex flex-col space-y-1">
            <a
              href="#features"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-white hover:bg-white/[0.05] transition-colors"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-white hover:bg-white/[0.05] transition-colors"
            >
              Workflow
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-white hover:bg-white/[0.05] transition-colors"
            >
              Pricing
            </a>
          </div>

          <div className="pt-3 border-t border-white/[0.07] flex flex-col gap-2">
            {!isAuthenticated ? (
              <>
                <Button
                  variant="outline"
                  className="w-full border-white/[0.1] bg-white/[0.03]"
                  onClick={() => {
                    setMobileOpen(false);
                    loginWithRedirect();
                  }}
                >
                  Sign in
                </Button>
                <Button
                  className="w-full hero-gradient text-white border-0 gap-1.5"
                  onClick={() => {
                    setMobileOpen(false);
                    loginWithRedirect();
                  }}
                >
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button
                  className="w-full hero-gradient text-white border-0 gap-2"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate("/dashboard");
                  }}
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Open Dashboard
                </Button>
                <Button
                  variant="outline"
                  className="w-full border-white/[0.1] bg-white/[0.03] gap-2"
                  onClick={() =>
                    logout({ logoutParams: { returnTo: window.location.origin } })
                  }
                >
                  <LogOut className="h-4 w-4" />
                  Logout ({user?.given_name || "User"})
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
