import express from 'express'
import { authenticate, type AuthRequest } from '../middleware/auth.js'
import { tags } from '../db/tags.js'

const router = express.Router()

router.use(authenticate)

router.get('/', (req: AuthRequest, res) => {
  const userTags = tags.filter((tag) => tag.userId === req.userId)
  res.json(userTags)
})

router.get('/:id', (req: AuthRequest, res) => {
  const tag = tags.find((t) => t.id === req.params.id && t.userId === req.userId)
  if (!tag) {
    return res.status(404).json({ error: 'Tag not found' })
  }
  res.json(tag)
})

router.post('/', (req: AuthRequest, res) => {
  const newTag = {
    ...req.body,
    id: `tag-${Date.now()}`,
    userId: req.userId!,
  }
  tags.push(newTag)
  res.status(201).json(newTag)
})

router.put('/:id', (req: AuthRequest, res) => {
  const tagIndex = tags.findIndex(
    (t) => t.id === req.params.id && t.userId === req.userId
  )
  if (tagIndex === -1) {
    return res.status(404).json({ error: 'Tag not found' })
  }

  tags[tagIndex] = {
    ...tags[tagIndex],
    ...req.body,
  }
  res.json(tags[tagIndex])
})

router.delete('/:id', (req: AuthRequest, res) => {
  const tagIndex = tags.findIndex(
    (t) => t.id === req.params.id && t.userId === req.userId
  )
  if (tagIndex === -1) {
    return res.status(404).json({ error: 'Tag not found' })
  }

  tags.splice(tagIndex, 1)
  res.json({ message: 'Tag deleted' })
})

export default router

