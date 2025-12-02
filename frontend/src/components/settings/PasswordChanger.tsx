import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { api } from '@/lib/api'
import { Lock } from 'lucide-react'
import {
  changePasswordSchema,
  type ChangePasswordFormData,
} from './accountSchemas'

interface PasswordChangerProps {
  onError: (error: string) => void
  onSuccess: (message: string) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export function PasswordChanger({
  onError,
  onSuccess,
  isLoading,
  setIsLoading,
}: PasswordChangerProps) {
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  })

  const onSubmit = async (data: ChangePasswordFormData) => {
    try {
      setIsLoading(true)
      onError('')
      onSuccess('')
      await api.changePassword(data.currentPassword, data.newPassword)
      onSuccess('Password changed successfully')
      setIsChangingPassword(false)
      reset()
      setTimeout(() => onSuccess(''), 3000)
    } catch (err) {
      onError(
        err instanceof Error ? err.message : 'Failed to change password'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-3 border rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Lock className="h-5 w-5" />
          <div>
            <p className="font-medium">Password</p>
            <p className="text-sm text-muted-foreground">
              Change your account password
            </p>
          </div>
        </div>
        {!isChangingPassword && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsChangingPassword(true)}
          >
            Change
          </Button>
        )}
      </div>

      {isChangingPassword && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <div>
            <Input
              type="password"
              {...register('currentPassword')}
              placeholder="Current password"
              disabled={isLoading}
            />
            {errors.currentPassword && (
              <p className="text-sm text-destructive mt-1">
                {errors.currentPassword.message}
              </p>
            )}
          </div>
          <div>
            <Input
              type="password"
              {...register('newPassword')}
              placeholder="New password"
              disabled={isLoading}
            />
            {errors.newPassword && (
              <p className="text-sm text-destructive mt-1">
                {errors.newPassword.message}
              </p>
            )}
          </div>
          <div>
            <Input
              type="password"
              {...register('confirmPassword')}
              placeholder="Confirm new password"
              disabled={isLoading}
            />
            {errors.confirmPassword && (
              <p className="text-sm text-destructive mt-1">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={isLoading}
              className="flex-1"
            >
              Update Password
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsChangingPassword(false)
                reset()
                onError('')
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

