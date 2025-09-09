import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, TrendingUp, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

// Mock data - replace with actual API data
const dashboardStats = {
  totalFamilies: 247,
  newThisMonth: 23,
  activeReports: 8,
  upcomingEvents: 5,
};

const recentFamilies = [
  {
    id: 1,
    responsibleName: "Maria Silva Santos",
    cpf: "123.456.789-01",
    district: "Centro",
    registeredAt: "2024-08-20",
    members: 4,
  },
  {
    id: 2,
    responsibleName: "João Oliveira Lima",
    cpf: "987.654.321-09",
    district: "Jardim das Flores",
    registeredAt: "2024-08-19",
    members: 3,
  },
  {
    id: 3,
    responsibleName: "Ana Paula Costa",
    cpf: "456.789.123-45",
    district: "Vila Nova",
    registeredAt: "2024-08-18",
    members: 5,
  },
];

export default function DashboardAdmin() {
  const navigate = useNavigate();

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Bem-vindo, Administrador!
            </h1>
            <p className="text-muted-foreground">
              Painel exclusivo para administração do Projeto Semente Azul
            </p>
          </div>
          <Button 
            className="gradient-primary hover:opacity-90 transition-smooth"
            onClick={() => navigate("/families/new")}
          >
            Nova Família
          </Button>
        </div>
        {/* ...restante igual ao dashboard padrão... */}
      </div>
    </AppLayout>
  );
}
