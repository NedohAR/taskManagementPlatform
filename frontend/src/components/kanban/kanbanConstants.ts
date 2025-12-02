import type { TaskStatus } from '@/types'
import type { TimePeriod } from '@/lib/utils'

export const timeColumns: { id: TimePeriod; title: string }[] = [
  { id: 'today', title: 'Today' },
  { id: 'tomorrow', title: 'Tomorrow' },
  { id: 'this-week', title: 'On this week' },
  { id: 'next-week', title: 'On next week' },
  { id: 'later', title: 'Later' },
]

export const statusColumns: { id: TaskStatus; title: string }[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
]

export const DONE_COLUMN_ID = 'done'

