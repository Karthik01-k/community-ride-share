import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import ChatAssistant from "./components/ChatAssistant";
import { canAccessRoleRoute, roleHome } from "./lib/roleAccess";
import { LanguageProvider } from "./hooks/useAppSettings";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import FindRides from "./pages/FindRides";
import PostRide from "./pages/PostRide";
import Profile from "./pages/Profile";
import TripDetail from "./pages/TripDetail";
import TrackRide from "./pages/TrackRide";
import Payment from "./pages/Payment";
import MyRides from "./pages/MyRides";
import Rewards from "./pages/Rewards";
import BecomeCaptain from "./pages/BecomeCaptain";
import Settings from "./pages/Settings";
import Support from "./pages/Support";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const ProtectedRoute = ({
  children,
  adminOnly = false,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
}) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to={adminOnly ? "/auth?role=admin" : "/auth"} replace />;
  }
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  if (adminOnly && user.role !== "admin") {
    return <Navigate to={roleHome(user.role)} replace />;
  }
  if (user && !canAccessRoleRoute(user.role, location.pathname)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }
  return <AppLayout>{children}</AppLayout>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public pages — NO sidebar */}
              <Route path="/" element={<Landing />} />
              <Route path="/auth" element={<Auth />} />

              {/* Protected app pages — ONLY visible after sign in */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/find-rides" element={<ProtectedRoute><FindRides /></ProtectedRoute>} />
              <Route path="/post-ride" element={<ProtectedRoute><PostRide /></ProtectedRoute>} />
              <Route path="/my-rides" element={<ProtectedRoute><MyRides /></ProtectedRoute>} />
              <Route path="/track" element={<ProtectedRoute><TrackRide /></ProtectedRoute>} />
              <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
              <Route path="/rewards" element={<ProtectedRoute><Rewards /></ProtectedRoute>} />
              <Route path="/become-captain" element={<ProtectedRoute><BecomeCaptain /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
              <Route path="/trip/:id" element={<ProtectedRoute><TripDetail /></ProtectedRoute>} />

              {/* Admin owner-only portal */}
              <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />

              <Route path="*" element={<NotFound />} />
            </Routes>
            <ChatAssistant />
          </BrowserRouter>
        </TooltipProvider>
      </LanguageProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
