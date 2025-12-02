import { z } from 'zod'

export const updateNameSchema = z.object({
  name: z.string().min(1, 'Name is required'),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

export type UpdateNameFormData = z.infer<typeof updateNameSchema>
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>
