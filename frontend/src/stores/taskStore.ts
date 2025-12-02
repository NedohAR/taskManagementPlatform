import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Task, TaskStatus, TaskUpdate, TaskFilters } from '@/types'
import { api } from '@/lib/api'

interface TaskStore {
  tasks: Task[]
  filters: TaskFilters
  selectedTaskId: string | null
  isLoading: boolean
  error: string | null

  loadTasks: () => Promise<void>
  addTask: (
    task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'order'>
  ) => Promise<void>
  updateTask: (id: string, updates: TaskUpdate) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  moveTask: (
    id: string,
    newStatus: TaskStatus,
    newOrder: number
  ) => Promise<void>
  reorderTasks: (taskIds: string[]) => Promise<void>
  setFilters: (filters: TaskFilters) => void
  clearFilters: () => void
  setSelectedTask: (id: string | null) => void

  getTasksByStatus: (status: TaskStatus) => Task[]
  getFilteredTasks: () => Task[]
  getTaskById: (id: string) => Task | undefined
}

export const useTaskStore = create<TaskStore>()(
  devtools(
    persist(
      (set, get) => ({
        tasks: [],
        filters: {},
        selectedTaskId: null,
        isLoading: false,
        error: null,

        loadTasks: async () => {
          set({ isLoading: true, error: null })
          try {
            const tasks = await api.getTasks()
            set({ tasks, isLoading: false })
          } catch (error) {
            set({
              error:
                error instanceof Error ? error.message : 'Failed to load tasks',
              isLoading: false,
            })
          }
        },

        addTask: async (taskData) => {
          set({ isLoading: true, error: null })
          try {
            const newTask = await api.createTask({
              ...taskData,
              order: get().tasks.length,
            })
            set((state) => ({
              tasks: [...state.tasks, newTask],
              isLoading: false,
            }))
          } catch (error) {
            set({
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to create task',
              isLoading: false,
            })
            throw error
          }
        },

        updateTask: async (id, updates) => {
          const state = get()
          const task = state.tasks.find((t) => t.id === id)
          if (!task) return

          const optimisticTask = { ...task, ...updates }

          set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? optimisticTask : t)),
            isLoading: true,
            error: null,
          }))

          try {
            const updatedTask = await api.updateTask(id, updates)
            set((state) => ({
              tasks: state.tasks.map((t) => (t.id === id ? updatedTask : t)),
              isLoading: false,
            }))
          } catch (error) {
            set((state) => ({
              tasks: state.tasks.map((t) => (t.id === id ? task : t)),
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to update task',
              isLoading: false,
            }))
            throw error
          }
        },

        deleteTask: async (id) => {
          set({ isLoading: true, error: null })
          try {
            await api.deleteTask(id)
            set((state) => ({
              tasks: state.tasks.filter((task) => task.id !== id),
              selectedTaskId:
                state.selectedTaskId === id ? null : state.selectedTaskId,
              isLoading: false,
            }))
          } catch (error) {
            set({
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to delete task',
              isLoading: false,
            })
            throw error
          }
        },

        moveTask: async (id, newStatus, newOrder) => {
          set({ isLoading: true, error: null })
          try {
            const task = get().tasks.find((t) => t.id === id)
            if (!task) return

            const updatedTask = await api.updateTask(id, {
              status: newStatus,
              order: newOrder,
            })

            set((state) => {
              const oldStatus = task.status
              const oldOrder = task.order

              if (oldStatus === newStatus && oldOrder === newOrder) {
                return { isLoading: false }
              }

              const otherTasks = state.tasks.filter((t) => t.id !== id)

              if (oldStatus === newStatus) {
                const columnTasks = otherTasks
                  .filter((t) => t.status === oldStatus)
                  .map((t) => {
                    if (oldOrder < newOrder) {
                      if (t.order > oldOrder && t.order <= newOrder) {
                        return { ...t, order: t.order - 1 }
                      }
                    } else {
                      if (t.order >= newOrder && t.order < oldOrder) {
                        return { ...t, order: t.order + 1 }
                      }
                    }
                    return t
                  })

                const tasksInOtherColumns = otherTasks.filter(
                  (t) => t.status !== oldStatus
                )

                return {
                  tasks: [...tasksInOtherColumns, ...columnTasks, updatedTask],
                  isLoading: false,
                }
              } else {
                const oldColumnTasks = otherTasks
                  .filter((t) => t.status === oldStatus)
                  .map((t) => ({
                    ...t,
                    order: t.order > oldOrder ? t.order - 1 : t.order,
                  }))

                const newColumnTasks = otherTasks
                  .filter((t) => t.status === newStatus)
                  .map((t) => ({
                    ...t,
                    order: t.order >= newOrder ? t.order + 1 : t.order,
                  }))

                const tasksInOtherColumns = otherTasks.filter(
                  (t) => t.status !== oldStatus && t.status !== newStatus
                )

                return {
                  tasks: [
                    ...tasksInOtherColumns,
                    ...oldColumnTasks,
                    ...newColumnTasks,
                    updatedTask,
                  ],
                  isLoading: false,
                }
              }
            })
          } catch (error) {
            set({
              error:
                error instanceof Error ? error.message : 'Failed to move task',
              isLoading: false,
            })
            throw error
          }
        },

        reorderTasks: async (taskIds) => {
          const state = get()
          const taskMap = new Map(state.tasks.map((t) => [t.id, t]))

          const optimisticReorderedTasks = taskIds
            .map((id, index) => {
              const task = taskMap.get(id)
              if (task) {
                return { ...task, order: index }
              }
              return null
            })
            .filter((t): t is Task => t !== null)

          const otherTasks = state.tasks.filter((t) => !taskIds.includes(t.id))

          set({
            tasks: [...otherTasks, ...optimisticReorderedTasks],
            isLoading: true,
            error: null,
          })

          try {
            await Promise.all(
              taskIds.map((id, index) => api.updateTask(id, { order: index }))
            )

            set((state) => {
              const updatedTaskMap = new Map(state.tasks.map((t) => [t.id, t]))
              const finalReorderedTasks = taskIds
                .map((id, index) => {
                  const task = updatedTaskMap.get(id)
                  if (task) {
                    return { ...task, order: index }
                  }
                  return null
                })
                .filter((t): t is Task => t !== null)

              const finalOtherTasks = state.tasks.filter(
                (t) => !taskIds.includes(t.id)
              )

              return {
                tasks: [...finalOtherTasks, ...finalReorderedTasks],
                isLoading: false,
              }
            })
          } catch (error) {
            set({
              tasks: state.tasks,
              error:
                error instanceof Error
                  ? error.message
                  : 'Failed to reorder tasks',
              isLoading: false,
            })
            throw error
          }
        },

        setFilters: (filters) => {
          set({ filters })
        },

        clearFilters: () => {
          set({ filters: {} })
        },

        setSelectedTask: (id) => {
          set({ selectedTaskId: id })
        },

        getTasksByStatus: (status) => {
          return get()
            .tasks.filter((task) => task.status === status)
            .sort((a, b) => a.order - b.order)
        },

        getFilteredTasks: () => {
          const { tasks, filters } = get()
          let filtered = [...tasks]

          if (filters.status && filters.status.length > 0) {
            filtered = filtered.filter((task) =>
              filters.status!.includes(task.status)
            )
          }

          if (filters.priority && filters.priority.length > 0) {
            filtered = filtered.filter((task) =>
              filters.priority!.includes(task.priority)
            )
          }

          if (filters.tags && filters.tags.length > 0) {
            filtered = filtered.filter((task) =>
              task.tags.some((tag) => filters.tags!.includes(tag.id))
            )
          }

          if (filters.assigneeId) {
            filtered = filtered.filter(
              (task) => task.assigneeId === filters.assigneeId
            )
          }

          if (filters.projectId) {
            filtered = filtered.filter(
              (task) => task.projectId === filters.projectId
            )
          }

          if (filters.search) {
            const searchLower = filters.search.toLowerCase()
            filtered = filtered.filter(
              (task) =>
                task.title.toLowerCase().includes(searchLower) ||
                task.description?.toLowerCase().includes(searchLower)
            )
          }

          if (filters.dueDate) {
            const now = new Date()
            filtered = filtered.filter((task) => {
              if (!task.dueDate) return false
              const dueDate = new Date(task.dueDate)

              switch (filters.dueDate) {
                case 'overdue':
                  return dueDate < now
                case 'today':
                  return dueDate.toDateString() === now.toDateString()
                case 'this-week':
                  const weekStart = new Date(
                    now.setDate(now.getDate() - now.getDay())
                  )
                  const weekEnd = new Date(weekStart)
                  weekEnd.setDate(weekEnd.getDate() + 7)
                  return dueDate >= weekStart && dueDate < weekEnd
                case 'this-month':
                  return (
                    dueDate.getMonth() === now.getMonth() &&
                    dueDate.getFullYear() === now.getFullYear()
                  )
                default:
                  return true
              }
            })
          }

          return filtered
        },

        getTaskById: (id) => {
          return get().tasks.find((task) => task.id === id)
        },
      }),
      {
        name: 'task-storage',
        partialize: (state) => ({
          filters: state.filters,
          selectedTaskId: state.selectedTaskId,
        }),
      }
    ),
    { name: 'TaskStore' }
  )
)
