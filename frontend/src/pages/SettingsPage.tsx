import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { notifyProfileUpdated, useUserProfile } from "@/hooks/useUserProfile";
import { Server, KeyRound, Save, Pencil, CheckCircle2, User } from "lucide-react";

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
  }, [userEmail]);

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

      {/* SMTP Configuration Card */}
      <Card className="saas-card">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/15 text-indigo-400 ring-1 ring-primary/25 flex items-center justify-center">
              <Server className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-white">SMTP Server Configuration</CardTitle>
              <CardDescription className="text-xs">Account: {userEmail}</CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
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
