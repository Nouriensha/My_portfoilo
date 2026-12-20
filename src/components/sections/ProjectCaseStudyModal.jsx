import { useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react'
import { GithubIcon } from '../icons/BrandIcons.jsx'
import { GlassSurface } from '../glass/GlassSurface.jsx'
import { GlassPillButton } from '../glass/GlassPillButton.jsx'
import { ProjectVisual } from './ProjectVisual.jsx'
import { useFocusTrap } from '../../hooks/useFocusTrap.js'
import { MOTION_EASE } from '../../lib/motionTokens.js'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'

export default function ProjectCaseStudyModal({ project, onClose }) {
  const panelRef = useRef(null)
  const { prefersReducedMotion } = useVisualQuality()
  const isOpen = Boolean(project)

  useFocusTrap(panelRef, isOpen, onClose)

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#050507]/80 p-4 backdrop-blur-md sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            tabIndex={-1}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.34, ease: MOTION_EASE.enter }}
            className="my-auto w-full max-w-3xl"
          >
            {/* Outer Tier 3 Glass Frame */}
            <GlassSurface tier="optical" radius="panel" rim="iridescent" causticLip condensed className="p-2.5 sm:p-3">
              {/* Inner Tier 4 Opaque Matte Reading Pane for effortless legibility */}
              <div className="relative z-10 max-h-[86svh] overflow-y-auto rounded-[20px] bg-[#11131a] p-5 sm:p-7">
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-[#93c5fd]">
                      Case Study · {project.category} · {project.year}
                    </p>
                    <h2
                      id="case-study-title"
                      className="mt-2 font-display text-[clamp(1.6rem,3vw,2.2rem)] font-semibold leading-tight text-[#f5f7fa]"
                    >
                      {project.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close case study dialog"
                    className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[rgba(148,163,184,0.48)] bg-white/[0.04] text-[#f5f7fa] transition-colors hover:border-[#93c5fd] hover:bg-white/[0.1]"
                  >
                    <X className="h-4.5 w-4.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 aspect-[16/9] w-full">
                  <ProjectVisual
                    motif={project.visualMotif}
                    accentGradient={project.accentGradient}
                    title={project.title}
                    imageUrl={project.imageUrl}
                  />
                </div>

                <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {project.metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-2xl border border-white/10 bg-[#07090f] px-4 py-3"
                    >
                      <dd className="font-mono text-xl font-medium tabular-nums text-[#f5f7fa]">
                        {metric.value}
                      </dd>
                      <dt className="mt-0.5 text-xs text-[#9ca3b8]">{metric.label}</dt>
                    </div>
                  ))}
                </dl>

                <div className="mt-7 space-y-6 text-[0.96rem] leading-[1.68] text-[#cbd5e1]">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#f5f7fa]">
                      The Challenge
                    </h3>
                    <p className="mt-1.5">{project.caseStudy.challenge}</p>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-semibold text-[#f5f7fa]">
                      Engineering Approach
                    </h3>
                    <p className="mt-1.5">{project.caseStudy.solution}</p>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-semibold text-[#f5f7fa]">
                      System Architecture
                    </h3>
                    <ul className="mt-2 space-y-2 rounded-2xl border border-white/10 bg-[#07090f] p-4 font-mono text-xs leading-relaxed text-[#cbd5e1]">
                      {project.caseStudy.architecture.map((line) => (
                        <li key={line} className="flex gap-2.5">
                          <span aria-hidden="true" className="text-[#60a5fa]">
                            →
                          </span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-display text-base font-semibold text-[#f5f7fa]">
                      Measured Outcomes
                    </h3>
                    <ul className="mt-2 space-y-2">
                      {project.caseStudy.outcomes.map((outcome) => (
                        <li key={outcome} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="mt-1 h-4 w-4 shrink-0 text-[#6ee7b7]"
                            aria-hidden="true"
                          />
                          <span>{outcome}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                  <GlassPillButton
                    variant="primary"
                    size="md"
                    href={project.liveUrl}
                    external
                    iconRight={<ArrowUpRight className="h-4 w-4" />}
                  >
                    Open Live Demo
                  </GlassPillButton>
                  <GlassPillButton
                    variant="ghost"
                    size="md"
                    href={project.repoUrl}
                    external
                    iconLeft={<GithubIcon className="h-4 w-4" />}
                  >
                    View Source
                  </GlassPillButton>
                </div>
              </div>
            </GlassSurface>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
