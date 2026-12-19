import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut, Sparkles, ArrowRight } from "lucide-react";
import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const { loginWithRedirect, isAuthenticated, logout, user } = useAuth0();
  const navigate = useNavigate();

  const saveUserToBackend = async (u: any) => {
    try {
      await fetch("http://localhost:5000/api/users/save", {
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
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-background/75 backdrop-blur-xl">
      <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl hero-gradient flex items-center justify-center shadow-[0_0_24px_-4px_rgba(99,102,241,0.7)] group-hover:scale-105 transition-transform">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">
            LeadGen<span className="text-gradient"> AI</span>
          </span>
        </Link>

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

        <div className="flex items-center gap-2.5">
          {!isAuthenticated ? (
            <>
              <Button
                size="sm"
                variant="ghost"
                className="hidden sm:inline-flex text-muted-foreground hover:text-white hover:bg-white/[0.06]"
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
                <span className="hidden sm:inline">{user?.given_name || "Logout"}</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
