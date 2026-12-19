import { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Skeleton } from "@/components/ui/skeleton";
import LeadsTable from "@/components/LeadsTable";

const API = "http://localhost:5000/api";

const ExportPage = () => {
  const { user, isAuthenticated, isLoading } = useAuth0();

  const [leads, setLeads] = useState<any[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user?.email) return;

    const fetchLeads = async () => {
      try {
        const res = await fetch(`${API}/leads/${user.email}`);
        const data = await res.json();
        setLeads(data.leads || []);
      } catch (err) {
        console.log("Failed to load leads");
      } finally {
        setLoadingLeads(false);
      }
    };

    fetchLeads();
  }, [user, isAuthenticated]);

  if (isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading...</div>;
  if (!isAuthenticated) return <div className="p-6 text-sm text-muted-foreground">Please login first.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Export Leads</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search, review, and export all of your saved leads to CSV.
        </p>
      </div>

      {loadingLeads ? (
        <div className="saas-card p-6 space-y-3">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : (
        <LeadsTable
          leads={leads.map((l) => ({
            id: l.id,
            companyName: l.company_name,
            email: l.company_email,
            website: l.website,
            phone: l.phone || "N/A",
          }))}
        />
      )}
    </div>
  );
};

export default ExportPage;
