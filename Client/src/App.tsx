import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";

import { AppShell } from "./components/layout/AppShell";
import { FullPageLoader, GuestRoute, ProtectedRoute } from "./components/layout/ProtectedRoute";
import { Toaster } from "./components/ui/toast";
import { ConfirmDialog, TooltipProvider } from "./components/ui/overlay";
import { useAuthStore } from "./store/auth.store";

// Route-level code splitting: marketing visitors never download the charting bundle.
const LandingPage = lazy(() => import("./pages/home/LandingPage"));
const PricingPage = lazy(() => import("./pages/public/PricingPage"));
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"));
const CreatePollPage = lazy(() => import("./pages/polls/CreatePollPage"));
const AnalyticsPage = lazy(() => import("./pages/polls/AnalyticsPage"));
const VotePage = lazy(() => import("./pages/polls/VotePage"));
const NotFoundPage = lazy(() => import("./pages/public/NotFoundPage"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const bootstrap = useAuthStore((s) => s.bootstrap);
  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  return (
    <BrowserRouter>
      <TooltipProvider delayDuration={300}>
        <ScrollToTop />
        <Suspense fallback={<FullPageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route
              path="/login"
              element={
                <GuestRoute>
                  <LoginPage />
                </GuestRoute>
              }
            />
            <Route
              path="/register"
              element={
                <GuestRoute>
                  <RegisterPage />
                </GuestRoute>
              }
            />
            <Route path="/poll/:pollId" element={<VotePage />} />

            <Route
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/polls/create" element={<CreatePollPage />} />
              <Route path="/polls/:pollId/analytics" element={<AnalyticsPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <Toaster />
        <ConfirmDialog />
      </TooltipProvider>
    </BrowserRouter>
  );
}
