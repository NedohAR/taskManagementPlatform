import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { useState } from 'react'
import { TaskCard } from '../tasks/TaskCard'
import { useTaskStore } from '@/stores/taskStore'
import { useUIStore } from '@/stores/uiStore'
import { TaskModal } from '../tasks/TaskModal'
import { useFilteredTasks } from './hooks/useFilteredTasks'
import { useDragHandlers } from './hooks/useDragHandlers'
import { TimeBasedColumns } from './TimeBasedColumns'
import { StatusBasedColumns } from './StatusBasedColumns'
import { timeColumns } from './kanbanConstants'
import type { TimePeriod } from '@/lib/utils'

export function KanbanBoard() {
  const { tasks } = useTaskStore()
  const { boardViewMode } = useUIStore()
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [newTaskTimePeriod, setNewTaskTimePeriod] = useState<TimePeriod | null>(
    null
  )

  const filteredTasks = useFilteredTasks()
  const { activeId, handleDragStart, handleDragEnd } = useDragHandlers()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleAddTask = (columnId: string) => {
    if (boardViewMode === 'time') {
      const timeColumn = timeColumns.find((col) => col.id === columnId)
      if (timeColumn) {
        setNewTaskTimePeriod(timeColumn.id)
        setIsTaskModalOpen(true)
      }
    } else {
      setIsTaskModalOpen(true)
    }
  }

  const activeTask = activeId
    ? tasks.find((task) => task.id === activeId)
    : null

  return (
    <>
      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 h-full overflow-x-auto pb-4">
          {boardViewMode === 'time' ? (
            <TimeBasedColumns
              filteredTasks={filteredTasks}
              onAddTask={handleAddTask}
            />
          ) : (
            <StatusBasedColumns
              filteredTasks={filteredTasks}
              onAddTask={handleAddTask}
            />
          )}
        </div>

        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} /> : null}
        </DragOverlay>
      </DndContext>

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false)
          setNewTaskTimePeriod(null)
        }}
        initialTimePeriod={newTaskTimePeriod || undefined}
      />
    </>
  )
}
