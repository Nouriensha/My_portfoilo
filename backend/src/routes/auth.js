import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { AdminUser } from '../models/AdminUser.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

async function ensureSeedAdmin() {
  const count = await AdminUser.countDocuments()
  if (count > 0) return

  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD || ''
  if (!email || !password) return

  const passwordHash = await bcrypt.hash(password, 12)
  await AdminUser.create({ email, passwordHash })
}

router.post('/login', async (req, res) => {
  try {
    await ensureSeedAdmin()

    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const admin = await AdminUser.findOne({ email })
    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const valid = await bcrypt.compare(password, admin.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const token = jwt.sign(
      { sub: admin._id.toString(), email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    return res.json({ token, email: admin.email })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ error: 'Authentication failed' })
  }
})

router.get('/me', requireAuth, (req, res) => {
  res.json({ email: req.admin.email })
})

router.put('/password', requireAuth, async (req, res) => {
  try {
    const currentPassword = String(req.body?.currentPassword || '')
    const newPassword = String(req.body?.newPassword || '')

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters' })
    }

    const admin = await AdminUser.findById(req.admin.sub)
    if (!admin) {
      return res.status(404).json({ error: 'Admin user not found' })
    }

    const valid = await bcrypt.compare(currentPassword, admin.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect' })
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 12)
    await admin.save()
    return res.json({ ok: true })
  } catch (err) {
    console.error('Password update error:', err)
    return res.status(500).json({ error: 'Failed to update password' })
  }
})

export default router
