import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'
import authRoutes from './routes/auth.js'
import portfolioRoutes from './routes/portfolio.js'
import mediaRoutes from './routes/media.js'

const PORT = Number(process.env.PORT || 5000)

if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is required in backend/.env')
  process.exit(1)
}

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:4173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

const app = express()

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
      } else {
        callback(new Error('Not allowed by CORS'))
      }
    },
  })
)
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'portfolio-backend' })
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

connectDB(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Portfolio backend running on http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message)
    process.exit(1)
  })
