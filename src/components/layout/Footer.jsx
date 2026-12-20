import { Lock, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BRAND, NAV_ITEMS } from '../../data/navigation.js'
import { useVisualQuality } from '../../context/VisualQualityContext.jsx'

const QUALITY_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'high', label: 'High' },
  { value: 'reduced', label: 'Matte' },
]

export function Footer() {
  const { qualityMode, setQualityMode, effectiveQuality } = useVisualQuality()

  return (
    <footer className="relative z-10 border-t border-white/10 bg-black/95 px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div>
          <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-[#faf8f5]">
            {BRAND.name} <span className="font-mono font-normal text-[#fbbf24]">// {BRAND.role}</span>
          </p>
          <p className="mt-1.5 font-mono text-xs text-[#7c8798]">
            © {new Date().getFullYear()} {BRAND.name}. 
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`/${item.href}`}
              className="text-xs font-medium text-[#94a3b8] transition-colors hover:text-[#f8fafc]"
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/admin"
            aria-label="Owner Admin Portal"
            title="Admin Studio"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#64748b] transition-colors hover:text-[#fbbf24]"
          >
            <Lock className="h-3 w-3" aria-hidden="true" />
            <span>Admin</span>
          </Link>
        </nav>

        <div
          role="group"
          aria-label="Glass optical effects quality"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b0e14] p-1"
        >
          <span className="inline-flex items-center gap-1.5 pl-2.5 pr-1 font-mono text-[11px] text-[#8b8680]">
            <Sparkles className="h-3 w-3 text-[#fbbf24]" aria-hidden="true" />
            <span>Optics</span>
          </span>
          {QUALITY_OPTIONS.map((opt) => {
            const active = qualityMode === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setQualityMode(opt.value)}
                title={
                  opt.value === 'auto'
                    ? `Auto (currently ${effectiveQuality})`
                    : `${opt.label} optical effects`
                }
                className={`min-h-[28px] cursor-pointer rounded-full px-2.5 font-mono text-[11px] font-medium transition-colors ${
                  active
                    ? 'bg-[#fbbf24] text-[#09090b]'
                    : 'text-[#d6d3ce] hover:bg-white/[0.08] hover:text-[#faf8f5]'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>
    </footer>
  )
}
