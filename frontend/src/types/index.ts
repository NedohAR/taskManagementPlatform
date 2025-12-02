export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Tag {
  id: string
  name: string
  color: string
}

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  assigneeId?: string
  projectId: string
  tags: Tag[]
  dueDate?: string
  createdAt: string
  updatedAt: string
  order: number
}

export interface Project {
  id: string
  name: string
  description?: string
  color: string
  createdAt: string
  updatedAt: string
}

export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface TaskFilters {
  status?: TaskStatus[]
  priority?: TaskPriority[]
  tags?: string[]
  assigneeId?: string
  projectId?: string
  search?: string
  dueDate?: 'overdue' | 'today' | 'this-week' | 'this-month'
}

export type TaskUpdate = Partial<
  Pick<
    Task,
    | 'title'
    | 'status'
    | 'priority'
    | 'description'
    | 'dueDate'
    | 'tags'
    | 'assigneeId'
    | 'projectId'
  >
>
