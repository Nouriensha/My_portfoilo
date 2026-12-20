import { useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { BRAND, NAV_ITEMS } from '../../data/navigation.js'
import { GlassSurface } from '../glass/GlassSurface.jsx'
import { useFocusTrap } from '../../hooks/useFocusTrap.js'
import { MOTION_EASE } from '../../lib/motionTokens.js'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'

export function MobileNavSheet({ open, onClose, activeId }) {
  const sheetRef = useRef(null)
  const { prefersReducedMotion } = useVisualQuality()

  useFocusTrap(sheetRef, open, onClose)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-20 backdrop-blur-md md:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            ref={sheetRef}
            id="mobile-nav-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            tabIndex={-1}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.97 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.26, ease: MOTION_EASE.enter }}
            className="w-full max-w-sm"
          >
            <GlassSurface tier="optical" radius="panel" rim="iridescent" causticLip condensed className="p-5">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#f8fafc]">
                  {BRAND.name}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-[#f8fafc] hover:border-[#38bdf8]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile sections" className="flex flex-col gap-1">
                {[{ id: 'top', label: 'Home', href: '#top' }, ...NAV_ITEMS].map((item) => {
                  const isActive = activeId === item.id
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={onClose}
                      aria-current={isActive ? 'location' : undefined}
                      className={`flex min-h-[46px] items-center justify-between rounded-xl px-4 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-sky-500/15 text-[#f8fafc] ring-1 ring-inset ring-sky-400/40'
                          : 'text-[#94a3b8] hover:bg-white/[0.05] hover:text-[#f8fafc]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? 'bg-[#38bdf8]' : 'bg-white/20'
                        }`}
                      />
                    </a>
                  )
                })}
              </nav>
            </GlassSurface>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
