import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { users } from '../db/users.js'
import { authenticate, type AuthRequest } from '../middleware/auth.js'

const router = express.Router()

const JWT_SECRET =
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = registerSchema.parse(req.body)

    const existingUser = users.find((u) => u.email === email)
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = {
      id: `user-${Date.now()}`,
      email,
      name,
      password: hashedPassword,
      createdAt: new Date().toISOString(),
    }

    users.push(newUser)

    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email },
      JWT_SECRET,
      {
        expiresIn: '7d',
      }
    )

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues[0].message })
    }
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body)

    const user = users.find((u) => u.email === email)
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '7d',
    })

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues[0].message })
    }
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) {
      return res.status(401).json({ error: 'No token provided' })
    }

    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: string
      email: string
    }
    const user = users.find((u) => u.id === decoded.userId)

    if (!user) {
      return res.status(401).json({ error: 'User not found' })
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' })
  }
})

router.put('/profile', authenticate, async (req: AuthRequest, res) => {
  try {
    const updateSchema = z.object({
      name: z.string().min(1).optional(),
    })

    const { name } = updateSchema.parse(req.body)
    const user = users.find((u) => u.id === req.userId)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    if (name) {
      user.name = name
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues[0].message })
    }
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.put('/password', authenticate, async (req: AuthRequest, res) => {
  try {
    const passwordSchema = z.object({
      currentPassword: z.string().min(1),
      newPassword: z.string().min(6),
    })

    const { currentPassword, newPassword } = passwordSchema.parse(req.body)
    const user = users.find((u) => u.id === req.userId)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' })
    }

    user.password = await bcrypt.hash(newPassword, 10)

    res.json({ message: 'Password updated successfully' })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.issues[0].message })
    }
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.delete('/account', authenticate, async (req: AuthRequest, res) => {
  try {
    const userIndex = users.findIndex((u) => u.id === req.userId)
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' })
    }

    users.splice(userIndex, 1)
    res.json({ message: 'Account deleted successfully' })
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
