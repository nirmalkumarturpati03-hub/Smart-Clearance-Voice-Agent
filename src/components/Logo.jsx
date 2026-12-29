export default function Logo({ compact = false, inverted = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${
          inverted
            ? 'bg-white/10 ring-1 ring-white/20'
            : 'bg-civic-900 ring-1 ring-civic-800/40'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-6 w-6"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M16 3L6 7.2V15.1C6 21.6 10.3 27.3 16 29C21.7 27.3 26 21.6 26 15.1V7.2L16 3Z"
            stroke="white"
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill="rgba(255,255,255,0.08)"
          />
          <rect x="10.8" y="13.5" width="2.2" height="5" rx="1.1" fill="#38bdf8" />
          <rect x="14.9" y="10.5" width="2.2" height="11" rx="1.1" fill="#34d399" />
          <rect x="19" y="12.8" width="2.2" height="6.4" rx="1.1" fill="#38bdf8" />
        </svg>
      </div>
      <div className="min-w-0">
        <div
          className={`font-display text-sm font-bold leading-tight tracking-tight sm:text-[15px] ${
            inverted ? 'text-white' : 'text-civic-900'
          }`}
        >
          Smart Clearance Voice Agent
        </div>
        {!compact && (
          <div
            className={`mt-0.5 text-[11px] font-medium tracking-wide ${
              inverted ? 'text-sky-200/80' : 'text-slate-500'
            }`}
          >
            Multi-Department Industrial Clearance Portal
          </div>
        )}
      </div>
    </div>
  )
}
