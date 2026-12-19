import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, CheckCircle2, XCircle, Mail, Calendar } from "lucide-react";

const API = "http://localhost:5000/api";

export default function CampaignsPage() {
  const { user, isAuthenticated, isLoading } = useAuth0();

  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const fetchCampaigns = async () => {
      try {
        const res = await fetch(`${API}/campaigns/${user.email}`);
        const data = await res.json();
        setCampaigns(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load campaigns", err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchCampaigns();
  }, [user, isAuthenticated]);

  if (isLoading || loadingData) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (!isAuthenticated) {
    return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">My Campaigns</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review past email sequences and track delivery performance.
          </p>
        </div>

        <Button
          asChild
          className="w-full sm:w-auto hero-gradient text-white border-0 shadow-sm hover:opacity-95 gap-2"
        >
          <Link to="/dashboard/sequences">
            <Send className="h-4 w-4" />
            New Campaign
          </Link>
        </Button>
      </div>

      {campaigns.length === 0 ? (
        <div className="saas-card border-dashed py-16 px-6 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3">
            <Mail className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold">No campaigns yet</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-5 max-w-sm">
            Launch your first automated email sequence to see delivery metrics here.
          </p>
          <Button asChild variant="outline">
            <Link to="/dashboard/sequences">Create First Campaign</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {campaigns.map((c) => {
            const total = Number(c.total_emails || 0);
            const sent = Number(c.sent || 0);
            const rate = total > 0 ? Math.round((sent / total) * 100) : 0;

            return (
              <Card key={c.id} className="saas-card-hover">
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <CardTitle className="text-base font-bold">
                      {c.subject || "Untitled Campaign"}
                    </CardTitle>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(c.created_at).toLocaleString()}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="line-clamp-2 text-sm text-muted-foreground">{c.message}</p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-border/60">
                    <Badge variant="secondary" className="gap-1.5 font-medium">
                      <Mail className="h-3 w-3" />
                      Total: {total}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="gap-1.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-medium"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      Sent: {sent}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="gap-1.5 bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30 font-medium"
                    >
                      <XCircle className="h-3 w-3" />
                      Failed: {c.failed}
                    </Badge>
                    <span className="w-full sm:w-auto sm:ml-auto text-xs font-semibold text-muted-foreground pt-1 sm:pt-0">
                      {rate}% delivery
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
