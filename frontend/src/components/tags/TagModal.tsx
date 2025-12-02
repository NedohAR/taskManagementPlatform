import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useTagStore } from '@/stores/tagStore'
import { Trash2 } from 'lucide-react'

const tagSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Invalid color format'),
})

type TagFormData = z.infer<typeof tagSchema>

interface TagModalProps {
  isOpen: boolean
  onClose: () => void
  tagId?: string
}

export function TagModal({ isOpen, onClose, tagId }: TagModalProps) {
  const { addTag, updateTag, deleteTag, getTagById } = useTagStore()
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)

  const tag = tagId ? getTagById(tagId) : null

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<TagFormData>({
    resolver: zodResolver(tagSchema),
    defaultValues: {
      name: '',
      color: '#3b82f6',
    },
  })

  const colorValue = watch('color')

  useEffect(() => {
    if (isOpen) {
      if (tag) {
        setValue('name', tag.name)
        setValue('color', tag.color)
      } else {
        reset({
          name: '',
          color: '#3b82f6',
        })
      }
    }
  }, [tag, isOpen, setValue, reset])

  const onSubmit = (data: TagFormData) => {
    if (tag) {
      updateTag(tag.id, {
        name: data.name,
        color: data.color,
      })
    } else {
      addTag({
        name: data.name,
        color: data.color,
      })
    }
    onClose()
    reset()
  }

  const handleDelete = () => {
    setIsDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (tag) {
      deleteTag(tag.id)
      onClose()
      reset()
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={tag ? 'Edit Tag' : 'Create New Tag'}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Name *</label>
          <Input {...register('name')} placeholder="Enter tag name" />
          {errors.name && (
            <p className="text-sm text-destructive mt-1">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Color *</label>
          <div className="flex items-center gap-3">
            <Input
              type="color"
              value={colorValue || '#3b82f6'}
              onChange={(e) => setValue('color', e.target.value)}
              className="w-20 h-10 cursor-pointer"
            />
            <Input
              type="text"
              value={colorValue || '#3b82f6'}
              onChange={(e) => {
                const value = e.target.value
                if (/^#[0-9A-F]{6}$/i.test(value)) {
                  setValue('color', value, { shouldValidate: true })
                } else {
                  setValue('color', value, { shouldValidate: false })
                }
              }}
              placeholder="#3b82f6"
              className="flex-1"
            />
          </div>
          {errors.color && (
            <p className="text-sm text-destructive mt-1">
              {errors.color.message}
            </p>
          )}
        </div>

        <div className="flex justify-between items-center pt-4">
          {tag && (
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              className="flex items-center gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          )}
          <div className="flex gap-2 ml-auto">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{tag ? 'Update' : 'Create'}</Button>
          </div>
        </div>
      </form>

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Tag"
        message="Are you sure you want to delete this tag? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </Modal>
  )
}
