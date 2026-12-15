


// import { useState } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Search, Loader2 } from "lucide-react";
// import { useToast } from "@/hooks/use-toast";
// import { useAuth0 } from "@auth0/auth0-react";

// interface LeadScraperFormProps {
//   onScrapComplete: (leads: any[]) => void;
// }

// const LeadScraperForm = ({ onScrapComplete }: LeadScraperFormProps) => {
//   const [category, setCategory] = useState("");
//   const [location, setLocation] = useState("");
//   const [isLoading, setIsLoading] = useState(false);
//   const { toast } = useToast();
//   const { user, isAuthenticated } = useAuth0();

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsLoading(true);

//     if (!isAuthenticated) {
//       toast({
//         title: "Login required",
//         description: "Please login first.",
//         variant: "destructive",
//       });
//       setIsLoading(false);
//       return;
//     }

//     const payload = {
//       email: user?.email,
//       category,
//       location,
//     };

//     try {
//       // Send to backend for storing logs
//       const res = await fetch("http://localhost:5000/scrape", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       const data = await res.json();
//       console.log("📩 Backend returned:", data);

//       if (!data.success) {
//         toast({
//           title: "Error",
//           description: data.error || "Failed to save log",
//           variant: "destructive",
//         });
//       } else {
//         toast({
//           title: "Scraping started",
//           description: "Your activity has been saved.",
//         });
//       }

//       // MOCK LEADS — will replace later with real scraper
//       const mockLeads = [
//         {
//           id: 1,
//           companyName: "TechCorp Solutions",
//           email: "contact@techcorp.com",
//           website: "techcorp.com",
//           linkedin: "linkedin.com/company/techcorp",
//           twitter: "@techcorp",
//         },
//         {
//           id: 2,
//           companyName: "Digital Innovations Inc",
//           email: "info@digitalinnovations.com",
//           website: "digitalinnovations.com",
//           linkedin: "linkedin.com/company/digital-innovations",
//           twitter: "@diginnovate",
//         },
//       ];

//       onScrapComplete(mockLeads); // show on table
//     } catch (error) {
//       console.error(error);
//       toast({
//         title: "Backend Error",
//         description: "Could not store activity in DB.",
//         variant: "destructive",
//       });
//     }

//     setIsLoading(false);
//   };

//   return (
//     <Card>
//       <CardHeader>
//         <CardTitle>Scrape Company Leads</CardTitle>
//         <CardDescription>Enter category and location</CardDescription>
//       </CardHeader>

//       <CardContent>
//         <form onSubmit={handleSubmit} className="space-y-4">
//           <div className="space-y-2">
//             <Label htmlFor="category">Category / Industry</Label>
//             <Input
//               id="category"
//               placeholder="e.g., Marketing Agencies, Tech Startups"
//               value={category}
//               onChange={(e) => setCategory(e.target.value)}
//               required
//             />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor="location">Location (Optional)</Label>
//             <Input
//               id="location"
//               placeholder="e.g., San Francisco, New York"
//               value={location}
//               onChange={(e) => setLocation(e.target.value)}
//             />
//           </div>

//           <Button type="submit" className="w-full" disabled={isLoading}>
//             {isLoading ? (
//               <>
//                 <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                 Scraping...
//               </>
//             ) : (
//               <>
//                 <Search className="mr-2 h-4 w-4" />
//                 Start Scraping
//               </>
//             )}
//           </Button>
//         </form>
//       </CardContent>
//     </Card>
//   );
// };

// export default LeadScraperForm;



// with real data

// import { useState } from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Search, Loader2 } from "lucide-react";
// import { useToast } from "@/hooks/use-toast";
// import { useAuth0 } from "@auth0/auth0-react";

// interface LeadScraperFormProps {
//   onScrapComplete: (leads: any[]) => void;
// }

// const LeadScraperForm = ({ onScrapComplete }: LeadScraperFormProps) => {
//   const [category, setCategory] = useState("");
//   const [location, setLocation] = useState("");
//   const [isLoading, setIsLoading] = useState(false);

