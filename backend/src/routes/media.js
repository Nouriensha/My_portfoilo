import express from 'express'
import multer from 'multer'
import mongoose from 'mongoose'
import { Readable } from 'node:stream'
import { getMediaBucket } from '../config/db.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
])

const EXT_TO_MIME = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

function inferMimeFromFilename(filename = '') {
  const lower = String(filename).toLowerCase()
  const dot = lower.lastIndexOf('.')
  if (dot === -1) return null
  return EXT_TO_MIME[lower.slice(dot)] || null
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.has(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Unsupported file type. Allowed: JPG, PNG, WebP, SVG, PDF'))
    }
  },
})

router.post('/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided' })
  }

  try {
    const bucket = getMediaBucket()
    const category = String(req.body?.category || 'general')
    const filename = req.file.originalname || `upload-${Date.now()}`

    const uploadStream = bucket.openUploadStream(filename, {
      contentType: req.file.mimetype,
      metadata: {
        category,
        contentType: req.file.mimetype,
        uploadedBy: req.admin.email,
        uploadedAt: new Date().toISOString(),
      },
    })

    const readable = Readable.from(req.file.buffer)
    readable
      .pipe(uploadStream)
      .on('error', (err) => {
        console.error('GridFS upload error:', err)
        if (!res.headersSent) {
          res.status(500).json({ error: 'Failed to store file in MongoDB' })
        }
      })
      .on('finish', () => {
        const id = uploadStream.id.toString()
        res.status(201).json({
          id,
          url: `/api/media/${id}`,
          filename,
          contentType: req.file.mimetype,
          size: req.file.size,
        })
      })
  } catch (err) {
    console.error('Upload error:', err)
    res.status(500).json({ error: 'Upload failed' })
  }
})

router.get('/:id', async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid media ID' })
  }

  try {
    const bucket = getMediaBucket()
    const objectId = new mongoose.Types.ObjectId(id)
    const files = await bucket.find({ _id: objectId }).toArray()
    if (!files || files.length === 0) {
      return res.status(404).json({ error: 'Media not found' })
    }

    const fileDoc = files[0]
    const contentType =
      fileDoc.metadata?.contentType ||
      fileDoc.contentType ||
      inferMimeFromFilename(fileDoc.filename) ||
      'application/octet-stream'
    const safeName = String(fileDoc.filename || id).replace(/["\r\n]/g, '_')
    const disposition = req.query?.download === '1' ? 'attachment' : 'inline'

    res.setHeader('Content-Type', contentType)
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`)
    res.setHeader('Cache-Control', 'public, max-age=86400')

    const downloadStream = bucket.openDownloadStream(objectId)
    downloadStream.on('error', () => {
      if (!res.headersSent) {
        res.status(404).json({ error: 'Failed to stream media' })
      }
    })
    return downloadStream.pipe(res)
  } catch (err) {
    console.error('Stream media error:', err)
    return res.status(500).json({ error: 'Failed to load media' })
  }
})

router.delete('/:id', requireAuth, async (req, res) => {
  const { id } = req.params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: 'Invalid media ID' })
  }

  try {
    const bucket = getMediaBucket()
    await bucket.delete(new mongoose.Types.ObjectId(id))
    return res.json({ ok: true })
  } catch (err) {
    console.error('Delete media error:', err)
    return res.status(404).json({ error: 'Media not found or already deleted' })
  }
})

export default router
