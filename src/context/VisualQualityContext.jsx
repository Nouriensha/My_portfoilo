/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useCapabilityTier } from '../hooks/useCapabilityTier.js'

const VisualQualityContext = createContext(null)

export function VisualQualityProvider({ children }) {
  const capability = useCapabilityTier()
  const [userOverride, setUserOverride] = useState('auto') // 'auto' | 'high' | 'reduced'
  const [contextLost, setContextLost] = useState(false)
  const [isTabVisible, setIsTabVisible] = useState(true)

  // Mutable ref shared between scroll listener / GSAP and R3F useFrame (zero React rerenders)
  const scrollProgressRef = useRef(0)
  const pointerNdcRef = useRef({ x: 0, y: 0 })

  const effectiveQuality = useMemo(() => {
    if (userOverride === 'reduced') return 'reduced'
    if (contextLost || !capability.webglSupported || capability.prefersReducedTransparency) {
      return 'reduced'
    }
    if (userOverride === 'high') return 'high'
    return capability.recommendedQuality
  }, [userOverride, contextLost, capability.webglSupported, capability.prefersReducedTransparency, capability.recommendedQuality])

  useEffect(() => {
    document.documentElement.dataset.glassQuality = effectiveQuality
  }, [effectiveQuality])

  useEffect(() => {
    const onVisibility = () => {
      setIsTabVisible(document.visibilityState === 'visible')
    }

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      )
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll))
    }

    const onPointerMove = (event) => {
      pointerNdcRef.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointerNdcRef.current.y = -((event.clientY / window.innerHeight) * 2 - 1)
    }

    const onTouchMove = (event) => {
      if (!event.touches || event.touches.length === 0) return
      const touch = event.touches[0]
      pointerNdcRef.current.x = (touch.clientX / window.innerWidth) * 2 - 1
      pointerNdcRef.current.y = -((touch.clientY / window.innerHeight) * 2 - 1)
    }

    onScroll()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })

    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('touchmove', onTouchMove)
    }
  }, [])

  const value = useMemo(
    () => ({
      ...capability,
      qualityMode: userOverride,
      setQualityMode: setUserOverride,
      effectiveQuality,
      contextLost,
      setContextLost,
      isTabVisible,
      scrollProgressRef,
      pointerNdcRef,
      enablePointerGlow:
        effectiveQuality !== 'reduced' && !capability.prefersReducedMotion && !capability.isTouchDevice,
    }),
    [capability, userOverride, effectiveQuality, contextLost, isTabVisible]
  )

  return (
    <VisualQualityContext.Provider value={value}>
      {children}
    </VisualQualityContext.Provider>
  )
}

export function useVisualQuality() {
  const ctx = useContext(VisualQualityContext)
  if (!ctx) {
    throw new Error('useVisualQuality must be used within VisualQualityProvider')
  }
  return ctx
}
