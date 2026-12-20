import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Menu, Music2, Volume2, VolumeX } from 'lucide-react'
import { BRAND, NAV_ITEMS } from '../../data/navigation.js'
import { MobileNavSheet } from './MobileNavSheet.jsx'
import { useSound } from '../../context/SoundContext.jsx'

const ALL_LINKS = [
  { id: 'top', label: 'Home', href: '/#top' },
  ...NAV_ITEMS.map((item) => ({ ...item, href: `/${item.href}` })),
]

export function FloatingNav() {
  const { pathname } = useLocation()
  const [activeId, setActiveId] = useState('top')
  const [mobileOpen, setMobileOpen] = useState(false)
  const { soundEnabled, toggleSound, musicPlaying, toggleMusic, sfx } = useSound()

  useEffect(() => {
    if (pathname !== '/') {
      return undefined
    }

    const computeActive = () => {
      if (window.scrollY < 120) {
        setActiveId('top')
        return
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveId('contact')
        return
      }

      const probeY = window.innerHeight * 0.32
      let current = 'top'
      for (const item of ALL_LINKS) {
        const el = document.getElementById(item.id)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= probeY) {
          current = item.id
        }
      }
      setActiveId(current)
    }

    computeActive()
    window.addEventListener('scroll', computeActive, { passive: true })
    window.addEventListener('resize', computeActive, { passive: true })
    return () => {
      window.removeEventListener('scroll', computeActive)
      window.removeEventListener('resize', computeActive)
    }
  }, [pathname])

  const effectiveActiveId = pathname === '/' ? activeId : ''

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.06] bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-5 sm:px-8">
          {/* Reference-style technical stacked edition wordmark */}
          <a
            href="#top"
            className="group flex flex-col leading-none text-[#f8fafc]"
          >
            <span className="font-display text-xs font-bold uppercase tracking-[0.22em]">
              {BRAND.name}
            </span>
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.28em] text-[#8b8680] transition-colors group-hover:text-[#fbbf24]">
              SOFTWARE ENGINEER
            </span>
          </a>

          {/* Clean horizontal links matching reference */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {ALL_LINKS.map((item) => {
              const isActive = effectiveActiveId === item.id
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onMouseEnter={() => sfx.hover()}
                  onClick={() => {
                    sfx.click()
                    if (pathname === '/') setActiveId(item.id)
                  }}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative py-1 text-[13px] font-medium tracking-wide transition-colors ${
                    isActive
                      ? 'text-[#faf8f5]'
                      : 'text-[#8b8680] hover:text-[#d6d3ce]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#fbbf24]"
                    />
                  )}
                </a>
              )
            })}
          </nav>

          {/* Subtle right music + sound toggles + availability indicator on desktop, menu trigger on mobile */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMusic}
              aria-pressed={musicPlaying}
              aria-label={musicPlaying ? 'Pause ambient background music' : 'Play ambient background music'}
              title={musicPlaying ? 'Pause Ambient Music' : 'Play Ambient Music'}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 font-mono text-[11px] transition-colors ${
                musicPlaying
                  ? 'border-[#fbbf24]/60 bg-[#fbbf24]/12 text-[#faf8f5]'
                  : 'border-white/15 bg-white/[0.04] text-[#a8a29e] hover:border-[#fbbf24] hover:text-[#faf8f5]'
              }`}
            >
              <Music2
                className={`h-3.5 w-3.5 ${musicPlaying ? 'status-pulse text-[#fbbf24]' : 'text-[#8b8680]'}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{musicPlaying ? 'BGM On' : 'BGM'}</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={soundEnabled ? 'Sound On' : 'Sound Muted'}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-2.5 font-mono text-[11px] text-[#d6d3ce] transition-colors hover:border-[#fbbf24] hover:text-[#faf8f5]"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-[#8b8680]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{soundEnabled ? 'SFX' : 'Muted'}</span>
            </button>

            <a
              href="#contact"
              onClick={() => sfx.click()}
              className="hidden items-center gap-2 font-mono text-[11px] text-[#a8a29e] transition-colors hover:text-[#fbbf24] md:inline-flex"
            >
              <span
                aria-hidden="true"
                className="status-pulse h-1.5 w-1.5 rounded-full bg-[#fbbf24] shadow-[0_0_8px_#fbbf24]"
              />
              <span>Available</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-sheet"
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[#f8fafc] md:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavSheet
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        activeId={effectiveActiveId}
      />
    </>
  )
}
