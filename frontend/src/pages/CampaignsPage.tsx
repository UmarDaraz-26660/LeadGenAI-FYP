import React, { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

const API = "http://localhost:5000/api";

export default function CampaignsPage() {
  const { user, isAuthenticated, isLoading } = useAuth0();

  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // 🔥 FETCH CAMPAIGNS
  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const fetchCampaigns = async () => {
      try {
        const res = await fetch(`${API}/campaigns/${user.email}`);
        const data = await res.json();

        setCampaigns(data);
      } catch (err) {
        console.error("Failed to load campaigns", err);
      } finally {
        setLoadingData(false);
      }
    };

    fetchCampaigns();
  }, [user, isAuthenticated]);

  // ⏳ LOADING
  if (isLoading || loadingData) {
    return <div className="p-6">Loading campaigns...</div>;
  }

  if (!isAuthenticated) {
    return <div className="p-6">Please login first</div>;
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">My Campaigns</h1>

      {/* EMPTY STATE */}
      {campaigns.length === 0 && (
        <div className="text-gray-500">
          No campaigns found. Start your first campaign 🚀
        </div>
      )}

      {/* LIST */}
      {campaigns.map((c) => (
        <Card key={c.id} className="shadow-md">
          <CardHeader>
            <CardTitle className="flex justify-between">
              <span>{c.subject || "No Subject"}</span>
              <span className="text-sm text-gray-500">
                {new Date(c.created_at).toLocaleString()}
              </span>
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-2 text-sm">
            <p className="line-clamp-2 text-gray-600">
              {c.message}
            </p>

            <div className="flex gap-4 mt-3">
              <span>Total: {c.total_emails}</span>
              <span className="text-green-600">
                Sent: {c.sent}
              </span>
              <span className="text-red-600">
                Failed: {c.failed}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}