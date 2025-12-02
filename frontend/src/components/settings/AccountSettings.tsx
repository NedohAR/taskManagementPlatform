import { useState } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { AccountInfo } from './AccountInfo'
import { NameEditor } from './NameEditor'
import { PasswordChanger } from './PasswordChanger'
import { DeleteAccount } from './DeleteAccount'
import { AlertMessage } from './AlertMessage'

export function AccountSettings() {
  const { user } = useAuthStore()
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  return (
    <div className="space-y-4">
      <AlertMessage error={error} success={success} />

      <AccountInfo user={user} />

      <NameEditor
        user={user}
        onError={setError}
        onSuccess={setSuccess}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
      />

      <PasswordChanger
        onError={setError}
        onSuccess={setSuccess}
        isLoading={isLoading}
        setIsLoading={setIsLoading}
      />

      <DeleteAccount onError={setError} setIsLoading={setIsLoading} />
    </div>
  )
}
