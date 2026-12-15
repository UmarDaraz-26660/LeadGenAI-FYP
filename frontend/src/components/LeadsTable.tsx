// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Button } from "@/components/ui/button";
// import { Download } from "lucide-react";
// import { useToast } from "@/hooks/use-toast";

// interface Lead {
//   id: number;
//   companyName: string;
//   email: string;
//   website: string;
//   linkedin: string;
//   twitter: string;
// }

// interface LeadsTableProps {
//   leads: Lead[];
// }

// const LeadsTable = ({ leads }: LeadsTableProps) => {
//   const { toast } = useToast();

//   const handleExportCSV = () => {
//     if (leads.length === 0) {
//       toast({
//         title: "No data to export",
//         description: "Please scrape some leads first",
//         variant: "destructive",
//       });
//       return;
//     }

//     const headers = ["Company Name", "Email", "Website", "LinkedIn", "Twitter"];
//     const csvContent = [
//       headers.join(","),
//       ...leads.map((lead) =>
//         [lead.companyName, lead.email, lead.website, lead.linkedin, lead.twitter].join(",")
//       ),
//     ].join("\n");

//     const blob = new Blob([csvContent], { type: "text/csv" });
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = `leads_${new Date().toISOString().split("T")[0]}.csv`;
//     a.click();
//     window.URL.revokeObjectURL(url);

//     toast({
//       title: "Export successful",
//       description: `Exported ${leads.length} leads to CSV`,
//     });
//   };

//   if (leads.length === 0) {
//     return (
//       <div className="text-center py-12 border border-dashed rounded-lg">
//         <p className="text-muted-foreground">No leads yet. Start scraping to see results here.</p>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-4">
//       <div className="flex justify-between items-center">
//         <h3 className="text-lg font-semibold">Scraped Leads ({leads.length})</h3>
//         <Button onClick={handleExportCSV} variant="outline">
//           <Download className="mr-2 h-4 w-4" />
//           Export to CSV
//         </Button>
//       </div>
     


//       <div className="border rounded-lg">
        
//         <Table>
//           <TableHeader>
//             <TableRow>
//               <TableHead>Company Name</TableHead>
//               <TableHead>Email</TableHead>
//               <TableHead>Website</TableHead>
//               <TableHead>Phone</TableHead>
//               <TableHead>Twitter</TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {leads.map((lead) => (
//               <TableRow key={lead.id}>
//                 <TableCell className="font-medium">{lead.companyName}</TableCell>
//                 <TableCell>{lead.email}</TableCell>
//                 <TableCell>{lead.website}</TableCell>
//                 <TableCell>{lead.linkedin}</TableCell>
//                 <TableCell>{lead.twitter}</TableCell>
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>
//       </div>
//     </div>
//   );
// };


// export default LeadsTable;



import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Lead {
  id: number;
  companyName: string;
  email: string;
  website: string;
  phone: string;
}

interface LeadsTableProps {
  leads: Lead[];
}

const LeadsTable = ({ leads }: LeadsTableProps) => {
  const { toast } = useToast();

  const handleExportCSV = () => {
    if (leads.length === 0) {
      toast({
        title: "No data to export",
        description: "Please scrape some leads first",
        variant: "destructive",
      });
      return;
    }

    const headers = ["Company Name", "Email", "Phone", "Website"];

    const csvContent = [
      headers.join(","),
      ...leads.map((lead) =>
        [
          lead.companyName || "",
          lead.email || "",
          lead.phone || "",
          lead.website || "",
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: `Exported ${leads.length} leads to CSV`,
    });
  };

  if (leads.length === 0) {
    return (
      <div className="text-center py-12 border border-dashed rounded-lg">
        <p className="text-muted-foreground">
          No leads yet. Start scraping to see results here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">
          Scraped Leads ({leads.length})
        </h3>
        <Button onClick={handleExportCSV} variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export to CSV
        </Button>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Company Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Website</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead.id}>
                <TableCell className="font-medium">
                  {lead.companyName}
                </TableCell>
                <TableCell>{lead.email}</TableCell>
                <TableCell>{lead.phone}</TableCell>
                <TableCell>{lead.website}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default LeadsTable;
