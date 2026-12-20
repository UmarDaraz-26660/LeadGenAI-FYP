import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Send,
  Upload,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  Settings,
} from "lucide-react";

import { API_URL as API } from "@/lib/api";

export default function EmailSequencePage() {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const { toast } = useToast();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [emails, setEmails] = useState<string[]>([]);
  const [fileName, setFileName] = useState("");
  const [delay, setDelay] = useState(10);

  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [smtpReady, setSmtpReady] = useState(false);
  const [checkingSMTP, setCheckingSMTP] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || isLoading || !user?.email) return;

    const checkSMTP = async () => {
      try {
        const res = await fetch(`${API}/email-settings/${user.email}`);
        const contentType = res.headers.get("content-type");

        if (!contentType || !contentType.includes("application/json")) {
          setSmtpReady(false);
          return;
        }

        const data = await res.json();
        setSmtpReady(Boolean(data.exists));
      } catch (err) {
        console.error("SMTP check failed:", err);
        setSmtpReady(false);
      } finally {
        setCheckingSMTP(false);
      }
    };

    checkSMTP();
  }, [user, isAuthenticated, isLoading]);

  const handleCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const text = await file.text();

    const parsed = text
      .split(/\r?\n|,/)
      .map((item: string) => item.trim())
      .filter((item: string) => item.includes("@"));

    setEmails(parsed);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!smtpReady) {
      toast({
        title: "SMTP not configured",
        description: "Please configure your SMTP credentials in Settings first.",
        variant: "destructive",
      });
      return;
    }

    if (!emails.length) {
      toast({
        title: "No recipients loaded",
        description: "Please upload a CSV file with recipient email addresses.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setReport(null);

    try {
      const res = await fetch(`${API}/send-sequence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: user?.email,
          subject,
          message,
          emails,
          delay,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast({
          title: "Sending failed",
          description: data.error || "Error sending emails",
          variant: "destructive",
        });
      } else {
        setReport(data.report);
        toast({
          title: "Campaign finished",
          description: `Sent ${data.report?.sent ?? 0} of ${data.report?.total ?? emails.length} emails.`,
        });
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Server error",
        description: "Could not reach backend server.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || checkingSMTP) {
    return (
      <div className="max-w-4xl space-y-6">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Email Sequences</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Compose an outreach campaign and send emails with a custom pacing delay.
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            smtpReady
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 self-start sm:self-auto"
              : "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 self-start sm:self-auto"
          }
        >
          {smtpReady ? "SMTP Connected" : "SMTP Not Configured"}
        </Badge>
      </div>

      {!smtpReady && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>You need to configure your SMTP settings before launching a campaign.</span>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5">
            <Link to="/dashboard/settings">
              <Settings className="h-3.5 w-3.5" />
              Configure SMTP
            </Link>
          </Button>
        </div>
      )}

      <Card className="saas-card">
        <CardHeader>
          <CardTitle className="text-base font-bold">Compose Campaign</CardTitle>
          <CardDescription>Sending from your configured SMTP account ({user?.email})</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSend} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="subject" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Subject Line
              </Label>
              <Input
                id="subject"
                placeholder="Quick question about your website..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email Body
              </Label>
              <Textarea
                id="message"
                rows={6}
                placeholder="Write your personalized outreach message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="delay" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Delay Between Emails (Seconds)
                </Label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="delay"
                    type="number"
                    min={0}
                    value={delay}
                    onChange={(e) => setDelay(Number(e.target.value))}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Recipients CSV
                </Label>
                <label className="flex items-center justify-between gap-2 h-10 rounded-md border border-dashed border-input hover:border-primary/50 bg-muted/30 px-3 cursor-pointer transition-colors">
                  <div className="flex items-center gap-2 min-w-0">
                    <Upload className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-xs text-muted-foreground truncate">
                      {fileName ? `${fileName} (${emails.length})` : "Upload recipients .csv"}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-primary shrink-0">Browse</span>
                  <input type="file" accept=".csv" onChange={handleCSV} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border/60">
              <span className="text-xs text-muted-foreground">
                Recipients loaded: <strong className="text-foreground">{emails.length}</strong>
              </span>
              <Button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto hero-gradient text-white border-0 shadow-sm hover:opacity-95 gap-2 px-6"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Campaign...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Start Campaign
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {report && (
        <Card className="saas-card">
          <CardHeader>
            <CardTitle className="text-base font-bold">Delivery Report</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-xl border border-border/70 bg-muted/30 p-4">
              <div className="text-xs text-muted-foreground">Total</div>
              <div className="text-2xl font-extrabold mt-1">{report.total}</div>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Sent
              </div>
              <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">
                {report.sent}
              </div>
            </div>
            <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-4">
              <div className="flex items-center gap-1.5 text-xs text-red-700 dark:text-red-300">
                <XCircle className="h-3.5 w-3.5" />
                Failed
              </div>
              <div className="text-2xl font-extrabold text-red-700 dark:text-red-300 mt-1">
                {report.failed}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
