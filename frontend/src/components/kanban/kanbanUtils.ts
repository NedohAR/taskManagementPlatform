import type { Task } from '@/types'

export function sortTasksByOrder(tasks: Task[]): Task[] {
  return tasks.sort((a, b) => {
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
}

export function sortTasksByOrderOrDate(tasks: Task[]): Task[] {
  return tasks.sort((a, b) => {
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
}

