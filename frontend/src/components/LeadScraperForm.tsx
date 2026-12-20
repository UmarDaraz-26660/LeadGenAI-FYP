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
import { Search, Loader2, MapPin, Briefcase, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth0 } from "@auth0/auth0-react";
import { BACKEND_URL } from "@/lib/api";

interface LeadScraperFormProps {
  onScrapComplete: (leads: any[]) => void;
}

const SUGGESTIONS = ["Marketing Agencies", "Dental Clinics", "Real Estate", "Web Development"];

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
      const scrapeRes = await fetch(`${BACKEND_URL}/scrape`, {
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

      const leadsRes = await fetch(
        `${BACKEND_URL}/leads?email=${encodeURIComponent(user.email)}&category=${encodeURIComponent(category)}&location=${encodeURIComponent(location)}`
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

      onScrapComplete(leads);

      toast({
        title: "Scraping complete",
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
    <Card className="saas-card">
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base font-bold">Scrape Company Leads</CardTitle>
            <CardDescription className="text-xs">
              Target an industry and optional city or region
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="category" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Category / Industry
            </Label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="category"
                placeholder="e.g. Web Agencies, SaaS Companies"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="pl-9"
                required
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setCategory(s)}
                  className="text-[11px] rounded-full border border-border/70 bg-muted/50 hover:bg-primary/10 hover:text-primary hover:border-primary/30 px-2.5 py-0.5 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Location (Optional)
            </Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="location"
                placeholder="e.g. London, New York, Lahore"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-10 hero-gradient text-white border-0 shadow-sm hover:opacity-95 font-semibold"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Scraping leads...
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
