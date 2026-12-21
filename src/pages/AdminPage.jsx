import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  Cloud,
  Cpu,
  Database,
  Download,
  Eye,
  EyeOff,
  FileUp,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  User,
} from 'lucide-react'
import { GlassSurface } from '../components/glass/GlassSurface.jsx'
import { GlassPillButton } from '../components/glass/GlassPillButton.jsx'
import { usePortfolioData } from '../context/PortfolioDataContext.jsx'
import { useSound } from '../context/SoundContext.jsx'
import { changeAdminPassword, loginAdmin, uploadMediaFile, verifySession } from '../lib/api.js'

const DEFAULT_PASSCODE_HASH =
  import.meta.env.VITE_ADMIN_PASSCODE_HASH ||
  'c7f07c5e2a9e7014e636b0b6bc51580eb5a8c31b9792806328b752c67aab3314'
const PASSCODE_STORAGE_KEY = 'portfolio-admin-passhash-v1'
const SESSION_KEY = 'portfolio-admin-unlocked'
const TOKEN_KEY = 'portfolio-admin-jwt'

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text)
  const digest = await window.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

const TABS = [
  { id: 'profile', label: 'Profile & Media', icon: User },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'security', label: 'Security & Backup', icon: KeyRound },
]

export default function AdminPage() {
  const {
    profile,
    skills,
    projects,
    certificates,
    resumeUrl,
    resumeFileName,
    backendOnline,
    storageWarning,
    updateProfile,
    updateSkills,
    updateProjects,
    updateCertificates,
    updateResume,
    saveToMongo,
    resetAll,
  } = usePortfolioData()
  const { sfx } = useSound()

  const [token, setToken] = useState(() => {
    if (typeof window === 'undefined') return ''
    return window.sessionStorage.getItem(TOKEN_KEY) || ''
  })
  const [unlocked, setUnlocked] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.sessionStorage.getItem(SESSION_KEY) === 'true'
  })
  const [email, setEmail] = useState(profile.email || 'nourienshanasar@gmail.com')
  const [passcode, setPasscode] = useState('')
  const [showPasscode, setShowPasscode] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [savingMongo, setSavingMongo] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [toast, setToast] = useState('')

  // Password change state
  const [currentPass, setCurrentPass] = useState('')
  const [newPasscode, setNewPasscode] = useState('')
  const [confirmPasscode, setConfirmPasscode] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  useEffect(() => {
    if (!backendOnline || !token) return
    verifySession(token).catch(() => {
      setToken('')
      setUnlocked(false)
      window.sessionStorage.removeItem(TOKEN_KEY)
      window.sessionStorage.removeItem(SESSION_KEY)
    })
  }, [backendOnline, token])

  const notify = (msg) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3200)
  }

  const getActiveHash = () => {
    try {
      return window.localStorage.getItem(PASSCODE_STORAGE_KEY) || DEFAULT_PASSCODE_HASH
    } catch {
      return DEFAULT_PASSCODE_HASH
    }
  }

  const handleUnlock = async (e) => {
    e.preventDefault()
    if (!passcode.trim()) {
      sfx.error()
      setAuthError('Enter your admin password.')
      return
    }

    if (backendOnline) {
      setAuthLoading(true)
      try {
        const res = await loginAdmin(email.trim(), passcode.trim())
        sfx.success()
        setAuthError('')
        setPasscode('')
        setToken(res.token)
        setUnlocked(true)
        window.sessionStorage.setItem(TOKEN_KEY, res.token)
        window.sessionStorage.setItem(SESSION_KEY, 'true')
      } catch (err) {
        sfx.error()
        setAuthError(err.message || 'Invalid credentials.')
      } finally {
        setAuthLoading(false)
      }
      return
    }

    const enteredHash = await sha256Hex(passcode.trim())
    if (enteredHash === getActiveHash()) {
      sfx.success()
      setAuthError('')
      setPasscode('')
      setUnlocked(true)
      window.sessionStorage.setItem(SESSION_KEY, 'true')
    } else {
      sfx.error()
      setAuthError('Incorrect passcode. Please try again.')
    }
  }

  const handleLogout = () => {
    sfx.click()
    setUnlocked(false)
    setToken('')
    try {
      window.sessionStorage.removeItem(SESSION_KEY)
      window.sessionStorage.removeItem(TOKEN_KEY)
    } catch {
      // Ignore
    }
  }

  const handleSaveToMongo = async (overridePayload = null) => {
    if (!backendOnline || !token) {
      notify('Saved locally (start MongoDB backend to sync to database).')
      return
    }
    setSavingMongo(true)
    try {
      await saveToMongo(token, overridePayload)
      sfx.success()
      notify('Saved all portfolio changes to MongoDB.')
    } catch (err) {
      sfx.error()
      notify(err.message || 'Failed to save to MongoDB.')
    } finally {
      setSavingMongo(false)
    }
  }

  const uploadOrRead = async (file, category) => {
    if (backendOnline && token) {
      const uploaded = await uploadMediaFile(token, file, category)
      return uploaded.url
    }
    return readFileAsDataUrl(file)
  }

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const url = await uploadOrRead(file, 'avatar')
      const nextProfile = { ...profile, avatarUrl: url }
      updateProfile(nextProfile)
      if (backendOnline && token) {
        await saveToMongo(token, {
          profile: nextProfile,
          skills,
          projects,
          certificates,
          resumeUrl,
          resumeFileName,
        })
      }
      sfx.success()
      notify(backendOnline ? 'Profile photo uploaded to MongoDB.' : 'Profile photo updated locally.')
    } catch (err) {
      sfx.error()
      notify(err.message || 'Upload failed.')
    }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const url = await uploadOrRead(file, 'resume')
      updateResume(url, file.name)
      if (backendOnline && token) {
        await saveToMongo(token, {
          profile,
          skills,
          projects,
          certificates,
          resumeUrl: url,
          resumeFileName: file.name,
        })
      }
      sfx.success()
      notify(backendOnline ? `Uploaded ${file.name} to MongoDB.` : `Updated resume locally: ${file.name}`)
    } catch (err) {
      sfx.error()
      notify(err.message || 'Resume upload failed.')
    }
  }

  const handleProjectImageUpload = async (index, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const url = await uploadOrRead(file, 'project')
      const nextProjects = projects.map((p, i) => (i === index ? { ...p, imageUrl: url } : p))
      updateProjects(nextProjects)
      if (backendOnline && token) {
        await saveToMongo(token, {
          profile,
          skills,
          projects: nextProjects,
          certificates,
          resumeUrl,
          resumeFileName,
        })
      }
      sfx.success()
      notify(backendOnline ? 'Project image uploaded to MongoDB.' : 'Project image updated locally.')
    } catch (err) {
      sfx.error()
      notify(err.message || 'Project image upload failed.')
    }
  }

  const handleCertImageUpload = async (index, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const url = await uploadOrRead(file, 'certificate')
      const nextCerts = certificates.map((c, i) => (i === index ? { ...c, image: url } : c))
      updateCertificates(nextCerts)
      if (backendOnline && token) {
        await saveToMongo(token, {
          profile,
          skills,
          projects,
          certificates: nextCerts,
          resumeUrl,
          resumeFileName,
        })
      }
      sfx.success()
      notify(backendOnline ? 'Certificate image uploaded to MongoDB.' : 'Certificate image updated locally.')
    } catch (err) {
      sfx.error()
      notify(err.message || 'Certificate upload failed.')
    }
  }

  const handleExportJson = () => {
    const payload = JSON.stringify({ profile, skills, projects, certificates }, null, 2)
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'portfolio-backup.json'
    a.click()
    URL.revokeObjectURL(url)
    sfx.success()
    notify('Exported portfolio-backup.json')
  }

  const handleChangePasscode = async (e) => {
    e.preventDefault()
    if (newPasscode.trim().length < 8) {
      sfx.error()
      notify('New password must be at least 8 characters.')
      return
    }
    if (newPasscode !== confirmPasscode) {
      sfx.error()
      notify('Passwords do not match.')
      return
    }

    if (backendOnline && token) {
      try {
        await changeAdminPassword(token, currentPass, newPasscode.trim())
        setCurrentPass('')
        setNewPasscode('')
        setConfirmPasscode('')
        sfx.success()
        notify('MongoDB admin password updated.')
      } catch (err) {
        sfx.error()
        notify(err.message || 'Failed to update password.')
      }
      return
    }

    const nextHash = await sha256Hex(newPasscode.trim())
    window.localStorage.setItem(PASSCODE_STORAGE_KEY, nextHash)
    setNewPasscode('')
    setConfirmPasscode('')
    sfx.success()
    notify('Local browser passcode updated.')
  }

  if (!unlocked) {
    return (
      <main id="main" className="relative z-10 flex min-h-[100svh] items-center justify-center px-5 pb-20 pt-24">
        <div className="w-full max-w-md">
          <Link
            to="/"
            onClick={() => sfx.click()}
            className="mb-6 inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 bg-[#0e0e11]/85 px-4 font-mono text-xs text-[#d6d3ce] transition-colors hover:border-[#fbbf24] hover:text-[#faf8f5]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
            <span>Back to Portfolio</span>
          </Link>

          <GlassSurface tier="optical" radius="panel" rim="iridescent" causticLip condensed className="p-7 sm:p-8">
            <div className="relative z-10">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#fbbf24]/40 bg-[#fbbf24]/12 text-[#fbbf24]">
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#fbbf24]">
                      Owner Portal
                    </p>
                    <h1 className="font-display text-2xl font-semibold text-[#faf8f5]">
                      Admin Access
                    </h1>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] ${
                    backendOnline
                      ? 'border-[#6ee7b7]/40 bg-[#6ee7b7]/10 text-[#6ee7b7]'
                      : 'border-white/15 bg-white/[0.04] text-[#8b8680]'
                  }`}
                >
                  <Database className="h-3 w-3" aria-hidden="true" />
                  <span>{backendOnline ? 'MongoDB' : 'Local'}</span>
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#d6d3ce]">
                {backendOnline
                  ? 'Sign in with your MongoDB admin credentials to upload certificates, project images, and edit live content.'
                  : 'MongoDB backend is offline. Enter your local passcode to preview edits in this browser.'}
              </p>

              <form onSubmit={handleUnlock} className="mt-6 space-y-4">
                {backendOnline && (
                  <div>
                    <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-[#e7e5e4]">
                      Admin Email
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="glass-input min-h-[46px] w-full rounded-xl px-3.5 text-sm"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="admin-passcode" className="mb-1.5 block text-sm font-medium text-[#e7e5e4]">
                    {backendOnline ? 'Password' : 'Passcode'}
                  </label>
                  <div className="relative">
                    <input
                      id="admin-passcode"
                      type={showPasscode ? 'text' : 'password'}
                      value={passcode}
                      onChange={(e) => {
                        setPasscode(e.target.value)
                        if (authError) setAuthError('')
                      }}
                      placeholder={backendOnline ? 'Enter admin password' : 'Enter local passcode'}
                      aria-invalid={Boolean(authError)}
                      className="glass-input min-h-[46px] w-full rounded-xl pl-3.5 pr-11 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((v) => !v)}
                      aria-label={showPasscode ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer p-2 text-[#8b8680] hover:text-[#faf8f5]"
                    >
                      {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {authError && (
                    <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs text-[#fca5a5]">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{authError}</span>
                    </p>
                  )}
                </div>

                <GlassPillButton type="submit" variant="primary" size="lg" disabled={authLoading} className="w-full">
                  {authLoading ? 'Signing in…' : 'Unlock Admin Studio'}
                </GlassPillButton>
              </form>
            </div>
          </GlassSurface>
        </div>
      </main>
    )
  }

  return (
    <main id="main" className="relative z-10 min-h-[100svh] px-5 pb-24 pt-24 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        {/* Header Bar */}
        <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#fbbf24]">
                Admin Studio // Content &amp; Media Manager
              </p>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                  backendOnline
                    ? 'border-[#6ee7b7]/40 bg-[#6ee7b7]/10 text-[#6ee7b7]'
                    : 'border-white/15 bg-white/[0.04] text-[#8b8680]'
                }`}
              >
                <Cloud className="h-2.5 w-2.5" aria-hidden="true" />
                <span>{backendOnline ? 'MongoDB Connected' : 'Local Preview'}</span>
              </span>
            </div>
            <h1 className="mt-2 font-display text-[clamp(1.8rem,3.4vw,2.6rem)] font-semibold text-[#faf8f5]">
              Manage Portfolio Content
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {backendOnline && (
              <GlassPillButton
                variant="primary"
                size="sm"
                disabled={savingMongo}
                onClick={() => handleSaveToMongo()}
                iconLeft={<Save className="h-3.5 w-3.5" />}
              >
                {savingMongo ? 'Saving…' : 'Save to MongoDB'}
              </GlassPillButton>
            )}
            <Link
              to="/"
              onClick={() => sfx.click()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-[#0e0e11]/85 px-4 font-mono text-xs text-[#d6d3ce] transition-colors hover:border-[#fbbf24] hover:text-[#faf8f5]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
              <span>View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-[#0e0e11]/85 px-4 font-mono text-xs text-[#d6d3ce] transition-colors hover:border-[#fbbf24] hover:text-[#faf8f5]"
            >
              <Download className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-[#0e0e11]/85 px-4 font-mono text-xs text-[#fca5a5] transition-colors hover:border-[#fca5a5]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lock</span>
            </button>
          </div>
        </div>

        {/* Persistence Notice */}
        <div className="mb-6 rounded-2xl border border-[#fbbf24]/25 bg-[#fbbf24]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#d6d3ce]">
          {backendOnline ? (
            <>
              <strong className="text-[#6ee7b7]">MongoDB &amp; GridFS Active:</strong> Uploaded
              certificate images, project images, avatars, and resume PDFs are stored directly in
              MongoDB. Click <strong>Save to MongoDB</strong> after editing text fields.
            </>
          ) : (
            <>
              <strong className="text-[#fbbf24]">Local Mode (Backend Offline):</strong> Start the
              server in <code className="font-mono">backend/</code> (<code className="font-mono">npm run dev</code>)
              to store files and edits in MongoDB. Until then, edits save to this browser&apos;s{' '}
              <code className="font-mono">localStorage</code>.
            </>
          )}
        </div>

        {(toast || storageWarning) && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 flex items-center gap-2.5 rounded-2xl border border-[#6ee7b7]/35 bg-[#06120f]/90 px-4 py-3 text-xs text-[#d1fae5]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6ee7b7]" aria-hidden="true" />
            <span>{storageWarning || toast}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  sfx.switch()
                  setActiveTab(tab.id)
                }}
                className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border px-4 font-mono text-xs transition-colors ${
                  active
                    ? 'border-[#fbbf24] bg-[#fbbf24] font-semibold text-[#09090b]'
                    : 'border-white/15 bg-[#0e0e11]/85 text-[#d6d3ce] hover:border-[#fbbf24]/60'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Editor Surface */}
        <GlassSurface tier="specular" radius="panel" rim="iridescent" causticLip className="p-6 sm:p-8">
          <div className="relative z-10">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-[#08080b]/80 p-4">
                    <p className="font-mono text-xs uppercase tracking-wider text-[#fbbf24]">
                      Profile Photo
                    </p>
                    <div className="mt-3 flex items-center gap-4">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-white/25 bg-[#141418]">
                        {profile.avatarUrl ? (
                          <img src={profile.avatarUrl} alt="Avatar preview" className="h-full w-full object-cover" />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center font-display text-lg font-semibold">
                            {profile.avatarInitials}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-full border border-[#fbbf24]/50 bg-[#fbbf24]/15 px-3.5 font-mono text-xs text-[#fde68a] hover:bg-[#fbbf24]/25">
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Upload Photo</span>
                          <input type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" />
                        </label>
                        {profile.avatarUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              updateProfile({ avatarUrl: null })
                              notify('Removed profile photo.')
                            }}
                            className="inline-flex min-h-[36px] cursor-pointer items-center rounded-full border border-white/15 px-3 font-mono text-xs text-[#fca5a5] hover:border-[#fca5a5]"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-[#08080b]/80 p-4">
                    <p className="font-mono text-xs uppercase tracking-wider text-[#fbbf24]">
                      Resume PDF
                    </p>
                    <p className="mt-1.5 truncate font-mono text-xs text-[#d6d3ce]">
                      Current: {resumeFileName}
                    </p>
                    <label className="mt-3 inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-full border border-[#fbbf24]/50 bg-[#fbbf24]/15 px-3.5 font-mono text-xs text-[#fde68a] hover:bg-[#fbbf24]/25">
                      <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Upload New PDF</span>
                      <input type="file" accept="application/pdf" onChange={handleResumeUpload} className="sr-only" />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    ['name', 'Full Name'],
                    ['roleTitle', 'Role Title'],
                    ['location', 'Location'],
                    ['phone', 'Phone'],
                    ['email', 'Email'],
                    ['availability', 'Availability Status'],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label htmlFor={`prof-${key}`} className="mb-1.5 block text-xs font-medium text-[#d6d3ce]">
                        {label}
                      </label>
                      <input
                        id={`prof-${key}`}
                        type="text"
                        value={profile[key] || ''}
                        onChange={(e) => updateProfile({ [key]: e.target.value })}
                        className="glass-input min-h-[42px] w-full rounded-xl px-3.5 text-sm"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label htmlFor="prof-subheadline" className="mb-1.5 block text-xs font-medium text-[#d6d3ce]">
                    Hero Summary
                  </label>
                  <textarea
                    id="prof-subheadline"
                    rows={2}
                    value={profile.subheadline || ''}
                    onChange={(e) => updateProfile({ subheadline: e.target.value })}
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="prof-bio" className="mb-1.5 block text-xs font-medium text-[#d6d3ce]">
                    Bio Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    id="prof-bio"
                    rows={6}
                    value={(profile.bio || []).join('\n\n')}
                    onChange={(e) =>
                      updateProfile({
                        bio: e.target.value
                          .split(/\n\s*\n/)
                          .map((p) => p.trim())
                          .filter(Boolean),
                      })
                    }
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm leading-relaxed"
                  />
                </div>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="space-y-4">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#faf8f5]">
                    Professional Experience
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      updateProfile({
                        experience: [
                          { period: '2026', role: 'New Role', company: 'Company', summary: 'Role summary' },
                          ...profile.experience,
                        ],
                      })
                      notify('Added experience item.')
                    }}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#fbbf24]/50 bg-[#fbbf24]/15 px-3 font-mono text-xs text-[#fde68a]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Role</span>
                  </button>
                </div>
                {profile.experience.map((exp, idx) => (
                  <div key={idx} className="space-y-3 rounded-2xl border border-white/10 bg-[#08080b]/80 p-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        aria-label="Role title"
                        value={exp.role}
                        onChange={(e) =>
                          updateProfile({
                            experience: profile.experience.map((item, i) =>
                              i === idx ? { ...item, role: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="Role"
                        className="glass-input min-h-[40px] rounded-xl px-3 text-sm"
                      />
                      <input
                        aria-label="Company"
                        value={exp.company}
                        onChange={(e) =>
                          updateProfile({
                            experience: profile.experience.map((item, i) =>
                              i === idx ? { ...item, company: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="Company"
                        className="glass-input min-h-[40px] rounded-xl px-3 text-sm"
                      />
                      <input
                        aria-label="Period"
                        value={exp.period}
                        onChange={(e) =>
                          updateProfile({
                            experience: profile.experience.map((item, i) =>
                              i === idx ? { ...item, period: e.target.value } : item
                            ),
                          })
                        }
                        placeholder="Period"
                        className="glass-input min-h-[40px] rounded-xl px-3 text-sm"
                      />
                    </div>
                    <textarea
                      aria-label="Role summary"
                      rows={2}
                      value={exp.summary}
                      onChange={(e) =>
                        updateProfile({
                          experience: profile.experience.map((item, i) =>
                            i === idx ? { ...item, summary: e.target.value } : item
                          ),
                        })
                      }
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        updateProfile({
                          experience: profile.experience.filter((_, i) => i !== idx),
                        })
                        notify('Removed experience item.')
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[#fca5a5] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-4">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#faf8f5]">
                    Skill Categories
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      updateSkills([
                        ...skills,
                        {
                          id: `skill-${Date.now()}`,
                          category: 'New Category',
                          icon: 'cpu',
                          focus: 'Focus description',
                          items: ['Tool 1', 'Tool 2'],
                        },
                      ])
                      notify('Added skill category.')
                    }}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#fbbf24]/50 bg-[#fbbf24]/15 px-3 font-mono text-xs text-[#fde68a]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Category</span>
                  </button>
                </div>

                {skills.map((skill, idx) => (
                  <div key={skill.id} className="space-y-3 rounded-2xl border border-white/10 bg-[#08080b]/80 p-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        aria-label="Category name"
                        value={skill.category}
                        onChange={(e) =>
                          updateSkills(
                            skills.map((s, i) => (i === idx ? { ...s, category: e.target.value } : s))
                          )
                        }
                        className="glass-input min-h-[40px] rounded-xl px-3 text-sm font-semibold"
                      />
                      <input
                        aria-label="Comma-separated tools"
                        value={skill.items.join(', ')}
                        onChange={(e) =>
                          updateSkills(
                            skills.map((s, i) =>
                              i === idx
                                ? {
                                    ...s,
                                    items: e.target.value
                                      .split(',')
                                      .map((v) => v.trim())
                                      .filter(Boolean),
                                  }
                                : s
                            )
                          )
                        }
                        placeholder="React, Node.js, AWS"
                        className="glass-input min-h-[40px] rounded-xl px-3 font-mono text-xs"
                      />
                    </div>
                    <input
                      aria-label="Discipline focus"
                      value={skill.focus}
                      onChange={(e) =>
                        updateSkills(
                          skills.map((s, i) => (i === idx ? { ...s, focus: e.target.value } : s))
                        )
                      }
                      className="glass-input min-h-[40px] w-full rounded-xl px-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        updateSkills(skills.filter((_, i) => i !== idx))
                        notify('Removed skill category.')
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[#fca5a5] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove Category</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="space-y-4">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#faf8f5]">
                    Projects &amp; Project Images
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      updateProjects([
                        {
                          id: `proj-${Date.now()}`,
                          featured: false,
                          category: 'Full-Stack',
                          year: '2026',
                          title: 'New Project',
                          tagline: 'Short project tagline',
                          summary: 'Detailed summary of the project.',
                          metrics: [{ value: '100%', label: 'Status' }],
                          stack: ['React', 'Node.js'],
                          accentGradient: 'from-amber-400/20 via-stone-900/40 to-orange-500/20',
                          visualMotif: 'workspace',
                          imageUrl: '',
                          liveUrl: '#contact',
                          repoUrl: 'https://github.com/Nouriensha',
                          caseStudy: {
                            challenge: 'Problem statement.',
                            solution: 'Engineering solution.',
                            outcomes: ['Delivered reliably.'],
                            architecture: ['Frontend -> Backend -> Database'],
                          },
                        },
                        ...projects,
                      ])
                      notify('Added new project.')
                    }}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#fbbf24]/50 bg-[#fbbf24]/15 px-3 font-mono text-xs text-[#fde68a]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Project</span>
                  </button>
                </div>

                {projects.map((proj, idx) => (
                  <div key={proj.id} className="space-y-3 rounded-2xl border border-white/10 bg-[#08080b]/80 p-4">
                    <div className="flex flex-wrap items-center gap-4">
                      {proj.imageUrl ? (
                        <img
                          src={proj.imageUrl}
                          alt={proj.title}
                          className="h-16 w-28 rounded-lg border border-white/15 object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-28 items-center justify-center rounded-lg border border-dashed border-white/20 font-mono text-[10px] text-[#8b8680]">
                          SVG Preview
                        </div>
                      )}
                      <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#fbbf24]/45 bg-[#fbbf24]/12 px-3 font-mono text-xs text-[#fde68a]">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Upload Project Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleProjectImageUpload(idx, e)}
                          className="sr-only"
                        />
                      </label>
                      {proj.imageUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            updateProjects(
                              projects.map((p, i) => (i === idx ? { ...p, imageUrl: '' } : p))
                            )
                          }
                          className="font-mono text-xs text-[#fca5a5] hover:underline"
                        >
                          Clear Image
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        aria-label="Project title"
                        value={proj.title}
                        onChange={(e) =>
                          updateProjects(
                            projects.map((p, i) => (i === idx ? { ...p, title: e.target.value } : p))
                          )
                        }
                        placeholder="Title"
                        className="glass-input min-h-[40px] rounded-xl px-3 text-sm font-semibold"
                      />
                      <input
                        aria-label="Category"
                        value={proj.category}
                        onChange={(e) =>
                          updateProjects(
                            projects.map((p, i) => (i === idx ? { ...p, category: e.target.value } : p))
                          )
                        }
                        placeholder="Category"
                        className="glass-input min-h-[40px] rounded-xl px-3 text-sm"
                      />
                      <input
                        aria-label="Year"
                        value={proj.year}
                        onChange={(e) =>
                          updateProjects(
                            projects.map((p, i) => (i === idx ? { ...p, year: e.target.value } : p))
                          )
                        }
                        placeholder="Year"
                        className="glass-input min-h-[40px] rounded-xl px-3 font-mono text-sm"
                      />
                    </div>
                    <input
                      aria-label="Tagline"
                      value={proj.tagline}
                      onChange={(e) =>
                        updateProjects(
                          projects.map((p, i) => (i === idx ? { ...p, tagline: e.target.value } : p))
                        )
                      }
                      placeholder="Tagline"
                      className="glass-input min-h-[40px] w-full rounded-xl px-3 text-sm"
                    />
                    <textarea
                      aria-label="Summary"
                      rows={2}
                      value={proj.summary}
                      onChange={(e) =>
                        updateProjects(
                          projects.map((p, i) => (i === idx ? { ...p, summary: e.target.value } : p))
                        )
                      }
                      className="glass-input w-full rounded-xl px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        aria-label="Tech stack"
                        value={proj.stack.join(', ')}
                        onChange={(e) =>
                          updateProjects(
                            projects.map((p, i) =>
                              i === idx
                                ? {
                                    ...p,
                                    stack: e.target.value
                                      .split(',')
                                      .map((v) => v.trim())
                                      .filter(Boolean),
                                  }
                                : p
                            )
                          )
                        }
                        placeholder="Stack (comma-separated)"
                        className="glass-input min-h-[40px] rounded-xl px-3 font-mono text-xs"
                      />
                      <input
                        aria-label="Live URL"
                        value={proj.liveUrl}
                        onChange={(e) =>
                          updateProjects(
                            projects.map((p, i) => (i === idx ? { ...p, liveUrl: e.target.value } : p))
                          )
                        }
                        placeholder="Live Demo URL"
                        className="glass-input min-h-[40px] rounded-xl px-3 font-mono text-xs"
                      />
                      <input
                        aria-label="Repo URL"
                        value={proj.repoUrl}
                        onChange={(e) =>
                          updateProjects(
                            projects.map((p, i) => (i === idx ? { ...p, repoUrl: e.target.value } : p))
                          )
                        }
                        placeholder="GitHub Repo URL"
                        className="glass-input min-h-[40px] rounded-xl px-3 font-mono text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateProjects(projects.filter((_, i) => i !== idx))
                        notify('Removed project.')
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[#fca5a5] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove Project</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'certificates' && (
              <div className="space-y-4">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#faf8f5]">
                    Certifications &amp; Awards
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIndex = String(certificates.length + 1).padStart(2, '0')
                      updateCertificates([
                        ...certificates,
                        {
                          id: `cert-${Date.now()}`,
                          index: nextIndex,
                          title: 'New Certificate',
                          issuer: 'Issuing Organization',
                          date: '2026',
                          type: 'Certification',
                          image: '/certs/cert-mern.svg',
                          highlights: ['Verified credential highlight'],
                        },
                      ])
                      notify('Added certificate.')
                    }}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#fbbf24]/50 bg-[#fbbf24]/15 px-3 font-mono text-xs text-[#fde68a]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add Certificate</span>
                  </button>
                </div>

                {certificates.map((cert, idx) => (
                  <div key={cert.id} className="space-y-3 rounded-2xl border border-white/10 bg-[#08080b]/80 p-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <img
                        src={cert.image}
                        alt={cert.title}
                        className="h-16 w-24 rounded-lg border border-white/15 object-cover"
                      />
                      <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#fbbf24]/45 bg-[#fbbf24]/12 px-3 font-mono text-xs text-[#fde68a]">
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Upload Certificate Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleCertImageUpload(idx, e)}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        aria-label="Certificate title"
                        value={cert.title}
                        onChange={(e) =>
                          updateCertificates(
                            certificates.map((c, i) => (i === idx ? { ...c, title: e.target.value } : c))
                          )
                        }
                        className="glass-input min-h-[40px] rounded-xl px-3 text-sm font-semibold"
                      />
                      <input
                        aria-label="Issuer"
                        value={cert.issuer}
                        onChange={(e) =>
                          updateCertificates(
                            certificates.map((c, i) => (i === idx ? { ...c, issuer: e.target.value } : c))
                          )
                        }
                        className="glass-input min-h-[40px] rounded-xl px-3 text-sm"
                      />
                      <input
                        aria-label="Date"
                        value={cert.date}
                        onChange={(e) =>
                          updateCertificates(
                            certificates.map((c, i) => (i === idx ? { ...c, date: e.target.value } : c))
                          )
                        }
                        className="glass-input min-h-[40px] rounded-xl px-3 font-mono text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        updateCertificates(certificates.filter((_, i) => i !== idx))
                        notify('Removed certificate.')
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[#fca5a5] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remove Certificate</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'security' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <form onSubmit={handleChangePasscode} className="space-y-4 rounded-2xl border border-white/10 bg-[#08080b]/80 p-5">
                  <h2 className="font-display text-lg font-semibold text-[#faf8f5]">
                    {backendOnline ? 'Change MongoDB Admin Password' : 'Change Local Passcode'}
                  </h2>
                  {backendOnline && (
                    <div>
                      <label htmlFor="cur-pass" className="mb-1.5 block text-xs text-[#d6d3ce]">
                        Current Password
                      </label>
                      <input
                        id="cur-pass"
                        type="password"
                        value={currentPass}
                        onChange={(e) => setCurrentPass(e.target.value)}
                        className="glass-input min-h-[42px] w-full rounded-xl px-3.5 text-sm"
                      />
                    </div>
                  )}
                  <div>
                    <label htmlFor="new-pass" className="mb-1.5 block text-xs text-[#d6d3ce]">
                      New Password (8+ characters)
                    </label>
                    <input
                      id="new-pass"
                      type="password"
                      value={newPasscode}
                      onChange={(e) => setNewPasscode(e.target.value)}
                      className="glass-input min-h-[42px] w-full rounded-xl px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="confirm-pass" className="mb-1.5 block text-xs text-[#d6d3ce]">
                      Confirm New Password
                    </label>
                    <input
                      id="confirm-pass"
                      type="password"
                      value={confirmPasscode}
                      onChange={(e) => setConfirmPasscode(e.target.value)}
                      className="glass-input min-h-[42px] w-full rounded-xl px-3.5 text-sm"
                    />
                  </div>
                  <GlassPillButton type="submit" variant="primary" size="md">
                    Update Password
                  </GlassPillButton>
                </form>

                <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#08080b]/80 p-5">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#faf8f5]">
                      Reset Local Cache
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#d6d3ce]">
                      Clears local browser edits and restores the baseline portfolio data from{' '}
                      <code className="font-mono">src/data/</code>.
                    </p>
                  </div>
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        resetAll()
                        sfx.switch()
                        notify('Restored default portfolio data.')
                      }}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#fca5a5]/45 bg-[#fca5a5]/10 px-4 font-mono text-xs text-[#fca5a5] transition-colors hover:bg-[#fca5a5]/20"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reset to Defaults</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </GlassSurface>
      </div>
    </main>
  )
}
