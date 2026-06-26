import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrandProvider } from "@/contexts/BrandContext";
import { PhoneProvider } from "@/contexts/PhoneContext";
import { EnterpriseProvider } from "@/contexts/EnterpriseContext";
import BottomNav from "@/components/BottomNav";
import ScrollToTop from "@/components/ScrollToTop";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import WalletPage from "./pages/WalletPage";
import EnterpriseDetailPage from "./pages/EnterpriseDetailPage";
import AgentPage from "./pages/AgentPage";
import ProfilePage from "./pages/ProfilePage";
import ActivityPage from "./pages/ActivityPage";
import NotificationsPage from "./pages/NotificationsPage";
import ComplaintPage from "./pages/ComplaintPage";
import ComplaintHistoryPage from "./pages/ComplaintHistoryPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  const [loggedIn, setLoggedIn] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrandProvider>
        <PhoneProvider>
        <EnterpriseProvider>
          <Toaster />
          <Sonner />
          {!loggedIn ? (
            <div className="max-w-lg mx-auto min-h-screen bg-background relative">
              <LoginPage onLogin={() => setLoggedIn(true)} />
            </div>
          ) : (
            <BrowserRouter>
              <div className="max-w-lg mx-auto min-h-screen bg-background relative">
                <ScrollToTop />
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/wallet" element={<WalletPage />} />
                  <Route path="/enterprise/:id" element={<EnterpriseDetailPage />} />
                <Route path="/agent" element={<AgentPage />} />
                <Route path="/agent/:threadId" element={<AgentPage />} />
                  <Route path="/profile" element={<ProfilePage onLogout={() => setLoggedIn(false)} />} />
                  <Route path="/activity" element={<ActivityPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/complaint" element={<ComplaintPage />} />
                  <Route path="/complaint-history" element={<ComplaintHistoryPage />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
                <BottomNav />
              </div>
            </BrowserRouter>
          )}
        </EnterpriseProvider>
        </PhoneProvider>
        </BrandProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
