/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { soundEngine } from '../lib/soundEngine.js'
import { ambientMusic } from '../lib/ambientMusic.js'

const SoundContext = createContext(null)
const STORAGE_KEY = 'portfolio-sound-enabled'

export function SoundProvider({ children }) {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    if (typeof window === 'undefined') return true
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved === null ? true : saved === 'true'
  })
  const [musicPlaying, setMusicPlaying] = useState(false)

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled)
    try {
      window.localStorage.setItem(STORAGE_KEY, String(soundEnabled))
    } catch {
      // Ignore storage errors in private browsing
    }
  }, [soundEnabled])

  useEffect(() => {
    const unlock = () => {
      soundEngine.ensureContext()
    }
    window.addEventListener('pointerdown', unlock, { once: true, passive: true })
    window.addEventListener('keydown', unlock, { once: true, passive: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  // Pause music cleanly when tab is hidden, resume when visible if active
  useEffect(() => {
    const onVisibility = () => {
      if (!musicPlaying) return
      if (document.visibilityState === 'hidden') {
        ambientMusic.stop()
      } else {
        ambientMusic.start()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [musicPlaying])

  useEffect(() => () => ambientMusic.stop(), [])

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev
      soundEngine.setEnabled(next)
      if (next) {
        soundEngine.ensureContext()
        soundEngine.playSwitch()
      }
      return next
    })
  }, [])

  const toggleMusic = useCallback(() => {
    setMusicPlaying((prev) => {
      const next = !prev
      if (next) {
        ambientMusic.start()
      } else {
        ambientMusic.stop()
      }
      return next
    })
  }, [])

  const sfx = useMemo(
    () => ({
      hover: () => soundEngine.playHover(),
      click: () => soundEngine.playClick(),
      switch: () => soundEngine.playSwitch(),
      modalOpen: () => soundEngine.playModalOpen(),
      modalClose: () => soundEngine.playModalClose(),
      pulse: () => soundEngine.playPulse(),
      success: () => soundEngine.playSuccess(),
      error: () => soundEngine.playError(),
    }),
    []
  )

  const value = useMemo(
    () => ({ soundEnabled, toggleSound, musicPlaying, toggleMusic, sfx }),
    [soundEnabled, toggleSound, musicPlaying, toggleMusic, sfx]
  )

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

export function useSound() {
  const ctx = useContext(SoundContext)
  if (!ctx) {
    throw new Error('useSound must be used within SoundProvider')
  }
  return ctx
}
