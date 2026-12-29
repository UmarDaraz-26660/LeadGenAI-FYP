import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useUserProfile } from "@/hooks/useUserProfile";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart3,
  Users,
  Send,
  ShieldCheck,
  Hash,
  Search,
  FileBarChart2,
  ArrowUpRight,
  Clock,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

const API = `${import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"}/api`;

const DashboardHome = () => {
  const { user, isAuthenticated } = useAuth0();
  const { displayName } = useUserProfile();

  const [stats, setStats] = useState<any>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const fetchDashboard = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API}/dashboard/${user.email}`);
        if (!res.ok) throw new Error("Could not load dashboard metrics");
        const data = await res.json();

        setStats(
          data.stats || {
            totalLeads: 0,
            campaigns: 0,
            validations: 0,
            hashtagSearches: 0,
            openRate: "42%",
          }
        );
        setActivities(data.activities || []);
      } catch (err: any) {
        console.log("Dashboard error", err);
        setError(
          "Unable to reach the backend server. Start the backend on port 5000 to view live data."
        );
        setStats({
          totalLeads: 0,
          campaigns: 0,
          validations: 0,
          hashtagSearches: 0,
          openRate: "—",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [user, isAuthenticated]);

  const welcomeName = displayName || "there";

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-7">
          <Skeleton className="h-72 lg:col-span-4 rounded-2xl" />
          <Skeleton className="h-72 lg:col-span-3 rounded-2xl" />
        </div>
      </div>
    );
  }

  const cards = [
    {
      title: "Total Leads",
      value: stats?.totalLeads ?? 0,
      subtitle: "Scraped contacts saved",
      icon: Users,
      accent: "text-blue-400 bg-blue-500/15 ring-1 ring-blue-500/25",
      topBar: "from-blue-500/80 via-cyan-400/50 to-transparent",
    },
    {
      title: "Campaigns",
      value: stats?.campaigns ?? 0,
      subtitle: "Email sequences launched",
      icon: Send,
      accent: "text-indigo-400 bg-indigo-500/15 ring-1 ring-indigo-500/25",
      topBar: "from-indigo-500/80 via-purple-400/50 to-transparent",
    },
    {
      title: "Validations",
      value: stats?.validations ?? 0,
      subtitle: "Verification runs logged",
      icon: ShieldCheck,
      accent: "text-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-500/25",
      topBar: "from-emerald-500/80 via-teal-400/50 to-transparent",
    },
    {
      title: "Avg. Open Rate",
      value: stats?.openRate ?? "—",
      subtitle: `${stats?.hashtagSearches ?? 0} hashtag searches`,
      icon: BarChart3,
      accent: "text-purple-400 bg-purple-500/15 ring-1 ring-purple-500/25",
      topBar: "from-purple-500/80 via-pink-400/50 to-transparent",
    },
  ];

  const chartData = [
    { name: "Leads", count: stats?.totalLeads ?? 0, color: "#38bdf8" },
    { name: "Campaigns", count: stats?.campaigns ?? 0, color: "#818cf8" },
    { name: "Validations", count: stats?.validations ?? 0, color: "#34d399" },
    { name: "Hashtags", count: stats?.hashtagSearches ?? 0, color: "#c084fc" },
  ];

  const quickActions = [
    {
      title: "Scrape New Leads",
      desc: "Find local businesses on Google Maps",
      to: "/dashboard/scraper",
      icon: Search,
      accent: "text-blue-400 bg-blue-500/15",
    },
    {
      title: "Validate Emails",
      desc: "Run syntax & MX checks in bulk",
      to: "/dashboard/EmailValidator",
      icon: ShieldCheck,
      accent: "text-emerald-400 bg-emerald-500/15",
    },
    {
      title: "Launch Sequence",
      desc: "Send paced SMTP outreach campaigns",
      to: "/dashboard/sequences",
      icon: Send,
      accent: "text-indigo-400 bg-indigo-500/15",
    },
    {
      title: "View Activity Reports",
      desc: "Inspect & export leads, campaigns, and logs",
      to: "/dashboard/reports",
      icon: FileBarChart2,
      accent: "text-purple-400 bg-purple-500/15",
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "campaign":
        return { Icon: Send, cls: "bg-indigo-500/15 text-indigo-400" };
      case "validation":
        return { Icon: ShieldCheck, cls: "bg-emerald-500/15 text-emerald-400" };
      case "leads":
        return { Icon: Users, cls: "bg-blue-500/15 text-blue-400" };
      case "hashtag":
        return { Icon: Hash, cls: "bg-purple-500/15 text-purple-400" };
      default:
        return { Icon: Sparkles, cls: "bg-primary/15 text-primary" };
    }
  };

  return (
    <div className="space-y-6">
      {/* Elevated Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-indigo-500/15 via-card to-purple-500/10 p-4 sm:p-7 shadow-[0_10px_40px_-15px_rgba(99,102,241,0.3)]">
        <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full hero-gradient opacity-20 blur-3xl" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-0.5 text-[11px] font-medium text-indigo-300 mb-2.5">
              <Sparkles className="h-3 w-3 shrink-0" />
              <span>AI Outreach Command Center</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white break-words">
              Welcome back, <span className="text-gradient">{welcomeName}</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Track scraped leads, email deliverability, and active campaigns at a glance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
            <Button
              asChild
              variant="outline"
              className="w-full sm:w-auto border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] gap-2"
            >
              <Link to="/dashboard/sequences">
                <Send className="h-4 w-4" />
                New Campaign
              </Link>
            </Button>
            <Button
              asChild
              className="w-full sm:w-auto hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2"
            >
              <Link to="/dashboard/scraper">
                <Search className="h-4 w-4" />
                Scrape Leads
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {cards.map((stat) => (
          <Card key={stat.title} className="saas-card-hover overflow-hidden">
            <div className={`h-0.5 w-full bg-gradient-to-r ${stat.topBar}`} />
            <CardHeader className="flex flex-row items-center justify-between p-3.5 sm:p-6 pb-1.5 sm:pb-2 space-y-0 gap-2">
              <CardTitle className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-muted-foreground leading-tight">
                {stat.title}
              </CardTitle>
              <div className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0 ${stat.accent}`}>
                <stat.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
            </CardHeader>
            <CardContent className="p-3.5 sm:p-6 pt-0">
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">{stat.value}</div>
              <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1 leading-snug">{stat.subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart + Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-7">
        <Card className="saas-card lg:col-span-4 min-w-0">
          <CardHeader>
            <CardTitle className="text-base font-bold text-white">Workspace Activity Overview</CardTitle>
            <CardDescription>Total actions recorded across your tools</CardDescription>
          </CardHeader>
          <CardContent className="h-64 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.04)" }}
                  contentStyle={{
                    backgroundColor: "hsl(226 40% 8%)",
                    borderColor: "rgba(255,255,255,0.1)",
                    borderRadius: "0.75rem",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" radius={[10, 10, 0, 0]} maxBarSize={48}>
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="saas-card lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base font-bold text-white">Quick Actions</CardTitle>
            <CardDescription>Jump straight into your workflow</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                to={action.to}
                className="group flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 hover:border-primary/40 hover:bg-primary/[0.06] transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${action.accent}`}>
                    <action.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors truncate">
                      {action.title}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{action.desc}</div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-indigo-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="saas-card">
        <CardHeader>
          <CardTitle className="text-base font-bold text-white">Recent Activity</CardTitle>
          <CardDescription>Latest leads, campaigns, validations, and hashtag searches</CardDescription>
        </CardHeader>
        <CardContent>
          {activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-11 h-11 rounded-2xl bg-white/[0.05] flex items-center justify-center mb-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-white">No activity recorded yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Start by scraping leads or validating emails to see updates here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {activities.map((a, i) => {
                const { Icon, cls } = getActivityIcon(a.type);
                return (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${cls}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white/95 truncate">{a.title}</div>
                        <div className="text-xs text-muted-foreground capitalize">{a.type}</div>
                      </div>
                    </div>
                    <div className="text-[11px] sm:text-xs text-muted-foreground pl-11 sm:pl-0 whitespace-nowrap shrink-0">
                      {new Date(a.created_at).toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardHome;
