import express from 'express'
import { authenticate, type AuthRequest } from '../middleware/auth.js'
import { tasks } from '../db/tasks.js'

const router = express.Router()

router.use(authenticate)

router.get('/', (req: AuthRequest, res) => {
  const userTasks = tasks.filter((task) => task.userId === req.userId)
  res.json(userTasks)
})

router.get('/:id', (req: AuthRequest, res) => {
  const task = tasks.find(
    (t) => t.id === req.params.id && t.userId === req.userId
  )
  if (!task) {
    return res.status(404).json({ error: 'Task not found' })
  }
  res.json(task)
})

router.post('/', (req: AuthRequest, res) => {
  const newTask = {
    ...req.body,
    id: `task-${Date.now()}`,
    userId: req.userId!,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  tasks.push(newTask)
  res.status(201).json(newTask)
})

router.put('/:id', (req: AuthRequest, res) => {
  const taskIndex = tasks.findIndex(
    (t) => t.id === req.params.id && t.userId === req.userId
  )
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' })
  }

  tasks[taskIndex] = {
    ...tasks[taskIndex],
    ...req.body,
    updatedAt: new Date().toISOString(),
  }
  res.json(tasks[taskIndex])
})

router.delete('/:id', (req: AuthRequest, res) => {
  const taskIndex = tasks.findIndex(
    (t) => t.id === req.params.id && t.userId === req.userId
  )
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' })
  }

  tasks.splice(taskIndex, 1)
  res.json({ message: 'Task deleted' })
})

export default router
