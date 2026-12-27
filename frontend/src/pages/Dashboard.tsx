import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { WelcomeDialog } from "@/components/WelcomeDialog";
import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { useUserProfile } from "@/hooks/useUserProfile";

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Overview",
    subtitle: "Monitor your leads, validations, and outreach performance",
  },
  "/dashboard/scraper": {
    title: "Lead Scraper",
    subtitle: "Discover targeted businesses and extract contact emails",
  },
  "/dashboard/EmailValidator": {
    title: "Email Validator",
    subtitle: "Verify single or bulk emails with syntax & MX checks",
  },
  "/dashboard/sequences": {
    title: "Email Sequences",
    subtitle: "Send paced outreach campaigns directly from your connected Gmail account",
  },
  "/dashboard/campaigns": {
    title: "Campaigns",
    subtitle: "Review delivery metrics and history of sent campaigns",
  },
  "/dashboard/hashtags": {
    title: "Hashtag Generator",
    subtitle: "Discover trending platform-specific hashtags from live search suggestions",
  },
  "/dashboard/reports": {
    title: "Reports",
    subtitle: "Full activity reports & CSV exports across leads, campaigns, validations, and hashtags",
  },
  "/dashboard/settings": {
    title: "Settings",
    subtitle: "Manage your profile name and connected Gmail account",
  },
};

const Dashboard = () => {
  const location = useLocation();
  const { user } = useAuth0();
  const { displayName } = useUserProfile();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) localStorage.setItem("token", token);
  }, []);

  const meta = PAGE_TITLES[location.pathname] || {
    title: "Dashboard",
    subtitle: "LeadGen AI Workspace",
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background overflow-x-clip">
        <AppSidebar />

        <SidebarInset className="flex flex-col flex-1 min-w-0 bg-transparent">
          <header className="sticky top-0 z-30 h-14 sm:h-16 border-b border-white/[0.07] bg-background/80 backdrop-blur-xl px-3 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <SidebarTrigger className="h-9 w-9 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] shrink-0" />
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-semibold text-white leading-tight truncate">
                  {meta.title}
                </h2>
                <p className="hidden sm:block text-xs text-muted-foreground truncate">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Workspace Active
              </div>

              {user && (
                <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] pl-1.5 pr-3 py-1">
                  {user.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name || "User"}
                      className="h-6 w-6 rounded-full object-cover ring-1 ring-white/15"
                    />
                  ) : (
                    <div className="h-6 w-6 rounded-full hero-gradient text-white text-[10px] font-bold flex items-center justify-center">
                      {(user.name || user.email || "U")[0].toUpperCase()}
                    </div>
                  )}
                  <span className="hidden md:inline text-xs font-medium text-white/90 max-w-[140px] truncate">
                    {displayName}
                  </span>
                </div>
              )}
            </div>
          </header>

          <main className="flex-1 min-w-0 p-3.5 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
            <Outlet />
          </main>
        </SidebarInset>
      </div>
      <WelcomeDialog />
    </SidebarProvider>
  );
};

export default Dashboard;
