


// // for multiple accounts 


import React, { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const API = "http://localhost:5000/api";

export default function EmailSequencePage() {
  const { user, isAuthenticated, isLoading } = useAuth0();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [emails, setEmails] = useState<string[]>([]);
  const [delay, setDelay] = useState(10);

  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [smtpReady, setSmtpReady] = useState(false);
  const [checkingSMTP, setCheckingSMTP] = useState(true);

  // ✅ SAFE SMTP CHECK (NO FLICKER, NO ERROR)
  useEffect(() => {
    if (!isAuthenticated || isLoading || !user?.email) return;

    const checkSMTP = async () => {
      try {
        const res = await fetch(`${API}/email-settings/${user.email}`);

        // 🔥 Prevent HTML parsing crash
        const contentType = res.headers.get("content-type");

        if (!contentType || !contentType.includes("application/json")) {
          console.warn("Non-JSON response (likely 404)");
          setSmtpReady(false);
          return;
        }

        const data = await res.json();
        setSmtpReady(data.exists);

      } catch (err) {
        console.error("SMTP check failed:", err);
        setSmtpReady(false);
      } finally {
        setCheckingSMTP(false);
      }
    };

    checkSMTP();
  }, [user, isAuthenticated, isLoading]);

  // ================= CSV =================
  const handleCSV = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    const text = await file.text();

    const parsed = text
      .split(/\r?\n|,/)
      .map((e: string) => e.trim())
      .filter((e: string) => e.includes("@"));

    setEmails(parsed);
  };

  // ================= SEND =================
  const handleSend = async () => {
    if (!smtpReady) {
      alert("⚠️ Please configure SMTP in Settings first");
      return;
    }

    if (!emails.length) {
      alert("Upload CSV first");
      return;
    }

    setLoading(true);
    setReport(null);

    try {
      const res = await fetch(`${API}/send-sequence`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_email: user?.email, // ✅ direct Auth0 email
          subject,
          message,
          emails,
          delay,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Error sending emails");
      } else {
        setReport(data.report);
      }

    } catch (err) {
      console.error(err);
      alert("Server error");
    }

    setLoading(false);
  };

  // ================= LOADING STATES =================
  if (isLoading || checkingSMTP) {
    return <div className="p-6">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <div className="p-6">Please login</div>;
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">

      {/* USER INFO */}
      <p className="text-sm text-gray-500">
        Sending as: {user?.email}
      </p>

      {/* SMTP WARNING */}
      {!smtpReady && (
        <div className="bg-red-100 text-red-700 p-3 rounded">
          ⚠️ SMTP not configured. Go to Settings first.
        </div>
      )}

      {/* FORM */}
      <Card>
        <CardHeader>
          <CardTitle>Email Campaign</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <Input
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />

          <textarea
            className="w-full border p-2 rounded"
            rows={5}
            placeholder="Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <Input
            type="number"
            placeholder="Delay (seconds)"
            value={delay}
            onChange={(e) => setDelay(Number(e.target.value))}
          />

          <input type="file" accept=".csv" onChange={handleCSV} />

          <p className="text-sm text-gray-500">
            Emails loaded: {emails.length}
          </p>

          <Button onClick={handleSend} disabled={loading}>
            {loading ? "Sending..." : "Start Campaign"}
          </Button>
        </CardContent>
      </Card>

      {/* REPORT */}
      {report && (
        <Card>
          <CardHeader>
            <CardTitle>Report</CardTitle>
          </CardHeader>

          <CardContent>
            <p>Total: {report.total}</p>
            <p className="text-green-600">Sent: {report.sent}</p>
            <p className="text-red-600">Failed: {report.failed}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}