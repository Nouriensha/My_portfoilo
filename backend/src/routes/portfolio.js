import express from 'express'
import { PortfolioContent } from '../models/PortfolioContent.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

router.get('/', async (_req, res) => {
  try {
    const doc = await PortfolioContent.findOne({ slug: 'main' }).lean()
    if (!doc) {
      return res.json({ initialized: false })
    }
    return res.json({
      initialized: true,
      profile: doc.profile,
      skills: doc.skills,
      projects: doc.projects,
      certificates: doc.certificates,
      resumeUrl: doc.resumeUrl,
      resumeFileName: doc.resumeFileName,
      updatedAt: doc.updatedAt,
    })
  } catch (err) {
    console.error('Fetch portfolio error:', err)
    return res.status(500).json({ error: 'Failed to fetch portfolio content' })
  }
})

router.put('/', requireAuth, async (req, res) => {
  try {
    const { profile, skills, projects, certificates, resumeUrl, resumeFileName } = req.body || {}
    if (!profile || !Array.isArray(skills) || !Array.isArray(projects) || !Array.isArray(certificates)) {
      return res.status(400).json({ error: 'Invalid portfolio payload' })
    }

    const updated = await PortfolioContent.findOneAndUpdate(
      { slug: 'main' },
      {
        slug: 'main',
        profile,
        skills,
        projects,
        certificates,
        resumeUrl: String(resumeUrl || ''),
        resumeFileName: String(resumeFileName || 'Nouriensha_Nasar_Resume.pdf'),
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean()

    return res.json({
      initialized: true,
      profile: updated.profile,
      skills: updated.skills,
      projects: updated.projects,
      certificates: updated.certificates,
      resumeUrl: updated.resumeUrl,
      resumeFileName: updated.resumeFileName,
      updatedAt: updated.updatedAt,
    })
  } catch (err) {
    console.error('Save portfolio error:', err)
    return res.status(500).json({ error: 'Failed to save portfolio content' })
  }
})

export default router
