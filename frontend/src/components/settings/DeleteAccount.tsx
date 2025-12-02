import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { api } from '@/lib/api'
import { Trash2 } from 'lucide-react'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'

interface DeleteAccountProps {
  onError: (error: string) => void
  setIsLoading: (loading: boolean) => void
}

export function DeleteAccount({ onError, setIsLoading }: DeleteAccountProps) {
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false)

  const handleDeleteAccount = async () => {
    try {
      setIsLoading(true)
      await api.deleteAccount()
      localStorage.clear()
      window.location.reload()
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete account')
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="p-3 border border-destructive rounded-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-destructive" />
            <div>
              <p className="font-medium">Delete Account</p>
              <p className="text-sm text-muted-foreground">
                Permanently delete your account and all data
              </p>
            </div>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsDeleteAccountOpen(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteAccountOpen}
        onClose={() => setIsDeleteAccountOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        message="Are you absolutely sure? This will permanently delete your account and all associated data. This action cannot be undone."
        confirmText="Yes, Delete Account"
        cancelText="Cancel"
        variant="destructive"
      />
    </>
  )
}
