import { useState } from "react";
import LeadScraperForm from "@/components/LeadScraperForm";
import LeadsTable from "@/components/LeadsTable";

const LeadScraperPage = () => {
  const [leads, setLeads] = useState<any[]>([]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold mb-2">Lead Scraper</h1>
        <p className="text-muted-foreground">
          Extract company data including emails, social media links, and contact information
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <LeadScraperForm onScrapComplete={setLeads} />
        </div>

        <div className="lg:col-span-2">
          <LeadsTable leads={leads} />
        </div>
      </div>
    </div>
  );
};

export default LeadScraperPage;
