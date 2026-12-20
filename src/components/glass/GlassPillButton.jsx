import { motion } from 'framer-motion'
import { cn } from '../../lib/cn.js'
import { MOTION_SPRING } from '../../lib/motionTokens.js'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'
import { useSound } from '../../context/SoundContext.jsx'

const SIZE_CLASS = {
  sm: 'min-h-[40px] px-4 text-sm gap-2',
  md: 'min-h-[44px] px-5 text-sm gap-2',
  lg: 'min-h-[48px] px-6 text-[0.95rem] gap-2.5',
}

const VARIANT_CLASS = {
  primary:
    'btn-primary-sweep bg-[#faf8f5] text-[#09090b] font-semibold shadow-[0_12px_32px_-10px_rgba(251,191,36,0.42),inset_0_1px_0_0_rgba(255,255,255,0.9)] hover:bg-[#fef3c7]',
  glass:
    'glass-surface glass-tier-optical glass-iridescent-rim glass-refract-enabled text-[#faf8f5] font-medium hover:brightness-110',
  ghost:
    'border border-[rgba(168,162,158,0.45)] bg-white/[0.03] text-[#d6d3ce] font-medium hover:bg-white/[0.08] hover:border-[#fbbf24] hover:text-[#faf8f5]',
}

export function GlassPillButton({
  variant = 'glass',
  size = 'md',
  href,
  type = 'button',
  onClick,
  iconLeft,
  iconRight,
  disabled = false,
  className,
  children,
  external = false,
  ...rest
}) {
  const { prefersReducedMotion } = useVisualQuality()
  const { sfx } = useSound()
  const sharedClass = cn(
    'inline-flex cursor-pointer items-center justify-center rounded-full whitespace-nowrap transition-[background-color,border-color,color,box-shadow,filter] duration-200 select-none disabled:cursor-not-allowed disabled:opacity-55',
    SIZE_CLASS[size],
    VARIANT_CLASS[variant],
    className
  )

  const motionProps =
    prefersReducedMotion || disabled
      ? {}
      : {
          whileHover: { y: -1 },
          whileTap: { scale: 0.98 },
          transition: MOTION_SPRING.press,
        }

  const content = (
    <>
      {iconLeft && (
        <span aria-hidden="true" className="relative z-10 inline-flex shrink-0 items-center">
          {iconLeft}
        </span>
      )}
      <span className="relative z-10">{children}</span>
      {iconRight && (
        <span aria-hidden="true" className="relative z-10 inline-flex shrink-0 items-center">
          {iconRight}
        </span>
      )}
    </>
  )

  if (href) {
    return (
      <motion.a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        onMouseEnter={() => !disabled && sfx.hover()}
        onClick={(e) => {
          if (!disabled) sfx.click()
          onClick?.(e)
        }}
        className={sharedClass}
        {...motionProps}
        {...rest}
      >
        {content}
      </motion.a>
    )
  }

  return (
    <motion.button
      type={type}
      onMouseEnter={() => !disabled && sfx.hover()}
      onClick={(e) => {
        if (!disabled) sfx.click()
        onClick?.(e)
      }}
      disabled={disabled}
      className={sharedClass}
      {...motionProps}
      {...rest}
    >
      {content}
    </motion.button>
  )
}
