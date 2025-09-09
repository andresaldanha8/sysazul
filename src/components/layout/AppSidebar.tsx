import { 
  Home, 
  Users, 
  FileText, 
  LogOut,
  User
} from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import semeteAzulLogo from "@/assets/logo.png";


function getMenuItems(role: string | undefined) {
  return [
    {
      title: "Dashboard",
      path:
        role === "Administrador"
          ? "/dashboard-admin"
          : role === "Operador"
          ? "/dashboard-operador"
          : "/dashboard",
      icon: Home,
    },
    { title: "Famílias", path: "/families", icon: Users },
    { title: "Relatórios", path: "/reports", icon: FileText },
    { title: "Usuários", path: "/users", icon: User, adminOnly: true },
  ];
}


export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const currentPath = location.pathname;
  const { user, logout } = useAuth();
  const menuItems = getMenuItems(user?.role);
  const isActive = (path: string) => currentPath === path || currentPath.startsWith(path + '/');
  const collapsed = state === "collapsed";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 p-4">
          <img 
            src={semeteAzulLogo} 
            alt="Semente Azul" 
            className="w-8 h-8 rounded-md transition-all duration-200"
          />
          {!collapsed && (
            <div>
              <h1 className="font-semibold text-sidebar-foreground">SYSAZUL</h1>
              <p className="text-xs text-sidebar-foreground/60">Semente Azul</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Sistema</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                // Hide admin-only items for non-admin users
                if (item.adminOnly && user?.role !== "Administrador") {
                  return null;
                }
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton className="p-0 w-full">
                      <NavLink
                        to={item.path}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2 rounded-md transition-smooth w-full ${
                            isActive
                              ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                              : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                          }`
                        }
                        style={{ display: 'flex', alignItems: 'center', width: '100%' }}
                      >
                        <item.icon className="h-4 w-4" />
                        <span
                          className={
                            collapsed
                              ? "opacity-0 pointer-events-none select-none transition-all duration-200"
                              : "opacity-100 ml-1 transition-all duration-200"
                          }
                          aria-hidden={collapsed}
                        >
                          {item.title}
                        </span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <div className="p-4">
          <button
            className="flex items-center gap-3 justify-center w-full p-2 rounded-lg hover:bg-sidebar-accent/60 transition-smooth group"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('/operator-settings')}
            title="Configurações do Operador"
          >
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                {user?.initials}
              </AvatarFallback>
            </Avatar>
            <div
              className={
                collapsed
                  ? "opacity-0 w-0 pointer-events-none select-none transition-all duration-200"
                  : "flex-1 min-w-0 opacity-100 transition-all duration-200"
              }
            >
              <p className="text-sm font-medium text-sidebar-foreground truncate group-hover:underline">
                {user?.name}
              </p>
              <p className="text-xs text-sidebar-foreground/60 truncate">
                {user?.role}
              </p>
            </div>
          </button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className={
              collapsed
                ? "w-full p-2 mt-2 flex justify-center"
                : "w-full justify-start mt-2"
            }
          >
            <LogOut className={collapsed ? "h-4 w-4" : "h-4 w-4 mr-2"} />
            <span className={collapsed ? "sr-only" : ""}>Sair</span>
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}