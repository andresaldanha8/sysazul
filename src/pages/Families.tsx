import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, Plus, Trash2 } from "lucide-react";

export default function Families() {
  const navigate = useNavigate();
  const [families, setFamilies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("http://localhost:4000/api/families")
      .then((res) => res.json())
      .then((data) => {
        setFamilies(data);
        setLoading(false);
      });
  }, []);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Gestão de Famílias
            </h1>
            <p className="text-muted-foreground">
              Cadastre e gerencie as famílias atendidas pelo projeto
            </p>
          </div>
          <Button 
            className="gradient-primary hover:opacity-90 transition-smooth"
            onClick={() => navigate("/families/new")}
          >
            <Plus className="h-4 w-4 mr-2" />
            Nova Família
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Lista de Famílias
            </CardTitle>
            <div className="mt-2 max-w-md">
              <Input
                placeholder="Buscar por responsável, membro, CPF, cidade..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <CardDescription>
              Veja abaixo as famílias cadastradas no sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Carregando...</div>
            ) : families.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">Nenhuma família cadastrada ainda.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead>
                    <tr className="bg-muted">
                      <th className="p-2 border">Responsável</th>
                      <th className="p-2 border">CPF</th>
                      <th className="p-2 border">Telefone</th>
                      <th className="p-2 border">Renda Familiar</th>
                      <th className="p-2 border">Cidade</th>
                      <th className="p-2 border">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {families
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
                      .map((family) => (
                      <tr key={family.id}>
                        <td className="p-2 border">{family.responsibleName}</td>
                        <td className="p-2 border">{family.responsibleCpf}</td>
                        <td className="p-2 border">{family.phone}</td>
                        <td className="p-2 border">{renderFamilyIncome(family.familyIncome)}</td>
                        <td className="p-2 border">{family.city}</td>
                        <td className="p-2 border flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => navigate(`/families/${family.id}`)}>
                            Ver Detalhes
                          </Button>
                          <Button size="sm" variant="destructive" onClick={async () => {
                            if (window.confirm('Tem certeza que deseja apagar esta família? Essa ação não pode ser desfeita.')) {
                              await fetch(`http://localhost:4000/api/families/${family.id}`, { method: 'DELETE' });
                              setFamilies(families => families.filter(f => f.id !== family.id));
                            }
                          }}>
                            <Trash2 className="h-4 w-4 mr-1" /> Apagar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

function renderFamilyIncome(value: string) {
  switch (value) {
    case "ate-1-salario": return "Até 1 salário mínimo";
    case "1-2-salarios": return "1 a 2 salários mínimos";
    case "2-3-salarios": return "2 a 3 salários mínimos";
    case "3-5-salarios": return "3 a 5 salários mínimos";
    case "acima-5-salarios": return "Acima de 5 salários mínimos";
    default: return value;
  }
}