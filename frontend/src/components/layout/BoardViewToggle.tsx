import { Button } from '@/components/ui/Button'
import { Calendar, ListTodo } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'

export function BoardViewToggle() {
  const { boardViewMode, setBoardViewMode } = useUIStore()

  return (
    <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
      <Button
        variant={boardViewMode === 'time' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => setBoardViewMode('time')}
        className="flex items-center gap-1.5"
      >
        <Calendar className="h-4 w-4" />
        <span>By Time</span>
      </Button>
      <Button
        variant={boardViewMode === 'status' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => setBoardViewMode('status')}
        className="flex items-center gap-1.5"
      >
        <ListTodo className="h-4 w-4" />
        <span>By Status</span>
      </Button>
    </div>
  )
}

