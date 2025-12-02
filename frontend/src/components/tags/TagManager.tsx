import { useState } from 'react'
import { useTagStore } from '@/stores/tagStore'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { TagModal } from './TagModal'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function TagManager() {
  const { tags, deleteTag } = useTagStore()
  const [isTagModalOpen, setIsTagModalOpen] = useState(false)
  const [editingTagId, setEditingTagId] = useState<string | undefined>()
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [tagToDelete, setTagToDelete] = useState<string | null>(null)

  const handleEdit = (tagId: string) => {
    setEditingTagId(tagId)
    setIsTagModalOpen(true)
  }

  const handleDelete = (tagId: string) => {
    setTagToDelete(tagId)
    setIsDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (tagToDelete) {
      deleteTag(tagToDelete)
      setTagToDelete(null)
    }
  }

  const handleClose = () => {
    setIsTagModalOpen(false)
    setEditingTagId(undefined)
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Tags</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsTagModalOpen(true)}
          >
            <Plus className="h-4 w-4 mr-1" />
            New Tag
          </Button>
        </div>

        <div className="space-y-2">
          {tags.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No tags yet. Create your first tag!
            </p>
          ) : (
            tags.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: tag.color }}
                  />
                  <span className="font-medium">{tag.name}</span>
                  <span
                    className="text-xs px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: `${tag.color}20`,
                      color: tag.color,
                    }}
                  >
                    {tag.color}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(tag.id)}
                    className="h-8 w-8"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(tag.id)}
                    className="h-8 w-8 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <TagModal
        isOpen={isTagModalOpen}
        onClose={handleClose}
        tagId={editingTagId}
      />

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false)
          setTagToDelete(null)
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Tag"
        message="Are you sure you want to delete this tag? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </>
  )
}
