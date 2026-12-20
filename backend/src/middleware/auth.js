import jwt from 'jsonwebtoken'

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  const token = header.slice(7).trim()
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.admin = payload
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' })
  }
}
