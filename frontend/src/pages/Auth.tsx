import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "@/components/ui/button";
import { API_URL } from "@/lib/api";
import { Sparkles, LogOut, LayoutDashboard, ArrowRight, Loader2 } from "lucide-react";

const Auth = () => {
  const {
    loginWithRedirect,
    logout,
    user,
    isAuthenticated,
    isLoading,
    getAccessTokenSilently,
  } = useAuth0();

  const hasSavedUser = useRef(false);

  useEffect(() => {
    const saveUser = async () => {
      if (isAuthenticated && user && !hasSavedUser.current) {
        hasSavedUser.current = true;

        try {
          const token = await getAccessTokenSilently();
          await axios.post(
            `${API_URL}/users`,
            {
              auth0_id: user.sub,
              name: user.name,
              email: user.email,
              picture: user.picture,
            },
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
        } catch (err) {
          console.error("❌ Save user error:", err);
        }
      }
    };

    saveUser();
  }, [isAuthenticated, user, getAccessTokenSilently]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background bg-grid-pattern p-4">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm">Authenticating...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background bg-grid-pattern px-4 py-10">
      <div className="saas-card w-full max-w-md p-6 sm:p-8 text-center space-y-6">
        {isAuthenticated && user ? (
          <>
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name || "User"}
                className="w-20 h-20 rounded-full mx-auto object-cover ring-2 ring-primary/40 shadow-lg"
              />
            ) : (
              <div className="w-20 h-20 rounded-full hero-gradient mx-auto flex items-center justify-center text-2xl font-bold text-white">
                {(user.name || user.email || "U")[0].toUpperCase()}
              </div>
            )}

            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold text-white truncate">{user.name}</h2>
              <p className="text-sm text-muted-foreground break-all">{user.email}</p>
            </div>

            <div className="flex flex-col gap-2.5 pt-2">
              <Button asChild className="w-full hero-gradient text-white border-0 glow-effect gap-2 h-11">
                <Link to="/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  Go to Dashboard
                </Link>
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  logout({ logoutParams: { returnTo: window.location.origin } })
                }
                className="w-full h-11 border-white/[0.1] bg-white/[0.03] hover:bg-red-500/15 hover:text-red-300 gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="w-14 h-14 rounded-2xl hero-gradient mx-auto flex items-center justify-center glow-effect">
              <Sparkles className="h-7 w-7 text-white" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                Welcome to <span className="text-gradient">LeadGen AI</span>
              </h1>
              <p className="text-sm text-muted-foreground">
                Sign in to access your lead scraper, email validator, and automated outreach workspace.
              </p>
            </div>

            <Button
              onClick={() => loginWithRedirect()}
              className="w-full h-11 hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2 font-semibold"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default Auth;
