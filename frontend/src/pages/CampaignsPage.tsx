import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Send,
  CheckCircle2,
  XCircle,
  Mail,
  Calendar,
  Search,
  RotateCcw,
} from "lucide-react";

import { API_URL as API } from "@/lib/api";

type DatePreset = "all" | "today" | "7d" | "30d";

const toDateKey = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
};

export default function CampaignsPage() {
  const { user, isAuthenticated, isLoading } = useAuth0();

  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const fetchCampaigns = async () => {
      try {
        const res = await fetch(`${API}/campaigns/${encodeURIComponent(user.email)}`);
        const data = await res.json();
        setCampaigns(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load campaigns", err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchCampaigns();
  }, [user, isAuthenticated]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];

    return campaigns.filter((c) => {
      const dKey = toDateKey(c.created_at);

      if (datePreset !== "all" && dKey) {
        if (datePreset === "today" && dKey !== todayStr) return false;
        if (datePreset === "7d") {
          const diff = (now.getTime() - new Date(dKey).getTime()) / (1000 * 60 * 60 * 24);
          if (diff > 7) return false;
        }
        if (datePreset === "30d") {
          const diff = (now.getTime() - new Date(dKey).getTime()) / (1000 * 60 * 60 * 24);
          if (diff > 30) return false;
        }
      }

      if (dateFrom && dKey && dKey < dateFrom) return false;
      if (dateTo && dKey && dKey > dateTo) return false;

      if (q) {
        const hay = `${c.subject || ""} ${c.message || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [campaigns, searchQuery, datePreset, dateFrom, dateTo]);

  const hasActiveFilters =
    searchQuery !== "" || datePreset !== "all" || dateFrom !== "" || dateTo !== "";

  const resetFilters = () => {
    setSearchQuery("");
    setDatePreset("all");
    setDateFrom("");
    setDateTo("");
  };

  if (isLoading || loadingData) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!isAuthenticated) {
    return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            My Campaigns
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review past email sequences and track delivery performance.
          </p>
        </div>

        <Button
          asChild
          className="w-full sm:w-auto hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2"
        >
          <Link to="/dashboard/sequences">
            <Send className="h-4 w-4" />
            New Campaign
          </Link>
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div className="saas-card p-4 sm:p-5 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search by subject or message..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs bg-white/[0.03] border-white/[0.08]"
            />
          </div>

          {/* Date Preset */}
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={datePreset}
              onChange={(e) => {
                setDatePreset(e.target.value as DatePreset);
                setDateFrom("");
                setDateTo("");
              }}
              className="w-full h-9 pl-9 pr-3 rounded-md border border-white/[0.08] bg-card text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="all">All Dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>

          {/* Live Count + Reset */}
          <div className="flex items-center justify-between lg:justify-end gap-2 text-xs text-muted-foreground">
            <span>
              Showing <strong className="text-white">{filteredCampaigns.length}</strong> of{" "}
              <strong className="text-white">{campaigns.length}</strong>
            </span>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-7 px-2.5 text-xs text-indigo-300 hover:text-white hover:bg-white/[0.06] gap-1"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Custom Date Range */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-2.5 border-t border-white/[0.06] text-xs">
          <span className="text-muted-foreground font-medium">Custom Date Range:</span>
          <div className="grid grid-cols-1 sm:flex sm:items-center gap-2.5 w-full sm:w-auto">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-muted-foreground shrink-0 w-9 sm:w-auto">From</span>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setDatePreset("all");
                }}
                className="h-9 sm:h-8 flex-1 sm:w-36 text-xs bg-white/[0.03] border-white/[0.08]"
              />
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-muted-foreground shrink-0 w-9 sm:w-auto">To</span>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setDatePreset("all");
                }}
                className="h-9 sm:h-8 flex-1 sm:w-36 text-xs bg-white/[0.03] border-white/[0.08]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredCampaigns.length === 0 ? (
        <div className="saas-card border-dashed py-16 px-6 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.05] flex items-center justify-center mb-3">
            <Mail className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-white">
            {campaigns.length === 0 ? "No campaigns yet" : "No matching campaigns"}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 mb-5 max-w-sm">
            {campaigns.length === 0
              ? "Launch your first automated email sequence to see delivery metrics here."
              : "Try clearing or adjusting your date range or search query."}
          </p>
          {hasActiveFilters ? (
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Reset Filters
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link to="/dashboard/sequences">Create First Campaign</Link>
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredCampaigns.map((c) => {
            const total = Number(c.total_emails || 0);
            const sent = Number(c.sent || 0);
            const rate = total > 0 ? Math.round((sent / total) * 100) : 0;

            return (
              <Card key={c.id} className="saas-card-hover">
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <CardTitle className="text-base font-bold text-white">
                      {c.subject || "Untitled Campaign"}
                    </CardTitle>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(c.created_at).toLocaleString()}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="line-clamp-2 text-sm text-muted-foreground">{c.message}</p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/[0.06]">
                    <Badge variant="secondary" className="gap-1.5 font-medium">
                      <Mail className="h-3 w-3" />
                      Total: {total}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="gap-1.5 bg-emerald-500/10 text-emerald-300 border-emerald-500/30 font-medium"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Sent: {sent}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="gap-1.5 bg-red-500/10 text-red-300 border-red-500/30 font-medium"
                    >
                      <XCircle className="h-3 w-3" />
                      Failed: {c.failed}
                    </Badge>
                    <span className="w-full sm:w-auto sm:ml-auto text-xs font-semibold text-muted-foreground pt-1 sm:pt-0">
                      {rate}% delivery
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
