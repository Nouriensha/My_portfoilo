import { lazy, Suspense, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react'
import { GithubIcon } from '../icons/BrandIcons.jsx'
import { GlassSurface } from '../glass/GlassSurface.jsx'
import { GlassPillButton } from '../glass/GlassPillButton.jsx'
import { ProjectVisual } from './ProjectVisual.jsx'
import { MOTION_EASE, MOTION_SPRING } from '../../lib/motionTokens.js'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'
import { usePortfolioData } from '../../context/PortfolioDataContext.jsx'
import { useSound } from '../../context/SoundContext.jsx'

const ProjectCaseStudyModal = lazy(() => import('./ProjectCaseStudyModal.jsx'))

export function ProjectsSection() {
  const { projects } = usePortfolioData()
  const [activeIndex, setActiveIndex] = useState(0)
  const [modalProject, setModalProject] = useState(null)
  const { prefersReducedMotion } = useVisualQuality()
  const { sfx } = useSound()

  const safeIndex = projects.length > 0 ? activeIndex % projects.length : 0
  const activeProject = projects[safeIndex] || projects[0]
  const goPrev = () => {
    sfx.switch()
    setActiveIndex((i) => (i - 1 + projects.length) % projects.length)
  }
  const goNext = () => {
    sfx.switch()
    setActiveIndex((i) => (i + 1) % projects.length)
  }

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative z-10 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px]">
        <div
          className="mb-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end"
          data-reveal
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#fbbf24]">
              03 // Selected Work
            </p>
            <h2
              id="projects-heading"
              className="mt-3 font-display text-[clamp(2.1rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#faf8f5]"
            >
              Production <span className="text-[#fbbf24]">systems.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-full border border-white/12 bg-[#0b0e14]/85 p-1 backdrop-blur-md">
              {projects.map((proj, idx) => {
                const isCurrent = idx === safeIndex
                return (
                  <button
                    key={proj.id}
                    type="button"
                    aria-label={`Show project 0${idx + 1}: ${proj.title}`}
                    aria-pressed={isCurrent}
                    onMouseEnter={() => sfx.hover()}
                    onClick={() => {
                      if (idx !== activeIndex) sfx.switch()
                      setActiveIndex(idx)
                    }}
                    className={`relative min-h-[36px] cursor-pointer rounded-full px-3.5 font-mono text-xs font-medium transition-colors ${
                      isCurrent ? 'text-[#05070b]' : 'text-[#cbd5e1] hover:text-[#f8fafc]'
                    }`}
                  >
                    {isCurrent && (
                      <motion.span
                        layoutId="project-deck-pill"
                        transition={prefersReducedMotion ? { duration: 0 } : MOTION_SPRING.pill}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[#f8fafc]"
                      />
                    )}
                    <span className="relative z-10">0{idx + 1}</span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous project"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#0b0e14]/85 text-[#f8fafc] transition-colors hover:border-[#38bdf8]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next project"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#0b0e14]/85 text-[#f8fafc] transition-colors hover:border-[#38bdf8]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div data-reveal>
          <GlassSurface
            tier="optical"
            radius="panel"
            rim="iridescent"
            refract
            causticLip
            interactive
            className="p-5 sm:p-8 lg:p-10"
          >
            <AnimatePresence mode="wait">
              <motion.article
                key={activeProject.id}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 18, filter: 'blur(6px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.36, ease: MOTION_EASE.apple }}
                className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10"
              >
                <div className="aspect-[16/10] w-full lg:col-span-6">
                  <ProjectVisual
                    motif={activeProject.visualMotif}
                    accentGradient="from-sky-500/20 via-slate-900/60 to-blue-600/20"
                    title={activeProject.title}
                    imageUrl={activeProject.imageUrl}
                  />
                </div>

                <div className="flex flex-col lg:col-span-6">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-[#fbbf24]/40 bg-[#fbbf24]/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#fde68a]">
                      {activeProject.category}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#8b8680]">
                      {activeProject.year}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-[clamp(1.75rem,3vw,2.45rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#faf8f5]">
                    {activeProject.title}
                  </h3>
                  <p className="mt-2 text-base font-medium text-[#fde68a]">
                    {activeProject.tagline}
                  </p>
                  <p className="mt-3 text-sm leading-[1.68] text-[#cbd5e1]">
                    {activeProject.summary}
                  </p>

                  <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-4 sm:grid-cols-3">
                    {activeProject.metrics.map((metric) => (
                      <div key={metric.label}>
                        <dd className="font-mono text-lg font-medium tabular-nums text-[#f8fafc]">
                          {metric.value}
                        </dd>
                        <dt className="mt-0.5 text-[11px] text-[#7c8798]">{metric.label}</dt>
                      </div>
                    ))}
                  </dl>

                  <ul className="mt-5 flex flex-wrap gap-2">
                    {activeProject.stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-lg border border-white/12 bg-[#05070b]/80 px-2.5 py-1 font-mono text-[11.5px] text-[#f8fafc]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <GlassPillButton
                      variant="primary"
                      size="md"
                      onClick={() => {
                        sfx.modalOpen()
                        setModalProject(activeProject)
                      }}
                      iconLeft={<BookOpen className="h-4 w-4" />}
                    >
                      Open Case Study
                    </GlassPillButton>
                    <GlassPillButton
                      variant="ghost"
                      size="md"
                      href={activeProject.liveUrl}
                      external
                      iconRight={<ArrowUpRight className="h-4 w-4" />}
                    >
                      Live Demo
                    </GlassPillButton>
                    <a
                      href={activeProject.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${activeProject.title} source code on GitHub`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(148,163,184,0.45)] bg-white/[0.04] text-[#f8fafc] transition-colors hover:border-[#38bdf8] hover:text-[#38bdf8]"
                    >
                      <GithubIcon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </GlassSurface>
        </div>
      </div>

      <Suspense fallback={null}>
        <ProjectCaseStudyModal
          project={modalProject}
          onClose={() => {
            sfx.modalClose()
            setModalProject(null)
          }}
        />
      </Suspense>
    </section>
  )
}
