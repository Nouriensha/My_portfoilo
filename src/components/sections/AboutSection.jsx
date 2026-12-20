import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, Award, GraduationCap } from 'lucide-react'
import { PROFILE } from '../../data/profile.js'
import { ProfileCard } from './ProfileCard.jsx'
import InfiniteSpiral from '../effects/InfiniteSpiral.jsx'
import { useSound } from '../../context/SoundContext.jsx'

const CERT_SPIRAL_ITEMS = [
  { id: 'mern-1', src: '/certs/cert-mern.svg', alt: 'MERN Stack Development — KGiSL Micro College (Nov 2024)' },
  { id: 'deloitte-1', src: '/certs/cert-deloitte.svg', alt: 'Deloitte Australia – Data Analytics Job Simulation (Forage)' },
  { id: 'cyber-1', src: '/certs/cert-cyber.svg', alt: 'Cyber Hygiene and Offensive Security Workshop — Hackup Technology / TANCCAO' },
  { id: 'mern-2', src: '/certs/cert-mern.svg', alt: 'MERN Stack Development — KGiSL Micro College (Nov 2024)' },
  { id: 'deloitte-2', src: '/certs/cert-deloitte.svg', alt: 'Deloitte Australia – Data Analytics Job Simulation (Forage)' },
  { id: 'cyber-2', src: '/certs/cert-cyber.svg', alt: 'Cyber Hygiene and Offensive Security Workshop — Hackup Technology / TANCCAO' },
]

export function AboutSection() {
  const navigate = useNavigate()
  const { sfx } = useSound()

  const openCertificates = () => {
    sfx.click()
    navigate('/certificates')
  }

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative z-10 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px]">
        <div
          className="mb-12 grid grid-cols-1 items-end gap-6 border-b border-white/10 pb-8 lg:grid-cols-12"
          data-reveal
        >
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#fbbf24]">
              01 // Profile &amp; Experience
            </p>
            <h2
              id="about-heading"
              className="mt-3 font-display text-[clamp(2.1rem,4vw,3.35rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#faf8f5]"
            >
              Reliable full-stack{' '}
              <span className="text-[#fbbf24]">engineering.</span>
            </h2>
          </div>
          <p className="font-mono text-xs leading-relaxed text-[#8b8680] lg:col-span-4 lg:text-right">
            B.E. CSE (2022–2026) · MERN, REST APIs, MySQL, MongoDB, Docker &amp; AWS.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <ProfileCard />
          </div>

          <div className="flex flex-col gap-6 lg:col-span-7" data-reveal>
            {/* Professional Experience */}
            <div className="rounded-[24px] border border-white/10 bg-[#0e0e11]/90 p-6 sm:p-7">
              <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-[#8b8680]">
                Professional Experience
              </h3>
              <ol className="divide-y divide-white/10">
                {PROFILE.experience.map((role) => (
                  <li
                    key={`${role.company}-${role.period}`}
                    className="grid grid-cols-1 gap-1.5 py-4 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-4"
                  >
                    <span className="font-mono text-xs tabular-nums text-[#8b8680] sm:col-span-4 sm:pt-0.5">
                      {role.period}
                    </span>
                    <div className="sm:col-span-8">
                      <p className="font-display text-[0.98rem] font-semibold text-[#faf8f5]">
                        {role.role}{' '}
                        <span className="font-normal text-[#fbbf24]">
                          · {role.company}
                        </span>
                      </p>
                      <p className="mt-1 text-sm leading-[1.6] text-[#d6d3ce]">
                        {role.summary}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Education & Certifications Bento */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-[22px] border border-white/10 bg-[#0e0e11]/90 p-5">
                <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#fbbf24]">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                  <span>Education</span>
                </div>
                <ul className="space-y-3">
                  {PROFILE.education.map((edu) => (
                    <li key={edu.degree} className="border-b border-white/8 pb-2.5 last:border-b-0 last:pb-0">
                      <p className="text-[13px] font-semibold text-[#faf8f5]">{edu.degree}</p>
                      <p className="mt-0.5 text-xs text-[#d6d3ce]">{edu.institution}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#8b8680]">{edu.period}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[22px] border border-white/10 bg-[#0e0e11]/90 p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#fbbf24]">
                    <Award className="h-4 w-4" aria-hidden="true" />
                    <span>Certifications &amp; Awards</span>
                  </div>
                  <button
                    type="button"
                    onClick={openCertificates}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#fbbf24]/40 bg-[#fbbf24]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#fde68a] transition-colors hover:bg-[#fbbf24]/20"
                  >
                    <span>View All</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Open all certificates in interactive flip-card view"
                  onClick={openCertificates}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      openCertificates()
                    }
                  }}
                  className="relative h-[330px] w-full cursor-pointer overflow-hidden rounded-xl"
                >
                  <InfiniteSpiral
                    items={CERT_SPIRAL_ITEMS}
                    animationMode="all"
                    speed={0.45}
                    radius={135}
                    cardWidth={168}
                    cardHeight={110}
                    verticalSpacing={54}
                    perspective={1000}
                    cardRadius={12}
                    centerScale={1.18}
                    edgeBlur={4}
                    cardsPerTurn={7}
                    pauseOnHover
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
