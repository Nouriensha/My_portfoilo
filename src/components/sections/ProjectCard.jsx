import { ArrowUpRight, BookOpen } from 'lucide-react'
import { GithubIcon } from '../icons/BrandIcons.jsx'
import { GlassSurface } from '../glass/GlassSurface.jsx'
import { GlassPillButton } from '../glass/GlassPillButton.jsx'
import { ProjectVisual } from './ProjectVisual.jsx'

export function ProjectCard({ project, featured = false, onOpenCaseStudy }) {
  if (featured) {
    return (
      <GlassSurface
        as="article"
        tier="optical"
        radius="panel"
        rim="iridescent"
        refract
        causticLip
        interactive
        className="p-5 sm:p-7 lg:p-8"
      >
        <div className="relative z-10 grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
          {/* Optical Media Frame */}
          <div className="aspect-[16/10] w-full lg:col-span-6 lg:aspect-[16/11]">
            <ProjectVisual
              motif={project.visualMotif}
              accentGradient={project.accentGradient}
              title={project.title}
            />
          </div>

          {/* Content Column */}
          <div className="flex flex-col lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-blue-400/35 bg-blue-500/12 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#bfdbfe]">
                Featured · {project.category}
              </span>
              <span className="font-mono text-xs tabular-nums text-[#9ca3b8]">
                {project.year}
              </span>
            </div>

            <h3 className="mt-4 font-display text-[clamp(1.65rem,2.7vw,2.25rem)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#f5f7fa]">
              {project.title}
            </h3>
            <p className="mt-2.5 text-[1.02rem] font-medium text-[#cbd5e1]">
              {project.tagline}
            </p>
            <p className="mt-3 text-sm leading-[1.65] text-[#cbd5e1]">
              {project.summary}
            </p>

            {/* Impact Metrics */}
            <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-white/10 py-4">
              {project.metrics.map((metric) => (
                <div key={metric.label}>
                  <dd className="font-mono text-lg font-medium tabular-nums text-[#f5f7fa]">
                    {metric.value}
                  </dd>
                  <dt className="mt-0.5 text-[11px] text-[#9ca3b8]">{metric.label}</dt>
                </div>
              ))}
            </dl>

            {/* Tech Stack */}
            <ul className="mt-5 flex flex-wrap gap-2">
              {project.stack.map((item) => (
                <li
                  key={item}
                  className="rounded-lg border border-white/14 bg-[#05060a]/70 px-2.5 py-1 font-mono text-[11.5px] text-[#e2e8f0]"
                >
                  {item}
                </li>
              ))}
            </ul>

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <GlassPillButton
                variant="primary"
                size="md"
                onClick={() => onOpenCaseStudy(project)}
                iconLeft={<BookOpen className="h-4 w-4" />}
              >
                Read Case Study
              </GlassPillButton>
              <GlassPillButton
                variant="ghost"
                size="md"
                href={project.liveUrl}
                external
                iconRight={<ArrowUpRight className="h-4 w-4" />}
              >
                Live Demo
              </GlassPillButton>
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code on GitHub`}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(148,163,184,0.45)] bg-white/[0.04] text-[#e2e8f0] transition-colors hover:border-[#93c5fd] hover:text-[#f5f7fa]"
              >
                <GithubIcon className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </GlassSurface>
    )
  }

  return (
    <GlassSurface
      as="article"
      tier="specular"
      radius="card"
      rim="iridescent"
      causticLip
      interactive
      className="flex h-full flex-col p-5 sm:p-6"
    >
      <div className="relative z-10 flex h-full flex-col">
        <div className="aspect-[16/10] w-full">
          <ProjectVisual
            motif={project.visualMotif}
            accentGradient={project.accentGradient}
            title={project.title}
          />
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/14 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#bfdbfe]">
            {project.category}
          </span>
          <span className="font-mono text-xs tabular-nums text-[#9ca3b8]">
            {project.year}
          </span>
        </div>

        <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-[#f5f7fa]">
          {project.title}
        </h3>
        <p className="mt-2 text-sm leading-[1.6] text-[#cbd5e1]">
          {project.tagline}
        </p>

        {/* Compact Metrics */}
        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-3.5">
          {project.metrics.map((metric) => (
            <div key={metric.label} className="flex items-baseline gap-2">
              <dd className="font-mono text-sm font-medium tabular-nums text-[#f5f7fa]">
                {metric.value}
              </dd>
              <dt className="text-xs text-[#9ca3b8]">{metric.label}</dt>
            </div>
          ))}
        </dl>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {project.stack.slice(0, 5).map((item) => (
            <li
              key={item}
              className="rounded-md border border-white/12 bg-[#05060a]/65 px-2 py-0.5 font-mono text-[11px] text-[#e2e8f0]"
            >
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between gap-2 pt-5">
          <GlassPillButton
            variant="ghost"
            size="sm"
            onClick={() => onOpenCaseStudy(project)}
            iconLeft={<BookOpen className="h-3.5 w-3.5" />}
          >
            Case Study
          </GlassPillButton>
          <div className="flex items-center gap-2">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.title} source code on GitHub`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(148,163,184,0.42)] bg-white/[0.03] text-[#e2e8f0] transition-colors hover:border-[#93c5fd] hover:text-[#f5f7fa]"
            >
              <GithubIcon className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open live demo for ${project.title}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(148,163,184,0.42)] bg-white/[0.03] text-[#e2e8f0] transition-colors hover:border-[#93c5fd] hover:text-[#f5f7fa]"
            >
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </GlassSurface>
  )
}
