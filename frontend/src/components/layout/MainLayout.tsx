import { useEffect } from 'react'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { KanbanBoard } from '@/components/kanban/KanbanBoard'
import { TaskModal } from '@/components/tasks/TaskModal'
import { BoardViewToggle } from './BoardViewToggle'
import { FiltersDropdown } from './FiltersDropdown'
import { useTaskStore } from '@/stores/taskStore'
import { useState } from 'react'

export function MainLayout() {
  const { selectedTaskId, setSelectedTask, getTaskById } = useTaskStore()
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [isLoginOpen, setIsLoginOpen] = useState(false)

  useEffect(() => {
    const task = selectedTaskId ? getTaskById(selectedTaskId) : null
    if (task) {
      setIsTaskModalOpen(true)
    }
  }, [selectedTaskId, getTaskById])

  const handleCloseTaskModal = () => {
    setIsTaskModalOpen(false)
    setSelectedTask(null)
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      <Header onLoginClick={() => setIsLoginOpen(true)} />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden relative">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Kanban Board</h2>
              <div className="flex items-center gap-2">
                <BoardViewToggle />
                <FiltersDropdown />
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-auto px-4 pb-4">
            <KanbanBoard />
          </div>
        </main>
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={handleCloseTaskModal}
        taskId={selectedTaskId || undefined}
      />
    </div>
  )
}

