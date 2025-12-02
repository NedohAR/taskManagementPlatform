import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task } from '@/types'
import { TaskCard } from '../tasks/TaskCard'
import { Input } from '@/components/ui/Input'
import { useState } from 'react'

interface KanbanColumnProps {
  id: string
  title: string
  tasks: Task[]
  onAddTask: () => void
}

export function KanbanColumn({
  id,
  title,
  tasks,
  onAddTask,
}: KanbanColumnProps) {
  const { setNodeRef, transform, transition, isOver } = useSortable({
    id,
    data: {
      type: 'column',
    },
  })

  const [addTaskInput, setAddTaskInput] = useState('')

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isOver ? 0.5 : 1,
  }

  const taskCount = tasks.length

  const handleAddTaskKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onAddTask()
      setAddTaskInput('')
    }
  }

  const handleAddTaskClick = (e: React.MouseEvent<HTMLInputElement>) => {
    e.stopPropagation()
    onAddTask()
  }

  const handleAddTaskFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.stopPropagation()
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex flex-col h-full min-w-[300px] bg-secondary/30 rounded-lg p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-lg">{title}</h3>
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-medium">
            {taskCount}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 mb-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>

      {id !== 'done' && (
        <div className="mt-auto">
          <Input
            type="text"
            placeholder="Add task..."
            value={addTaskInput}
            onChange={(e) => setAddTaskInput(e.target.value)}
            onKeyDown={handleAddTaskKeyDown}
            onClick={handleAddTaskClick}
            onFocus={handleAddTaskFocus}
            className="cursor-text bg-background/50 border-dashed"
            readOnly
          />
        </div>
      )}
    </div>
  )
}
