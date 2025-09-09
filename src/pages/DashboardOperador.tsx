  // Função para converter datas DD/MM/YYYY ou ISO em objeto Date corretamente
  function parseDateBR(dateStr: string): Date | null {
    if (!dateStr) return null;
    // Se vier no formato ISO, usa direto
    if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
      return new Date(dateStr);
    }
    // Se vier no formato DD/MM/YYYY
    const match = dateStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (match) {
      const [_, dia, mes, ano] = match;
      return new Date(Number(ano), Number(mes) - 1, Number(dia));
    }
    // Tenta converter normalmente
    return new Date(dateStr);
  }
  import React, { useEffect, useState } from "react";
  import { AppLayout } from "@/components/layout/AppLayout";
  import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
  import { Users, FileText, TrendingUp, Calendar, MapPin } from "lucide-react";
  import { Button } from "@/components/ui/button";
  import { Input } from "@/components/ui/input";
  import { useNavigate } from "react-router-dom";

export default function DashboardOperador() {
  const navigate = useNavigate();
  const dashboardStatsDefault = {
    totalFamilies: 0,
    newThisMonth: 0,
    activeReports: 0,
    upcomingEvents: 0,
  };
  const [birthdays, setBirthdays] = useState<any[]>([]);
  const [families, setFamilies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState(dashboardStatsDefault);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  // Mensagens mockadas enviadas pelo ADM
  const [admMessages] = useState([
    {
      id: 1,
      text: "📢 Reunião de equipe marcada para 12/09 às 14h.",
      date: "04/09/2025",
      sender: "ADM"
    },
    {
      id: 2,
      text: "🔔 Lembre-se de revisar os dados dos membros com TEA.",
      date: "03/09/2025",
      sender: "ADM"
    }
  ]);
  // Função utilitária para destacar o termo buscado
  function highlight(text: string, search: string) {
    if (!search) return text;
    // Corrige expressão regular para escapar corretamente
    const regex = new RegExp(`(${search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return text.split(regex).map((part, i) =>
      regex.test(part)
        ? <mark key={i} style={{ background: '#fef08a', padding: 0 }}>{part}</mark>
        : part
    );
  }
  // Debug: log de mudanças no estado de loading
  useEffect(() => {
    console.log('[DASHBOARD] Estado de loading:', loading);
  }, [loading]);

  useEffect(() => {
    const abortController = new AbortController();
    setLoading(true);
    setFetchError(null);
    fetch("http://localhost:4000/api/families", { signal: abortController.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
        let data;
        try {
          data = await res.json();
        } catch (e) {
          throw new Error("Resposta do backend não é um JSON válido.");
        }
        if (!Array.isArray(data)) {
          throw new Error("Resposta do backend não é um array de famílias.");
        }
        console.log("[DASHBOARD] Dados recebidos do backend:", data);
        setFamilies(data);
        // Garante que a data de cadastro é capturada corretamente
        const now = new Date();
        const totalFamilies = data.length;
        const newThisMonth = data.filter((f: any) => {
          if (!f.createdAt) return false;
          const d = new Date(f.createdAt);
          return (
            d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear()
          );
        }).length;
        setDashboardStats({
          ...dashboardStatsDefault,
          totalFamilies,
          newThisMonth,
        });

        // Aniversariantes do mês (responsável + membros)
        const month = now.getMonth();
        const birthdaysArr: { name: string, date: string }[] = [];
        data.forEach((family: any) => {
          // Responsável
          if (family.responsibleBirthDate) {
            let mesAtual = (now.getMonth() + 1).toString().padStart(2, '0');
            let mesNascimento = '';
            if (/^\d{2}\/\d{2}\/\d{4}$/.test(family.responsibleBirthDate)) {
              mesNascimento = family.responsibleBirthDate.split('/')[1];
            } else if (/^\d{4}-\d{2}-\d{2}$/.test(family.responsibleBirthDate)) {
              mesNascimento = family.responsibleBirthDate.split('-')[1];
            }
            if (mesNascimento === mesAtual) {
              birthdaysArr.push({
                name: family.responsibleName,
                date: family.responsibleBirthDate
              });
            }
          }
          // Membros
          if (Array.isArray(family.members)) {
            family.members.forEach((member: any) => {
              if (member.birthDate) {
                let mesAtual = (now.getMonth() + 1).toString().padStart(2, '0');
                let mesNascimento = '';
                if (/^\d{2}\/\d{2}\/\d{4}$/.test(member.birthDate)) {
                  mesNascimento = member.birthDate.split('/')[1];
                } else if (/^\d{4}-\d{2}-\d{2}$/.test(member.birthDate)) {
                  mesNascimento = member.birthDate.split('-')[1];
                }
                if (mesNascimento === mesAtual) {
                  birthdaysArr.push({
                    name: member.name,
                    date: member.birthDate
                  });
                }
              }
            });
          }
        });
        // Ordena aniversários do mês pela data (dia/mês)
        // Filtra aniversários que ainda vão acontecer ou são hoje
        const today = new Date();
        const currentDay = today.getDate();
        const currentMonth = today.getMonth() + 1;
        const upcomingBirthdays = birthdaysArr.filter(b => {
          const [day, month] = b.date.split('/').map(Number);
          return month > currentMonth || (month === currentMonth && day >= currentDay);
        });
        const sortedBirthdays = upcomingBirthdays.sort((a, b) => {
          const [dayA, monthA] = a.date.split('/').map(Number);
          const [dayB, monthB] = b.date.split('/').map(Number);
          if (monthA !== monthB) return monthA - monthB;
          return dayA - dayB;
        });
        setBirthdays(sortedBirthdays);
        setLoading(false);
        console.log('[DASHBOARD] setLoading(false) chamado após sucesso');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setFetchError(err.message || "Erro ao buscar famílias");
        setLoading(false);
        console.log('[DASHBOARD] setLoading(false) chamado após erro');
        // Não zera os dados, apenas mostra o erro
        console.error("[DASHBOARD] Erro ao buscar famílias:", err);
      });
    return () => {
      abortController.abort();
    };
  }, []);

  // Log de debug no JSX
  console.log('[DASHBOARD][RENDER] loading:', loading, 'fetchError:', fetchError, 'families:', families.length);
  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Bem-vindo, Operador!
            </h1>
            <p className="text-muted-foreground">
              Painel exclusivo para Operadores do Projeto Semente Azul
            </p>
          </div>
          <Button
            className="gradient-primary hover:opacity-90 transition-smooth"
            onClick={() => navigate("/families/new")}
          >
            Cadastrar Nova Família
          </Button>
        </div>

        {/* Busca */}
        <div className="flex flex-col md:flex-row md:items-center gap-2">
          <Input
            placeholder="Buscar família por nome, CPF, bairro..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="max-w-md"
          />
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="stat-card transition-transform duration-200 hover:scale-105 hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Total de Famílias
              </CardTitle>
              <Users className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              {(() => {
                if (loading) {
                  return <div className="text-xs opacity-80">Carregando...</div>;
                } else if (fetchError) {
                  return <>
                    <div className="text-red-600 font-bold text-base">Erro</div>
                    <p className="text-xs opacity-80">{fetchError}</p>
                  </>;
                } else {
                  return <>
                    <div className="text-2xl font-bold">{dashboardStats.totalFamilies}</div>
                    <p className="text-xs opacity-80">
                      Famílias cadastradas no sistema
                    </p>
                  </>;
                }
              })()}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-accent to-accent-hover text-accent-foreground shadow-medium transition-transform duration-200 hover:scale-105 hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Novas Este Mês
              </CardTitle>
              <TrendingUp className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboardStats.newThisMonth}</div>
              <p className="text-xs opacity-80">
                {/* Exemplo: +12% em relação ao mês anterior */}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-warning to-warning text-warning-foreground shadow-medium transition-transform duration-200 hover:scale-105 hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Comunicação ADM → Operador
              </CardTitle>
              <FileText className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <ul className="text-xs opacity-90 space-y-2">
                {admMessages.map(msg => (
                  <li key={msg.id} className="flex flex-col">
                    <span>{msg.text}</span>
                    <span className="text-[10px] text-muted-foreground">{msg.date} • {msg.sender}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs opacity-80 mt-2">Essas mensagens são enviadas pelo Administrador do sistema.</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-success to-success text-success-foreground shadow-medium transition-transform duration-200 hover:scale-105 hover:shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Aniversariantes do mês
              </CardTitle>
              <Calendar className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              {birthdays.length === 0 ? (
                <div className="text-xs opacity-80">Nenhum aniversariante neste mês.</div>
              ) : (
                <ul className="text-xs opacity-90 space-y-1">
                  {birthdays.map((b, i) => (
                    <li key={i} className="flex justify-between">
                      <span>{b.name}</span>
                      <span>{b.date}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Famílias Recentes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Famílias Cadastradas Recentemente
            </CardTitle>
            <CardDescription>
              Últimas famílias adicionadas ao sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Carregando...</div>
              ) : families.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">Nenhuma família cadastrada ainda.</div>
              ) : (
                families
                  .filter(family => {
                    if (!search) return true;
                    const s = search.toLowerCase();
                    // Busca nos campos da família
                    const matchFamily =
                      (family.responsibleName && family.responsibleName.toLowerCase().includes(s)) ||
                      (family.responsibleCpf && family.responsibleCpf.includes(s)) ||
                      (family.neighborhood && family.neighborhood.toLowerCase().includes(s)) ||
                      (family.district && family.district.toLowerCase().includes(s)) ||
                      (family.city && family.city.toLowerCase().includes(s));
                    // Busca nos membros
                    const matchMembers = Array.isArray(family.members)
                      ? family.members.some((member) =>
                          (member.name && member.name.toLowerCase().includes(s)) ||
                          (member.cpf && member.cpf.includes(s))
                        )
                      : false;
                    return matchFamily || matchMembers;
                  })
                  .slice(-3)
                  .reverse()
                  .map((family) => (
                  <div
                    key={family.id}
                    className="family-card cursor-pointer hover:bg-accent transition-colors"
                    onClick={() => navigate(`/families/${family.id}`)}
                    title="Ver detalhes da família"
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="font-medium text-foreground">
                          {highlight(family.responsibleName || "", search)}
                        </h4>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>CPF: {highlight(family.responsibleCpf || "", search)}</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {highlight(family.neighborhood || family.district || family.city || "", search)}
                          </span>
                          <span>{family.householdSize || (family.members ? family.members.length : 0)} membros</span>
                        </div>
                      </div>
                      <div className="text-right text-sm text-muted-foreground">
                        <p>Cadastrado em</p>
                        <p className="font-medium">
                          {family.createdAt
                            ? new Date(family.createdAt).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                            : "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 text-center">
              <Button 
                variant="outline"
                onClick={() => navigate("/families")}
              >
                Ver Todas as Famílias
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}