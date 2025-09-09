import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'Administrador' | 'Operador';

export interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  role: UserRole;
  initials: string;
  phone?: string;
  photo?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  switchUserRole: (role: UserRole) => void;
  updateUser: (data: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);

  // Restaura usuário do localStorage ao iniciar
  useEffect(() => {
    const stored = localStorage.getItem('sysazul_user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {}
    }
  }, []);

  const login = async (email: string, password: string) => {
    let mockUser: User | null = null;
    if (email === 'admin@teste.com' && password === 'Admin123') {
      mockUser = {
        id: '1',
        name: 'Admin SYSAZUL',
        email: email,
        cpf: '123.456.789-01',
        role: 'Administrador',
        initials: 'AD'
      };
    } else if (email === 'operador@teste.com' && password === 'Operador123') {
      mockUser = {
        id: '2',
        name: 'Operador SYSAZUL',
        email: email,
        cpf: '987.654.321-09',
        role: 'Operador',
        initials: 'OP'
      };
    }
    if (!mockUser) {
      throw new Error('Credenciais inválidas');
    }
    try {
      const res = await fetch(`http://localhost:4000/api/users/${mockUser.id}`);
      if (res.ok) {
        const dbUser = await res.json();
        const finalUser = { ...mockUser, ...dbUser };
        setUser(finalUser);
        localStorage.setItem('sysazul_user', JSON.stringify(finalUser));
        return finalUser;
      } else {
        await fetch(`http://localhost:4000/api/users/${mockUser.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mockUser)
        });
        setUser(mockUser);
        localStorage.setItem('sysazul_user', JSON.stringify(mockUser));
        return mockUser;
      }
    } catch (e) {
      setUser(mockUser);
      localStorage.setItem('sysazul_user', JSON.stringify(mockUser));
      return mockUser;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sysazul_user');
  };

  const switchUserRole = (role: UserRole) => {
    if (user) {
      const updated = {
        ...user,
        role,
        name: role === 'Administrador' ? 'Admin SYSAZUL' : 'Operador SYSAZUL',
        initials: role === 'Administrador' ? 'AD' : 'OP'
      };
      setUser(updated);
      localStorage.setItem('sysazul_user', JSON.stringify(updated));
    }
  };

  const updateUser = async (data: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...data };
      fetch(`http://localhost:4000/api/users/${updated.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      localStorage.setItem('sysazul_user', JSON.stringify(updated));
      return updated;
    });
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    switchUserRole,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}