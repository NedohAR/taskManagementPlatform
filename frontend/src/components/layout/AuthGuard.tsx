import { useEffect } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useTaskStore } from '@/stores/taskStore'
import { useProjectStore } from '@/stores/projectStore'
import { useTagStore } from '@/stores/tagStore'
import { LoginModal } from '@/components/auth/LoginModal'
import { RegisterModal } from '@/components/auth/RegisterModal'
import { Header } from '@/components/layout/Header'
import { Button } from '@/components/ui/Button'
import { useState } from 'react'

interface AuthGuardProps {
  children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const {
    isAuthenticated,
    isLoading: isAuthLoading,
    checkAuth,
  } = useAuthStore()
  const { loadTasks } = useTaskStore()
  const { loadProjects } = useProjectStore()
  const { loadTags } = useTagStore()
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  useEffect(() => {
    if (isAuthenticated) {
      loadTasks()
      loadProjects()
      loadTags()
    }
  }, [isAuthenticated, loadTasks, loadProjects, loadTags])

  if (isAuthLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="h-screen flex flex-col bg-background">
        <Header onLoginClick={() => setIsLoginOpen(true)} />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold">Welcome to Task Management</h2>
            <p className="text-muted-foreground">
              Please login or register to continue
            </p>
            <div className="flex gap-2 justify-center">
              <Button onClick={() => setIsLoginOpen(true)}>Login</Button>
              <Button variant="outline" onClick={() => setIsRegisterOpen(true)}>
                Register
              </Button>
            </div>
          </div>
        </div>

        <LoginModal
          isOpen={isLoginOpen}
          onClose={() => setIsLoginOpen(false)}
          onSwitchToRegister={() => {
            setIsLoginOpen(false)
            setIsRegisterOpen(true)
          }}
        />
        <RegisterModal
          isOpen={isRegisterOpen}
          onClose={() => setIsRegisterOpen(false)}
          onSwitchToLogin={() => {
            setIsRegisterOpen(false)
            setIsLoginOpen(true)
          }}
        />
      </div>
    )
  }

  return <>{children}</>
}

