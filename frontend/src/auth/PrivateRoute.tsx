import { useAuth0 } from "@auth0/auth0-react";
import { Navigate } from "react-router-dom";
import { Loader2, MailCheck } from "lucide-react";

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAuthenticated, isLoading } = useAuth0();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background bg-grid-pattern p-4">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  if (!user?.email_verified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background bg-grid-pattern px-4">
        <div className="saas-card max-w-md w-full p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center mx-auto">
            <MailCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Email Verification Required</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Please verify your email address to access your account. Check your inbox and click
            the verification link we sent you.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default PrivateRoute;
