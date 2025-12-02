import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useAuthStore } from '@/stores/authStore'

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type RegisterFormData = z.infer<typeof registerSchema>

interface RegisterModalProps {
  isOpen: boolean
  onClose: () => void
  onSwitchToLogin: () => void
}

export function RegisterModal({ isOpen, onClose, onSwitchToLogin }: RegisterModalProps) {
  const { register: registerUser, error, clearError, isLoading } = useAuthStore()
  const [registerError, setRegisterError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setRegisterError(null)
      clearError()
      await registerUser(data.email, data.password, data.name)
      reset()
      onClose()
    } catch (err) {
      setRegisterError(err instanceof Error ? err.message : 'Registration failed')
    }
  }

  const handleClose = () => {
    reset()
    setRegisterError(null)
    clearError()
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Register">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {(error || registerError) && (
          <div className="p-3 bg-destructive/10 border border-destructive rounded-md text-sm text-destructive">
            {error || registerError}
          </div>
        )}

        <div>
          <label className="text-sm font-medium mb-2 block">Name</label>
          <Input
            {...register('name')}
            placeholder="Enter your name"
            disabled={isLoading}
          />
          {errors.name && (
            <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Email</label>
          <Input
            type="email"
            {...register('email')}
            placeholder="Enter your email"
            disabled={isLoading}
          />
          {errors.email && (
            <p className="text-sm text-destructive mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Password</label>
          <Input
            type="password"
            {...register('password')}
            placeholder="Enter your password"
            disabled={isLoading}
          />
          {errors.password && (
            <p className="text-sm text-destructive mt-1">{errors.password.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Confirm Password</label>
          <Input
            type="password"
            {...register('confirmPassword')}
            placeholder="Confirm your password"
            disabled={isLoading}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-destructive mt-1">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 pt-4">
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? 'Registering...' : 'Register'}
          </Button>
          <div className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-primary hover:underline"
            >
              Login
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

