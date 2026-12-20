import { Cloud, Cpu, GitBranch, Layers, ShieldCheck, Sparkles } from 'lucide-react'
import { GlassSurface } from '../glass/GlassSurface.jsx'

const ICON_MAP = {
  layers: Layers,
  cpu: Cpu,
  cloud: Cloud,
  'git-branch': GitBranch,
  sparkles: Sparkles,
  shield: ShieldCheck,
}

const ACCENT_ICON_CLASS = {
  blue: 'bg-blue-500/15 text-[#93c5fd] border-blue-400/30',
  violet: 'bg-violet-500/15 text-[#c4b5fd] border-violet-400/30',
  cyan: 'bg-sky-500/15 text-[#7dd3fc] border-sky-400/30',
}

export function SkillCard({ skill }) {
  const Icon = ICON_MAP[skill.icon] || Layers
  const accentClass = ACCENT_ICON_CLASS[skill.accent] || ACCENT_ICON_CLASS.blue

  return (
    <GlassSurface
      tier="specular"
      radius="card"
      rim="iridescent"
      interactive
      causticLip
      className="flex h-full flex-col p-6"
    >
      <div className="relative z-10 flex h-full flex-col">
        <div className="mb-4 flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${accentClass}`}
          >
            <Icon className="h-5 w-5" />
          </span>
          <h3 className="font-display text-lg font-semibold tracking-tight text-[#f5f7fa]">
            {skill.category}
          </h3>
        </div>

        <p className="mb-5 text-sm leading-[1.6] text-[#cbd5e1]">
          {skill.focus}
        </p>

        <ul className="mt-auto flex flex-wrap gap-2">
          {skill.items.map((tech) => (
            <li
              key={tech}
              className="rounded-lg border border-white/14 bg-[#05060a]/70 px-2.5 py-1 font-mono text-[11.5px] font-medium text-[#e2e8f0]"
            >
              {tech}
            </li>
          ))}
        </ul>
      </div>
    </GlassSurface>
  )
}
