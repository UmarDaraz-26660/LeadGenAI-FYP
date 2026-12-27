import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useUserProfile } from "@/hooks/useUserProfile";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Sparkles, Mail, Search, Send, ArrowRight, CheckCircle2 } from "lucide-react";

const STORAGE_KEY_PREFIX = "leadgenai_onboarded_";

export function WelcomeDialog() {
  const { user, isAuthenticated } = useAuth0();
  const { firstName } = useUserProfile();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const storageKey = user?.email
    ? `${STORAGE_KEY_PREFIX}${user.email.toLowerCase()}`
    : "";

  useEffect(() => {
    if (!isAuthenticated || !storageKey) return;
    const seen = localStorage.getItem(storageKey);
    if (!seen) {
      const timer = setTimeout(() => setOpen(true), 450);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, storageKey]);

  const dismiss = () => {
    if (storageKey) {
      localStorage.setItem(storageKey, "true");
    }
    setOpen(false);
  };

  const handleGoToSettings = () => {
    dismiss();
    navigate("/dashboard/settings");
  };

  const steps = [
    {
      icon: Mail,
      title: "Connect your Gmail account",
      desc: "One-click Google sign-in in Settings — sends securely over HTTPS with no App Password needed.",
      accent: "text-emerald-400 bg-emerald-500/15 ring-emerald-500/25",
    },
    {
      icon: Search,
      title: "Scrape targeted B2B leads",
      desc: "Search Google Maps by industry & city to extract company details and contact emails.",
      accent: "text-blue-400 bg-blue-500/15 ring-blue-500/25",
    },
    {
      icon: Send,
      title: "Verify & launch outreach",
      desc: "Clean your email list with live DNS MX checks and send paced email sequences.",
      accent: "text-indigo-400 bg-indigo-500/15 ring-indigo-500/25",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(next) => !next && dismiss()}>
      <DialogContent className="sm:max-w-lg border-white/[0.1] bg-card/95 backdrop-blur-xl text-white p-0 overflow-hidden shadow-[0_24px_80px_-20px_rgba(99,102,241,0.45)]">
        {/* Top Gradient Header */}
        <div className="relative px-6 pt-7 pb-5 bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent border-b border-white/[0.06]">
          <div className="w-12 h-12 rounded-2xl hero-gradient flex items-center justify-center glow-effect mb-4">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <DialogHeader className="text-left space-y-1.5">
            <DialogTitle className="text-2xl font-extrabold tracking-tight text-white">
              Welcome to <span className="text-gradient">LeadGen AI</span>, {firstName}!
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
              Your B2B lead generation and outreach workspace is ready. Here&apos;s how to get
              started in under 2 minutes:
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* 3-Step Quick Start */}
        <div className="px-6 py-5 space-y-3">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3.5"
            >
              <div
                className={`w-9 h-9 rounded-xl ring-1 flex items-center justify-center shrink-0 mt-0.5 ${step.accent}`}
              >
                <step.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Step {i + 1}
                  </span>
                </div>
                <p className="text-sm font-semibold text-white">{step.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}

          <div className="flex items-center gap-2 pt-1 text-[11px] text-emerald-300/90">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>Tip: You can customize your display name anytime in Settings.</span>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={dismiss}
            className="border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08]"
          >
            Explore Dashboard
          </Button>
          <Button
            type="button"
            onClick={handleGoToSettings}
            className="hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2 font-semibold"
          >
            Connect Gmail Now
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
