import { useState } from "react";
import LeadScraperForm from "@/components/LeadScraperForm";
import LeadsTable from "@/components/LeadsTable";

const LeadScraperPage = () => {
  const [leads, setLeads] = useState<any[]>([]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Lead Scraper</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Discover Google Maps businesses by industry &amp; location and extract verified contact emails.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-4">
          <LeadScraperForm onScrapComplete={setLeads} />
        </div>

        <div className="lg:col-span-8">
          <LeadsTable leads={leads} />
        </div>
      </div>
    </div>
  );
};

export default LeadScraperPage;
