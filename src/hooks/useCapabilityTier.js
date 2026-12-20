import { useEffect, useState } from 'react'
import { supportsSvgBackdropRefraction } from '../lib/opticalConfig.js'

function detectWebGL() {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGL2RenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

export function useCapabilityTier() {
  const [state, setState] = useState(() => ({
    prefersReducedMotion: false,
    prefersReducedTransparency: false,
    webglSupported: true,
    svgRefractionSupported: false,
    recommendedQuality: 'high',
    isTouchDevice: false,
  }))

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const transparencyMq = window.matchMedia('(prefers-reduced-transparency: reduce)')
    const pointerCoarseMq = window.matchMedia('(pointer: coarse)')

    const compute = () => {
      const webglSupported = detectWebGL()
      const cores = navigator.hardwareConcurrency || 4
      const memory = navigator.deviceMemory || 8
      const svgRefractionSupported = supportsSvgBackdropRefraction() && !pointerCoarseMq.matches

      let recommendedQuality = 'high'
      if (transparencyMq.matches || !webglSupported) {
        recommendedQuality = 'reduced'
      } else if (pointerCoarseMq.matches || cores <= 4 || memory <= 4) {
        recommendedQuality = 'medium'
      }

      setState({
        prefersReducedMotion: motionMq.matches,
        prefersReducedTransparency: transparencyMq.matches,
        webglSupported,
        svgRefractionSupported,
        recommendedQuality,
        isTouchDevice: pointerCoarseMq.matches,
      })
    }

    compute()
    motionMq.addEventListener('change', compute)
    transparencyMq.addEventListener('change', compute)
    pointerCoarseMq.addEventListener('change', compute)

    return () => {
      motionMq.removeEventListener('change', compute)
      transparencyMq.removeEventListener('change', compute)
      pointerCoarseMq.removeEventListener('change', compute)
    }
  }, [])

  return state
}
