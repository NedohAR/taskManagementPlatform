import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { users } from '../db/users.js'

const JWT_SECRET =
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'

export interface AuthRequest extends Request {
  userId?: string
  user?: {
    id: string
    email: string
    name: string
  }
}

export const authenticate = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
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

    req.userId = user.id
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
    }

    next()
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' })
  }
}
