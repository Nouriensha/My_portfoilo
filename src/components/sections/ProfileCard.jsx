import { Mail, MapPin } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '../icons/BrandIcons.jsx'
import { GlassSurface } from '../glass/GlassSurface.jsx'
import { usePortfolioData } from '../../context/PortfolioDataContext.jsx'

const SOCIAL_ICONS = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
  mail: Mail,
}

export function ProfileCard() {
  const { profile } = usePortfolioData()
  return (
    <GlassSurface
      tier="specular"
      radius="panel"
      rim="iridescent"
      causticLip
      interactive
      className="h-full p-6 sm:p-7"
    >
      <div className="relative z-10 flex h-full flex-col justify-between gap-6">
        <div>
          <div className="flex items-center gap-4">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/30 bg-[#141418] shadow-[inset_0_1px_0_rgba(255,250,240,0.45),0_12px_30px_-14px_rgba(251,191,36,0.45)]">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="h-full w-full scale-[1.06] object-cover object-center"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="font-display text-2xl font-semibold tracking-tight text-[#f8fafc]"
                >
                  {profile.avatarInitials}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <h3 className="font-display text-xl font-semibold tracking-tight text-[#faf8f5]">
                {profile.name}
              </h3>
              <p className="mt-0.5 font-mono text-xs text-[#fbbf24]">
                {profile.roleTitle}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#d6d3ce]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8b8680]" aria-hidden="true" />
                <span>{profile.location}</span>
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3 text-sm leading-[1.68] text-[#d6d3ce]">
            {profile.bio.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#8b8680]">
              Languages:
            </span>
            {profile.languages.map((lang) => (
              <span
                key={lang}
                className="rounded-md border border-white/12 bg-[#060608]/80 px-2 py-0.5 font-mono text-[11px] text-[#d6d3ce]"
              >
                {lang}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-5">
          <span className="inline-flex items-center gap-2 font-mono text-[11px] text-[#fbbf24]">
            <span aria-hidden="true" className="status-pulse h-1.5 w-1.5 rounded-full bg-[#fbbf24]" />
            <span>Open to SDE Roles</span>
          </span>
          <div className="flex items-center gap-2">
            {profile.socials.map((social) => {
              const Icon = SOCIAL_ICONS[social.icon] || Mail
              const isExternal = social.href.startsWith('http')
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  aria-label={social.label}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(168,162,158,0.45)] bg-white/[0.04] text-[#faf8f5] transition-colors hover:border-[#fbbf24] hover:text-[#fbbf24]"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              )
            })}
          </div>
        </div>
      </div>
    </GlassSurface>
  )
}
