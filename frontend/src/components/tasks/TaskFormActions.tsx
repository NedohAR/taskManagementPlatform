import { Button } from '@/components/ui/Button'
import { Trash2 } from 'lucide-react'
import type { Task } from '@/types'

interface TaskFormActionsProps {
  task: Task | null
  onDelete: () => void
  onClose: () => void
}

export function TaskFormActions({
  task,
  onDelete,
  onClose,
}: TaskFormActionsProps) {
  return (
    <div className="flex justify-between items-center pt-4">
      {task && (
        <Button
          type="button"
          variant="destructive"
          onClick={onDelete}
          className="flex items-center gap-2"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </Button>
      )}
      <div className="flex gap-2 ml-auto">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">{task ? 'Update' : 'Create'}</Button>
      </div>
    </div>
  )
}

