import { useMemo, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  Upload,
  Loader2,
  Mail,
  Download,
  Server,
  Sparkles,
  FileText,
} from "lucide-react";

import { API_URL as API } from "@/lib/api";

type ValidationStatus = "valid" | "invalid" | "disposable" | "no_mx" | "risky";

type ValidationResult = {
  email: string;
  status: ValidationStatus;
  reason?: string;
  mx_found?: boolean;
  mx_record?: string | null;
  free_email?: boolean;
  role_based?: boolean;
  did_you_mean?: string | null;
};

const extractEmailsFromText = (raw: string): string[] => {
  const tokens = raw
    .split(/[\r\n,;\s]+/)
    .map((item) => item.replace(/^["'`(<[]+|["'`>)\]]+$/g, "").trim().toLowerCase())
    .filter((item) => item.includes("@") && item.length > 3);

  return Array.from(new Set(tokens));
};

export default function EmailValidator() {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [singleResult, setSingleResult] = useState<ValidationResult | null>(null);

  const [bulkMode, setBulkMode] = useState<"csv" | "paste">("csv");
  const [csvEmails, setCsvEmails] = useState<string[]>([]);
  const [pastedText, setPastedText] = useState("");
  const [fileName, setFileName] = useState("");
  const [results, setResults] = useState<ValidationResult[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | ValidationStatus>("all");

  const [loadingSingle, setLoadingSingle] = useState(false);
  const [loadingBulk, setLoadingBulk] = useState(false);

  const userEmail = user?.email || "";

  const activeBulkList = useMemo(() => {
    return bulkMode === "csv" ? csvEmails : extractEmailsFromText(pastedText);
  }, [bulkMode, csvEmails, pastedText]);

  const validateSingle = async (e?: React.FormEvent, overrideEmail?: string) => {
    e?.preventDefault();
    const target = (overrideEmail ?? email).trim();
    if (!target || !userEmail) return;

    if (overrideEmail) setEmail(overrideEmail);
    setLoadingSingle(true);
    setSingleResult(null);

    try {
      const res = await fetch(`${API}/validate-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: target,
          user_email: userEmail,
        }),
      });

      const data = await res.json();
      setSingleResult(data);
    } catch {
      setSingleResult({
        email: target,
        status: "invalid",
        reason: "Could not reach validation server",
      });
    } finally {
      setLoadingSingle(false);
    }
  };

  const handleCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const text = await file.text();
    const parsed = extractEmailsFromText(text);

    setCsvEmails(parsed);
    setResults([]);
    setStatusFilter("all");
  };

  const validateBulk = async () => {
    if (!activeBulkList.length || !userEmail) return;

    setLoadingBulk(true);
    setStatusFilter("all");

    try {
      const res = await fetch(`${API}/validate-bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emails: activeBulkList,
          user_email: userEmail,
        }),
      });

      const data = await res.json();
      setResults(Array.isArray(data.results) ? data.results : []);
      toast({
        title: "Bulk validation complete",
        description: `Checked ${activeBulkList.length} unique email addresses.`,
      });
    } catch {
      toast({
        title: "Validation failed",
        description: "Could not reach the backend server.",
        variant: "destructive",
      });
    } finally {
      setLoadingBulk(false);
    }
  };

  const exportBulkCSV = (onlyValid: boolean) => {
    const rows = onlyValid ? results.filter((r) => r.status === "valid") : results;
    if (rows.length === 0) {
      toast({
        title: "Nothing to export",
        description: onlyValid ? "No valid emails found in results." : "Run a bulk validation first.",
        variant: "destructive",
      });
      return;
    }

    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = onlyValid
      ? ["Email", ...rows.map((r) => esc(r.email))].join("\n")
      : [
          "Email,Status,Reason,MX Record,Free Email,Role Based",
          ...rows.map((r) =>
            [
              esc(r.email),
              esc(r.status),
              esc(r.reason),
              esc(r.mx_record || ""),
              esc(r.free_email ? "Yes" : "No"),
              esc(r.role_based ? "Yes" : "No"),
            ].join(",")
          ),
        ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = onlyValid
      ? `valid_emails_${new Date().toISOString().split("T")[0]}.csv`
      : `validation_report_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: `Downloaded ${rows.length} ${onlyValid ? "valid emails" : "validation records"}.`,
    });
  };

  const getStatusMeta = (st: string) => {
    switch (st) {
      case "valid":
        return {
          label: "Valid",
          icon: CheckCircle2,
          badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
        };
      case "disposable":
        return {
          label: "Disposable",
          icon: AlertTriangle,
          badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
        };
      case "no_mx":
        return {
          label: "No MX Record",
          icon: AlertTriangle,
          badge: "bg-orange-500/15 text-orange-300 border-orange-500/30",
        };
      case "risky":
        return {
          label: "Risky",
          icon: AlertTriangle,
          badge: "bg-purple-500/15 text-purple-300 border-purple-500/30",
        };
      default:
        return {
          label: "Invalid",
          icon: XCircle,
          badge: "bg-red-500/15 text-red-300 border-red-500/30",
        };
    }
  };

  const stats = useMemo(
    () => ({
      total: results.length,
      valid: results.filter((r) => r.status === "valid").length,
      invalid: results.filter((r) => r.status === "invalid").length,
      disposable: results.filter((r) => r.status === "disposable").length,
      no_mx: results.filter((r) => r.status === "no_mx").length,
      risky: results.filter((r) => r.status === "risky").length,
    }),
    [results]
  );

  const visibleResults = useMemo(() => {
    if (statusFilter === "all") return results;
    return results.filter((r) => r.status === statusFilter);
  }, [results, statusFilter]);

  if (isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading...</div>;
  if (!isAuthenticated) return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Email Validator
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Verify syntax, catch domain typos, filter disposable &amp; role-based addresses, and inspect live DNS MX records.
        </p>
      </div>

      {/* Single Validator */}
      <Card className="saas-card">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-white">Single Email Verification</CardTitle>
              <CardDescription className="text-xs">
                Inspect syntax, disposable status, role detection, typos, and live MX records
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={(e) => validateSingle(e)} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9 bg-white/[0.03] border-white/[0.08]"
                required
              />
            </div>
            <Button
              type="submit"
              disabled={loadingSingle}
              className="w-full sm:w-36 hero-gradient text-white border-0 glow-effect hover:opacity-95"
            >
              {loadingSingle ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Checking...
                </>
              ) : (
                "Validate"
              )}
            </Button>
          </form>

          {singleResult && (() => {
            const meta = getStatusMeta(singleResult.status);
            const Icon = meta.icon;
            return (
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-5 w-5 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white break-all">
                        {singleResult.email}
                      </div>
                      {singleResult.reason && (
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {singleResult.reason}
                        </div>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline" className={`self-start sm:self-auto font-semibold ${meta.badge}`}>
                    {meta.label}
                  </Badge>
                </div>

                {singleResult.did_you_mean && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2.5 text-xs">
                    <span className="text-indigo-200 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                      Did you mean <strong className="text-white">{singleResult.did_you_mean}</strong>?
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => validateSingle(undefined, singleResult.did_you_mean!)}
                      className="h-7 text-xs border-indigo-400/30 bg-indigo-500/15 hover:bg-indigo-500/25 text-white"
                    >
                      Validate Suggestion
                    </Button>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="text-muted-foreground">MX Found</div>
                    <div className="font-semibold text-white mt-1">
                      {singleResult.mx_found ? "Yes" : "No"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="text-muted-foreground">Free Provider</div>
                    <div className="font-semibold text-white mt-1">
                      {singleResult.free_email ? "Yes" : "No"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="text-muted-foreground">Role-Based</div>
                    <div className="font-semibold text-white mt-1">
                      {singleResult.role_based ? "Yes" : "No"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <div className="text-muted-foreground flex items-center gap-1">
                      <Server className="h-3 w-3" />
                      Primary MX
                    </div>
                    <div className="font-medium text-indigo-300 mt-1 truncate" title={singleResult.mx_record || "None"}>
                      {singleResult.mx_record || "—"}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Bulk Validator */}
      <Card className="saas-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary/15 text-indigo-400 ring-1 ring-primary/25 flex items-center justify-center">
                <Upload className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-white">Bulk Email Validation</CardTitle>
                <CardDescription className="text-xs">
                  Upload any CSV (including exported Leads CSVs) or paste emails directly
                </CardDescription>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:inline-flex rounded-xl border border-white/[0.08] bg-white/[0.03] p-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setBulkMode("csv")}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  bulkMode === "csv"
                    ? "bg-primary/20 text-white border border-primary/30"
                    : "text-muted-foreground hover:text-white"
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                Upload CSV
              </button>
              <button
                type="button"
                onClick={() => setBulkMode("paste")}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  bulkMode === "paste"
                    ? "bg-primary/20 text-white border border-primary/30"
                    : "text-muted-foreground hover:text-white"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Paste List
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {bulkMode === "csv" ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="flex-1 flex items-center justify-between gap-3 rounded-xl border border-dashed border-white/[0.15] hover:border-primary/50 bg-white/[0.02] px-4 py-3 cursor-pointer transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <Upload className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-sm text-muted-foreground truncate">
                    {fileName
                      ? `${fileName} (${csvEmails.length} unique emails)`
                      : "Choose a .csv file..."}
                  </span>
                </div>
                <span className="text-xs font-medium text-indigo-400 shrink-0">Browse</span>
                <input type="file" accept=".csv,.txt" onChange={handleCSV} className="hidden" />
              </label>

              <Button
                onClick={validateBulk}
                disabled={!activeBulkList.length || loadingBulk}
                className="w-full sm:w-auto hero-gradient text-white border-0 glow-effect hover:opacity-95 h-11 px-6"
              >
                {loadingBulk ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Validating...
                  </>
                ) : (
                  `Validate ${activeBulkList.length ? `(${activeBulkList.length})` : "CSV"}`
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Textarea
                rows={4}
                placeholder="Paste emails separated by commas or new lines..."
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                className="bg-white/[0.03] border-white/[0.08] text-sm"
              />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <span className="text-xs text-muted-foreground">
                  Detected <strong className="text-white">{activeBulkList.length}</strong> unique emails
                </span>
                <Button
                  onClick={validateBulk}
                  disabled={!activeBulkList.length || loadingBulk}
                  className="w-full sm:w-auto hero-gradient text-white border-0 glow-effect hover:opacity-95 px-6"
                >
                  {loadingBulk ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Validating...
                    </>
                  ) : (
                    `Validate (${activeBulkList.length})`
                  )}
                </Button>
              </div>
            </div>
          )}

          {results.length > 0 && (
            <>
              {/* Clickable Stat Filter Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {(
                  [
                    { key: "all", label: "Total", count: stats.total, cls: "border-white/[0.08] bg-white/[0.03] text-white" },
                    { key: "valid", label: "Valid", count: stats.valid, cls: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300" },
                    { key: "invalid", label: "Invalid", count: stats.invalid, cls: "border-red-500/25 bg-red-500/10 text-red-300" },
                    { key: "disposable", label: "Disposable", count: stats.disposable, cls: "border-amber-500/25 bg-amber-500/10 text-amber-300" },
                    { key: "no_mx", label: "No MX", count: stats.no_mx, cls: "border-orange-500/25 bg-orange-500/10 text-orange-300" },
                    { key: "risky", label: "Risky", count: stats.risky, cls: "border-purple-500/25 bg-purple-500/10 text-purple-300" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setStatusFilter(item.key)}
                    className={`text-left rounded-xl border p-3 transition-all ${item.cls} ${
                      statusFilter === item.key ? "ring-2 ring-primary/60" : "opacity-85 hover:opacity-100"
                    }`}
                  >
                    <div className="text-[11px] opacity-80">{item.label}</div>
                    <div className="text-xl font-extrabold mt-0.5">{item.count}</div>
                  </button>
                ))}
              </div>

              {/* Export Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                <span className="text-xs text-muted-foreground">
                  Showing <strong className="text-white">{visibleResults.length}</strong> of{" "}
                  <strong className="text-white">{results.length}</strong> results
                </span>
                <div className="grid grid-cols-2 sm:flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => exportBulkCSV(false)}
                    className="h-8 text-xs gap-1.5 border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Full Report
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => exportBulkCSV(true)}
                    className="h-8 text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white border-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Valid Only ({stats.valid})
                  </Button>
                </div>
              </div>

              {/* Results List */}
              <div className="rounded-xl border border-white/[0.08] divide-y divide-white/[0.06] max-h-80 overflow-auto">
                {visibleResults.map((item, i) => {
                  const meta = getStatusMeta(item.status);
                  return (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-2.5 text-sm hover:bg-white/[0.025]"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-white/95 break-all">{item.email}</div>
                        <div className="text-[11px] text-muted-foreground">
                          {item.reason}
                          {item.mx_record ? ` · MX: ${item.mx_record}` : ""}
                        </div>
                      </div>
                      <Badge variant="outline" className={`self-start sm:self-auto shrink-0 text-xs ${meta.badge}`}>
                        {meta.label}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
