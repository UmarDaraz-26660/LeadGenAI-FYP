import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { notifyProfileUpdated, useUserProfile } from "@/hooks/useUserProfile";
import {
  Server,
  KeyRound,
  Save,
  Pencil,
  CheckCircle2,
  User,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Sparkles,
  Mail,
  Unlink,
} from "lucide-react";

import { API_URL as API } from "@/lib/api";

export default function SettingsPage() {
  const { user, isAuthenticated, isLoading } = useAuth0();
  const { toast } = useToast();
  const { displayName, savedName } = useUserProfile();

  const [profileName, setProfileName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");

  const [loaded, setLoaded] = useState(false);
  const [editMode, setEditMode] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showGmailGuide, setShowGmailGuide] = useState(false);

  const [gmailConnected, setGmailConnected] = useState(false);
  const [gmailAddress, setGmailAddress] = useState("");
  const [disconnectingGmail, setDisconnectingGmail] = useState(false);

  const userEmail = user?.email || "";

  useEffect(() => {
    if (savedName) {
      setProfileName(savedName);
    } else if (displayName && displayName !== "there") {
      setProfileName(displayName);
    }
  }, [savedName, displayName]);

  useEffect(() => {
    if (!userEmail) return;

    const loadSMTP = async () => {
      try {
        const res = await fetch(`${API}/email-settings/${encodeURIComponent(userEmail)}`);
        const data = await res.json();

        if (data.exists && data.data) {
          const s = data.data;
          setSmtpHost(s.smtp_host || "");
          setSmtpPort(s.smtp_port || 587);
          setSmtpUser(s.smtp_user || "");
          setSmtpPass(s.smtp_pass || "");
          setLoaded(true);
          setEditMode(false);
        } else {
          setLoaded(false);
          setEditMode(true);
        }
      } catch (err) {
        console.error("Load SMTP error:", err);
      }
    };

    loadSMTP();

    const loadGmailStatus = async () => {
      try {
        const res = await fetch(`${API}/gmail/status/${encodeURIComponent(userEmail)}`);
        if (!res.ok) return;
        const data = await res.json();
        setGmailConnected(Boolean(data.connected));
        setGmailAddress(data.gmail_address || "");
      } catch (err) {
        console.error("Load Gmail status error:", err);
      }
    };

    loadGmailStatus();
  }, [userEmail]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const gmailState = params.get("gmail");
    if (!gmailState) return;

    if (gmailState === "connected") {
      const acc = params.get("account") || "";
      setGmailConnected(true);
      if (acc) setGmailAddress(acc);
      toast({
        title: "Gmail connected",
        description: acc
          ? `Connected ${acc} via Gmail API (HTTPS port 443).`
          : "Your Gmail account is now connected via Gmail API.",
      });
    } else if (gmailState === "error") {
      const reason = params.get("reason") || "authorization_failed";
      const friendlyMsg =
        reason === "missing_send_permission"
          ? "Please check the 'Send email on your behalf' box on Google's permission screen and try connecting again."
          : `Could not connect Gmail (${reason}).`;
      toast({
        title:
          reason === "missing_send_permission"
            ? "Gmail send permission required"
            : "Gmail connection failed",
        description: friendlyMsg,
        variant: "destructive",
      });
    }

    window.history.replaceState({}, document.title, window.location.pathname);
  }, [toast]);

  const handleConnectGmail = () => {
    if (!userEmail) return;
    window.location.href = `${API}/gmail/connect?email=${encodeURIComponent(
      userEmail
    )}&origin=${encodeURIComponent(window.location.origin)}`;
  };

  const handleDisconnectGmail = async () => {
    if (!userEmail) return;
    setDisconnectingGmail(true);
    try {
      const res = await fetch(`${API}/gmail/disconnect/${encodeURIComponent(userEmail)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setGmailConnected(false);
        setGmailAddress("");
        toast({
          title: "Gmail disconnected",
          description: "Your Gmail API connection was removed.",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "Failed to disconnect Gmail.",
        variant: "destructive",
      });
    } finally {
      setDisconnectingGmail(false);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail || !profileName.trim()) {
      toast({
        title: "Name required",
        description: "Please enter your display name.",
        variant: "destructive",
      });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch(`${API}/users/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          name: profileName.trim(),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast({
          title: "Failed to save name",
          description: err.error || "Could not update profile.",
          variant: "destructive",
        });
        return;
      }

      notifyProfileUpdated(userEmail, profileName.trim());
      toast({
        title: "Profile updated",
        description: `Your display name is now "${profileName.trim()}".`,
      });
    } catch {
      notifyProfileUpdated(userEmail, profileName.trim());
      toast({
        title: "Saved locally",
        description: "Backend unreachable, but your name was updated locally.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const saveSMTP = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!smtpHost || !smtpUser || !smtpPass) {
      toast({
        title: "Missing fields",
        description: "Please fill in SMTP host, username, and password.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API}/email-settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: userEmail,
          smtp_host: smtpHost,
          smtp_port: smtpPort,
          smtp_user: smtpUser,
          smtp_pass: smtpPass,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        toast({
          title: "Failed to save",
          description: err.error || "Could not save SMTP settings.",
          variant: "destructive",
        });
        return;
      }

      setLoaded(true);
      setEditMode(false);
      toast({
        title: "SMTP settings saved",
        description: "Your outreach email server is ready to use.",
      });
    } catch (err) {
      console.error(err);
      toast({
        title: "Server error",
        description: "Could not reach backend server.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading settings...</div>;
  if (!isAuthenticated) return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your profile name and SMTP server credentials for automated email sequences.
          </p>
        </div>

        {loaded && (
          <Badge
            variant="outline"
            className="gap-1.5 bg-emerald-500/10 text-emerald-300 border-emerald-500/30 self-start sm:self-auto"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            SMTP Configured
          </Badge>
        )}
      </div>

      {/* Profile Display Name Card */}
      <Card className="saas-card">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/25 flex items-center justify-center">
              <User className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-white">Profile Settings</CardTitle>
              <CardDescription className="text-xs">
                Set the name shown on your dashboard and sidebar
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={saveProfile} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="displayName" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Display Name
              </Label>
              <Input
                id="displayName"
                placeholder="e.g. Umar Daraz"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="bg-white/[0.03] border-white/[0.08]"
                required
              />
            </div>
            <div className="sm:self-end">
              <Button
                type="submit"
                disabled={savingProfile}
                className="w-full sm:w-auto hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2 h-10 px-5"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? "Saving..." : "Save Name"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Connect Gmail (HTTPS API — Recommended) */}
      <Card className="saas-card border-indigo-400/25">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25 flex items-center justify-center shrink-0">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-base font-bold text-white">
                    Gmail API (HTTPS)
                  </CardTitle>
                  <Badge className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                    Recommended
                  </Badge>
                </div>
                <CardDescription className="text-xs mt-0.5">
                  Sends over HTTPS (port 443) — works on Render, campus Wi-Fi, and needs no App Password.
                </CardDescription>
              </div>
            </div>

            {gmailConnected && (
              <Badge
                variant="outline"
                className="gap-1.5 bg-emerald-500/10 text-emerald-300 border-emerald-500/30 self-start sm:self-auto"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Connected
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {gmailConnected ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Sending emails from</p>
                <p className="text-sm font-semibold text-white truncate">{gmailAddress || userEmail}</p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disconnectingGmail}
                onClick={handleDisconnectGmail}
                className="w-full sm:w-auto gap-1.5 border-white/[0.1] bg-white/[0.03] hover:bg-red-500/15 hover:text-red-300"
              >
                <Unlink className="h-3.5 w-3.5" />
                {disconnectingGmail ? "Disconnecting..." : "Disconnect Gmail"}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  One-click Google sign-in to send outreach sequences directly from your Gmail inbox over port 443.
                </p>
                <p className="text-[11px] text-amber-300/90">
                  Important: On Google&apos;s permission screen, check the &ldquo;Send email on your behalf&rdquo; box before clicking Continue.
                </p>
              </div>
              <Button
                type="button"
                onClick={handleConnectGmail}
                className="w-full sm:w-auto hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2 shrink-0"
              >
                <Mail className="h-4 w-4" />
                Connect Gmail Account
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* SMTP Configuration Card */}
      <Card className="saas-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary/15 text-indigo-400 ring-1 ring-primary/25 flex items-center justify-center shrink-0">
                <Server className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-base font-bold text-white">SMTP Server Configuration</CardTitle>
                <CardDescription className="text-xs">Account: {userEmail}</CardDescription>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {editMode && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSmtpHost("smtp.gmail.com");
                    setSmtpPort(587);
                    if (!smtpUser && userEmail) setSmtpUser(userEmail);
                    toast({
                      title: "Gmail defaults applied",
                      description: "Now paste your 16-character Gmail App Password and save.",
                    });
                  }}
                  className="h-8 text-xs gap-1.5 border-indigo-400/30 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20 hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Use Gmail Defaults
                </Button>
              )}

              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setShowGmailGuide((prev) => !prev)}
                className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-white hover:bg-white/[0.06]"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Gmail Setup Guide
                {showGmailGuide ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {showGmailGuide && (
            <div className="rounded-xl border border-indigo-400/20 bg-indigo-500/[0.07] p-4 space-y-3 text-xs">
              <div className="font-semibold text-white">
                How to configure Gmail SMTP (takes ~2 minutes)
              </div>
              <p className="text-muted-foreground">
                Google requires a 16-character <strong className="text-white">App Password</strong> instead of your normal Gmail login password:
              </p>
              <ol className="space-y-2 list-decimal list-inside text-white/85">
                <li>
                  Turn on <strong className="text-white">2-Step Verification</strong> in{" "}
                  <a
                    href="https://myaccount.google.com/security"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-300 hover:underline font-medium"
                  >
                    Google Account Security
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  .
                </li>
                <li>
                  Open{" "}
                  <a
                    href="https://myaccount.google.com/apppasswords"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-300 hover:underline font-medium"
                  >
                    Google App Passwords
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  , enter <code className="rounded bg-white/10 px-1.5 py-0.5 text-white">LeadGen AI</code>, and click <strong className="text-white">Create</strong>.
                </li>
                <li>
                  Click <strong className="text-white">Use Gmail Defaults</strong> above (<code className="rounded bg-white/10 px-1.5 py-0.5 text-white">smtp.gmail.com</code>, port <code className="rounded bg-white/10 px-1.5 py-0.5 text-white">587</code>), paste the 16-character App Password, and save.
                </li>
                <li>
                  Open <strong className="text-white">Email Sequences</strong> and click <strong className="text-white">Send Test to Myself</strong> to confirm delivery.
                </li>
              </ol>
            </div>
          )}

          <form onSubmit={saveSMTP} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Account Email
              </Label>
              <Input value={userEmail} disabled className="bg-muted/50" />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-2">
                <Label htmlFor="smtpHost" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  SMTP Host
                </Label>
                <Input
                  id="smtpHost"
                  placeholder="smtp.gmail.com"
                  value={smtpHost}
                  disabled={!editMode}
                  onChange={(e) => setSmtpHost(e.target.value)}
                  className="bg-white/[0.03] border-white/[0.08]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="smtpPort" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Port
                </Label>
                <Input
                  id="smtpPort"
                  type="number"
                  placeholder="587"
                  value={smtpPort}
                  disabled={!editMode}
                  onChange={(e) => setSmtpPort(Number(e.target.value))}
                  className="bg-white/[0.03] border-white/[0.08]"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="smtpUser" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  SMTP Username
                </Label>
                <Input
                  id="smtpUser"
                  placeholder="you@gmail.com"
                  value={smtpUser}
                  disabled={!editMode}
                  onChange={(e) => setSmtpUser(e.target.value)}
                  className="bg-white/[0.03] border-white/[0.08]"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="smtpPass" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  App Password
                </Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="smtpPass"
                    type="password"
                    placeholder="••••••••••••••••"
                    value={smtpPass}
                    disabled={!editMode}
                    onChange={(e) => setSmtpPass(e.target.value)}
                    className="pl-9 bg-white/[0.03] border-white/[0.08]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-3 border-t border-white/[0.06]">
              {editMode && (
                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full sm:w-auto hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : loaded ? "Update SMTP" : "Save SMTP"}
                </Button>
              )}

              {loaded && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditMode(!editMode)}
                  className="w-full sm:w-auto gap-2 border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {editMode ? "Cancel" : "Edit Settings"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
