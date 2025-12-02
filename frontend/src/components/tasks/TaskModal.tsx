import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useTaskStore } from '@/stores/taskStore'
import { useTaskForm } from './hooks/useTaskForm'
import { TaskFormFields } from './TaskFormFields'
import { TaskFormActions } from './TaskFormActions'
import type { TimePeriod } from '@/lib/utils'

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  taskId?: string
  initialTimePeriod?: TimePeriod
}

export function TaskModal({
  isOpen,
  onClose,
  taskId,
  initialTimePeriod,
}: TaskModalProps) {
  const { deleteTask } = useTaskStore()
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)

  const {
    register,
    handleSubmit,
    errors,
    setValue,
    watch,
    selectedTags,
    setSelectedTags,
    task,
  } = useTaskForm({
    taskId,
    initialTimePeriod,
    onClose,
  })

  const handleDelete = () => {
    setIsDeleteConfirmOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (task) {
      deleteTask(task.id)
      onClose()
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task ? 'Edit Task' : 'Create New Task'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <TaskFormFields
          register={register}
          errors={errors}
          setValue={setValue}
          watch={watch}
          selectedTags={selectedTags}
          setSelectedTags={setSelectedTags}
        />

        <TaskFormActions
          task={task}
          onDelete={handleDelete}
          onClose={onClose}
        />
      </form>

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </Modal>
  )
}
