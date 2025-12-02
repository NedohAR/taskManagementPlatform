import { Plus, Settings, Tag } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useProjectStore } from '@/stores/projectStore'
import { useUIStore } from '@/stores/uiStore'
import { useState } from 'react'
import { ProjectModal } from '../projects/ProjectModal'
import { TagManager } from '../tags/TagManager'
import { SettingsModal } from '../settings/SettingsModal'
import { Modal } from '@/components/ui/Modal'
import { cn } from '@/lib/utils'

export function Sidebar() {
  const { projects, selectedProjectId, setSelectedProject } = useProjectStore()
  const { sidebarOpen } = useUIStore()
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false)
  const [isTagManagerOpen, setIsTagManagerOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  if (!sidebarOpen) return null

  return (
    <>
      <aside className="w-64 border-r bg-card p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-lg">Projects</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsProjectModalOpen(true)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-1">
          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => setSelectedProject(project.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                selectedProjectId === project.id
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent'
              )}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: project.color }}
              />
              <span className="flex-1 text-left">{project.name}</span>
            </button>
          ))}
        </div>

        <div className="pt-4 border-t space-y-1">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => setIsTagManagerOpen(true)}
          >
            <Tag className="h-4 w-4 mr-2" />
            Manage Tags
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => setIsSettingsOpen(true)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </aside>

      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
      />
      <Modal
        isOpen={isTagManagerOpen}
        onClose={() => setIsTagManagerOpen(false)}
        title="Manage Tags"
      >
        <TagManager />
      </Modal>
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  )
}
