import {
  LayoutDashboard,
  Search,
  Send,
  ShieldCheck,
  FileBarChart2,
  Settings,
  LogOut,
  Hash,
  BarChart3,
  Sparkles,
} from "lucide-react";

import { NavLink, Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useUserProfile } from "@/hooks/useUserProfile";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const navGroups = [
  {
    label: "Core",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, end: true },
      { title: "Lead Scraper", url: "/dashboard/scraper", icon: Search },
      { title: "Email Validator", url: "/dashboard/EmailValidator", icon: ShieldCheck },
    ],
  },
  {
    label: "Outreach & Growth",
    items: [
      { title: "Email Sequences", url: "/dashboard/sequences", icon: Send },
      { title: "Campaigns", url: "/dashboard/campaigns", icon: BarChart3 },
      { title: "Hashtag Generator", url: "/dashboard/hashtags", icon: Hash },
    ],
  },
  {
    label: "Workspace",
    items: [
      { title: "Reports", url: "/dashboard/reports", icon: FileBarChart2 },
      { title: "Settings", url: "/dashboard/settings", icon: Settings },
    ],
  },
];

export function AppSidebar() {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === "collapsed";
  const { user, logout } = useAuth0();
  const { displayName } = useUserProfile();

  const initials = (displayName || user?.email || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? "bg-primary/15 text-white font-medium border border-primary/30 shadow-[0_0_24px_-8px_rgba(99,102,241,0.7)]"
      : "text-sidebar-foreground/70 border border-transparent hover:text-white hover:bg-white/[0.05] transition-all";

  return (
    <Sidebar collapsible="icon" className="border-r border-white/[0.07]">
      <SidebarHeader className="border-b border-white/[0.07] px-3 py-4">
        <Link to="/" className="flex items-center gap-2.5 px-1 group">
          <div className="w-8 h-8 rounded-xl hero-gradient flex items-center justify-center shrink-0 shadow-[0_0_20px_-4px_rgba(99,102,241,0.7)] group-hover:scale-105 transition-transform">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-none overflow-hidden">
              <span className="font-bold text-base text-white tracking-tight truncate">
                LeadGen<span className="text-gradient"> AI</span>
              </span>
              <span className="text-[11px] text-sidebar-foreground/50 mt-0.5 truncate">
                Growth Workspace
              </span>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3 space-y-2">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="p-1">
            <SidebarGroupLabel
              className={`text-[10px] uppercase tracking-widest font-semibold text-sidebar-foreground/40 px-2.5 mb-1.5 ${
                collapsed ? "sr-only" : ""
              }`}
            >
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild tooltip={item.title}>
                      <NavLink
                        to={item.url}
                        end={item.end}
                        onClick={() => setOpenMobile(false)}
                        className={(props) =>
                          `flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm ${getNavCls(props)}`
                        }
                      >
                        <item.icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-white/[0.07] p-3 space-y-2">
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.03] px-2.5 py-2">
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name || "User"}
                className="h-8 w-8 rounded-full object-cover ring-1 ring-white/15 shrink-0"
              />
            ) : (
              <div className="h-8 w-8 rounded-full hero-gradient text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-white truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-sidebar-foreground/50 truncate">
                {user.email}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() =>
            logout({ logoutParams: { returnTo: window.location.origin } })
          }
          title="Sign out"
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-red-500/15 hover:border-red-500/30 hover:text-red-300 text-sidebar-foreground/75 px-3 py-2 text-xs font-medium transition-colors"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
