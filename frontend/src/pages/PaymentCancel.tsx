import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { XCircle, ArrowLeft } from "lucide-react";

export default function PaymentCancel() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background bg-grid-pattern p-4">
      <Card className="saas-card max-w-md w-full text-center">
        <CardContent className="pt-10 pb-8 px-6 space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
            <XCircle className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold">Payment Cancelled</h1>
            <p className="text-sm text-muted-foreground">
              No charges were made. You can upgrade your plan at any time.
            </p>
          </div>
          <div className="flex gap-3">
            <Button asChild variant="outline" className="flex-1 gap-2">
              <Link to="/">
                <ArrowLeft className="h-4 w-4" />
                Home
              </Link>
            </Button>
            <Button asChild className="flex-1 hero-gradient text-white border-0">
              <Link to="/dashboard">Dashboard</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
