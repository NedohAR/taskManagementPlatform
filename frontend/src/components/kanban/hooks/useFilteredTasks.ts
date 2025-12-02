import { useMemo } from 'react'
import { useTaskStore } from '@/stores/taskStore'
import { useProjectStore } from '@/stores/projectStore'
import type { Task } from '@/types'

export function useFilteredTasks(): Task[] {
  const { tasks, filters } = useTaskStore()
  const { selectedProjectId } = useProjectStore()

  return useMemo(() => {
    let filtered = [...tasks]

    if (!filters.projectId && selectedProjectId) {
      filtered = filtered.filter((task) => task.projectId === selectedProjectId)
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
      filtered = filtered.filter((task) => task.projectId === filters.projectId)
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower)
      )
    }

    return filtered
  }, [tasks, filters, selectedProjectId])
}

