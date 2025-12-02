import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { KanbanColumn } from './KanbanColumn'
import { statusColumns } from './kanbanConstants'
import { sortTasksByOrder } from './kanbanUtils'
import type { Task } from '@/types'

interface StatusBasedColumnsProps {
  filteredTasks: Task[]
  onAddTask: (columnId: string) => void
}

export function StatusBasedColumns({
  filteredTasks,
  onAddTask,
}: StatusBasedColumnsProps) {
  return (
    <>
      {statusColumns.map((column) => {
        const columnTasks = filteredTasks
          .filter((t) => t.status === column.id)
          .sort((a, b) => {
            if (a.order !== undefined && b.order !== undefined) {
              return a.order - b.order
            }
            if (a.updatedAt && b.updatedAt) {
              return (
                new Date(b.updatedAt).getTime() -
                new Date(a.updatedAt).getTime()
              )
            }
            return 0
          })

        return (
          <SortableContext
            key={column.id}
            id={column.id}
            items={columnTasks.map((t) => t.id)}
            strategy={horizontalListSortingStrategy}
          >
            <KanbanColumn
              id={column.id}
              title={column.title}
              tasks={columnTasks}
              onAddTask={() => onAddTask(column.id)}
            />
          </SortableContext>
        )
      })}
    </>
  )
}

