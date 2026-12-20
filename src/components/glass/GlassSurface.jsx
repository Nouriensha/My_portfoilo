import { cn } from '../../lib/cn.js'
import { usePointerGlow } from '../../hooks/usePointerGlow.js'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'

const RADIUS_CLASS = {
  pill: 'rounded-full',
  card: 'rounded-[24px]',
  panel: 'rounded-[28px]',
  media: 'rounded-[18px]',
  control: 'rounded-xl',
}

/**
 * Polymorphic, quality-tier-aware Liquid Glass container.
 * tier: "optical" (Tier 2 lens), "specular" (Tier 3 Fresnel), "solid" (Tier 4 matte).
 */
export function GlassSurface({
  as = 'div',
  tier = 'specular',
  radius = 'card',
  rim = 'neutral',
  refract = false,
  causticLip = false,
  interactive = false,
  condensed = false,
  className,
  children,
  ...rest
}) {
  const { enablePointerGlow, svgRefractionSupported } = useVisualQuality()
  const shouldGlow = interactive && tier !== 'solid' && enablePointerGlow
  const glowRef = usePointerGlow(shouldGlow)
  const Tag = as

  const tierClass =
    tier === 'optical'
      ? cn(
          'glass-tier-optical',
          condensed && 'glass-tier-optical-condensed',
          refract && svgRefractionSupported && 'glass-refract-enabled'
        )
      : tier === 'solid'
        ? 'glass-tier-solid'
        : 'glass-tier-specular'

  const rimClass =
    tier === 'solid'
      ? ''
      : rim === 'iridescent'
        ? 'glass-iridescent-rim'
        : 'glass-neutral-rim'

  return (
    <Tag
      ref={glowRef}
      className={cn(
        'glass-surface',
        RADIUS_CLASS[radius] || radius,
        tierClass,
        rimClass,
        shouldGlow && 'glass-specular-overlay',
        className
      )}
      {...rest}
    >
      {causticLip && tier !== 'solid' && (
        <span aria-hidden="true" className="glass-caustic-lip" />
      )}
      {children}
    </Tag>
  )
}
