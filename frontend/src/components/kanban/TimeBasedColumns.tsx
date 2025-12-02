import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { KanbanColumn } from './KanbanColumn'
import { getTimePeriod } from '@/lib/utils'
import { timeColumns, DONE_COLUMN_ID } from './kanbanConstants'
import { sortTasksByOrderOrDate, sortTasksByOrder } from './kanbanUtils'
import type { Task } from '@/types'
import type { TimePeriod } from '@/lib/utils'

interface TimeBasedColumnsProps {
  filteredTasks: Task[]
  onAddTask: (columnId: string) => void
}

export function TimeBasedColumns({
  filteredTasks,
  onAddTask,
}: TimeBasedColumnsProps) {
  return (
    <>
      {timeColumns.map((column) => {
        const columnTasks = filteredTasks
          .filter((t) => {
            if (t.status === 'done') return false
            const period = getTimePeriod(t.dueDate)
            if (!t.dueDate && column.id === 'later') {
              return true
            }
            return period === column.id
          })
          .sort((a, b) => {
            if (a.order !== undefined && b.order !== undefined) {
              return a.order - b.order
            }
            if (a.dueDate && b.dueDate) {
              return (
                new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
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

      <SortableContext
        id={DONE_COLUMN_ID}
        items={filteredTasks.filter((t) => t.status === 'done').map((t) => t.id)}
        strategy={horizontalListSortingStrategy}
      >
        <KanbanColumn
          id={DONE_COLUMN_ID}
          title="Done"
          tasks={filteredTasks
            .filter((t) => t.status === 'done')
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
            })}
          onAddTask={() => {}}
        />
      </SortableContext>
    </>
  )
}

