import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Home, Users, Calendar, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function FamilyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [family, setFamily] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:4000/api/families/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setFamily(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return <AppLayout><div className="p-8 text-center text-muted-foreground">Carregando...</div></AppLayout>;
  }
  if (!family || family.error) {
    return <AppLayout><div className="p-8 text-center text-destructive">Família não encontrada.</div></AppLayout>;
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex gap-2 mb-2">
          <Button variant="ghost" size="sm" onClick={() => navigate("/families")}
            className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate(`/families/${id}/edit`)}>
            Editar
          </Button>
        </div>
        {/* Seção Responsável */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <CardTitle>Responsável</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              {family.responsiblePhoto ? (
                <img
                  src={family.responsiblePhoto}
                  alt={family.responsibleName || "Foto do responsável"}
                  className="w-20 h-20 rounded-full object-cover border"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground border">
                  Sem foto
                </div>
              )}
              <div>
                <div><span className="font-semibold">Nome:</span> {family.responsibleName || <span className="text-muted-foreground">Não informado</span>}</div>
                <div><span className="font-semibold">Data de Nascimento:</span> {family.responsibleBirthDate ? new Date(family.responsibleBirthDate).toLocaleDateString('pt-BR') : <span className="text-muted-foreground">Não informado</span>}</div>
                <div><span className="font-semibold">CPF:</span> {family.responsibleCpf || <span className="text-muted-foreground">Não informado</span>}</div>
                <div><span className="font-semibold">Telefone:</span> {family.phone || <span className="text-muted-foreground">Não informado</span>}</div>
                <div><span className="font-semibold">Email:</span> {family.email || <span className="text-muted-foreground">Não informado</span>}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Seção Endereço */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Home className="h-5 w-5 text-primary" />
            <CardTitle>Endereço</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <span className="font-semibold">Endereço:</span> {family.address || <span className="text-muted-foreground">Não informado</span>}, {family.neighborhood || <span className="text-muted-foreground">-</span>}, {family.city || <span className="text-muted-foreground">-</span>} - {family.state || <span className="text-muted-foreground">-</span>}, CEP: {family.zipCode || <span className="text-muted-foreground">-</span>}
            </div>
          </CardContent>
        </Card>

        {/* Seção Socioeconômica */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            <CardTitle>Dados Socioeconômicos</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="font-semibold">Renda Familiar:</span> {renderFamilyIncome(family.familyIncome) || <span className="text-muted-foreground">Não informado</span>}
            </div>
            <div>
              <span className="font-semibold">Pessoas na Casa:</span> {family.householdSize || <span className="text-muted-foreground">Não informado</span>}
            </div>
          </CardContent>
        </Card>

        {/* Seção Observações */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            <CardTitle>Observações</CardTitle>
          </CardHeader>
          <CardContent>
            {family.observations ? family.observations : <span className="text-muted-foreground">Nenhuma observação registrada.</span>}
          </CardContent>
        </Card>

        {/* Seção Membros */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <CardTitle>Membros da Família</CardTitle>
          </CardHeader>
          <CardContent>
            {family.members && family.members.length > 0 ? (
              <div className="grid gap-4">
                {family.members.map((m: any, idx: number) => (
                  <div key={m.id} className="border rounded bg-muted/60 p-4 flex flex-col md:flex-row md:items-center md:gap-8 gap-2">
                    <div className="flex items-center gap-4 mb-2 md:mb-0">
                      {m.photo ? (
                        <img
                          src={m.photo}
                          alt={m.name || "Foto do membro"}
                          className="w-16 h-16 rounded-full object-cover border"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground border">
                          Sem foto
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div><span className="font-semibold">Nome:</span> {m.name || <span className="text-muted-foreground">Não informado</span>}</div>
                      <div><span className="font-semibold">CPF:</span> {m.cpf || <span className="text-muted-foreground">Não informado</span>}</div>
                      <div><span className="font-semibold">Data de Nascimento:</span> {m.birthDate ? new Date(m.birthDate).toLocaleDateString('pt-BR') : <span className="text-muted-foreground">Não informado</span>}</div>
                      <div><span className="font-semibold">Idade:</span> {m.age || <span className="text-muted-foreground">Não informado</span>}</div>
                      <div><span className="font-semibold">Parentesco:</span> {renderRelationship(m.relationship) || <span className="text-muted-foreground">Não informado</span>}</div>
                      <div><span className="font-semibold">TEA:</span> {m.hasAutism ? "Sim" : "Não"}</div>
                      {m.hasAutism === true && (
                        <div className="mt-2 space-y-1 bg-blue-50 border-l-4 border-blue-400 p-2 rounded">
                          <div><span className="font-semibold">CID/COMORBIDADES:</span> {m.autismCid || <span className="text-muted-foreground">Não informado</span>}</div>
                          <div><span className="font-semibold">Laudo Médico:</span> {m.autismMedicalReport || <span className="text-muted-foreground">Não informado</span>}</div>
                          <div><span className="font-semibold">Terapias:</span> {m.autismTherapies || <span className="text-muted-foreground">Não informado</span>}</div>
                          <div><span className="font-semibold">Medicamentos:</span> {m.autismMedications || <span className="text-muted-foreground">Não informado</span>}</div>
                          <div><span className="font-semibold">Observações TEA:</span> {m.autismObservations || <span className="text-muted-foreground">Nenhuma</span>}</div>
                        </div>
                      )}
                      <div><span className="font-semibold">Necessidades:</span> {m.needs || <span className="text-muted-foreground">Nenhuma</span>}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <span className="text-muted-foreground ml-2">Nenhum membro cadastrado.</span>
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

function renderRelationship(value: string) {
  switch (value) {
    case "filho": return "Filho(a)";
    case "conjuge": return "Cônjuge";
    case "pai": return "Pai";
    case "mae": return "Mãe";
    case "irmao": return "Irmão(ã)";
    case "avo": return "Avô(ó)";
    case "outro": return "Outro";
    default: return value;
  }
}
