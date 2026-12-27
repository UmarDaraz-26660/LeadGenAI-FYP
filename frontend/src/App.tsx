import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate } from "react-router-dom";


import PrivateRoute from "./auth/PrivateRoute";

// Pages
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import DashboardHome from "./pages/DashboardHome";
import LeadScraperPage from "./pages/LeadScraperPage";
import EmailSequencesPage from "./pages/EmailSequencesPage";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import EmailValidator from "@/pages/EmailValidator";

import Auth from "./pages/Auth";
import HashtagGenerator from "./pages/HashtagGenerator";
import CampaignsPage from "./pages/CampaignsPage";
import PaymentCancel from "./pages/PaymentCancel";
import PaymentSuccess from "./pages/PaymentSuccess";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Index />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/callback" element={<Auth />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-cancel" element={<PaymentCancel />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />

        {/* Protected Dashboard Routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="scraper" element={<LeadScraperPage />} />
          <Route path="sequences" element={<EmailSequencesPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="export" element={<Navigate to="/dashboard/reports" replace />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="/dashboard/EmailValidator" element={<EmailValidator />} />
          <Route path="/dashboard/hashtags" element={<HashtagGenerator />} />
          <Route path="/dashboard/campaigns" element={<CampaignsPage />} />
          


        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
