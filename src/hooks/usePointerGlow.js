import { useEffect, useRef } from 'react'

/**
 * Updates CSS custom properties (--mx, --my, --glow-opacity) inside rAF
 * so pointer-tracked Fresnel highlights never trigger React re-renders.
 */
export function usePointerGlow(enabled = true) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) return undefined

    let rafId = null
    let targetX = 50
    let targetY = 0
    let isHovered = false

    const flush = () => {
      el.style.setProperty('--mx', `${targetX.toFixed(1)}%`)
      el.style.setProperty('--my', `${targetY.toFixed(1)}%`)
      el.style.setProperty('--glow-opacity', isHovered ? '1' : '0')
      rafId = null
    }

    const schedule = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flush)
      }
    }

    const handleMove = (event) => {
      const rect = el.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      targetX = ((event.clientX - rect.left) / rect.width) * 100
      targetY = ((event.clientY - rect.top) / rect.height) * 100
      isHovered = true
      schedule()
    }

    const handleEnter = (event) => {
      isHovered = true
      handleMove(event)
    }

    const handleLeave = () => {
      isHovered = false
      schedule()
    }

    el.addEventListener('pointerenter', handleEnter, { passive: true })
    el.addEventListener('pointermove', handleMove, { passive: true })
    el.addEventListener('pointerleave', handleLeave, { passive: true })

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      el.removeEventListener('pointerenter', handleEnter)
      el.removeEventListener('pointermove', handleMove)
      el.removeEventListener('pointerleave', handleLeave)
    }
  }, [enabled])

  return ref
}
