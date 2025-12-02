import express from 'express'
import { authenticate, type AuthRequest } from '../middleware/auth.js'
import { projects } from '../db/projects.js'

const router = express.Router()

router.use(authenticate)

router.get('/', (req: AuthRequest, res) => {
  const userProjects = projects.filter(
    (project) => project.userId === req.userId
  )
  res.json(userProjects)
})

router.get('/:id', (req: AuthRequest, res) => {
  const project = projects.find(
    (p) => p.id === req.params.id && p.userId === req.userId
  )
  if (!project) {
    return res.status(404).json({ error: 'Project not found' })
  }
  res.json(project)
})

router.post('/', (req: AuthRequest, res) => {
  const newProject = {
    ...req.body,
    id: `project-${Date.now()}`,
    userId: req.userId!,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  projects.push(newProject)
  res.status(201).json(newProject)
})

router.put('/:id', (req: AuthRequest, res) => {
  const projectIndex = projects.findIndex(
    (p) => p.id === req.params.id && p.userId === req.userId
  )
  if (projectIndex === -1) {
    return res.status(404).json({ error: 'Project not found' })
  }

  projects[projectIndex] = {
    ...projects[projectIndex],
    ...req.body,
    updatedAt: new Date().toISOString(),
  }
  res.json(projects[projectIndex])
})

router.delete('/:id', (req: AuthRequest, res) => {
  const projectIndex = projects.findIndex(
    (p) => p.id === req.params.id && p.userId === req.userId
  )
  if (projectIndex === -1) {
    return res.status(404).json({ error: 'Project not found' })
  }

  projects.splice(projectIndex, 1)
  res.json({ message: 'Project deleted' })
})

export default router
