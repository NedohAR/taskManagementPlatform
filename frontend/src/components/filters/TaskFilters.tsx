import { Search } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useTaskStore } from '@/stores/taskStore'
import { useTagStore } from '@/stores/tagStore'
import type { TaskStatus, TaskPriority } from '@/types'
import { cn } from '@/lib/utils'

export function TaskFilters() {
  const { filters, setFilters, getFilteredTasks } = useTaskStore()
  const { tags } = useTagStore()
  const filteredTasks = getFilteredTasks()

  const selectedTagIds = filters.tags || []

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    if (value === '') {
      setFilters({ ...filters, status: undefined })
    } else {
      setFilters({ ...filters, status: [value as TaskStatus] })
    }
  }

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    if (value === '') {
      setFilters({ ...filters, priority: undefined })
    } else {
      setFilters({ ...filters, priority: [value as TaskPriority] })
    }
  }

  const handleDueDateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value
    setFilters({
      ...filters,
      dueDate:
        value === ''
          ? undefined
          : (value as 'overdue' | 'today' | 'this-week' | 'this-month'),
    })
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          value={filters.search || ''}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="pl-9"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Status</label>
          <Select
            value={filters.status?.[0] || ''}
            onChange={handleStatusChange}
          >
            <option value="">All</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
          </Select>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Priority</label>
          <Select
            value={filters.priority?.[0] || ''}
            onChange={handlePriorityChange}
          >
            <option value="">All</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </Select>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Due Date</label>
          <Select value={filters.dueDate || ''} onChange={handleDueDateChange}>
            <option value="">All</option>
            <option value="overdue">Overdue</option>
            <option value="today">Today</option>
            <option value="this-week">This Week</option>
            <option value="this-month">This Month</option>
          </Select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Tags</label>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => {
            const isSelected = selectedTagIds.includes(tag.id)
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => {
                  const newTagIds = isSelected
                    ? selectedTagIds.filter((id) => id !== tag.id)
                    : [...selectedTagIds, tag.id]
                  setFilters({
                    ...filters,
                    tags: newTagIds.length > 0 ? newTagIds : undefined,
                  })
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors',
                  isSelected
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                )}
                style={
                  isSelected
                    ? {}
                    : {
                        borderColor: tag.color,
                        borderWidth: '1px',
                        borderStyle: 'solid',
                      }
                }
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: tag.color }}
                />
                {tag.name}
              </button>
            )
          })}
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        Showing {filteredTasks.length} task
        {filteredTasks.length !== 1 ? 's' : ''}
      </div>
    </div>
  )
}
