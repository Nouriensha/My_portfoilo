import { useMemo } from 'react'
import { getRadialLensDisplacementMap } from '../../lib/opticalConfig.js'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'

/**
 * Shared root SVG filter definition supplying real optical edge-lensing
 * and subtle chromatic dispersion to Tier 2 glass surfaces on Chromium.
 */
export function LiquidGlassFilterDefs() {
  const { effectiveQuality, svgRefractionSupported } = useVisualQuality()
  const enabled = effectiveQuality === 'high' && svgRefractionSupported

  const lensMapUrl = useMemo(() => {
    if (!enabled) return ''
    return getRadialLensDisplacementMap(256)
  }, [enabled])

  if (!enabled || !lensMapUrl) return null

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      className="pointer-events-none fixed left-0 top-0 overflow-hidden"
    >
      <defs>
        <filter
          id="liquid-glass-refract"
          x="-6%"
          y="-6%"
          width="112%"
          height="112%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={lensMapUrl}
            preserveAspectRatio="none"
            result="lensMap"
          />

          {/* Subtle chromatic channel split along the glass bezel */}
          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="24"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispRed"
          />
          <feColorMatrix
            in="dispRed"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="redOnly"
          />

          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="20"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispGreen"
          />
          <feColorMatrix
            in="dispGreen"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="greenOnly"
          />

          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale="16"
            xChannelSelector="R"
            yChannelSelector="G"
            result="dispBlue"
          />
          <feColorMatrix
            in="dispBlue"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blueOnly"
          />

          <feBlend in="redOnly" in2="greenOnly" mode="screen" result="rg" />
          <feBlend in="rg" in2="blueOnly" mode="screen" result="refracted" />

          {/* Gentle blend keeps center copy optically calm */}
          <feGaussianBlur in="refracted" stdDeviation="0.4" result="smooth" />
        </filter>
      </defs>
    </svg>
  )
}
