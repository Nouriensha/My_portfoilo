/**
 * Generates an Apple-inspired radial edge-lens displacement map as a PNG data URI.
 * R channel = horizontal refraction offset, G channel = vertical refraction offset.
 * Neutral center (128, 128) keeps UI labels razor-sharp while the outer bezel bends light.
 */
let cachedLensDataUrl = null

export function getRadialLensDisplacementMap(size = 256) {
  if (typeof document === 'undefined') return ''
  if (cachedLensDataUrl) return cachedLensDataUrl

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const imageData = ctx.createImageData(size, size)
  const data = imageData.data
  const half = size / 2

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Normalized position relative to rounded capsule/rect edge
      const nx = (x - half) / half
      const ny = (y - half) / half

      // Superellipse distance keeps lens curvature smooth around rounded corners
      const dist = Math.pow(Math.abs(nx) ** 3.2 + Math.abs(ny) ** 3.2, 1 / 3.2)

      // Only bend strongly in the outer 34% bezel ring; keep core text zone optically calm
      const edgeFactor = Math.max(0, Math.min(1, (dist - 0.62) / 0.38))
      const lensCurve = edgeFactor * edgeFactor * (3 - 2 * edgeFactor)
      // Slight inward/outward inflection like a convex glass meniscus
      const magnitude = lensCurve * Math.sin(edgeFactor * Math.PI * 0.92) * 0.95

      const len = Math.hypot(nx, ny) || 1
      const dx = (nx / len) * magnitude
      const dy = (ny / len) * magnitude

      const idx = (y * size + x) * 4
      data[idx] = Math.round(128 + dx * 124) // R -> X displacement
      data[idx + 1] = Math.round(128 + dy * 124) // G -> Y displacement
      data[idx + 2] = 128 // B neutral
      data[idx + 3] = 255 // A opaque
    }
  }

  ctx.putImageData(imageData, 0, 0)
  cachedLensDataUrl = canvas.toDataURL('image/png')
  return cachedLensDataUrl
}

export function supportsSvgBackdropRefraction() {
  if (typeof window === 'undefined' || typeof CSS === 'undefined') return false
  const isChromium =
    typeof window.chrome !== 'undefined' &&
    !/EdgA|CriOS|FxiOS/i.test(navigator.userAgent)
  const supportsFilter =
    CSS.supports('backdrop-filter', 'url("#liquid-glass-refract")') ||
    CSS.supports('-webkit-backdrop-filter', 'url("#liquid-glass-refract")')
  return Boolean(isChromium && supportsFilter)
}
