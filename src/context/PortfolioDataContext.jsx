/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { PROFILE as DEFAULT_PROFILE } from '../data/profile.js'
import { SKILL_CATEGORIES as DEFAULT_SKILLS } from '../data/skills.js'
import { PROJECTS as DEFAULT_PROJECTS } from '../data/projects.js'
import defaultResumePdf from '../data/Nouriensha_Nasar_Resume.pdf'
import {
  checkBackendHealth,
  fetchPortfolioContent,
  savePortfolioContent,
} from '../lib/api.js'

const STORAGE_KEY = 'portfolio-cms-data-v1'

export const DEFAULT_CERTIFICATES = [
  {
    id: 'mern',
    index: '01',
    title: 'MERN Stack Development',
    issuer: 'KGiSL Micro College',
    date: 'Nov 2024',
    type: 'Certification',
    image: '/certs/cert-mern.svg',
    highlights: [
      'Full-stack MongoDB, Express.js, React, and Node.js architecture',
      'REST API design, authentication & CRUD data workflows',
      'Component-driven UI engineering and state management',
    ],
  },
  {
    id: 'deloitte',
    index: '02',
    title: 'Data Analytics Job Simulation',
    issuer: 'Deloitte Australia (Forage)',
    date: 'Virtual Simulation',
    type: 'Industry Simulation',
    image: '/certs/cert-deloitte.svg',
    highlights: [
      'Practical enterprise data analysis & forensic problem solving',
      'Data cleaning, classification, and dashboard interpretation',
      'Communicating structured findings to business stakeholders',
    ],
  },
  {
    id: 'cyber',
    index: '03',
    title: 'Cyber Hygiene & Offensive Security',
    issuer: 'Hackup Technology / TANCCAO',
    date: 'Workshop',
    type: 'Security Training',
    image: '/certs/cert-cyber.svg',
    highlights: [
      'Core cyber hygiene practices & secure application habits',
      'Offensive security fundamentals and threat awareness',
      'Identifying common web & system vulnerabilities',
    ],
  },
]

function getDefaultState() {
  return {
    profile: DEFAULT_PROFILE,
    skills: DEFAULT_SKILLS,
    projects: DEFAULT_PROJECTS,
    certificates: DEFAULT_CERTIFICATES,
    resumeUrl: defaultResumePdf,
    resumeFileName: 'Nouriensha_Nasar_Resume.pdf',
  }
}

function loadInitialState() {
  const defaults = getDefaultState()
  if (typeof window === 'undefined') return defaults
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw)
    return {
      profile: { ...defaults.profile, ...(parsed.profile || {}) },
      skills: Array.isArray(parsed.skills) ? parsed.skills : defaults.skills,
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : defaults.certificates,
      resumeUrl: parsed.resumeUrl || defaults.resumeUrl,
      resumeFileName: parsed.resumeFileName || defaults.resumeFileName,
    }
  } catch {
    return defaults
  }
}

const PortfolioDataContext = createContext(null)

export function PortfolioDataProvider({ children }) {
  const [data, setData] = useState(loadInitialState)
  const [backendOnline, setBackendOnline] = useState(false)
  const [storageWarning, setStorageWarning] = useState('')

  useEffect(() => {
    let cancelled = false
    async function hydrateFromMongo() {
      try {
        await checkBackendHealth()
        if (cancelled) return
        setBackendOnline(true)
        const remote = await fetchPortfolioContent()
        if (!cancelled && remote?.initialized) {
          const normalizedProjects = Array.isArray(remote.projects)
            ? remote.projects.map((p) => ({
                ...p,
                repoUrl:
                  !p.repoUrl || p.repoUrl === 'https://github.com' || p.repoUrl === 'https://github.com/'
                    ? 'https://github.com/Nouriensha'
                    : p.repoUrl,
              }))
            : remote.projects
          const next = {
            profile: remote.profile,
            skills: remote.skills,
            projects: normalizedProjects,
            certificates: remote.certificates,
            resumeUrl: remote.resumeUrl || defaultResumePdf,
            resumeFileName: remote.resumeFileName || 'Nouriensha_Nasar_Resume.pdf',
          }
          setData(next)
          try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
          } catch {
            // Ignore local cache limit
          }
        }
      } catch {
        if (!cancelled) setBackendOnline(false)
      }
    }
    hydrateFromMongo()
    return () => {
      cancelled = true
    }
  }, [])

  const persistLocal = useCallback((nextData) => {
    setData(nextData)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData))
      setStorageWarning('')
    } catch {
      setStorageWarning(
        'Saved in memory for this session, but browser storage is full.'
      )
    }
  }, [])

  const saveToMongo = useCallback(
    async (token, overrideData = null) => {
      const payload = overrideData || data
      const saved = await savePortfolioContent(token, payload)
      if (saved?.initialized) {
        persistLocal({
          profile: saved.profile,
          skills: saved.skills,
          projects: saved.projects,
          certificates: saved.certificates,
          resumeUrl: saved.resumeUrl || defaultResumePdf,
          resumeFileName: saved.resumeFileName || 'Nouriensha_Nasar_Resume.pdf',
        })
      }
      return saved
    },
    [data, persistLocal]
  )

  const updateProfile = useCallback(
    (updater) => {
      const nextProfile = typeof updater === 'function' ? updater(data.profile) : { ...data.profile, ...updater }
      persistLocal({ ...data, profile: nextProfile })
    },
    [data, persistLocal]
  )

  const updateSkills = useCallback(
    (nextSkills) => persistLocal({ ...data, skills: nextSkills }),
    [data, persistLocal]
  )

  const updateProjects = useCallback(
    (nextProjects) => persistLocal({ ...data, projects: nextProjects }),
    [data, persistLocal]
  )

  const updateCertificates = useCallback(
    (nextCertificates) => persistLocal({ ...data, certificates: nextCertificates }),
    [data, persistLocal]
  )

  const updateResume = useCallback(
    (resumeUrl, resumeFileName) => persistLocal({ ...data, resumeUrl, resumeFileName }),
    [data, persistLocal]
  )

  const resetAll = useCallback(() => {
    const defaults = getDefaultState()
    setData(defaults)
    setStorageWarning('')
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore
    }
  }, [])

  const value = useMemo(
    () => ({
      ...data,
      backendOnline,
      storageWarning,
      updateProfile,
      updateSkills,
      updateProjects,
      updateCertificates,
      updateResume,
      saveToMongo,
      resetAll,
    }),
    [
      data,
      backendOnline,
      storageWarning,
      updateProfile,
      updateSkills,
      updateProjects,
      updateCertificates,
      updateResume,
      saveToMongo,
      resetAll,
    ]
  )

  return <PortfolioDataContext.Provider value={value}>{children}</PortfolioDataContext.Provider>
}

export function usePortfolioData() {
  const ctx = useContext(PortfolioDataContext)
  if (!ctx) {
    throw new Error('usePortfolioData must be used within PortfolioDataProvider')
  }
  return ctx
}
