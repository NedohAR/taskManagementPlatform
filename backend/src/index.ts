import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import tasksRoutes from './routes/tasks.js'
import projectsRoutes from './routes/projects.js'
import tagsRoutes from './routes/tags.js'

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/tasks', tasksRoutes)
app.use('/api/projects', projectsRoutes)
app.use('/api/tags', tagsRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' })
})

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})
