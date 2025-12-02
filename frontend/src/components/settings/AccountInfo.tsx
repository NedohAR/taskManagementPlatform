import { UserCircle } from 'lucide-react'
import type { User } from '@/types'

interface AccountInfoProps {
  user: User | null
}

export function AccountInfo({ user }: AccountInfoProps) {
  return (
    <div className="p-3 border rounded-lg">
      <div className="flex items-center gap-3 mb-2">
        <UserCircle className="h-5 w-5" />
        <div>
          <p className="font-medium">Account Information</p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
      </div>
    </div>
  )
}

