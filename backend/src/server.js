import 'dotenv/config'
import app from './app.js'
import { connectDB } from './config/db.js'

const PORT = Number(process.env.PORT || 5000)

if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is required in backend/.env')
  process.exit(1)
}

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
