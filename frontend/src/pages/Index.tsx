import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Search,
  Mail,
  FileDown,
  BarChart3,
  ShieldCheck,
  Hash,
  Sparkles,
  ArrowRight,
  Check,
  Zap,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import robotWorkspace from "@/assets/robot-workspace.png";

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loginWithRedirect } = useAuth0();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      loginWithRedirect();
    }
  };

  const features = [
    {
      icon: Search,
      title: "Google Maps Lead Scraper",
      description:
        "Extract targeted B2B leads by category and location and crawl company websites for clean contact emails.",
      color: "text-blue-400 bg-blue-500/15 ring-1 ring-blue-500/25",
    },
    {
      icon: ShieldCheck,
      title: "Single & Bulk Email Validator",
      description:
        "Verify email syntax, filter disposable providers, and check live DNS MX records before you send.",
      color: "text-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-500/25",
    },
    {
      icon: Mail,
      title: "Automated Email Sequences",
      description:
        "Connect your own SMTP server and send throttled, personalized outreach campaigns with full delivery logs.",
      color: "text-indigo-400 bg-indigo-500/15 ring-1 ring-indigo-500/25",
    },
    {
      icon: Hash,
      title: "Trending Hashtag Generator",
      description:
        "Discover real-time trending hashtags powered by Google Trends to boost reach across social campaigns.",
      color: "text-purple-400 bg-purple-500/15 ring-1 ring-purple-500/25",
    },
    {
      icon: BarChart3,
      title: "Live Analytics Dashboard",
      description:
        "Monitor scraped leads, validation totals, campaign delivery rates, and recent workspace activity in one view.",
      color: "text-amber-400 bg-amber-500/15 ring-1 ring-amber-500/25",
    },
    {
      icon: FileDown,
      title: "One-Click CSV Export",
      description:
        "Download clean, structured lead lists as CSV files ready for HubSpot, Salesforce, or spreadsheets.",
      color: "text-rose-400 bg-rose-500/15 ring-1 ring-rose-500/25",
    },
  ];

  const steps = [
    {
      number: "01",
      title: "Define Your Target",
      description: "Choose your industry category and target location to discover high-intent local businesses.",
    },
    {
      number: "02",
      title: "Scrape & Verify",
      description: "Automatically extract company emails and run MX + disposable checks so every address is clean.",
    },
    {
      number: "03",
      title: "Launch & Convert",
      description: "Send paced email sequences through your SMTP and track campaign performance in real time.",
    },
  ];

  const freeFeatures = [
    "50 scraped leads per month",
    "100 email sends per month",
    "Single & bulk email validator",
    "CSV lead export",
    "Community support",
  ];

  const proFeatures = [
    "5,000 scraped leads per month",
    "10,000 email sends per month",
    "Automated SMTP email sequences",
    "Google Trends hashtag generator",
    "Full analytics dashboard & priority support",
  ];

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-clip">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/[0.06] bg-grid-pattern">
        <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[320px] sm:h-[420px] w-[90vw] max-w-[720px] rounded-full hero-gradient opacity-20 blur-[120px] animate-pulse-slow" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 sm:h-80 sm:w-80 rounded-full bg-cyan-500/10 blur-[100px]" />

        <div className="container mx-auto px-4 sm:px-6 py-14 sm:py-20 md:py-28 relative z-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 sm:space-y-7 animate-slide-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-medium text-indigo-300 shadow-[0_0_24px_-6px_rgba(99,102,241,0.6)]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>AI-Powered B2B Lead Generation &amp; Outreach</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
                Find, Verify &amp; Convert Leads{" "}
                <span className="text-gradient">Effortlessly</span>
              </h1>

              <p className="text-base sm:text-xl text-muted-foreground max-w-2xl leading-relaxed">
                Scrape targeted Google Maps businesses, validate emails in bulk, and run automated
                SMTP outreach campaigns — all from one sleek dark workspace.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <Button
                  size="lg"
                  onClick={handleGetStarted}
                  className="w-full sm:w-auto hero-gradient text-white border-0 h-12 px-7 text-base font-semibold glow-effect hover:opacity-95 transition-all gap-2 rounded-xl"
                >
                  {isAuthenticated ? "Open Dashboard" : "Get Started Free"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="w-full sm:w-auto h-12 px-7 text-base font-medium border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08] rounded-xl"
                >
                  <a href="#how-it-works">See How It Works</a>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-6 pt-6 sm:pt-8 border-t border-white/[0.08] max-w-lg">
                <div>
                  <div className="text-xl sm:text-3xl font-extrabold text-gradient">10K+</div>
                  <div className="text-[11px] sm:text-sm text-muted-foreground mt-0.5">Active Users</div>
                </div>
                <div>
                  <div className="text-xl sm:text-3xl font-extrabold text-gradient">1M+</div>
                  <div className="text-[11px] sm:text-sm text-muted-foreground mt-0.5">Leads Scraped</div>
                </div>
                <div>
                  <div className="text-xl sm:text-3xl font-extrabold text-gradient">98%</div>
                  <div className="text-[11px] sm:text-sm text-muted-foreground mt-0.5">MX Accuracy</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative animate-fade-in">
              <div className="absolute -inset-4 hero-gradient opacity-25 blur-3xl rounded-3xl" />
              <div className="relative rounded-2xl border border-white/[0.1] bg-card/85 p-3 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] backdrop-blur-xl animate-float">
                <img
                  src={robotWorkspace}
                  alt="AI robot working on lead generation"
                  className="w-full rounded-xl object-cover ring-1 ring-white/[0.06]"
                />
                <div className="mt-3 flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3.5 py-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-medium text-white">Live Pipeline Active</span>
                  </div>
                  <span className="text-muted-foreground">Scraper · Validator · SMTP</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-24 border-b border-white/[0.06] relative">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300 mb-4">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Everything You Need to Scale Outreach
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Purpose-built tools to go from raw business discovery to verified inbox delivery.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="saas-card-hover group">
                <CardHeader className="pb-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-105 ${feature.color}`}
                  >
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block rounded-full border border-purple-400/25 bg-purple-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-purple-300 mb-4">
              Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">How It Works</h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Go from target niche to live outreach campaign in three streamlined steps.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative max-w-5xl mx-auto">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="saas-card-hover p-7 h-full flex flex-col items-center text-center">
                  <div className="w-14 h-14 rounded-2xl hero-gradient text-white flex items-center justify-center text-xl font-extrabold glow-effect mb-5">
                    {step.number}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2.5">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 sm:py-24 border-y border-white/[0.06] bg-white/[0.015]">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="inline-block rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-300 mb-4">
              Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Start free and upgrade whenever your outreach volume grows.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
            <Card className="saas-card flex flex-col justify-between p-2">
              <CardHeader>
                <CardTitle className="text-xl text-white">Starter</CardTitle>
                <CardDescription>Perfect for testing lead discovery</CardDescription>
                <div className="pt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white">$0</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 flex-1 flex flex-col justify-between">
                <ul className="space-y-3 text-sm">
                  {freeFeatures.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-white/85">
                      <span className="w-5 h-5 rounded-full bg-white/[0.08] text-indigo-300 flex items-center justify-center shrink-0">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  variant="outline"
                  className="w-full h-11 font-medium border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.08]"
                  onClick={handleGetStarted}
                >
                  Start Free
                </Button>
              </CardContent>
            </Card>

            <Card className="relative saas-card border-primary/50 shadow-[0_0_50px_-15px_rgba(99,102,241,0.45)] flex flex-col justify-between p-2">
              <div className="absolute -top-3.5 right-6 hero-gradient text-white px-3.5 py-1 rounded-full text-xs font-semibold shadow-md">
                Most Popular
              </div>
              <CardHeader>
                <CardTitle className="text-xl text-white">Professional</CardTitle>
                <CardDescription>For teams scaling outbound growth</CardDescription>
                <div className="pt-4 space-y-1.5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-bold text-muted-foreground/70 line-through decoration-rose-400/80 decoration-2">
                      $50
                    </span>
                    <span className="text-4xl font-extrabold text-gradient">Free</span>
                    <span className="text-sm text-muted-foreground">/month</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    Free for a limited time
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 flex-1 flex flex-col justify-between">
                <ul className="space-y-3 text-sm">
                  {proFeatures.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-white/90">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full h-11 hero-gradient text-white border-0 font-semibold glow-effect hover:opacity-95"
                  onClick={handleGetStarted}
                >
                  Claim Free Access
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="relative rounded-2xl sm:rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-indigo-600/30 via-purple-600/25 to-cyan-600/20 backdrop-blur-xl text-white overflow-hidden shadow-[0_20px_70px_-20px_rgba(99,102,241,0.45)] px-5 sm:px-8 py-12 sm:py-20 text-center">
            <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 hero-gradient opacity-25 rounded-full blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <div className="w-12 h-12 rounded-2xl hero-gradient flex items-center justify-center mx-auto glow-effect">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                Ready to Supercharge Your Pipeline?
              </h2>
              <p className="text-base sm:text-lg text-white/75 leading-relaxed">
                Start scraping verified business leads and launching automated email campaigns in
                minutes.
              </p>
              <div className="pt-2">
                <Button
                  size="lg"
                  onClick={handleGetStarted}
                  className="bg-white text-slate-950 hover:bg-white/90 h-12 px-8 text-base font-semibold shadow-xl gap-2 rounded-xl"
                >
                  {isAuthenticated ? "Go to Dashboard" : "Start Free Trial"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] bg-black/20">
        <div className="container mx-auto px-4 sm:px-6 py-12">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg hero-gradient flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold text-lg text-white">LeadGen AI</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                AI-powered B2B lead generation, email validation, and automated outreach platform.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-sm text-white mb-3">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">Workflow</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm text-white mb-3">Workspace</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><button onClick={() => navigate("/dashboard")} className="hover:text-white transition-colors">Dashboard</button></li>
                <li><button onClick={() => navigate("/dashboard/scraper")} className="hover:text-white transition-colors">Lead Scraper</button></li>
                <li><button onClick={() => navigate("/dashboard/EmailValidator")} className="hover:text-white transition-colors">Email Validator</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm text-white mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/[0.06] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <p>&copy; 2026 LeadGen AI. All rights reserved.</p>
            <p>Built with React, TypeScript, Express &amp; PostgreSQL</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
