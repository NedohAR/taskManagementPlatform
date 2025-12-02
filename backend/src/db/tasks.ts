export interface Task {
  id: string
  userId: string
  title: string
  description?: string
  status: string
  priority: string
  assigneeId?: string
  projectId: string
  tags: any[]
  dueDate?: string
  createdAt: string
  updatedAt: string
  order: number
}

export const tasks: Task[] = []

