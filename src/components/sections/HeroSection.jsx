import { motion } from 'framer-motion'
import { Download, FileText } from 'lucide-react'
import { MOTION_EASE } from '../../lib/motionTokens.js'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'
import { usePortfolioData } from '../../context/PortfolioDataContext.jsx'
import { useSound } from '../../context/SoundContext.jsx'

export function HeroSection() {
  const { prefersReducedMotion } = useVisualQuality()
  const { profile, resumeUrl, resumeFileName } = usePortfolioData()
  const { sfx } = useSound()

  const enter = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16, filter: 'blur(6px)' },
          animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
          transition: { duration: 0.65, delay, ease: MOTION_EASE.enter },
        }

  return (
    <section
      id="top"
      className="relative z-10 flex min-h-[100svh] items-center px-5 pb-16 pt-20 sm:px-8 lg:px-12"
    >
      <div className="mx-auto w-full max-w-[1280px]">
        {/* Reference-matched left-aligned minimal studio block while full-body 3D robot stands center-stage */}
        <div className="max-w-md pt-24 sm:pt-12">
          <motion.h1
            {...enter(0.06)}
            className="font-display text-[clamp(2.3rem,4.5vw,3.65rem)] font-medium leading-[1.08] tracking-[-0.025em] text-[#faf8f5]"
          >
            Hi I&apos;m {profile.name.split(' ')[0]}
          </motion.h1>

          <motion.p
            {...enter(0.14)}
            className="mt-2.5 text-[clamp(0.95rem,1.2vw,1.08rem)] font-normal text-[#d6d3ce]"
          >
            {profile.roleTitle}
          </motion.p>

          <motion.p
            {...enter(0.2)}
            className="mt-1.5 max-w-[44ch] text-xs leading-relaxed text-[#8b8680]"
          >
            {profile.subheadline}
          </motion.p>

          <motion.div {...enter(0.28)} className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => sfx.hover()}
              onClick={() => sfx.click()}
              className="btn-primary-sweep inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#faf8f5] px-4 font-mono text-xs font-semibold text-[#09090b] shadow-[0_10px_28px_-10px_rgba(251,191,36,0.45)] transition-colors hover:bg-[#fef3c7]"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>View Resume</span>
            </a>

            <a
              href={resumeUrl}
              download={resumeFileName}
              aria-label="Download Resume PDF"
              title="Download Resume PDF"
              onMouseEnter={() => sfx.hover()}
              onClick={() => sfx.click()}
              className="glass-surface glass-tier-optical glass-iridescent-rim glass-refract-enabled inline-flex h-[40px] w-[40px] items-center justify-center rounded-full text-[#e7e5e4] transition-colors hover:text-[#fbbf24]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href="#projects"
              onMouseEnter={() => sfx.hover()}
              onClick={() => sfx.click()}
              className="glass-surface glass-tier-optical glass-iridescent-rim glass-refract-enabled inline-flex min-h-[40px] items-center rounded-full px-4 font-mono text-xs font-medium text-[#e7e5e4] transition-colors hover:text-[#fbbf24]"
            >
              View Work
            </a>

            <a
              href="#about"
              onMouseEnter={() => sfx.hover()}
              onClick={() => sfx.click()}
              className="inline-flex min-h-[40px] items-center gap-1.5 pl-1 font-mono text-xs font-medium tracking-[0.14em] text-[#faf8f5] transition-colors hover:text-[#fbbf24]"
            >
              <span aria-hidden="true">↓</span>
              <span>SCROLL</span>
              <span aria-hidden="true">↓</span>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
