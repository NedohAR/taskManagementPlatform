import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTaskStore } from '@/stores/taskStore'
import { useProjectStore } from '@/stores/projectStore'
import { getDateForTimePeriod, type TimePeriod } from '@/lib/utils'
import { taskSchema, type TaskFormData } from '../taskSchemas'
import type { Tag } from '@/types'

interface UseTaskFormProps {
  taskId?: string
  initialTimePeriod?: TimePeriod
  onClose: () => void
}

export function useTaskForm({
  taskId,
  initialTimePeriod,
  onClose,
}: UseTaskFormProps) {
  const { addTask, updateTask, getTaskById } = useTaskStore()
  const { selectedProjectId } = useProjectStore()
  const [selectedTags, setSelectedTags] = useState<Tag[]>([])

  const task = taskId ? getTaskById(taskId) : null

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      projectId: selectedProjectId || 'default',
      dueDate: '',
    },
  })

  useEffect(() => {
    if (task) {
      setValue('title', task.title)
      setValue('description', task.description || '')
      setValue('status', task.status)
      setValue('priority', task.priority)
      setValue('projectId', task.projectId)
      setValue('dueDate', task.dueDate ? task.dueDate.split('T')[0] : '')
      setSelectedTags(task.tags || [])
    } else {
      const initialDate = initialTimePeriod
        ? getDateForTimePeriod(initialTimePeriod).toISOString().split('T')[0]
        : ''
      reset({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        projectId: selectedProjectId || 'default',
        dueDate: initialDate,
      })
      setSelectedTags([])
    }
  }, [task, initialTimePeriod, selectedProjectId, setValue, reset])

  const onSubmit = (data: TaskFormData) => {
    if (task) {
      updateTask(task.id, {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        projectId: data.projectId,
        tags: selectedTags,
        dueDate: data.dueDate
          ? new Date(data.dueDate).toISOString()
          : undefined,
      })
    } else {
      addTask({
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        projectId: data.projectId,
        tags: selectedTags,
        dueDate: data.dueDate
          ? new Date(data.dueDate).toISOString()
          : undefined,
      })
    }
    onClose()
    reset()
    setSelectedTags([])
  }

  return {
    register,
    handleSubmit: handleSubmit(onSubmit),
    errors,
    setValue,
    watch,
    selectedTags,
    setSelectedTags,
    task,
  }
}

