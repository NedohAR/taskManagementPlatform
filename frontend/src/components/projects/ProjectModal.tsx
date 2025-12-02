import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useProjectStore } from '@/stores/projectStore'
import { cn } from '@/lib/utils'

const projectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  color: z.string().min(1, 'Color is required'),
})

type ProjectFormData = z.infer<typeof projectSchema>

const colors = [
  '#6b7280', // gray
  '#10b981', // green
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
]

interface ProjectModalProps {
  isOpen: boolean
  onClose: () => void
  projectId?: string
}

export function ProjectModal({ isOpen, onClose, projectId }: ProjectModalProps) {
  const { addProject, updateProject, getProjectById } = useProjectStore()
  const project = projectId ? getProjectById(projectId) : null

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      description: '',
      color: colors[0],
    },
  })

  const selectedColor = watch('color')

  if (project) {
    setValue('name', project.name)
    setValue('description', project.description || '')
    setValue('color', project.color)
  }

  const onSubmit = (data: ProjectFormData) => {
    if (project) {
      updateProject(project.id, data)
    } else {
      addProject(data)
    }
    onClose()
    reset()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={project ? 'Edit Project' : 'Create New Project'}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Name *</label>
          <Input {...register('name')} placeholder="Enter project name" />
          {errors.name && (
            <p className="text-sm text-destructive mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Description</label>
          <Input {...register('description')} placeholder="Enter project description" />
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Color</label>
          <div className="flex gap-2 flex-wrap">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setValue('color', color)}
                className={cn(
                  'w-10 h-10 rounded-full border-2 transition-all',
                  selectedColor === color ? 'border-foreground scale-110' : 'border-transparent'
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <input type="hidden" {...register('color')} />
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{project ? 'Update' : 'Create'}</Button>
        </div>
      </form>
    </Modal>
  )
}

