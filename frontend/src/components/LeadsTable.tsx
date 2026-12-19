import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Download, Search, ExternalLink, Mail, Phone, Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Lead {
  id: number;
  companyName: string;
  email: string;
  website: string;
  phone: string;
}

interface LeadsTableProps {
  leads: Lead[];
}

const LeadsTable = ({ leads }: LeadsTableProps) => {
  const { toast } = useToast();
  const [query, setQuery] = useState("");

  const filtered = leads.filter((l) => {
    const q = query.toLowerCase();
    return (
      (l.companyName || "").toLowerCase().includes(q) ||
      (l.email || "").toLowerCase().includes(q) ||
      (l.website || "").toLowerCase().includes(q) ||
      (l.phone || "").toLowerCase().includes(q)
    );
  });

  const handleExportCSV = () => {
    if (filtered.length === 0) {
      toast({
        title: "No data to export",
        description: "Please scrape some leads first",
        variant: "destructive",
      });
      return;
    }

    const headers = ["Company Name", "Email", "Phone", "Website"];
    const escapeCsv = (val: string) => `"${(val || "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers.join(","),
      ...filtered.map((lead) =>
        [
          escapeCsv(lead.companyName),
          escapeCsv(lead.email),
          escapeCsv(lead.phone),
          escapeCsv(lead.website),
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: `Exported ${filtered.length} leads to CSV`,
    });
  };

  if (leads.length === 0) {
    return (
      <div className="saas-card flex flex-col items-center justify-center text-center py-16 px-6 border-dashed">
        <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3">
          <Building2 className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="text-base font-semibold">No leads yet</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          Enter a category and location to start scraping businesses and extracting contact emails.
        </p>
      </div>
    );
  }

  return (
    <div className="saas-card overflow-hidden">
      <div className="p-4 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-base font-bold">Scraped Leads</h3>
          <Badge variant="secondary" className="rounded-full font-semibold">
            {filtered.length}
          </Badge>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Filter leads..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-8 h-9 text-sm"
            />
          </div>
          <Button onClick={handleExportCSV} variant="outline" size="sm" className="h-9 gap-1.5 shrink-0 w-full sm:w-auto">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden divide-y divide-white/[0.06]">
        {filtered.map((lead, idx) => (
          <div key={lead.id ?? idx} className="p-4 space-y-2.5">
            <div className="font-semibold text-sm text-white">{lead.companyName || "—"}</div>
            <div className="space-y-1.5 text-xs">
              {lead.email ? (
                <a
                  href={`mailto:${lead.email}`}
                  className="flex items-center gap-2 text-indigo-400 hover:underline break-all"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span>{lead.email}</span>
                </a>
              ) : (
                <div className="text-muted-foreground">No email found</div>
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
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="font-semibold">Company</TableHead>
              <TableHead className="font-semibold">Email</TableHead>
              <TableHead className="font-semibold">Phone</TableHead>
              <TableHead className="font-semibold">Website</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((lead, idx) => (
              <TableRow key={lead.id ?? idx} className="hover:bg-muted/40 transition-colors">
                <TableCell className="font-medium">{lead.companyName || "—"}</TableCell>
                <TableCell>
                  {lead.email ? (
                    <a
                      href={`mailto:${lead.email}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      {lead.email}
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
                      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors max-w-[200px] truncate"
                    >
                      <span className="truncate">{lead.website.replace(/^https?:\/\//, "")}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default LeadsTable;
