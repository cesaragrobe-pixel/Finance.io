import { Bell, User, LogOut, Crown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from "./ThemeToggle"
import { useAuth } from "@/contexts/AuthContext"

export function DashboardHeader() {
  const { user, tenant, logout } = useAuth();

  const handleNotificationClick = () => {
    console.log("Abrindo notificações")
    // TODO: Implementar modal de notificações
  }

  const handleProfileAction = async (action: string) => {
    if (action === "logout") {
      try {
        await logout();
      } catch (error) {
        console.error("Erro ao fazer logout:", error);
      }
    } else {
      console.log(`Ação do perfil: ${action}`)
      // TODO: Implementar outras ações do perfil
    }
  }

  return (
    <header className="flex items-center justify-between p-4 border-b bg-background">
      <div className="flex items-center gap-4">
        <SidebarTrigger data-testid="button-sidebar-toggle" />
        <div>
          <h1 className="text-xl font-semibold text-foreground">
            FinanceIA
          </h1>
          <p className="text-sm text-muted-foreground">
            Análise Financeira Inteligente
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Plano do usuário */}
        <Badge variant="outline" className="hidden sm:flex">
          <Crown className="w-3 h-3 mr-1" />
          Plano Gratuito
        </Badge>

        {/* Notificações */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={handleNotificationClick}
          data-testid="button-notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="sr-only">Notificações</span>
        </Button>

        {/* Toggle de tema */}
        <ThemeToggle />

        {/* Menu do usuário */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src="/avatars/user.png" alt="Usuário" />
                <AvatarFallback data-testid="avatar-fallback">
                  {user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'US'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.name || "Usuário"}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email || "email@empresa.com"}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => handleProfileAction("profile")}
              data-testid="menu-profile"
            >
              <User className="mr-2 h-4 w-4" />
              <span>Perfil</span>
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => handleProfileAction("upgrade")}
              data-testid="menu-upgrade"
            >
              <Crown className="mr-2 h-4 w-4" />
              <span>Upgrade para Premium</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => handleProfileAction("logout")}
              data-testid="menu-logout"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sair</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}