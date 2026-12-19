import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  Upload,
  Loader2,
  Mail,
} from "lucide-react";

const API = "http://localhost:5000/api";

type StatusType = {
  email: string;
  status: "valid" | "invalid" | "disposable" | "no_mx" | "risky";
};

export default function EmailValidator() {
  const { user, isAuthenticated, isLoading } = useAuth0();

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<StatusType | null>(null);

  const [csvEmails, setCsvEmails] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [results, setResults] = useState<StatusType[]>([]);

  const [loadingSingle, setLoadingSingle] = useState(false);
  const [loadingBulk, setLoadingBulk] = useState(false);

  const userEmail = user?.email || "";

  const validateSingle = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email || !userEmail) return;

    setLoadingSingle(true);
    setStatus(null);

    try {
      const res = await fetch(`${API}/validate-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          user_email: userEmail,
        }),
      });

      const data = await res.json();
      setStatus(data);
    } catch {
      setStatus({ email, status: "invalid" });
    }

    setLoadingSingle(false);
  };

  const handleCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const text = await file.text();

    const emails = text
      .split(/\r?\n|,/)
      .map((item: string) => item.trim())
      .filter((item: string) => item && item.includes("@"));

    setCsvEmails(emails);
    setResults([]);
  };

  const validateBulk = async () => {
    if (!csvEmails.length || !userEmail) return;

    setLoadingBulk(true);

    try {
      const res = await fetch(`${API}/validate-bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emails: csvEmails,
          user_email: userEmail,
        }),
      });

      const data = await res.json();
      setResults(data.results || []);
    } catch {
      console.log("Bulk error");
    }

    setLoadingBulk(false);
  };

  const getStatusMeta = (st: string) => {
    switch (st) {
      case "valid":
        return {
          label: "Valid",
          icon: CheckCircle2,
          badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
        };
      case "disposable":
        return {
          label: "Disposable",
          icon: AlertTriangle,
          badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
        };
      case "no_mx":
        return {
          label: "No MX Record",
          icon: AlertTriangle,
          badge: "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30",
        };
      case "risky":
        return {
          label: "Risky",
          icon: AlertTriangle,
          badge: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30",
        };
      default:
        return {
          label: "Invalid",
          icon: XCircle,
          badge: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
        };
    }
  };

  const stats = {
    total: results.length,
    valid: results.filter((r) => r.status === "valid").length,
    invalid: results.filter((r) => r.status === "invalid").length,
    disposable: results.filter((r) => r.status === "disposable").length,
    no_mx: results.filter((r) => r.status === "no_mx").length,
    risky: results.filter((r) => r.status === "risky").length,
  };

  if (isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading...</div>;
  if (!isAuthenticated) return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Email Validator</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Verify email syntax, disposable providers, and live DNS MX records before sending campaigns.
        </p>
      </div>

      {/* Single Validator */}
      <Card className="saas-card">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Single Email Verification</CardTitle>
              <CardDescription className="text-xs">
                Instantly check an email address for deliverability
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={validateSingle} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9"
                required
              />
            </div>
            <Button
              type="submit"
              disabled={loadingSingle}
              className="w-full sm:w-36 hero-gradient text-white border-0 shadow-sm hover:opacity-95"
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

          {status && (() => {
            const meta = getStatusMeta(status.status);
            const Icon = meta.icon;
            return (
              <div className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/40 px-4 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="text-sm font-medium truncate">{status.email}</span>
                </div>
                <Badge variant="outline" className={`capitalize font-semibold ${meta.badge}`}>
                  {meta.label}
                </Badge>
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Bulk Validator */}
      <Card className="saas-card">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">Bulk CSV Validation</CardTitle>
              <CardDescription className="text-xs">
                Upload a CSV file containing email addresses to validate in parallel
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="flex-1 flex items-center justify-between gap-3 rounded-xl border border-dashed border-border hover:border-primary/50 bg-muted/30 px-4 py-3 cursor-pointer transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <Upload className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm text-muted-foreground truncate">
                  {fileName ? `${fileName} (${csvEmails.length} emails found)` : "Choose a .csv file..."}
                </span>
              </div>
              <span className="text-xs font-medium text-primary shrink-0">Browse</span>
              <input type="file" accept=".csv" onChange={handleCSV} className="hidden" />
            </label>

            <Button
              onClick={validateBulk}
              disabled={!csvEmails.length || loadingBulk}
              className="w-full sm:w-auto hero-gradient text-white border-0 shadow-sm hover:opacity-95 h-11 px-6"
            >
              {loadingBulk ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Validating...
                </>
              ) : (
                `Validate ${csvEmails.length ? `(${csvEmails.length})` : "CSV"}`
              )}
            </Button>
          </div>

          {results.length > 0 && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="rounded-xl border border-border/70 bg-muted/30 p-3">
                  <div className="text-xs text-muted-foreground">Total</div>
                  <div className="text-xl font-bold mt-0.5">{stats.total}</div>
                </div>
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3">
                  <div className="text-xs text-emerald-700 dark:text-emerald-300">Valid</div>
                  <div className="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">{stats.valid}</div>
                </div>
                <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-3">
                  <div className="text-xs text-red-700 dark:text-red-300">Invalid</div>
                  <div className="text-xl font-bold text-red-700 dark:text-red-300 mt-0.5">{stats.invalid}</div>
                </div>
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
                  <div className="text-xs text-amber-700 dark:text-amber-300">Disposable</div>
                  <div className="text-xl font-bold text-amber-700 dark:text-amber-300 mt-0.5">{stats.disposable}</div>
                </div>
                <div className="rounded-xl border border-orange-500/25 bg-orange-500/10 p-3">
                  <div className="text-xs text-orange-700 dark:text-orange-300">No MX</div>
                  <div className="text-xl font-bold text-orange-700 dark:text-orange-300 mt-0.5">{stats.no_mx}</div>
                </div>
                <div className="rounded-xl border border-purple-500/25 bg-purple-500/10 p-3">
                  <div className="text-xs text-purple-700 dark:text-purple-300">Risky</div>
                  <div className="text-xl font-bold text-purple-700 dark:text-purple-300 mt-0.5">{stats.risky}</div>
                </div>
              </div>

              <div className="rounded-xl border border-border/70 divide-y divide-border/60 max-h-72 overflow-auto">
                {results.map((item, i) => {
                  const meta = getStatusMeta(item.status);
                  return (
                    <div key={i} className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-muted/30">
                      <span className="truncate font-medium">{item.email}</span>
                      <Badge variant="outline" className={`ml-3 shrink-0 text-xs ${meta.badge}`}>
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
