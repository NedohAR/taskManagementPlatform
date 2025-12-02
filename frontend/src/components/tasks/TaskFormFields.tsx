import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { DatePicker } from '@/components/ui/DatePicker'
import { TagSelector } from '@/components/tags/TagSelector'
import { useProjectStore } from '@/stores/projectStore'
import type { UseFormRegister, UseFormSetValue, UseFormWatch } from 'react-hook-form'
import type { TaskFormData } from './taskSchemas'
import type { Tag } from '@/types'

interface TaskFormFieldsProps {
  register: UseFormRegister<TaskFormData>
  errors: {
    title?: { message?: string }
  }
  setValue: UseFormSetValue<TaskFormData>
  watch: UseFormWatch<TaskFormData>
  selectedTags: Tag[]
  setSelectedTags: (tags: Tag[]) => void
}

export function TaskFormFields({
  register,
  errors,
  setValue,
  watch,
  selectedTags,
  setSelectedTags,
}: TaskFormFieldsProps) {
  const { projects } = useProjectStore()

  return (
    <>
      <div>
        <label className="text-sm font-medium mb-2 block">Title *</label>
        <Input {...register('title')} placeholder="Enter task title" />
        {errors.title && (
          <p className="text-sm text-destructive mt-1">
            {errors.title.message}
          </p>
        )}
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Description</label>
        <Textarea
          {...register('description')}
          placeholder="Enter task description"
          rows={4}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Status</label>
          <Select {...register('status')}>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </Select>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Priority</label>
          <Select {...register('priority')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </Select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Project</label>
        <Select {...register('projectId')}>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Due Date</label>
        <DatePicker
          value={watch('dueDate')}
          onChange={(date) => setValue('dueDate', date || '')}
          placeholder="Select due date"
        />
      </div>

      <div>
        <TagSelector selectedTags={selectedTags} onChange={setSelectedTags} />
      </div>
    </>
  )
}

