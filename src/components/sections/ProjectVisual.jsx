/**
 * Crisp procedural architectural artwork for project showcase frames.
 * Replace with real AVIF/WebP screenshots whenever ready.
 */
export function ProjectVisual({ motif, accentGradient, title, imageUrl }) {
  if (imageUrl) {
    return (
      <div
        className={`relative h-full w-full overflow-hidden rounded-[18px] border border-white/15 bg-gradient-to-br ${accentGradient} bg-[#080a12]`}
      >
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.1]"
        />
      </div>
    )
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-[18px] border border-white/15 bg-gradient-to-br ${accentGradient} bg-[#080a12]`}
    >
      {/* Subtle inner grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px]"
      />

      {motif === 'telemetry' && (
        <svg
          viewBox="0 0 480 280"
          role="img"
          aria-label={`${title} live trace architecture preview`}
          className="relative z-10 h-full w-full p-5"
        >
          <rect x="16" y="18" width="448" height="244" rx="18" fill="rgba(5,7,14,0.72)" stroke="rgba(148,163,184,0.28)" />
          <circle cx="38" cy="40" r="5" fill="#60a5fa" />
          <circle cx="54" cy="40" r="5" fill="#a78bfa" />
          <circle cx="70" cy="40" r="5" fill="#38bdf8" />
          <rect x="96" y="34" width="120" height="12" rx="6" fill="rgba(255,255,255,0.12)" />
          {/* Trace waterfall spans */}
          <rect x="34" y="72" width="380" height="18" rx="6" fill="url(#p-grad-blue)" />
          <rect x="64" y="102" width="210" height="14" rx="5" fill="rgba(167,139,250,0.72)" />
          <rect x="284" y="102" width="110" height="14" rx="5" fill="rgba(56,189,248,0.68)" />
          <rect x="92" y="128" width="140" height="12" rx="4" fill="rgba(96,165,250,0.58)" />
          <rect x="242" y="128" width="90" height="12" rx="4" fill="rgba(148,163,184,0.38)" />
          {/* Live throughput curve */}
          <path
            d="M34 228 C88 220, 108 172, 162 184 C216 196, 238 152, 294 166 C348 180, 378 148, 444 160"
            fill="none"
            stroke="#93c5fd"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M34 228 C88 220, 108 172, 162 184 C216 196, 238 152, 294 166 C348 180, 378 148, 444 160 L444 242 L34 242 Z"
            fill="url(#p-grad-area)"
          />
          <defs>
            <linearGradient id="p-grad-blue" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.78" />
            </linearGradient>
            <linearGradient id="p-grad-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {motif === 'optics' && (
        <svg
          viewBox="0 0 420 260"
          role="img"
          aria-label={`${title} refractive lens shader preview`}
          className="relative z-10 h-full w-full p-4"
        >
          <defs>
            <radialGradient id="lens-orb" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.88" />
              <stop offset="38%" stopColor="#60a5fa" stopOpacity="0.45" />
              <stop offset="72%" stopColor="#8b5cf6" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.1" />
            </radialGradient>
          </defs>
          <ellipse cx="210" cy="130" rx="140" ry="62" fill="none" stroke="rgba(147,197,253,0.4)" strokeWidth="1.5" transform="rotate(-18 210 130)" />
          <ellipse cx="210" cy="130" rx="140" ry="62" fill="none" stroke="rgba(167,139,250,0.42)" strokeWidth="1.5" transform="rotate(18 210 130)" />
          <circle cx="210" cy="130" r="68" fill="url(#lens-orb)" stroke="rgba(255,255,255,0.55)" strokeWidth="1.5" />
          <path d="M168 96 Q210 74 252 96" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}

      {motif === 'workspace' && (
        <svg
          viewBox="0 0 420 260"
          role="img"
          aria-label={`${title} collaborative workspace preview`}
          className="relative z-10 h-full w-full p-5"
        >
          <rect x="20" y="20" width="380" height="220" rx="16" fill="rgba(5,7,14,0.7)" stroke="rgba(148,163,184,0.28)" />
          <rect x="38" y="42" width="102" height="176" rx="10" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.1)" />
          <rect x="52" y="60" width="74" height="10" rx="5" fill="rgba(147,197,253,0.55)" />
          <rect x="52" y="84" width="60" height="8" rx="4" fill="rgba(203,213,225,0.25)" />
          <rect x="52" y="102" width="68" height="8" rx="4" fill="rgba(203,213,225,0.18)" />
          <rect x="158" y="42" width="224" height="84" rx="10" fill="rgba(99,102,241,0.15)" stroke="rgba(167,139,250,0.4)" />
          <rect x="176" y="62" width="130" height="10" rx="5" fill="rgba(245,247,250,0.78)" />
          <rect x="176" y="82" width="176" height="8" rx="4" fill="rgba(203,213,225,0.34)" />
          <rect x="158" y="140" width="106" height="78" rx="10" fill="rgba(56,189,248,0.12)" stroke="rgba(56,189,248,0.32)" />
          <rect x="276" y="140" width="106" height="78" rx="10" fill="rgba(139,92,246,0.14)" stroke="rgba(167,139,250,0.32)" />
        </svg>
      )}

      {motif === 'mesh' && (
        <svg
          viewBox="0 0 420 260"
          role="img"
          aria-label={`${title} edge gateway topology preview`}
          className="relative z-10 h-full w-full p-5"
        >
          <g stroke="rgba(147,197,253,0.42)" strokeWidth="1.6">
            <line x1="78" y1="68" x2="210" y2="130" />
            <line x1="78" y1="192" x2="210" y2="130" />
            <line x1="210" y1="130" x2="342" y2="68" />
            <line x1="210" y1="130" x2="342" y2="130" />
            <line x1="210" y1="130" x2="342" y2="192" />
          </g>
          <circle cx="78" cy="68" r="18" fill="rgba(15,23,42,0.85)" stroke="#60a5fa" strokeWidth="1.8" />
          <circle cx="78" cy="192" r="18" fill="rgba(15,23,42,0.85)" stroke="#a78bfa" strokeWidth="1.8" />
          <circle cx="210" cy="130" r="30" fill="rgba(59,130,246,0.22)" stroke="#e0f2fe" strokeWidth="2" />
          <circle cx="210" cy="130" r="12" fill="#93c5fd" />
          <circle cx="342" cy="68" r="16" fill="rgba(15,23,42,0.85)" stroke="#38bdf8" strokeWidth="1.8" />
          <circle cx="342" cy="130" r="16" fill="rgba(15,23,42,0.85)" stroke="#60a5fa" strokeWidth="1.8" />
          <circle cx="342" cy="192" r="16" fill="rgba(15,23,42,0.85)" stroke="#a78bfa" strokeWidth="1.8" />
        </svg>
      )}

      {/* Subtle top optical gloss sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.12]"
      />
    </div>
  )
}
