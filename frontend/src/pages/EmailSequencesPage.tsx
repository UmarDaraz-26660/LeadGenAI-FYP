import { useState, useEffect, useMemo } from "react";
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
  FileText,
  Sparkles,
  FlaskConical,
  X,
} from "lucide-react";

import { API_URL as API } from "@/lib/api";

const TEMPLATES = [
  {
    name: "Cold B2B Intro",
    subject: "Quick question about growing your client pipeline",
    message:
      "Hi there,\n\nI came across your business and was impressed by your work. We help teams like yours automate lead discovery and outbound outreach to book more qualified calls every week.\n\nWould you be open to a quick 10-minute chat this week?\n\nBest regards,",
  },
  {
    name: "Gentle Follow-Up",
    subject: "Following up on my previous note",
    message:
      "Hi there,\n\nJust floating this to the top of your inbox in case my last message got buried. I'd love to share a couple of quick ideas tailored to your business.\n\nLet me know if you have a few minutes this week.\n\nBest,",
  },
  {
    name: "Partnership Pitch",
    subject: "Potential collaboration idea",
    message:
      "Hello,\n\nWe work closely with companies in your space and I noticed a great overlap between what our teams do. I'd love to explore a simple partnership that brings value to both of our clients.\n\nAre you the right person to chat with about this?\n\nWarm regards,",
  },
];

