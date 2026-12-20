import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'
import authRoutes from './routes/auth.js'
import portfolioRoutes from './routes/portfolio.js'
import mediaRoutes from './routes/media.js'

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

const app = express()

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        callback(null, true)
      } else {
        callback(new Error('Not allowed by CORS'))
      }
    },
  })
)
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', async (_req, res) => {
  try {
    if (process.env.MONGODB_URI) {
      await connectDB(process.env.MONGODB_URI)
    }
    res.json({ ok: true, service: 'portfolio-backend', dbConfigured: Boolean(process.env.MONGODB_URI) })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// Ensure MongoDB is connected before handling DB routes (required for Vercel Serverless)
app.use(['/api/auth', '/api/portfolio', '/api/media'], async (_req, res, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ error: 'JWT_SECRET is missing in environment variables' })
    }
    await connectDB(process.env.MONGODB_URI)
    return next()
  } catch (err) {
    console.error('Database connection error:', err.message)
    return res.status(500).json({ error: 'Database connection failed' })
  }
})

app.use('/api/auth', authRoutes)
app.use('/api/portfolio', portfolioRoutes)
app.use('/api/media', mediaRoutes)

// Multer & general error handler
app.use((err, _req, res, _next) => {
  void _next
  if (err?.message) {
    return res.status(400).json({ error: err.message })
  }
  return res.status(500).json({ error: 'Internal server error' })
})

export default app
