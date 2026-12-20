import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Award, RotateCw } from 'lucide-react'
import FlipCard from '../components/effects/FlipCard.jsx'
import { useSound } from '../context/SoundContext.jsx'

const CERTIFICATES = [
  {
    id: 'mern',
    index: '01',
    title: 'MERN Stack Development',
    issuer: 'KGiSL Micro College',
    date: 'Nov 2024',
    type: 'Certification',
    image: '/certs/cert-mern.svg',
    highlights: [
      'Full-stack MongoDB, Express.js, React, and Node.js architecture',
      'REST API design, authentication & CRUD data workflows',
      'Component-driven UI engineering and state management',
    ],
  },
  {
    id: 'deloitte',
    index: '02',
    title: 'Data Analytics Job Simulation',
    issuer: 'Deloitte Australia (Forage)',
    date: 'Virtual Simulation',
    type: 'Industry Simulation',
    image: '/certs/cert-deloitte.svg',
    highlights: [
      'Practical enterprise data analysis & forensic problem solving',
      'Data cleaning, classification, and dashboard interpretation',
      'Communicating structured findings to business stakeholders',
    ],
  },
  {
    id: 'cyber',
    index: '03',
    title: 'Cyber Hygiene & Offensive Security',
    issuer: 'Hackup Technology / TANCCAO',
    date: 'Workshop',
    type: 'Security Training',
    image: '/certs/cert-cyber.svg',
    highlights: [
      'Core cyber hygiene practices & secure application habits',
      'Offensive security fundamentals and threat awareness',
      'Identifying common web & system vulnerabilities',
    ],
  },
  
]

export default function CertificatesPage() {
  const { sfx } = useSound()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  return (
    <main id="main" className="relative z-10 min-h-[100svh] px-5 pb-24 pt-24 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-12 flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div>
            <Link
              to="/"
              onClick={() => sfx.click()}
              className="mb-5 inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 bg-[#0e0e11]/85 px-4 font-mono text-xs text-[#d6d3ce] transition-colors hover:border-[#fbbf24] hover:text-[#faf8f5]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
              <span>Back to Portfolio</span>
            </Link>

            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#fbbf24]">
              05 // Credentials &amp; Recognition
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.1rem,4.2vw,3.4rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#faf8f5]">
              Certifications &amp; <span className="text-[#fbbf24]">Awards.</span>
            </h1>
          </div>

          <p className="inline-flex items-center gap-2 font-mono text-xs text-[#8b8680]">
            <RotateCw className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
            <span>Click or drag any card to flip</span>
          </p>
        </div>

        {/* Interactive FlipCard Grid */}
        <div className="grid grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 xl:grid-cols-4">
          {CERTIFICATES.map((cert) => (
            <FlipCard
              key={cert.id}
              ariaLabel={`${cert.title} — ${cert.issuer}. Click or drag to flip`}
              axis="y"
              flipOnClick
              draggable
              tilt
              tiltMax={12}
              glare
              glareOpacity={0.22}
              hoverScale={1.03}
              perspective={1100}
              stiffness={170}
              damping={20}
              width={290}
              height={380}
              radius={22}
              background="#121216"
              color="#faf8f5"
              shadow
              shadowColor="#000000"
              shadowOpacity={0.55}
              onFlipChange={() => sfx.switch()}
              front={
                <div className="flex h-full flex-col justify-between p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#fbbf24]">
                      {cert.index} // {cert.type}
                    </span>
                    <Award className="h-4 w-4 text-[#fbbf24]" aria-hidden="true" />
                  </div>

                  <div className="my-auto overflow-hidden rounded-2xl border border-white/10 bg-[#08080a]">
                    <img
                      src={cert.image}
                      alt={cert.title}
                      className="h-44 w-full object-cover"
                    />
                  </div>

                  <div className="border-t border-white/10 pt-3.5">
                    <h2 className="font-display text-base font-semibold leading-snug text-[#faf8f5]">
                      {cert.title}
                    </h2>
                    <p className="mt-1 font-mono text-[11px] text-[#8b8680]">
                      {cert.issuer} · {cert.date}
                    </p>
                  </div>
                </div>
              }
              back={
                <div className="flex h-full flex-col justify-between p-6">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#fbbf24]">
                      Verified Details
                    </span>
                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug text-[#faf8f5]">
                      {cert.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-[#d6d3ce]">
                      {cert.issuer}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#8b8680]">
                      {cert.date}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#d6d3ce]">
                      {cert.highlights.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span aria-hidden="true" className="text-[#fbbf24]">
                            →
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-[#8b8680]">
                    <span>Nouriensha Nasar</span>
                    <span className="text-[#fbbf24]">Click to return</span>
                  </div>
                </div>
              }
            />
          ))}
        </div>
      </div>
    </main>
  )
}
