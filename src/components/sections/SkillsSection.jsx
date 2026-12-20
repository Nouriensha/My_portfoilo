import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cloud, Cpu, GitBranch, Layers, ShieldCheck, Sparkles } from 'lucide-react'
import { GlassSurface } from '../glass/GlassSurface.jsx'
import { MOTION_EASE, MOTION_SPRING } from '../../lib/motionTokens.js'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'
import { usePortfolioData } from '../../context/PortfolioDataContext.jsx'
import { useSound } from '../../context/SoundContext.jsx'

const ICON_MAP = {
  layers: Layers,
  cpu: Cpu,
  cloud: Cloud,
  'git-branch': GitBranch,
  sparkles: Sparkles,
  shield: ShieldCheck,
}

export function SkillsSection() {
  const { skills } = usePortfolioData()
  const [selectedId, setSelectedId] = useState(skills[0]?.id || 'languages')
  const { prefersReducedMotion } = useVisualQuality()
  const { sfx } = useSound()
  const activeSkill = skills.find((s) => s.id === selectedId) || skills[0]
  const ActiveIcon = ICON_MAP[activeSkill.icon] || Layers

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative z-10 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-10 max-w-2xl" data-reveal>
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#fbbf24]">
            02 // Technical Stack
          </p>
          <h2
            id="skills-heading"
            className="mt-3 font-display text-[clamp(2.1rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#faf8f5]"
          >
            Systems &amp; interface{' '}
            <span className="text-[#fbbf24]">workbench.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" data-reveal>
          <div
            role="tablist"
            aria-label="Technical skill categories"
            className="flex flex-col gap-2 lg:col-span-5"
          >
            {skills.map((skill, idx) => {
              const isSelected = skill.id === selectedId
              const Icon = ICON_MAP[skill.icon] || Layers
              return (
                <button
                  key={skill.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onMouseEnter={() => sfx.hover()}
                  onClick={() => {
                    if (skill.id !== selectedId) sfx.switch()
                    setSelectedId(skill.id)
                  }}
                  className={`relative flex min-h-[58px] cursor-pointer items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#fbbf24]/55 text-[#faf8f5]'
                      : 'border-white/10 bg-[#0e0e11]/70 text-[#d6d3ce] hover:border-white/25 hover:text-[#faf8f5]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="skill-ledger-active"
                      transition={prefersReducedMotion ? { duration: 0 } : MOTION_SPRING.pill}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#fbbf24]/16 via-[#f59e0b]/10 to-transparent shadow-[inset_0_1px_0_rgba(255,250,240,0.2)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3.5">
                    <span className="font-mono text-xs text-[#fbbf24]">
                      0{idx + 1}
                    </span>
                    <Icon className="h-4 w-4 shrink-0 text-[#7c8798]" aria-hidden="true" />
                    <span className="font-display text-sm font-semibold sm:text-base">
                      {skill.category}
                    </span>
                  </span>
                  <span className="relative z-10 font-mono text-xs tabular-nums text-[#7c8798]">
                    {skill.items.length} tools
                  </span>
                </button>
              )
            })}
          </div>

          <div className="lg:col-span-7">
            <GlassSurface
              tier="optical"
              radius="panel"
              rim="iridescent"
              refract
              causticLip
              interactive
              className="flex h-full min-h-[360px] flex-col justify-between p-6 sm:p-9"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSkill.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: MOTION_EASE.apple }}
                  className="relative z-10 flex h-full flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3.5">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#fbbf24]/40 bg-[#fbbf24]/12 text-[#fde68a]"
                      >
                        <ActiveIcon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#fbbf24]">
                          Discipline Focus
                        </p>
                        <h3 className="font-display text-2xl font-semibold text-[#f8fafc]">
                          {activeSkill.category}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-5 max-w-[54ch] text-base leading-[1.68] text-[#cbd5e1]">
                      {activeSkill.focus}
                    </p>
                  </div>

                  <div className="mt-8 border-t border-white/10 pt-6">
                    <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7c8798]">
                      Production Toolkit
                    </p>
                    <ul className="flex flex-wrap gap-2.5">
                      {activeSkill.items.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-xl border border-white/15 bg-[#05070b]/80 px-3.5 py-2 font-mono text-xs font-medium text-[#f8fafc]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              </AnimatePresence>
            </GlassSurface>
          </div>
        </div>
      </div>
    </section>
  )
}
