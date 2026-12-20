import { useState } from 'react'
import { Check, Clock, Copy, Mail, Phone } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '../icons/BrandIcons.jsx'
import { GlassSurface } from '../glass/GlassSurface.jsx'
import { ContactForm } from './ContactForm.jsx'
import { usePortfolioData } from '../../context/PortfolioDataContext.jsx'
import { useSound } from '../../context/SoundContext.jsx'

export function ContactSection() {
  const [copied, setCopied] = useState(false)
  const { profile } = usePortfolioData()
  const { sfx } = useSound()

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      sfx.success()
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      sfx.error()
      setCopied(false)
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 px-5 py-20 sm:px-8 lg:px-12 lg:py-28"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12" data-reveal>
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#fbbf24]">
            04 // Contact
          </p>
          <h2
            id="contact-heading"
            className="mt-3 font-display text-[clamp(2.1rem,4vw,3.35rem)] font-medium leading-[1.08] tracking-[-0.03em] text-[#faf8f5]"
          >
            Initiate <span className="text-[#fbbf24]">contact.</span>
          </h2>
          <p className="mt-4 max-w-[42ch] text-base leading-[1.68] text-[#d6d3ce]">
            Available for Software Development Engineer roles, full-stack MERN projects,
            and engineering collaborations.
          </p>

          <p className="mt-5 inline-flex items-center gap-2 font-mono text-xs text-[#8b8680]">
            <Clock className="h-3.5 w-3.5 text-[#fbbf24]" aria-hidden="true" />
            <span>{profile.location} · {profile.responseTime}</span>
          </p>

          <div className="mt-8 space-y-3 border-t border-white/10 pt-6">
            <a
              href={`tel:${profile.phone.replace(/\s+/g, '')}`}
              className="flex min-h-[46px] w-full items-center gap-2.5 rounded-2xl border border-[rgba(168,162,158,0.4)] bg-[#0e0e11]/85 px-4 font-mono text-xs text-[#d6d3ce] transition-colors hover:border-[#fbbf24] hover:text-[#faf8f5] sm:text-[13px]"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#fbbf24]" aria-hidden="true" />
              <span>{profile.phone}</span>
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[rgba(168,162,158,0.48)] bg-[#0e0e11]/85 px-4 text-left text-sm text-[#faf8f5] transition-colors hover:border-[#fbbf24]"
            >
              <span className="inline-flex min-w-0 items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#fbbf24]" aria-hidden="true" />
                <span className="truncate font-mono text-xs sm:text-[13px]">
                  {profile.email}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium text-[#cbd5e1]">
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#6ee7b7]" aria-hidden="true" />
                    <span className="text-[#6ee7b7]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </span>
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? `Copied ${profile.email} to clipboard` : ''}
            </span>

            <div className="flex flex-wrap gap-2.5 pt-1">
              {profile.socials
                .filter((s) => s.icon !== 'mail')
                .map((social) => {
                  const Icon = social.icon === 'github' ? GithubIcon : LinkedinIcon
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[rgba(148,163,184,0.45)] bg-white/[0.03] px-4 text-sm text-[#f8fafc] transition-colors hover:border-[#38bdf8] hover:text-[#38bdf8]"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{social.label}</span>
                    </a>
                  )
                })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <GlassSurface
            tier="specular"
            radius="panel"
            rim="iridescent"
            causticLip
            interactive
            className="p-6 sm:p-8"
          >
            <div className="relative z-10">
              <ContactForm />
            </div>
          </GlassSurface>
        </div>
      </div>
    </section>
  )
}
