import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield } from "lucide-react";

const PrivacyPolicy = () => {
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
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Privacy Policy
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Last updated: December 27, 2026
              </p>
            </div>
          </div>
        </div>

        <div className="saas-card p-6 sm:p-8 space-y-7 text-sm leading-relaxed text-white/85">
          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">1. Introduction</h2>
            <p className="text-muted-foreground">
              Welcome to LeadGen AI. We respect your privacy and are committed to protecting your
              personal information. This Privacy Policy explains how we collect, use, store, and
              safeguard data when you use our B2B lead generation, email validation, and outreach
              platform at{" "}
              <a
                href="https://lead-gen-ai-fyp.vercel.app"
                className="text-indigo-400 hover:underline"
              >
                lead-gen-ai-fyp.vercel.app
              </a>
              .
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">2. Information We Collect</h2>
            <ul className="list-disc list-inside space-y-1.5 text-muted-foreground">
              <li>
                <strong className="text-white/90">Account Information:</strong> Your name, email
                address, and profile picture provided when signing in through Auth0.
              </li>
              <li>
                <strong className="text-white/90">Workspace Data:</strong> Leads you scrape,
                email validation summaries, campaign subjects/messages, delivery counts, and
                hashtag search logs stored under your account.
              </li>
              <li>
                <strong className="text-white/90">Email Sending Credentials:</strong> If you
                connect Gmail via Google OAuth or enter custom SMTP credentials, tokens and app
                passwords are encrypted at rest using AES-256-GCM.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">
              3. Google API &amp; Gmail Data Usage
            </h2>
            <p className="text-muted-foreground">
              LeadGen AI requests access to your Gmail account only when you explicitly click{" "}
              <strong className="text-white/90">Connect Gmail Account</strong> in Settings. We
              request the following minimal OAuth scopes:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-muted-foreground">
              <li>
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-indigo-300">
                  gmail.send
                </code>{" "}
                — Used solely to send the email outreach campaigns and test messages that you
                explicitly compose and initiate inside LeadGen AI.
              </li>
              <li>
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-indigo-300">
                  userinfo.email
                </code>{" "}
                — Used solely to identify and display which Gmail address is connected to your
                workspace.
              </li>
            </ul>
            <p className="text-muted-foreground">
              We <strong className="text-white/90">do not</strong> read, scan, download, sell, or
              share your inbox messages, contacts, or Google user data with third parties or use
              them for advertising.
            </p>
            <p className="text-muted-foreground">
              LeadGen AI&apos;s use and transfer to any other app of information received from
              Google APIs will adhere to the{" "}
              <a
                href="https://developers.google.com/terms/api-services-user-data-policy"
                target="_blank"
                rel="noreferrer"
                className="text-indigo-400 hover:underline"
              >
                Google API Services User Data Policy
              </a>
              , including the Limited Use requirements.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">4. How We Protect Your Data</h2>
            <p className="text-muted-foreground">
              All communication between your browser, our backend API, and our PostgreSQL database
              is transmitted over encrypted HTTPS/TLS connections. Sensitive credentials (such as
              SMTP passwords and Google OAuth refresh tokens) are encrypted using AES-256-GCM
              before being stored.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">5. Revoking Access &amp; Deletion</h2>
            <p className="text-muted-foreground">
              You can disconnect your Gmail account at any time from{" "}
              <strong className="text-white/90">Settings → Disconnect Gmail</strong>, which
              immediately deletes your stored OAuth tokens from our database. You may also revoke
              access from your{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noreferrer"
                className="text-indigo-400 hover:underline"
              >
                Google Account Permissions
              </a>{" "}
              page.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-white">6. Contact Us</h2>
            <p className="text-muted-foreground">
              If you have any questions about this Privacy Policy or want to request deletion of
              your account data, please contact us at{" "}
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

export default PrivacyPolicy;
