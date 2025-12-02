import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from '@/stores/authStore'
import { api } from '@/lib/api'
import { User } from 'lucide-react'
import { updateNameSchema, type UpdateNameFormData } from './accountSchemas'

interface NameEditorProps {
  user: { name?: string } | null
  onError: (error: string) => void
  onSuccess: (message: string) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export function NameEditor({
  user,
  onError,
  onSuccess,
  isLoading,
  setIsLoading,
}: NameEditorProps) {
  const { checkAuth } = useAuthStore()
  const [isEditingName, setIsEditingName] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdateNameFormData>({
    resolver: zodResolver(updateNameSchema),
    defaultValues: {
      name: user?.name || '',
    },
  })

  const onSubmit = async (data: UpdateNameFormData) => {
    try {
      setIsLoading(true)
      onError('')
      onSuccess('')
      await api.updateProfile({ name: data.name })
      await checkAuth()
      onSuccess('Name updated successfully')
      setIsEditingName(false)
      setTimeout(() => onSuccess(''), 3000)
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to update name')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-3 border rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <User className="h-5 w-5" />
          <div>
            <p className="font-medium">Name</p>
            <p className="text-sm text-muted-foreground">
              {user?.name || 'Not set'}
            </p>
          </div>
        </div>
        {!isEditingName && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsEditingName(true)}
          >
            Edit
          </Button>
        )}
      </div>

      {isEditingName && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Input
            {...register('name')}
            placeholder="Enter your name"
            disabled={isLoading}
          />
          {errors.name && (
            <p className="text-sm text-destructive">{errors.name.message}</p>
          )}
          <div className="flex gap-2">
            <Button
              type="submit"
              size="sm"
              disabled={isLoading}
              className="flex-1"
            >
              Save
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsEditingName(false)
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

