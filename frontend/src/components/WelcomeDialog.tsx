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
      desc: "One-click sign-in in Settings — sends over HTTPS with no App Password.",
      accent: "text-emerald-400 bg-emerald-500/15 ring-emerald-500/25",
    },
    {
      icon: Search,
      title: "Scrape targeted B2B leads",
      desc: "Search Google Maps by industry & city to extract emails.",
      accent: "text-blue-400 bg-blue-500/15 ring-blue-500/25",
    },
    {
      icon: Send,
      title: "Verify & launch outreach",
      desc: "Clean lists with live MX checks and send paced sequences.",
      accent: "text-indigo-400 bg-indigo-500/15 ring-indigo-500/25",
    },
  ];

  return (
    <Dialog open={open} onOpenChange={(next) => !next && dismiss()}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-lg max-h-[88dvh] overflow-y-auto rounded-2xl border-white/[0.1] bg-card/95 backdrop-blur-xl text-white p-0 gap-0 shadow-[0_24px_80px_-20px_rgba(99,102,241,0.45)]">
        {/* Top Gradient Header */}
        <div className="relative px-4 pt-5 pb-4 sm:px-6 sm:pt-7 sm:pb-5 pr-11 bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent border-b border-white/[0.06]">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl hero-gradient flex items-center justify-center glow-effect mb-3 sm:mb-4">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
          </div>
          <DialogHeader className="text-left space-y-1">
            <DialogTitle className="text-xl sm:text-2xl font-extrabold tracking-tight text-white leading-snug break-words">
              Welcome to <span className="text-gradient">LeadGen AI</span>, {firstName}!
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Your outreach workspace is ready. Get started in under 2 minutes:
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* 3-Step Quick Start */}
        <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-2.5 sm:space-y-3">
          {steps.map((step, i) => (
            <div
              key={step.title}
              className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3 sm:p-3.5"
            >
              <div
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl ring-1 flex items-center justify-center shrink-0 mt-0.5 ${step.accent}`}
              >
                <step.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Step {i + 1}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
                  {step.title}
                </p>
                <p className="text-[11px] sm:text-xs text-muted-foreground leading-relaxed mt-0.5">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}

          <div className="flex items-center gap-2 pt-1 text-[11px] text-emerald-300/90">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>Tip: Customize your display name anytime in Settings.</span>
          </div>
        </div>

        {/* Actions */}
        <div className="px-4 pb-4 pt-2 sm:px-6 sm:pb-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={dismiss}
            className="h-10 border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] text-sm"
          >
            Explore Dashboard
          </Button>
          <Button
            type="button"
            onClick={handleGoToSettings}
            className="h-10 hero-gradient text-white border-0 glow-effect hover:opacity-95 gap-2 font-semibold text-sm"
          >
            Connect Gmail Now
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
