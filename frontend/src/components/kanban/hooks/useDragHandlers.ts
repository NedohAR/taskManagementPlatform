import { useState } from 'react'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { useTaskStore } from '@/stores/taskStore'
import { useUIStore } from '@/stores/uiStore'
import { getTimePeriod, getDateForTimePeriod } from '@/lib/utils'
import { timeColumns, statusColumns, DONE_COLUMN_ID } from '../kanbanConstants'
import { sortTasksByOrder, sortTasksByOrderOrDate } from '../kanbanUtils'
import type { Task } from '@/types'

export function useDragHandlers() {
  const { tasks, updateTask, reorderTasks } = useTaskStore()
  const { boardViewMode } = useUIStore()
  const [activeId, setActiveId] = useState<string | null>(null)

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) {
      setActiveId(null)
      return
    }

    const activeId = active.id as string
    const overId = over.id as string

    const activeTask = tasks.find((task) => task.id === activeId)

    if (!activeTask) {
      setActiveId(null)
      return
    }

    if (overId === DONE_COLUMN_ID && boardViewMode === 'time') {
      handleDropOnDoneColumn(activeId, activeTask)
      return
    }

    if (boardViewMode === 'time') {
      handleTimeBasedDrag(activeId, activeTask, overId)
    } else {
      handleStatusBasedDrag(activeId, activeTask, overId)
    }

    setActiveId(null)
  }

  const handleDropOnDoneColumn = (activeId: string, activeTask: Task) => {
    updateTask(activeId, {
      status: 'done',
    })

    const doneTasks = tasks
      .filter((t) => t.status === 'done' && t.id !== activeId)
      .sort((a, b) => {
        if (a.order !== undefined && b.order !== undefined) {
          return a.order - b.order
        }
        if (a.updatedAt && b.updatedAt) {
          return (
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          )
        }
        return 0
      })

    const newOrder = [...doneTasks.map((t) => t.id), activeId]
    reorderTasks(newOrder)
  }

  const handleTimeBasedDrag = (
    activeId: string,
    activeTask: Task,
    overId: string
  ) => {
    const activePeriod = getTimePeriod(activeTask.dueDate) || 'later'

    const overColumn = timeColumns.find((col) => col.id === overId)
    if (overColumn) {
      handleDropOnTimeColumn(activeId, activeTask, overColumn.id)
      return
    }

    const overTask = tasks.find((task) => task.id === overId)
    if (overTask) {
      handleDropOnTimeTask(activeId, activeTask, overTask, activePeriod)
    }
  }

  const handleDropOnTimeColumn = (
    activeId: string,
    activeTask: Task,
    columnId: string
  ) => {
    if (activeTask.status === 'done') {
      updateTask(activeId, {
        status: 'todo',
      })
    }

    const newDate = getDateForTimePeriod(columnId)
    const newPeriod = columnId

    const targetColumnTasks = tasks
      .filter((t) => {
        if (t.status === 'done') return false
        const period = getTimePeriod(t.dueDate) || 'later'
        return period === newPeriod && t.id !== activeId
      })
      .sort((a, b) => {
        if (a.order !== undefined && b.order !== undefined) {
          return a.order - b.order
        }
        return 0
      })

    updateTask(activeId, {
      dueDate: newDate.toISOString(),
    })

    const newOrder = [...targetColumnTasks.map((t) => t.id), activeId]
    reorderTasks(newOrder)
  }

  const handleDropOnTimeTask = (
    activeId: string,
    activeTask: Task,
    overTask: Task,
    activePeriod: string
  ) => {
    if (overTask.status === 'done') {
      updateTask(activeId, {
        status: 'done',
      })

      const doneTasks = tasks
        .filter((t) => t.status === 'done' && t.id !== activeId)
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

      const overIndex = doneTasks.findIndex((t) => t.id === overTask.id)
      const newOrder = [...doneTasks.map((t) => t.id)]
      const insertIndex = overIndex >= 0 ? overIndex : newOrder.length
      newOrder.splice(insertIndex, 0, activeId)
      reorderTasks(newOrder)
      return
    }

    const overPeriod = getTimePeriod(overTask.dueDate) || 'later'

    if (overTask.dueDate) {
      if (activeTask.status === 'done') {
        updateTask(activeId, {
          status: 'todo',
        })
      }

      const targetColumnTasks = tasks
        .filter((t) => {
          if (t.status === 'done') return false
          const period = getTimePeriod(t.dueDate) || 'later'
          return period === overPeriod && t.id !== activeId
        })
        .sort((a, b) => {
          if (a.order !== undefined && b.order !== undefined) {
            return a.order - b.order
          }
          return 0
        })

      const overIndex = targetColumnTasks.findIndex((t) => t.id === overTask.id)

      if (activePeriod === overPeriod) {
        const currentOrder = targetColumnTasks.map((t) => t.id)
        const activeIndex = currentOrder.findIndex((id) => id === activeId)

        currentOrder.splice(activeIndex, 1)

        const newIndex = overIndex >= 0 ? overIndex : currentOrder.length
        currentOrder.splice(newIndex, 0, activeId)

        reorderTasks(currentOrder)
      } else {
        updateTask(activeId, {
          dueDate: overTask.dueDate,
        })

        const newOrder = [...targetColumnTasks.map((t) => t.id)]
        const insertIndex = overIndex >= 0 ? overIndex : newOrder.length
        newOrder.splice(insertIndex, 0, activeId)
        reorderTasks(newOrder)
      }
    }
  }

  const handleStatusBasedDrag = (
    activeId: string,
    activeTask: Task,
    overId: string
  ) => {
    const overColumn = statusColumns.find((col) => col.id === overId)
    if (overColumn) {
      handleDropOnStatusColumn(activeId, activeTask, overColumn.id)
      return
    }

    const overTask = tasks.find((task) => task.id === overId)
    if (overTask) {
      handleDropOnStatusTask(activeId, activeTask, overTask)
    }
  }

  const handleDropOnStatusColumn = (
    activeId: string,
    activeTask: Task,
    status: string
  ) => {
    updateTask(activeId, {
      status: status as Task['status'],
    })

    const targetColumnTasks = tasks
      .filter((t) => {
        return t.status === status && t.id !== activeId
      })
      .sort((a, b) => {
        if (a.order !== undefined && b.order !== undefined) {
          return a.order - b.order
        }
        return 0
      })

    const newOrder = [...targetColumnTasks.map((t) => t.id), activeId]
    reorderTasks(newOrder)
  }

  const handleDropOnStatusTask = (
    activeId: string,
    activeTask: Task,
    overTask: Task
  ) => {
    const overStatus = overTask.status

    const targetColumnTasks = tasks
      .filter((t) => {
        return t.status === overStatus && t.id !== activeId
      })
      .sort((a, b) => {
        if (a.order !== undefined && b.order !== undefined) {
          return a.order - b.order
        }
        return 0
      })

    const overIndex = targetColumnTasks.findIndex((t) => t.id === overTask.id)

    if (activeTask.status === overStatus) {
      const currentOrder = targetColumnTasks.map((t) => t.id)
      const activeIndex = currentOrder.findIndex((id) => id === activeId)

      currentOrder.splice(activeIndex, 1)

      const newIndex = overIndex >= 0 ? overIndex : currentOrder.length
      currentOrder.splice(newIndex, 0, activeId)

      reorderTasks(currentOrder)
    } else {
      updateTask(activeId, {
        status: overStatus,
      })

      const newOrder = [...targetColumnTasks.map((t) => t.id)]
      const insertIndex = overIndex >= 0 ? overIndex : newOrder.length
      newOrder.splice(insertIndex, 0, activeId)
      reorderTasks(newOrder)
    }
  }

  return {
    activeId,
    handleDragStart,
    handleDragEnd,
  }
}

