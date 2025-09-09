import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Login from "./pages/Login";
// import Dashboard from "./pages/Dashboard";

import Families from "./pages/Families";
import FamilyForm from "./pages/FamilyForm";
import DashboardAdmin from "./pages/DashboardAdmin";
import DashboardOperador from "./pages/DashboardOperador";
import NotFound from "./pages/NotFound";

import FamilyDetails from "./pages/FamilyDetails";
import Relatorios from "./pages/Relatorios";

const queryClient = new QueryClient();


function AppRoutes() {
  const location = useLocation();
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      {/* <Route path="/dashboard" element={<Dashboard />} /> */}
      <Route path="/families" element={<Families />} />
      <Route path="/families/new" element={<FamilyForm />} />
      <Route path="/families/:id/edit" element={<FamilyForm />} />
      <Route path="/families/:id" element={<FamilyDetails />} />
      <Route path="/dashboard-admin" element={<DashboardAdmin />} />
      <Route path="/dashboard-operador" element={<DashboardOperador key={location.key} />} />
  <Route path="/reports" element={<Relatorios />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
