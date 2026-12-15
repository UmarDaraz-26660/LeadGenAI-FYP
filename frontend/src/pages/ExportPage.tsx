// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Download, FileSpreadsheet, Mail, Database } from "lucide-react";
// import LeadsTable from "@/components/LeadsTable";
// import { useToast } from "@/hooks/use-toast";

// const ExportPage = () => {
//   const { toast } = useToast();

//   const handleExport = (format: string) => {
//     toast({
//       title: "Export Started",
//       description: `Your leads are being exported to ${format} format.`,
//     });
//   };

//   return (
//     <div className="space-y-8 animate-fade-in">
//       <div>
//         <h1 className="text-3xl font-bold mb-2">Export Leads</h1>
//         <p className="text-muted-foreground">Download your leads in various formats</p>
//       </div>

//       <div className="grid gap-6 md:grid-cols-3">
//         <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer group" onClick={() => handleExport("CSV")}>
//           <CardHeader>
//             <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
//               <FileSpreadsheet className="h-6 w-6 text-primary" />
//             </div>
//             <CardTitle>Export to CSV</CardTitle>
//             <CardDescription>Download all leads as a CSV file</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <Button variant="outline" className="w-full">
//               <Download className="h-4 w-4 mr-2" />
//               Download CSV
//             </Button>
//           </CardContent>
//         </Card>

//         <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer group" onClick={() => handleExport("Excel")}>
//           <CardHeader>
//             <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-3 group-hover:bg-accent/20 transition-colors">
//               <Database className="h-6 w-6 text-accent" />
//             </div>
//             <CardTitle>Export to Excel</CardTitle>
//             <CardDescription>Download as Excel spreadsheet</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <Button variant="outline" className="w-full">
//               <Download className="h-4 w-4 mr-2" />
//               Download Excel
//             </Button>
//           </CardContent>
//         </Card>

//         <Card className="hover:shadow-lg transition-all hover:scale-105 cursor-pointer group" onClick={() => handleExport("Email List")}>
//           <CardHeader>
//             <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center mb-3 group-hover:bg-success/20 transition-colors">
//               <Mail className="h-6 w-6 text-success" />
//             </div>
//             <CardTitle>Email List</CardTitle>
//             <CardDescription>Export only email addresses</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <Button variant="outline" className="w-full">
//               <Download className="h-4 w-4 mr-2" />
//               Download Emails
//             </Button>
//           </CardContent>
//         </Card>
//       </div>

//       <Card>
//         <CardHeader>
//           <CardTitle>Preview Leads</CardTitle>
//           <CardDescription>Review your leads before exporting</CardDescription>
//         </CardHeader>
//         <CardContent>
//           <LeadsTable leads={[
//             { id: 1, companyName: "Tech Corp", email: "contact@techcorp.com", website: "techcorp.com", linkedin: "linkedin.com/company/techcorp", twitter: "@techcorp" },
//             { id: 2, companyName: "Design Studio", email: "hello@designstudio.com", website: "designstudio.com", linkedin: "linkedin.com/company/designstudio", twitter: "@designstudio" },
//           ]} />
//         </CardContent>
//       </Card>
//     </div>
//   );
// };

// export default ExportPage;



import React, { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import LeadsTable from "@/components/LeadsTable";

const API = "http://localhost:5000/api";

const ExportPage = () => {
  const { user, isAuthenticated, isLoading } = useAuth0();

  const [leads, setLeads] = useState<any[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);

  // ✅ LOAD LEADS FROM DB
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

  // ✅ EXPORT CSV
  const handleExport = () => {
    if (!user?.email) return;

    window.open(`${API}/export/${user.email}/csv`, "_blank");
  };

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!isAuthenticated) return <div className="p-6">Please login</div>;

  return (
    <div className="space-y-8 animate-fade-in">

    

      {/* ✅ LEADS TABLE */}
      <Card>
        <CardHeader>
          <CardTitle>Preview Leads</CardTitle>
          <CardDescription>Recently scraped leads</CardDescription>
        </CardHeader>

        <CardContent>
          {loadingLeads ? (
            <p>Loading leads...</p>
          ) : (
            <LeadsTable leads={leads.map((l) => ({
              id: l.id,
              companyName: l.company_name,
              email: l.company_email,
              website: l.website,
                  phone: l.phone || "N/A", // ✅ FIX HERE

            }))} />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ExportPage;