import { useEffect, useMemo, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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

type GroupMode = "date" | "search" | "all";
type DatePreset = "all" | "today" | "7d" | "30d";
type EmailFilter = "all" | "with_email" | "no_email";

const formatDateKey = (iso?: string) => {
  if (!iso) return "Unknown Date";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown Date";
  return d.toISOString().split("T")[0]; // YYYY-MM-DD for stable sorting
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

const ExportPage = () => {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const { toast } = useToast();

  const [leads, setLeads] = useState<RawLead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);

  // View & Filter states
  const [groupMode, setGroupMode] = useState<GroupMode>("date");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [emailFilter, setEmailFilter] = useState<EmailFilter>("all");
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const fetchLeads = async () => {
      setLoadingLeads(true);
      try {
        const res = await fetch(`${API}/leads/${encodeURIComponent(user.email)}`);
        const data = await res.json();
        const rows: RawLead[] = Array.isArray(data.leads) ? data.leads : [];
        rows.sort((a, b) => {
          const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
          const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
          return tb - ta || (b.id ?? 0) - (a.id ?? 0);
        });
        setLeads(rows);
      } catch (err) {
        console.error("Failed to load leads", err);
      } finally {
        setLoadingLeads(false);
      }
    };

    fetchLeads();
  }, [user, isAuthenticated]);

  // Dynamic dropdown options
  const categories = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.category?.trim()) set.add(l.category.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [leads]);

  const locations = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.location?.trim()) set.add(l.location.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [leads]);

  // Apply all filters
  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];

    return leads.filter((l) => {
      if (selectedCategory !== "all" && (l.category || "").trim().toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }

      if (selectedLocation !== "all" && (l.location || "").trim().toLowerCase() !== selectedLocation.toLowerCase()) {
        return false;
      }

      if (emailFilter === "with_email" && !l.company_email?.trim()) return false;
      if (emailFilter === "no_email" && l.company_email?.trim()) return false;

      const dKey = formatDateKey(l.created_at);
      if (datePreset !== "all" && dKey !== "Unknown Date") {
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

      if (dateFrom && dKey !== "Unknown Date" && dKey < dateFrom) return false;
      if (dateTo && dKey !== "Unknown Date" && dKey > dateTo) return false;

      if (q) {
        const hay = [
          l.company_name,
          l.company_email,
          l.phone,
          l.website,
          l.category,
          l.location,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [leads, searchQuery, selectedCategory, selectedLocation, datePreset, dateFrom, dateTo, emailFilter]);

  // Grouped data
  const grouped = useMemo(() => {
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
          map.set(searchKey, {
            key: searchKey,
            title: cat,
            subtitle: loc,
            items: [],
          });
        }
        map.get(searchKey)!.items.push(lead);
      }
    });

    const entries = Array.from(map.values());
    if (groupMode === "date") {
      entries.sort((a, b) => (a.key < b.key ? 1 : -1));
    } else {
      entries.sort((a, b) => b.items.length - a.items.length);
    }
    return entries;
  }, [filteredLeads, groupMode]);

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedCategory !== "all" ||
    selectedLocation !== "all" ||
    datePreset !== "all" ||
    dateFrom !== "" ||
    dateTo !== "" ||
    emailFilter !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedLocation("all");
    setDatePreset("all");
    setDateFrom("");
    setDateTo("");
    setEmailFilter("all");
  };

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const exportRowsToCSV = (rows: RawLead[], filename: string, emailsOnly = false) => {
    if (rows.length === 0) {
      toast({
        title: "No data to export",
        description: "Adjust your filters or scrape leads first.",
        variant: "destructive",
      });
      return;
    }

    const esc = (val?: string) => `"${(val || "").replace(/"/g, '""')}"`;

    let csvContent = "";
    let count = rows.length;

    if (emailsOnly) {
      const validEmails = rows.map((r) => r.company_email?.trim()).filter(Boolean) as string[];
      if (validEmails.length === 0) {
        toast({
          title: "No emails found",
          description: "None of the selected leads contain an email address.",
          variant: "destructive",
        });
        return;
      }
      count = validEmails.length;
      csvContent = ["Email", ...validEmails.map((e) => esc(e))].join("\n");
    } else {
      const headers = ["Company Name", "Email", "Phone", "Website", "Category", "Location", "Date"];
      csvContent = [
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
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: `Exported ${count} ${emailsOnly ? "email addresses" : "leads"} to ${filename}`,
    });
  };

  const renderLeadRows = (rows: RawLead[], showMetaCols = true) => (
    <>
      {/* Mobile Card View */}
      <div className="md:hidden divide-y divide-white/[0.06]">
        {rows.map((lead, idx) => (
          <div key={lead.id ?? idx} className="p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="font-semibold text-sm text-white leading-snug">
                {lead.company_name || "—"}
              </div>
              {showMetaCols && (
                <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
                  {formatDateKey(lead.created_at)}
                </span>
              )}
            </div>

            <div className="space-y-1.5 text-xs">
              {lead.company_email ? (
                <a
                  href={`mailto:${lead.company_email}`}
                  className="flex items-center gap-2 text-indigo-400 hover:underline break-all"
                >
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

            {showMetaCols && (lead.category || lead.location) && (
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

      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-white/[0.025] hover:bg-white/[0.025] border-white/[0.06]">
            <TableHead className="font-semibold text-xs uppercase tracking-wider">Company</TableHead>
            <TableHead className="font-semibold text-xs uppercase tracking-wider">Email</TableHead>
            <TableHead className="font-semibold text-xs uppercase tracking-wider">Phone</TableHead>
            <TableHead className="font-semibold text-xs uppercase tracking-wider">Website</TableHead>
            {showMetaCols && (
              <>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Search</TableHead>
                <TableHead className="font-semibold text-xs uppercase tracking-wider">Date</TableHead>
              </>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((lead, idx) => (
            <TableRow
              key={lead.id ?? idx}
              className="border-white/[0.05] hover:bg-white/[0.03] transition-colors"
            >
              <TableCell className="font-medium text-white/95">
                {lead.company_name || "—"}
              </TableCell>
              <TableCell>
                {lead.company_email ? (
                  <a
                    href={`mailto:${lead.company_email}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    {lead.company_email}
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">Not found</span>
                )}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                {lead.phone && lead.phone !== "N/A" ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-3 w-3" />
                    {lead.phone}
                  </span>
                ) : (
                  "—"
                )}
              </TableCell>
              <TableCell>
                {lead.website ? (
                  <a
                    href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-indigo-300 transition-colors max-w-[180px] truncate"
                  >
                    <span className="truncate">{lead.website.replace(/^https?:\/\//, "")}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </TableCell>
              {showMetaCols && (
                <>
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
                </>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    </>
  );

  if (isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading...</div>;
  if (!isAuthenticated) return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;

  return (
    <div className="space-y-6">
      {/* Header + Export Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Export Leads
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Browse leads grouped by date or search query, filter precisely, and export to CSV.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full md:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              exportRowsToCSV(
                filteredLeads,
                `emails_${new Date().toISOString().split("T")[0]}.csv`,
                true
              )
            }
            className="h-9 gap-1.5 border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] w-full sm:w-auto"
          >
            <Mail className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Emails CSV</span>
          </Button>
          <Button
            size="sm"
            onClick={() =>
              exportRowsToCSV(
                filteredLeads,
                `leads_${new Date().toISOString().split("T")[0]}.csv`
              )
            }
            className="h-9 hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-1.5 w-full sm:w-auto"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">Export ({filteredLeads.length})</span>
          </Button>
        </div>
      </div>

      {/* View Switcher + Filter Toolbar */}
      <div className="saas-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Group Mode Segmented Control */}
          <div className="grid grid-cols-3 sm:inline-flex items-center rounded-xl border border-white/[0.08] bg-white/[0.03] p-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setGroupMode("date")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-all ${
                groupMode === "date"
                  ? "bg-primary/20 text-white border border-primary/30 shadow-sm"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Date-wise</span>
            </button>
            <button
              type="button"
              onClick={() => setGroupMode("search")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-all ${
                groupMode === "search"
                  ? "bg-primary/20 text-white border border-primary/30 shadow-sm"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Search-wise</span>
            </button>
            <button
              type="button"
              onClick={() => setGroupMode("all")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-all ${
                groupMode === "all"
                  ? "bg-primary/20 text-white border border-primary/30 shadow-sm"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <List className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">All Leads</span>
            </button>
          </div>

          {/* Live Count + Reset */}
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>
              Showing <strong className="text-white">{filteredLeads.length}</strong> of{" "}
              <strong className="text-white">{leads.length}</strong> leads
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

        {/* Filter Inputs Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {/* Keyword Search */}
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search company, email, phone, website..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 text-xs bg-white/[0.03] border-white/[0.08]"
            />
          </div>

          {/* Category Filter */}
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

          {/* Location Filter */}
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

          {/* Email Availability Filter */}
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
        </div>

        {/* Custom Date Range Row */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-2 border-t border-white/[0.06] text-xs">
          <span className="text-muted-foreground font-medium">Custom Date Range:</span>
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 w-full sm:w-auto">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-muted-foreground shrink-0">From</span>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setDatePreset("all");
                }}
                className="h-8 w-full sm:w-36 text-xs bg-white/[0.03] border-white/[0.08]"
              />
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-muted-foreground shrink-0">To</span>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setDatePreset("all");
                }}
                className="h-8 w-full sm:w-36 text-xs bg-white/[0.03] border-white/[0.08]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {loadingLeads ? (
        <div className="saas-card p-6 space-y-3">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : filteredLeads.length === 0 ? (
        <div className="saas-card border-dashed py-16 px-6 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-white/[0.05] flex items-center justify-center mb-3">
            <Building2 className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-white">No matching leads found</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            {leads.length === 0
              ? "You haven't scraped any leads yet. Head to Lead Scraper to collect leads."
              : "Try clearing or adjusting your active search, category, location, or date filters."}
          </p>
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={resetFilters} className="mt-4">
              Reset Filters
            </Button>
          )}
        </div>
      ) : groupMode === "all" ? (
        <div className="saas-card overflow-hidden">
          {renderLeadRows(filteredLeads, true)}
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => {
            const isCollapsed = Boolean(collapsedGroups[group.key]);
            const withEmailCount = group.items.filter((i) => i.company_email?.trim()).length;

            return (
              <div key={group.key} className="saas-card overflow-hidden">
                <div className="px-4 sm:px-5 py-3.5 border-b border-white/[0.06] bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.key)}
                    className="flex items-center gap-3 text-left min-w-0 group"
                  >
                    <span className="w-7 h-7 rounded-lg bg-white/[0.05] group-hover:bg-primary/20 flex items-center justify-center shrink-0 transition-colors">
                      {isCollapsed ? (
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-white" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground group-hover:text-white" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {groupMode === "date" ? (
                          <Calendar className="h-4 w-4 text-indigo-400 shrink-0" />
                        ) : (
                          <Briefcase className="h-4 w-4 text-purple-400 shrink-0" />
                        )}
                        <h3 className="text-sm sm:text-base font-bold text-white truncate">
                          {group.title}
                        </h3>
                        {group.subtitle && groupMode === "search" && (
                          <Badge
                            variant="outline"
                            className="text-[11px] border-white/[0.1] text-muted-foreground gap-1"
                          >
                            <MapPin className="h-2.5 w-2.5" />
                            {group.subtitle}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {group.items.length} lead{group.items.length === 1 ? "" : "s"} ·{" "}
                        {withEmailCount} with email
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        exportRowsToCSV(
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
                </div>

                {!isCollapsed && renderLeadRows(group.items, true)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ExportPage;