//   const { toast } = useToast();
//   const { user, isAuthenticated } = useAuth0();

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!isAuthenticated) {
//       toast({
//         title: "Login required",
//         description: "Please login first.",
//         variant: "destructive",
//       });
//       return;
//     }

//     if (!category.trim()) {
//       toast({
//         title: "Missing field",
//         description: "Category is required.",
//         variant: "destructive",
//       });
//       return;
//     }

//     setIsLoading(true);

//     try {
//       const res = await fetch("http://localhost:5000/scrape", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           email: user?.email,
//           category,
//           location,
//         }),
//       });

//       const data = await res.json();
//       console.log("📦 Backend response:", data);

//       if (!res.ok || !data.success) {
//         toast({
//           title: "Scraping failed",
//           description: data.error || "Server error",
//           variant: "destructive",
//         });
//         setIsLoading(false);
//         return;
//       }

//       toast({
//         title: "Scraping complete 🚀",
//         description: `${data.count} leads fetched successfully`,
//       });

//       // ✅ REAL DATA HERE
//       onScrapComplete(data.leads);
//     } catch (err) {
//       console.error("❌ Frontend error:", err);
//       toast({
//         title: "Network error",
//         description: "Backend not reachable",
//         variant: "destructive",
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <Card>
//       <CardHeader>
//         <CardTitle>Scrape Company Leads</CardTitle>
//         <CardDescription>
//           Enter an industry and optional location
//         </CardDescription>
//       </CardHeader>

//       <CardContent>
//         <form onSubmit={handleSubmit} className="space-y-4">
//           <div className="space-y-2">
//             <Label htmlFor="category">Category / Industry</Label>
//             <Input
//               id="category"
//               placeholder="e.g. Web Agencies, SaaS Companies"
//               value={category}
//               onChange={(e) => setCategory(e.target.value)}
//               required
//             />
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor="location">Location (Optional)</Label>
//             <Input
//               id="location"
//               placeholder="e.g. London, New York"
//               value={location}
//               onChange={(e) => setLocation(e.target.value)}
//             />
//           </div>

//           <Button type="submit" className="w-full" disabled={isLoading}>
//             {isLoading ? (
//               <>
//                 <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                 Scraping...
//               </>
//             ) : (
//               <>
//                 <Search className="mr-2 h-4 w-4" />
//                 Start Scraping
//               </>
//             )}
//           </Button>
//         </form>
//       </CardContent>
//     </Card>
//   );
// };

// export default LeadScraperForm;

// with leads table 

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Search, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth0 } from "@auth0/auth0-react";

interface LeadScraperFormProps {
  onScrapComplete: (leads: any[]) => void;
}

const LeadScraperForm = ({ onScrapComplete }: LeadScraperFormProps) => {
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth0();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated || !user?.email) {
      toast({
        title: "Login required",
        description: "Please login first.",
        variant: "destructive",
      });
      return;
    }

    if (!category.trim()) {
      toast({
        title: "Missing field",
        description: "Category is required.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // 1️⃣ RUN SCRAPING
      const scrapeRes = await fetch("http://localhost:5000/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          category,
          location,
        }),
      });

      const scrapeData = await scrapeRes.json();

      if (!scrapeRes.ok || !scrapeData.success) {
        toast({
          title: "Scraping failed",
          description: scrapeData.error || "Server error",
          variant: "destructive",
        });
        return;
      }

      // 2️⃣ FETCH STORED LEADS
      const leadsRes = await fetch(
        `http://localhost:5000/leads?email=${user.email}&category=${category}&location=${location}`
      );

      const leads = await leadsRes.json();

      if (!leadsRes.ok) {
        toast({
          title: "Failed to load leads",
          description: "Could not fetch leads from database",
          variant: "destructive",
        });
        return;
      }

      // 3️⃣ SEND DATA TO TABLE
      onScrapComplete(leads);

      toast({
        title: "Scraping complete 🚀",
        description: `${leads.length} leads loaded successfully`,
      });

    } catch (err) {
      console.error("❌ Frontend error:", err);
      toast({
        title: "Network error",
        description: "Backend not reachable",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Scrape Company Leads</CardTitle>
        <CardDescription>
          Enter an industry and optional location
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category / Industry</Label>
            <Input
              id="category"
              placeholder="e.g. Web Agencies/ Companies"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location </Label>
            <Input
              id="location"
              placeholder="e.g. London, New York"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Scraping...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Start Scraping
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default LeadScraperForm;
