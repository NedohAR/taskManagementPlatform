import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task, TaskPriority } from '@/types'
import { Calendar, X, CheckCircle2, Circle } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { isOverdue, cn } from '@/lib/utils'
import { useTaskStore } from '@/stores/taskStore'
import { useUIStore } from '@/stores/uiStore'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'

interface TaskCardProps {
  task: Task
}

const priorityColors: Record<TaskPriority, string> = {
  low: 'bg-gray-500/10 text-gray-500 border-gray-500/20',
  medium: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  high: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  urgent: 'bg-red-500/10 text-red-500 border-red-500/20',
}

export function TaskCard({ task }: TaskCardProps) {
  const { setSelectedTask, deleteTask, updateTask } = useTaskStore()
  const { boardViewMode } = useUIStore()
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [isDoneConfirmOpen, setIsDoneConfirmOpen] = useState(false)
  const isDone = task.status === 'done'
  const showStatus = boardViewMode === 'time'

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'task',
      task,
    },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const handleClick = () => {
    if (!isDragging) {
      setSelectedTask(task.id)
    }
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = () => {
    deleteTask(task.id)
  }

  const handleToggleDone = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isDone) {
      updateTask(task.id, {
        status: 'todo',
      }).catch((error) => {
        console.error('Failed to update task status:', error)
      })
    } else {
      setIsDoneConfirmOpen(true)
    }
  }

  const handleDoneConfirm = async () => {
    try {
      await updateTask(task.id, {
        status: 'done',
      })
      setIsDoneConfirmOpen(false)
    } catch (error) {
      console.error('Failed to update task status:', error)
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        'bg-card border rounded-lg p-4 hover:shadow-md transition-shadow group relative cursor-grab active:cursor-grabbing',
        isDone && 'opacity-75'
      )}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={handleToggleDone}
          onMouseDown={(e) => e.stopPropagation()}
          className="flex-shrink-0 mt-0.5 text-muted-foreground hover:text-primary transition-colors"
          title={isDone ? 'Mark as not done' : 'Mark as done'}
        >
          {isDone ? (
            <CheckCircle2 className="h-5 w-5 text-primary" />
          ) : (
            <Circle className="h-5 w-5" />
          )}
        </button>
        <div className="flex-1 min-w-0" onClick={handleClick}>
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="flex items-center gap-1">
              {showStatus && (
                <Badge
                  variant="outline"
                  className={cn(
                    'text-xs capitalize',
                    task.status === 'done'
                      ? 'bg-green-500/10 text-green-500 border-green-500/20'
                      : task.status === 'in-progress'
                      ? 'bg-gray-500/10 text-gray-500 border-gray-500/20'
                      : task.status === 'review'
                      ? 'bg-purple-500/10 text-purple-500 border-purple-500/20'
                      : 'bg-gray-500/10 text-gray-500 border-gray-500/20'
                  )}
                >
                  {task.status === 'done'
                    ? 'Done'
                    : task.status === 'in-progress'
                    ? 'In Progress'
                    : task.status === 'review'
                    ? 'Review'
                    : 'To Do'}
                </Badge>
              )}
              <Badge
                variant="outline"
                className={`${
                  priorityColors[task.priority]
                } text-xs capitalize`}
              >
                {task.priority}
              </Badge>
            </div>
          </div>

          <h4
            className={cn(
              'font-medium text-sm mb-2 line-clamp-2',
              isDone && 'line-through text-muted-foreground'
            )}
          >
            {task.title}
          </h4>

          {task.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            {task.dueDate && (
              <div
                className={`flex items-center gap-1 text-xs ${
                  isOverdue(task.dueDate)
                    ? 'text-destructive'
                    : 'text-muted-foreground'
                }`}
              >
                <Calendar className="h-3 w-3" />
                {new Intl.DateTimeFormat('en-US', {
                  month: 'short',
                  day: 'numeric',
                }).format(new Date(task.dueDate))}
              </div>
            )}
            {task.tags.length > 0 && (
              <div className="flex items-center gap-1 flex-wrap">
                {task.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium"
                    style={{
                      backgroundColor: `${tag.color}20`,
                      color: tag.color,
                      borderColor: tag.color,
                      borderWidth: '1px',
                      borderStyle: 'solid',
                    }}
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: tag.color }}
                    />
                    {tag.name}
                  </span>
                ))}
                {task.tags.length > 3 && (
                  <span className="text-xs text-muted-foreground">
                    +{task.tags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleDelete}
          onMouseDown={(e) => e.stopPropagation()}
          title="Delete task"
        >
          <X className="h-3 w-3" />
        </Button>
      </div>

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />

      <ConfirmDialog
        isOpen={isDoneConfirmOpen}
        onClose={() => setIsDoneConfirmOpen(false)}
        onConfirm={handleDoneConfirm}
        title="Mark Task as Done"
        message={`Are you sure you want to mark "${task.title}" as completed?`}
        confirmText="Mark as Done"
        cancelText="Cancel"
        variant="default"
      />
    </div>
  )
}