const parseEmailsFromRaw = (raw: string): string[] => {
  const tokens = raw
    .split(/[\r\n,;\s]+/)
    .map((item) => item.replace(/^["'`(<[]+|["'`>)\]]+$/g, "").trim().toLowerCase())
    .filter((item) => item.includes("@") && item.includes(".") && item.length > 4);
  return Array.from(new Set(tokens));
};

export default function EmailSequencePage() {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const { toast } = useToast();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [inputMode, setInputMode] = useState<"csv" | "paste">("csv");
  const [csvEmails, setCsvEmails] = useState<string[]>([]);
  const [pastedText, setPastedText] = useState("");
  const [fileName, setFileName] = useState("");
  const [delay, setDelay] = useState(10);

  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);

  const [smtpReady, setSmtpReady] = useState(false);
  const [gmailReady, setGmailReady] = useState(false);
  const [gmailAddress, setGmailAddress] = useState("");
  const [checkingSMTP, setCheckingSMTP] = useState(true);

  const deliveryReady = gmailReady || smtpReady;

  const activeEmails = useMemo(() => {
    return inputMode === "csv" ? csvEmails : parseEmailsFromRaw(pastedText);
  }, [inputMode, csvEmails, pastedText]);

  const effectiveDelay = Math.max(10, Number(delay) || 10);
  const estSeconds = Math.max(0, (activeEmails.length - 1) * (effectiveDelay + 1.5));
  const estLabel =
    estSeconds < 60
      ? `~${Math.round(estSeconds)}s`
      : `~${Math.floor(estSeconds / 60)}m ${Math.round(estSeconds % 60)}s`;

  useEffect(() => {
    if (!isAuthenticated || isLoading || !user?.email) return;

    const checkDelivery = async () => {
      try {
        const [gmailRes, smtpRes] = await Promise.allSettled([
          fetch(`${API}/gmail/status/${encodeURIComponent(user.email)}`),
          fetch(`${API}/email-settings/${encodeURIComponent(user.email)}`),
        ]);

        if (gmailRes.status === "fulfilled" && gmailRes.value.ok) {
          const gData = await gmailRes.value.json();
          setGmailReady(Boolean(gData.connected));
          setGmailAddress(gData.gmail_address || "");
        }

        if (smtpRes.status === "fulfilled" && smtpRes.value.ok) {
          const ct = smtpRes.value.headers.get("content-type");
          if (ct && ct.includes("application/json")) {
            const sData = await smtpRes.value.json();
            setSmtpReady(Boolean(sData.exists));
          }
        }
      } catch (err) {
        console.error("Delivery check failed:", err);
      } finally {
        setCheckingSMTP(false);
      }
    };

    checkDelivery();
  }, [user, isAuthenticated, isLoading]);

  const handleCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const text = await file.text();
    const parsed = parseEmailsFromRaw(text);
    setCsvEmails(parsed);
  };

  const removeCsvEmail = (emailToRemove: string) => {
    setCsvEmails((prev) => prev.filter((e) => e !== emailToRemove));
  };

  const handleTestEmail = async () => {
    if (!deliveryReady || !user?.email) {
      toast({
        title: "Email not connected",
        description: "Connect Gmail or configure SMTP in Settings first.",
        variant: "destructive",
      });
      return;
    }

    setTestingSmtp(true);
    try {
      const res = await fetch(`${API}/send-test-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: user.email,
          subject,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast({
          title: "Test email failed",
          description: data.error || "Check your SMTP settings.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Test email sent",
          description: `Check your inbox (${data.to}) to confirm delivery.`,
        });
      }
    } catch {
      toast({
        title: "Server error",
        description: "Could not reach backend server.",
        variant: "destructive",
      });
    } finally {
      setTestingSmtp(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!deliveryReady) {
      toast({
        title: "Email not connected",
        description: "Connect Gmail (recommended) or configure SMTP in Settings first.",
        variant: "destructive",
      });
      return;
    }

    if (!activeEmails.length) {
      toast({
        title: "No recipients loaded",
        description: "Upload a CSV file or paste at least one recipient email.",
        variant: "destructive",
      });
      return;
    }

    if (activeEmails.length > 100) {
      toast({
        title: "Batch limit exceeded",
        description: "Maximum 100 recipients per campaign batch to prevent SMTP blocks.",
        variant: "destructive",
      });
      return;
    }

    const safeDelay = Math.min(Math.max(Number(delay) || 10, 10), 120);
    if (safeDelay !== delay) setDelay(safeDelay);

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
          emails: activeEmails,
          delay: safeDelay,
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
          description: `Sent ${data.report?.sent ?? 0} of ${data.report?.total ?? activeEmails.length} emails.`,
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
      <div className="w-full space-y-6">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Email Sequences
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Compose an outreach campaign, test your SMTP, and send paced emails with per-recipient delivery logs.
          </p>
        </div>

        <Badge
          variant="outline"
          className={
            deliveryReady
              ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30 self-start sm:self-auto"
              : "bg-amber-500/10 text-amber-300 border-amber-500/30 self-start sm:self-auto"
          }
        >
          {gmailReady
            ? `Gmail API Connected (${gmailAddress || "HTTPS"})`
            : smtpReady
            ? "SMTP Connected"
            : "Email Not Connected"}
        </Badge>
      </div>

      {!deliveryReady && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Connect your Gmail account (HTTPS) or configure SMTP in Settings before launching a campaign.</span>
          </div>
          <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5">
            <Link to="/dashboard/settings">
              <Settings className="h-3.5 w-3.5" />
              Open Settings
            </Link>
          </Button>
        </div>
      )}

      <Card className="saas-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-bold text-white">Compose Campaign</CardTitle>
              <CardDescription>
                Sending via your saved SMTP account ({user?.email})
              </CardDescription>
            </div>

            {/* Quick Templates */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground mr-1 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-indigo-400" />
                Templates:
              </span>
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.name}
                  type="button"
                  onClick={() => {
                    setSubject(tpl.subject);
                    setMessage(tpl.message);
                  }}
                  className="text-[11px] rounded-full border border-white/[0.08] bg-white/[0.03] hover:bg-indigo-500/15 hover:border-indigo-400/30 hover:text-indigo-200 px-2.5 py-1 transition-colors"
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>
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
                className="bg-white/[0.03] border-white/[0.08]"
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
                className="bg-white/[0.03] border-white/[0.08]"
                required
              />
            </div>

            {/* Recipients Source Switcher */}
            <div className="space-y-3 pt-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Recipients
                </Label>
                <div className="grid grid-cols-2 sm:inline-flex rounded-xl border border-white/[0.08] bg-white/[0.03] p-1 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setInputMode("csv")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                      inputMode === "csv"
                        ? "bg-primary/20 text-white border border-primary/30"
                        : "text-muted-foreground hover:text-white"
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputMode("paste")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                      inputMode === "paste"
                        ? "bg-primary/20 text-white border border-primary/30"
                        : "text-muted-foreground hover:text-white"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Paste Emails
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  {inputMode === "csv" ? (
                    <label className="flex items-center justify-between gap-2 h-10 rounded-md border border-dashed border-white/[0.15] hover:border-primary/50 bg-white/[0.02] px-3 cursor-pointer transition-colors">
                      <div className="flex items-center gap-2 min-w-0">
                        <Upload className="h-4 w-4 text-muted-foreground shrink-0" />
                        <span className="text-xs text-muted-foreground truncate">
                          {fileName
                            ? `${fileName} (${csvEmails.length} unique emails)`
                            : "Upload recipients .csv (quotes & duplicates cleaned automatically)"}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-indigo-400 shrink-0">Browse</span>
                      <input type="file" accept=".csv,.txt" onChange={handleCSV} className="hidden" />
                    </label>
                  ) : (
                    <Textarea
                      rows={3}
                      placeholder="Paste or type emails separated by commas or new lines..."
                      value={pastedText}
                      onChange={(e) => setPastedText(e.target.value)}
                      className="bg-white/[0.03] border-white/[0.08] text-xs"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="delay" className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Delay (Min 10s)
                  </Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="delay"
                      type="number"
                      min={10}
                      max={120}
                      value={delay}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setDelay(val < 10 ? 10 : Math.min(val, 120));
                      }}
                      onBlur={() => setDelay((prev) => Math.min(Math.max(Number(prev) || 10, 10), 120))}
                      className="pl-9 bg-white/[0.03] border-white/[0.08]"
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    10–120s (+0–3s random jitter) · Max 100/batch
                  </p>
                </div>
              </div>

              {/* Preview Chips */}
              {activeEmails.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeEmails.slice(0, 8).map((addr) => (
                    <span
                      key={addr}
                      className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-white/85"
                    >
                      {addr}
                      {inputMode === "csv" && (
                        <button
                          type="button"
                          onClick={() => removeCsvEmail(addr)}
                          className="text-muted-foreground hover:text-red-400"
                          aria-label={`Remove ${addr}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </span>
                  ))}
                  {activeEmails.length > 8 && (
                    <span className="rounded-full bg-indigo-500/15 text-indigo-300 px-2.5 py-0.5 text-[11px] font-medium">
                      +{activeEmails.length - 8} more
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/[0.06]">
              <div className="text-xs text-muted-foreground space-x-3">
                <span>
                  Recipients: <strong className="text-white">{activeEmails.length}</strong>
                </span>
                {activeEmails.length > 1 && (
                  <span>
                    Est. time: <strong className="text-indigo-300">{estLabel}</strong>
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={testingSmtp || !deliveryReady}
                  onClick={handleTestEmail}
                  className="w-full sm:w-auto border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] gap-2"
                >
                  {testingSmtp ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <FlaskConical className="h-4 w-4" />
                      Send Test to Myself
                    </>
                  )}
                </Button>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2 px-6"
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
            </div>
          </form>
        </CardContent>
      </Card>

      {report && (
        <Card className="saas-card">
          <CardHeader>
            <CardTitle className="text-base font-bold text-white">Delivery Report</CardTitle>
            <CardDescription className="text-xs">
              Per-recipient send status for this campaign
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                <div className="text-xs text-muted-foreground">Total</div>
                <div className="text-2xl font-extrabold text-white mt-1">{report.total}</div>
              </div>
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                <div className="flex items-center gap-1.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Sent
                </div>
                <div className="text-2xl font-extrabold text-emerald-300 mt-1">
                  {report.sent}
                </div>
              </div>
              <div className="rounded-xl border border-red-500/25 bg-red-500/10 p-4">
                <div className="flex items-center gap-1.5 text-xs text-red-300">
                  <XCircle className="h-3.5 w-3.5" />
                  Failed
                </div>
                <div className="text-2xl font-extrabold text-red-300 mt-1">
                  {report.failed}
                </div>
              </div>
            </div>

            {Array.isArray(report.details) && report.details.length > 0 && (
              <div className="rounded-xl border border-white/[0.08] divide-y divide-white/[0.06] max-h-64 overflow-auto">
                {report.details.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-4 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-white/95 break-all">{item.email}</div>
                      {item.error && (
                        <div className="text-[11px] text-red-300/90 mt-0.5">{item.error}</div>
                      )}
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        item.status === "sent"
                          ? "self-start sm:self-auto bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                          : "self-start sm:self-auto bg-red-500/10 text-red-300 border-red-500/30"
                      }
                    >
                      {item.status === "sent" ? "Sent" : "Failed"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
