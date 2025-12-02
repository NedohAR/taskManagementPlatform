import { AuthGuard } from '@/components/layout/AuthGuard'
import { MainLayout } from '@/components/layout/MainLayout'

function App() {
  return (
    <AuthGuard>
      <MainLayout />
    </AuthGuard>
  )
}

export default App
