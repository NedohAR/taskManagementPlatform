import { Moon, Sun, Menu, LogOut, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'

interface HeaderProps {
  onLoginClick: () => void
}

export function Header({ onLoginClick }: HeaderProps) {
  const { isDarkMode, toggleDarkMode, sidebarOpen, setSidebarOpen } =
    useUIStore()
  const { user, logout, isAuthenticated } = useAuthStore()

  return (
    <header className="h-16 border-b bg-card flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold">Task Management</h1>
      </div>

      <div className="flex items-center gap-2">
        {isAuthenticated && user && (
          <div className="flex items-center gap-2 mr-2">
            <span className="text-sm text-muted-foreground">{user.name}</span>
          </div>
        )}
        <Button variant="ghost" size="icon" onClick={toggleDarkMode}>
          {isDarkMode ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>
        {isAuthenticated ? (
          <Button variant="ghost" size="icon" onClick={logout} title="Logout">
            <LogOut className="h-5 w-5" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            onClick={onLoginClick}
            title="Login"
          >
            <LogIn className="h-5 w-5" />
          </Button>
        )}
      </div>
    </header>
  )
}
