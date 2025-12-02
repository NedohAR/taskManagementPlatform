import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useTaskStore } from '@/stores/taskStore'
import { useProjectStore } from '@/stores/projectStore'
import { useTagStore } from '@/stores/tagStore'
import { AccountSettings } from './AccountSettings'
import { Download, Upload, Trash2, Database } from 'lucide-react'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import type { Task, Project, Tag } from '@/types'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { tasks } = useTaskStore()
  const { projects } = useProjectStore()
  const { tags } = useTagStore()
  const [isClearDataConfirmOpen, setIsClearDataConfirmOpen] = useState(false)
  const [isImportConfirmOpen, setIsImportConfirmOpen] = useState(false)
  const [importData, setImportData] = useState<{
    tasks?: Task[]
    projects?: Project[]
    tags?: Tag[]
  } | null>(null)

  const handleExport = () => {
    const data = {
      tasks,
      projects,
      tags,
      exportDate: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `task-management-backup-${
      new Date().toISOString().split('T')[0]
    }.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target?.result as string)
            setImportData(data)
            setIsImportConfirmOpen(true)
          } catch (error) {
            console.error('Invalid file format', error)
          }
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  const handleImportConfirm = () => {
    console.log('Import data:', importData)
    setIsImportConfirmOpen(false)
    setImportData(null)
  }

  const handleClearData = () => {
    setIsClearDataConfirmOpen(true)
  }

  const handleClearDataConfirm = () => {
    localStorage.clear()
    window.location.reload()
  }

  const stats = {
    tasks: tasks.length,
    projects: projects.length,
    tags: tags.length,
  }

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Settings">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Account</h3>
            <AccountSettings />
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Data Management</h3>
            <div className="space-y-3">
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <Database className="h-5 w-5" />
                    <div>
                      <p className="font-medium">Statistics</p>
                      <p className="text-sm text-muted-foreground">
                        {stats.tasks} tasks, {stats.projects} projects,{' '}
                        {stats.tags} tags
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleExport}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Data
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleImport}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import Data
                </Button>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4 text-destructive">
              Danger Zone
            </h3>
            <div className="p-3 border border-destructive rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Clear All Data</p>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete all tasks, projects, and tags
                  </p>
                </div>
                <Button
                  variant="destructive"
                  onClick={handleClearData}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear All
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={isClearDataConfirmOpen}
        onClose={() => setIsClearDataConfirmOpen(false)}
        onConfirm={handleClearDataConfirm}
        title="Clear All Data"
        message="Are you absolutely sure? This will permanently delete all tasks, projects, tags, and settings. This action cannot be undone."
        confirmText="Yes, Clear All"
        cancelText="Cancel"
        variant="destructive"
      />

      <ConfirmDialog
        isOpen={isImportConfirmOpen}
        onClose={() => {
          setIsImportConfirmOpen(false)
          setImportData(null)
        }}
        onConfirm={handleImportConfirm}
        title="Import Data"
        message="This will replace all existing data with the imported data. Are you sure you want to continue?"
        confirmText="Import"
        cancelText="Cancel"
        variant="default"
      />
    </>
  )
}
