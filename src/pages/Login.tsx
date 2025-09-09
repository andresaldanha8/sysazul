import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import semeteAzulLogo from "@/assets/logo.png";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login, user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (email && password) {
        const loggedUser = await login(email, password);
        toast({
          title: "Login realizado com sucesso!",
          description: "Redirecionando para o dashboard...",
        });
        setTimeout(() => {
          if (loggedUser.role === 'Administrador') {
            navigate("/dashboard-admin");
          } else if (loggedUser.role === 'Operador') {
            navigate("/dashboard-operador");
          } else {
            navigate("/dashboard");
          }
        }, 1000);
      } else {
        throw new Error("Credenciais inválidas");
      }
    } catch (error) {
      toast({
        title: "Erro no login",
        description: "Verifique suas credenciais e tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-subtle px-4">
        <div className="w-full max-w-md">
        <Card className="shadow-large">
          <CardHeader className="text-center pb-2">
            <div className="flex justify-center mb-4">
              <div className="flex items-center justify-center w-20 h-20 rounded-full bg-blue-600 border-4 border-yellow-400">
                <img 
                  src={semeteAzulLogo} 
                  alt="Semente Azul Logo" 
                  className="w-14 h-14 object-contain rounded-full"
                />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">
              SYSAZUL
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Sistema de Gestão - Projeto Semente Azul
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail ou CPF</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="text"
                    placeholder="Digite seu e-mail ou CPF"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Digite sua senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full gradient-primary hover:opacity-90 transition-smooth"
                disabled={isLoading}
              >
                {isLoading ? "Entrando..." : "Entrar"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Problemas para acessar?{" "}
                <a
                  href="https://projetosementeazul.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary-hover font-medium transition-smooth"
                >
                  Entre em contato
                </a>
              </p>
              
              {/* Demo role switcher */}
              <div className="mt-4 p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground mb-2">Demo - Tipos de usuário:</p>
                <div className="flex gap-2 text-xs">
                  <span className="px-2 py-1 bg-primary text-primary-foreground rounded">
                    admin@teste.com Admin123
                  </span>
                  <span className="px-2 py-1 bg-accent text-accent-foreground rounded">
                    operador@teste.com Operador123
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <footer className="mt-6 text-center text-sm text-muted-foreground">
          <p>© 2025 Projeto Semente Azul - Todos os direitos reservados</p>
        </footer>
      </div>
    </div>
  );
}