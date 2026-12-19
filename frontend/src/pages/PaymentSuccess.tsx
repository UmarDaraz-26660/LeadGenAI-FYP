import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, ArrowRight } from "lucide-react";

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background bg-grid-pattern p-4">
      <Card className="saas-card max-w-md w-full text-center">
        <CardContent className="pt-10 pb-8 px-6 space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold">Payment Successful</h1>
            <p className="text-sm text-muted-foreground">
              Thank you for upgrading to LeadGen AI Professional. Your plan is now active.
            </p>
          </div>
          <Button asChild className="w-full hero-gradient text-white border-0 gap-2">
            <Link to="/dashboard">
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
