import { useEffect, useMemo, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import {
  Calendar,
  Search,
  Filter,
  Download,
  Mail,
  Phone,
  ExternalLink,
  Building2,
  MapPin,
  Briefcase,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  Layers,
  List,
  Users,
  Send,
  ShieldCheck,
  Hash,
  CheckCircle2,
  XCircle,
  FileBarChart2,
} from "lucide-react";

import { API_URL as API } from "@/lib/api";

interface RawLead {
  id: number;
  company_name?: string;
  company_email?: string;
  website?: string;
  phone?: string;
  category?: string;
  location?: string;
  created_at?: string;
}

interface CampaignRow {
  id: number;
  subject?: string;
  message?: string;
  total_emails?: number;
  sent?: number;
  failed?: number;
  created_at?: string;
}

interface ValidationRow {
  id: number;
  total?: number;
  valid?: number;
  invalid?: number;
  disposable?: number;
  no_mx?: number;
  risky?: number;
  created_at?: string;
}

interface HashtagRow {
  id: number;
  title?: string;
  hashtags?: string[];
  source?: string;
  created_at?: string;
}

interface ReportSummary {
  totalLeads: number;
  leadsWithEmail: number;
  totalCampaigns: number;
  totalEmailsSent: number;
  totalEmailsFailed: number;
  totalValidationRuns: number;
  totalEmailsValidated: number;
  totalValidEmails: number;
  totalHashtagSearches: number;
}

type ReportTab = "leads" | "campaigns" | "validations" | "hashtags";
type GroupMode = "date" | "search" | "all";
type DatePreset = "all" | "today" | "7d" | "30d";
type EmailFilter = "all" | "with_email" | "no_email";

const formatDateKey = (iso?: string) => {
  if (!iso) return "Unknown Date";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown Date";
  return d.toISOString().split("T")[0];
};

const formatDateLabel = (dateKey: string) => {
  if (dateKey === "Unknown Date") return "Unknown Date";
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const matchesDateFilter = (
  iso: string | undefined,
  preset: DatePreset,
  from: string,
  to: string
) => {
  const dKey = formatDateKey(iso);
  if (dKey === "Unknown Date") return preset === "all" && !from && !to;

  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];

  if (preset !== "all") {
    if (preset === "today" && dKey !== todayStr) return false;
    if (preset === "7d") {
      const diff = (now.getTime() - new Date(dKey).getTime()) / (1000 * 60 * 60 * 24);
      if (diff > 7) return false;
    }
    if (preset === "30d") {
      const diff = (now.getTime() - new Date(dKey).getTime()) / (1000 * 60 * 60 * 24);
      if (diff > 30) return false;
    }
  }

  if (from && dKey < from) return false;
  if (to && dKey > to) return false;
  return true;
};

const downloadCSV = (content: string, filename: string) => {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
};

const esc = (val: any) => `"${String(val ?? "").replace(/"/g, '""')}"`;

export default function ReportsPage() {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<ReportSummary>({
    totalLeads: 0,
    leadsWithEmail: 0,
    totalCampaigns: 0,
    totalEmailsSent: 0,
    totalEmailsFailed: 0,
    totalValidationRuns: 0,
    totalEmailsValidated: 0,
    totalValidEmails: 0,
    totalHashtagSearches: 0,
  });
  const [leads, setLeads] = useState<RawLead[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRow[]>([]);
  const [validations, setValidations] = useState<ValidationRow[]>([]);
  const [hashtags, setHashtags] = useState<HashtagRow[]>([]);

  // Active tab & filters
  const [activeTab, setActiveTab] = useState<ReportTab>("leads");
  const [groupMode, setGroupMode] = useState<GroupMode>("date");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [emailFilter, setEmailFilter] = useState<EmailFilter>("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const fetchReports = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/reports/${encodeURIComponent(user.email)}`);
        if (!res.ok) throw new Error("Failed to load reports");
        const data = await res.json();

        if (data.summary) setSummary(data.summary);
        setLeads(Array.isArray(data.leads) ? data.leads : []);
        setCampaigns(Array.isArray(data.campaigns) ? data.campaigns : []);
        setValidations(Array.isArray(data.validations) ? data.validations : []);
        setHashtags(Array.isArray(data.hashtags) ? data.hashtags : []);
      } catch (err) {
        console.error("Failed to load reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [user, isAuthenticated]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => l.category?.trim() && set.add(l.category.trim()));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [leads]);

  const locations = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => l.location?.trim() && set.add(l.location.trim()));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [leads]);

  // Filtered datasets
  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (selectedCategory !== "all" && (l.category || "").trim().toLowerCase() !== selectedCategory.toLowerCase()) return false;
      if (selectedLocation !== "all" && (l.location || "").trim().toLowerCase() !== selectedLocation.toLowerCase()) return false;
      if (emailFilter === "with_email" && !l.company_email?.trim()) return false;
      if (emailFilter === "no_email" && l.company_email?.trim()) return false;
      if (!matchesDateFilter(l.created_at, datePreset, dateFrom, dateTo)) return false;
      if (q) {
        const hay = [l.company_name, l.company_email, l.phone, l.website, l.category, l.location]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leads, searchQuery, selectedCategory, selectedLocation, emailFilter, datePreset, dateFrom, dateTo]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (!matchesDateFilter(c.created_at, datePreset, dateFrom, dateTo)) return false;
      if (q && !`${c.subject || ""} ${c.message || ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [campaigns, searchQuery, datePreset, dateFrom, dateTo]);

  const filteredValidations = useMemo(() => {
    return validations.filter((v) => matchesDateFilter(v.created_at, datePreset, dateFrom, dateTo));
  }, [validations, datePreset, dateFrom, dateTo]);

  const filteredHashtags = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hashtags.filter((h) => {
      if (!matchesDateFilter(h.created_at, datePreset, dateFrom, dateTo)) return false;
      if (q) {
        const hay = `${h.title || ""} ${(h.hashtags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [hashtags, searchQuery, datePreset, dateFrom, dateTo]);

  const groupedLeads = useMemo(() => {
    if (groupMode === "all") return [];
    const map = new Map<string, { key: string; title: string; subtitle: string; items: RawLead[] }>();

    filteredLeads.forEach((lead) => {
      if (groupMode === "date") {
        const dateKey = formatDateKey(lead.created_at);
        if (!map.has(dateKey)) {
          map.set(dateKey, {
            key: dateKey,
            title: formatDateLabel(dateKey),
            subtitle: dateKey === "Unknown Date" ? "" : dateKey,
            items: [],
          });
        }
        map.get(dateKey)!.items.push(lead);
      } else {
        const cat = lead.category?.trim() || "Uncategorized";
        const loc = lead.location?.trim() || "All Locations";
        const searchKey = `${cat.toLowerCase()}__${loc.toLowerCase()}`;
        if (!map.has(searchKey)) {
          map.set(searchKey, { key: searchKey, title: cat, subtitle: loc, items: [] });
        }
        map.get(searchKey)!.items.push(lead);
      }
    });

    const entries = Array.from(map.values());
    if (groupMode === "date") entries.sort((a, b) => (a.key < b.key ? 1 : -1));
    else entries.sort((a, b) => b.items.length - a.items.length);
    return entries;
  }, [filteredLeads, groupMode]);

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedCategory !== "all" ||
    selectedLocation !== "all" ||
    emailFilter !== "all" ||
    datePreset !== "all" ||
    dateFrom !== "" ||
    dateTo !== "";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedLocation("all");
    setEmailFilter("all");
    setDatePreset("all");
    setDateFrom("");
    setDateTo("");
  };

  // Export handlers
  const exportFullSummary = () => {
    const today = new Date().toISOString().split("T")[0];
    const rows = [
      ["Metric", "Value"],
      ["Total Leads Scraped", summary.totalLeads],
      ["Leads With Email", summary.leadsWithEmail],
      ["Total Campaigns Sent", summary.totalCampaigns],
      ["Total Outreach Emails Sent", summary.totalEmailsSent],
      ["Total Outreach Emails Failed", summary.totalEmailsFailed],
      ["Validation Runs", summary.totalValidationRuns],
      ["Total Emails Validated", summary.totalEmailsValidated],
      ["Total Valid Emails", summary.totalValidEmails],
      ["Total Hashtag Searches", summary.totalHashtagSearches],
    ];
    downloadCSV(rows.map((r) => r.map(esc).join(",")).join("\n"), `activity_summary_${today}.csv`);
    toast({ title: "Report exported", description: "Downloaded full workspace summary CSV." });
  };

  const exportLeadsCSV = (rows: RawLead[], filename: string, emailsOnly = false) => {
    if (!rows.length) {
      toast({ title: "No leads to export", variant: "destructive" });
      return;
    }
    if (emailsOnly) {
      const validEmails = rows.map((r) => r.company_email?.trim()).filter(Boolean) as string[];
      if (!validEmails.length) {
        toast({ title: "No emails found", variant: "destructive" });
        return;
      }
      downloadCSV(["Email", ...validEmails.map(esc)].join("\n"), filename);
      toast({ title: "Export successful", description: `Exported ${validEmails.length} emails.` });
      return;
    }
    const headers = ["Company Name", "Email", "Phone", "Website", "Category", "Location", "Date"];
    const csv = [
      headers.join(","),
      ...rows.map((r) =>
        [
          esc(r.company_name),
          esc(r.company_email),
          esc(r.phone),
          esc(r.website),
          esc(r.category),
          esc(r.location),
          esc(formatDateKey(r.created_at)),
        ].join(",")
      ),
    ].join("\n");
    downloadCSV(csv, filename);
    toast({ title: "Export successful", description: `Exported ${rows.length} leads.` });
  };

  const exportCampaignsCSV = () => {
    if (!filteredCampaigns.length) {
      toast({ title: "No campaigns to export", variant: "destructive" });
      return;
    }
    const csv = [
      "Subject,Total,Sent,Failed,Delivery %,Date",
      ...filteredCampaigns.map((c) => {
        const total = Number(c.total_emails || 0);
        const sent = Number(c.sent || 0);
        const rate = total > 0 ? Math.round((sent / total) * 100) : 0;
        return [esc(c.subject), total, sent, c.failed || 0, `${rate}%`, esc(formatDateKey(c.created_at))].join(",");
      }),
    ].join("\n");
    downloadCSV(csv, `campaigns_report_${new Date().toISOString().split("T")[0]}.csv`);
    toast({ title: "Export successful", description: `Exported ${filteredCampaigns.length} campaigns.` });
  };

  const exportValidationsCSV = () => {
    if (!filteredValidations.length) {
      toast({ title: "No validation logs to export", variant: "destructive" });
      return;
    }
    const csv = [
      "Date,Total,Valid,Invalid,Disposable,No MX,Risky,Valid Rate %",
      ...filteredValidations.map((v) => {
        const total = Number(v.total || 0);
        const valid = Number(v.valid || 0);
        const rate = total > 0 ? Math.round((valid / total) * 100) : 0;
        return [
          esc(formatDateKey(v.created_at)),
          total,
          valid,
          v.invalid || 0,
          v.disposable || 0,
          v.no_mx || 0,
          v.risky || 0,
          `${rate}%`,
        ].join(",");
      }),
    ].join("\n");
    downloadCSV(csv, `validations_report_${new Date().toISOString().split("T")[0]}.csv`);
    toast({ title: "Export successful", description: `Exported ${filteredValidations.length} validation runs.` });
  };

  const exportHashtagsCSV = () => {
    if (!filteredHashtags.length) {
      toast({ title: "No hashtag logs to export", variant: "destructive" });
      return;
    }
    const csv = [
      "Topic,Source,Count,Hashtags,Date",
      ...filteredHashtags.map((h) =>
        [
          esc(h.title),
          esc(h.source),
          (h.hashtags || []).length,
          esc((h.hashtags || []).join(" ")),
          esc(formatDateKey(h.created_at)),
        ].join(",")
      ),
    ].join("\n");
    downloadCSV(csv, `hashtags_report_${new Date().toISOString().split("T")[0]}.csv`);
    toast({ title: "Export successful", description: `Exported ${filteredHashtags.length} hashtag searches.` });
  };

  const renderLeadRows = (rows: RawLead[]) => (
    <>
      <div className="md:hidden divide-y divide-white/[0.06]">
        {rows.map((lead, idx) => (
          <div key={lead.id ?? idx} className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="font-semibold text-sm text-white leading-snug">
                {lead.company_name || "—"}
              </div>
              <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
                {formatDateKey(lead.created_at)}
              </span>
            </div>
            <div className="space-y-1.5 text-xs">
              {lead.company_email ? (
                <a href={`mailto:${lead.company_email}`} className="flex items-center gap-2 text-indigo-400 hover:underline break-all">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span>{lead.company_email}</span>
                </a>
              ) : (
                <div className="text-muted-foreground">Email not found</div>
              )}
              {lead.phone && lead.phone !== "N/A" && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>{lead.phone}</span>
                </div>
              )}
              {lead.website && (
                <a
                  href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-muted-foreground hover:text-indigo-300 truncate"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{lead.website.replace(/^https?:\/\//, "")}</span>
                </a>
              )}
            </div>
            {(lead.category || lead.location) && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {lead.category && (
                  <Badge variant="secondary" className="text-[11px] bg-indigo-500/15 text-indigo-300 border-0">
                    {lead.category}
                  </Badge>
                )}
                {lead.location && (
                  <Badge variant="outline" className="text-[11px] border-white/[0.1] text-muted-foreground">
                    {lead.location}
                  </Badge>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-white/[0.025] hover:bg-white/[0.025] border-white/[0.06]">
              <TableHead className="font-semibold text-xs uppercase tracking-wider">Company</TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider">Email</TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider">Phone</TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider">Website</TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider">Search</TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wider">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((lead, idx) => (
              <TableRow key={lead.id ?? idx} className="border-white/[0.05] hover:bg-white/[0.03]">
                <TableCell className="font-medium text-white/95">{lead.company_name || "—"}</TableCell>
                <TableCell>
                  {lead.company_email ? (
                    <a href={`mailto:${lead.company_email}`} className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:underline">
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      {lead.company_email}
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">Not found</span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                  {lead.phone && lead.phone !== "N/A" ? lead.phone : "—"}
                </TableCell>
                <TableCell>
                  {lead.website ? (
                    <a
                      href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-indigo-300 max-w-[180px] truncate"
                    >
                      <span className="truncate">{lead.website.replace(/^https?:\/\//, "")}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {lead.category && (
                      <Badge variant="secondary" className="text-[11px] bg-indigo-500/15 text-indigo-300 border-0">
                        {lead.category}
                      </Badge>
                    )}
                    {lead.location && (
                      <Badge variant="outline" className="text-[11px] border-white/[0.1] text-muted-foreground">
                        {lead.location}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDateKey(lead.created_at)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );

  if (isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading...</div>;
  if (!isAuthenticated) return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;

  const emailRate =
    summary.totalLeads > 0 ? Math.round((summary.leadsWithEmail / summary.totalLeads) * 100) : 0;
  const deliveryTotal = summary.totalEmailsSent + summary.totalEmailsFailed;
  const deliveryRate =
    deliveryTotal > 0 ? Math.round((summary.totalEmailsSent / deliveryTotal) * 100) : 0;
  const validRate =
    summary.totalEmailsValidated > 0
      ? Math.round((summary.totalValidEmails / summary.totalEmailsValidated) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Activity Reports
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Complete reports &amp; CSV exports across leads, email campaigns, validations, and hashtag searches.
          </p>
        </div>

        <Button
          size="sm"
          onClick={exportFullSummary}
          className="w-full md:w-auto h-9 hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-1.5"
        >
          <FileBarChart2 className="h-4 w-4" />
          Export Activity Summary CSV
        </Button>
      </div>

      {/* Summary KPI Row */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="saas-card">
            <CardHeader className="flex flex-row items-center justify-between pb-1.5 space-y-0">
              <CardTitle className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Leads Scraped
              </CardTitle>
              <Users className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-extrabold text-white">{summary.totalLeads}</div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {summary.leadsWithEmail} with email ({emailRate}%)
              </p>
            </CardContent>
          </Card>

          <Card className="saas-card">
            <CardHeader className="flex flex-row items-center justify-between pb-1.5 space-y-0">
              <CardTitle className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Campaigns Sent
              </CardTitle>
              <Send className="h-4 w-4 text-indigo-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-extrabold text-white">{summary.totalCampaigns}</div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {summary.totalEmailsSent} delivered ({deliveryRate}%)
              </p>
            </CardContent>
          </Card>

          <Card className="saas-card">
            <CardHeader className="flex flex-row items-center justify-between pb-1.5 space-y-0">
              <CardTitle className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Emails Validated
              </CardTitle>
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-extrabold text-white">{summary.totalEmailsValidated}</div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {summary.totalValidEmails} valid ({validRate}%) · {summary.totalValidationRuns} runs
              </p>
            </CardContent>
          </Card>

          <Card className="saas-card">
            <CardHeader className="flex flex-row items-center justify-between pb-1.5 space-y-0">
              <CardTitle className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Hashtag Searches
              </CardTitle>
              <Hash className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-extrabold text-white">{summary.totalHashtagSearches}</div>
              <p className="text-xs text-muted-foreground mt-0.5">Saved SEO &amp; social sets</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Activity Tabs */}
      <div className="grid grid-cols-2 sm:inline-flex items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-1.5 w-full sm:w-auto">
        {(
          [
            { id: "leads", label: "Leads", count: filteredLeads.length, icon: Users },
            { id: "campaigns", label: "Campaigns", count: filteredCampaigns.length, icon: Send },
            { id: "validations", label: "Validations", count: filteredValidations.length, icon: ShieldCheck },
            { id: "hashtags", label: "Hashtags", count: filteredHashtags.length, icon: Hash },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                active
                  ? "bg-primary/20 text-white border border-primary/35 shadow-sm"
                  : "text-muted-foreground hover:text-white hover:bg-white/[0.04]"
              }`}
            >
              <tab.icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
              <span className="text-[10px] rounded-full bg-white/[0.08] px-1.5 py-0.5">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Shared Filter Toolbar */}
      <div className="saas-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {activeTab === "leads" ? (
            <div className="grid grid-cols-3 sm:inline-flex items-center rounded-xl border border-white/[0.08] bg-white/[0.03] p-1 w-full sm:w-auto">
              {(
                [
                  { id: "date", label: "Date-wise", icon: Calendar },
                  { id: "search", label: "Search-wise", icon: Layers },
                  { id: "all", label: "All Leads", icon: List },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setGroupMode(m.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-all ${
                    groupMode === m.id
                      ? "bg-primary/20 text-white border border-primary/30 shadow-sm"
                      : "text-muted-foreground hover:text-white"
                  }`}
                >
                  <m.icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{m.label}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-xs font-semibold text-white capitalize">
              {activeTab} Report Filters
            </div>
          )}

          {/* Tab-specific Export Buttons + Reset */}
          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="h-8 px-2.5 text-xs text-indigo-300 hover:text-white hover:bg-white/[0.06] gap-1"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}

            {activeTab === "leads" && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    exportLeadsCSV(filteredLeads, `emails_${new Date().toISOString().split("T")[0]}.csv`, true)
                  }
                  className="h-8 text-xs gap-1.5 border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Emails CSV
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    exportLeadsCSV(filteredLeads, `leads_${new Date().toISOString().split("T")[0]}.csv`)
                  }
                  className="h-8 text-xs hero-gradient text-white border-0 gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Leads ({filteredLeads.length})
                </Button>
              </>
            )}

            {activeTab === "campaigns" && (
              <Button size="sm" onClick={exportCampaignsCSV} className="h-8 text-xs hero-gradient text-white border-0 gap-1.5">
                <Download className="h-3.5 w-3.5" />
                Export Campaigns ({filteredCampaigns.length})
              </Button>
            )}

            {activeTab === "validations" && (
              <Button size="sm" onClick={exportValidationsCSV} className="h-8 text-xs hero-gradient text-white border-0 gap-1.5">
                <Download className="h-3.5 w-3.5" />
                Export Validations ({filteredValidations.length})
              </Button>
            )}

            {activeTab === "hashtags" && (
              <Button size="sm" onClick={exportHashtagsCSV} className="h-8 text-xs hero-gradient text-white border-0 gap-1.5">
                <Download className="h-3.5 w-3.5" />
                Export Hashtags ({filteredHashtags.length})
              </Button>
            )}
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {activeTab !== "validations" && (
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder={
                  activeTab === "leads"
                    ? "Search company, email, phone, website..."
                    : activeTab === "campaigns"
                    ? "Search campaign subject or message..."
                    : "Search topic or hashtag..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 text-xs bg-white/[0.03] border-white/[0.08]"
              />
            </div>
          )}

          {activeTab === "leads" && (
            <>
              <div className="relative">
                <Briefcase className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-md border border-white/[0.08] bg-card text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-md border border-white/[0.08] bg-card text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="all">All Locations</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative">
                <Filter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <select
                  value={emailFilter}
                  onChange={(e) => setEmailFilter(e.target.value as EmailFilter)}
                  className="w-full h-9 pl-9 pr-3 rounded-md border border-white/[0.08] bg-card text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="all">All Leads</option>
                  <option value="with_email">With Email Only</option>
                  <option value="no_email">Missing Email</option>
                </select>
              </div>
            </>
          )}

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
        </div>

        {/* Custom Date Range */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-2 border-t border-white/[0.06] text-xs">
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

      {/* TAB CONTENT */}
      {loading ? (
        <div className="saas-card p-6 space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : activeTab === "leads" ? (
        filteredLeads.length === 0 ? (
          <div className="saas-card border-dashed py-14 px-6 text-center flex flex-col items-center">
            <Building2 className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-semibold text-white">No matching leads found</p>
            <p className="text-xs text-muted-foreground mt-1">Adjust your filters or scrape new leads.</p>
          </div>
        ) : groupMode === "all" ? (
          <div className="saas-card overflow-hidden">{renderLeadRows(filteredLeads)}</div>
        ) : (
          <div className="space-y-4">
            {groupedLeads.map((group) => {
              const isCollapsed = Boolean(collapsedGroups[group.key]);
              const withEmailCount = group.items.filter((i) => i.company_email?.trim()).length;
              return (
                <div key={group.key} className="saas-card overflow-hidden">
                  <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.06] bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedGroups((prev) => ({ ...prev, [group.key]: !prev[group.key] }))
                      }
                      className="flex items-center gap-3 text-left min-w-0 group"
                    >
                      <span className="w-7 h-7 rounded-lg bg-white/[0.05] group-hover:bg-primary/20 flex items-center justify-center shrink-0">
                        {isCollapsed ? (
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm sm:text-base font-bold text-white truncate">
                            {group.title}
                          </h3>
                          {group.subtitle && groupMode === "search" && (
                            <Badge variant="outline" className="text-[11px] border-white/[0.1] text-muted-foreground gap-1">
                              <MapPin className="h-2.5 w-2.5" />
                              {group.subtitle}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {group.items.length} lead{group.items.length === 1 ? "" : "s"} · {withEmailCount} with email
                        </p>
                      </div>
                    </button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        exportLeadsCSV(
                          group.items,
                          `leads_${group.title.replace(/[^a-z0-9]+/gi, "_").toLowerCase()}.csv`
                        )
                      }
                      className="h-8 text-xs gap-1.5 border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export Group CSV
                    </Button>
                  </div>
                  {!isCollapsed && renderLeadRows(group.items)}
                </div>
              );
            })}
          </div>
        )
      ) : activeTab === "campaigns" ? (
        filteredCampaigns.length === 0 ? (
          <div className="saas-card border-dashed py-14 px-6 text-center flex flex-col items-center">
            <Send className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-semibold text-white">No campaign activity found</p>
          </div>
        ) : (
          <div className="saas-card overflow-hidden">
            <div className="divide-y divide-white/[0.06]">
              {filteredCampaigns.map((c) => {
                const total = Number(c.total_emails || 0);
                const sent = Number(c.sent || 0);
                const rate = total > 0 ? Math.round((sent / total) * 100) : 0;
                return (
                  <div key={c.id} className="p-4 sm:p-5 space-y-2.5 hover:bg-white/[0.02]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <h3 className="text-sm font-bold text-white">{c.subject || "Untitled Campaign"}</h3>
                      <span className="text-xs text-muted-foreground">
                        {c.created_at ? new Date(c.created_at).toLocaleString() : "—"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{c.message}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Badge variant="secondary" className="text-xs">Total: {total}</Badge>
                      <Badge variant="outline" className="text-xs bg-emerald-500/10 text-emerald-300 border-emerald-500/30 gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Sent: {sent}
                      </Badge>
                      <Badge variant="outline" className="text-xs bg-red-500/10 text-red-300 border-red-500/30 gap-1">
                        <XCircle className="h-3 w-3" /> Failed: {c.failed || 0}
                      </Badge>
                      <span className="text-xs font-semibold text-indigo-300 sm:ml-auto">
                        {rate}% delivery
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      ) : activeTab === "validations" ? (
        filteredValidations.length === 0 ? (
          <div className="saas-card border-dashed py-14 px-6 text-center flex flex-col items-center">
            <ShieldCheck className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-sm font-semibold text-white">No email validation logs found</p>
          </div>
        ) : (
          <div className="saas-card overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-white/[0.025] border-white/[0.06]">
                    <TableHead className="text-xs uppercase">Date</TableHead>
                    <TableHead className="text-xs uppercase">Total</TableHead>
                    <TableHead className="text-xs uppercase">Valid</TableHead>
                    <TableHead className="text-xs uppercase">Invalid</TableHead>
                    <TableHead className="text-xs uppercase">Disposable</TableHead>
                    <TableHead className="text-xs uppercase">No MX</TableHead>
                    <TableHead className="text-xs uppercase">Risky</TableHead>
                    <TableHead className="text-xs uppercase">Pass Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredValidations.map((v) => {
                    const total = Number(v.total || 0);
                    const valid = Number(v.valid || 0);
                    const rate = total > 0 ? Math.round((valid / total) * 100) : 0;
                    return (
                      <TableRow key={v.id} className="border-white/[0.05] hover:bg-white/[0.03]">
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {v.created_at ? new Date(v.created_at).toLocaleString() : "—"}
                        </TableCell>
                        <TableCell className="font-semibold text-white">{total}</TableCell>
                        <TableCell className="text-emerald-400 font-semibold">{valid}</TableCell>
                        <TableCell className="text-red-400">{v.invalid || 0}</TableCell>
                        <TableCell className="text-amber-400">{v.disposable || 0}</TableCell>
                        <TableCell className="text-orange-400">{v.no_mx || 0}</TableCell>
                        <TableCell className="text-purple-400">{v.risky || 0}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                            {rate}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        )
      ) : filteredHashtags.length === 0 ? (
        <div className="saas-card border-dashed py-14 px-6 text-center flex flex-col items-center">
          <Hash className="h-8 w-8 text-muted-foreground mb-2" />
          <p className="text-sm font-semibold text-white">No hashtag search logs found</p>
        </div>
      ) : (
        <div className="saas-card overflow-hidden divide-y divide-white/[0.06]">
          {filteredHashtags.map((h) => (
            <div key={h.id} className="p-4 sm:p-5 space-y-2.5 hover:bg-white/[0.02]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-bold text-white">{h.title}</span>
                  {h.source && (
                    <Badge variant="secondary" className="text-[11px] capitalize bg-indigo-500/15 text-indigo-300 border-0">
                      {h.source.replace("-", " ")}
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">
                  {h.created_at ? new Date(h.created_at).toLocaleString() : "—"}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(h.hashtags || []).map((tag, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] text-indigo-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
