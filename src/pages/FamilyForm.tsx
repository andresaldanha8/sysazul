import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import clsx from "clsx";

import InputMask from "react-input-mask";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ArrowLeft, Trash2, UserPlus } from "lucide-react";
import { Separator } from "@/components/ui/separator";

// Definição do schema de validação
const familySchema = z.object({
  responsibleName: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  responsibleBirthDate: z.string().min(8, "Informe a data de nascimento"),
  responsibleAge: z.string().optional(),
  responsiblePhoto: z.string().optional(),
  responsibleCpf: z.string().min(11, "CPF deve ter 11 dígitos").max(14, "CPF inválido"),
  phone: z.string().min(10, "Telefone deve ter pelo menos 10 dígitos"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  address: z.string().min(5, "Endereço deve ter pelo menos 5 caracteres"),
  neighborhood: z.string().min(2, "Bairro deve ter pelo menos 2 caracteres"),
  city: z.string().min(2, "Cidade deve ter pelo menos 2 caracteres"),
  state: z.string().min(2, "Estado deve ter pelo menos 2 caracteres"),
  zipCode: z.string().min(8, "CEP deve ter 8 dígitos"),
  familyIncome: z.string().min(1, "Selecione a renda familiar"),
  householdSize: z.number().min(1, "Deve ter pelo menos 1 pessoa na família"),
  observations: z.string().optional(),
});

type FamilyFormData = z.infer<typeof familySchema>;

// Interface dos membros da família
interface FamilyMember {
  id: string;
  name: string;
  age: string;
  birthDate: string;
  relationship: string;
  cpf?: string;
  hasAutism: boolean;
  needs: string;
  photo?: string;
  autismCid?: string;
  autismMedicalReport?: string;
  autismTherapies?: string;
  autismMedications?: string;
  autismObservations?: string;
}


function FamilyForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loadingFamily, setLoadingFamily] = useState(false);

  const form = useForm<FamilyFormData>({
    resolver: zodResolver(familySchema),
    defaultValues: {
      responsibleName: "",
      responsibleBirthDate: "",
  responsibleAge: "",
  responsiblePhoto: "",
      responsibleCpf: "",
      phone: "",
      email: "",
      address: "",
      neighborhood: "",
      city: "",
      state: "",
      zipCode: "",
      familyIncome: "",
      householdSize: 1,
      observations: "",
    },
  });

  // Carregar dados se for edição
  useEffect(() => {
    if (id) {
      setLoadingFamily(true);
      fetch(`http://localhost:4000/api/families/${id}`)
        .then(res => res.json())
        .then(data => {
          if (data && !data.error) {
            // Converte data para formato YYYY-MM-DD para o input
            let birthDate = data.responsibleBirthDate || "";
            if (/^\d{2}\/\d{2}\/\d{4}$/.test(birthDate)) {
              const [dia, mes, ano] = birthDate.split('/');
              birthDate = `${ano}-${mes}-${dia}`;
            }
            form.reset({
              responsibleName: data.responsibleName || "",
              responsibleBirthDate: birthDate,
              responsiblePhoto: data.responsiblePhoto || "",
              responsibleCpf: data.responsibleCpf || "",
              phone: data.phone || "",
              email: data.email || "",
              address: data.address || "",
              neighborhood: data.neighborhood || "",
              city: data.city || "",
              state: data.state || "",
              zipCode: data.zipCode || "",
              familyIncome: data.familyIncome || "",
              householdSize: data.householdSize || 1,
              observations: data.observations || "",
            });
            setMembers(Array.isArray(data.members) ? data.members : []);
          }
        })
        .finally(() => setLoadingFamily(false));
    } else {
      setLoadingFamily(false);
    }
  }, [id]);

  const addMember = () => {
    const newMember: FamilyMember = {
      id: Date.now().toString(),
      name: "",
      age: "",
      birthDate: "",
      relationship: "",
      hasAutism: false,
      needs: "",
    };
    setMembers([...members, newMember]);
  }
  
  // Função para apagar família
  async function handleDeleteFamily() {
    if (!id) return;
    setDeleting(true);
    try {
      const resp = await fetch(`http://localhost:4000/api/families/${id}`, { method: 'DELETE' });
      if (resp.ok) {
        alert('Família apagada com sucesso!');
        navigate('/families');
      } else {
        alert('Erro ao apagar família.');
      }
    } catch (err) {
      alert('Erro ao apagar família.');
    } finally {
      setDeleting(false);
    }
  }

  const onSubmit = async (data: FamilyFormData) => {
    setIsLoading(true);
    try {
      const url = id
        ? `http://localhost:4000/api/families/${id}`
        : "http://localhost:4000/api/families";
      const method = id ? "PUT" : "POST";
      // Converte data para DD/MM/YYYY antes de salvar
      let birthDateSave = data.responsibleBirthDate;
      if (/^\d{4}-\d{2}-\d{2}$/.test(birthDateSave)) {
        const [ano, mes, dia] = birthDateSave.split('-');
        birthDateSave = `${dia}/${mes}/${ano}`;
      }
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...data, responsibleBirthDate: birthDateSave, members }),
      });
      if (!response.ok) throw new Error(id ? "Erro ao atualizar família" : "Erro ao cadastrar família");
      const family = await response.json();
      toast({
        title: id ? "Família atualizada com sucesso!" : "Família cadastrada com sucesso!",
        description: `${family.responsibleName} ${id ? "foi atualizada" : "foi adicionada"} ao sistema.`,
      });
      navigate("/families");
    } catch (error) {
      toast({
        title: id ? "Erro ao atualizar família" : "Erro ao cadastrar família",
        description: "Tente novamente em alguns instantes.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // O return principal do componente
  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate("/families")}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{id ? "Editar Família" : "Nova Família"}</h1>
            <p className="text-muted-foreground">
              {id ? "Atualize os dados da família" : "Cadastre uma nova família no sistema"}
            </p>
          </div>
        </div>

        {loadingFamily ? (
          <div className="text-center py-8 text-muted-foreground">Carregando dados...</div>
        ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Seção: Responsável */}
            <Card>
              <CardHeader>
                <CardTitle>Dados do Responsável</CardTitle>
                <CardDescription>Preencha os dados principais do responsável pela família</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col items-center justify-center md:col-span-2 mb-2">
                  {form.watch("responsiblePhoto") ? (
                    <img
                      src={form.watch("responsiblePhoto")}
                      alt={form.watch("responsibleName") || "Foto do responsável"}
                      className="w-20 h-20 rounded-full object-cover border mb-2"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground border mb-2">
                      Sem foto
                    </div>
                  )}
                  <input
                    style={{ fontSize: '0.85rem', width: '110px', padding: '2px 4px' }}
                    type="file"
                    accept="image/*"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          form.setValue("responsiblePhoto", reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </div>
                <FormField control={form.control} name="responsibleName" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Nome <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex: Gisele Amazonas"
                        {...field}
                        className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")}
                      />
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="responsibleBirthDate" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Data de Nascimento <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        onChange={e => {
                          field.onChange(e);
                          const value = e.target.value;
                          if (value && value.length >= 7) {
                            const [year, month, day] = value.split("-");
                            const today = new Date();
                            const birth = new Date(Number(year), Number(month) - 1, Number(day || 1));
                            let age = today.getFullYear() - birth.getFullYear();
                            const m = today.getMonth() - birth.getMonth();
                            if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
                              age--;
                            }
                            form.setValue("responsibleAge", age.toString());
                          } else {
                            form.setValue("responsibleAge", "");
                          }
                        }}
                        className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")}
                      />
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />

                <FormField control={form.control} name="responsibleAge" render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Idade
                    </FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Idade calculada automaticamente ou edite se necessário" />
                    </FormControl>
                  </FormItem>
                )} />
                <FormField control={form.control} name="responsibleCpf" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      CPF <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <InputMask mask="999.999.999-99" value={field.value} onChange={field.onChange}>
                        {(inputProps: any) => <Input {...inputProps} placeholder="Ex: 123.456.789-00" className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")} />}
                      </InputMask>
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="phone" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Telefone <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <InputMask mask="(99) 99999-9999" value={field.value} onChange={field.onChange}>
                        {(inputProps: any) => <Input {...inputProps} placeholder="Ex: (99) 99999-9999" className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")} />}
                      </InputMask>
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: email@email.com" {...field} className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")} />
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
              </CardContent>
            </Card>

            {/* Seção: Endereço */}
            <Card>
              <CardHeader>
                <CardTitle>Endereço</CardTitle>
                <CardDescription>Informe o endereço completo da família</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="address" render={({ field, fieldState }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>
                      Endereço <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Travessa/Rua Silva, 70" {...field} className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")} />
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="neighborhood" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Bairro <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                        <SelectTrigger className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")}> 
                          <SelectValue placeholder="Selecione o bairro" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Centro">Centro</SelectItem>
                          <SelectItem value="Tuba">Tuba</SelectItem>
                          <SelectItem value="Alegria">Alegria</SelectItem>
                          <SelectItem value="Jardim Dallacqua">Jardim Dallacqua</SelectItem>
                          <SelectItem value="Nova Vitória I">Nova Vitória I</SelectItem>
                          <SelectItem value="Nova Vitória II">Nova Vitória II</SelectItem>
                          <SelectItem value="Laticinio">Laticinio</SelectItem>
                          <SelectItem value="Bela Vista">Bela Vista</SelectItem>
                          <SelectItem value="Comunidade São Francisco">Comunidade São Francisco</SelectItem>
                          <SelectItem value="Belo Monte">Belo Monte</SelectItem>
                          <SelectItem value="Zona Rural">Zona Rural</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="city" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Cidade <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Vitória do Xingu" {...field} className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")} />
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="state" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Estado <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: PA" {...field} className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")} />
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="zipCode" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      CEP <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <InputMask mask="99999-999" value={field.value} onChange={field.onChange}>
                        {(inputProps: any) => <Input {...inputProps} placeholder="Ex: 68383-000" className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")} />}
                      </InputMask>
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
              </CardContent>
            </Card>

            {/* Seção: Socioeconômico */}
            <Card>
              <CardHeader>
                <CardTitle>Dados Socioeconômicos</CardTitle>
                <CardDescription>Informe a renda e o número de pessoas na casa</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="familyIncome" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Renda Familiar <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Select onValueChange={field.onChange} value={field.value} defaultValue={field.value}>
                        <SelectTrigger className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")}> 
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ate-1-salario">Até 1 salário mínimo</SelectItem>
                          <SelectItem value="1-2-salarios">1 a 2 salários mínimos</SelectItem>
                          <SelectItem value="2-3-salarios">2 a 3 salários mínimos</SelectItem>
                          <SelectItem value="3-5-salarios">3 a 5 salários mínimos</SelectItem>
                          <SelectItem value="acima-5-salarios">Acima de 5 salários mínimos</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="householdSize" render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel>
                      Pessoas na Casa <span className="text-red-600">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        placeholder="Ex: 4"
                        {...field}
                        value={field.value}
                        onChange={e => {
                          // Garante que o valor seja sempre um número
                          const value = e.target.value === '' ? '' : Number(e.target.value);
                          field.onChange(value);
                        }}
                        className={clsx(fieldState.invalid && "border-red-500 focus:ring-red-500")}
                      />
                    </FormControl>
                    <FormMessage className="text-xs text-red-600" />
                  </FormItem>
                )} />
              </CardContent>
            </Card>

            {/* Seção: Observações */}
            <Card>
              <CardHeader>
                <CardTitle>Observações</CardTitle>
                <CardDescription>Informações adicionais relevantes</CardDescription>
              </CardHeader>
              <CardContent>
                <FormField control={form.control} name="observations" render={({ field }) => (
                  <FormItem>
                              {/* Botão de apagar família */}
                              {id && (
                                <div className="mt-8 flex justify-end">
                                  <button
                                    type="button"
                                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50"
                                    disabled={deleting}
                                    onClick={() => {
                                      if (window.confirm('Tem certeza que deseja apagar esta família? Essa ação não pode ser desfeita.')) {
                                        handleDeleteFamily();
                                      }
                                    }}
                                  >
                                    {deleting ? 'Apagando...' : 'Apagar Família'}
                                  </button>
                                </div>
                              )}
                    <FormLabel>Observações</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Observações (opcional)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </CardContent>
            </Card>
            <Separator className="my-6" />
            <Card>
              <CardHeader>
                <CardTitle>Membros da Família</CardTitle>
                <CardDescription>Adicione os membros da família, incluindo crianças, cônjuge, etc.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {members.length === 0 && (
                  <div className="text-muted-foreground">Nenhum membro adicionado ainda.</div>
                )}
                {members.map((member, idx) => {
                  // Validação simples: campos obrigatórios
                  const errors = {
                    name: !member.name?.trim(),
                    age: !member.age?.toString().trim(),
                    birthDate: !member.birthDate?.trim(),
                    relationship: !member.relationship?.trim(),
                  };
                  return (
                    <div key={member.id} className="border rounded p-4 bg-muted/50 space-y-4 relative">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-2 flex flex-col items-center justify-center">
                          {member.photo ? (
                            <img
                              src={member.photo}
                              alt={member.name || "Foto do membro"}
                              className="w-14 h-14 rounded-full object-cover border mb-2"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground border mb-2">
                              Sem foto
                            </div>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={e => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  const newMembers = [...members];
                                  newMembers[idx].photo = reader.result as string;
                                  setMembers(newMembers);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                          />
                        </div>
                        <div className="md:col-span-4">
                          <Label>
                            Nome <span className="text-red-600">*</span>
                          </Label>
                          <Input
                            value={member.name}
                            onChange={e => {
                              const newMembers = [...members];
                              newMembers[idx].name = e.target.value;
                              setMembers(newMembers);
                            }}
                              className=""
                            placeholder="Nome completo"
                          />
                            {/* {errors.name && <span className="text-xs text-red-600">Obrigatório</span>} */}
                        </div>
                        <div className="md:col-span-2">
                          <Label>
                            CPF <span className="text-muted-foreground">(opcional)</span>
                          </Label>
                          <InputMask
                            mask="999.999.999-99"
                            value={member.cpf || ""}
                            onChange={e => {
                              const newMembers = [...members];
                              newMembers[idx].cpf = e.target.value;
                              setMembers(newMembers);
                            }}
                          >
                            {(inputProps: any) => (
                              <Input {...inputProps} placeholder="CPF" />
                            )}
                          </InputMask>
                        </div>
                        <div className="md:col-span-2">
                          <Label>
                            Data de Nascimento
                          </Label>
                          <Input
                            type="date"
                            value={member.birthDate}
                            onChange={e => {
                              const value = e.target.value;
                              const newMembers = [...members];
                              newMembers[idx].birthDate = value;
                              // Calcular idade automaticamente
                              if (value && value.length >= 7) {
                                const [year, month, day] = value.split("-");
                                const today = new Date();
                                const birth = new Date(Number(year), Number(month) - 1, Number(day || 1));
                                let age = today.getFullYear() - birth.getFullYear();
                                const m = today.getMonth() - birth.getMonth();
                                if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
                                  age--;
                                }
                                newMembers[idx].age = age.toString();
                              } else {
                                newMembers[idx].age = "";
                              }
                              setMembers(newMembers);
                            }}
                            className=""
                          />
                          {/* Data de nascimento não é obrigatória */}
                        </div>
                        <div className="md:col-span-1">
                          <Label>
                            Idade
                          </Label>
                          <Input
                            value={member.age}
                            onChange={e => {
                              const newMembers = [...members];
                              newMembers[idx].age = e.target.value;
                              setMembers(newMembers);
                            }}
                            className=""
                            placeholder="Idade"
                          />
                          {/* Idade não é obrigatória */}
                        </div>
                        <div className="md:col-span-3">
                          <Label>
                            Parentesco <span className="text-muted-foreground">(opcional)</span>
                          </Label>
                          <Select
                            value={member.relationship}
                            onValueChange={value => {
                              const newMembers = [...members];
                              newMembers[idx].relationship = value;
                              setMembers(newMembers);
                            }}
                          >
                            <SelectTrigger className={clsx(errors.relationship)}> 
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Filho(a)">Filho(a)</SelectItem>
                              <SelectItem value="Cônjuge">Cônjuge</SelectItem>
                              <SelectItem value="Pai">Pai</SelectItem>
                              <SelectItem value="Mãe">Mãe</SelectItem>
                              <SelectItem value="Avô(ó)">Avô(ó)</SelectItem>
                              <SelectItem value="Tio(a)">Tio(a)</SelectItem>
                              <SelectItem value="Sobrinho(a)">Sobrinho(a)</SelectItem>
                              <SelectItem value="Outro">Outro</SelectItem>
                            </SelectContent>
                          </Select>
                          {/* Parentesco não é obrigatório */}
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                        <div>
                          <Label>TEA (Transtorno do Espectro Autista)</Label>
                          <Select
                            value={member.hasAutism ? "sim" : "nao"}
                            onValueChange={value => {
                              const newMembers = [...members];
                              newMembers[idx].hasAutism = value === "sim";
                              setMembers(newMembers);
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="sim">Sim</SelectItem>
                              <SelectItem value="nao">Não</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Necessidades</Label>
                          <Input
                            value={member.needs}
                            onChange={e => {
                              const newMembers = [...members];
                              newMembers[idx].needs = e.target.value;
                              setMembers(newMembers);
                            }}
                            placeholder="Necessidades especiais (opcional)"
                          />
                        </div>
                      </div>
                      {member.hasAutism && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-muted/30 p-4 rounded mt-2">
                          <div>
                            <Label>CID/COMORBIDADES</Label>
                            <Input
                              value={member.autismCid || ""}
                              onChange={e => {
                                const newMembers = [...members];
                                newMembers[idx].autismCid = e.target.value;
                                setMembers(newMembers);
                              }}
                              placeholder="Ex: F84.0/Ansiedade, TDAH, TOC, deficiência intelectual"
                            />
                          </div>
                          <div>
                            <Label>Laudo Médico</Label>
                            <Input
                              value={member.autismMedicalReport || ""}
                              onChange={e => {
                                const newMembers = [...members];
                                newMembers[idx].autismMedicalReport = e.target.value;
                                setMembers(newMembers);
                              }}
                              placeholder="Ex: Dr. Fulano, 2022..."
                            />
                          </div>
                          <div>
                            <Label>Terapias</Label>
                            <Input
                              value={member.autismTherapies || ""}
                              onChange={e => {
                                const newMembers = [...members];
                                newMembers[idx].autismTherapies = e.target.value;
                                setMembers(newMembers);
                              }}
                              placeholder="Ex: Fono, TO, Psicólogo..."
                            />
                          </div>
                          <div>
                            <Label>Medicamentos</Label>
                            <Input
                              value={member.autismMedications || ""}
                              onChange={e => {
                                const newMembers = [...members];
                                newMembers[idx].autismMedications = e.target.value;
                                setMembers(newMembers);
                              }}
                              placeholder="Ex: Risperidona, etc."
                            />
                          </div>
                          <div className="md:col-span-2">
                            <Label>Observações TEA</Label>
                            <Input
                              value={member.autismObservations || ""}
                              onChange={e => {
                                const newMembers = [...members];
                                newMembers[idx].autismObservations = e.target.value;
                                setMembers(newMembers);
                              }}
                              placeholder="Observações adicionais sobre o TEA"
                            />
                          </div>
                        </div>
                      )}
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => setMembers(members.filter((_, i) => i !== idx))}
                      >
                        <Trash2 className="h-4 w-4" /> Remover
                      </Button>
                    </div>
                  );
                })}
                <Button type="button" variant="secondary" onClick={addMember} className="mt-2">
                  <UserPlus className="h-4 w-4 mr-2" /> Adicionar Membro
                </Button>
              </CardContent>
            </Card>
            <div className="flex justify-end">
              <Button type="submit" disabled={isLoading} className="mt-4">
                {isLoading ? "Salvando..." : id ? "Salvar Alterações" : "Cadastrar Família"}
              </Button>
            </div>
          </form>
        </Form>
        )}
      </div>
    </AppLayout>
  );
}

export default FamilyForm;

