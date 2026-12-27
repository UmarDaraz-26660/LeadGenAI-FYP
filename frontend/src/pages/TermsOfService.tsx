import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText } from "lucide-react";

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto max-w-4xl px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        <div className="space-y-4">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="gap-1.5 text-muted-foreground hover:text-white -ml-2"
          >
            <Link to="/">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/25 flex items-center justify-center shrink-0">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Terms of Service
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Last updated: December 27, 2026
              </p>
            </div>
          </div>
        </div>

        <div className="saas-card p-6 sm:p-8 space-y-7 text-sm leading-relaxed text-white/85">
          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground">
              By accessing or using LeadGen AI (
              <a
                href="https://lead-gen-ai-fyp.vercel.app"
                className="text-indigo-400 hover:underline"
              >
                lead-gen-ai-fyp.vercel.app
              </a>
              ), you agree to be bound by these Terms of Service and our{" "}
              <Link to="/privacy" className="text-indigo-400 hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">2. Description of Service</h2>
            <p className="text-muted-foreground">
              LeadGen AI provides B2B lead discovery, email syntax and DNS MX validation, hashtag
              generation, activity reporting, and user-initiated email outreach tools via connected
              Gmail or SMTP accounts.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">3. Responsible Use &amp; Anti-Spam</h2>
            <p className="text-muted-foreground">You agree to use LeadGen AI lawfully and not to:</p>
            <ul className="list-disc list-inside space-y-1.5 text-muted-foreground">
              <li>Send unsolicited spam, phishing, malware, or deceptive emails.</li>
              <li>
                Violate applicable email marketing laws (such as CAN-SPAM, GDPR, or local data
                protection regulations).
              </li>
              <li>Bypass built-in rate limiting, batch caps, or minimum sending delays.</li>
              <li>Abuse, disrupt, or attempt unauthorized access to the platform or its APIs.</li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">4. Accounts &amp; Connected Services</h2>
            <p className="text-muted-foreground">
              You are responsible for maintaining the security of your account and for all emails
              sent through your connected Gmail or SMTP account. You can disconnect your Gmail
              account at any time from the Settings page.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">5. Service Availability</h2>
            <p className="text-muted-foreground">
              LeadGen AI is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without
              warranties of any kind. We may update, improve, or temporarily suspend features for
              maintenance or to comply with third-party provider policies.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">6. Contact</h2>
            <p className="text-muted-foreground">
              For questions about these Terms of Service, contact us at{" "}
              <a
                href="mailto:umar26660@gmail.com"
                className="text-indigo-400 hover:underline"
              >
                umar26660@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

export default TermsOfService;
